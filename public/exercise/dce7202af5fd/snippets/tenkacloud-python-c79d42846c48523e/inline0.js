
class Ended extends Error {}

/** Runs the module to its end. `call` answers everything that it imports. */
export function start(module, call) {
  let memory;
  const imports = {};
  for (const { module: from, name } of WebAssembly.Module.imports(module)) {
    imports[from] ??= {};
    imports[from][name] = (...given) => {
      const code = call(name, BigUint64Array.from(given, BigInt), new Uint8Array(memory.buffer));
      if (code < 0) throw new Ended();
      return code;
    };
  }
  const { exports } = new WebAssembly.Instance(module, imports);
  memory = exports.memory;
  try {
    exports._start();
  } catch (error) {
    if (!(error instanceof Ended)) throw error;
  }
}
