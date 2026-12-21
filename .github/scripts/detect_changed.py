#!/usr/bin/env python3
"""Decide which Mason apps to build.

Reads .github/apps.json and the list of changed files (git diff base..head),
then writes a GitHub Actions matrix JSON to $GITHUB_OUTPUT as `matrix`,
plus `any=true|false`.

Rules:
- workflow_dispatch with app id(s), comma-separated -> those apps
- workflow_dispatch with app=all             -> every app
- changed files under apps/<id>/             -> that app
- changed .github/apps.json or this script   -> every app (registry changed)
- anything else                              -> no app
"""
import argparse
import json
import os
import subprocess
import sys


def changed_files(base: str, head: str) -> list[str]:
    if not base or set(base) == {"0"}:
        # First push / unknown base: diff against the empty tree is huge;
        # treat as "everything changed" by returning a sentinel.
        return [".github/apps.json"]
    out = subprocess.run(
        ["git", "diff", "--name-only", f"{base}..{head}"],
        capture_output=True, text=True, check=True,
    )
    return [line.strip() for line in out.stdout.splitlines() if line.strip()]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="")
    ap.add_argument("--head", default="HEAD")
    ap.add_argument("--app", default="", help="dispatch input: app id or 'all'")
    ap.add_argument("--registry", default=".github/apps.json")
    args = ap.parse_args()

    with open(args.registry, encoding="utf-8") as f:
        apps = json.load(f)["apps"]

    # Fail here, clearly, rather than emitting an empty package that
    # breaks the Windows build step. extraPackages is always a list.
    for a in apps:
        if not a.get("package"):
            print(f"apps.json: {a.get('id')} has empty package",
                  file=sys.stderr)
            return 1
        if not isinstance(a.get("extraPackages"), list):
            a["extraPackages"] = []

    if args.app == "all":
        selected = apps
    elif args.app:
        ids = [i.strip() for i in args.app.split(",") if i.strip()]
        selected = [a for a in apps if a["id"] in ids]
        if len(selected) != len(ids):
            print(f"unknown app id in: {args.app}", file=sys.stderr)
            return 1
    else:
        files = changed_files(args.base, args.head)
        print("changed files:\n" + "\n".join(files[:200]))
        if any(p in (".github/apps.json", ".github/scripts/detect_changed.py") for p in files):
            selected = apps
        else:
            selected = [
                a for a in apps
                if any(p.startswith(a["dir"] + "/") for p in files)
            ]

    matrix = {"include": selected}
    print("selected:", [a["id"] for a in selected])
    out_path = os.environ.get("GITHUB_OUTPUT")
    if out_path:
        with open(out_path, "a", encoding="utf-8") as f:
            f.write(f"matrix={json.dumps(matrix)}\n")
            f.write(f"any={'true' if selected else 'false'}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
