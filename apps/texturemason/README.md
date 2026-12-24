

<p align="center">
  <img src="assets/app-icon/hicolor/256x256/apps/mason.app.texture.png" width="128" height="128" alt="TextureMason icon: an engraved zebra on a copper tile">
</p>

<h1 align="center">TextureMason</h1>

<p align="center">
  <b>3D texture painting; an open-source, modern texture painting application, built in pure Rust.</b>
</p>

<p align="center">
  A fast, open-source 3D texture painting workflow: paint PBR materials straight onto your models in
  layers with masks, bake mesh maps, drive smart materials from them and export textures for any
  engine. It runs natively on macOS, Windows, Linux and FreeBSD, and in the browser via WebAssembly.
  Built by the Mason team.
</p>

<p align="center">
  <img alt="Status: in active development" src="https://img.shields.io/badge/status-in%20active%20development-c2672b?style=flat-square">
  <img alt="Written in pure Rust" src="https://img.shields.io/badge/pure-Rust-b83a24?style=flat-square&logo=rust&logoColor=white">
  <img alt="Runs on macOS, Windows, Linux, FreeBSD and the web" src="https://img.shields.io/badge/runs%20on-macOS%20%C2%B7%20Windows%20%C2%B7%20Linux%20%C2%B7%20FreeBSD%20%C2%B7%20Web-555555?style=flat-square">
  <img alt="MCP server for agents" src="https://img.shields.io/badge/agents-MCP%20server-555555?style=flat-square">
  <img alt="License: MIT OR Apache-2.0" src="https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-555555?style=flat-square">
  <br>
</p>

<p align="center">
  <a href="https://github.com/rofiqmpi"><img alt="Join the Mason community on GitHub" src="https://img.shields.io/badge/Join%20us%20on%20Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" height="40"></a>
</p>

<p align="center">
</p>

<br>

<p align="center">
  <img src="docs/images/texturecraft-workspace.png" alt="The TextureMason workspace: the material library on the left; the 3D viewport and the 2D UV view of a 1970s portable TV in aged cream plastic with a hand-drawn crayon flower; and the texture set list, the layer stack with its Crayon doodle and Wear and dirt folders, and the fill layer properties on the right" width="100%">
  <br><sub><b>The workspace</b>: asset shelf, 3D viewport, 2D UV view, texture sets, layer stack and properties</sub>
</p>

> [!NOTE]
> **Mason is a community of artists from all walks of life.** Painters, sculptors, game
> artists, photographers, filmmakers, illustrators, designers, hobbyists, and people who picked up
> a stylus last week. If you make things, you belong here. **[Come say hi on GitHub](https://github.com/rofiqmpi).**

<p align="center">
  <a href="#a-look-around">A look around</a> ·
  <a href="#made-in-texturecraft">Made in TextureMason</a> ·
  <a href="#why-texturecraft">Why TextureMason</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#status">Status</a> ·
  <a href="#downloads">Downloads</a> ·
  <a href="#the-crafting-apps">The Mason apps</a> ·
  <a href="#license-and-credits">License</a>
</p>

## A look around

<table>
<tr>
<td width="50%" valign="top">
  <img src="docs/images/texturecraft-bake.png" alt="Bake mode on the portable TV: its seven texture sets and the mesh map bakers on the left, the common bake parameters below them, and the Bake selected textures button under the viewport" width="100%">
  <p align="center"><sub><b>Bake mesh maps</b>: ambient occlusion, curvature, thickness and more, ray traced on the GPU</sub></p>
</td>
<td width="50%" valign="top">
  <img src="docs/images/texturecraft-export.png" alt="The Export textures dialog: texture sets to export, the output directory, an output template, file type, size, padding and normal map format" width="100%">
  <p align="center"><sub><b>Export textures</b>: presets for common engines, or your own output templates with channel packing</sub></p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
  <img src="docs/images/texturecraft-rendering.png" alt="Rendering mode: the portable TV path traced on the GPU at 256 samples with denoising, the curved screen catching the studio light, and the render settings in a card over the viewport" width="100%">
  <p align="center"><sub><b>Rendering mode</b> (F10): your textures path traced on the GPU, with a denoiser</sub></p>
</td>
<td width="50%" valign="top">
  <img src="docs/images/texturecraft-light.png" alt="TextureMason in the light brightness level with the blue accent: the same panels as tiles on a light background around the dark 3D viewport" width="100%">
  <p align="center"><sub><b>Light theme</b>: four brightness levels and seven accent colours</sub></p>
</td>
</tr>
</table>

## Made in TextureMason

Two original props, modelled procedurally by contributors, textured layer by layer with TextureMason's
own materials, masks and mesh-map generators (no textures or models from anywhere else) and path
traced on the GPU by `texturecraft-cli render`.

<table>
<tr>
<td width="50%" valign="top">
  <img src="docs/images/texturecraft-lantern.png" alt="A path-traced storm lantern on a dark stage: red enamel chipped to bare steel on the edges, rust and grime in the seams, a cream pinstripe, a tarnished brass burner and knob, rusty guard wires and a glowing flame behind the glass globe" width="100%">
  <p align="center"><sub><b>Storm lantern</b>: chipped enamel, rust, soot and a lit flame over eight texture sets</sub></p>
</td>
<td width="50%" valign="top">
  <img src="docs/images/texturecraft-camera.png" alt="A path-traced vintage rangefinder camera: black enamel worn through to brass along the edges and corners of the top plate, cognac leatherette, knurled chrome dials, a black lens barrel with an engraved distance scale and a coated front element" width="100%">
  <p align="center"><sub><b>Rangefinder camera</b>: black paint brassing, leatherette, chrome and coated glass</sub></p>
</td>
</tr>
</table>

## Why TextureMason

- **Familiar.** The layout, tools, menus, panels and shortcuts texture artists already know: texture
  sets, a layer stack with per-channel blending, masks and generators, smart materials, the tool
  shelf, the 3D and 2D views. You already know how to use it.
- **Fast.** A tiled, copy-on-write texel engine on every CPU core and a wgpu viewport (Vulkan,
  Metal, DX12, WebGPU). Mesh maps bake on the GPU about 12× faster than on the CPU, Rendering mode
  path traces about 25× faster, and 8K texture sets stay responsive while you paint.
- **Seamless.** Brush stamps live on the 3D surface, so strokes flow across UV seams, and the
  camera's visibility keeps paint off the back of your model.
- **Robust.** No panics in shipped code, every command tested with hostile input, unlimited undo
  from copy-on-write snapshots, and lossless `.tcraft` projects.
- **Open.** glTF/GLB, FBX, COLLADA, USD, Alembic, OBJ, PLY and STL in; PNG, JPEG, TGA, TIFF, BMP,
  WEBP, EXR and HDR textures out at 8, 16 or 32 bits, with UDIM tiles; textured OBJ, GLB and USD
  mesh export. Every material, environment, brush alpha and built-in mesh is procedural.
- **Works with MaterialMason.** Node-based materials from
  shelf) paint and fill like any material, and their graph inputs stay sliders, colors and
  presets here: each change re-cooks the material at the texture set's resolution, with this
  mesh's baked maps feeding the graph.
- **Agent-native.** Every menu item and tool is a command you can drive from the CLI, a JSON
  control channel or an **MCP server**, so Claude and other agents can paint, bake and export the
  way a person does.
- **Everywhere.** One codebase for the desktop apps and the same UI in the browser.

The full list of what's in it is in [`docs/features.md`](docs/features.md).

## Quick start

```sh
cd texturecraft

cargo run --release -p texturecraft                          # desktop app (starts with no project)
cargo run --release -p texturecraft -- model.glb             # a new project from a mesh
cargo run --release -p texturecraft -- --control 7878        # + JSON control channel
cargo run --release -p texturecraft-cli -- mcp --headless --read-root "$PWD" --write-root "$PWD"   # MCP server (stdio)
cargo run --release -p texturecraft-cli -- new builtin:crate crate.tcraft --sample
cargo run --release -p texturecraft-cli -- render crate.tcraft crate.png --samples 256   # path traced
cargo run --release -p texturecraft-cli -- export crate.tcraft textures                 # headless export
cd apps/texturecraft-web && trunk serve                      # web build
cargo xtask ci                                               # fmt, clippy, tests, layering, wasm (not on Windows)
```

You need Rust 1.95 or newer. The app opens with no project (**File ▸ Open sample project** loads a baked one, and **File ▸ Close** returns to the empty state).
**File ▸ New project** starts from your own mesh file and a project template. TextureMason generates UVs if the mesh has none.

Japanese, Chinese, Korean and Arabic interface text uses the fonts of
build input (releases always use it): `CRAFT_FONTS_DIR="$PWD/../craft-fonts" cargo run --release -p texturecraft`
(an absolute path). Without it, the desktop app uses the installed system fonts.

If the app cannot start (no usable GPU, say) or has to close, it says why in a message box and
appends the details to `errors.log` beside its settings (`%APPDATA%\TextureMason\data` on Windows,
`~/Library/Application Support/TextureMason` on macOS, `~/.local/share/texturecraft` on Linux).
On a machine with several GPUs, `--gpu <part of the name>` or `--power-pref high` picks one.

### Use it from Claude Code and other agents

TextureMason's MCP server is `texturecraft-cli mcp`: you register the command, and the MCP client
starts it and speaks MCP with it on stdin/stdout. Install the CLI from the root of a checkout with
`cargo install --path apps/texturecraft-cli --locked`, or build it with
`cargo build --release -p texturecraft-cli` and use `target/release/texturecraft-cli` from there.
Register it by its absolute path.

**Without a window** (headless): give it the folders the agent may read and write, as absolute
paths of folders that exist. It refuses to start without both, and reaches no file outside them:

```sh
claude mcp add texturecraft -- /abs/path/to/texturecraft-cli mcp --headless --read-root /work/project --write-root /work/project
```

**In the open window**: turn agents on in TextureMason, under **Edit ▸ Settings ▸ AI Agents**: tick
**Let AI agents use this window** (off by default, also when an earlier version saved a Control
Port; **Allow Agent Control** off still refuses agents). With the suite's `AI-MCP` flag, the *AI
agents* switch in the Mason settings decides instead, and the page also sets the agent folders and
what happens while TextureMason is closed. Then register plain `texturecraft-cli mcp` (no
`--headless`, no roots): tool calls go to the open window, which `mcp` finds by itself through the
connection file the window publishes in its settings folder (no port or token in the client's
configuration). A window started with `--control` doesn't publish it, so start TextureMason
without `--control` for this setup (or use `mcp --bridge` for that run: there the path tools are
unavailable, and `project_save` without a path is File ▸ Save, outside the agent folders). In the
open window its files are opened and saved in the agent folders, by default
`Documents/Mason/Agents/TextureMason` (folders saved on that page win, also after the flag is
gone). A session that went without a window (TextureMason closed, or agents off) stays so until
the MCP client restarts it: restart it after opening TextureMason or turning agents on. While agents
are off when it starts, plain `mcp` works without a window and needs both roots, as above; with the
`AI-MCP` flag it starts without them, and while the switch keeps agents out it then reaches files
only below roots given to it (none without them). **Allow Agent Control** and the consent govern this agent link only: `texturecraft
--control <port>` starts its own control server whatever they say, which `mcp --bridge <port>` can
use (still works for now, but deprecated).

```sh
claude mcp add texturecraft -- /abs/path/to/texturecraft-cli mcp
```

The details are in [`docs/control-protocol.md`](docs/control-protocol.md).

## Status

TextureMason is under active development. [**ROADMAP.md**](ROADMAP.md) has the parity estimate by
area, the remaining work and what's next.

**Where we are (2026-11-01):** we estimate about 93% of a texture artist's daily workflow works end
to end, weighted by how much of the day each area carries: importing meshes, texture sets and UDIM
tiles, the layer stack with masks, effects and smart materials, every painting tool, baking, the PBR
viewport and Rendering mode, export presets and templates, and the full menu set. The interface
speaks English, French, German, Spanish, Portuguese, Italian, Japanese, Chinese, Korean and Arabic;
[localization-parity.md](docs/localization-parity.md) has the details. The scores are self-assessed
from our code against public documentation.

**What's missing:**
- hardware ray tracing in Rendering mode;
- pen tilt, and pen pressure on Linux, macOS and desktop browsers (the windowing layer doesn't
  report them yet);
- Alembic files in the older HDF5 container, and Alembic animation (the first sample is read);
- a native-speaker review of the translations;
- the first signed release on every platform.

**Where we're going:** the first release, v0.1.0, on every platform; then the remaining rendering
and file format gaps. The ranked list is in [`ROADMAP.md`](ROADMAP.md).

**Workspace:** `crates/{core, texel, geom, compose, bake, paint, formats, engine, render, automation, ui-egui}`
and `apps/{texturecraft, texturecraft-cli, texturecraft-web}`. The egui frontend is its own crate, so
the UI can be swapped without touching the engine; [`docs/architecture.md`](docs/architecture.md)
explains how it fits together.

Agent and contributor rules (clean room, the asset policy, no panics in shipped code, quality gates)
are in [`AGENTS.md`](AGENTS.md), and [`docs/releasing.md`](docs/releasing.md) explains how releases
are built, signed and published. Every bundled asset is listed with its licence in
[`ATTRIBUTION.md`](ATTRIBUTION.md).

## Downloads



### Windows

| Build | Installer | Portable |
|---|---|---|
| x64 (64-bit Intel/AMD) | `texturecraft-<ver>-windows-x64.msi` | `texturecraft-<ver>-windows-x64-portable.zip` |
| arm64 (Snapdragon and other ARM PCs) | `texturecraft-<ver>-windows-arm64.msi` | `texturecraft-<ver>-windows-arm64-portable.zip` |
| x86 (32-bit) | `texturecraft-<ver>-windows-x86.msi` | `texturecraft-<ver>-windows-x86-portable.zip` |

### macOS

Choose `aarch64` for Apple silicon or `x86_64` for Intel wherever the filename uses `<arch>`. The `universal` download runs on either Mac.

| Build | File | Notes |
|---|---|---|
| App, Apple silicon or Intel | `texturecraft-<ver>-macos-<arch>.dmg` | Signed and notarized |
| Command-line tool, Apple silicon or Intel | `texturecraft-cli-<ver>-macos-<arch>.zip` | Signed and notarized; the app also carries it as `TextureMason.app/Contents/MacOS/texturecraft-cli` |

### Linux

| Format | x86_64 | aarch64 (ARM64) | Notes |
|---|---|---|---|
| AppImage | `texturecraft-<ver>-linux-x86_64.AppImage` | `texturecraft-<ver>-linux-aarch64.AppImage` | Runs anywhere; updates itself with [AppImageUpdate](https://github.com/AppImageCommunity/AppImageUpdate) (`.zsync` files) |
| Flatpak | `texturecraft-<ver>-linux-x86_64.flatpak` | `texturecraft-<ver>-linux-aarch64.flatpak` | Sandboxed; `flatpak install --user <file>` |
| Debian/Ubuntu | `texturecraft-<ver>-linux-x86_64.deb` | `texturecraft-<ver>-linux-aarch64.deb` | |
| Fedora/RHEL/openSUSE | `texturecraft-<ver>-linux-x86_64.rpm` | `texturecraft-<ver>-linux-aarch64.rpm` | |
| Tarball | `texturecraft-<ver>-linux-x86_64.tar.gz` | `texturecraft-<ver>-linux-aarch64.tar.gz` | Unpack anywhere |

### FreeBSD

Prebuilt FreeBSD release archives target FreeBSD 15.1 or newer; FreeBSD 14.x is not supported by these builds.

| Build | File |
|---|---|
| x86_64 | `texturecraft-<ver>-freebsd-x86_64.tar.gz` |
| aarch64 (ARM64) | `texturecraft-<ver>-freebsd-aarch64.tar.gz` |

### Web (WebAssembly)

| Build | File | Notes |
|---|---|---|
| Static site | `texturecraft-web-<ver>.zip` | Runs in a modern browser; host it on any static server |

## The Mason apps

TextureMason is one of the **Mason apps**: free, open-source creative tools, each able to
stand on its own.

| | App | What it's for | Code | Learn more |
|:-:|---|---|---|---|


<br>

<p align="center">
  <a href="https://github.com/rofiqmpi"><img alt="Join the Mason community on GitHub" src="https://img.shields.io/badge/Join%20us%20on%20Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" height="40"></a>
</p>

<h3 align="center">Come make things with us</h3>

<p align="center">
  Our Support is where artists of every kind hang out: people who paint, sculpt, model, shoot, draw,
  cut film, set type, and people still figuring out what they like to make. Share what you're
  working on, ask for help, tell us what's broken, or tell us what you wish these tools could do.
  Whatever your medium and however long you've been at it, you're welcome here.
</p>

<p align="center">
  <a href="https://github.com/rofiqmpi"><b>https://github.com/rofiqmpi/Mason/issues</b></a> ·
</p>

## Star history


## License and credits

TextureMason is dual-licensed under [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), at your option.
Copyright (c) 2026 Mason Team and the TextureMason contributors. Required notices are in [NOTICE](NOTICE).

Bundled fonts, icons, images and other assets keep their own open licenses; each one is listed
with its author, source and license in [ATTRIBUTION.md](ATTRIBUTION.md). Release builds also embed
(Japanese and Simplified Chinese faces; SIL Open Font License 1.1).

Every material, environment, brush alpha and mesh shown is generated procedurally by TextureMason
itself; no third-party textures or models appear in the screenshots.

The app icon (an engraved zebra on TextureMason copper, `#c2672b`) is the owner's original artwork;
its files are in [`assets/app-icon/`](assets/app-icon/).

Mason Team and are not covered by this license. They may be used only unmodified, and only as
Forks and modified versions must remove them.

<p align="center">
</p>
