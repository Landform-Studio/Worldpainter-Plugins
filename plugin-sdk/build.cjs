const fs = require("node:fs");
const path = require("node:path");
const { readPackage, MAX_FILE } = require("../src/plugin-format.cjs");
const { inspectWasm } = require("../src/plugin-wasm.cjs");

function buildPlugin(project, destination) {
  const manifest = JSON.parse(fs.readFileSync(path.join(project, "plugin.json"), "utf8"));
  if (manifest.contributes?.generator === "wasm") {
    const bytes = fs.readFileSync(path.join(project, "terrain.wasm"));
    inspectWasm(bytes);
    manifest.contributes.program = bytes.toString("base64");
  }
  const plugin = readPackage(manifest);
  const text = JSON.stringify(plugin, null, 2) + "\n";
  if (Buffer.byteLength(text) > MAX_FILE) throw Error("The WPP package exceeds 256 KB.");
  fs.mkdirSync(destination, { recursive: true });
  const file = path.join(destination, plugin.id + "-" + plugin.version + ".wpp");
  fs.writeFileSync(file, text, "utf8");
  return file;
}

if (require.main === module) {
  try {
    if (!process.argv[2]) throw Error("Usage: node plugin-sdk/build.cjs <plugin source folder> [output folder]");
    console.log(buildPlugin(process.argv[2], process.argv[3] || "dist"));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
module.exports = { buildPlugin };
