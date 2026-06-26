import test from 'node:test';
import assert from 'node:assert/strict';
import { serializeJsonFile, parseJsonText } from '../src/storage/files.js';

test('serializes JSON with two-space indentation', () => {
  const result = serializeJsonFile({ name: 'demo' });
  assert.equal(result, '{\n  "name": "demo"\n}');
});

test('parses valid JSON text', () => {
  const value = parseJsonText('{"name":"demo"}');
  assert.deepEqual(value, { name: 'demo' });
});

test('throws a clear error for invalid JSON text', () => {
  assert.throws(() => parseJsonText('{bad'), /Invalid JSON file/);
});
