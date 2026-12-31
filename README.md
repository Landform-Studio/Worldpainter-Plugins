# Landform Studio Plugin Library

Connect this public repository under **Home → Plugins → GitHub catalog** using `Blizz606/worldpainter-plugins`. Landform Studio reads index.json from the default branch and verifies each WPP download against the index.

| Package | What it adds |
|---|---|
| [Blender Export](packages/blender-1.1.0.wpp) | A Blender export tab for textured GLB scenes, with its own logo |
| [Wave Ridges](packages/wave-ridges-1.0.0.wpp) | A WebAssembly terrain generator |

You can also save a WPP file and select it with **Add manual**. After installation, switch to **Installed** and turn on the plugin.

Plugin maintainers publish packages under packages/ and regenerate index.json with the Landform Studio plugin SDK. Package file names use <id>-<version>.wpp. Publish a new package version when its contents change.

The [SDK guide](plugin-sdk/README.md) explains the manifest, gives source examples and shows how to build a WPP and index a GitHub catalog.
