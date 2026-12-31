function inspectWasm(bytes) {
  if (bytes.length > 131072 || !WebAssembly.validate(bytes))
    throw Error("The WPP terrain program is not valid WebAssembly.");
  // The numeric ABI has no imports, storage, tables, memory or start function.
  // Reject those sections before instantiation so even unpublished programs
  // cannot allocate module memory or run initialization code.
  let offset = 8;
  while (offset < bytes.length) {
    const section = bytes[offset++];
    let length = 0, shift = 0, value;
    do {
      value = bytes[offset++];
      length += (value & 127) * 2 ** shift;
      shift += 7;
    } while (value & 128);
    if ([2, 4, 5, 8, 9, 11, 12].includes(section))
      throw Error("WPP terrain programs cannot declare imports, memory, tables, data or a start function.");
    offset += length;
  }
  const module = new WebAssembly.Module(bytes);
  const exports = WebAssembly.Module.exports(module);
  if (!exports.some(({ name, kind }) => name === "height" && kind === "function"))
    throw Error("The WPP terrain program must export a height function.");
  return module;
}

module.exports = { inspectWasm };
