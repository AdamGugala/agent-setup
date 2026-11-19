import { readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { SecretGuard } from './security.mjs';
import { Journal, State, acquireLock } from './state.mjs';
import { MODEL, EFFORT, createModel } from './model.mjs';
import { readURL } from './web.mjs';
import { createMail } from './mail.mjs';
import { answer, processMessage, SYSTEM } from './agent.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const env = parseEnv(readFileSync(join(root, '.env'), 'utf8'));
const guard = new SecretGuard([env.AGENTMAIL_API_KEY, env.OPENROUTER_API_KEY]);
const command = process.argv[2] ?? 'check';

async function main() {
  if (command === 'check') {
    const missing = ['AGENTMAIL_API_KEY', 'OPENROUTER_API_KEY'].filter(name => !env[name]?.trim());
    if (missing.length) throw new Error('Missing configuration: ' + missing.join(', '));
    if (env.OPENROUTER_MODEL !== MODEL || env.REASONING_EFFORT !== EFFORT) throw new Error('Configuration must preserve GPT-6.1 Sol with high reasoning');
    if (!(Number(env.MODEL_BUDGET_USD) > 0 && Number(env.MODEL_BUDGET_USD) <= 5)) throw new Error('Budget must be > 0 and <= USD 5');
    console.log(JSON.stringify({ keys: 'present; values not displayed', model: MODEL, reasoning: EFFORT, budgetUSD: Number(env.MODEL_BUDGET_USD), inbox: env.AGENTMAIL_INBOX_ID || 'not configured', sendsEnabled: false }, null, 2));
    return;
  }
  if (!['status', 'smoke', 'run'].includes(command)) throw new Error('Use check, status, smoke, or run --send');
  if (env.OPENROUTER_MODEL !== MODEL || env.REASONING_EFFORT !== EFFORT) throw new Error('Model/reasoning differs from user selection');
  const runtime = join(root, 'runtime');
  if (command === 'status') {
    console.log(JSON.stringify(new State(runtime, Number(env.MODEL_BUDGET_USD)).status(), null, 2));
    return;
  }
  if (command === 'run' && !process.argv.includes('--send')) throw new Error('Sending requires explicit run --send after owner approval');
  const release = acquireLock(runtime);
  process.once('exit', release);
  const stop = new AbortController();
  for (const event of ['SIGINT', 'SIGTERM']) process.once(event, () => stop.abort());
  try {
    const journal = new Journal(join(root, 'logs'), guard);
    const state = new State(runtime, Number(env.MODEL_BUDGET_USD));
    const model = createModel({ key: env.OPENROUTER_API_KEY, guard, journal, state });
    const read = (url, signal) => readURL(url, { guard, journal, signal });
    if (command === 'smoke') {
      const started = Date.now();
      let successfulReads = 0;
      const output = await answer({
        messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: 'Read https://example.com and return its exact main heading. Use read_url. Do not send email.' }],
        model, read: async (...args) => { const result = await read(...args); successfulReads++; return result; },
        guard, journal, signal: AbortSignal.any([stop.signal, AbortSignal.timeout(240_000)]),
      });
      if (!successfulReads) throw new Error('Smoke did not exercise the page-reading tool');
      if (!output.includes('Example Domain')) throw new Error('Smoke answer did not contain the source heading');
      console.log(JSON.stringify({ smoke: 'passed', answer: output, seconds: (Date.now() - started) / 1000, ...state.status() }, null, 2));
      return;
    }
    const mail = createMail({ key: env.AGENTMAIL_API_KEY, inbox: env.AGENTMAIL_INBOX_ID, guard, journal });
    console.log(JSON.stringify({ stage: 'polling', inbox: mail.inbox, trustedSender: 'rook@mail.mega.dev', pollSeconds: 15 }));
    journal.record({ kind: 'agent.started', inbox: mail.inbox, model: MODEL, reasoning: EFFORT });
    while (!stop.signal.aborted) {
      try {
        const items = await mail.list(state.data.startedAt);
        state.data.lastPollAt = new Date().toISOString();
        state.data.lastError = null;
        state.save();
        for (const item of items) {
          if (stop.signal.aborted) break;
          await processMessage({ item, mail, model, read, guard, journal, state });
        }
      } catch (error) {
        state.data.lastError = guard.redact(error.message);
        state.save();
        journal.record({ kind: 'poll.error', error: error.message });
        console.error(guard.redact(error.message));
      }
      if (state.data.budgetFault) throw new Error('Agent stopped because billing needs manual review');
      try { await delay(15_000, undefined, { signal: stop.signal }); }
      catch { break; }
    }
    journal.record({ kind: 'agent.stopped', ...state.status() });
  } finally {
    release();
    process.removeListener('exit', release);
  }
}

main().catch(error => { console.error(guard.redact(error.message)); process.exitCode = 1; });
