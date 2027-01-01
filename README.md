# Landform Studio Library

Connect `Landform-Studio/Worldpainter-Library` under **Home → Library → GitHub catalog**. Discover lists extensions and material presets. Installed shows updates and lets you manage your downloads.

| Package | What it adds |
|---|---|
| [Blender Export](plugins/blender-1.1.0.wpp) | An editor export tab for textured GLB scenes |
| [Wave Ridges](plugins/wave-ridges-1.0.0.wpp) | A WebAssembly terrain generator |
| [The RACE · Summit Circuit](material-presets/race-summit-circuit-1.0.0.json) | Shaded snow, rocky ridges, scree and wet forest valleys |
| [Race Alpine](material-presets/race-alpine-1.0.0.json) | A high snowline and exposed mountain ridges |
| [Wet Woodland](material-presets/wet-woodland-1.0.0.json) | Mossy hollows and gravel streams |

**Add manual** accepts WPP plugins and material preset JSON. New plugins activate after installation. Downloaded material presets appear in the World inspector and Auto Materials.

Publish WPP files as `plugins/<id>-<version>.wpp`. Publish version 1 material preset JSON as `material-presets/<id>-<version>.json` with additional `id`, `version`, `description` and `author` fields. Add the artifact to the root `index.json` under `packages` or `materialPresets` with its version, metadata, path and SHA-256 digest. The app checks the SHA-256 digest for every indexed download. Publish a new version when file contents change.

The [SDK guide](plugin-sdk/README.md) explains the manifest, gives source examples and shows how to build a WPP and index a GitHub catalog.
