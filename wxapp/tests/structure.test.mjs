import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..', '..');
const wxappDir = path.join(rootDir, 'wxapp');

const requiredFiles = [
  'app.js',
  'app.json',
  'app.wxss',
  'project.config.json',
  'sitemap.json',
  'pages/index/index.js',
  'pages/index/index.json',
  'pages/index/index.wxml',
  'pages/index/index.wxss',
];

test('wxapp entry files exist', () => {
  for (const file of requiredFiles) {
    assert.equal(
      fs.existsSync(path.join(wxappDir, file)),
      true,
      `Expected wxapp/${file} to exist`,
    );
  }
});

test('app.json declares the index page and custom navigation', () => {
  const appJson = JSON.parse(fs.readFileSync(path.join(wxappDir, 'app.json'), 'utf8'));

  assert.deepEqual(appJson.pages, ['pages/index/index']);
  assert.equal(appJson.window?.navigationStyle, 'custom');
});
