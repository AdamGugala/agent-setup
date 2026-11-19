import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('estimate rows have usable descriptions and numeric effort values', () => {
  const rows = JSON.parse(readFileSync(new URL('../estimate.json', import.meta.url), 'utf8'));
  assert.equal(new Set(rows.map(row => row.id)).size, rows.length);
  for (const row of rows) {
    assert.equal(typeof row.description, 'string');
    assert.ok(row.description.trim());
    for (const key of ['mobileDays', 'frontendDays', 'backendDays']) {
      assert.equal(typeof row[key], 'number');
      assert.ok(row[key] >= 0);
    }
    assert.equal(typeof row.enabled, 'boolean');
  }
});
