"use strict";
/* Mason Launcher GUI. Talks to the Rust backend through Tauri commands;
   in a plain browser it falls back to a read-only preview of ../manifest.json. */

const STRINGS = {
  bn: {
    tagline: "একটাই জায়গা থেকে সব Mason অ্যাপ install, update আর uninstall করুন",
    heroTagline: "শক্তিশালী Mason টুল, একটাই জায়গায়।", heroSub: "একটাই জায়গা থেকে সব Mason অ্যাপ install, update আর uninstall করুন — Windows, macOS, Linux, Android আর iOS-এর জন্য।", exploreApps: "অ্যাপগুলো দেখুন",
    refresh: "আবার check করুন",
    search: "অ্যাপ, গেম খুঁজুন", searchGames: "গেম খুঁজুন", searchFonts: "ফন্ট খুঁজুন", searchWebsites: "ওয়েবসাইট খুঁজুন", searchLauncher: "Launcher খুঁজুন",
    tabApps: "অ্যাপস", tabGames: "গেমস", tabFonts: "ফন্ট", tabWebsites: "ওয়েবসাইট", visit: "ওয়েবসাইটে যান", tabLauncher: "লঞ্চার", tabSupport: "সাপোর্ট", download: "ডাউনলোড", downloadLauncher: "লঞ্চার ডাউনলোড করুন", settings: "সেটিংস", back: "ফিরে যান", theme: "থিম", language: "ভাষা", notifications: "নোটিফিকেশন",
    searchMobile: "মোবাইল অ্যাপ খুঁজুন", searchDesktop: "ডেস্কটপ অ্যাপ খুঁজুন",
    mobile: "মোবাইল", desktop: "ডেস্কটপ",
    byMason: "<b>Mason</b>-এর তৈরি", availableVersion: "পাওয়া যাচ্ছে এমন সংস্করণ", currentVersion: "বর্তমান সংস্করণ",
    sourceFilters: { all: "সব", mason: "Mason", community: "কমিউনিটি" }, gameFilters: { all: "সব", mason: "Mason", community: "কমিউনিটি" }, fontFilters: { all: "সব", mason: "Mason", community: "কমিউনিটি" }, websiteFilters: { all: "সব", mason: "Mason", community: "কমিউনিটি" }, launcherFilters: { all: "সব", mason: "Mason", community: "কমিউনিটি" }, more: "আরো",
    mobileFilters: { all: "সব", mason: "Mason", community: "কমিউনিটি" },
    filters: { all: "সব অ্যাপ", installed: "Install করা", updates: "Update আছে", notInstalled: "Install করা নেই" },
    install: "ইনস্টল", open: "খুলুন", update: "আপডেট", uninstall: "আনইনস্টল",
    desktopDownloadTitle: (name) => `${name} ডেস্কটপের জন্য`,
    desktopDownloadText: "এটা ডেস্কটপ অ্যাপ, ফোনে install হবে না। আপনার কম্পিউটারে Mason Launcher download করে সেখান থেকে install করুন।",
    downloadFor: (os) => `${os}-এর জন্য download`, close: "বন্ধ করুন",
    rollback: (v) => `আগের v${v}-এ ফিরুন`,
    comingSoon: "শীঘ্রই আসছে", upToDate: "আপ টু ডেট ✓",
    notInstalledBadge: "Install করা নেই",
    installedBadge: (v) => `Install করা আছে — v${v}`,
    updateBadge: (v) => `Update পাওয়া গেছে — v${v}`,
    version: (v) => `Version v${v}`,
    size: (mb) => `আকার: ${mb} MB`,
    cancel: "বাতিল",
    phases: { downloading: "Download হচ্ছে…", verifying: "যাচাই হচ্ছে (checksum)…", extracting: "খোলা হচ্ছে…", installing: "Install হচ্ছে…", done: "হয়ে গেছে ✓" },
    allUpToDate: "সব অ্যাপ আপ টু ডেট আছে ✓",
    updatesFound: (n) => `${n}টি update পাওয়া গেছে`,
    launcherUpdate: (v) => `Mason Launcher-এর নতুন version v${v} এসেছে। নতুন Mason-Setup নামিয়ে চালালেই update হবে; install করা অ্যাপ অক্ষত থাকবে।`,
    confirmUninstall: (name) => `${name} uninstall করবেন? আপনার save করা কাজের ফাইল ও settings মুছবে না।`,
    confirmRollback: (name, v) => `${name} আগের version v${v}-এ ফিরিয়ে নেবেন?`,
    yes: "হ্যাঁ, করুন", no: "না",
    uninstalled: (name) => `${name} uninstall হয়েছে ✓`,
    rolledBack: (name, v) => `${name} v${v}-এ ফিরে গেছে ✓`,
    empty: "এই তালিকায় কোনো অ্যাপ নেই।", emptyFonts: "এখনো কোনো ফন্ট নেই।", emptyWebsites: "এখনো কোনো ওয়েবসাইট নেই।", emptyGames: "এই platform-এর জন্য এখনো কোনো গেম নেই।", emptyMobile: "এখনো কোনো মোবাইল অ্যাপ নেই।",
    footer: (version) => `Mason Launcher v${version}`,
    checkedJustNow: "এইমাত্র Mason API ও GitHub দিয়ে check করা হয়েছে",
    checkedMinutes: (n) => `${n} মিনিট আগে Mason API ও GitHub দিয়ে check করা হয়েছে`,
    checkedHours: (n) => `${n} ঘণ্টা আগে Mason API ও GitHub দিয়ে check করা হয়েছে`,
    checkedShort: (n) => n < 1 ? "এইমাত্র check করা হয়েছে" : n < 60 ? `${n} মিনিট আগে check করা হয়েছে` : `${Math.floor(n/60)} ঘণ্টা আগে check করা হয়েছে`,
    loadFailed: (e) => `তালিকা লোড করা যায়নি: ${e}`,
  },
  en: {
    tagline: "Install, update and uninstall every Mason app from one place",
    heroTagline: "Capable Mason tools, one launcher.", heroSub: "Install, update and uninstall every Mason app from one place — for Windows, macOS, Linux, Android and iOS.", exploreApps: "Explore Mason Apps",
    refresh: "Check again",
    search: "Search apps, games", searchGames: "Search games", searchFonts: "Search fonts", searchWebsites: "Search websites", searchLauncher: "Search launcher",
    tabApps: "MASON APPS", tabGames: "GAMES", tabFonts: "FONTS", tabWebsites: "WEBSITES", visit: "Visit Website", tabStudio: "STUDIO", tabLauncher: "HOME", tabSupport: "SUPPORT", download: "Download", downloadLauncher: "Download Launcher", settings: "Settings", back: "Back", theme: "Theme", language: "Language", notifications: "Notifications",
    searchMobile: "Search mobile apps", searchDesktop: "Search desktop apps",
    mobile: "Mobile", desktop: "Desktop",
    byMason: "By <b>Mason</b>", availableVersion: "Available Version", currentVersion: "Current Version",
    sourceFilters: { all: "All", mason: "Mason", community: "Community" }, gameFilters: { all: "All", mason: "Mason", community: "Community" }, fontFilters: { all: "All", mason: "Mason", community: "Community" }, websiteFilters: { all: "All", mason: "Mason", community: "Community" }, launcherFilters: { all: "All", mason: "Mason", community: "Community" }, more: "MORE",
    mobileFilters: { all: "All", mason: "Mason", community: "Community" },
    filters: { all: "All apps", installed: "Installed", updates: "Updates", notInstalled: "Not installed" },
    install: "Install", open: "Open", update: "Update", uninstall: "Uninstall",
    desktopDownloadTitle: (name) => `${name} is for desktop`,
    desktopDownloadText: "This is a desktop app and cannot be installed on your phone. Download the Mason Launcher for your computer, then install it from there.",
    downloadFor: (os) => `Download for ${os}`, close: "Close",
    rollback: (v) => `Roll back to v${v}`,
    comingSoon: "Coming soon", upToDate: "Up to date ✓",
    notInstalledBadge: "Not installed",
    installedBadge: (v) => `Installed — v${v}`,
    updateBadge: (v) => `Update available — v${v}`,
    version: (v) => `Version v${v}`,
    size: (mb) => `Size: ${mb} MB`,
    cancel: "Cancel",
    phases: { downloading: "Downloading…", verifying: "Verifying checksum…", extracting: "Extracting…", installing: "Installing…", done: "Done ✓" },
    allUpToDate: "All apps are up to date ✓",
    updatesFound: (n) => `${n} update(s) available`,
    launcherUpdate: (v) => `Mason Launcher v${v} is available. Run the new Mason-Setup to update; installed apps stay untouched.`,
    confirmUninstall: (name) => `Uninstall ${name}? Your saved work files and settings will be kept.`,
    confirmRollback: (name, v) => `Roll ${name} back to v${v}?`,
    yes: "Yes", no: "Cancel",
    uninstalled: (name) => `${name} uninstalled ✓`,
    rolledBack: (name, v) => `${name} rolled back to v${v} ✓`,
    empty: "No apps in this list.", emptyFonts: "No fonts yet.", emptyWebsites: "No websites yet.", emptyGames: "No games for this platform yet.", emptyMobile: "No mobile apps yet.",
    footer: (version) => `Mason Launcher v${version}`,
    checkedJustNow: "Checked just now using Mason API and GitHub",
    checkedMinutes: (n) => `Checked ${n} minute${n === 1 ? "" : "s"} ago using Mason API and GitHub`,
    checkedHours: (n) => `Checked ${n} hour${n === 1 ? "" : "s"} ago using Mason API and GitHub`,
    checkedShort: (n) => n < 1 ? "Checked just now" : n < 60 ? `Checked ${n} min ago` : `Checked ${Math.floor(n/60)} h ago`,
    loadFailed: (e) => `Could not load the app list: ${e}`,
  },
};

// Launcher only: LAUNCH APP is a website button; strip it if a sync
// ever copies website header markup into the launcher.
document.querySelectorAll(".launch-app").forEach((el) => el.remove());
const tauri = window.__TAURI__ || null;
if (window.MASON_LOGOS) {
  const bl = document.getElementById("brand-logo");
  if (bl) bl.src = window.MASON_LOGOS.mason;
  ["brand-m","orbital-m"].forEach(id=>{const m=document.getElementById(id); if(m) m.src=window.MASON_LOGOS["mason-m"]||window.MASON_LOGOS["mason-transparent"]||"";});
  const sl=document.getElementById("studio-logo"); if(sl) sl.src=window.MASON_LOGOS.masonstudio||"";
  const fav = document.querySelector('link[rel="icon"]');
  if (fav && window.MASON_LOGOS.mason) fav.href = window.MASON_LOGOS.mason;
}
const invoke = tauri ? tauri.core.invoke : null;

let lang = new URLSearchParams(location.search).get("lang") || localStorage.getItem("mason-lang") || "en";
let theme = new URLSearchParams(location.search).get("theme") ||
  localStorage.getItem("mason-theme") || "system";
const sectionParam = new URLSearchParams(location.search).get("section");
// Phone/tablet (Android/iOS): desktop apps can be browsed but never installed.
const deviceParam = new URLSearchParams(location.search).get("device");
/* Device detection: inside the launcher the native OS (Tauri command
   `device_platform`, compile-time target_os) is the source of truth —
   a webview user-agent can say "Linux" on Android. The website (and
   any preview) falls back to UA + client hints. Android is checked
   before Linux because Android UAs contain "Linux; Android …". */
const VALID_PLATFORMS = ["windows","macos","linux","android","ios","freebsd"];
let nativePlatform = null;
function platformFromUA(ua, touchPoints, hintPlatform) {
  const hint = String(hintPlatform || "").toLowerCase();
  if (hint.includes("android")) return "android";
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Macintosh|Mac OS X/i.test(ua) && touchPoints > 1) return "ios"; // iPad desktop UA
  if (hint.includes("win") || /Windows/i.test(ua)) return "windows";
  if (hint.includes("mac") || /Macintosh|Mac OS X/i.test(ua)) return "macos";
  if (/FreeBSD/i.test(ua)) return "freebsd";
  if (hint.includes("linux") || /Linux|X11/i.test(ua)) return "linux";
  return "windows";
}
const uaPlatform = () => platformFromUA(navigator.userAgent,
  navigator.maxTouchPoints || 0,
  navigator.userAgentData && navigator.userAgentData.platform);
let isMobileDevice = deviceParam === "mobile" ||
  (deviceParam !== "desktop" && ["android","ios"].includes(uaPlatform()));
function applyMobileClass() {
  isMobileDevice = deviceParam === "mobile" ||
    (deviceParam !== "desktop" && ["android","ios"].includes(ownPlatform()));
  document.documentElement.classList.toggle("is-mobile", isMobileDevice);
}
document.documentElement.classList.toggle("is-mobile", isMobileDevice);
let section = ["apps", "games", "fonts", "websites", "launcher", "mobile", "desktop", "support", "studio", "detail"].includes(sectionParam) ? sectionParam
  : (isMobileDevice ? "mobile" : "apps"); /* launcher opens on Mason Apps */
let detailApp = null;
function openDetail(app){ if(app.id==="masonstudio"){section="studio";}else{detailApp=app;section="detail";} render(); window.scrollTo(0,0); }
let filter = "all";       // source: all | mason | community
let statusFilter = "all"; // all | installed | updates | notInstalled
const NAV_ICONS = {
  launcher: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  apps: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  studio: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  support: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.2 3.2M15.2 15.2l3.2 3.2M18.4 5.6l-3.2 3.2M8.8 15.2l-3.2 3.2"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  games: '<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><path d="M17.3 5H6.7a4.7 4.7 0 0 0-4.6 5.6l.9 4.7A2.5 2.5 0 0 0 5.5 17c.6 0 1.2-.3 1.6-.8L8.6 14h6.8l1.5 2.2c.4.5 1 .8 1.6.8a2.5 2.5 0 0 0 2.5-1.7l.9-4.7A4.7 4.7 0 0 0 17.3 5z"/>',
  fonts: '<path d="M5 20 12 4l7 16M8 14h8"/>',
  websites: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15.3 15.3 0 0 1 0 18M12 3a15.3 15.3 0 0 0 0 18"/>',
};
const navIcon = (key) => '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (NAV_ICONS[key] || "") + '</svg>';
const PLATFORMS = [["all","All platforms"],["windows","Windows"],["macos","macOS"],["linux","Linux"],["android","Android"],["ios","iOS"],["web","Web"],["freebsd","FreeBSD"]];
// "all" shows every platform (detected OS launcher first); a specific
// platform shows only items that exist on that platform.
let platformFilter = new URLSearchParams(location.search).get("platformFilter") || localStorage.getItem("mason-platform-filter") || "all";
if (!PLATFORMS.some(([k]) => k === platformFilter)) platformFilter = "all"; // migrates old "auto"
const APP_PLATFORMS = ["windows", "macos", "linux", "web", "freebsd"];
/* Web versions run from GitHub Pages: every Mason app under
   docs/apps/<id>/ of the Mason repo; PenFight stays on its own
   repo's Pages site. */
const webUrlFor = (id) => id === "penfight"
  ? "https://rofiqmpi.github.io/PenFight/"
  : `https://${id==='animason'?'animasonweb':id==='masonstudio'?'masonstudioweb':id}.pages.dev/`;
const ACCENTS = {
  vectormason: "#d66400", photomason: "#0983cc", filmmason: "#6d30a6",
  lightmason: "#d69700", pdfmason: "#be1a17", effectmason: "#b32273",
  animason: "#79b224", designmason: "#30a6a6", uimason: "#3930a6",
  texturemason: "#30a672", materialmason: "#a66230", soundmason: "#30a64a",
  wordmason: "#3065a6", deckmason: "#b6202f", cadmason: "#0d97c9",
  gridmason: "#30a637", masonanything: "#1e74b7", penfight: "#c62828",
};
const DEFAULT_GAMES = [{
  id: "penfight", name: "PenFight",
  descriptionBn: "কলম যুদ্ধ — কলম ছুড়ে প্রতিপক্ষকে টেবিল থেকে ফেলে দিন",
  descriptionEn: "Pen-flicking arcade game — knock rival pens off the desk",
  status: "available", latestVersion: "1.0.105",
  installedVersion: null, previousVersion: null, updateAvailable: false,
  sizeBytes: 6983516, platforms: ["android", "web"],
}];
const WEBSITES = [
  { id: "mason-website", name: "Mason Website", isWebsite: true, url: "https://masonapps.pages.dev/",
    icon: (window.MASON_LOGOS || {}).mason, source: "mason", status: "available", platforms: ["web"],
    descriptionBn: "Mason-এর অফিসিয়াল ওয়েবসাইট — সব অ্যাপ, Studio আর launcher download এক জায়গায়",
    descriptionEn: "The official Mason website — every app, Studio and launcher downloads in one place",
    latestVersion: null, installedVersion: null, previousVersion: null, updateAvailable: false, sizeBytes: null },
  { id: "hostel-website", name: "Shilpacharya Zainul Abedin Hostel", isWebsite: true, url: "https://rofiqmpi.github.io/ShilpacharyaZainulAbedinHostel/",
    icon: "assets/icons/hostel.png", source: "mason", status: "available", platforms: ["web"],
    descriptionBn: "শিল্পাচার্য্য জয়নুল আবেদীন ছাত্রাবাসের ওয়েবসাইট — নোটিশ, ছবি, ভিডিও আর তথ্য",
    descriptionEn: "Website of Shilpacharya Zainul Abedin Hostel — notices, photos, videos and information",
    latestVersion: null, installedVersion: null, previousVersion: null, updateAvailable: false, sizeBytes: null },
  { id: "penfight-web", name: "PenFight Web", isWebsite: true, url: "https://rofiqmpi.github.io/PenFight/",
    icon: (window.MASON_LOGOS || {}).penfight, source: "mason", status: "available", platforms: ["web"],
    descriptionBn: "কলম যুদ্ধ — browser-এই PenFight খেলুন, install ছাড়াই",
    descriptionEn: "Play PenFight right in your browser — no install needed",
    latestVersion: null, installedVersion: null, previousVersion: null, updateAvailable: false, sizeBytes: null },
];
let state = null;
const checkedParam = Number(new URLSearchParams(location.search).get("checked"));
let lastCheckedAt = Date.now() - (checkedParam > 0 ? checkedParam * 60000 : 0);
function checkedText() {
  const s = t();
  const mins = Math.floor((Date.now() - lastCheckedAt) / 60000);
  if (mins < 1) return s.checkedJustNow;
  if (mins < 60) return s.checkedMinutes(mins);
  return s.checkedHours(Math.floor(mins / 60));
}
const gameItems = () => (state.games && state.games.length ? state.games : DEFAULT_GAMES);
// Games show only on platforms they exist on (PenFight: Android/Web only,
// so desktop Windows/macOS/Linux launchers never list it; website lists all).
const platformGames = () => gameItems();
const ownPlatform = () => {
  const param = new URLSearchParams(location.search).get("platform");
  if (VALID_PLATFORMS.includes(param)) return param;
  if (VALID_PLATFORMS.includes(nativePlatform)) return nativePlatform;
  if (state && VALID_PLATFORMS.includes(state.devicePlatform)) return state.devicePlatform;
  return uaPlatform();
};
/* Ask the native shell which OS this launcher really runs on, then
   re-render so "Your device", install target and mobile layout are
   right even when the webview UA lies (Android webviews say Linux). */
if (invoke) {
  invoke("device_platform").then((p) => {
    if (VALID_PLATFORMS.includes(p) && p !== nativePlatform) {
      nativePlatform = p;
      applyMobileClass();
      if (typeof render === "function" && state) render();
    }
  }).catch(() => {});
}
const launcherItems = () => {
  // Inside the launcher, its own platform card is already installed:
  // show Installed / Current Version, or Update when a newer one exists.
  // (The website still shows Download for every platform.)
  const v = (state && state.launcherVersion) || null;
  const update = (state && state.launcherUpdateVersion) || null;
  const dl = update || v || LATEST_LAUNCHER_VERSION;
  const provided = (state && state.launcherDownloads) || {};
  const mk = (id, os, file, url) => ({
    id, name: "Mason", icon: (window.MASON_LOGOS||{}).mason, source: "mason", isLauncher: true,
    descriptionBn: `${os}-এর জন্য Mason Launcher`, descriptionEn: `Mason Launcher for ${os}`,
    status: "available", latestVersion: update || v, installedVersion: null,
    previousVersion: null, updateAvailable: !!update, sizeBytes: null,
    platforms: [id.replace("launcher-", "")],
    downloadUrl: url || `${releaseBase(v)}/${file}`,
  });
  // Launcher shows only this device's own platform; the website lists all.
  const all = {
    windows: mk("launcher-windows", "Windows", `Mason-Setup-${dl}.exe`, provided.windows),
    macos: mk("launcher-macos", "macOS", `Mason-Launcher-${dl}-macos-universal.dmg`, provided.macos),
    linux: mk("launcher-linux", "Linux", `Mason-Launcher-${dl}-linux-x86_64.AppImage`, provided.linux),
    android: mk("launcher-android", "Android", `Mason-Launcher-${dl}-android.apk`, provided.android),
    ios: mk("launcher-ios", "iOS", `Mason-Launcher-${dl}-ios.ipa`, provided.ios),
    web: mk("launcher-web", "Web", "", "https://masonapps.pages.dev/"),
    freebsd: mk("launcher-freebsd", "FreeBSD", `Mason-Launcher-${dl}-freebsd.tar.gz`, provided.freebsd),
  };
  const order=[ownPlatform(),"windows","macos","linux","android","ios","web","freebsd"]; const sorted=order.filter((k,i)=>all[k]&&order.indexOf(k)===i).map(k=>all[k]); return sorted;
};

/* Extensible categories: header keeps Apps/Games/Fonts/Studio;
   any extra category in the manifest appears automatically in the
   More dropdown (header:false or a brand-new id), with its items
   from manifest[categoryId] or manifest.items[].category. */
const DEFAULT_CATEGORIES = [
  { id: "apps", label: "Mason Apps", header: true },
  { id: "games", label: "Games", header: true },
  { id: "fonts", label: "Fonts", header: true },
  { id: "studio", label: "Studio", header: true },
];
const categories = () =>
  (state && Array.isArray(state.categories) && state.categories.length)
    ? state.categories : DEFAULT_CATEGORIES;
const extraCategories = () =>
  categories().filter((c) => c && c.id && c.header !== true &&
    !["home","apps","games","fonts","websites","studio","support","launcher","mobile","desktop","detail"].includes(String(c.id).toLowerCase()) &&
    String(c.label || "").trim().toLowerCase() !== "support");
const isExtraCategory = (id) => extraCategories().some((c) => c.id === id);
function renderMoreMenu() {
  const menu = $("tab-menu"); if (!menu) return;
  menu.innerHTML = "";
  const s = t();
  const items = [
    { id: "games", label: s.tabGames || "GAMES" },
    { id: "fonts", label: s.tabFonts || "FONTS" },
    { id: "websites", label: s.tabWebsites || "WEBSITES" },
    ...extraCategories().map((c) => ({ id: c.id, label: c.label || c.id })),
  ];
  for (const c of items) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tab tab-menu-item"; b.setAttribute("role", "tab");
    b.innerHTML = navIcon(c.id) + '<span class="nav-label"></span>'; b.querySelector(".nav-label").textContent = c.label;
    b.classList.toggle("active", section === c.id);
    b.addEventListener("click", () => {
      section = c.id; menu.hidden = true;
      $("tab-more").setAttribute("aria-expanded", "false");
      render(); window.scrollTo(0, 0);
    });
    menu.append(b);
  }
}

const currentItems = () => {
  if (!state) return [];
  if ($("search").value.trim()) {
    const seen = new Set(); const all = [];
    for (const a of [...state.apps, ...platformGames(), ...WEBSITES, ...launcherItems()]) if (!seen.has(a.id)) { seen.add(a.id); all.push(a); }
    return all;
  }
  if (section === "games") return platformGames();
  if (section === "fonts") return state.fonts || [];
  if (section === "websites") return WEBSITES;
  if (isExtraCategory(section)) return (state.categoryItems && state.categoryItems[section]) || [];
  if (section === "launcher") return launcherItems();
  // Mason Apps shows EVERY app on every system: all 18 Mason apps
  // plus PenFight, whatever device this is. Only download/install
  // is limited to the visitor's own system (see renderCard).
  const _all = [...state.apps];
  for (const g of platformGames()) if (!_all.some((a) => a.id === g.id)) _all.push(g);
  return _all;
};
const busy = new Set();
const progressByApp = new Map();

const $ = (id) => document.getElementById(id);
const t = () => ({...STRINGS.en, ...(STRINGS[lang]||{}), ...((window.MASON_EXTRA_STRINGS||{})[lang]||{})});

function applyTheme() {
  const dark = theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const btn = $("theme-toggle");
  if (btn) {
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", "Theme");
    btn.title = "Theme: " + theme;
  }
}

function toast(message, isError) {
  const el = $("toast");
  el.textContent = message;
  el.className = "toast" + (isError ? " toast-error" : "");
  el.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { el.hidden = true; }, isError ? 9000 : 4500);
}

function confirmDialog(text) {
  return new Promise((resolve) => {
    $("confirm-text").textContent = text;
    $("confirm-ok").textContent = t().yes;
    $("confirm-cancel").textContent = t().no;
    $("confirm-overlay").hidden = false;
    const done = (value) => {
      $("confirm-overlay").hidden = true;
      $("confirm-ok").onclick = null;
      $("confirm-cancel").onclick = null;
      resolve(value);
    };
    $("confirm-ok").onclick = () => done(true);
    $("confirm-cancel").onclick = () => done(false);
  });
}

/* External links (websites, other-platform downloads, Use on Web)
   always open in the device default browser; own-platform install
   stays in-app via install_app/update_app. */
function openExternal(url){ if(invoke) runAction(()=>invoke("open_url",{url})); else window.open(url,"_blank","noopener"); }
const LATEST_LAUNCHER_VERSION = "1.1.9";
const releaseBase = (v) => `https://github.com/rofiqmpi/Mason-Releases/releases/download/launcher-v${v || LATEST_LAUNCHER_VERSION}`;
function desktopDownloads(app) {
  const v = (state && state.launcherVersion) || LATEST_LAUNCHER_VERSION;
  const provided = (state && state.launcherDownloads) || {};
  return [
    ["Windows", provided.windows || `${releaseBase(v)}/Mason-Setup-${v}.exe`],
    ["macOS", provided.macos || `${releaseBase(v)}/Mason-Launcher-${v}-macos.dmg`],
    ["Linux", provided.linux || `${releaseBase(v)}/Mason-Launcher-${v}-linux.AppImage`],
  ];
}
function openDesktopDownloads(app) {
  const s = t();
  $("desktop-download-title").textContent = s.desktopDownloadTitle(app.name);
  $("desktop-download-text").textContent = s.desktopDownloadText;
  $("desktop-download-close").textContent = s.close;
  const list = $("desktop-download-links"); list.innerHTML = "";
  for (const [os, url] of desktopDownloads(app)) {
    const a = document.createElement("a");
    a.className = "btn download-link"; a.href = url; a.textContent = s.downloadFor(os);
    a.addEventListener("click", (e) => {
      e.preventDefault();
      openExternal(url);
    });
    list.append(a);
  }
  $("desktop-download-overlay").hidden = false;
  $("desktop-download-close").focus();
}

/* Download buttons: hover shows a platform dropdown, click still
   downloads directly for the visitor's own OS. */
function launcherDownloadItems() {
  const v = (state && (state.launcherUpdateVersion || state.launcherVersion)) || LATEST_LAUNCHER_VERSION;
  const provided = (state && state.launcherDownloads) || {};
  return [
    ["windows", "Windows", provided.windows || `${releaseBase(v)}/Mason-Setup-${v}.exe`],
    ["macos", "macOS", provided.macos || `${releaseBase(v)}/Mason-Launcher-${v}-macos.dmg`],
    ["linux", "Linux", provided.linux || `${releaseBase(v)}/Mason-Launcher-${v}-linux.AppImage`],
    ["android", "Android", provided.android || `${releaseBase(v)}/Mason-Launcher-${v}-android.apk`],
    ["ios", "iOS", provided.ios || `${releaseBase(v)}/Mason-Launcher-${v}-ios.ipa`],
    ["web", "Web", "https://masonapps.pages.dev/"],
  ].map(([k, label, url]) => [k, label, url, k === "web" || k === ownPlatform()]);
}
/* Real platforms per product: 17 apps Windows/macOS/Linux/FreeBSD/Web
   (no Android/iOS), PenFight Android/Web, Studio Web/Windows/macOS/
   Linux/Android. */
function platformsFor(appId) {
  if (appId === "penfight") return [["android","Android"],["web","Web"]];
  if (appId === "masonstudio") return [["web","Web"],["windows","Windows"],["macos","macOS"],["linux","Linux"],["android","Android"]];
  return [["windows","Windows"],["macos","macOS"],["linux","Linux"],["freebsd","FreeBSD"],["web","Web"]];
}
function appDownloadItems(ownUrl, appId, sizeBytes) {
  const rel = "https://github.com/rofiqmpi/Mason-Releases/releases";
  // Every platform is downloadable: own system installs in-app,
  // other platforms open the download URL in the default browser.
  return platformsFor(appId)
    .map(([k, label]) => [k, label,
      k === "web" && appId ? webUrlFor(appId) : k === ownPlatform() && ownUrl ? ownUrl : rel,
      true, k === ownPlatform() ? sizeBytes : (appId === "masonstudio" ? ({windows:145641639,macos:148180511,linux:676003302,web:31555799})[k] : null)]);
}
function attachDownloadMenu(btn, items, onOwn) {
  if (!btn) return btn;
  let wrap = btn.parentElement && btn.parentElement.classList.contains("dl-wrap")
    ? btn.parentElement : null;
  if (!wrap) {
    wrap = document.createElement("span");
    wrap.className = "dl-wrap";
    if (btn.parentElement) btn.parentElement.insertBefore(wrap, btn);
    wrap.append(btn);
  }
  let menu = wrap.querySelector(".dl-menu");
  if (!menu) {
    menu = document.createElement("span");
    menu.className = "dl-menu";
    menu.setAttribute("role", "menu");
    wrap.append(menu);
  }
  menu.innerHTML = "";
  for (const [key, label, url, enabled = true, sizeBytes] of items) {
    const a = document.createElement("a");
    a.className = "dl-menu-item" + (key === ownPlatform() ? " is-own" : "") + (enabled ? "" : " is-disabled");
    if (enabled) { a.href = url; a.rel = "noopener"; }
    else { a.setAttribute("aria-disabled", "true"); a.tabIndex = -1; }
    a.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg><span class="dl-row-label"></span>' + (sizeBytes ? '<span class="dl-row-size"></span>' : "") + "<small></small>";
    a.querySelector(".dl-row-label").textContent = label;
    if (sizeBytes) a.querySelector(".dl-row-size").textContent = formatMB(sizeBytes) + " MB";
    a.querySelector("small").textContent = key === ownPlatform() ? "Your device" : key === "web" ? "Use on Web" : "Opens browser";
    a.addEventListener("click", (e) => {
      if (!enabled) { e.preventDefault(); e.stopPropagation(); return; }
      e.preventDefault();
      if (key === ownPlatform() && onOwn) onOwn(); else openExternal(url);
    });
    menu.append(a);
  }
  btn.setAttribute("aria-haspopup", "true");
  btn.setAttribute("aria-expanded", menu.classList.contains("open") ? "true" : "false");
  menu._dlAnchor = btn;
  if (!wrap.dataset.dlBound) {
    wrap.dataset.dlBound = "1";
    let timer = null;
    const open = () => { wrap._openMenu = open;
      if (timer) { clearTimeout(timer); timer = null; }
      document.querySelectorAll(".dl-menu.open").forEach((m) => { if (m !== menu) m.classList.remove("open"); });
      menu.classList.add("open");
      placeDropdown(menu, menu._dlAnchor || btn);
      btn.setAttribute("aria-expanded", "true");
    };
    const closeSoon = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { menu.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }, 250);
    };
    // Touch taps synthesize mouseenter/focus before click; those must
    // not pre-open the menu or the click would download/toggle closed.
    let lastTouchAt = 0, touchOpenedAt = 0;
    wrap.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" || e.pointerType === "pen") lastTouchAt = Date.now();
    }, true);
    wrap.addEventListener("touchstart", () => { lastTouchAt = Date.now(); }, { passive: true, capture: true });
    const isTouchy = () => matchMedia("(hover: none)").matches || Date.now() - lastTouchAt < 800;
    wrap.addEventListener("mouseenter", () => { if (!isTouchy()) open(); });
    wrap.addEventListener("mouseleave", () => { if (!isTouchy()) closeSoon(); });
    wrap.addEventListener("focusin", () => { if (!isTouchy()) open(); });
    wrap.addEventListener("focusout", () => { if (!isTouchy()) closeSoon(); });
    menu.addEventListener("click", () => menu.classList.remove("open"));
    // Touch: first tap opens the platform menu only; second tap on the
    // button downloads (button's own handler) and closes the menu.
    btn.addEventListener("click", (e) => {
      if (!isTouchy()) return;
      if (!menu.classList.contains("open") || Date.now() - touchOpenedAt < 350) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        open(); touchOpenedAt = Date.now();
      } else {
        menu.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    }, true);
  }
  return wrap;
}

function closeDesktopDownloads() { $("desktop-download-overlay").hidden = true; }

function formatMB(bytes) {
  if (!bytes) return "—";
  return (bytes / (1024 * 1024)).toFixed(bytes >= 100 * 1024 * 1024 ? 0 : 1);
}

function appMatches(app) {
  const q = $("search").value.trim().toLowerCase();
  if (q && !(app.id.includes(q) || app.name.toLowerCase().includes(q) ||
             app.descriptionBn.includes(q) ||
             app.descriptionEn.toLowerCase().includes(q))) return false;
  if (filter !== "all" && (app.source || "mason") !== filter) return false;
  // No platform filtering: every app is listed on every system.
  if (statusFilter === "installed") return !!app.installedVersion;
  if (statusFilter === "updates") return app.updateAvailable;
  if (statusFilter === "notInstalled") return !app.installedVersion;
  return true;
}

function button(label, className, onClick, disabled) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn " + (className || "");
  b.textContent = label;
  b.disabled = !!disabled;
  if (onClick) b.addEventListener("click", onClick);
  return b;
}

async function runAction(fn) {
  try { await fn(); } catch (e) { toast(String(e), true); }
}

function nameHtml(name) {
  const esc = name.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  if (esc.startsWith("Mason")) return `<span class="accent">Mason</span>${esc.slice(5)}`;
  if (esc === "PenFight") return 'Pen<span class="accent">Fight</span>';
  return esc.replace(/Mason$/, '<span class="accent">Mason</span>');
}


const DL_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';
/* Uniform card main button: EVERY app card shows the same Download
   button (icon + size inside, same width/style) on every device.
   Hover/tap opens the platform dropdown: own system installs in-app
   (launcher) or downloads (website); other systems and Web open in
   the default browser. No full-width Use on Web variant. */
function uniformDownload(app, ownBuild, ownUrl) {
  const s = t();
  const actOwn = () => {
    if (invoke && !app.isLauncher && !app.isWebsite && ownBuild)
      runAction(() => startInstall(app, app.installedVersion ? "update_app" : "install_app"));
    else if (ownUrl) openExternal(ownUrl);
  };
  const btn = button("", "btn-primary dl-main", (e) => {
    if (ownBuild) actOwn();
    else { const w = e.currentTarget.closest(".dl-wrap"); if (w && w._openMenu) w._openMenu(); }
  });
  btn.innerHTML = DL_ICON + "<span></span>";
  btn.querySelector("span").textContent = "GET";
  const items = app.isLauncher ? launcherDownloadItems() : appDownloadItems(ownUrl, app.id, app.sizeBytes);
  return attachDownloadMenu(btn, items, ownBuild ? actOwn : null);
}

function renderCard(app) {
  const s = t();
  const card = document.createElement("article");
  card.className = "card";
  card.id = `card-${app.id}`;
  card.style.setProperty("--app-accent", ACCENTS[app.id] || "#2f5fe8");
  const isBusy = busy.has(app.id);
  const previewOnly = !invoke && !new URLSearchParams(location.search).has("demo");
  // Every app is listed everywhere, but download/install is only
  // for the visitor's own system. Apps with no build for this
  // device are browse-only here (Use on Web where available).
  const _plats = app.isWebsite ? ["web"]
    : app.isLauncher ? [app.id.replace("launcher-", "")]
    : platformsFor(app.id).map(([k]) => k);
  const ownBuild = _plats.includes(ownPlatform());
  const desktopOnly = !ownBuild;

  const main = document.createElement("div");
  main.className = "card-main";
  const img = document.createElement("img");
  img.className = "app-icon";
  img.alt = "";
  img.loading = "lazy"; img.decoding = "async";
  img.src = (window.MASON_LOGOS || {})[app.id] || app.icon ||
    `https://cdn.jsdelivr.net/gh/rofiqmpi/Mason@main/launcher/ui/assets/icons/${app.id}.png`;
  img.onerror = () => {
    const fb = `https://raw.githubusercontent.com/rofiqmpi/Mason/main/launcher/ui/assets/icons/${app.id}.png`;
    if (img.src !== fb && !img.src.startsWith("data:")) img.src = fb; else img.remove();
  };
  const tile = document.createElement("span");
  tile.className = "app-tile";
  tile.textContent = app.name.replace(/^Mason/, "M").charAt(0);
  const text = document.createElement("div");
  text.className = "card-text";
  const h2 = document.createElement("h2");
  h2.innerHTML = nameHtml(app.name);
  const desc = document.createElement("p");
  desc.className = "desc";
  desc.textContent = lang === "bn" ? app.descriptionBn : app.descriptionEn;
  text.append(h2, desc);
  img.style.cursor = "pointer"; h2.style.cursor = "pointer";
  const openSite = () => { openExternal(url); };
  img.addEventListener("click", () => app.isWebsite ? openSite() : openDetail(app));
  h2.addEventListener("click", () => app.isWebsite ? openSite() : openDetail(app));
  main.append(img, tile, text);
  card.append(main);

  // "..." menu: secondary actions
  const menuBtn = document.createElement("button");
  menuBtn.type = "button";
  menuBtn.className = "menu-btn";
  menuBtn.textContent = "···";
  menuBtn.setAttribute("aria-label", app.name + " options");
  const menu = document.createElement("div");
  menu.className = "menu";
  menu.hidden = true;
  const menuItem = (label, onClick, disabled) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = label; b.disabled = !!disabled;
    if (onClick) b.addEventListener("click", () => { menu.hidden = true; onClick(); });
    menu.append(b);
  };
  if (app.isWebsite) menuItem(s.visit || "Visit Website", openSite);
  else menuItem(lang === "bn" ? "বিস্তারিত" : "Details", () => openDetail(app));
  if (!app.isWebsite) menuItem(s.download, () => {
    const url = app.downloadUrl || (app.id === "penfight"
      ? "https://rofiqmpi.github.io/PenFight/PenFight-latest-release.apk"
      : "https://github.com/rofiqmpi/Mason-Releases/releases");
    openExternal(url);
  });
  if (!app.isWebsite && _plats.includes("web")) menuItem(lang === "bn" ? "ওয়েবে ব্যবহার করুন" : "Use on Web", () => {
    const url = webUrlFor(app.id);
    openExternal(url);
  });
  if (!app.isLauncher && app.installedVersion) menuItem(s.open, () =>
      runAction(() => invoke("open_app", { appId: app.id })), isBusy || previewOnly);
  if (!desktopOnly && !app.isLauncher && app.installedVersion && app.previousVersion) {
    menuItem(s.rollback(app.previousVersion), () =>
      runAction(async () => {
        if (!(await confirmDialog(s.confirmRollback(app.name, app.previousVersion)))) return;
        const record = await invoke("rollback_app", { appId: app.id });
        toast(s.rolledBack(app.name, record.version));
        await loadState(false);
      }), isBusy || previewOnly);
  }
  if (!desktopOnly && !app.isLauncher && app.installedVersion) {
    menuItem(s.uninstall, () =>
      runAction(async () => {
        if (!(await confirmDialog(s.confirmUninstall(app.name)))) return;
        await invoke("uninstall_app", { appId: app.id });
        toast(s.uninstalled(app.name));
        await loadState(false);
      }), isBusy || previewOnly);
  }
  if (!menu.children.length) menuItem(s.upToDate, null, true);
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    document.querySelectorAll(".menu").forEach((m) => { if (m !== menu) m.hidden = true; });
    toggleDropdown(menu, menuBtn);
  });
  hoverDropdown(menuBtn, () => openDropdown(menu, menuBtn), () => menu);
  card.append(menuBtn, menu);

  const progressWrap = document.createElement("div");
  progressWrap.className = "progress-wrap";
  const progressLabel = document.createElement("span");
  const track = document.createElement("div");
  track.className = "progress-track";
  const bar = document.createElement("div");
  bar.className = "progress-bar";
  track.append(bar);
  progressWrap.append(progressLabel, track);
  const progress = progressByApp.get(app.id);
  if (isBusy && progress) {
    progressWrap.classList.add("active");
    const pct = progress.percent == null ? "" : ` ${progress.percent}%`;
    progressLabel.textContent =
      `${s.phases[progress.phase] || progress.phase}${pct} · ${formatMB(progress.downloadedBytes)} / ${formatMB(progress.totalBytes)} MB`;
    bar.style.width = `${progress.percent || 0}%`;
  }
  card.append(progressWrap);

  const actions = document.createElement("div");
  actions.className = "card-actions";
  // Footer row: version/size meta left, narrower GET right.
  const meta = document.createElement("div");
  meta.className = "card-meta";
  const verText = app.installedVersion && !app.updateAvailable
    ? "v" + app.installedVersion
    : app.latestVersion ? "v" + app.latestVersion
    : app.isWebsite ? "Web" : "";
  meta.innerHTML = '<span class="meta-ver"></span><span class="meta-size"></span><span class="meta-sub"></span>';
  meta.querySelector(".meta-ver").innerHTML = verText +
    (app.updateAvailable ? ` <span class="badge-update">(${s.update})</span>` : "");
  meta.querySelector(".meta-size").textContent =
    (!app.isWebsite && app.sizeBytes) ? formatMB(app.sizeBytes) + " MB" : "";
  meta.querySelector(".meta-sub").textContent = s.byMason.replace(/<[^>]+>/g, "");
  meta.title = app.installedVersion && !app.updateAvailable
    ? `${s.currentVersion} ${app.installedVersion}`
    : app.latestVersion ? `${s.availableVersion} ${app.latestVersion}` : "";
  actions.append(meta);
  if (app.isWebsite) {
    const vb = button(s.visit || "Visit Website", "btn-primary", openSite);
    vb.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/></svg><span></span>';
    vb.querySelector("span").textContent = s.visit || "Visit Website";
    actions.append(vb);
  } else {
    const ownUrl = app.downloadUrl || (app.id === "penfight"
      ? "https://rofiqmpi.github.io/PenFight/PenFight-latest-release.apk"
      : "https://github.com/rofiqmpi/Mason-Releases/releases");
    actions.append(uniformDownload(app, ownBuild, ownUrl));
  }
  if (isBusy) {
    actions.append(button(s.cancel, "", () =>
      runAction(() => invoke("cancel_install", { appId: app.id })), previewOnly));
  }
  card.append(actions);
  return card;
}

async function startInstall(app, command) {
  busy.add(app.id);
  progressByApp.set(app.id, { phase: "downloading", downloadedBytes: 0, totalBytes: app.sizeBytes || 0, percent: 0 });
  render();
  try {
    await invoke(command, { appId: app.id });
    // Completion arrives via the install-finished event.
  } catch (e) {
    busy.delete(app.id);
    progressByApp.delete(app.id);
    render();
    throw e;
  }
}

const categoryFilters = (s) => section === "games" ? s.gameFilters
  : section === "fonts" ? s.fontFilters
  : section === "websites" ? (s.websiteFilters || s.sourceFilters)
  : section === "launcher" ? s.launcherFilters : s.sourceFilters;

/* support-v57: own Support screen (FAQ, install/update help, requirements, contact) */
const SUPPORT_STRINGS = {
  en: {
    kicker: "Support", titleA: "How can we", titleB: "help?", lead: "Download, install and update help for the Mason Launcher and every Mason app — plus answers to the questions people ask most.",
    cards: [
      ["download", "Download help", "Get the launcher for Windows, macOS, Linux, Android or iOS.", "download"],
      ["refresh", "Install & update", "Apps install and update from inside the launcher, in one place.", "faq-install"],
      ["monitor", "System requirements", "Check what your device needs before you install.", "requirements"],
      ["message", "Contact & report a bug", "Open a GitHub issue and we will look into it.", "issues"],
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      ["Is Mason free?", "Yes. The launcher and the Mason apps are free to use, with no subscription required."],
      ["How do I install an app?", "Download the Mason Launcher for your device, open it, choose an app and press Install. The launcher downloads, verifies and installs it for you."],
      ["How do updates work?", "The launcher checks for new versions when it opens and when you return to it. If an update is available you will see a notice — tap it to download the new version. Your installed apps and files stay untouched."],
      ["The update notice did not appear. What should I do?", "Fully close the Mason app (remove it from recents) and open it again, or press the refresh button. Very old versions without the update checker need one manual install of the newest launcher."],
      ["macOS says the app cannot be opened. Why?", "The macOS build is not signed with a paid Apple certificate, so Gatekeeper warns the first time. Right-click the app, choose Open, and confirm — you only need to do this once."],
      ["Android blocks the install. What now?", "Allow installs from your browser or file manager when Android asks, then open the downloaded APK again. This is normal for apps installed outside the Play Store."],
      ["Can I install desktop apps on my phone?", "Desktop apps need a computer. On your phone you can browse the catalogue and install mobile apps and games; use the Desktop tab to get the launcher for your computer."],
      ["If I uninstall an app, do I lose my work?", "No. Uninstalling removes the app only — your saved files and settings are kept, and you can roll back to the previous version from the card menu."],
      ["I found a bug. Where do I report it?", "Open an issue on GitHub with your device, the app name and what happened. Screenshots help us fix it faster."],
    ],
    reqTitle: "System requirements",
    req: [
      ["Windows", "Windows 10 or 11, 64-bit"],
      ["macOS", "macOS 11 or newer, Intel or Apple Silicon"],
      ["Linux", "64-bit, AppImage / .deb / .rpm"],
      ["Android", "Android 8 or newer"],
      ["iOS", "iOS 15 or newer (sideload build)"],
      ["Memory", "4 GB RAM recommended; storage depends on the apps you install"],
    ],
    contactTitle: "Still stuck?",
    contactText: "Tell us what happened on GitHub Issues — include your device, the app and a screenshot if you can. For downloads, every launcher version is on the releases page.",
    issuesBtn: "Open GitHub Issues", releasesBtn: "All downloads",
  },
  bn: {
    kicker: "সাপোর্ট", titleA: "কীভাবে", titleB: "সাহায্য করতে পারি?", lead: "Mason Launcher আর সব Mason অ্যাপের download, install ও update-এর সাহায্য — আর সবচেয়ে বেশি জিজ্ঞেস করা প্রশ্নের উত্তর।",
    cards: [
      ["download", "Download সাহায্য", "Windows, macOS, Linux, Android বা iOS-এর জন্য launcher নিন।", "download"],
      ["refresh", "Install ও update", "অ্যাপ install ও update হয় launcher-এর ভেতর থেকেই, এক জায়গায়।", "faq-install"],
      ["monitor", "System requirement", "Install-এর আগে আপনার device-এ কী লাগবে দেখে নিন।", "requirements"],
      ["message", "যোগাযোগ ও bug জানানো", "GitHub-এ issue খুলুন, আমরা দেখে নেব।", "issues"],
    ],
    faqTitle: "সাধারণ প্রশ্ন",
    faq: [
      ["Mason কি ফ্রি?", "হ্যাঁ। Launcher আর Mason অ্যাপগুলো ফ্রি, কোনো subscription লাগে না।"],
      ["অ্যাপ install করব কীভাবে?", "আপনার device-এর জন্য Mason Launcher download করুন, খুলুন, অ্যাপ বেছে Install চাপুন। Launcher নিজেই download, যাচাই আর install করে দেবে।"],
      ["Update কীভাবে হয়?", "Launcher খুললে আর ফিরে এলে নতুন version check করে। Update থাকলে notice দেখাবে — চাপলেই নতুন version download হবে। Install করা অ্যাপ আর ফাইল অক্ষত থাকবে।"],
      ["Update-এর notice আসেনি, কী করব?", "Mason অ্যাপটা পুরোপুরি বন্ধ করে (recents থেকে সরিয়ে) আবার খুলুন, অথবা refresh বাটন চাপুন। অনেক পুরনো version-এ update checker না থাকলে একবার হাতে নতুন launcher install করতে হবে।"],
      ["macOS-এ অ্যাপ খুলছে না কেন?", "macOS build-এ paid Apple certificate-এর sign নেই, তাই প্রথমবার Gatekeeper সতর্ক করে। অ্যাপে right-click করে Open বেছে নিশ্চিত করুন — একবারই করতে হবে।"],
      ["Android install আটকে দিচ্ছে, এখন?", "Android জিজ্ঞেস করলে browser বা file manager থেকে install-এর অনুমতি দিন, তারপর download করা APK আবার খুলুন। Play Store-এর বাইরের অ্যাপে এটা স্বাভাবিক।"],
      ["ফোনে desktop অ্যাপ install করা যাবে?", "Desktop অ্যাপের জন্য কম্পিউটার লাগবে। ফোনে catalogue দেখা আর mobile অ্যাপ ও গেম install করা যাবে; Desktop tab থেকে কম্পিউটারের launcher নিন।"],
      ["Uninstall করলে কাজ হারাব?", "না। Uninstall শুধু অ্যাপটা সরায় — save করা ফাইল ও settings থেকে যায়, আর card menu থেকে আগের version-এ ফিরতেও পারবেন।"],
      ["Bug পেয়েছি, কোথায় জানাব?", "GitHub-এ issue খুলে device, অ্যাপের নাম আর কী হয়েছে লিখুন। Screenshot দিলে তাড়াতাড়ি ঠিক করা যায়।"],
    ],
    reqTitle: "System requirement",
    req: [
      ["Windows", "Windows 10 বা 11, 64-bit"],
      ["macOS", "macOS 11 বা নতুন, Intel বা Apple Silicon"],
      ["Linux", "64-bit, AppImage / .deb / .rpm"],
      ["Android", "Android 8 বা নতুন"],
      ["iOS", "iOS 15 বা নতুন (sideload build)"],
      ["Memory", "4 GB RAM ভালো; storage নির্ভর করে কোন অ্যাপ install করবেন তার উপর"],
    ],
    contactTitle: "তবু আটকে আছেন?",
    contactText: "GitHub Issues-এ কী হয়েছে জানান — device, অ্যাপের নাম আর পারলে screenshot দিন। Download-এর জন্য সব launcher version releases page-এ আছে।",
    issuesBtn: "GitHub Issues খুলুন", releasesBtn: "সব download",
  },
};
const SUPPORT_ICONS = {
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  buoy: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/>',
};
const supportIcon = (name) => '<span class="row-icon"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SUPPORT_ICONS[name] + '</svg></span>';
/* Site footer only on Home, Support and Studio screens. */
function syncSiteFooter() {
  const f = $("site-footer"); if (!f) return;
  const show = ["launcher", "support", "studio", "detail"].includes(section) && !$("search").value.trim();
  f.hidden = !show;
  if (show) { const fm = $("foot-m"); if (fm && window.MASON_LOGOS) fm.src = window.MASON_LOGOS["mason-m"] || fm.src; }
}
function renderSupport() {
  const page = $("support-page"); if (!page) return;
  const L = SUPPORT_STRINGS[lang] ? lang : "en";
  if (page.dataset.lang === L && page.children.length) return;
  page.dataset.lang = L;
  const s = SUPPORT_STRINGS[L];
  page.innerHTML = "";
  const kicker = document.createElement("p"); kicker.className = "support-kicker"; kicker.textContent = s.kicker;
  const h = document.createElement("h2"); h.textContent = s.titleA + " ";
  const acc = document.createElement("span"); acc.className = "support-accent"; acc.textContent = s.titleB; h.append(acc);
  const lead = document.createElement("p"); lead.className = "support-lead"; lead.textContent = s.lead;
  const grid = document.createElement("div"); grid.className = "support-grid";
  for (const [icon, title, text, action] of s.cards) {
    const card = document.createElement(action === "issues" ? "a" : "button");
    card.className = "support-card"; card.type = "button";
    if (action === "issues") { card.href = "https://github.com/rofiqmpi/Mason/issues"; card.rel = "noopener"; }
    card.innerHTML = supportIcon(icon) + "<b></b><p></p>";
    card.querySelector("b").textContent = title;
    card.querySelector("p").textContent = text;
    if (action === "download") card.addEventListener("click", () => { section = "launcher"; render(); window.scrollTo(0, 0); });
    if (action === "faq-install") card.addEventListener("click", () => { const d = page.querySelectorAll(".support-faq details")[1]; if (d) { d.open = true; d.scrollIntoView({ behavior: "smooth", block: "center" }); } });
    if (action === "requirements") card.addEventListener("click", () => { const r = page.querySelector(".support-req-wrap"); if (r) r.scrollIntoView({ behavior: "smooth", block: "center" }); });
    grid.append(card);
  }
  const cols = document.createElement("div"); cols.className = "support-cols";
  const left = document.createElement("div");
  const fh = document.createElement("h3"); fh.textContent = s.faqTitle; left.append(fh);
  const faq = document.createElement("div"); faq.className = "support-faq";
  for (const [q, a] of s.faq) {
    const d = document.createElement("details");
    const sum = document.createElement("summary");
    sum.innerHTML = "<span></span><span class=\"row-chev\"><svg viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">" + SUPPORT_ICONS.chev + "</svg></span>";
    sum.querySelector("span").textContent = q;
    const ans = document.createElement("div"); ans.className = "support-answer"; ans.textContent = a;
    d.append(sum, ans); faq.append(d);
  }
  left.append(faq);
  const right = document.createElement("div");
  const reqWrap = document.createElement("div"); reqWrap.className = "support-req-wrap";
  const rh = document.createElement("h3"); rh.textContent = s.reqTitle; reqWrap.append(rh);
  const req = document.createElement("div"); req.className = "support-req";
  for (const [name, text] of s.req) {
    const row = document.createElement("div"); row.className = "support-req-row";
    row.innerHTML = "<b></b><span></span>";
    row.querySelector("b").textContent = name;
    row.querySelector("span").textContent = text;
    req.append(row);
  }
  reqWrap.append(req); right.append(reqWrap);
  const contact = document.createElement("div"); contact.className = "support-contact";
  const ch = document.createElement("h3"); ch.textContent = s.contactTitle;
  const cp = document.createElement("p"); cp.textContent = s.contactText;
  const actions = document.createElement("div"); actions.className = "support-actions";
  const issues = document.createElement("a"); issues.className = "lineup-btn lineup-btn-primary"; issues.href = "https://github.com/rofiqmpi/Mason/issues"; issues.rel = "noopener"; issues.textContent = s.issuesBtn;
  const releases = document.createElement("a"); releases.className = "lineup-btn"; releases.href = "https://github.com/rofiqmpi/Mason-Releases/releases"; releases.rel = "noopener"; releases.textContent = s.releasesBtn;
  actions.append(issues, releases); contact.append(ch, cp, actions); right.append(contact);
  cols.append(left, right);
  page.append(kicker, h, lead, grid, cols);
}


/* MORE sheet/menu open: MORE alone is active; closing returns the
   highlight to the current screen. Desktop tab More same rule. */
function syncMoreActive() {
  const sheet = $("bottom-more-menu");
  const open = !!(sheet && !sheet.hidden);
  const inMore = ["studio","support","games","fonts","websites"].includes(section) || isExtraCategory(section);
  $("bottom-more").classList.toggle("active", open || inMore);
  $("bottom-home").classList.toggle("active", !open && section === "launcher");
  $("bottom-apps").classList.toggle("active", !open && ["apps","mobile","desktop","detail"].includes(section));
  const tm = $("tab-more"), menu = $("tab-menu");
  if (tm) tm.classList.toggle("active", !!((menu && !menu.hidden) || inMore));
}
document.addEventListener("click", () => setTimeout(syncMoreActive, 0));

function render() {
  syncSiteFooter();
  { const _q = $("search").value.trim();
    const _home = section === "launcher" && !_q;
    const _landing = $("landing"); if (_landing) _landing.hidden = !_home;
    if (!_home && section !== "support") {
      const _hero = $("orbital-hero");
      if (_hero && !["studio", "detail"].includes(section)) _hero.hidden = true;
    }
  }
  const s = t();
  document.documentElement.lang = lang;
  $("lang-toggle").innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20 15.3 15.3 0 0 1 0-20"/></svg><span aria-hidden="true">▾</span>'; document.documentElement.dir = "ltr"; document.documentElement.lang = lang;
const st=$("settings-theme-label"), sl=$("settings-lang-label"), sc=$("settings-close"); if(st)st.textContent=s.theme||"Theme"; if(sl)sl.textContent=s.language||"Language"; if(sc)sc.textContent=s.close; const spt=$("settings-title"),npt=$("notifications-title"); if(spt)spt.textContent=s.settings||"Settings"; if(npt)npt.textContent=s.notifications||"Notifications";
  $("search").placeholder = section === "games" ? s.searchGames
    : section === "fonts" ? s.searchFonts
    : section === "websites" ? (s.searchWebsites || s.search)
    : section === "launcher" ? s.searchLauncher
    : section === "mobile" ? s.searchMobile
    : section === "desktop" ? s.searchDesktop : s.search;
  for (const [id, key, label] of [["tab-apps","apps",s.tabApps],["tab-games","games",s.tabGames],["tab-fonts","fonts",s.tabFonts],["tab-launcher","launcher","HOME"],["tab-support","support",s.tabSupport||"SUPPORT"],["tab-studio","studio",s.tabStudio||"STUDIO"]]) {
    const el = $(id); if (!el) continue; el.innerHTML = navIcon(key) + '<span class="nav-label"></span>'; el.querySelector(".nav-label").textContent = label;
    const active = section === key || (key === "apps" && (section === "mobile" || section === "desktop"));
    el.classList.toggle("active", active);
    el.setAttribute("aria-selected", String(active));
  }
  /* Mobile bottom bar: exactly HOME / MASON APPS / MORE. */
  $("bottom-home").classList.toggle("active", section === "launcher");
  $("bottom-apps").classList.toggle("active", ["apps","mobile","desktop","detail"].includes(section));
  { const _sheet = $("bottom-more-menu"); const _open = !!(_sheet && !_sheet.hidden);
    $("bottom-more").classList.toggle("active", _open || ["studio","support","games","fonts","websites"].includes(section) || isExtraCategory(section));
    if (_open) { $("bottom-home").classList.remove("active"); $("bottom-apps").classList.remove("active"); } }

  const filtersEl = $("filters");
  filtersEl.innerHTML = "";
  for (const key of ["all", "mason", "community"]) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "filter-btn" + (filter === key ? " active" : "");
    b.textContent = categoryFilters(s)[key];
    b.addEventListener("click", () => { filter = key; render(); });
    filtersEl.append(b);
  }
  const moreBtn = $("tab-more");
  renderMoreMenu();
  if (moreBtn) { const _inMore = ["games","fonts","websites"].includes(section) || isExtraCategory(section); moreBtn.innerHTML = navIcon("more") + '<span class="nav-label"></span>'; moreBtn.querySelector(".nav-label").textContent = s.more; moreBtn.classList.toggle("active", _inMore); }
  const platformBtn = $("platform-btn");
  const _pw = document.querySelector(".platform-wrap"); if (_pw) _pw.hidden = true;
  const _lk = document.querySelector(".lock-box"); if (_lk) _lk.hidden = true;
  if (platformBtn) {
    const _platLabel = (PLATFORMS.find(([k]) => k === platformFilter) || PLATFORMS[0])[1];
    platformBtn.innerHTML = '<svg class="plat-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="12"/><path d="M8 20h8M12 16v4"/></svg><span class="plat-label"></span><span class="plat-chev" aria-hidden="true">\u25be</span>';
    platformBtn.querySelector(".plat-label").textContent = _platLabel;
    platformBtn.setAttribute("aria-label", "Platform: " + _platLabel);
    platformBtn.title = _platLabel;
  }

  /* Launcher screen: orbital hero with one centred Download Launcher
     for the visitor's OS, instead of many launcher cards. */
  const heroEl = $("orbital-hero");
  const showHero = (section === "launcher" || section === "studio" || section === "detail") && !$("search").value.trim();
  if (heroEl) {
    heroEl.hidden = !showHero;
    document.querySelector(".toolbar").hidden = showHero;
    $("cards").hidden = showHero;
    $("status-line").hidden = showHero;
    if (showHero) $("empty-line").hidden = true;
    if (showHero) {
      const studioMode = section === "studio"; if (section === "detail" && !detailApp && state && state.apps) detailApp = state.apps.find(x => x.id === new URLSearchParams(location.search).get("app")) || state.apps[0]; const detailMode = section === "detail" && detailApp; const compactMode = studioMode || detailMode; $("orbital-hero").classList.toggle("studio-compact", compactMode); if (window.MASON_ORBITAL_MODE) window.MASON_ORBITAL_MODE(studioMode ? "studio" : "home");
      const _sl = $("studio-logo-hero"), _om = $("orbital-m"), _tt = $("hero-title-text");
      if (_sl) { _sl.hidden = !compactMode; if (compactMode && window.MASON_LOGOS) _sl.src = (detailMode ? (window.MASON_LOGOS[detailApp.id] || detailApp.icon || "") : window.MASON_LOGOS.masonstudio) || _sl.src; }
      if (_om) _om.style.display = compactMode ? "none" : "";
      if (_tt) { _tt.textContent = detailMode ? detailApp.name : studioMode ? "Mason Studio" : "ASON"; _tt.parentElement.classList.toggle("studio-title", compactMode); }
      { const _tag = $("hero-tagline");
        const _txt = detailMode ? (lang==="bn" ? detailApp.descriptionBn : detailApp.descriptionEn) : studioMode ? "The AI studio for images and video." : (s.heroTagline || "Capable Mason tools, one launcher.");
        /* Accent only a few headline words in italic serif; other
           languages / detail descriptions stay plain. */
        const _accent = detailMode ? [] : studioMode ? ["images", "video"] : ["tools", "launcher"];
        _tag.textContent = "";
        _txt.split(/(\s+)/).forEach(part => {
          const bare = part.replace(/[^A-Za-z]/g, "").toLowerCase();
          if (_accent.includes(bare)) {
            const sp = document.createElement("span");
            sp.className = "headline-accent"; sp.textContent = part;
            _tag.append(sp);
          } else _tag.append(document.createTextNode(part));
        }); }
      $("hero-sub").textContent = detailMode ? ("By Mason" + (detailApp.latestVersion ? " · v" + detailApp.latestVersion : "")) : studioMode ? "Stage in 2D and 3D, then generate with the latest image and video models — bring your own API key." : (s.heroSub || "");
      $("hero-explore").textContent = compactMode ? "Use on Web" : (s.exploreApps || "Explore Mason Apps");
      const v = (state && (state.launcherUpdateVersion || state.launcherVersion)) || LATEST_LAUNCHER_VERSION;
      const provided = (state && state.launcherDownloads) || {};
      const files = {
        windows: ["Windows", provided.windows || `${releaseBase(v)}/Mason-Setup-${v}.exe`],
        macos: ["macOS", provided.macos || `${releaseBase(v)}/Mason-Launcher-${v}-macos.dmg`],
        linux: ["Linux", provided.linux || `${releaseBase(v)}/Mason-Launcher-${v}-linux.AppImage`],
        android: ["Android", provided.android || `${releaseBase(v)}/Mason-Launcher-${v}-android.apk`],
        ios: ["iOS", provided.ios || `${releaseBase(v)}/Mason-Launcher-${v}-ios.ipa`],
      };
      const own = files[ownPlatform()] || files.windows;
      const dl = $("hero-download");
      dl.href = own[1];
      /* Download icon on the left + real app size, same as the card
         size-label. Studio sizes are the actual build files
         (Windows 145641639, macOS 148180511, Linux 676003302,
         Web 31555799 bytes); detail apps use their manifest size. */
      const _dlIcon = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>';
      const _studioSizes = { windows: 145641639, macos: 148180511, linux: 676003302, web: 31555799 };
      /* Studio screen button: download icon only, no size.
         Card keeps icon+size; detail button keeps its size. */
      const _dlSize = studioMode ? null
        : detailMode ? detailApp.sizeBytes : null;
      const _dlLabel = (label) => { dl.innerHTML = _dlIcon + "<span></span>" + (_dlSize ? '<span class="dl-size"></span>' : "");
        dl.querySelector("span").textContent = label;
        if (_dlSize) dl.querySelector(".dl-size").textContent = formatMB(_dlSize) + " MB"; };
      _dlLabel("GET");
      if (studioMode) { dl.href = "https://github.com/rofiqmpi/Mason-Releases/releases"; _dlLabel("GET"); }
      if (detailMode) { dl.href = detailApp.downloadUrl || "https://github.com/rofiqmpi/Mason-Releases/releases"; _dlLabel("GET"); }
      /* Main button is always Download (same as cards); the platform
         dropdown decides: own system installs in-app/downloads,
         other systems and Web open in the default browser. The
         secondary button stays Use on Web on detail/Studio. */
      { const _id = studioMode ? "masonstudio" : (detailApp ? detailApp.id : null);
        const _own = !compactMode || platformsFor(_id).some(([k]) => k === ownPlatform());
        const _actOwn = () => {
          if (invoke && compactMode && _own) {
            const a = studioMode ? (state.apps || []).find(x => x.id === "masonstudio") : detailApp;
            if (a) { runAction(() => startInstall(a, a.installedVersion ? "update_app" : "install_app")); return; }
          }
          openExternal(dl.href);
        };
        dl.onclick = (e) => { e.preventDefault(); if (_own) _actOwn();
          else { const w = dl.closest(".dl-wrap"); if (w && w._openMenu) w._openMenu(); } };
        attachDownloadMenu(dl, compactMode ? appDownloadItems(dl.href, _id, compactMode && !studioMode && detailApp ? detailApp.sizeBytes : null) : launcherDownloadItems(), _own ? _actOwn : null); } { const _lb = $("lineup-download"); if (_lb) attachDownloadMenu(_lb, launcherDownloadItems()); }

      const nav = $("hero-platforms");
      nav.innerHTML = "";
      const navFiles = compactMode ? Object.fromEntries(platformsFor(studioMode ? "masonstudio" : detailApp.id).map(([k,label]) => [k,[label, k === "web" ? webUrlFor(studioMode ? "masonstudio" : detailApp.id) : "https://github.com/rofiqmpi/Mason-Releases/releases"]])) : files;
      for (const [key, [label, url]] of Object.entries(navFiles)) {
        if (!compactMode && key === ownPlatform()) continue;
        const a = document.createElement("a");
        a.href = url; a.rel = "noopener"; a.textContent = label;
        nav.append(a);
      }
      if (window.MasonOrbital) window.MasonOrbital.start();
    } else if (window.MasonOrbital) window.MasonOrbital.stop();
  }

  const supportPage = $("support-page");
  const showSupport = section === "support" && !$("search").value.trim();
  if (supportPage) { supportPage.hidden = !showSupport; if (showSupport) renderSupport(); }
  if (showSupport) {
    document.querySelector(".toolbar").style.display = "none";
    $("status-line").style.display = "none";
    $("cards").style.display = "none";
    $("empty-line").hidden = true;
    const _landing = $("landing"); if (_landing) _landing.hidden = true;
    const _hero = $("orbital-hero"); if (_hero) _hero.hidden = true;
    if (window.MasonOrbital) window.MasonOrbital.stop();
    $("footer-info").textContent = checkedText();
    return;
  }
  document.querySelector(".toolbar").style.display = "";
  $("status-line").style.display = "";
  $("cards").style.display = "";
  if (!state) return;
  const updateBanner = $("launcher-update-banner");
  updateBanner.hidden = !state.launcherUpdateVersion;
  if (state.launcherUpdateVersion) {
    const v = state.launcherUpdateVersion;
    const files = {windows:`Mason-Setup-${v}.exe`,macos:`Mason-Launcher-${v}-macos.dmg`,linux:`Mason-Launcher-${v}-linux.AppImage`,android:`Mason-Launcher-${v}-android.apk`,ios:`Mason-Launcher-${v}-ios.ipa`};
    updateBanner.innerHTML = "";
    const a = document.createElement("a");
    a.href = `https://github.com/rofiqmpi/Mason-Releases/releases/download/launcher-v${v}/${files[ownPlatform()]||files.windows}`;
    a.textContent = s.launcherUpdate(v) + " ↓";
    updateBanner.append(a);
  }

  const updates = [...state.apps, ...(state.games || []), ...(state.mobileApps || [])]
    .filter((a) => a.updateAvailable).length;
  $("notify-dot").hidden = updates === 0 && !state.launcherUpdateVersion;
  $("status-line").textContent = updates ? s.updatesFound(updates) : s.allUpToDate;

  const landing = $("landing");
  const onHome = section === "launcher" && !$("search").value.trim();
  if (landing) {
    landing.hidden = !onHome;
    const fm = $("foot-m"); if (fm && window.MASON_LOGOS) fm.src = window.MASON_LOGOS["mason-m"] || "";
    const la = $("landing-apps");
    if (la && !la.children.length && state.apps) {
      for (const app of state.apps) {
        const b = document.createElement("button"); b.type = "button"; b.className = "landing-app";
        const img = document.createElement("img"); img.alt = ""; img.loading = "lazy"; img.decoding = "async"; img.src = (window.MASON_LOGOS || {})[app.id] || "";
        const nm = document.createElement("b"); nm.textContent = app.name;
        b.append(img, nm);
        b.addEventListener("click", () => openDetail(app));
        la.append(b);
      }
      /* 18th lineup icon: Mason Studio, if not already listed (rows 7/7/4) */
      if (!state.apps.some(a => a.id === "masonstudio")) {
      const sb = document.createElement("button"); sb.type = "button"; sb.className = "landing-app";
      const simg = document.createElement("img"); simg.alt = ""; simg.loading = "lazy"; simg.decoding = "async"; simg.src = (window.MASON_LOGOS || {}).masonstudio || "";
      const snm = document.createElement("b"); snm.textContent = "Studio";
      sb.append(simg, snm);
      sb.addEventListener("click", () => { section = "studio"; render(); window.scrollTo(0,0); });
      la.append(sb); }
      const items=[...la.children];
      const cols=()=>Math.max(1,items.filter(x=>x.offsetTop===items[0].offsetTop).length);
      items.forEach((el,i)=>{
        el.addEventListener("mouseenter",()=>{
          const c=cols();
          items.forEach(x=>x.classList.remove("is-hover","is-near"));
          el.classList.add("is-hover");
          [i-1,i+1,i-c,i+c].forEach(j=>{if(items[j]&&Math.abs((j%c)-(i%c))<=1)items[j].classList.add("is-near");});
        });
        el.addEventListener("mouseleave",()=>items.forEach(x=>x.classList.remove("is-hover","is-near")));
      });
    }
  }
  document.querySelector(".toolbar").style.display = onHome ? "none" : "";
  $("status-line").style.display = onHome ? "none" : "";
  const cardsEl = $("cards");
  cardsEl.style.display = onHome ? "none" : "";
  cardsEl.innerHTML = "";
  const visible = currentItems().filter(appMatches);
  for (const app of visible) cardsEl.append(renderCard(app));
  $("empty-line").hidden = visible.length > 0;
  $("empty-line").textContent = section === "websites" ? (s.emptyWebsites || s.empty)
    : section === "fonts" ? s.emptyFonts
    : section === "games" ? s.emptyGames
    : section === "mobile" ? s.emptyMobile : s.empty;

  $("footer-info").textContent = checkedText();
  $("footer-info").title = s.footer(state.launcherVersion);
}

/* Browser: build card data from the manifest next to ui/. */
async function previewState(given) {
  const manifest = given || await fetchManifestAny();
  return {
    launcherVersion: (manifest.launcher && manifest.launcher.version) || LATEST_LAUNCHER_VERSION,
    launcherDownloads: (manifest.launcher && manifest.launcher.downloads) || null,
    launcherUpdateVersion: null,
    manifestSource: "manifest.json",
    installRoot: "%LOCALAPPDATA%\\Mason",
    apps: manifest.apps.map((a) => ({
      id: a.id, name: a.name,
      descriptionBn: a.descriptionBn, descriptionEn: a.descriptionEn,
      status: a.status, source: a.source || "mason", latestVersion: a.version || null,
      installedVersion: null, previousVersion: null, updateAvailable: false,
      platforms: APP_PLATFORMS,
      /* Studio card size-label: real Windows build size as fallback
         so the download icon + size always shows like other cards. */
      sizeBytes: (a.platforms && a.platforms.win64 && a.platforms.win64.sizeBytes) || a.sizeBytes
        || (a.id === "masonstudio" ? 145641639 : null),
    })),
    mobileApps: (manifest.mobileApps || []).map((a) => ({
      id: a.id, name: a.name,
      descriptionBn: a.descriptionBn, descriptionEn: a.descriptionEn,
      status: a.status, source: a.source || "mason", latestVersion: a.version || null,
      installedVersion: null, previousVersion: null, updateAvailable: false,
      platforms: Object.keys(a.platforms || {}),
      sizeBytes: a.platforms && (a.platforms.android || a.platforms.ios)
        ? (a.platforms.android || a.platforms.ios).sizeBytes : null,
    })),
    categories: manifest.categories || null,
    fonts: (manifest.fonts || []).map((a) => ({
      id: a.id, name: a.name, category: "fonts",
      descriptionBn: a.descriptionBn, descriptionEn: a.descriptionEn,
      status: a.status || "available", source: a.source || "mason",
      latestVersion: a.version || null, installedVersion: null,
      previousVersion: null, updateAvailable: false,
      platforms: Object.keys(a.platforms || {}), sizeBytes: null,
    })),
    categoryItems: Object.fromEntries((manifest.categories || [])
      .filter((c) => c && c.id)
      .map((c) => [c.id, [...(manifest[c.id] || []),
        ...(manifest.items || []).filter((a) => a.category === c.id)]
        .map((a) => ({
          id: a.id, name: a.name, category: c.id,
          descriptionBn: a.descriptionBn, descriptionEn: a.descriptionEn,
          status: a.status || "available", source: a.source || "mason",
          latestVersion: a.version || null, installedVersion: null,
          previousVersion: null, updateAvailable: false,
          platforms: Object.keys(a.platforms || {}),
          downloadUrl: a.downloadUrl || null, sizeBytes: null,
        }))])),
    games: (manifest.games || []).map((a) => ({
      id: a.id, name: a.name,
      descriptionBn: a.descriptionBn, descriptionEn: a.descriptionEn,
      status: a.status, source: a.source || "mason", latestVersion: a.version || null,
      installedVersion: null, previousVersion: null, updateAvailable: false,
      platforms: a.id === "penfight" ? ["android", "web"]
        : Object.keys(a.platforms || {}),
      sizeBytes: a.platforms && (a.platforms.android || a.platforms.win64)
        ? (a.platforms.android || a.platforms.win64).sizeBytes : (a.sizeBytes || null),
    })),
  };
}

async function loadState(refresh) {
  if (!state) { try { state = await previewState(BUNDLED_MANIFEST); render(); } catch (_) {} }
  try {
    state = invoke
      ? await invoke(refresh ? "refresh_manifest" : "get_state")
      : await previewState();
    lastCheckedAt = Date.now();
  } catch (e) {
    try { state = await previewState(); }
    catch (_) { if (!state || !state.apps || !state.apps.length) { toast(t().loadFailed(e), true); return; } }
  }
  render();
}


// Dropdown placement (dropdown-flip-v93): flush attached to its button
// (shared border, no gap) but opening on whichever side fits the
// display. Below the button normally; if it would run off the bottom
// (e.g. Download menu on the lowest app cards) it opens upward, flush
// against the button's top border. Horizontally its edge lines up with
// the button's left edge, or the right edge when opening right would
// overflow. If neither side fits fully, it takes the roomier side and
// scrolls internally instead of leaving the screen.
function placeDropdown(el, anchor) {
  el._anchor = anchor;
  const r = anchor.getBoundingClientRect();
  el.style.position = "fixed";
  el.style.right = "auto";
  el.style.bottom = "auto";
  el.style.maxHeight = "";
  el.style.maxWidth = "calc(100vw - 16px)";
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  // Effective viewport bottom: fixed bottom nav + status strip above it
  // are not usable space; a dropdown must never overlap them.
  let bottomLimit = innerHeight;
  for (const sel of [".bottom-nav", ".footer.status-bar"]) {
    const bar = document.querySelector(sel);
    if (!bar) continue;
    const cs = getComputedStyle(bar);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const br = bar.getBoundingClientRect();
    if (br.height > 0 && br.bottom > innerHeight - 4 && br.top < bottomLimit)
      bottomLimit = Math.max(0, br.top);
  }
  const roomBelow = bottomLimit - r.bottom;
  const roomAbove = r.top;
  let top;
  if (h <= roomBelow - 8 || roomBelow >= roomAbove) {
    el.dataset.direction = "down";
    top = r.bottom - 1;
    if (h > roomBelow - 8) el.style.maxHeight = Math.max(120, roomBelow - 9) + "px";
  } else {
    el.dataset.direction = "up";
    const shown = Math.min(h, Math.max(120, roomAbove - 9));
    if (shown < h) el.style.maxHeight = shown + "px";
    top = r.top - shown + 1;
  }
  el.style.top = top + "px";
  let left;
  if (w > innerWidth - 16) { left = 8; el.dataset.side = "clamp"; }
  else if (r.left + w <= innerWidth - 8) { left = r.left; el.dataset.side = "left"; }
  else if (r.right - w >= 8) { left = r.right - w; el.dataset.side = "right"; }
  else { left = Math.max(8, Math.min(r.left, innerWidth - w - 8)); el.dataset.side = "clamp"; }
  el.style.left = left + "px";
}
function toggleDropdown(el, anchor) {
  const wasHidden = el.hidden;
  el.hidden = false;
  if (wasHidden) placeDropdown(el, anchor); else el.hidden = true;
  return wasHidden;
}

// Every dropdown opens on hover (mouse); click still toggles for touch.
// Moving the mouse away closes it after a short grace period so the
// pointer can travel from the button into the menu.
const HOVER_DROPDOWNS = matchMedia("(hover:hover) and (pointer:fine)").matches;
function closeAllDropdowns(except, keepId) {
  document.querySelectorAll(".lang-menu,.theme-menu,.tab-menu,.platform-menu,.menu,.status-menu").forEach((el) => {
    if (el !== except) el.hidden = true;
  });
  document.querySelectorAll(".dl-menu.open").forEach((el) => { if (el !== except) el.classList.remove("open"); });
  for (const id of ["settings-page", "notifications-page"]) {
    const p = $(id); if (p && p !== except && p.id !== keepId) p.hidden = true;
  }
}
function openDropdown(el, anchor, keepId) {
  closeAllDropdowns(el, keepId);
  el.hidden = false;
  placeDropdown(el, anchor);
  anchor.setAttribute("aria-expanded", "true");
}
function hoverDropdown(btn, open, getMenu) {
  if (!HOVER_DROPDOWNS || !btn) return;
  let timer = null;
  const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
  const closeSoon = () => {
    cancel();
    timer = setTimeout(() => {
      const menu = getMenu && getMenu();
      if (menu) menu.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }, 250);
  };
  btn.addEventListener("mouseenter", () => {
    cancel(); btn._hoverOpenedAt = Date.now(); open();
    const menu = getMenu && getMenu();
    if (menu) {
      menu._hoverCancel = cancel;
      menu._hoverClose = closeSoon;
      if (!menu.dataset.hoverBound) {
        menu.dataset.hoverBound = "1";
        menu.addEventListener("mouseenter", () => menu._hoverCancel && menu._hoverCancel());
        menu.addEventListener("mouseleave", () => menu._hoverClose && menu._hoverClose());
      }
    }
  });
  btn.addEventListener("mouseleave", closeSoon);
}

function repositionOpenDropdowns() {
  document.querySelectorAll(".lang-menu,.theme-menu,.tab-menu,.platform-menu,.menu,.status-menu,.full-page").forEach((el) => {
    if (!el.hidden && el._anchor) placeDropdown(el, el._anchor);
  });
  document.querySelectorAll(".dl-menu.open").forEach((el) => {
    if (el._dlAnchor) placeDropdown(el, el._dlAnchor);
  });
}
addEventListener("resize", repositionOpenDropdowns);
addEventListener("scroll", repositionOpenDropdowns, true);
document.addEventListener("click", (e) => {
  if (!e.target.closest(".dl-wrap")) document.querySelectorAll(".dl-menu.open").forEach((m) => m.classList.remove("open"));
});

function openLangMenu(anchor = $("lang-toggle")) {
  let menu = $("lang-menu");
  if (!menu) {
    menu = document.createElement("div"); menu.id = "lang-menu"; menu.className = "lang-menu"; menu.hidden = true;
    for (const [code, name] of (window.MASON_LANGUAGES || [["en","English"],["bn","বাংলা"]])) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = name; b.dataset.lang = code;
      b.addEventListener("click", () => { lang = code; localStorage.setItem("mason-lang", lang); menu.hidden = true; render(); });
      menu.append(b);
    }
  }
  const inSettings = anchor && anchor.id === "settings-lang";
  const host = inSettings ? $("settings-page") : document.body;
  if (menu.parentElement !== host) host.append(menu);
  menu.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));
  openDropdown(menu, anchor, inSettings ? "settings-page" : null);
}
const hoverJustOpened=(btn)=>HOVER_DROPDOWNS && btn._hoverOpenedAt && Date.now()-btn._hoverOpenedAt<1500;
$("lang-toggle").addEventListener("click", (e) => {
  e.stopPropagation();
  const m = $("lang-menu");
  if (m && !m.hidden && !hoverJustOpened($("lang-toggle"))) { m.hidden = true; $("lang-toggle").setAttribute("aria-expanded", "false"); }
  else openLangMenu();
});
hoverDropdown($("lang-toggle"), () => openLangMenu(), () => $("lang-menu"));
document.addEventListener("click", () => { const m = $("lang-menu"); if (m) m.hidden = true; const tm = $("tab-menu"); if (tm) tm.hidden = true; const pm = $("platform-menu"); if (pm) pm.hidden = true; const sm = $("status-menu"); if (sm) sm.hidden = true; const thm = $("theme-menu"); if (thm) thm.hidden = true; });
// Header theme icon: hover (no click needed) opens the Light/Dark/System
// dropdown, same as every other header dropdown; click toggles it for touch.
$("theme-toggle").addEventListener("click", (e) => {
  e.stopPropagation();
  const m = $("theme-menu");
  if (m && !m.hidden && m._anchor && m._anchor.id === "theme-toggle" && !hoverJustOpened($("theme-toggle"))) {
    m.hidden = true; $("theme-toggle").setAttribute("aria-expanded", "false");
  } else openThemeMenu($("theme-toggle"));
});
hoverDropdown($("theme-toggle"), () => openThemeMenu($("theme-toggle")), () => $("theme-menu"));
function showPage(name, anchor, force) {
  const panel = name ? $(name) : null;
  const wasOpen = panel && !panel.hidden;
  for (const id of ["settings-page", "notifications-page"]) $(id).hidden = true;
  if (name) document.querySelectorAll(".lang-menu,.theme-menu,.tab-menu,.platform-menu,.menu,.status-menu").forEach((el) => { el.hidden = true; });
  if (!name || (wasOpen && !force)) return;
  panel.hidden = false;
  if (anchor) placeDropdown(panel, anchor);
}
function openSettings(force) {
  showPage("settings-page", $("settings-btn"), force);
}
$("settings-btn").addEventListener("click", () => openSettings(false));
const THEME_LABELS = {
  en: ["Light", "Dark", "System"], bn: ["লাইট", "ডার্ক", "সিস্টেম"],
  hi: ["लाइट", "डार्क", "सिस्टम"], ur: ["لائٹ", "ڈارک", "سسٹم"],
  ar: ["فاتح", "داكن", "النظام"], zh: ["浅色", "深色", "系统"],
  ja: ["ライト", "ダーク", "システム"], ko: ["라이트", "다크", "시스템"],
  ru: ["Светлая", "Тёмная", "Системная"], de: ["Hell", "Dunkel", "System"],
  fr: ["Clair", "Sombre", "Système"], es: ["Claro", "Oscuro", "Sistema"],
  pt: ["Claro", "Escuro", "Sistema"], tr: ["Açık", "Koyu", "Sistem"],
  id: ["Terang", "Gelap", "Sistem"],
};
function openThemeMenu(anchor = $("settings-theme")) {
  let menu = $("theme-menu");
  if (!menu) {
    menu = document.createElement("div"); menu.id = "theme-menu"; menu.className = "lang-menu theme-menu"; menu.hidden = true;
    for (const value of ["light", "dark", "system"]) {
      const b = document.createElement("button"); b.type = "button"; b.dataset.themeValue = value;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        theme = value; localStorage.setItem("mason-theme", theme);
        applyTheme(); menu.hidden = true;
        $("settings-theme").setAttribute("aria-expanded", "false");
        $("theme-toggle").setAttribute("aria-expanded", "false");
      });
      menu.append(b);
    }
  }
  const labels = THEME_LABELS[lang] || THEME_LABELS.en;
  menu.querySelectorAll("button").forEach((b, i) => {
    b.textContent = labels[i];
    b.classList.toggle("active", b.dataset.themeValue === theme);
  });
  const inSettings = anchor && anchor.id === "settings-theme";
  const host = inSettings ? $("settings-page") : document.body;
  if (menu.parentElement !== host) host.append(menu);
  openDropdown(menu, anchor, inSettings ? "settings-page" : null);
}
$("settings-theme").addEventListener("click", (e) => {
  e.stopPropagation();
  const m = $("theme-menu");
  if (m && !m.hidden && m._anchor && m._anchor.id === "settings-theme" && !hoverJustOpened($("settings-theme"))) { m.hidden = true; $("settings-theme").setAttribute("aria-expanded", "false"); }
  else openThemeMenu($("settings-theme"));
});
hoverDropdown($("settings-theme"), () => openThemeMenu($("settings-theme")), () => $("theme-menu"));
$("settings-lang").addEventListener("click", (e) => {
  e.stopPropagation();
  const m = $("lang-menu");
  if (m && !m.hidden && m._anchor && m._anchor.id === "settings-lang" && !hoverJustOpened($("settings-lang"))) {
    m.hidden = true; $("settings-lang").setAttribute("aria-expanded", "false");
  } else openLangMenu($("settings-lang"));
});
hoverDropdown($("settings-lang"), () => openLangMenu($("settings-lang")), () => $("lang-menu"));
$("refresh-btn").addEventListener("click", () => { const b=$("refresh-btn"); b.classList.remove("spinning"); void b.offsetWidth; b.classList.add("spinning"); setTimeout(()=>b.classList.remove("spinning"),750); loadState(true); });
$("search").addEventListener("input", render);
const applyViewMode = (list) => {
  const cards = $("cards");
  cards.classList.toggle("list-view", list);
  // Icon shows the view you switch TO: list icon in grid view, grid icon in list view.
  $("grid-btn").innerHTML = !list
    ? '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>'
    : '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>';
  $("grid-btn").setAttribute("aria-label", list ? "Switch to grid view" : "Switch to list view");
  $("grid-btn").setAttribute("aria-pressed", list ? "true" : "false");
};
applyViewMode(localStorage.getItem("mason-view") === "list");
$("grid-btn").addEventListener("click", () => {
  const list = !$("cards").classList.contains("list-view");
  localStorage.setItem("mason-view", list ? "list" : "grid");
  applyViewMode(list);
});
function openNotifications(force) {
  const s = t();
  const list = $("notifications-list"); list.innerHTML = "";
  const items = [];
  if (state && state.launcherUpdateVersion) items.push(s.launcherUpdate(state.launcherUpdateVersion));
  if (state) for (const a of [...state.apps, ...(state.games || []), ...(state.mobileApps || [])].filter((x) => x.updateAvailable)) items.push(`${a.name} — ${s.update} · v${a.latestVersion}`);
  if (!items.length) items.push(s.allUpToDate);
  const checkIcon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
  const dlIcon = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>';
  for (const text of items) {
    const d = document.createElement("div"); d.className = "btn page-row notification-row";
    const upToDate = text === s.allUpToDate;
    d.innerHTML = '<span class="row-icon' + (upToDate ? ' is-ok' : '') + '">' + (upToDate ? checkIcon : dlIcon) + '</span><span class="row-text"><b></b><small>' + (upToDate ? 'Nothing to install right now' : 'Open the launcher to install') + '</small></span>';
    d.querySelector("b").textContent = text.replace(/\s*✓\s*$/, "");
    list.append(d);
  }
  showPage("notifications-page", $("notify-btn"), force);
}
$("notify-btn").addEventListener("click", () => openNotifications(false));
$("tab-apps").addEventListener("click", () => { section = isMobileDevice ? "mobile" : "apps"; render(); window.scrollTo(0, 0); });
const _tabGames = $("tab-games"); if (_tabGames) _tabGames.addEventListener("click", () => { section = "games"; render(); });
const _tabFonts = $("tab-fonts"); if (_tabFonts) _tabFonts.addEventListener("click", () => { section = "fonts"; $("tab-menu").hidden = true; $("tab-more").setAttribute("aria-expanded","false"); render(); });
$("tab-more").addEventListener("click", (e) => { e.stopPropagation(); const m = $("tab-menu"); if (!(HOVER_DROPDOWNS && !m.hidden)) toggleDropdown(m, $("tab-more")); $("tab-more").setAttribute("aria-expanded", String(!m.hidden)); });
hoverDropdown($("tab-more"), () => openDropdown($("tab-menu"), $("tab-more")), () => $("tab-menu"));
function openPlatformMenu() {
  let menu = $("platform-menu");
  if (!menu.dataset.built) {
    menu.dataset.built = "1";
    for (const [key, label] of PLATFORMS) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.dataset.platform = key;
      b.addEventListener("click", () => { platformFilter = key; localStorage.setItem("mason-platform-filter", key); menu.hidden = true; render(); });
      menu.append(b);
    }
  }
  menu.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.platform === platformFilter));
  openDropdown(menu, $("platform-btn"));
}
$("platform-btn").addEventListener("click", (e) => {
  e.stopPropagation();
  const m = $("platform-menu");
  if (m && !m.hidden && m.dataset.built && !hoverJustOpened($("platform-btn"))) { m.hidden = true; $("platform-btn").setAttribute("aria-expanded", "false"); }
  else openPlatformMenu();
});
hoverDropdown($("platform-btn"), openPlatformMenu, () => $("platform-menu"));
document.querySelectorAll("[data-foot-section]").forEach((b) => b.addEventListener("click", () => { section = b.dataset.footSection === "apps" && isMobileDevice ? "mobile" : b.dataset.footSection; render(); window.scrollTo(0, 0); }));
const _footYear = $("foot-year"); if (_footYear) _footYear.textContent = String(new Date().getFullYear());
$("tab-launcher").addEventListener("click", () => { section = "launcher"; render(); window.scrollTo(0, 0); });
const _tabSupport = $("tab-support"); if (_tabSupport) _tabSupport.addEventListener("click", () => { section = "support"; render(); window.scrollTo(0, 0); });
const _tabStudio = $("tab-studio"); if (_tabStudio) _tabStudio.addEventListener("click", () => { section = "studio"; render(); window.scrollTo(0, 0); });
$("hero-explore").addEventListener("click", () => { if (section === "studio" || section === "detail") { window.open(webUrlFor(section === "studio" ? "masonstudio" : (detailApp && detailApp.id)), "_blank", "noopener"); return; } section = isMobileDevice ? "mobile" : "apps"; render(); window.scrollTo(0, 0); });
const _goStudio = $("go-studio"); if (_goStudio) _goStudio.addEventListener("click", () => { section = "studio"; render(); window.scrollTo(0, 0); });
$("bottom-home").addEventListener("click", () => { section = "launcher"; render(); window.scrollTo(0,0); });
$("bottom-apps").addEventListener("click", () => { section = isMobileDevice ? "mobile" : "apps"; render(); window.scrollTo(0,0); });
$("bottom-more").addEventListener("click", (e) => { e.stopPropagation(); const m=$("bottom-more-menu"); m.hidden=!m.hidden; $("bottom-more").setAttribute("aria-expanded", String(!m.hidden)); syncMoreActive(); });
document.querySelectorAll("[data-more-section]").forEach((b)=>b.addEventListener("click",()=>{ section=b.dataset.moreSection; $("bottom-more-menu").hidden=true; render(); window.scrollTo(0,0); }));
document.addEventListener("click", (e) => { const m=$("bottom-more-menu"); if(m && !m.hidden && !e.target.closest("#bottom-more-menu,#bottom-more")) m.hidden=true; });
document.addEventListener("click", () => {
  document.querySelectorAll(".menu").forEach((m) => { m.hidden = true; });
});
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("search").focus();
  }
});

const _appWindow = tauri && tauri.window ? tauri.window.getCurrentWindow() : null;
if (_appWindow) {
  $("win-minimize").addEventListener("click", () => _appWindow.minimize());
  $("win-maximize").addEventListener("click", () => _appWindow.toggleMaximize());
  $("win-close").addEventListener("click", () => _appWindow.close());
  document.querySelector(".topbar").addEventListener("mousedown", (e) => {
    if (e.button !== 0 || e.target.closest("button, input, select, a, kbd")) return;
    if (e.detail === 2) _appWindow.toggleMaximize(); else _appWindow.startDragging();
  });
}
const _su = $("settings-update");
if (_su) _su.addEventListener("click", async () => { await loadState(true); toast(state && state.launcherUpdateVersion ? t().launcherUpdate(state.launcherUpdateVersion) : t().allUpToDate); });
if (tauri) {
  tauri.event.listen("install-progress", (event) => {
    progressByApp.set(event.payload.appId, event.payload);
    render();
  });
  tauri.event.listen("install-finished", async (event) => {
    busy.delete(event.payload.appId);
    progressByApp.delete(event.payload.appId);
    toast(event.payload.message, !event.payload.ok);
    await loadState(false);
  });
}

document.querySelectorAll(".social-link").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    const href = a.getAttribute("href");
    if (href === "#") { toast(t().comingSoon); return; }
    openExternal(url);
  });
});
setInterval(() => { const el = $("footer-info"); if (el && state) el.textContent = checkedText(); }, 30000);
window.addEventListener("resize", () => { const el = $("footer-info"); if (el && state) el.textContent = checkedText(); });

$("desktop-download-close").addEventListener("click", closeDesktopDownloads);
$("desktop-download-overlay").addEventListener("click", (e) => {
  if (e.target === e.currentTarget) closeDesktopDownloads();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDesktopDownloads();
});
applyTheme();
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (theme === "system") applyTheme();
});
render();
loadState(false);

// panel-outside-close
document.addEventListener("click", (e) => {
  for (const id of ["settings-page", "notifications-page"]) {
    const p = $(id);
    if (!p.hidden && !p.contains(e.target) && !e.target.closest("#settings-btn,#notify-btn")) p.hidden = true;
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") showPage(null); });

// Keep card app names on one line: shrink font until the name fits.
function fitCardTitles(){document.querySelectorAll(".card h2").forEach(h=>{h.style.fontSize="";let s=parseFloat(getComputedStyle(h).fontSize);while(h.scrollWidth>h.clientWidth&&s>10){s-=0.5;h.style.fontSize=s+"px";}});}
new MutationObserver(()=>requestAnimationFrame(fitCardTitles)).observe(document.getElementById("cards"),{childList:true});
addEventListener("resize",fitCardTitles); requestAnimationFrame(fitCardTitles);

// Notification/Settings: open on hover (mouse), click still toggles for touch.
if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
  for (const [btnId, panelId, open] of [["notify-btn","notifications-page",openNotifications],["settings-btn","settings-page",openSettings]]) {
    const btn = $(btnId), panel = $(panelId);
    let timer = null;
    const cancel = () => { if (timer) { clearTimeout(timer); timer = null; } };
    const closeSoon = () => { cancel(); timer = setTimeout(() => { panel.hidden = true; }, 250); };
    btn.addEventListener("mouseenter", () => { cancel(); open(true); });
    btn.addEventListener("mouseleave", closeSoon);
    panel.addEventListener("mouseenter", cancel);
    panel.addEventListener("mouseleave", closeSoon);
  }
}


/* smart-toolbar + app-list-fallback v96 */
const BUNDLED_MANIFEST = {"launcher": {"version": "1.1.9"}, "apps": [{"id": "vectormason", "name": "VectorMason", "descriptionBn": "লোগো ও ভেক্টর ছবি আঁকার অ্যাপ", "descriptionEn": "Vector illustration editor", "status": "available", "version": "0.1.0", "sizeBytes": 44040192}, {"id": "photomason", "name": "PhotoMason", "descriptionBn": "ছবি সম্পাদনার অ্যাপ", "descriptionEn": "Photo editor", "status": "available", "version": "0.1.0", "sizeBytes": 50331648}, {"id": "filmmason", "name": "FilmMason", "descriptionBn": "ভিডিও সম্পাদনার অ্যাপ", "descriptionEn": "Video editor", "status": "available", "version": "0.1.0", "sizeBytes": 68157440}, {"id": "lightmason", "name": "LightMason", "descriptionBn": "ছবির লাইব্রেরি ও RAW সম্পাদনা", "descriptionEn": "Photo library & RAW developer", "status": "available", "version": "0.1.0", "sizeBytes": 46137344}, {"id": "pdfmason", "name": "PdfMason", "descriptionBn": "PDF পড়া ও সম্পাদনা", "descriptionEn": "PDF reader & editor", "status": "available", "version": "0.1.0", "sizeBytes": 31457280}, {"id": "effectmason", "name": "EffectMason", "descriptionBn": "মোশন গ্রাফিক্স ও ভিজ্যুয়াল ইফেক্ট", "descriptionEn": "Motion graphics & VFX", "status": "available", "version": "0.1.0", "sizeBytes": 60817408}, {"id": "animason", "name": "AniMason", "descriptionBn": "2D অ্যানিমেশন বানানোর অ্যাপ", "descriptionEn": "2D animation studio", "status": "available", "version": "0.1.0", "sizeBytes": 41943040}, {"id": "designmason", "name": "DesignMason", "descriptionBn": "পেজ লেআউট ও প্রকাশনা ডিজাইন", "descriptionEn": "Page layout & publishing design", "status": "available", "version": "0.1.0", "sizeBytes": 48234496}, {"id": "uimason", "name": "UiMason", "descriptionBn": "UI/UX ইন্টারফেস ডিজাইন", "descriptionEn": "UI/UX interface design", "status": "available", "version": "0.1.0", "sizeBytes": 39845888}, {"id": "texturemason", "name": "TextureMason", "descriptionBn": "3D মডেলের টেক্সচার আঁকা", "descriptionEn": "3D texture painting", "status": "available", "version": "0.1.0", "sizeBytes": 54525952}, {"id": "materialmason", "name": "MaterialMason", "descriptionBn": "প্রসিডিউরাল ম্যাটেরিয়াল তৈরি", "descriptionEn": "Procedural material creation", "status": "available", "version": "0.1.0", "sizeBytes": 37748736}, {"id": "soundmason", "name": "SoundMason", "descriptionBn": "অডিও রেকর্ডিং ও সম্পাদনা", "descriptionEn": "Audio recording & editing", "status": "available", "version": "0.1.0", "sizeBytes": 35651584}, {"id": "wordmason", "name": "WordMason", "descriptionBn": "লেখালেখি ও ডকুমেন্ট তৈরি", "descriptionEn": "Word processor", "status": "available", "version": "0.1.0", "sizeBytes": 33554432}, {"id": "deckmason", "name": "DeckMason", "descriptionBn": "প্রেজেন্টেশন বানানোর অ্যাপ", "descriptionEn": "Presentation maker", "status": "available", "version": "0.1.0", "sizeBytes": 34603008}, {"id": "cadmason", "name": "CadMason", "descriptionBn": "CAD ড্রাফটিং ও নকশা", "descriptionEn": "CAD drafting", "status": "available", "version": "0.1.0", "sizeBytes": 52428800}, {"id": "gridmason", "name": "GridMason", "descriptionBn": "স্প্রেডশিট / হিসাবের খাতা", "descriptionEn": "Spreadsheet", "status": "available", "version": "0.1.0", "sizeBytes": 32505856}, {"id": "masonanything", "name": "MasonAnything", "descriptionBn": "সফটওয়্যার তৈরি ও পরীক্ষা-নিরীক্ষা", "descriptionEn": "Software creation & exploration", "status": "available", "version": "0.1.0", "sizeBytes": 57671680}, {"id": "masonstudio", "name": "Mason Studio", "descriptionBn": "AI ছবি ও ভিডিও তৈরির স্টুডিও", "descriptionEn": "AI image and video studio", "status": "available", "version": "0.1.0", "sizeBytes": 145641639}], "games": [{"id": "penfight", "name": "PenFight", "descriptionBn": "কলম যুদ্ধ — কলম ছুড়ে প্রতিপক্ষকে টেবিল থেকে ফেলে দিন", "descriptionEn": "Pen-flicking arcade game — knock rival pens off the desk", "status": "available", "version": "1.0.105", "sizeBytes": 6983516}]};
function mergeBundledApps(j){
  if(!j||!Array.isArray(j.apps)) return BUNDLED_MANIFEST;
  const apps=j.apps.filter(a=>a&&a.id&&a.name);
  for(const b of BUNDLED_MANIFEST.apps) if(!apps.some(a=>a.id===b.id)) apps.push(b);
  const games=Array.isArray(j.games)&&j.games.length?j.games:BUNDLED_MANIFEST.games;
  const _vc=(a,b)=>{const x=String(a).split(".").map(Number),y=String(b).split(".").map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0);}return 0;};
  const launcher=(j.launcher&&j.launcher.version&&_vc(j.launcher.version,LATEST_LAUNCHER_VERSION)>=0)?j.launcher:BUNDLED_MANIFEST.launcher;
  return {...j,apps,games,launcher};
}
async function fetchManifestAny(){
  const urls=["manifest.json","https://masonapps.pages.dev/manifest.json","../manifest.json"];
  for(const u of urls){
    try{
      const ctl=new AbortController(); const to=setTimeout(()=>ctl.abort(),4000);
      const r=await fetch(u,{cache:"no-cache",signal:ctl.signal}); clearTimeout(to);
      if(r.ok){const j=await r.json(); if(j&&Array.isArray(j.apps)&&j.apps.length){const m=mergeBundledApps(j); try{localStorage.setItem("mason-manifest-cache",JSON.stringify(m));}catch(_){} return m;}}
    }catch(_){}
  }
  try{const c=JSON.parse(localStorage.getItem("mason-manifest-cache")||"null"); if(c&&c.apps&&c.apps.length)return mergeBundledApps(c);}catch(_){}
  return BUNDLED_MANIFEST;
}
(function smartToolbar(){
  const bar=document.querySelector(".toolbar");const head=document.querySelector(".topbar");const strip=document.querySelector(".footer.status-bar");
  if(!bar)return;
  const setH=()=>{if(head)document.documentElement.style.setProperty("--header-h",head.offsetHeight+"px");};
  setH();addEventListener("resize",setH);
  let lastY=scrollY,downAcc=0,upAcc=0,ticking=false;
  function onScroll(){
    const y=Math.max(0,scrollY),dy=y-lastY;lastY=y;
    if(y<140){bar.classList.remove("toolbar-hidden");if(strip)strip.classList.remove("status-bar-hidden");downAcc=upAcc=0;return;}
    const busy=bar.contains(document.activeElement)||document.querySelector(".dl-menu.open,.platform-menu:not([hidden]),.status-menu:not([hidden])");
    if(busy){bar.classList.remove("toolbar-hidden");if(strip)strip.classList.remove("status-bar-hidden");return;}
    if(dy>0){downAcc+=dy;upAcc=0;if(downAcc>28){if(innerWidth<=760)bar.classList.add("toolbar-hidden");if(strip)strip.classList.add("status-bar-hidden");}}
    else if(dy<0){upAcc+=-dy;downAcc=0;if(upAcc>6){bar.classList.remove("toolbar-hidden");if(strip)strip.classList.remove("status-bar-hidden");}}
  }
  addEventListener("scroll",()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{onScroll();ticking=false;});}},{passive:true});
})();
