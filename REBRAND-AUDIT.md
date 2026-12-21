# Rebrand audit — বাকি নামের হিসাব

তৈরি: `tools/rebrand.py --audit`। "User-visible বাকি" = README/docs,
packaging/installer, desktop/web title, UI-scope Rust string-এ এখনো
পুরোনো ব্র্যান্ডের নাম। "ইচ্ছা করে রাখা" = LICENSE/NOTICE/ATTRIBUTION/
licenses/ অংশ। "Internal" = crate/কোডের ভেতরের
নাম, comment, test, AGENTS.md ইত্যাদি (ব্যবহারকারী দেখে না)।
Launcher এই audit-এ নেই: ওটা craft-launcher rebrand নয়, নতুন Mason
Tauri launcher (`launcher/README.md` দেখো)।

| অ্যাপ | User-visible বাকি (ফাইল/বার) | ইচ্ছা করে রাখা (ফাইল/বার) | Internal (ফাইল/বার) |
|---|---|---|---|
| VectorMason | 1/9 | 3/13 | 1362/23420 |
| PhotoMason | 0/0 | 9/72 | 2876/21228 |
| FilmMason | 0/0 | 81/425 | 529/3691 |
| LightMason | 0/0 | 4/94 | 862/6840 |
| PdfMason | 0/0 | 5/176 | 547/3671 |
| EffectMason | 0/0 | 63/309 | 648/4479 |
| AniMason | 0/0 | 5/75 | 296/955 |
| DesignMason | 0/0 | 3/11 | 223/1504 |
| UiMason | 0/0 | 4/35 | 349/3036 |
| TextureMason | 0/0 | 5/67 | 424/2925 |
| MaterialMason | 0/0 | 4/102 | 289/2718 |
| SoundMason | 0/0 | 4/56 | 146/507 |
| WordMason | 0/0 | 3/824 | 258/1141 |
| DeckMason | 0/0 | 3/51 | 134/481 |
| CadMason | 0/0 | 3/102 | 324/1646 |
| GridMason | 0/0 | 4/78 | 246/792 |
| MasonAnything | 0/0 | 3/11 | 207/1264 |

## User-visible বাকির উদাহরণ ফাইল

- **VectorMason**: `apps/vectorcraft-cli/src/main.rs`
