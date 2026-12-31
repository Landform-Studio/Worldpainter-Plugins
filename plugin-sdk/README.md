# WorldPainter Plugin SDK

WorldPainter loads versioned `.wpp` packages. Write your manifest in `plugin.json`, build it with the SDK, and install the result via **Plugins → Add manual**. Then enable the plugin in **Installed**. A plugin's enabled state and its installed version are saved per profile.

## 1. Create a plugin

Use the [Blender Export example](examples/blender-export/plugin.json) for an exporter or [Wave Ridges](examples/wave-ridges/plugin.json) for a terrain generator. Each plugin lives in its own source folder. The manifest has these fields.

| Field | Meaning |
|---|---|
| `format` | Always `worldpainter-plugin` |
| `api` | Plugin API version. Use `1`. |
| `id` | Stable lowercase identifier with digits and hyphens allowed. Avoid names already in your catalog. |
| `name`, `description`, `author` | The title, summary and publisher shown in Discover |
| `version` | Three numeric components such as `1.0.0`. Increase it for each release. |
| `help` | Optional list of up to eight short instructions shown behind the help icon |
| `contributes` | Contribution object for a terrain generator or GLB exporter |

Place an optional `logo.png` next to `plugin.json`. The builder embeds it in the package. PNGs can be up to 48 KB and 1024 × 1024 pixels. Logos up to 8 KB also appear in Discover before installation. Use a transparent background and leave a little room around the artwork.

### Terrain presets

Set `contributes.type` to `terrain` and `generator` to `blank`, `flat`, `peaks`, `islands` or `crater`. Supply integer defaults for `seed`, `sea` and `baseHeight`. Sea level can range from −63 to 250 and base height from −63 to 319. Enabled terrain plugins appear under Installed with **Use preset**.

### Programmable terrain

Set `generator` to `wasm`, provide the same manifest defaults, and put `terrain.wasm` next to `plugin.json`. Export a function named `height` with four arguments `(x: i32, z: i32, size: i32, seed: i32)`. It returns one number representing the terrain height at that coordinate. The editor clamps heights to −64 through 319. A preview uses a smaller grid, so use normalized coordinates if the same features should appear across world sizes. Prefer deterministic, inexpensive work per column and avoid depending on the order of calls.

For example, edit [terrain.wat](examples/wave-ridges/terrain.wat) and compile it with the [WebAssembly Binary Toolkit](https://github.com/WebAssembly/wabt).

```powershell
wat2wasm path/to/plugin/terrain.wat -o path/to/plugin/terrain.wasm
```

The worker calls your WebAssembly function with numeric parameters only. Modules cannot declare imports, memory, tables, data or a start function. They cannot read projects, call the network, access the filesystem or use Electron APIs. Non-numeric results fail the job, and the worker is terminated on timeout. Packages are limited to 256 KB.

### Export contributions

Set `contributes.type` to `export`. Set `label` to the tab label and `host` to `glb` for standard GLB export or `blender-glb` to include the option to open the result in Blender. Enabling the package adds its own tab to the editor export dialog. The host provides geometry, textures, progress, cancellation and safe file writes. The Blender package registers the feature and includes its instructions. Mesh generation and launching Blender are provided by WorldPainter's host.

Plugin API 1 exposes terrain generation and GLB export. It does not expose arbitrary JavaScript, editing hooks, custom panels or extra native export engines.

## 2. Build and test a WPP

```powershell
node plugin-sdk/build.cjs path/to/plugin path/to/catalog/packages
```

The output is `<id>-<version>.wpp`. The builder validates the manifest and embeds the compiled WebAssembly program when supplied. The checked-in Wave Ridges binary is ready to build. In the WorldPainter source workspace, `npm run plugins:build` rebuilds both examples and their local index.

To test a package, choose it with **Add manual**, enable it under **Installed**, exercise the contribution, and check that disabling it removes the corresponding action or tab.

## 3. Publish a GitHub catalog

Create a public GitHub repository. Build or copy packages into its `packages` directory, then run the index builder against the checkout.

```powershell
node plugin-sdk/index.cjs path/to/catalog
```

Commit the packages and generated `index.json` together to the repository's default branch. The index lists the newest version of each plugin and includes a SHA-256 checksum for each file. A checksum verifies the bytes against the chosen catalog. Choose catalog publishers you trust.

In WorldPainter, open **Plugins → GitHub catalog**, enter `owner/repository`, and choose **Sync catalog**. Discover shows the indexed packages. **Download** installs a selected package. In **Installed**, use **Check for updates** or filter by **Updates available**. **Update to v…** downloads a newer version from the same source and retains its enabled state. The app checks the selected repository when you reopen Plugins and retains the most recent catalog for offline browsing. The bundled Blender and Wave Ridges packages can be installed offline. Downloaded plugins also remain usable offline.
