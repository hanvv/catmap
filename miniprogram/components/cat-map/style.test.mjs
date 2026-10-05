import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function evaluate(path, globals = {}) {
  const module = { exports: {} };
  const filename = new URL(path, import.meta.url);
  const code = ts.transpileModule(readFileSync(filename, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS }
  }).outputText;
  vm.runInNewContext(code, { module, exports: module.exports, ...globals }, { filename: filename.pathname });
  return module.exports;
}

const config = evaluate('../../config/map.ts');
const valid = { enabled: true, subkey: '  published-key  ', layerStyle: 2 };
const plain = (value) => JSON.parse(JSON.stringify(value));
assert.deepEqual(plain(config.resolveMapStyle(valid)), {
  options: { subkey: 'published-key', layerStyle: 2 }, error: ''
});
assert.deepEqual(plain(config.resolveMapStyle({ ...valid, enabled: false })), {
  options: { subkey: '', layerStyle: 1 }, error: ''
});
assert.deepEqual(plain(config.resolveMapStyle()), { options: { subkey: '', layerStyle: 1 }, error: '' });
for (const subkey of ['', '   ', null, 123]) {
  const result = config.resolveMapStyle({ ...valid, subkey });
  assert.equal(result.options.subkey, '');
  assert.match(result.error, /subkey/);
}
for (const layerStyle of [0, -1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, '2']) {
  const result = config.resolveMapStyle({ ...valid, layerStyle });
  assert.deepEqual(plain(result.options), { subkey: '', layerStyle: 1 });
  assert.match(result.error, /layerStyle/);
}
assert.equal(config.resolveMapStyle({ ...valid, layerStyle: Number.MAX_SAFE_INTEGER }).error, '');

function mapInstance(style) {
  let definition;
  const localConfig = { ...config, MAP_STYLE: style, resolveMapStyle: () => config.resolveMapStyle(style) };
  evaluate('./index.ts', {
    Component: (value) => { definition = value; },
    require: (name) => {
      assert.equal(name, '../../config/map');
      return localConfig;
    }
  });
  assert.ok(definition);
  const events = [];
  const updates = [];
  const instance = {
    ...definition.methods,
    data: { ...definition.data }, properties: { cats: [] },
    setData(patch) { updates.push(plain(patch)); Object.assign(this.data, patch); },
    triggerEvent(name, detail) { events.push({ name, detail: plain(detail) }); }
  };
  assert.equal(typeof definition.lifetimes?.attached, 'function', 'Configuration errors must be reported on attachment');
  definition.lifetimes.attached.call(instance);
  return { instance, events, updates };
}

const disabled = mapInstance({ ...valid, enabled: false });
assert.equal(disabled.instance.data.subkey, '');
assert.equal(disabled.events.length, 0);
const invalid = mapInstance({ ...valid, subkey: ' ' });
assert.equal(invalid.instance.data.subkey, '');
assert.equal(invalid.instance.data.layerStyle, 1);
assert.equal(invalid.events[0].name, 'maperror');
assert.match(invalid.events[0].detail.message, /subkey/);
assert.match(invalid.events[0].detail.message, /默认地图/);
invalid.instance.handleMapError({ detail: { errMsg: 'native failure' } });
assert.equal(invalid.updates.length, 0, 'Invalid configuration never activates a style');

const active = mapInstance(valid);
assert.equal(active.instance.data.subkey, 'published-key');
assert.equal(active.events.length, 0);
const error = { errMsg: 'native ability unavailable', errorCode: 7, unrelated: 'retained' };
active.instance.handleMapError({ detail: error });
assert.equal(active.instance.data.subkey, '');
assert.equal(active.instance.data.layerStyle, 1);
assert.equal(active.updates.length, 1);
assert.equal(active.events[0].detail.errMsg, error.errMsg);
assert.equal(active.events[0].detail.errorCode, error.errorCode);
assert.equal(active.events[0].detail.unrelated, error.unrelated);
assert.match(active.events[0].detail.message, /native ability unavailable/);
assert.match(active.events[0].detail.message, /默认地图/);
active.instance.handleMapError({ detail: { message: 'second failure' } });
assert.equal(active.updates.length, 1, 'Do not retry/reset style on repeated errors');
assert.match(active.events[1].detail.message, /second failure/);
assert.match(active.events[1].detail.message, /默认地图/);

const native = mapInstance({ ...valid, enabled: false });
native.instance.handleMapError({ detail: { errMsg: 'tiles unavailable' } });
assert.equal(native.updates.length, 0);
assert.equal(native.events[0].detail.message, 'tiles unavailable');
const unknown = mapInstance(valid);
unknown.instance.handleMapError({ detail: { ability: 'unknown' } });
assert.equal(unknown.events[0].detail.ability, 'unknown');
assert.equal('errMsg' in unknown.events[0].detail, false, 'Do not invent a native API error');
assert.match(unknown.events[0].detail.message, /默认地图/);
console.log('map style harness: configuration validation and actual component fallback passed');
