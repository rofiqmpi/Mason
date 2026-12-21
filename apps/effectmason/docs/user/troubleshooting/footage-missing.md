---
title: Footage is missing or offline
description: Find missing footage in an EffectMason project, relink it to a folder or replace it with another file.
order: 20
verified: 0.9.2
---

Choose **File ▸ Dependencies ▸ Relink Missing Footage...** and pick the folder where your files are now. For files that stay missing, choose **File ▸ Replace Footage ▸ File...**.

Shortcuts on this page use Ctrl. On macOS, use Cmd instead of Ctrl and Option instead of Alt.

## Symptoms

- A footage item in the Project panel is flagged as missing after you open a project.
- EffectMason shows a message that footage items are missing.

## Fix

1. Choose **File ▸ Dependencies ▸ Find Missing Footage**. EffectMason selects every missing item in the Project panel and shows how many it found.
2. Choose **File ▸ Dependencies ▸ Relink Missing Footage...** and pick the folder that holds your files. EffectMason searches that folder and its subfolders.
3. It relinks files whose names are unique and whose type, dimensions and codec match what the project saved. The whole relink is one undo step.
4. For anything left over, select the item and choose **File ▸ Replace Footage ▸ File...** (Ctrl+H), then pick the file yourself. This also covers files with duplicate names in the folder, which Relink leaves alone.
5. After you copy or render files into a folder, choose **File ▸ Reload Footage** (Ctrl+Alt+L) to read them again.

Relinking keeps item names, interpretation and layer timing. It does not change your files. For image sequences, every saved frame must be in the new folder. Relink Missing Footage is not available in the browser version.

## Why this happens

A project stores where each footage file is. If you move or rename the files, or open the project on another computer, the project cannot find them.


## Still stuck?

