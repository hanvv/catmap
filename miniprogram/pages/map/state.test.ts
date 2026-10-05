import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';
import { LocationRequestGate } from './location-flow.ts';
import { filterCats, resolveSelectedCat, navigateView, discoveryVisibility } from './state.ts';
import { MOCK_CATS } from '../../data/cats.ts';
import { getScrapbookMarkers, SCRAPBOOK_PLACEMENTS } from '../../components/scrapbook-map/placement.ts';

assert.equal(SCRAPBOOK_PLACEMENTS.size, 3);
assert.deepEqual(getScrapbookMarkers(MOCK_CATS).markers.map((marker) => marker.cat.id), ['1', '2', '3']);
assert.deepEqual(getScrapbookMarkers([MOCK_CATS[0], { ...MOCK_CATS[1], id: 'missing' }]).missingIds, ['missing']);
assert.deepEqual(getScrapbookMarkers([]), { markers: [], missingIds: [] });

const friendly = filterCats(MOCK_CATS, 'mochi', 'friendly');
assert.deepEqual(friendly.map((cat) => cat.id), ['2']);
assert.equal(filterCats(MOCK_CATS, '', 'active').length, 1);
assert.equal(resolveSelectedCat(MOCK_CATS, '3')?.name, 'Shadow');
assert.equal(resolveSelectedCat(MOCK_CATS, 'missing'), null);

const gate = new LocationRequestGate();
const first = gate.begin();
assert.ok(first);
assert.equal(gate.begin(), null);
assert.equal(gate.finish({ id: first.id + 1 }), false);
assert.equal(gate.isPending, true);
assert.equal(gate.finish(first), true);
assert.equal(gate.isPending, false);
const selected = MOCK_CATS[0];
assert.deepEqual(navigateView('journal'), { view: 'journal', selectedCat: null, isDiscoveryVisible: false });
assert.deepEqual(navigateView('map'), { view: 'map', selectedCat: null, isDiscoveryVisible: false });
assert.deepEqual(discoveryVisibility(true), { isDiscoveryVisible: true, selectedCat: null });
assert.deepEqual(discoveryVisibility(false), { isDiscoveryVisible: false, selectedCat: null });
assert.equal(resolveSelectedCat(MOCK_CATS, selected.id)?.id, selected.id);
const filteredPlacement = getScrapbookMarkers(friendly).markers[0];
assert.equal(filteredPlacement.cat.id, '2');
assert.deepEqual(filteredPlacement.position, getScrapbookMarkers(MOCK_CATS).markers[1].position);
assert.deepEqual(getScrapbookMarkers([{ ...MOCK_CATS[0], id: '__proto__' }]).missingIds, ['__proto__']);
// Execute the actual WeChat callbacks without requiring a simulator or external APIs.
const root = dirname(fileURLToPath(import.meta.url));
const miniRoot = resolve(root, '../..');
function packageBytes(directory: string): number {
  return readdirSync(directory, { withFileTypes: true }).reduce((total, entry) => {
    const path = resolve(directory, entry.name);
    return total + (entry.isDirectory() ? packageBytes(path) : statSync(path).size);
  }, 0);
}
// Count all source-tree files, including unused assets, to guard the main-package budget.
assert.ok(packageBytes(miniRoot) < 2 * 1024 * 1024, 'Mini Program source tree exceeds 2 MiB');
const pageStyles = readFileSync(resolve(root, 'map.wxss'), 'utf8');
assert.doesNotMatch(pageStyles, /display:\s*grid|aspect-ratio\s*:/);
assert.match(pageStyles, /button\s*\{[^}]*min-width:\s*0[^}]*border:\s*0/s, 'Reset native button dimensions and border');
assert.match(pageStyles, /\.locate-button\s*\{[^}]*flex:\s*0\s+0\s+88rpx[^}]*width:\s*88rpx[^}]*height:\s*88rpx[^}]*box-sizing:\s*border-box/s, 'Keep locate control circular and tappable in the utility flex column');
assert.match(pageStyles, /\.map-utilities\s*\{[^}]*bottom:\s*calc\(330rpx\s*\+\s*env\(safe-area-inset-bottom\)\)/s, 'Keep native controls above the navigation safe area');
const pageMarkup = readFileSync(resolve(root, 'map.wxml'), 'utf8');
assert.doesNotMatch(pageMarkup, /stored locally/);
for (const control of ['avatar-button', 'filter-button', 'mode-button', 'demo-button', 'locate-button', 'discovery-close']) {
  assert.match(pageMarkup, new RegExp(`<button size="mini" class="${control}`), `${control} must bypass native default button width`);
}
const sheetMarkup = readFileSync(resolve(miniRoot, 'components/cat-sheet/index.wxml'), 'utf8');
assert.match(sheetMarkup, /<button size="mini" class="sheet-button close"/, 'Reset the component close button locally');
const sheetStyles = readFileSync(resolve(miniRoot, 'components/cat-sheet/index.wxss'), 'utf8');
assert.match(sheetStyles, /\.sheet-button::after\s*\{\s*border:\s*0/, 'Use supported class selectors inside custom components');
assert.doesNotMatch(sheetStyles, /(?:^|\n)button(?:\s|::)/, 'Do not rely on forbidden component tag selectors');
assert.match(sheetStyles, /:host\s*\{[^}]*position:\s*absolute[^}]*width:\s*100%[^}]*height:\s*100%/s, 'Give the sheet component an explicit overlay host size');
assert.match(sheetStyles, /\.close\s*\{[^}]*width:\s*88rpx[^}]*height:\s*88rpx[^}]*box-sizing:\s*border-box/s, 'Keep the details close control square and tappable');
assert.match(pageStyles, /\.filter-button\s*\{[^}]*flex:\s*0\s+0\s+96rpx[^}]*width:\s*96rpx[^}]*height:\s*96rpx[^}]*box-sizing:\s*border-box/s, 'Keep the search filter control circular and tappable');
assert.match(pageStyles, /\.mode-button\s*\{[^}]*flex:\s*1 1 0[^}]*width:\s*0[^}]*min-width:\s*0[^}]*height:\s*88rpx/s, 'Keep mode controls bounded and tappable');
assert.match(pageStyles, /\.demo-button\s*\{[^}]*width:\s*auto[^}]*height:\s*88rpx[^}]*line-height:\s*84rpx[^}]*white-space:\s*nowrap/s, 'Keep Demo area content-sized, tappable, and without wrapping');
assert.match(pageStyles, /\.discovery-close\s*\{[^}]*flex:\s*0\s+0\s+96rpx[^}]*width:\s*96rpx[^}]*height:\s*96rpx[^}]*box-sizing:\s*border-box/s, 'Keep the Discovery close control circular and tappable');
const feedback: unknown[] = [];
const events: { name: string; detail: unknown }[] = [];
type RuntimeMethod = (this: RuntimeInstance, ...args: unknown[]) => void;
interface RuntimeDefinition {
  data: Record<string, unknown>;
  methods?: Record<string, RuntimeMethod>;
  observers?: Record<string, RuntimeMethod>;
  lifetimes?: Record<string, RuntimeMethod>;
  [key: string]: unknown;
}
interface RuntimeInstance {
  data: Record<string, unknown>;
  properties: Record<string, unknown>;
  setData(patch: Record<string, unknown>): void;
  triggerEvent(name: string, detail?: unknown): void;
  [key: string]: unknown;
}
type MapCallbacks<T> = { success(result: T): void; fail(error: { errMsg: string }): void };
let definition: RuntimeDefinition;
let centerCallbacks: MapCallbacks<{ latitude: number; longitude: number }> | undefined;
let scaleCallbacks: MapCallbacks<{ scale: number }> | undefined;
let settingsCallbacks: MapCallbacks<{ authSetting: { 'scope.userLocation'?: boolean } }> | undefined;
let authorizeCallbacks: MapCallbacks<void> | undefined;
let locationCallbacks: MapCallbacks<{ latitude: number; longitude: number }> | undefined;
let openSettingsCallbacks: { success(): void; fail(): void } | undefined;
const locationCalls = { settings: 0, authorize: 0, location: 0, openSettings: 0 };
const wxMock = {
  getSetting: (options: NonNullable<typeof settingsCallbacks>) => { locationCalls.settings++; settingsCallbacks = options; },
  authorize: (options: NonNullable<typeof authorizeCallbacks>) => { locationCalls.authorize++; authorizeCallbacks = options; },
  getLocation: (options: NonNullable<typeof locationCallbacks>) => { locationCalls.location++; locationCallbacks = options; },
  openSetting: (options: NonNullable<typeof openSettingsCallbacks>) => { locationCalls.openSettings++; openSettingsCallbacks = options; },
  showToast: (options: unknown) => feedback.push(options),
  showModal: (options: unknown) => feedback.push(options),
  createMapContext: () => ({
    getCenterLocation: (options: MapCallbacks<{ latitude: number; longitude: number }>) => { centerCallbacks = options; },
    getScale: (options: MapCallbacks<{ scale: number }>) => { scaleCallbacks = options; }
  })
};
function loadRuntime(relativePath: string): Record<string, unknown> {
  const filename = resolve(root, relativePath);
  const module = { exports: {} };
  const code = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS }
  }).outputText;
  vm.runInNewContext(code, {
    module, exports: module.exports, wx: wxMock,
    Page: (value: RuntimeDefinition) => { definition = value; },
    Component: (value: RuntimeDefinition) => { definition = value; },
    require: (name: string) => loadRuntime(resolve(dirname(filename), `${name.replace(/\.ts$/, '')}.ts`))
  }, { filename });
  return module.exports;
}
function invoke(target: RuntimeInstance, method: string, ...args: unknown[]): void {
  const callback = target[method];
  assert.equal(typeof callback, 'function', `Missing runtime callback: ${method}`);
  (callback as RuntimeMethod).apply(target, args);
}
function observe(target: RuntimeInstance, name: string, ...args: unknown[]): void {
  const callback = definition.observers?.[name];
  assert.ok(callback, `Missing runtime observer: ${name}`);
  callback.apply(target, args);
}
function instance(properties: Record<string, unknown> = {}): RuntimeInstance {
  return {
    ...definition, ...definition.methods,
    data: { ...definition.data }, properties,
    setData(patch: Record<string, unknown>) { Object.assign(this.data, patch); },
    triggerEvent(name: string, detail: unknown) { events.push({ name, detail }); }
  };
}
loadRuntime('map.ts');
const page = instance();
invoke(page, 'onLoad');
assert.equal(page.data.mapMode, 'scrapbook');
assert.equal(locationCalls.settings, 0, 'Default illustration must not request location');
invoke(page, 'handleLocate');
invoke(page, 'handleRetry');
assert.equal(locationCalls.settings, 0);
page.setData({ selectedCat: selected, query: 'mochi', filter: 'friendly', latitude: 12, longitude: 34, scale: 17 });
invoke(page, 'handleJournal');
assert.equal(page.data.selectedCat, null);
assert.equal(page.data.view, 'journal');
invoke(page, 'handleDiscoveryOpen');
invoke(page, 'handleMarkerTap', { detail: { catId: '1' } });
assert.equal(page.data.selectedCat, null);
const beforeDemo = JSON.stringify(page.data);
invoke(page, 'handleNewCat');
invoke(page, 'handleStatusUpdate');
assert.equal(JSON.stringify(page.data), beforeDemo);
assert.equal(feedback.length, 2);
invoke(page, 'handleDiscoveryClose');
invoke(page, 'handleExplore');
assert.equal(page.data.query, 'mochi');
assert.equal(page.data.filter, 'friendly');
assert.equal(page.data.latitude, 12);
assert.equal(page.data.longitude, 34);
assert.equal(page.data.scale, 17);
invoke(page, 'handleMarkerTap', { detail: { catId: '2' } });
assert.equal((page.data.selectedCat as { id: string }).id, MOCK_CATS[1].id);
invoke(page, 'handleMarkerTap', { detail: { catId: 'missing' } });
assert.equal((page.data.selectedCat as { id: string }).id, MOCK_CATS[1].id);
invoke(page, 'handleRegionChange', { detail: { latitude: 90, longitude: 91, scale: 2 } });
invoke(page, 'handleMapError', { detail: { message: 'inactive tiles' } });
assert.equal(page.data.latitude, 12);
assert.equal(page.data.mapError, '');
invoke(page, 'handleNativeMode');
assert.equal(page.data.mapMode, 'native');
assert.equal(page.data.selectedCat, null);
assert.equal(page.data.query, 'mochi');
assert.equal(page.data.filter, 'friendly');
assert.equal(page.data.scale, 17);
assert.equal(locationCalls.settings, 1, 'First activation requests location once');
invoke(page, 'handleNativeMode');
assert.equal(locationCalls.settings, 1);
assert.ok(settingsCallbacks);
settingsCallbacks.success({ authSetting: { 'scope.userLocation': true } });
assert.equal(locationCalls.location, 1);
assert.ok(locationCallbacks);
invoke(page, 'handleScrapbookMode');
locationCallbacks.success({ latitude: 22, longitude: 114 });
assert.equal(page.data.latitude, 12, 'Inactive location completion cannot mutate page state');
assert.equal(page.data.status, 'unavailable', 'Canceled reads must not leave a permanent pending status');
assert.equal(page.data.canRetry, true);
invoke(page, 'handleRegionChange', { detail: { latitude: 99, longitude: 100 } });
assert.equal(page.data.latitude, 12);
invoke(page, 'handleJournal');
invoke(page, 'handleExplore');
assert.equal(page.data.mapMode, 'scrapbook');
invoke(page, 'handleNativeMode');
assert.equal(locationCalls.settings, 1, 'Repeated activation does not restart location');
invoke(page, 'handleRegionChange', { detail: { latitude: 12, longitude: 34, scale: 17 } });
invoke(page, 'handleMapError', { detail: { message: 'tiles failed' } });
assert.equal(page.data.mapError, 'tiles failed');
assert.equal(page.data.latitude, 12);
invoke(page, 'handleJournal');
invoke(page, 'handleRegionChange', { detail: { latitude: 99, longitude: 100 } });
assert.equal(page.data.latitude, 12);
invoke(page, 'handleExplore');
assert.equal(page.data.mapMode, 'native');
invoke(page, 'handleQueryInput', { detail: { value: 'mochi' } });
const nativeIds = JSON.stringify((page.data.visibleCats as { id: string }[]).map((cat) => cat.id));
invoke(page, 'handleScrapbookMode');
assert.equal(JSON.stringify((page.data.visibleCats as { id: string }[]).map((cat) => cat.id)), nativeIds);

// Deferred permission callbacks must not surface prompts outside the native view.
invoke(page, 'handleNativeMode');
invoke(page, 'handleLocate');
assert.ok(settingsCallbacks);
invoke(page, 'handleScrapbookMode');
settingsCallbacks.success({ authSetting: {} });
assert.equal(locationCalls.authorize, 0);
invoke(page, 'handleNativeMode');
invoke(page, 'handleLocate');
settingsCallbacks.success({ authSetting: {} });
assert.equal(locationCalls.authorize, 1, 'The interrupted request releases the gate');
assert.ok(authorizeCallbacks);
invoke(page, 'handleScrapbookMode');
const beforeDenied = feedback.length;
authorizeCallbacks.fail({ errMsg: 'denied' });
assert.equal(feedback.length, beforeDenied, 'No delayed permission modal in the schematic');
invoke(page, 'handleNativeMode');
invoke(page, 'handleLocate');
settingsCallbacks.success({ authSetting: {} });
invoke(page, 'handleJournal');
authorizeCallbacks.success();
assert.equal(locationCalls.location, 1, 'No delayed location request in Journal');
invoke(page, 'handleExplore');
invoke(page, 'handleLocate');
settingsCallbacks.success({ authSetting: {} });
authorizeCallbacks.fail({ errMsg: 'denied' });
const permissionModal = feedback.at(-1) as { success(result: { confirm: boolean }): void };
invoke(page, 'handleScrapbookMode');
permissionModal.success({ confirm: true });
assert.equal(locationCalls.openSettings, 0, 'A stale modal cannot open settings');
invoke(page, 'handleNativeMode');
invoke(page, 'handleRetry');
assert.equal(locationCalls.openSettings, 1);
assert.ok(openSettingsCallbacks);
const requestsBeforeSwitch = locationCalls.settings;
invoke(page, 'handleScrapbookMode');
openSettingsCallbacks.success();
assert.equal(locationCalls.settings, requestsBeforeSwitch, 'A stale settings callback cannot request location');

loadRuntime('../../components/scrapbook-map/index.ts');
const scrapbook = instance({ cats: MOCK_CATS });
observe(scrapbook, 'cats');
assert.equal((scrapbook.data.markers as unknown[]).length, 3);
invoke(scrapbook, 'handleMarkerTap', { currentTarget: { dataset: { catId: '2' } } });
assert.equal((events.at(-1)?.detail as { catId: string }).catId, '2');
const beforeUnknown = events.length;
invoke(scrapbook, 'handleMarkerTap', { currentTarget: { dataset: { catId: 'missing' } } });
assert.equal(events.length, beforeUnknown);
scrapbook.properties.cats = [{ ...MOCK_CATS[0], id: 'missing' }];
observe(scrapbook, 'cats');
assert.equal(scrapbook.data.missingCount, 1);
assert.equal(scrapbook.data.isEmpty, false);
scrapbook.properties.cats = [];
observe(scrapbook, 'cats');
assert.equal(scrapbook.data.isEmpty, true);
assert.equal(scrapbook.data.missingCount, 0);
invoke(scrapbook, 'handleMapTap');
assert.equal(events.at(-1)?.name, 'maptap');

loadRuntime('../../components/cat-sheet/index.ts');

const sheet = instance({ cat: selected });
observe(sheet, 'cat', selected);
invoke(sheet, 'handleLike');
assert.equal(sheet.data.isLiked, true);
observe(sheet, 'cat', MOCK_CATS[1]);
assert.equal(sheet.data.isLiked, false);
observe(sheet, 'cat', null);
assert.equal(sheet.data.isLiked, false);
assert.equal(sheet.data.likedCatId, '');
invoke(sheet, 'handleClose');
assert.equal(events.at(-1)?.name, 'close');

loadRuntime('../../components/cat-map/index.ts');

const map = instance({ cats: MOCK_CATS });
observe(map, 'cats');
assert.ok(Array.isArray(map.data.markers));
assert.equal(map.data.markers.length, MOCK_CATS.length);
const marker = map.data.markers[0] as { iconPath: string; width: number; height: number };
assert.equal(marker.iconPath, '/assets/markers/active.png');
assert.notEqual(marker.iconPath, MOCK_CATS[0].avatar);
assert.equal(marker.width, 60);
for (const cat of MOCK_CATS) {
  assert.ok(readFileSync(resolve(root, `../..${cat.avatar}`)).length > 0);
}
assert.equal('latitude' in map.data, false);
assert.equal('internalLat' in map.data, false);
invoke(map, 'handleRegionChange', { detail: { type: 'end' } });
assert.equal(map.data.pendingCenterRead, true);
invoke(map, 'handleRegionChange', { detail: { type: 'end' } });
assert.ok(centerCallbacks);
centerCallbacks.success({ latitude: 22, longitude: 114 });
assert.ok(scaleCallbacks);
scaleCallbacks.fail({ errMsg: 'scale unavailable' });
assert.equal(map.data.pendingCenterRead, false);
assert.equal(events.at(-1)?.name, 'maperror');
invoke(map, 'handleRegionChange', { detail: { type: 'end' } });
assert.ok(centerCallbacks);
centerCallbacks.success({ latitude: 22, longitude: 114 });
scaleCallbacks.success({ scale: 16 });
assert.equal(map.data.pendingCenterRead, false);
assert.equal(events.at(-1)?.name, 'regionchange');
// A native component can be remounted while an earlier map-context read is pending.
// Detached callbacks must not clear or overwrite state owned by the next instance.
invoke(map, 'handleRegionChange', { detail: { type: 'end' } });
assert.equal(map.data.pendingCenterRead, true);
assert.ok(centerCallbacks);
const staleCenter = centerCallbacks;
const staleEvents = events.length;
assert.ok(definition.lifetimes?.detached);
definition.lifetimes.detached.call(map);
staleCenter.success({ latitude: 99, longitude: 100 });
staleCenter.fail({ errMsg: 'detached center failure' });
assert.equal(map.data.pendingCenterRead, false);
assert.equal(events.length, staleEvents, 'Detached center reads must not emit region/error events');
invoke(map, 'handleRegionChange', { detail: { type: 'end' } });
assert.equal(map.data.pendingCenterRead, false);
const nextMap = instance({ cats: MOCK_CATS });
invoke(nextMap, 'handleRegionChange', { detail: { type: 'end' } });
assert.ok(centerCallbacks);
centerCallbacks.success({ latitude: 22, longitude: 114 });
assert.ok(scaleCallbacks);
const staleScale = scaleCallbacks;
definition.lifetimes.detached.call(nextMap);
staleScale.success({ scale: 1 });
staleScale.fail({ errMsg: 'detached scale failure' });
assert.equal(events.length, staleEvents, 'Detached scale reads must not emit region/error events');
console.log('miniprogram harness: state and actual page/sheet/map callbacks passed');
