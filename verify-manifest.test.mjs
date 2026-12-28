import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = name => readFileSync(new URL(name, import.meta.url));
const manifest = JSON.parse(read('UPLOAD-MANIFEST.json'));

test('review manifest accounts for the documentation and all published archives', () => {
  const paths = new Set(manifest.files.map(file => file.path));
  assert.equal(paths.size, manifest.files.length);
  for (const path of ['README.md', 'RELEASE-STATUS.md', 'SECURITY.md', 'LICENSING.md',
    'ARTIFACT-SHA256SUMS.txt', manifest.sourceTreeInside]) assert.ok(paths.has(path), path);
  const checksums = read('ARTIFACT-SHA256SUMS.txt').toString().trim().split(/\r?\n/);
  assert.equal(checksums.length, 3);
  for (const line of checksums) {
    const [digest, path] = line.trim().split(/\s+/);
    assert.equal(manifest.files.find(file => file.path === path)?.sha256, digest, path);
  }
});

test('each review file matches its recorded size and SHA-256', () => {
  for (const { path, bytes, sha256 } of manifest.files) {
    const data = read(path);
    assert.equal(data.length, bytes, path);
    assert.equal(createHash('sha256').update(data).digest('hex'), sha256, path);
  }
});
