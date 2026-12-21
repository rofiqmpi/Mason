---
title: PhotoMason does not start
description: PhotoMason closes or crashes at startup on Windows PCs with Intel graphics (it uses DirectX 12 and picks a safer graphics mode after a crash) or on older Intel Macs (0.8.2 fixes one cause; no fix yet for Macs patched with OpenCore Legacy Patcher).
order: 30
verified: 0.8.2
---

On Windows, PhotoMason starts Intel graphics on DirectX 12. If PhotoMason closed while it was starting, start it again: it picks a safer graphics mode after a crash. On an older Intel Mac that shows a `Device(Lost)` error, update to 0.8.2, which fixes one cause; on Macs patched with OpenCore Legacy Patcher there is no fix yet.

## Symptoms


## Fix

### Windows

1. Use PhotoMason 0.7.0 or later. Older builds do not have the steps below.
2. Start PhotoMason again. Double-clicking its icon or a `.pcraft` file works. PhotoMason notes that the last start did not finish and uses the next safer graphics mode this time:
   - A start on Vulkan is followed by one on DirectX 12.
   - A start on DirectX 12 is followed by one on the CPU. The CPU mode does not depend on the graphics driver.
3. If it started, nothing more to do. PhotoMason remembers the mode that worked. You can see or reset it under **Edit › Preferences › Performance…** (on macOS, **PhotoMason › Settings › Performance…**).

If PhotoMason still closes on every start, force DirectX 12 from PowerShell:

1. Open PowerShell in the folder that contains `photocraft.exe`.
2. Run these three lines:

        $env:WGPU_BACKEND = "dx12"
        & .\photocraft.exe
        Remove-Item Env:WGPU_BACKEND


### Intel Mac

2. Start PhotoMason again.


## Why this happens


## Still stuck?

See [Get help with a problem](get-help.md). Say which graphics card you have, which PhotoMason version you use and how you started it. Add one of these:

- If you can open PhotoMason: the text from **Help › System Info…**.
- If PhotoMason does not open at all: the log file `photocraft.log`, plus the faulting module and exception code from Event Viewer on Windows. PhotoMason keeps it in a `logs` folder inside its settings folder:
  - Windows: `%APPDATA%\PhotoMason\logs\photocraft.log`
  - macOS: `~/Library/Application Support/PhotoMason/logs/photocraft.log`
  - Linux: `~/.config/photocraft/logs/photocraft.log`
  - Portable copy (a `portable.txt` file next to the program): the `PhotoMasonData\logs` folder next to the program.

  Every start moves the previous log to `photocraft.1.log`. If you already started PhotoMason again after the crash, attach `photocraft.1.log` too, because it holds the run that crashed.
