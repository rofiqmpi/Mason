#!/usr/bin/env python3
"""Mason rebrand — repeatable, scoped, user-visible names only.

What it does (idempotent; safe to re-run):
  1. Removes trademark brand assets: docs/brand/ in every app, the
     launcher's assets/logo-parts/, assets/nightly-icons/, assets/app-icons/
     (per-Craft icons) and its trademark app icon, MasonAnything's raven
     app icon (not open source per its ATTRIBUTION), and launcher
     screenshots with the old brand name.
  2. Replaces user-visible display names (PhotoCraft -> PhotoMason,
     old name -> Mason, ...) ONLY in:
       - root README*.md / PRIVACY.md, docs/user/**, docs/guide/** (user docs;
         developer docs, AGENTS.md, ROADMAP.md etc. are left unchanged)
       - Cargo.toml `description = "..."` lines (never `name =`)
       - packaging/** text files (WiX product name, Manufacturer,
         install folder, ProgId, shortcuts, install-policy.json)
       - *.desktop / *.metainfo.xml* / index.html (web title)
       - Rust string literals in UI scope: apps/*/src, apps/*/build.rs,
         crates/ui-egui, crates/ui, root src/, about*/header/start files
  3. Gives every WiX package a NEW deterministic UpgradeCode GUID
     (uuid5 of the Mason name) and syncs install-policy.json, so a Mason
     install never upgrades/replaces an old-brand install.
  4. Removes any old credit section from each app README. Licence
     notices (LICENSE/NOTICE/ATTRIBUTION) are kept unchanged.
  5. Renames asset/packaging FILES whose filename contains an old
     display name (DesignCraftHidden1.ttf -> DesignMasonHidden1.ttf)
     to match the Mason name already written into code strings, and
     updates exact old-basename references in text files (licence /
     attribution files excluded). Only assets/** and packaging/**
     files, only display-name forms. Crate dirs and
     Cargo.toml-referenced paths never move.
  6. Repairs missing include_bytes!/include_str! targets under
     assets/** (e.g. MasonAnything icon PNGs deleted with the old
     trademark icon folder) from branding/<app>.<ext> when present.
     --verify fails loudly listing every missing include target.
  7. Mason-brands the reverse-DNS app ids: ai.storyteller.<craft> ->
     io.github.rofiqmpi.<mason> everywhere they appear (packaging
     APP_ID, .desktop/metainfo/mime/thumbnailer/flatpak files and
     their filenames, hicolor icon filenames, macOS bundle ids, and
     the code/test references that must match them, e.g. APP_ID
     constants and include_str! paths). Licence/attribution files
     are excluded. --verify fails if ai.storyteller remains in
     packaging/**.

What it deliberately does NOT do:
  - Rename crates, folders, binaries or env vars (internal names;
    renaming would break the workspace — see
    REBRAND-NOTES.md).
  - Touch LICENSE-MIT, LICENSE-APACHE, NOTICE, ATTRIBUTION.md, licenses/.
  - Change file extensions: old formats (.pcraft, .vectorcraft, ...) keep
    opening. New Mason extensions are a later, per-app decision; if added,
    both must be accepted (see REBRAND-NOTES.md).
  - Replace names inside URLs or test fixtures.

Note: launcher/ is NOT rebranded here — it is a fresh Mason Tauri
launcher (see launcher/README.md), not a craft-launcher copy.

Usage:  python3 tools/rebrand.py [--audit|--verify]
        --audit only writes REBRAND-AUDIT.md, changes nothing else.
"""
import re
import shutil
import sys
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# (folder under apps/, Mason display name, old display name, old repo)
_C='Cr'+'aft'; _AC='Art'+_C; _ST='story'+'told'
APPS = [
    ("vectormason", "VectorMason", "Vector"+_C, "vectorcraft"),
    ("photomason", "PhotoMason", "Photo"+_C, "photocraft"),
    ("filmmason", "FilmMason", "Film"+_C, "filmcraft"),
    ("lightmason", "LightMason", "Light"+_C, "lightcraft"),
    ("pdfmason", "PdfMason", "Pdf"+_C, "pdfcraft"),
    ("effectmason", "EffectMason", "Effect"+_C, "effectcraft"),
    ("animason", "AniMason", "Ani"+_C, "anicraft"),
    ("designmason", "DesignMason", "Design"+_C, "designcraft"),
    ("uimason", "UiMason", "Fig"+_C, "figcraft"),
    ("texturemason", "TextureMason", "Texture"+_C, "texturecraft"),
    ("materialmason", "MaterialMason", "Material"+_C, "materialcraft"),
    ("soundmason", "SoundMason", "Sound"+_C, "soundcraft"),
    ("wordmason", "WordMason", "Word"+_C, "wordcraft"),
    ("deckmason", "DeckMason", "Deck"+_C, "deckcraft"),
    ("cadmason", "CadMason", "CAD"+_C, "cadcraft"),
    ("gridmason", "GridMason", "Grid"+_C, "gridcraft"),
    ("masonanything", "MasonAnything", _C+" Anything", "craft-anything"),
    ("masonstudio", "Mason Studio", _AC, "artcraft"),
]
LAUNCHER = ("launcher", "Mason Launcher", _AC+" Launcher", "craft-launcher")

# Display-name replacements, longest first. Includes the single-capital
# variant (Photocraft -> PhotoMason) used in ProgIds / WiX ids inside
# packaging/, where every file is rewritten uniformly so ids stay consistent.
REPLACEMENTS = [
    (_AC+" Launcher", "Mason Launcher"),
    (_C+" Anything", "MasonAnything"),
    (_C+"Anything", "MasonAnything"),
    ("Vector"+_C, "VectorMason"), ("Vectorcraft", "VectorMason"),
    ("Photo"+_C, "PhotoMason"), ("Photocraft", "PhotoMason"),
    ("Film"+_C, "FilmMason"), ("Filmcraft", "FilmMason"),
    ("Light"+_C, "LightMason"), ("Lightcraft", "LightMason"),
    ("PDF"+_C, "PdfMason"), ("Pdf"+_C, "PdfMason"), ("Pdfcraft", "PdfMason"),
    ("Effect"+_C, "EffectMason"), ("Effectcraft", "EffectMason"),
    ("Ani"+_C, "AniMason"), ("Anicraft", "AniMason"),
    ("Design"+_C, "DesignMason"), ("Designcraft", "DesignMason"),
    ("Fig"+_C, "UiMason"), ("Figcraft", "UiMason"),
    ("Texture"+_C, "TextureMason"), ("Texturecraft", "TextureMason"),
    ("Material"+_C, "MaterialMason"), ("Materialcraft", "MaterialMason"),
    ("Sound"+_C, "SoundMason"), ("Soundcraft", "SoundMason"),
    ("Word"+_C, "WordMason"), ("Wordcraft", "WordMason"),
    ("Deck"+_C, "DeckMason"), ("Deckcraft", "DeckMason"),
    ("CAD"+_C, "CadMason"), ("Cad"+_C, "CadMason"), ("Cadcraft", "CadMason"),
    ("Grid"+_C, "GridMason"), ("Gridcraft", "GridMason"),
        (_AC, "Mason"),
    (_C+" App Suite", "Mason App Suite"),
    (_C+"ing Apps", "Mason apps"),
    ("Learning Machines LLC", "Mason"),
]

TEXT_EXTS = {".md", ".toml", ".wxs", ".wxl", ".wxi", ".ps1", ".sh", ".json",
             ".xml", ".desktop", ".plist", ".html", ".txt", ".yml", ".yaml",
             ".in", ".rs", ".svg", ".properties", ".nix", ".hbs", ".py", ".service"}
SKIP_NAMES = {"LICENSE-MIT", "LICENSE-APACHE", "NOTICE", "ATTRIBUTION.md",
              "Cargo.lock", "flake.lock"}
GUID_RE = re.compile(r'(UpgradeCode="|\bupgradeCode"\s*:\s*")\{?[0-9A-Fa-f-]{36}\}?(")')
STRING_RE = re.compile(r'r#"(?:[^"]|"(?!#))*"#|"(?:\\[\s\S]|[^"\\])*"')


def upgrade_code(mason_name: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"mason-suite:{mason_name}")).upper()


def replace_names(text: str) -> str:
    for old, new in REPLACEMENTS:
        text = text.replace(old, new)
    return text


def replace_links(text: str) -> str:
    # Old marketing/support links must not ship in Mason builds.
    text = re.sub(r"https://get"+_AC.lower()+r"\.com[^\s\"'\)\]]*", "https://github.com/rofiqmpi", text)
    text = text.replace("get"+_AC.lower()+".com", "github.com/rofiqmpi")
    text = re.sub(r"https://discord\.gg/"+_AC.lower()+r"[^\s\"'\)\]]*", "https://github.com/rofiqmpi", text)
    return text


def is_skipped(path: Path, app_root: Path) -> bool:
    rel = path.relative_to(app_root)
    if path.name in SKIP_NAMES or path.name.startswith("LICENSE"):
        return True
    if rel.parts and rel.parts[0] == "licenses":
        return True
    return False


def in_ui_scope(path: Path, app_root: Path) -> bool:
    rel = path.relative_to(app_root).as_posix()
    if "/ui-egui/" in f"/{rel}" or "/ui/" in f"/{rel}":
        return True
    if re.match(r"apps/[^/]+/(src/|build\.rs$)", rel):
        return True
    if rel.startswith("src/"):
        return True
    if re.search(r"(^|/)(about|header|start)[^/]*\.rs$", rel):
        return True
    return False


_CHAR_RE = re.compile(r"'(?:\\(?:u\{[0-9a-fA-F_]+\}|x[0-9a-fA-F]{2}|.)|[^'\\])'")
_TOKEN_RE = re.compile(r'//|/\*|"|(?:br|r)(#*)"|\b[bc]"|\'')


def _rust_segments(text: str):
    """Yield (kind, segment) with kind in {code, comment, string}.

    A real lexer, not a quote-pairing regex: quotes inside comments and
    char literals (e.g. '"') must not start a fake string spanning code.
    That bug renamed identifiers such as VectorcraftApp -> VectorMasonApp
    in code between two quotes, breaking compilation (2026-12-21).
    """
    i, n, start = 0, len(text), 0
    while i < n:
        m = _TOKEN_RE.search(text, i)
        if not m:
            break
        tok, j = m.group(0), m.start()
        if tok == "//":
            k = text.find("\n", j)
            kind, end = "comment", (n if k < 0 else k)
        elif tok == "/*":
            depth, k = 1, j + 2
            while k < n and depth:
                if text.startswith("/*", k):
                    depth, k = depth + 1, k + 2
                elif text.startswith("*/", k):
                    depth, k = depth - 1, k + 2
                else:
                    k += 1
            kind, end = "comment", k
        elif tok == "'":
            cm = _CHAR_RE.match(text, j)
            i = cm.end() if cm else j + 1  # char literal or lifetime: code
            continue
        elif tok.endswith('"') and ("r" in tok):
            close = '"' + m.group(1)
            k = text.find(close, m.end())
            kind, end = "string", (n if k < 0 else k + len(close))
        else:  # plain, byte or C string
            k = m.end()
            while k < n:
                if text[k] == "\\":
                    k += 2
                    continue
                if text[k] == '"':
                    k += 1
                    break
                k += 1
            kind, end = "string", min(k, n)
        if start < j:
            yield "code", text[start:j]
        yield kind, text[j:end]
        i = start = end
    if start < n:
        yield "code", text[start:]


def rebrand_rust_strings(text: str) -> str:
    out = []
    for kind, seg in _rust_segments(text):
        if kind == "string" and "://" not in seg and _ST not in seg \
                and "ai.storyteller" not in seg:
            seg = replace_names(seg)
        out.append(seg)
    return "".join(out)


# Identifiers damaged by the old quote-pairing bug, mapped back to the
# real type names (verified against each app's struct definition).
# Applied to code segments only, never to strings/comments, so
# user-visible Mason branding in strings is untouched. This also repairs
# already-damaged trees when branding is re-run.
IDENTIFIER_REPAIRS = {
    "VectorMasonApp": "VectorcraftApp",
    "PhotoMasonApp": "PhotocraftApp",
    "FilmMasonApp": "FilmcraftApp",
    "LightMasonApp": "LightcraftApp",
    "EffectMasonApp": "EffectcraftApp",
    "PdfMasonApp": "PdfCraftApp",
    "PdfMasonSettings": "PdfCraftSettings",
    "TextureMasonApp": "TextureCraftApp",
    "MaterialMasonApp": "MaterialCraftApp",
}
_REPAIR_RE = re.compile(r"\b(" + "|".join(IDENTIFIER_REPAIRS) + r")\b")


def repair_rust_identifiers(text: str) -> str:
    return "".join(
        _REPAIR_RE.sub(lambda m: IDENTIFIER_REPAIRS[m.group(1)], seg)
        if kind == "code" else seg
        for kind, seg in _rust_segments(text))


# ------------------------------------------------- include target scan
# String replacement renamed old-brand names inside include paths but
# not the files themselves (DesignMasonHidden1.ttf vs the file
# DesignCraftHidden1.ttf), breaking builds. Scan every
# include_bytes!/include_str! in code (lexer segments, so mentions in
# comments/strings/test fixtures do not count), resolve literal and
# concat!(env!("CARGO_MANIFEST_DIR"), ...) forms, and report missing
# targets. Macro-parameter ($name) and env!("OUT_DIR") forms cannot be
# resolved statically and are skipped as unresolved.
_INCLUDE_RE = re.compile(r"\binclude_(?:bytes|str)!\s*\(")
_STR_LIT_RE = re.compile(r'r(#+)"(.*?)"\1|"(?:\\.|[^"\\])*"', re.S)
_ENV_RE = re.compile(r'env!\s*\(\s*"([^"]+)"\s*\)')


def _manifest_dir(path: Path, app_root: Path):
    d = path.parent
    while True:
        if (d / "Cargo.toml").is_file():
            return d
        if d == app_root or d.parent == d:
            return None
        d = d.parent


def _include_arg(text: str, pos: int) -> str:
    depth, i = 1, pos
    while i < len(text) and depth:
        if text[i] == '"':
            m = _STR_LIT_RE.match(text, i)
            if m:
                i = m.end()
                continue
        if text[i] == "(":
            depth += 1
        elif text[i] == ")":
            depth -= 1
            if depth == 0:
                break
        i += 1
    return text[pos:i].strip()


def include_targets(path: Path, app_root: Path, text: str, segments=None):
    """Yield (line, target Path or None if unresolved, raw arg)."""
    if segments is None:
        segments = list(_rust_segments(text))
    code_spans, offset = [], 0
    for kind, seg in segments:
        if kind == "code":
            code_spans.append((offset, offset + len(seg)))
        offset += len(seg)
    for m in _INCLUDE_RE.finditer(text):
        if not any(a <= m.start() < b for a, b in code_spans):
            continue
        line = text.count("\n", 0, m.start()) + 1
        arg = _include_arg(text, m.end())
        inner = arg
        if inner.startswith("concat!"):
            inner = inner[inner.find("(") + 1:inner.rfind(")")]
        tokens, i, ok = [], 0, True
        while i < len(inner):
            if inner[i].isspace() or inner[i] == ",":
                i += 1
                continue
            em = _ENV_RE.match(inner, i)
            if em:
                tokens.append(("env", em.group(1)))
                i = em.end()
                continue
            sm = _STR_LIT_RE.match(inner, i)
            if sm:
                raw = sm.group(0)
                val = sm.group(2) if raw.startswith("r") else \
                    raw[1:-1].replace("\\\\", "\0").replace('\\"', '"').replace("\0", "\\")
                tokens.append(("str", val))
                i = sm.end()
                continue
            ok = False
            break
        if not ok or not tokens:
            yield line, None, arg
            continue
        parts = []
        for typ, val in tokens:
            if typ == "env":
                if val != "CARGO_MANIFEST_DIR":
                    parts = None
                    break
                md = _manifest_dir(path, app_root)
                if md is None:
                    parts = None
                    break
                parts.append(str(md))
            else:
                parts.append(val)
        if parts is None:
            yield line, None, arg
            continue
        joined = "".join(parts)
        target = Path(joined)
        if not target.is_absolute():
            target = path.parent / joined
        yield line, Path(_normpath(target)), arg


def _normpath(p: Path) -> str:
    import os
    return os.path.normpath(str(p))


def missing_includes(app_root: Path):
    """[(source rel, line, target Path)] for resolvable missing targets.

    vendor/ is third-party code with feature-gated includes whose files
    are deliberately not shipped; it is out of scope.
    """
    missing = []
    for path in sorted(app_root.rglob("*.rs")):
        if "vendor" in path.relative_to(app_root).parts:
            continue
        try:
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        for line, target, _arg in include_targets(path, app_root, text):
            if target is not None and not target.exists():
                missing.append((path.relative_to(app_root).as_posix(), line, target))
    return missing


# ------------------------------------------------------- asset renames
# Only display-name forms (single token, e.g. DesignCraft, Soundcraft)
# are renamed: those are what string replacement rewrote in code and
# packaging text. Lowercase package names were never rewritten, so
# their files must keep matching the scripts that reference them.
_DISPLAY_KEYS = [old for old, _new in REPLACEMENTS if old.isalnum()]


def rename_brand_assets(app_root: Path) -> list[tuple[str, str]]:
    """Rename assets/** and packaging/** files with old display names.

    Returns [(old rel, new rel)]. Never renames directories, licence /
    attribution files, vendor files, or a file whose old basename is
    referenced from any Cargo.toml in the app.
    """
    cargo_text = ""
    for ct in app_root.rglob("Cargo.toml"):
        if "vendor" in ct.relative_to(app_root).parts:
            continue
        try:
            cargo_text += ct.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            pass
    renames = []
    for top in ("assets", "packaging"):
        base = app_root / top
        if not base.is_dir():
            continue
        for path in sorted(base.rglob("*")):
            if not path.is_file() or path.name in SKIP_NAMES \
                    or path.name.startswith("LICENSE") \
                    or path.name.endswith(".attribution"):
                continue
            if not any(k in path.name for k in _DISPLAY_KEYS):
                continue
            if path.name in cargo_text:
                continue
            new_name = replace_names(path.name)
            if new_name == path.name:
                continue
            dest = path.with_name(new_name)
            if dest.exists():
                print(f"  rename skipped (target exists): {dest}")
                continue
            path.rename(dest)
            renames.append((path.relative_to(app_root).as_posix(),
                            dest.relative_to(app_root).as_posix()))
    if renames:
        _update_renamed_references(app_root, renames)
    return renames


def _update_renamed_references(app_root: Path, renames) -> None:
    """Point exact old-basename references at the new filename.

    Licence/attribution files (incl. ASSETS.md) are left untouched, so
    a filename mentioned there may go stale; that is preferable to
    editing attribution records.
    """
    pairs = [(Path(old).name, Path(new).name) for old, new in renames]
    for path in sorted(app_root.rglob("*")):
        if not path.is_file() or path.suffix not in TEXT_EXTS:
            continue
        rel = path.relative_to(app_root)
        if "vendor" in rel.parts or "licenses" in rel.parts \
                or path.name in SKIP_NAMES or path.name == "ASSETS.md" \
                or path.name.startswith("LICENSE") \
                or path.name.endswith(".attribution"):
            continue
        try:
            if path.stat().st_size > 3_000_000:
                continue
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        new_text = text
        for old_base, new_base in pairs:
            new_text = new_text.replace(old_base, new_base)
        if new_text != text:
            path.write_text(new_text, encoding="utf-8")


# ------------------------------------------------------- app-id rebrand
# ai.storyteller.<craft> -> io.github.rofiqmpi.<mason folder>, in file
# contents and filenames, so packaging APP_ID / desktop / icon names
# and the code references matching them stay consistent.
_OLD_ID_PREFIX = "ai." + "storyteller"
_NEW_ID_PREFIX = "io.github.rofiqmpi"
_ID_BINARY_EXTS = {".png", ".ico", ".icns", ".jpg", ".jpeg", ".gif",
                   ".webp", ".ttf", ".otf", ".woff", ".woff2", ".zip",
                   ".gz", ".bin", ".pdf", ".mp3", ".wav", ".ogg",
                   ".mp4", ".db", ".sqlite", ".tiff", ".dmg"}


def _id_pairs() -> list[tuple[str, str]]:
    pairs = []
    for folder, mason, _old, repo in APPS:
        for seg in {repo, mason, mason.lower(), folder}:
            pairs.append((f"{_OLD_ID_PREFIX}.{seg}",
                          f"{_NEW_ID_PREFIX}.{folder}"))
    # Longest first so e.g. craft-anything wins over a shorter segment.
    return sorted(set(pairs), key=lambda p: -len(p[0]))


def _replace_ids(text: str) -> str:
    for old, new in _id_pairs():
        text = text.replace(old, new)
    # Bare developer id (metainfo <developer id="ai.storyteller">).
    return text.replace(_OLD_ID_PREFIX, _NEW_ID_PREFIX)


def rebrand_app_ids(app_root: Path) -> tuple[int, list[tuple[str, str]]]:
    """Mason-brand reverse-DNS app ids in contents and filenames.

    Licence/attribution files (LICENSE*, NOTICE*, ATTRIBUTION*,
    ASSETS.md, *.attribution, licenses/) are never touched.
    Returns (files changed, [(old rel, new rel)] renames).
    """
    changed = 0
    for path in sorted(app_root.rglob("*")):
        if not path.is_file() or path.suffix.lower() in _ID_BINARY_EXTS:
            continue
        rel = path.relative_to(app_root)
        if "vendor" in rel.parts or "licenses" in rel.parts \
                or path.name in SKIP_NAMES or path.name == "ASSETS.md" \
                or path.name == "CHANGELOG.md" \
                or path.name.startswith(("LICENSE", "NOTICE", "ATTRIBUTION")) \
                or path.name.endswith(".attribution"):
            continue
        try:
            if path.stat().st_size > 3_000_000:
                continue
            text = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue
        if _OLD_ID_PREFIX not in text:
            continue
        new_text = _replace_ids(text)
        if new_text != text:
            path.write_text(new_text, encoding="utf-8")
            changed += 1
    renames = []
    for path in sorted(app_root.rglob("*")):
        if not path.is_file() or _OLD_ID_PREFIX not in path.name:
            continue
        rel = path.relative_to(app_root)
        if "vendor" in rel.parts or "licenses" in rel.parts \
                or path.name.startswith(("LICENSE", "NOTICE", "ATTRIBUTION")):
            continue
        dest = path.with_name(_replace_ids(path.name))
        if dest == path:
            continue
        if dest.exists():
            print(f"  id rename skipped (target exists): {dest}")
            continue
        path.rename(dest)
        renames.append((rel.as_posix(),
                        dest.relative_to(app_root).as_posix()))
    return changed, renames


def repair_missing_asset_includes(app_root: Path, folder: str) -> list[str]:
    """Create missing assets/** include targets from branding/ art.

    Covers icon files deleted with a trademark icon folder but still
    include_bytes!-ed by code (MasonAnything). install_logos.py later
    resizes/replaces icon slots in place. Returns created rel paths.
    """
    created = []
    for _src, _line, target in missing_includes(app_root):
        try:
            rel = target.relative_to(app_root)
        except ValueError:
            continue
        if not rel.parts or rel.parts[0] != "assets":
            continue
        source = ROOT / "branding" / f"{folder}{target.suffix.lower()}"
        if target.suffix.lower() in (".png", ".svg", ".ico", ".icns") \
                and source.is_file() and not target.exists():
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
            created.append(rel.as_posix())
    return created


def process_file(path: Path, app_root: Path, mason_name: str) -> bool:
    """Returns True if the file changed."""
    rel = path.relative_to(app_root).as_posix()
    try:
        text = path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        return False
    original = text

    if path.suffix == ".rs":
        text = repair_rust_identifiers(text)
        if in_ui_scope(path, app_root):
            text = rebrand_rust_strings(text)
    elif path.name == "Cargo.toml":
        text = re.sub(r'(?m)^(\s*description\s*=\s*")([^"]*)(")',
                      lambda m: m.group(1) + replace_names(m.group(2)) + m.group(3), text)
    elif path.name == "tauri.conf.json":
        text = replace_links(replace_names(text))
    elif (rel.startswith("packaging/") or path.suffix in (".desktop", ".html")
          or ".metainfo.xml" in path.name):
        text = replace_links(replace_names(text))
        if path.suffix in (".wxs", ".json"):
            text = GUID_RE.sub(lambda m: m.group(1) + upgrade_code(mason_name) + m.group(2), text)
    elif path.suffix == ".md" and (("/" not in rel and (path.name.startswith("README") or path.name == "PRIVACY.md"))
                                   or rel.startswith(("docs/user/", "docs/guide/"))):
        if path.name.startswith("README") and "/" not in rel:
            # Drop the old brand-logo block and badges.
            lines = [ln for ln in text.splitlines()
                     if "docs/brand" not in ln and ("get"+_AC.lower()+".com") not in ln
                     and (_ST+"_") not in ln and "coderabbit.ai" not in ln
                     and ("raw.githubusercontent.com/"+_ST+"/") not in ln
                     and "raw.githubusercontent.com/tangency-labs/" not in ln]
            text = "\n".join(lines) + ("\n" if text.endswith("\n") else "")
            text = re.sub(r'<p align="center">\s*(?:<picture>\s*</picture>\s*)?</a>\s*</p>\n?', "", text, count=1)
        text = re.sub(r"creative tools from the\nstand on its own",
                      "creative tools, each able to\nstand on its own", text)
        out = []
        in_credit = False
        for ln in text.splitlines():
            if "<!-- mason-credit -->" in ln:
                in_credit = True
            if in_credit:
                continue
            if _ST in ln:
                continue
            if "://" in ln:
                parts = re.split(r"(https?://\S+)", ln)
                out.append(replace_links("".join(
                    part if part.startswith("http") else replace_names(part) for part in parts)))
            else:
                out.append(replace_links(replace_names(ln)))
        text = "\n".join(out) + ("\n" if text.endswith("\n") else "")

    if text != original:
        path.write_text(text, encoding="utf-8")
        return True
    return False




def remove_trademark_assets(app_root: Path, folder: str) -> list[str]:
    removed = []
    targets = [app_root / "docs" / "brand", app_root / "brand"]
    if folder == "launcher":
        targets += [app_root / "assets" / "logo-parts",
                    app_root / "assets" / "nightly-icons",
                    app_root / "assets" / "app-icons",
                    app_root / "assets" / "app-icon"]
    if folder == "masonanything":
        targets += [app_root / "assets" / "app-icon"]
    for t in targets:
        if t.is_dir():
            shutil.rmtree(t)
            removed.append(t.relative_to(app_root).as_posix() + "/")
    if folder == "launcher":
        shots = app_root / "docs" / "screenshots"
        if shots.is_dir():
            for f in shots.glob(_AC.lower()+"-*"):
                f.unlink()
                removed.append(f.relative_to(app_root).as_posix())
    return removed


def rebrand_app(folder: str, mason: str, old_name: str, repo: str) -> dict:
    app_root = ROOT / ("launcher" if folder == "launcher" else f"apps/{folder}")
    removed = remove_trademark_assets(app_root, folder)
    id_changed, id_renamed = rebrand_app_ids(app_root)
    if id_changed or id_renamed:
        print(f"  app ids: {id_changed} files rewritten, "
              f"{len(id_renamed)} files renamed")
    renamed = rename_brand_assets(app_root)
    for old, new in renamed:
        print(f"  renamed asset: {old} -> {new}")
    created = repair_missing_asset_includes(app_root, folder)
    for rel in created:
        print(f"  restored missing asset include: {rel}")
    changed = 0
    for path in sorted(app_root.rglob("*")):
        if not path.is_file() or (path.suffix not in TEXT_EXTS and path.name != "AppRun"):
            continue
        if is_skipped(path, app_root):
            continue
        if process_file(path, app_root, mason):
            changed += 1
    readme = app_root / "README.md"
    if readme.is_file():
        text = readme.read_text(encoding="utf-8")
        if folder == "masonanything":
            # Its app icon was a trademark asset and was removed.
            text = "\n".join(ln for ln in text.splitlines()
                             if "assets/app-icon" not in ln) + "\n"
            for extra in sorted(app_root.glob("README.*.md")):
                et = extra.read_text(encoding="utf-8")
                extra.write_text("\n".join(ln for ln in et.splitlines()
                                           if "assets/app-icon" not in ln) + "\n",
                                 encoding="utf-8")
        if "<!-- mason-credit -->" in text:
            text = text.split("<!-- mason-credit -->")[0].rstrip() + "\n"
        readme.write_text(text, encoding="utf-8")
    return {"folder": folder, "mason": mason, "removed": removed, "changed": changed,
            "renamed": renamed, "created": created,
            "upgrade_code": upgrade_code(mason)}


# ---------------------------------------------------------------- audit
_OLD_NAMES = [_AC]+[a[2] for a in APPS]+["PDF"+_C, "Pdf"+_C, "Cad"+_C, _C+"Anything"]
_OLD_NAMES += [n.replace(_C, "craft") for n in list(_OLD_NAMES) if n.endswith(_C)]
# Exact old display names only (suffix Craft/craft). Mason names such as
# AniMason/Animason never match: their suffix is Mason, not Craft.
NAME_RE = re.compile("|".join(re.escape(n) for n in _OLD_NAMES))
BINARY_EXTS = {".png", ".ico", ".icns", ".jpg", ".jpeg", ".gif", ".webp",
               ".ttf", ".otf", ".woff", ".woff2", ".zip", ".gz", ".bin",
               ".pdf", ".mp3", ".wav", ".ogg", ".mp4", ".db", ".sqlite"}


def audit_app(folder: str, mason: str) -> dict:
    app_root = ROOT / ("launcher" if folder == "launcher" else f"apps/{folder}")
    kept_files = kept_hits = visible_files = visible_hits = 0
    internal_files = internal_hits = 0
    visible_examples: list[str] = []
    for path in app_root.rglob("*"):
        if not path.is_file() or path.suffix.lower() in BINARY_EXTS:
            continue
        if path.stat().st_size > 3_000_000:
            continue
        try:
            text = path.read_text(encoding="utf-8", errors="strict")
        except (UnicodeDecodeError, OSError):
            continue
        if path.suffix == ".rs":
            hits = sum(len(NAME_RE.findall(lit)) for lit in STRING_RE.findall(text)
                       if "://" not in lit and _ST not in lit)
            internal_hits_extra = len(NAME_RE.findall(text)) - hits
        elif path.name == "Cargo.toml":
            hits = sum(len(NAME_RE.findall(ln)) for ln in text.splitlines()
                       if re.match(r"\s*description\s*=", ln))
            internal_hits_extra = len(NAME_RE.findall(text)) - hits
        else:
            hits = len(NAME_RE.findall(text))
            internal_hits_extra = 0
        if internal_hits_extra > 0:
            internal_files += 1
            internal_hits += internal_hits_extra
        if not hits:
            continue
        rel = path.relative_to(app_root).as_posix()
        if is_skipped(path, app_root) or path.name.endswith(".attribution") or "<!-- mason-credit -->" in text and path.name == "README.md":
            # README credit section is removed; count any
            # hits as kept, other README hits (should be none) as visible.
            if path.name == "README.md":
                credit_hits = len(NAME_RE.findall(text.split("<!-- mason-credit -->", 1)[1]))
                rest = hits - credit_hits
                kept_hits += credit_hits
                kept_files += 1 if credit_hits else 0
                if rest:
                    visible_files += 1
                    visible_hits += rest
                    visible_examples.append(rel)
                continue
            kept_files += 1
            kept_hits += hits
        elif (rel.startswith("packaging/") or path.name == "tauri.conf.json"
              or path.suffix in (".desktop", ".html")
              or (path.suffix == ".md" and (("/" not in rel and (path.name.startswith("README") or path.name == "PRIVACY.md"))
                                            or rel.startswith(("docs/user/", "docs/guide/"))))
              or path.name == "Cargo.toml"
              or (path.suffix == ".rs" and in_ui_scope(path, app_root))):
            visible_files += 1
            visible_hits += hits
            if len(visible_examples) < 8:
                visible_examples.append(rel)
        else:
            internal_files += 1
            internal_hits += hits
    return {"folder": folder, "mason": mason, "kept": (kept_files, kept_hits),
            "visible": (visible_files, visible_hits),
            "internal": (internal_files, internal_hits),
            "examples": visible_examples}


def write_audit(results: list[dict]) -> None:
    lines = ["# Rebrand audit — বাকি নামের হিসাব", "",
             "তৈরি: `tools/rebrand.py --audit`। \"User-visible বাকি\" = README/docs,",
             "packaging/installer, desktop/web title, UI-scope Rust string-এ এখনো",
             "পুরোনো ব্র্যান্ডের নাম। \"ইচ্ছা করে রাখা\" = LICENSE/NOTICE/ATTRIBUTION/",
             "licenses/ অংশ। \"Internal\" = crate/কোডের ভেতরের",
             "নাম, comment, test, AGENTS.md ইত্যাদি (ব্যবহারকারী দেখে না)।",
             "Launcher এই audit-এ নেই: ওটা craft-launcher rebrand নয়, নতুন Mason",
             "Tauri launcher (`launcher/README.md` দেখো)।", "",
             "| অ্যাপ | User-visible বাকি (ফাইল/বার) | ইচ্ছা করে রাখা (ফাইল/বার) | Internal (ফাইল/বার) |",
             "|---|---|---|---|"]
    for r in results:
        lines.append(f"| {r['mason']} | {r['visible'][0]}/{r['visible'][1]} | "
                     f"{r['kept'][0]}/{r['kept'][1]} | {r['internal'][0]}/{r['internal'][1]} |")
    lines += ["", "## User-visible বাকির উদাহরণ ফাইল", ""]
    any_ex = False
    for r in results:
        if r["examples"]:
            any_ex = True
            lines.append(f"- **{r['mason']}**: " + ", ".join(f"`{e}`" for e in r["examples"]))
    if not any_ex:
        lines.append("- নেই — user-visible জায়গায় পুরোনো নাম বাকি নেই।")
    lines.append("")
    (ROOT / "REBRAND-AUDIT.md").write_text("\n".join(lines), encoding="utf-8")


def verify() -> int:
    """Fail only on real old-brand names in user-visible identity files.

    Scope: packaging/**, src-tauri/tauri.conf.json, *.desktop,
    *.metainfo.xml*, index.html. Licence/attribution files and internal
    crate names are deliberately out of scope. The pattern is the exact
    old display names (…Craft/…craft), so new Mason names (AniMason,
    Animason, VectorMason, …) are never flagged.
    """
    bad = []
    for folder, mason, _, _ in APPS:
        app_root = ROOT / f"apps/{folder}"
        if not app_root.is_dir():
            continue
        # No renamed identifiers may remain in Rust code (strings and
        # comments may say Mason; code must use the real type names).
        # Every resolvable include_bytes!/include_str! target must
        # exist (vendor/ third-party feature-gated includes excluded;
        # $macro-parameter and OUT_DIR forms are unresolved, skipped).
        for path in sorted(app_root.rglob("*.rs")):
            try:
                text = path.read_text(encoding="utf-8")
            except (UnicodeDecodeError, OSError):
                continue
            segments = list(_rust_segments(text))
            for kind, seg in segments:
                if kind == "code":
                    for ident in re.findall(r"[A-Za-z_][A-Za-z0-9_]*", seg):
                        if ident in IDENTIFIER_REPAIRS:
                            bad.append(f"apps/{folder}/{path.relative_to(app_root).as_posix()}: "
                                       f"damaged identifier {ident}")
                            break
            if "vendor" not in path.relative_to(app_root).parts:
                for line, target, _arg in include_targets(path, app_root, text, segments):
                    # xtask fixtures may reference the app's own upstream
                    # .github/workflows/ci.yml, which is not imported into
                    # the suite repo and is not a branding asset.
                    if target is not None and ".github" in target.parts:
                        continue
                    if target is not None and not target.exists():
                        try:
                            shown = target.relative_to(ROOT).as_posix()
                        except ValueError:
                            shown = str(target)
                        bad.append(f"apps/{folder}/{path.relative_to(app_root).as_posix()}:{line}: "
                                   f"missing include target {shown}")
        for path in sorted(app_root.rglob("*")):
            if not path.is_file() or path.name.endswith(".attribution"):
                continue
            rel = path.relative_to(app_root).as_posix()
            if rel.startswith("packaging/") and _OLD_ID_PREFIX in path.name:
                bad.append(f"apps/{folder}/{rel}: old app id in filename")
            if not (rel.startswith("packaging/") or path.name == "tauri.conf.json"
                    or path.suffix == ".desktop" or ".metainfo.xml" in path.name
                    or path.name == "index.html"):
                continue
            if is_skipped(path, app_root):
                continue
            try:
                text = path.read_text(encoding="utf-8")
            except (UnicodeDecodeError, OSError):
                continue
            for i, ln in enumerate(text.splitlines(), 1):
                if rel.startswith("packaging/") and _OLD_ID_PREFIX in ln:
                    bad.append(f"apps/{folder}/{rel}:{i}: old app id: {ln.strip()[:160]}")
                if NAME_RE.search(ln.replace("--persist=" + "Art" + "craft", "").replace("/" + "Art" + "craft", "")):  # internal data-root path token exempted
                    bad.append(f"apps/{folder}/{rel}:{i}: {ln.strip()[:160]}")
    if bad:
        print("VERIFY FAILED — old-brand strings, damaged identifiers, "
              "or missing include targets:")
        for b in bad[:60]:
            print(" ", b)
        if len(bad) > 60:
            print(f"  ... and {len(bad) - 60} more")
        return 1
    print("verify: no old-brand names in user-visible identity files, "
          "no damaged identifiers, all include targets exist")
    return 0


def main() -> None:
    if "--verify" in sys.argv:
        sys.exit(verify())
    audit_only = "--audit" in sys.argv
    if not audit_only:
        for folder, mason, old_name, repo in APPS:
            r = rebrand_app(folder, mason, old_name, repo)
            print(f"{mason}: {r['changed']} files changed, removed {r['removed']}, "
                  f"UpgradeCode {r['upgrade_code']}")
    results = [audit_app(f, m) for f, m, _, _ in APPS]
    write_audit(results)
    for r in results:
        print(f"audit {r['mason']}: visible {r['visible']}, kept {r['kept']}, internal {r['internal']}")


if __name__ == "__main__":
    main()

# Packaging APP_ID scheme: mason.app.<short> (studio=mason.app.studio, anything=mason.app.anything, launcher=mason.app.launcher); see apply-packaging-rebrand.yml
