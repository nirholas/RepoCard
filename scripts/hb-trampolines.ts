/**
 * Builds src/render/hb-trampolines.wasm: one precompiled WebAssembly module
 * with a trampoline for every function signature harfbuzzjs passes to
 * emscripten's `addFunction`.
 *
 * emscripten wraps a JS callback for the wasm function table by compiling a
 * tiny module at runtime. Cloudflare Workers forbid runtime compilation but
 * allow instantiating a module bundled at deploy time, so the loader in
 * src/render/harfbuzz-workerd.ts instantiates this one instead. For each
 * signature the module imports `e.<sig>` and re-exports it as `<sig>`, which
 * is the same shape emscripten generates.
 *
 *   npm run hb:trampolines          rewrite the .wasm from node_modules/harfbuzzjs
 *   npm run hb:trampolines -- --check   exit 1 if the committed file is stale
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const OUTPUT = fileURLToPath(new URL('../src/render/hb-trampolines.wasm', import.meta.url));
const HBJS = fileURLToPath(new URL('../node_modules/harfbuzzjs/hbjs.js', import.meta.url));

// emscripten's own mapping (wasmTypeCodes in hb.js); `p` is a wasm32 pointer.
const TYPE_CODES: Record<string, number> = { i: 0x7f, p: 0x7f, j: 0x7e, f: 0x7d, d: 0x7c, e: 0x6f };

/** Every signature string passed to addFunction(fn, 'sig') in hbjs.js. */
export function signaturesIn(source: string): string[] {
  const calls = source.split('addFunction(').length - 1;
  const found = [...source.matchAll(/addFunction\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*?,\s*['"]([a-z]+)['"]\s*\)/gs)].map((m) => m[1]!);
  if (found.length !== calls) {
    throw new Error(`hbjs.js has ${calls} addFunction calls but only ${found.length} signatures were recognised`);
  }
  return [...new Set(found)].sort();
}

function uleb(n: number): number[] {
  const out: number[] = [];
  do {
    let byte = n & 0x7f;
    n >>>= 7;
    if (n) byte |= 0x80;
    out.push(byte);
  } while (n);
  return out;
}

const vec = (items: number[][]) => [...uleb(items.length), ...items.flat()];
const name = (s: string) => [...uleb(s.length), ...new TextEncoder().encode(s)];
const section = (id: number, body: number[]) => [id, ...uleb(body.length), ...body];

function valueTypes(sig: string): number[] {
  return [...sig].map((c) => {
    const code = TYPE_CODES[c];
    if (code === undefined) throw new Error(`Unknown signature character "${c}"`);
    return code;
  });
}

export function buildTrampolines(signatures: string[]): Uint8Array<ArrayBuffer> {
  const types = signatures.map((sig) => {
    const results = sig[0] === 'v' ? [] : valueTypes(sig[0]!);
    const params = valueTypes(sig.slice(1));
    return [0x60, ...uleb(params.length), ...params, ...uleb(results.length), ...results];
  });
  const imports = signatures.map((sig, i) => [...name('e'), ...name(sig), 0x00, ...uleb(i)]);
  const exports = signatures.map((sig, i) => [...name(sig), 0x00, ...uleb(i)]);
  return Uint8Array.from([
    0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
    ...section(1, vec(types)),
    ...section(2, vec(imports)),
    ...section(7, vec(exports)),
  ]);
}

export function expectedTrampolines(): Uint8Array<ArrayBuffer> {
  return buildTrampolines(signaturesIn(readFileSync(HBJS, 'utf8')));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const bytes = expectedTrampolines();
  if (process.argv.includes('--check')) {
    const committed = new Uint8Array(readFileSync(OUTPUT));
    const same = committed.length === bytes.length && committed.every((b, i) => b === bytes[i]);
    if (!same) {
      console.error('src/render/hb-trampolines.wasm is stale for the installed harfbuzzjs. Run: npm run hb:trampolines');
      process.exit(1);
    }
    console.log('hb-trampolines.wasm matches harfbuzzjs.');
  } else {
    writeFileSync(OUTPUT, bytes);
    console.log(`Wrote ${OUTPUT} (${bytes.length} bytes).`);
  }
}
