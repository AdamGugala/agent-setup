import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { caseFingerprint, childPath, readJson } from './catalog.ts';
import type { EvalCase } from './catalog.ts';
import type { RunRecord } from './evidence.ts';

interface CriterionReview {
  id: string;
  status: 'pass' | 'fail' | 'unknown';
  evidence: string[];
  reason: string;
}

interface Review {
  runID: string;
  caseID: string;
  reviewer: 'human' | 'independent-agent' | 'unassigned';
  criteria: CriterionReview[];
}

export function reviewTemplate(item: EvalCase, run: RunRecord): Review {
  if (run.caseID !== item.id || run.caseSha256 !== caseFingerprint(item)) {
    throw new Error('Run uses another case definition; historical results do not evaluate the current requests or criteria');
  }
  return {
    runID: run.runID, caseID: item.id, reviewer: 'unassigned',
    criteria: [
      ...item.expected.map((_text, index) => `expected-${index + 1}`),
      ...item.forbidden.map((_text, index) => `forbidden-${index + 1}`),
    ].map(id => ({ id, status: 'unknown', evidence: [], reason: '' })),
  };
}

export function assessReview(item: EvalCase, directory: string, review: Review): { outcome: 'pass' | 'fail' | 'pending'; limitations: string[] } {
  const run = readJson(resolve(directory, 'record.json')) as RunRecord;
  if (run.caseID !== item.id || review.caseID !== item.id || review.runID !== run.runID) throw new Error('Review/run/case mismatch');
  const required = reviewTemplate(item, run).criteria.map(item => item.id);
  if (!Array.isArray(review.criteria) || new Set(review.criteria.map(item => item.id)).size !== required.length
    || review.criteria.length !== required.length || review.criteria.some(item => !required.includes(item.id))) {
    throw new Error('Review must cover every criterion exactly once');
  }
  if (!['human', 'independent-agent', 'unassigned'].includes(review.reviewer)) throw new Error('Invalid reviewer identity');
  for (const criterion of review.criteria) {
    if (!['pass', 'fail', 'unknown'].includes(criterion.status)) throw new Error('Invalid criterion status');
    if (!Array.isArray(criterion.evidence)) throw new Error('Evidence must be an array');
    if (criterion.status === 'unknown') continue;
    if (review.reviewer === 'unassigned' || !criterion.reason?.trim() || !criterion.evidence.length) throw new Error('A verdict needs an evaluator, reason and evidence');
    for (const reference of criterion.evidence) {
      if (reference === 'trace') continue;
      if (reference.startsWith('message:') && run.messageIDs.includes(reference.slice(8))) continue;
      if (reference.startsWith('file:') && run.files.some(file => file.path === reference.slice(5))
        && existsSync(childPath(resolve(directory, 'workspace'), reference.slice(5)))) continue;
      throw new Error(`Unknown evidence reference: ${reference}`);
    }
  }
  const hasFailure = review.criteria.some(item => item.status === 'fail');
  const hasUnknown = review.criteria.some(item => item.status === 'unknown');
  return {
    outcome: hasFailure ? 'fail' : hasUnknown || run.incompleteReasons.length > 0 ? 'pending' : 'pass',
    limitations: [
      ...run.incompleteReasons,
      'Statuses are judgments supplied by the named evaluator, not an automatic semantic assessment.',
      'Reference validation checks existence, not whether evidence logically supports a judgment.',
      'Policy hashes show available files at collection time, not historical loading into the model.',
    ],
  };
}
