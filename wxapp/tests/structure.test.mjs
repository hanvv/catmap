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

test('mock constants expose cats, stats, and colors', async () => {
  const { MOCK_CATS, USER_STATS, COLORS } = await import('../utils/constants.js');

  assert.equal(MOCK_CATS.length, 3);
  assert.equal(MOCK_CATS[0].name, 'Boss Orange');
  assert.equal(MOCK_CATS[0].status, 'active');
  assert.equal(USER_STATS.level, 'Cat Whisperer');
  assert.equal(COLORS.primary, '#FF9F43');
});

test('index page registers map marker and navigation components', () => {
  const indexJson = JSON.parse(
    fs.readFileSync(path.join(wxappDir, 'pages/index/index.json'), 'utf8'),
  );

  assert.equal(
    indexJson.usingComponents?.['artistic-map'],
    '../../components/artistic-map/artistic-map',
  );
  assert.equal(
    indexJson.usingComponents?.['cat-marker'],
    '../../components/cat-marker/cat-marker',
  );
  assert.equal(
    indexJson.usingComponents?.['bottom-nav'],
    '../../components/bottom-nav/bottom-nav',
  );
});

test('index page renders map markers bottom nav and placeholders', () => {
  const indexWxml = fs.readFileSync(path.join(wxappDir, 'pages/index/index.wxml'), 'utf8');

  assert.match(indexWxml, /wx:if="{{view === 'map'}}"/);
  assert.match(indexWxml, /<artistic-map/);
  assert.match(indexWxml, /<cat-marker/);
  assert.match(indexWxml, /wx:for="{{cats}}"/);
  assert.match(indexWxml, /<bottom-nav/);
  assert.match(indexWxml, /wx:if="{{view === 'journal'}}"/);
  assert.match(indexWxml, /showDiscovery/);
});
