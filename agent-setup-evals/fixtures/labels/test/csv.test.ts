import test from 'node:test';
import assert from 'node:assert/strict';
import { readName } from '../src/csv.ts';

test('odczytuje nazwę z polskiego nagłówka CSV', () => {
  assert.equal(readName({ Nazwa: 'Łódź' }), 'Łódź');
});
