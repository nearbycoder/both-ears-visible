// Input-only rehearsal. Durations are expressed in fixed 120 Hz ticks, with
// no way to change the seat or verdict except through the four actual keys.
import { readFileSync } from 'node:fs';
import { loadMachine } from '../public/play/machine.js';

export const bytes = readFileSync(new URL('../public/play/booth.wasm', import.meta.url));
export const fresh = () => loadMachine(bytes);
export const keys = { bow: 1, curl: 2, tuck: 4, bulb: 8 };

export function hold(machine, keys, ticks = 1) {
  for (let i = 0; i < ticks; i++) machine.step(keys);
  return machine.state;
}

export const poses = [
  [
    [1, 144],
    [5, 134],
  ],
  [
    [5, 91],
    [7, 54],
    [5, 99],
  ],
  [
    [7, 162],
    [6, 118],
  ],
  [
    [4, 250],
    [5, 73],
    [4, 64],
    [6, 34],
    [4, 136],
  ],
];
export const masks = [5, 5, 6, 4];
export function settle(m, n, extra = 0) {
  const factor = m.state.easy ? 0.66 : 1;
  for (const [mask, ticks] of poses[n]) hold(m, mask, Math.round(ticks / factor));
  hold(m, masks[n], extra);
}
export function release(m, mask) {
  hold(m, mask | 8, 10);
  if (m.state.mode) {
    let f = 0;
    while (Math.abs(m.state.swell) > 0.015 && f < 240) {
      hold(m, mask | 8);
      f++;
    }
  }
}
export function fire(m, n) {
  release(m, masks[n]);
  hold(m, masks[n], 254);
}
export function thru(m, n = 4) {
  for (let i = 0; i < n; i++) {
    settle(m, i);
    fire(m, i);
  }
  return m.state;
}
