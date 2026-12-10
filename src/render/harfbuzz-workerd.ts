/**
 * Cloudflare Workers entry for `harfbuzzjs`, swapped in for the package's own
 * entry by `alias` in wrangler.jsonc. satori (0.33 and later) shapes text with
 * HarfBuzz and awaits the package's default export.
 *
 * The package entry cannot run on Workers. Its emscripten loader picks a host
 * from globals: with `process.versions.node` present it takes the Node path
 * (needs `__dirname` and `fs`), otherwise `WorkerGlobalScope` sends it down
 * the browser web-worker path, which reads `self.location.href` (undefined on
 * Workers) and fetches hb.wasm by URL. Both crash. Here the wasm is bundled as
 * a compiled module and handed to the loader, and for the loader's synchronous
 * preamble only, the globals look like a web worker: `location` exists and
 * `process` does not. Workers run one isolate's JS on one thread, so nothing
 * else can observe the swap, and both are restored before any await.
 *
 * hbjs.js also registers JS callbacks in the wasm function table through
 * emscripten's `addFunction`, which compiles a small module at runtime. Workers
 * forbid that, so the module handed to hbjs gets an `addFunction` that
 * instantiates the precompiled trampolines in hb-trampolines.wasm instead
 * (built by scripts/hb-trampolines.ts).
 *
 * Instantiation waits for the first `await`, so nothing runs at isolate start
 * unless something renders.
 */
import createHarfBuzz from 'harfbuzzjs/hb.js';
import hbjs from 'harfbuzzjs/hbjs.js';
import hbWasm from 'harfbuzzjs/hb.wasm';
import trampolines from './hb-trampolines.wasm';

type HarfBuzz = ReturnType<typeof hbjs>;

let loading: Promise<HarfBuzz> | undefined;

function load(): Promise<HarfBuzz> {
  loading ??= (async () => {
    const restore = presentAsWebWorker();
    let pending: Promise<unknown>;
    try {
      pending = createHarfBuzz({
        instantiateWasm(imports: WebAssembly.Imports, done: (instance: WebAssembly.Instance, module: WebAssembly.Module) => void) {
          WebAssembly.instantiate(hbWasm, imports).then((instance) => done(instance, hbWasm));
          return {};
        },
      });
    } finally {
      restore();
    }
    const module = (await pending) as EmscriptenModule;
    installTrampolines(module);
    return hbjs(module);
  })();
  return loading;
}

interface EmscriptenModule {
  wasmExports: Record<string, unknown>;
  addFunction: (func: (...args: never[]) => unknown, signature: string) => number;
  removeFunction: (index: number) => void;
}

function installTrampolines(module: EmscriptenModule): void {
  const table = module.wasmExports.__indirect_function_table as WebAssembly.Table;
  const signatures = new Set(WebAssembly.Module.imports(trampolines).map((i) => i.name));
  const unbound = () => {
    throw new Error('harfbuzz-workerd: called an unbound trampoline');
  };
  const free: number[] = [];
  module.addFunction = (func, signature) => {
    if (!signatures.has(signature)) {
      throw new Error(`harfbuzz-workerd: no precompiled trampoline for "${signature}". Run npm run hb:trampolines.`);
    }
    const env: Record<string, unknown> = {};
    for (const sig of signatures) env[sig] = sig === signature ? func : unbound;
    const wrapped = new WebAssembly.Instance(trampolines, { e: env as WebAssembly.ModuleImports }).exports[signature];
    const index = free.pop() ?? table.grow(1);
    table.set(index, wrapped as WebAssembly.ExportValue as never);
    return index;
  };
  module.removeFunction = (index) => {
    table.set(index, null as never);
    free.push(index);
  };
}

function presentAsWebWorker(): () => void {
  const scope = globalThis as Record<string, unknown>;
  const saved = (['location', 'process'] as const).map((name) => [name, Object.getOwnPropertyDescriptor(scope, name)] as const);
  Object.defineProperty(scope, 'location', { value: { href: 'https://workers.invalid/' }, configurable: true, writable: true });
  Object.defineProperty(scope, 'process', { value: undefined, configurable: true, writable: true });
  return () => {
    for (const [name, descriptor] of saved) {
      if (descriptor) Object.defineProperty(scope, name, descriptor);
      else delete scope[name];
    }
  };
}

const harfbuzz: PromiseLike<HarfBuzz> = {
  then: (onFulfilled, onRejected) => load().then(onFulfilled, onRejected),
};

export default harfbuzz;
