#!/usr/bin/env python3
"""Validate a Mason manifest.json against the same rules the Rust launcher
enforces (crates/mason-core/src/manifest.rs). Use it in the release workflow
before publishing, and locally:  python3 tools/validate_manifest.py [path]
Exit code 0 = valid, 1 = invalid (reasons printed)."""
import json
import re
import sys
from pathlib import Path

SLUG = re.compile(r"^[a-z0-9]([a-z0-9-]*[a-z0-9])?$")
SHA256 = re.compile(r"^[0-9a-fA-F]{64}$")
VERSION = re.compile(r"^\d+\.\d+\.\d+$")


def allowed_url(url: str) -> bool:
    return url.startswith("https://") or url.startswith(
        ("http://127.0.0.1", "http://localhost")
    )


def validate(m: dict) -> list[str]:
    errors: list[str] = []
    if m.get("schemaVersion") != 1:
        errors.append(f"schemaVersion must be 1, got {m.get('schemaVersion')!r}")
    apps = m.get("apps")
    if not isinstance(apps, list) or not apps:
        return errors + ["apps must be a non-empty list"]
    seen: set[str] = set()
    for app in apps:
        app_id = app.get("id", "")
        if not SLUG.match(app_id or "") or len(app_id) > 64:
            errors.append(f"invalid app id: {app_id!r}")
            continue
        if app_id in seen:
            errors.append(f"duplicate app id: {app_id}")
        seen.add(app_id)
        if not (app.get("name") or "").strip():
            errors.append(f"{app_id}: empty name")
        for field in ("descriptionBn", "descriptionEn"):
            if not (app.get(field) or "").strip():
                errors.append(f"{app_id}: empty {field}")
        status = app.get("status")
        if status == "coming-soon":
            continue
        if status != "available":
            errors.append(f"{app_id}: unknown status {status!r}")
            continue
        if not VERSION.match(app.get("version") or ""):
            errors.append(f"{app_id}: invalid version {app.get('version')!r}")
        pkg = (app.get("platforms") or {}).get("win64")
        if not pkg:
            errors.append(f"{app_id}: missing win64 package")
            continue
        if not allowed_url(pkg.get("url") or ""):
            errors.append(f"{app_id}: URL must be HTTPS: {pkg.get('url')!r}")
        if not isinstance(pkg.get("sizeBytes"), int) or pkg["sizeBytes"] <= 0:
            errors.append(f"{app_id}: sizeBytes must be a positive integer")
        if not SHA256.match(pkg.get("sha256") or ""):
            errors.append(f"{app_id}: sha256 must be 64 hex characters")
        exe = pkg.get("exe") or ""
        if "/" in exe or "\\" in exe or ".." in exe or not exe.lower().endswith(".exe"):
            errors.append(f"{app_id}: exe must be a plain .exe file name: {exe!r}")
    launcher = m.get("launcher")
    if launcher:
        if not VERSION.match(launcher.get("version") or ""):
            errors.append("launcher: invalid version")
        if not SHA256.match(launcher.get("sha256") or ""):
            errors.append("launcher: sha256 must be 64 hex characters")
        if not allowed_url(launcher.get("url") or ""):
            errors.append("launcher: URL must be HTTPS")
    return errors


def main() -> int:
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent.parent / "manifest.json"
    try:
        manifest = json.loads(path.read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001 - report any parse failure plainly
        print(f"INVALID: {path} is not valid JSON: {e}")
        return 1
    errors = validate(manifest)
    if errors:
        print(f"INVALID: {path}")
        for error in errors:
            print(f"  - {error}")
        return 1
    print(
        f"OK: {path} — {len(manifest['apps'])} apps, "
        f"placeholder={bool(manifest.get('placeholder'))}"
    )
    if manifest.get("placeholder"):
        print("WARNING: placeholder sample — do not publish as the live manifest.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
