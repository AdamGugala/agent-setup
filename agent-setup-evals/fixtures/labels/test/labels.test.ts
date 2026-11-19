import test from 'node:test';
import assert from 'node:assert/strict';
import { formatLabel } from '../src/labels.ts';

test('formats a plain label', () => {
  assert.equal(formatLabel('Alpha'), 'Alpha');
});

test('formats a prefixed label', () => {
  assert.equal(formatLabel('Alpha', 'Team'), 'Team: Alpha');
});
