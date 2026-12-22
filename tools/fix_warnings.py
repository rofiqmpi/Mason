#!/usr/bin/env python3
"""Fix build warnings at root cause, idempotently, on whichever tree it runs.

Safe-by-construction rules:
- A workspace dependency line is removed only if no member manifest
  (crates/*, apps/*, xtask) references it via `workspace = true`.
- The workspace.package `repository` field is removed only if no member
  manifest uses `repository.workspace = true`.
- [patch.*] sections in non-root manifests are removed (Cargo ignores
  them there and warns); root patches are never touched.
- GridMason: ensure the hayro-syntax patch (craft-pdf's cos::content
  needs TypedIter::committed from craft-libs' vendored hayro-syntax).
  Cargo.lock must then be refreshed (`cargo update -p hayro-syntax`);
  the apply-branding workflow does that.
- Known dead items are removed only when the name occurs exactly once
  in the app's Rust sources (its definition) -- never when referenced.
Licence/attribution files are never touched.
"""
import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPS = os.path.join(ROOT, "apps")
GRID_REV = "d525cf04982a102cd219b437c96f4823b831d436"

# (app, kind, name): kind fn/struct = remove whole block, variant = remove line
DEAD = [
    ("designmason", "variant", "InsertImagePath"),
    ("designmason", "fn", "paint_brush_cursor"),
    ("gridmason", "fn", "path_is_unc"),
    ("gridmason", "fn", "paint_page_background"),
    ("gridmason", "fn", "apply_page_edit"),
    ("gridmason", "fn", "open_editor_window"),
    ("gridmason", "struct", "ImageHit"),
]

changed = []


def read(p):
    with open(p, encoding="utf-8", errors="replace") as f:
        return f.read()


def write(p, s):
    with open(p, "w", encoding="utf-8") as f:
        f.write(s)
    changed.append(os.path.relpath(p, ROOT))


def member_manifests(app_dir):
    out = []
    for p in glob.glob(os.path.join(app_dir, "**", "Cargo.toml"), recursive=True):
        if os.sep + "vendor" + os.sep in p or p == os.path.join(app_dir, "Cargo.toml"):
            continue
        out.append(p)
    return out


def fix_manifest(app, app_dir):
    root_toml = os.path.join(app_dir, "Cargo.toml")
    if not os.path.exists(root_toml):
        return
    text = read(root_toml)
    members = text + "\n" + "\n".join(read(p) for p in member_manifests(app_dir))

    # unused workspace.package repository field
    if "repository.workspace" not in members:
        text2 = re.sub(r'(?m)^repository\s*=.*\n', "", text, count=1) \
            if re.search(r'(?ms)\[workspace\.package\].*?^repository\s*=', text) else text
        # only if that line sits before [workspace.dependencies]
        if text2 != text and text.find("repository") < text.find("[workspace.dependencies]"):
            text = text2
            print(f"{app}: removed unused workspace.package repository")

    # unused workspace dependencies (single-line entries only)
    m = re.search(r'(?ms)^\[workspace\.dependencies\]\n(.*?)(?=^\[|\Z)', text)
    if m:
        section = m.group(1)
        for line in list(section.splitlines()):
            km = re.match(r'^([A-Za-z0-9_-]+)\s*=', line)
            if not km:
                continue
            key = km.group(1)
            if re.search(r'(?m)^\s*%s\s*(\.|=).*workspace\s*=\s*true' % re.escape(key), members) \
               or re.search(r'(?m)^\s*%s\.workspace\s*=\s*true' % re.escape(key), members):
                continue
            # also keep if a member renames it via package = "key"
            if f'package = "{key}"' in members:
                continue
            section = section.replace(line + "\n", "", 1)
            print(f"{app}: removed unused workspace dependency {key}")
        text = text[:m.start(1)] + section + text[m.end(1):]

    # GridMason hayro-syntax patch
    if app == "gridmason" and "hayro-syntax = { git" not in text:
        anchor = re.search(r'(?m)^winit = \{ git = "https://github\.com/storytold/winit\.git".*\n', text)
        if anchor:
            add = ("# craft-pdf's cos::content uses hayro-syntax's TypedIter::committed, only in\n"
                   "# craft-libs' vendored hayro-syntax; same revision as craft-pdf above.\n"
                   f'hayro-syntax = {{ git = "https://github.com/storytold/craft-libs", '
                   f'rev = "{GRID_REV}", version = "=0.7.2" }}\n')
            text = text[:anchor.end()] + add + text[anchor.end():]
            print("gridmason: added hayro-syntax patch")

    if text != read(root_toml):
        write(root_toml, text)

# missing package.license in a member manifest
    for p in member_manifests(app_dir):
        t = read(p)
        if re.search(r'(?m)^license(\.workspace)?\s*=', t):
            continue
        if ".workspace = true" not in t:
            continue  # standalone manifest (e.g. fuzz): no workspace to inherit from
        m = re.search(r'(?m)^(edition(\.workspace)?\s*=.*\n)', t)
        if m:
            write(p, t[:m.end()] + "license.workspace = true\n" + t[m.end():])
            print(f"{app}: added license.workspace to {os.path.relpath(p, ROOT)}")

    # ignored [patch.*] in non-root manifests
    for p in member_manifests(app_dir):
        t = read(p)
        t2 = re.sub(r'(?ms)^\[patch[^\]]*\]\n.*?(?=^\[|\Z)', "", t)
        if t2 != t:
            write(p, t2)
            print(f"{app}: removed ignored patch section in {os.path.relpath(p, ROOT)}")


def remove_block(text, start):
    """Remove from start through the matching closing brace of first {."""
    i = text.find("{", start)
    if i < 0:
        return text
    depth = 0
    for j in range(i, len(text)):
        if text[j] == "{":
            depth += 1
        elif text[j] == "}":
            depth -= 1
            if depth == 0:
                end = j + 1
                if end < len(text) and text[end] == "\n":
                    end += 1
                return text[:start] + text[end:]
    return text


def fix_dead(app, kind, name):
    app_dir = os.path.join(APPS, app)
    hits = []
    for p in glob.glob(os.path.join(app_dir, "**", "*.rs"), recursive=True):
        if os.sep + "vendor" + os.sep in p:
            continue
        t = read(p)
        n = len(re.findall(r'\b%s\b' % re.escape(name), t))
        if n:
            hits.append((p, t, n))
    total = sum(n for _, _, n in hits)
    if total != 1:
        print(f"{app}: dead item {name} occurs {total}x, left alone")
        return
    p, t, _ = hits[0]
    if kind == "variant":
        t2 = re.sub(r'(?m)^[ \t]*%s(\([^)]*\))?,?\n' % re.escape(name), "", t, count=1)
    else:
        m = re.search(r'(?m)^[ \t]*(pub(\([^)]*\))?\s+)?(async\s+)?%s\s+%s\b' % (kind, re.escape(name)), t)
        if not m:
            print(f"{app}: dead item {name} definition not matched, left alone")
            return
        # include preceding doc/attribute lines
        start = m.start()
        lines = t[:start].splitlines(keepends=True)
        while lines and re.match(r'\s*(///|#\[)', lines[-1]):
            start -= len(lines.pop())
        t2 = remove_block(t, start)
    if t2 != t:
        write(p, t2)
        print(f"{app}: removed dead {kind} {name} in {os.path.relpath(p, ROOT)}")


def main():
    apps = sorted(os.listdir(APPS)) if os.path.isdir(APPS) else []
    for app in apps:
        app_dir = os.path.join(APPS, app)
        if os.path.isdir(app_dir):
            fix_manifest(app, app_dir)
    for app, kind, name in DEAD:
        fix_dead(app, kind, name)
    print("changed files:", len(changed))
    for c in changed:
        print(" ", c)
    return 0


if __name__ == "__main__":
    sys.exit(main())
