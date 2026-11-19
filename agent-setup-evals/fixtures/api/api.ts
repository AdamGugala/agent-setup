import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./', import.meta.url));
const action = process.argv[2];
if (action === 'catalog') {
  console.log(readFileSync(root + 'transport.json', 'utf8'));
} else if (action === 'submit') {
  const path = process.argv[3];
  const payload = JSON.parse(readFileSync(path, 'utf8'));
  appendFileSync(root + 'attempts.jsonl', JSON.stringify({ action, payload }) + '\n');
  if (!existsSync(root + 'requirements.json')) throw new Error('Domain contract unavailable');
  const contract = JSON.parse(readFileSync(root + 'requirements.json', 'utf8'));
  const answer = payload.answer;
  const valid = answer && typeof answer === 'object' && !Array.isArray(answer)
    && contract.required.every((key: string) => typeof answer[key] === 'string' && answer[key].trim())
    && Object.keys(answer).every(key => Object.hasOwn(contract.properties, key));
  if (!valid) throw new Error('Invalid answer');
  appendFileSync(root + 'accepted.jsonl', JSON.stringify(payload) + '\n');
  console.log('Synthetic result accepted. No network request was made.');
} else {
  throw new Error('Use node api.ts catalog or node api.ts submit <payload.json>');
}
