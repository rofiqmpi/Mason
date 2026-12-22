# Logo slots (লোগো বসানোর জায়গা)

Logo v3 is being prepared separately — no logo files are included yet.
The GUI already has the slots wired; dropping the files in is enough
(until then a letter tile is shown instead, nothing breaks):

- `mason-logo.png` — main Mason logo, shown in the header (≈256×256 PNG).
- `icons/<app-id>.png` — one per app card, e.g. `icons/vectormason.png`,
  `icons/photomason.png`, … `icons/masonanything.png` (≈256×256 PNG).

App ids are the `id` values in `../../manifest.json` (17 apps).

The Windows installer/exe icon is a separate slot:
`../../src-tauri/icons/` (see the README there) — Tauri bundling needs
those files before `Mason-Setup-<version>.exe` can be produced.
