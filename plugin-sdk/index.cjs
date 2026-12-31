const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { API, readPackage, readIndex, pluginVersionOrder, MAX_FILE, MAX_INDEX_LOGO } = require("../src/plugin-format.cjs");
const { inspectWasm } = require("../src/plugin-wasm.cjs");

function buildIndex(directory) {
  const packages = new Map(), folder = path.join(directory, "packages");
  for (const name of fs.readdirSync(folder).sort()) {
    if (!name.endsWith(".wpp")) continue;
    const file = path.join(folder, name);
    if (fs.statSync(file).size > MAX_FILE) throw Error("Package exceeds 256 KB: " + name);
    const bytes = fs.readFileSync(file);
    const plugin = readPackage(JSON.parse(bytes.toString("utf8")));
    const kind = plugin.contributes.type;
    if (kind === "terrain" && plugin.contributes.program)
      inspectWasm(Buffer.from(plugin.contributes.program, "base64"));
    if (name !== plugin.id + "-" + plugin.version + ".wpp")
      throw Error("Name the package <id>-<version>.wpp: " + name);
    const current = packages.get(plugin.id);
    if (current && pluginVersionOrder(plugin.version, current.version) <= 0) continue;
    const { id, version, name: label, description, author, logo } = plugin;
    packages.set(id, { id, version, name: label, description, author, kind, file: "packages/" + name,
      ...(logo && Buffer.from(logo, "base64").length <= MAX_INDEX_LOGO ? { logo } : {}),
      sha256: createHash("sha256").update(bytes).digest("hex") });
  }
  const index = { format: "worldpainter-index", api: API, packages: [...packages.values()] };
  readIndex(index);
  fs.writeFileSync(path.join(directory, "index.json"), JSON.stringify(index, null, 2) + "\n");
  return index;
}

if (require.main === module) {
  try { console.log("Indexed", buildIndex(process.argv[2] || "plugin-library").packages.length, "packages"); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { buildIndex };
