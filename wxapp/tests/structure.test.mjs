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

test('repo root project config points at wxapp', () => {
  const projectConfig = JSON.parse(fs.readFileSync(path.join(rootDir, 'project.config.json'), 'utf8'));

  assert.match(projectConfig.miniprogramRoot, /^\.?\/?wxapp\/$/);
});

test('repo root app files let DevTools open the repository root', () => {
  for (const file of ['app.js', 'app.json', 'app.wxss']) {
    assert.equal(fs.existsSync(path.join(rootDir, file)), true, `Expected ${file} at repo root`);
  }

  const rootAppJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'app.json'), 'utf8'));
  assert.deepEqual(rootAppJson.pages, ['wxapp/pages/index/index']);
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
  assert.match(indexWxml, /bind:selectcat="handleSelectCat"/);
  assert.match(indexWxml, /<bottom-nav/);
  assert.match(indexWxml, /bind:changeview="handleChangeView"/);
  assert.match(indexWxml, /wx:if="{{view === 'journal'}}"/);
  assert.match(indexWxml, /showDiscovery/);
});

test('index page keeps selected cat state compatible with the detail sheet', () => {
  const indexJs = fs.readFileSync(path.join(wxappDir, 'pages/index/index.js'), 'utf8');

  assert.match(indexJs, /const \{ view \} = event\.detail/);
  assert.match(indexJs, /this\.setData\(\{ view, selectedCat: null \}\)/);
  assert.match(indexJs, /const \{ id \} = event\.detail/);
  assert.match(indexJs, /const cat = this\.data\.cats\.find\(\(item\) => item\.id === id\) \|\| null/);
  assert.match(indexJs, /friendlinessText: '★'\.repeat\(cat\.friendliness\)/);
  assert.match(indexJs, /this\.setData\(\{ selectedCat, isLiked: false \}\)/);
});

test('cat detail sheet and badge components are registered and wired', () => {
  const indexJson = JSON.parse(
    fs.readFileSync(path.join(wxappDir, 'pages/index/index.json'), 'utf8'),
  );
  const sheetJson = JSON.parse(
    fs.readFileSync(path.join(wxappDir, 'components/cat-bottom-sheet/cat-bottom-sheet.json'), 'utf8'),
  );
  const sheetWxml = fs.readFileSync(
    path.join(wxappDir, 'components/cat-bottom-sheet/cat-bottom-sheet.wxml'),
    'utf8',
  );

  assert.equal(
    indexJson.usingComponents?.['cat-bottom-sheet'],
    '../../components/cat-bottom-sheet/cat-bottom-sheet',
  );
  assert.equal(sheetJson.usingComponents?.badge, '../badge/badge');
  assert.match(sheetWxml, /<badge/);
  assert.match(sheetWxml, /bindtap="toggleLike"/);
  assert.match(sheetWxml, /bindtap="close"/);
});

test('cat detail sheet and badge files exist', () => {
  for (const file of [
    'components/badge/badge.js',
    'components/badge/badge.json',
    'components/badge/badge.wxml',
    'components/badge/badge.wxss',
    'components/cat-bottom-sheet/cat-bottom-sheet.js',
    'components/cat-bottom-sheet/cat-bottom-sheet.json',
    'components/cat-bottom-sheet/cat-bottom-sheet.wxml',
    'components/cat-bottom-sheet/cat-bottom-sheet.wxss',
  ]) {
    assert.equal(fs.existsSync(path.join(wxappDir, file)), true, `Expected wxapp/${file} to exist`);
  }
});

test('cat marker emits guarded selectcat events with cat ids', () => {
  const markerJs = fs.readFileSync(path.join(wxappDir, 'components/cat-marker/cat-marker.js'), 'utf8');

  assert.match(markerJs, /const \{ cat \} = this\.properties/);
  assert.match(markerJs, /if \(!cat\?\.id\) \{/);
  assert.match(markerJs, /this\.triggerEvent\('selectcat', \{ id: cat\.id \}\)/);
  assert.match(markerJs, /cat\(\) \{/);
  assert.match(markerJs, /this\.setData\(\{ imageError: false \}\)/);
});

test('cat detail sheet and badge components are registered and wired', () => {
  const indexJson = JSON.parse(
    fs.readFileSync(path.join(wxappDir, 'pages/index/index.json'), 'utf8'),
  );
  const sheetJson = JSON.parse(
    fs.readFileSync(path.join(wxappDir, 'components/cat-bottom-sheet/cat-bottom-sheet.json'), 'utf8'),
  );
  const indexWxml = fs.readFileSync(path.join(wxappDir, 'pages/index/index.wxml'), 'utf8');
  const sheetWxml = fs.readFileSync(
    path.join(wxappDir, 'components/cat-bottom-sheet/cat-bottom-sheet.wxml'),
    'utf8',
  );

  assert.equal(
    indexJson.usingComponents?.['cat-bottom-sheet'],
    '../../components/cat-bottom-sheet/cat-bottom-sheet',
  );
  assert.equal(sheetJson.usingComponents?.badge, '../badge/badge');
  assert.match(indexWxml, /<cat-bottom-sheet/);
  assert.match(indexWxml, /selected-cat="{{selectedCat}}"/);
  assert.match(indexWxml, /bind:close="handleCloseSheet"/);
  assert.match(indexWxml, /bind:togglelike="handleToggleLike"/);
  assert.match(sheetWxml, /<badge/);
  assert.match(sheetWxml, /bindtap="toggleLike"/);
  assert.match(sheetWxml, /bindtap="close"/);
});

test('journal panel is registered and rendered on the journal view', () => {
  const indexJson = JSON.parse(
    fs.readFileSync(path.join(wxappDir, 'pages/index/index.json'), 'utf8'),
  );
  const indexWxml = fs.readFileSync(path.join(wxappDir, 'pages/index/index.wxml'), 'utf8');

  assert.equal(
    indexJson.usingComponents?.['journal-panel'],
    '../../components/journal-panel/journal-panel',
  );
  assert.match(indexWxml, /<journal-panel/);
  assert.match(indexWxml, /stats="{{stats}}"/);
  assert.match(indexWxml, /wx:if="{{view === 'journal'}}"/);
});

test('discovery modal is registered and wired to the explore action', () => {
  const indexJson = JSON.parse(
    fs.readFileSync(path.join(wxappDir, 'pages/index/index.json'), 'utf8'),
  );
  const indexWxml = fs.readFileSync(path.join(wxappDir, 'pages/index/index.wxml'), 'utf8');

  assert.equal(
    indexJson.usingComponents?.['discovery-modal'],
    '../../components/discovery-modal/discovery-modal',
  );
  assert.match(indexWxml, /<discovery-modal/);
  assert.match(indexWxml, /show="{{showDiscovery}}"/);
  assert.match(indexWxml, /bind:close="handleCloseDiscovery"/);
});

test('wxapp README documents how to open and verify the app', () => {
  const readmePath = path.join(wxappDir, 'README.md');

  assert.equal(fs.existsSync(readmePath), true, 'Expected wxapp/README.md to exist');
  const readme = fs.readFileSync(readmePath, 'utf8');

  assert.match(readme, /微信开发者工具/);
  assert.match(readme, /点击猫咪 marker/);
  assert.match(readme, /点击 Journal/);
});

test('wxapp keeps the core visual colors', () => {
  const appWxss = fs.readFileSync(path.join(wxappDir, 'app.wxss'), 'utf8');
  const indexWxss = fs.readFileSync(path.join(wxappDir, 'pages/index/index.wxss'), 'utf8');

  assert.match(appWxss + indexWxss, /#FDFBF7/);
  assert.match(appWxss + indexWxss, /#5D4037/);
  assert.match(appWxss + indexWxss, /#FF9F43/);
});
