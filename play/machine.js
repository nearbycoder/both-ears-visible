import { FIELDS } from './layout.js';

export const HZ = 120;
export const BOW = 1,
  CURL = 2,
  TUCK = 4,
  BULB = 8;
export const FREE = 0,
  HELD = 1,
  COUNT = 2,
  EXPOSE = 3,
  REJECT = 5,
  WON = 6;
export const TERMINAL = 0,
  FERRY = 1;

export async function loadMachine(bytes) {
  if (!bytes) {
    const response = await fetch(new URL('./booth.wasm', import.meta.url));
    if (!response.ok) throw new Error('Cannot load booth.wasm (' + response.status + ')');
    bytes = await response.arrayBuffer();
  }
  const { instance } = await WebAssembly.instantiate(bytes, {});
  return new Machine(instance.exports);
}

// Thin ABI adapter. One allocation, input bit mask in, pose + camera state out.
// No mirror of the integrator or verdict code exists on the JS side.
class Machine {
  constructor(api) {
    api.__wasm_call_ctors?.();
    if (api.layout() !== 1) throw new Error('Incompatible photo booth');
    this.api = api;
    this.ptr = api.blood_alloc(FIELDS.length * 8, 16) >>> 0;
    if (!this.ptr) throw new Error('The booth has run out of film.');
    this.data = new Float64Array(api.memory.buffer, this.ptr, FIELDS.length);
    const view = this.data;
    this.state = {};
    FIELDS.forEach((key, index) => {
      Object.defineProperty(this.state, key, { enumerable: true, get: () => view[index] });
    });
    this.reset();
  }
  reset(mode = TERMINAL, gentle = false) {
    this.api.boot(this.ptr, mode, Number(gentle));
    return this.state;
  }
  step(mask) {
    this.api.step(this.ptr, mask);
    return this.state;
  }
}
