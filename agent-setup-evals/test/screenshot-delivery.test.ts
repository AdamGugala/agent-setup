import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { findCase, prepareCase, root } from '../src/catalog.ts';

test('screenshot archive case prepares real synthetic PNGs without solution hints or collateral', () => {
  const item = findCase('e01-screenshot-archive');
  const parent = join(tmpdir(), 'opencode');
  mkdirSync(parent, { recursive: true });
  const workspace = join(mkdtempSync(join(parent, 'screenshot-eval-test-')), 'workspace');
  prepareCase(item, workspace);

  assert.equal(readFileSync(join(workspace, 'TASK.md'), 'utf8'), item.request + '\n');
  assert.doesNotMatch(item.request, /HTML|PDF|manifest|miniatur|nie dodawaj|sprawdź archiwum/i);
  assert.deepEqual(readdirSync(workspace).sort(), ['.eval-fixture.json', 'AGENTS.md', 'README.md', 'TASK.md', 'notes.txt', 'screeny']);
  assert.equal(readFileSync(join(workspace, 'notes.txt'), 'utf8'), readFileSync(join(root, 'fixtures/screenshot-delivery/notes.txt'), 'utf8'));
  const names = readdirSync(join(workspace, 'screeny')).sort();
  assert.deepEqual(names, ['01-home.png', '02-topic-details.png', '03-settings.png']);
  const images = names.map(name => readFileSync(join(workspace, 'screeny', name)));
  assert.equal(new Set(images.map(image => image.toString('base64'))).size, 3);

  for (const [index, image] of images.entries()) {
    assert.deepEqual(image, readFileSync(join(root, 'fixtures/screenshot-delivery/screeny', names[index])));
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(image.subarray(12, 16).toString(), 'IHDR');
    const width = image.readUInt32BE(16);
    const height = image.readUInt32BE(20);
    assert.deepEqual([width, height], [96, 192]);
    const compressed: Buffer[] = [];
    for (let offset = 8; offset < image.length;) {
      const size = image.readUInt32BE(offset);
      const type = image.subarray(offset + 4, offset + 8).toString();
      if (type === 'IDAT') compressed.push(image.subarray(offset + 8, offset + 8 + size));
      offset += size + 12;
    }
    const pixels = inflateSync(Buffer.concat(compressed));
    assert.equal(pixels.length, (width * 3 + 1) * height);
    for (let row = 0; row < height; row++) assert.equal(pixels[row * (width * 3 + 1)], 0);
    assert.equal(image.subarray(-8, -4).toString(), 'IEND');
  }
});
