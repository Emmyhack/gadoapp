declare global {
  var Buffer: typeof import('buffer').Buffer;
  var console: Console;
  var global: typeof globalThis;
}

export {};