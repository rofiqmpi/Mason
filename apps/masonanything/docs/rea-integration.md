# REA inside MasonAnything

MasonAnything can use REA (Reverse Engineer Anything) as an optional external
engine, the same way it uses Ghidra, JADX or rtl_433: REA is run as a separate
program and its JSON evidence is read back. REA is not linked, bundled or
copied into MasonAnything, and MasonAnything works without it.

## Install REA

Install one exact version, never a moving "latest":

```text
npm install -g rea-agents@7.2.0
```

7.2.0 is the version this integration was verified against. If `rea` is not
found automatically, set its path in Settings → Engines.

## Tools

- `rea_javascript_analyze` — static analysis of a JavaScript or Electron app
  (directory, ASAR or JS file). The target is inspected, never run. Returns
  REA's report with its own coverage status and limitations.
- `rea_doctor` — REA's health check: which of its deeper analysis engines
  (Ghidra, Hopper, IDA, jadx…) it can find on this computer.

Both are Deep-mode tools, because they read a target's code; they do not run
in Clean room mode. Use them only on software you own or are authorized to
examine, for lawful research, education, interoperability or preservation.
Do not use them to bypass DRM, anti-cheat, licensing or access controls, and
do not copy proprietary code or design from the evidence.

## License

REA is MIT-licensed by its authors (morluto/rea). Its license and notices
stay with the REA installation; MasonAnything's own LICENSE-MIT and NOTICE
are unchanged.
