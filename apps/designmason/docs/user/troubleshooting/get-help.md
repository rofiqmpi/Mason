---
title: Report a problem
description: What to include and where to post when DesignMason misbehaves or crashes.
order: 20
verified: 0.7.1
---


## What to include

- Your DesignMason version and how you installed it (installer, portable, AppImage and so on).
- Your operating system and graphics card.
- What you did, what you expected and what happened.
- The log file `designcraft.log`.

## Where the log is

DesignMason writes `logs/designcraft.log` in its settings folder, beside `ui.json` and `prefs.json`.

| System  | Log folder                                                              |
|---------|-------------------------------------------------------------------------|
| Windows | `%APPDATA%\DesignMason\logs\`                                           |
| macOS   | `~/Library/Application Support/DesignMason/logs/`                       |
| Linux   | `~/.config/designcraft/logs/` (or `$XDG_CONFIG_HOME/designcraft/logs/`) |

Each start moves the previous log to `designcraft.1.log`, and that one to `designcraft.2.log`. The log from a run that crashed survives the next start, so attach `designcraft.1.log` if you have restarted since. The file stops growing at 16 MiB.

## More detail in the log

Set the environment variable `RUST_LOG` to `debug` before starting DesignMason to log more. The default is `info` for DesignMason's own parts and `warn` for everything else.
