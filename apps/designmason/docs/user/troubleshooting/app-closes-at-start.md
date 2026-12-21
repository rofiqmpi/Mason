---
title: DesignMason closes right after it starts
description: On Windows, DesignMason shows a brief spinner and then closes with no message. Update, or force the DirectX 12 graphics backend.
order: 10
verified: 0.7.1
---


## Symptoms

- On Windows, DesignMason opens briefly with a spinner or a quick blue circle, then closes. No error message appears.
- Windows may record a crash that names a graphics driver file such as `atio6axx.dll` (AMD) or `igvk64.dll` (Intel).
- It happens with the installer and the portable version.

## Fix

3. Start DesignMason again.

Setting `WGPU_BACKEND` also turns off the automatic fallback. Other accepted values are `vulkan` and `gl`, and a comma-separated list lets the graphics library choose among them. Do not pick `vulkan` on Intel graphics or `gl` on AMD graphics: those are the drivers in the crash reports.

## Why this happens

DesignMason draws the canvas on the CPU and uses the graphics card only to show the interface. Some graphics drivers crash while the window is being set up, and a crash in a driver ends the program before DesignMason can react. One AMD laptop's Vulkan driver crashed on the first frame, which is why DirectX 12 is the default on Windows.

## Start the backend search over

DesignMason keeps its record of failed backends in a file called `gpu.json` in its settings folder, the one that holds `ui.json`, `prefs.json` and the `logs` folder (`%APPDATA%\DesignMason\logs\` is the log folder on Windows). Delete the file to start the search again. The list also starts over after every backend has failed, and with a new DesignMason version.

## Still stuck?

Send the log. See [Report a problem](get-help.md) for where it is. Or ask in [Discord](https://github.com/rofiqmpi).
