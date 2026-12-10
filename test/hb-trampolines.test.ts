import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OUTPUT, buildTrampolines, expectedTrampolines, signaturesIn } from '../scripts/hb-trampolines';

describe('HarfBuzz trampolines for Workers', () => {
  it('cover every addFunction signature in the installed harfbuzzjs (run npm run hb:trampolines if not)', () => {
    expect([...new Uint8Array(readFileSync(OUTPUT))]).toEqual([...expectedTrampolines()]);
  });

  it('produce the module emscripten would compile, one import and export per signature', () => {
    const module = new WebAssembly.Module(buildTrampolines(['vi', 'ippip']));
    expect(WebAssembly.Module.imports(module)).toEqual([
      { module: 'e', name: 'vi', kind: 'function' },
      { module: 'e', name: 'ippip', kind: 'function' },
    ]);
    const seen: number[] = [];
    const instance = new WebAssembly.Instance(module, { e: { vi: (n: number) => seen.push(n), ippip: () => 7 } });
    (instance.exports.vi as (n: number) => void)(42);
    expect(seen).toEqual([42]);
    expect((instance.exports.ippip as () => number)()).toBe(7);
  });

  it('refuses to guess when a call site is not recognised', () => {
    expect(() => signaturesIn("addFunction(fn, sig)")).toThrow(/1 addFunction calls/);
  });
});
