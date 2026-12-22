#!/usr/bin/env python3
"""Create/update manifest.json for the Mason launcher.

The launcher downloads one manifest.json (from the fixed `manifest`
GitHub Release) to learn every app's latest version, download URL,
size and SHA-256. This script merges one app (or the launcher) entry
into the existing manifest, preserving all other entries. Apps that
have never been released stay as "coming-soon" cards.

Schema: see launcher-design.md section 3.3 (schemaVersion 1).
"""
import argparse
import datetime
import hashlib
import json
import os
import sys


def sha256_of(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def load_manifest(path: str, registry: dict) -> dict:
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    # First ever manifest: every app starts as coming-soon.
    return {
        "schemaVersion": 1,
        "generatedAt": None,
        "launcher": None,
        "apps": [
            {
                "id": a["id"],
                "name": a["name"],
                "descriptionBn": a["descriptionBn"],
                "descriptionEn": a["descriptionEn"],
                "status": "coming-soon",
                "version": None,
                "platforms": {},
            }
            for a in registry["apps"]
        ],
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", default="manifest.json")
    ap.add_argument("--registry", default=".github/apps.json")
    ap.add_argument("--id", required=True, help="app id, or 'launcher'")
    ap.add_argument("--version", required=True)
    ap.add_argument("--file", required=True, help="zip (app/launcher update) being published")
    ap.add_argument("--url", required=True, help="public download URL of --file")
    ap.add_argument("--exe", default="", help="exe name inside the zip")
    ap.add_argument("--setup-url", default="", help="launcher only: Mason-Setup exe URL")
    ap.add_argument("--notes-bn", default="")
    ap.add_argument("--notes-en", default="")
    ap.add_argument("--mirror", action="append", default=[],
                    help="extra public mirror URL of same file (repeatable); "
                         "used when the source repo is private")
    args = ap.parse_args()

    for u in [args.url, *args.mirror]:
        if not u.startswith("https://"):
            print("url must be https", file=sys.stderr)
            return 1
        # Never embed credentials: a token in the app/manifest can be
        # extracted by anyone and would expose the private repo.
        if any(t in u for t in ("ghp_", "github_pat_", "access_token=", "token=")):
            print("url must not contain a token", file=sys.stderr)
            return 1

    with open(args.registry, encoding="utf-8") as f:
        registry = json.load(f)

    manifest = load_manifest(args.manifest, registry)
    manifest["schemaVersion"] = 2
    # Distribution is decoupled from the (future private) source repo:
    # release files are mirrored to public hosting and the manifest
    # carries direct public URLs + SHA-256, so in-app install keeps
    # working after the repo goes private. No token is ever shipped.
    manifest.setdefault("distribution", {
        "mode": "public-mirror",
        "manifestUrl": None,
        "note": "Direct public download URLs only; never embed a GitHub token.",
    })
    manifest["generatedAt"] = datetime.datetime.now(
        datetime.timezone.utc
    ).isoformat(timespec="seconds")

    size = os.path.getsize(args.file)
    digest = sha256_of(args.file)

    if args.id == "launcher":
        entry = {
            "version": args.version,
            "url": args.url,
            "sizeBytes": size,
            "sha256": digest,
            "exe": args.exe or "Mason.exe",
            "minSupportedVersion": "0.1.0",
        }
        if args.setup_url:
            entry["setupUrl"] = args.setup_url
        if args.mirror:
            entry["mirrors"] = args.mirror
        manifest["launcher"] = entry
    else:
        reg = next((a for a in registry["apps"] if a["id"] == args.id), None)
        if reg is None:
            print(f"unknown app id: {args.id}", file=sys.stderr)
            return 1
        entry = {
            "id": reg["id"],
            "name": reg["name"],
            "descriptionBn": reg["descriptionBn"],
            "descriptionEn": reg["descriptionEn"],
            "status": "available",
            "version": args.version,
            "platforms": {
                "win64": {
                    "url": args.url,
                    "sizeBytes": size,
                    "sha256": digest,
                    "exe": args.exe or f"{reg['name']}.exe",
                    **({"mirrors": args.mirror} if args.mirror else {}),
                }
            },
            "releaseNotesBn": args.notes_bn,
            "releaseNotesEn": args.notes_en,
        }
        apps = manifest.get("apps", [])
        for i, a in enumerate(apps):
            if a.get("id") == args.id:
                apps[i] = entry
                break
        else:
            apps.append(entry)
        # Keep registry order so cards never jump around.
        order = {a["id"]: i for i, a in enumerate(registry["apps"])}
        apps.sort(key=lambda a: order.get(a.get("id"), 999))
        manifest["apps"] = apps

    with open(args.manifest, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"manifest updated: {args.id} v{args.version} size={size} sha256={digest}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
