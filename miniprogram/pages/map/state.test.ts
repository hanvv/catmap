import assert from 'node:assert/strict';
import { LocationRequestGate } from './location-flow.ts';
import { filterCats, resolveSelectedCat } from './state.ts';
import { MOCK_CATS } from '../../data/cats.ts';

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
console.log('miniprogram harness: location concurrency, filtering, and selection passed');
