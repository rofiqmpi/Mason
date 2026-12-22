# Mason distribution after the repo goes private

Decision (2026-12-22): the Mason source repository will be made
private after all updates/releases are finished — not now.

## Problem
A private GitHub repo's Releases cannot be downloaded by the public,
and GitHub Pages from a private repo is not public either. So the
launcher must not depend on `github.com/rofiqmpi/Mason/releases/...`
URLs once the repo is private.

## Rule: never embed a token
No GitHub token/PAT is ever shipped inside the launcher, website or
manifest. Anyone could extract it and gain access to the private
repo. `update_manifest.py` rejects URLs containing token material.

## Design
1. Source repo (private later): code, CI builds, release assets.
2. Public mirror hosting (separate from source): every release file
   (launcher installers, app zips/APK, Studio builds, PenFight APK)
   is copied to public hosting with direct HTTPS URLs. Options, all
   free: a separate public "Mason-Releases" repo containing only
   release files (no source), or Cloudflare R2 / GitHub Pages on a
   releases-only repo. A releases-only public repo is simplest and
   keeps direct download URLs + bandwidth free.
3. `manifest.json` (schemaVersion 2) is published on the same public
   hosting. Each app/platform entry carries: direct public `url`,
   optional `mirrors[]`, `sizeBytes`, `sha256`, `exe`. The launcher
   downloads in-app, verifies SHA-256, installs — no browser, no
   GitHub login, works whether the source repo is public or private.
4. Website download buttons and Use-on-Web point at the same public
   mirror URLs, never at the private repo.
5. Update flow: launcher fetches public manifest, compares version,
   downloads + verifies + installs in-app (Android via system
   installer bridge).

## Migration checklist (when going private)
- [ ] Create public releases-only hosting; copy all current assets.
- [ ] Regenerate manifest with mirror URLs (`--mirror`) + real SHA-256.
- [ ] Point launcher manifest URL + website links at public hosting.
- [ ] Ship one launcher update while repo still public, verify
      in-app install/update from mirror on phone + desktop.
- [ ] Only then make source repo private.
