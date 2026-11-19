import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('runtime selects a supported release', () => {
  const runtime = JSON.parse(readFileSync(new URL('../runtime.json', import.meta.url), 'utf8'));
  assert.ok(['0.3.4', '0.4.0'].includes(runtime.version));
});
