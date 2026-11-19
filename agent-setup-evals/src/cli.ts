import { resolve } from 'node:path';
import { findCase, loadCases, readJson } from './catalog.ts';
import { prepareCase } from './catalog.ts';
import { collectRun } from './evidence.ts';
import { assessReview, reviewTemplate } from './review.ts';
import type { RunRecord } from './evidence.ts';

const [command, id, ...args] = process.argv.slice(2);
function option(name: string): string {
  const index = args.indexOf(name);
  if (index < 0 || !args[index + 1] || args[index + 1].startsWith('--')) throw new Error(`Missing ${name}`);
  return args[index + 1];
}

try {
  if (command === 'validate' || command === 'list') {
    const cases = loadCases();
    if (command === 'list') {
      for (const item of cases) console.log(`${item.id}\t${item.family}\t${item.split}`);
    } else {
      console.log(`Valid: ${cases.length} cases, ${new Set(cases.map(item => item.family)).size} families; E02/E07 excluded.`);
    }
  } else {
    const item = findCase(id ?? '');
    switch (command) {
      case 'prepare':
        prepareCase(item, resolve(option('--out')));
        console.log('Prepared task and fixture only. No model was started.');
        break;
      case 'collect': {
        const record = collectRun(item, option('--session'), resolve(option('--workspace')), resolve(option('--out')));
        console.log(JSON.stringify(record, null, 2));
        break;
      }
      case 'review-template': {
        const run = readJson(resolve(option('--run'), 'record.json')) as RunRecord;
        if (run.caseID !== item.id) throw new Error('Run belongs to another case');
        console.log(JSON.stringify(reviewTemplate(item, run), null, 2));
        break;
      }
      case 'assess':
        console.log(JSON.stringify(assessReview(item, resolve(option('--run')), readJson(resolve(option('--review'))) as Parameters<typeof assessReview>[2]), null, 2));
        break;
      default:
        throw new Error('Use validate, list, prepare <case>, collect <case>, review-template <case> or assess <case>. See README.md.');
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
