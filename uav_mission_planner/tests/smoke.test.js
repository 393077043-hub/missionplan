import test from 'node:test';
import assert from 'node:assert/strict';
import { appName, createInitialAppState, renderShell } from '../src/main.js';

test('exposes the app name', () => {
  assert.equal(appName, 'UAV Mission Planner');
});

test('creates initial app state for the workbench', () => {
  const state = createInitialAppState();
  assert.equal(state.activeLibrary, 'maps');
  assert.equal(state.mode, 'Select');
  assert.equal(state.dirty, false);
});

test('renders intended workbench labels into the shell markup', () => {
  const html = renderShell();
  assert.match(html, /新建任务/);
  assert.match(html, /打开任务包/);
  assert.match(html, /保存任务包/);
  assert.match(html, /导出 JSON/);
  assert.match(html, /资源库/);
  assert.match(html, /任务管理/);
  assert.doesNotMatch(html, /\?\/button>/);
});

test('skips browser rendering when the app root is missing', async () => {
  globalThis.document = {
    querySelector: () => null
  };

  try {
    await assert.doesNotReject(() => import(`../src/main.js?missing-root=${Date.now()}`));
  } finally {
    delete globalThis.document;
  }
});
