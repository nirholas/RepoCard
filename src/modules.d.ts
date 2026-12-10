declare module '*.wasm' {
  const module: WebAssembly.Module;
  export default module;
}

declare module '*.woff' {
  const data: ArrayBuffer;
  export default data;
}

// Emscripten loader and JS wrapper inside harfbuzzjs, used by src/render/harfbuzz-workerd.ts.
declare module 'harfbuzzjs/hb.js' {
  const createHarfBuzz: (module?: Record<string, unknown>) => Promise<unknown>;
  export default createHarfBuzz;
}

declare module 'harfbuzzjs/hbjs.js' {
  const hbjs: (module: unknown) => Record<string, unknown>;
  export default hbjs;
}
