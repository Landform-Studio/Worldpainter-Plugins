const FORMAT = "worldpainter-plugin";
const API = 1;
const MAX_FILE = 256 * 1024;
const MAX_INDEX = 2 * 1024 * 1024;
const MAX_LOGO = 48 * 1024;
const MAX_INDEX_LOGO = 8 * 1024;
const MAX_ENTRIES = 128;
const pluginId = /^[a-z0-9][a-z0-9-]{0,47}$/;
const engines = new Set(["blank", "flat", "peaks", "islands", "crater"]);
const allowedHosts = new Set(["glb", "blender-glb"]);
const semver = /^(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})$/;
const reserved = new Set(["java", "png"]);
const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const plain = (value, max) => typeof value === "string" && value.trim() && value.length <= max;
const validId = (id) => typeof id === "string" && pluginId.test(id) && !reserved.has(id);

function pluginVersionOrder(a, b) {
  const left = a.split(".").map(Number), right = b.split(".").map(Number);
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
}

function repositoryRef(value) {
  const match = /^(?:https:\/\/github\.com\/)?([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,100})(?:\/)?$/i.exec(value?.trim?.());
  if (!match || [".", ".."].includes(match[2])) throw Error("Enter a public GitHub repository as owner/name.");
  return match[1] + "/" + match[2];
}

function readLogo(value, limit) {
  if (value === undefined) return;
  const invalid = () => Error("The plugin logo must be a PNG no larger than 1024 × 1024 pixels.");
  if (typeof value !== "string" || value.length > Math.ceil(limit / 3) * 4 ||
      value.length % 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) throw invalid();
  const length = value.length * 3 / 4 - (value.endsWith("==") ? 2 : value.endsWith("=") ? 1 : 0);
  if (length < 33 || length > limit) throw invalid();
  const header = atob(value.slice(0, 32));
  if (!header.startsWith("\x89PNG\r\n\x1a\n\x00\x00\x00\x0dIHDR")) throw invalid();
  const dimension = (start) => (header.charCodeAt(start) * 0x1000000) +
    (header.charCodeAt(start + 1) << 16) + (header.charCodeAt(start + 2) << 8) + header.charCodeAt(start + 3);
  if (!integer(dimension(16), 1, 1024) || !integer(dimension(20), 1, 1024)) throw invalid();
  return value;
}

function readPackage(value) {
  const { format, api, id, name, version, description, author, help, contributes } = value || {};
  if (format !== FORMAT || api !== API) throw Error("This file is not a WPP package for plugin API 1.");
  if (!validId(id) || !plain(name, 60) || typeof version !== "string" || !semver.test(version) ||
      !plain(description, 180) || !plain(author, 60)) throw Error("The WPP manifest has invalid metadata.");
  if (help !== undefined && (!Array.isArray(help) || help.length > 8 || help.some((step) => !plain(step, 240))))
    throw Error("Plugin help must contain up to eight short instructions.");
  const logo = readLogo(value.logo, MAX_LOGO);
  const meta = { format, api, id, version, name: name.trim(), description: description.trim(), author: author.trim(), help,
    ...(logo ? { logo } : {}) };
  if (contributes?.type === "terrain" && id !== "blender") {
    const { generator, seed, sea, baseHeight, program } = contributes;
    if (!engines.has(generator) && generator !== "wasm" ||
        !integer(seed, -2147483648, 2147483647) || !integer(sea, -63, 250) || !integer(baseHeight, -63, 319))
      throw Error("The WPP terrain contribution is invalid.");
    if (generator === "wasm") {
      if (typeof program !== "string" || program.length > 176000 ||
          program.length % 4 || !/^[a-zA-Z0-9+/]+={0,2}$/.test(program))
        throw Error("The WPP terrain program is missing or invalid.");
    }
    return { ...meta, contributes: { type: "terrain", generator, seed, sea, baseHeight,
      ...(generator === "wasm" ? { program } : {}) } };
  }
  if (contributes?.type === "export" && allowedHosts.has(contributes.host) && plain(contributes.label, 24) &&
      (id !== "blender" || contributes.host === "blender-glb")) {
    return { ...meta, contributes: { type: "export", host: contributes.host, label: contributes.label.trim() } };
  }
  throw Error("The WPP contribution is not supported by plugin API 1.");
}

function readIndex(value) {
  if (value?.format !== "worldpainter-index" || value.api !== API ||
      !Array.isArray(value.packages) || value.packages.length > MAX_ENTRIES)
    throw Error("The repository must contain an API 1 index.json.");
  const seen = new Set();
  return value.packages.map((entry) => {
    const { id, version, name, description, author, kind, file, sha256 } = entry || {};
    if (!validId(id) || seen.has(id) || typeof version !== "string" || !semver.test(version) ||
        !plain(name, 60) || !plain(description, 180) || !plain(author, 60) ||
        !["terrain", "export"].includes(kind) || file !== "packages/" + id + "-" + version + ".wpp" ||
        typeof sha256 !== "string" || !/^[0-9a-f]{64}$/.test(sha256))
      throw Error("The plugin index contains an invalid entry.");
    seen.add(id);
    const logo = readLogo(entry.logo, MAX_INDEX_LOGO);
    return { id, version, name, description, author, kind, file, sha256, ...(logo ? { logo } : {}) };
  });
}

module.exports = { FORMAT, API, MAX_FILE, MAX_INDEX, MAX_LOGO, MAX_INDEX_LOGO, MAX_ENTRIES,
  readPackage, readIndex, repositoryRef, pluginVersionOrder };
