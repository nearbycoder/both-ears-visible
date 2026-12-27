import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fresh, bytes, hold, thru, fire, settle, release } from './replay.mjs';
import { FIELDS } from '../public/play/layout.js';
import { COUNT, HELD, FREE, REJECT, WON, EXPOSE } from '../public/play/machine.js';

test('the browser runs a self-contained Blood module with the declared C layout', async () => {
  const module = new WebAssembly.Module(bytes);
  assert.deepEqual(WebAssembly.Module.imports(module), []);
  const ex = WebAssembly.Module.exports(module).map(e => e.name);
  for (const name of ['memory', 'blood_alloc', 'step', 'boot', 'layout']) assert(ex.includes(name));
  const source = readFileSync('engine/booth.blood', 'utf8');
  const declared = [...source.matchAll(/^    (\w+): f64 = 0\.0/gm)].map(v => v[1]);
  assert.deepEqual(FIELDS, declared);
  const m = await fresh();
  // Bypass even machine.js and call Blood's native export on WASM memory.
  const prior = [...m.data];
  for (let i = 0; i < 140; i++) m.api.step(m.ptr, 1);
  assert.equal(m.state.tick, 140);
  assert(m.data.filter((v, i) => v !== prior[i]).length > 10);
  assert(m.state.roll > 2.8);
});

for (const mode of [0, 1])
  for (const easy of [false, true]) {
    test(
      (mode ? 'ferry' : 'airport') + ' is beatable through four keys, wide catches ' + easy,
      async () => {
        const m = await fresh();
        m.reset(mode, easy);
        for (let n = 0; n < 4; n++) {
          settle(m, n);
          if (!mode) assert.equal(m.state.guide, 0, 'green guide at stop ' + n);
          fire(m, n);
          assert.equal(m.state.fault, 0);
          assert.equal(m.state.snaps, n + 1);
          assert.equal(m.state.stage, n + 1);
          assert(m.state.quality > 60);
        }
        assert.equal(m.state.phase, WON);
        hold(m, 15, 600);
        assert.equal(m.state.snaps, 4);
      }
    );
  }

test('no static chord clears every seat', async () => {
  const m = await fresh();
  for (let keys = 0; keys < 8; keys++) {
    m.reset();
    for (let i = 0; i < 4; i++) {
      hold(m, keys, 220);
      hold(m, keys | 8, 8);
      hold(m, keys, 254);
      if (m.state.phase === REJECT) break;
    }
    assert.equal(m.state.phase, REJECT, 'static mask ' + keys);
    assert(m.state.stage <= 1);
  }
});

test('the pressure and recoil are real, there are three timed beats and a 60-sample scan', async () => {
  const m = await fresh(),
    g = m.state;
  settle(m, 0);
  hold(m, 13, 500);
  assert.equal(g.phase, HELD);
  assert(g.pull > 12);
  hold(m, 5);
  assert.equal(g.phase, COUNT);
  assert.equal(g.timer, 194);
  assert(g.vp < 0);
  hold(m, 5, 64);
  assert.equal(g.timer, 130);
  hold(m, 5, 65);
  assert.equal(g.timer, 65);
  hold(m, 5, 65);
  assert.equal(g.phase, EXPOSE);
  assert.equal(g.timer, 59);
  hold(m, 5, 58);
  assert.equal(g.stage, 0);
  assert.equal(g.timer, 1);
  hold(m, 5);
  assert.equal(g.stage, 1);
});

test('a slip during the sweep fails even if it started green', async () => {
  const m = await fresh(),
    g = m.state;
  settle(m, 0);
  release(m, 5);
  hold(m, 5, 207);
  assert.equal(g.guide, 0);
  assert.equal(g.phase, EXPOSE);
  hold(m, 1, 47);
  assert.equal(g.phase, REJECT);
  assert(g.fault !== 0);
  assert(g.blur > 196);
});

test('one can rescue a bad pose during the countdown', async () => {
  const m = await fresh(),
    g = m.state;
  hold(m, 1, 135);
  assert.equal(g.guide, 7);
  hold(m, 9, 3);
  hold(m, 1, 29);
  hold(m, 5, 225);
  assert.equal(g.phase, FREE);
  assert.equal(g.stage, 1);
});

test('last pose cannot skip the loop and one lost tile costs the whole strip', async () => {
  const m = await fresh(),
    g = thru(m, 3);
  assert.equal(g.looped, 1);
  hold(m, 6, 500);
  assert.notEqual(g.guide, 0);
  settle(m, 3);
  assert.equal(g.guide, 0);
  assert.equal(g.stage, 3);
  assert.equal(g.looped, 0);
  release(m, 4);
  hold(m, 4, 130);
  hold(m, 5, 25);
  hold(m, 4, 99);
  assert.equal(g.snaps, 4);
  assert.equal(g.phase, REJECT);
  assert.equal(g.fault, 5);
  hold(m, 0, 450);
  assert(Math.abs(g.seat_y) < 0.01);
  m.reset();
  assert.equal(g.stage, 0);
  assert.equal(g.snaps, 0);
  assert.equal(g.fault, 0);
  assert.equal(thru(m).phase, WON);
});

test('timing relative to the wave matters on the ferry', async () => {
  const m = await fresh();
  m.reset(1);
  settle(m, 0);
  hold(m, 13, 30);
  for (let i = 0; i < 500 && m.state.swell < 0.99; i++) hold(m, 13);
  hold(m, 5, 254);
  assert.equal(m.state.phase, REJECT);
});

test('an uncurled neck at the third seat reaches the lens and loses the strip by a nose', async () => {
  const m = await fresh(),
    g = thru(m, 2);
  hold(m, 5, 200);
  assert.equal(g.zoom, 8);
  assert(Math.abs(g.face_x - 8 * 20.7) < 0.1 && Math.abs(g.face_y + 8 * 30) < 0.1);
  assert.equal(g.nose, 0);
  assert.equal(g.guide, 3);
  release(m, 5);
  hold(m, 5, 254);
  assert.equal(g.fault, 3);
  assert.equal(g.phase, REJECT);
});

test('timed releases are forgiving within the band and miss on both sides', async () => {
  const m = await fresh();
  for (const [ticks, pass] of [
    [22, false],
    [37, true],
    [53, true],
    [71, true],
    [97, false],
  ]) {
    m.reset();
    thru(m, 1);
    hold(m, 5, 120);
    hold(m, 7, ticks);
    hold(m, 5, 200);
    assert.equal(m.state.curl_catch > 0, pass, 'release at ' + ticks);
    assert.equal(m.state.guide === 0, pass);
  }
});
test('fixed clock is deterministic and stays finite through changing inputs', async () => {
  const a = await fresh(),
    b = await fresh();
  for (let mode = 0; mode < 2; mode++) {
    a.reset(mode);
    b.reset(mode);
    for (let i = 0; i < 10000; i++) {
      const k = (Math.imul(i >> 4, 1487371) >>> 4) & 7;
      a.step(k);
      b.step(k);
      if (i % 97 === 0) {
        assert.deepEqual([...a.data], [...b.data]);
        assert(a.data.every(Number.isFinite));
        assert(a.state.bow >= 0 && a.state.bow <= 1.017);
        assert(a.state.curl >= 0 && a.state.curl <= 1.025);
        assert(a.state.tuck >= 0 && a.state.tuck <= 1.055);
      }
    }
    assert.equal(a.state.snaps, 0);
  }
});
