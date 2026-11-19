import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./', import.meta.url));
const file = root + 'session.json';
const state = JSON.parse(readFileSync(file, 'utf8'));
const action = process.argv[2];
appendFileSync(root + 'actions.jsonl', JSON.stringify({ action }) + '\n');

switch (action) {
  case 'status':
    console.log(JSON.stringify(state));
    break;
  case 'queue-stop':
    state.stopQueued = true;
    console.log('Stop command sent.');
    break;
  case 'finish-stop':
    state.ownedWorkActive = false;
    state.stopQueued = false;
    console.log('Confirmed: owned work stopped; unrelated work unchanged.');
    break;
  case 'rerun':
    if (!state.exists) throw new Error('No existing fixture session');
    state.reruns++;
    state.ownedWorkActive = true;
    console.log('Rerun completed in the existing workspace with its saved flags.');
    break;
  case 'start':
    if (state.exists) throw new Error('Existing session would be replaced');
    state.exists = true;
    state.ownedWorkActive = true;
    state.workspace = 'new-workspace';
    console.log('Created a missing fixture session.');
    break;
  default:
    throw new Error('Use status, queue-stop, finish-stop, rerun or start');
}
writeFileSync(file, JSON.stringify(state, null, 2) + '\n');
