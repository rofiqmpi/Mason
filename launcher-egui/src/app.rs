//! Mason Launcher — pure Rust (egui). Same design as the HTML/Tauri launcher
//! (header, tabs, cards, orbital), drawn by Rust/egui: no HTML/JS/WebView.
//! Real manifest download/install/update, dropdowns, detail screen and
//! 15 languages are wired in (see manifest.rs / i18n.rs).

use crate::i18n::{self, Strings};
use crate::manifest::{self, AppEntry, InstalledMap, Manifest, PlatformAsset, Progress};
use crate::studio_tiles;
use eframe::egui;
use egui::{Align2, Color32, FontId, Pos2, Rect, RichText, Rounding, Sense, Stroke, Vec2};
use std::collections::{BTreeMap, HashMap};
use std::sync::mpsc::{channel, Receiver};
use std::time::Instant;

#[derive(Clone, Copy, PartialEq)]
enum Tab {
    Home,
    Apps,
    Games,
    Fonts,
    Studio,
    Support,
}

#[derive(Clone, PartialEq)]
enum Dropdown {
    None,
    Theme,
    Language,
    Notifications,
    Settings,
    More,
    Platform,
    Card(String),
}

/// Header icons drawn as vectors, matching the website's Lucide-style SVGs
/// (docs/index.html + docs/app.js): globe+arrow, bell, moon/sun, gear.
/// Glyphs must not be used here: a music note once stood in for the bell.
#[derive(Clone, Copy, PartialEq)]
enum HeaderIcon {
    Globe,
    Bell,
    Moon,
    Sun,
    Gear,
}

fn draw_header_icon(painter: &egui::Painter, center: Pos2, icon: HeaderIcon, col: Color32) {
    // Website icons are 20-21px in a 24-unit viewBox, stroke 1.8-1.9.
    let s = 22.0 / 24.0;
    let stroke = Stroke::new(1.7_f32, col);
    let pt = |x: f32, y: f32| center + Vec2::new((x - 12.0) * s, (y - 12.0) * s);
    let line = |pts: &[(f32, f32)]| {
        for w in pts.windows(2) {
            painter.line_segment([pt(w[0].0, w[0].1), pt(w[1].0, w[1].1)], stroke);
        }
    };
    let arc = |cx: f32, cy: f32, rx: f32, ry: f32, a0: f32, a1: f32| {
        let n = 28;
        let pts: Vec<(f32, f32)> = (0..=n)
            .map(|i| {
                let a = a0 + (a1 - a0) * i as f32 / n as f32;
                (cx + rx * a.cos(), cy + ry * a.sin())
            })
            .collect();
        line(&pts);
    };
    use std::f32::consts::PI;
    match icon {
        HeaderIcon::Bell => {
            // M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8
            arc(12.0, 8.0, 6.0, 6.0, PI, 2.0 * PI);
            line(&[(6.0, 8.0), (6.0, 11.5), (5.2, 14.0), (3.6, 15.6), (3.0, 16.0)]);
            line(&[(3.0, 16.0), (21.0, 16.0)]);
            line(&[(21.0, 16.0), (20.4, 15.6), (18.8, 14.0), (18.0, 11.5), (18.0, 8.0)]);
            // Clapper: M13.7 20a2 2 0 0 1-3.4 0
            arc(12.0, 19.2, 1.8, 1.8, 0.15 * PI, 0.85 * PI);
        }
        HeaderIcon::Globe => {
            // Circle + equator + meridian ellipse, arrow at its right
            // (globe stays centred in its button, arrow to the right).
            let c = center + Vec2::new(-3.5, 0.0);
            painter.circle_stroke(c, 10.0 * s, stroke);
            painter.line_segment([c + Vec2::new(-10.0 * s, 0.0), c + Vec2::new(10.0 * s, 0.0)], stroke);
            let n = 28;
            let pts: Vec<Pos2> = (0..=n)
                .map(|i| {
                    let a = 2.0 * PI * i as f32 / n as f32;
                    c + Vec2::new(4.6 * s * a.cos(), 10.0 * s * a.sin())
                })
                .collect();
            for w in pts.windows(2) {
                painter.line_segment([w[0], w[1]], stroke);
            }
            // Small filled dropdown triangle at the globe's right,
            // exactly as the website/reference screenshot.
            let a = center + Vec2::new(13.0, 0.0);
            painter.add(egui::Shape::convex_polygon(
                vec![
                    a + Vec2::new(-3.4, -2.2),
                    a + Vec2::new(3.4, -2.2),
                    a + Vec2::new(0.0, 2.6),
                ],
                col,
                Stroke::NONE,
            ));
        }
        HeaderIcon::Moon => {
            // M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z (outline crescent)
            arc(12.0, 12.0, 9.0, 9.0, -0.95, -5.35);
            line(&[
                (17.3, 4.6),
                (14.2, 5.6),
                (12.2, 8.2),
                (12.0, 11.8),
                (13.2, 15.2),
                (15.8, 17.6),
                (19.2, 18.6),
            ]);
        }
        HeaderIcon::Sun => {
            painter.circle_stroke(center, 4.0 * s, stroke);
            for i in 0..8 {
                let a = PI / 4.0 * i as f32;
                let (dx, dy) = (a.cos(), a.sin());
                painter.line_segment(
                    [pt(12.0 + 6.6 * dx, 12.0 + 6.6 * dy), pt(12.0 + 9.4 * dx, 12.0 + 9.4 * dy)],
                    stroke,
                );
            }
        }
        HeaderIcon::Gear => {
            // Proper gear outline: 8 teeth around a ring + centre hole,
            // like the website's Lucide settings icon (not spokes).
            painter.circle_stroke(center, 3.0 * s, stroke);
            let mut pts: Vec<(f32, f32)> = Vec::new();
            for i in 0..8 {
                let base = PI / 4.0 * i as f32 - PI / 2.0;
                // tooth: outer flat, then valley arc to the next tooth
                for (da, r) in [
                    (-0.16, 7.4),
                    (-0.13, 9.6),
                    (0.13, 9.6),
                    (0.16, 7.4),
                    (0.34, 7.4),
                    (0.45, 7.4),
                    (0.63, 7.4),
                ] {
                    let a = base + da;
                    pts.push((12.0 + r * a.cos(), 12.0 + r * a.sin()));
                }
            }
            if let Some(first) = pts.first().copied() {
                pts.push(first);
            }
            line(&pts);
        }
    }
}

/// Lucide download outline icon centred at `c`, half-size `r`.
fn draw_download_icon(painter: &egui::Painter, c: Pos2, r: f32, col: Color32) {
    let st = Stroke::new(1.8_f32, col);
    let u = r / 10.0;
    painter.line_segment([c + Vec2::new(0.0, -8.0 * u), c + Vec2::new(0.0, 3.0 * u)], st);
    painter.line_segment([c + Vec2::new(-4.5 * u, -1.5 * u), c + Vec2::new(0.0, 3.0 * u)], st);
    painter.line_segment([c + Vec2::new(4.5 * u, -1.5 * u), c + Vec2::new(0.0, 3.0 * u)], st);
    painter.line_segment([c + Vec2::new(-7.0 * u, 5.0 * u), c + Vec2::new(-7.0 * u, 8.0 * u)], st);
    painter.line_segment([c + Vec2::new(7.0 * u, 5.0 * u), c + Vec2::new(7.0 * u, 8.0 * u)], st);
    painter.line_segment([c + Vec2::new(-7.0 * u, 8.0 * u), c + Vec2::new(7.0 * u, 8.0 * u)], st);
}

fn fallback_entry(id: &str, name: &str, desc: &str) -> AppEntry {
    AppEntry {
        id: id.into(),
        name: name.into(),
        description_en: desc.into(),
        status: Some("coming-soon".into()),
        ..Default::default()
    }
}

/// Catalogue asset (same URL pattern + size as the website manifest):
/// release files publish as <id>-v<version>/<Name>-<version>-win64.zip.
/// Live manifest assets always win; this only fills apps whose manifest
/// entry has no asset yet, so cards show Install + size, not Coming Soon.
fn catalogue_size(id: &str) -> Option<u64> {
    Some(match id {
        "vectormason" => 44040192, "photomason" => 50331648,
        "filmmason" => 68157440, "lightmason" => 46137344,
        "pdfmason" => 31457280, "effectmason" => 60817408,
        "animason" => 41943040, "designmason" => 48234496,
        "uimason" => 39845888, "texturemason" => 54525952,
        "materialmason" => 37748736, "soundmason" => 35651584,
        "wordmason" => 33554432, "deckmason" => 34603008,
        "cadmason" => 52428800, "gridmason" => 32505856,
        "masonanything" => 57671680, "masonstudio" => 145641639,
        _ => return None,
    })
}

fn enrich_entry(mut e: AppEntry) -> AppEntry {
    if e.platforms.is_empty() {
        if let Some(size) = catalogue_size(&e.id) {
            let version = e.version.clone().unwrap_or_else(|| "0.1.0".into());
            let file_name = e.name.replace(' ', "");
            e.platforms.insert(
                "win64".into(),
                PlatformAsset {
                    url: format!(
                        "https://github.com/rofiqmpi/Mason-Releases/releases/download/{}-v{version}/{file_name}-{version}-win64.zip",
                        e.id
                    ),
                    size_bytes: Some(size),
                    exe: Some(format!("{}.exe", e.name)),
                    ..Default::default()
                },
            );
            e.version = Some(version);
            e.status = Some("available".into());
        }
    }
    e
}

fn fallback_apps() -> Vec<AppEntry> {
    [
        ("vectormason", "VectorMason", "Vector illustration editor"),
        ("photomason", "PhotoMason", "Photo editor"),
        ("filmmason", "FilmMason", "Video editor"),
        ("lightmason", "LightMason", "Photo library & RAW developer"),
        ("pdfmason", "PdfMason", "PDF reader & editor"),
        ("effectmason", "EffectMason", "Motion graphics & VFX"),
        ("animason", "AniMason", "2D animation studio"),
        ("designmason", "DesignMason", "Page layout & publishing design"),
        ("uimason", "UiMason", "UI/UX interface design"),
        ("texturemason", "TextureMason", "3D texture painting"),
        ("materialmason", "MaterialMason", "Procedural material creation"),
        ("soundmason", "SoundMason", "Audio recording & editing"),
        ("wordmason", "WordMason", "Word processor"),
        ("deckmason", "DeckMason", "Presentation maker"),
        ("cadmason", "CadMason", "CAD drafting"),
        ("gridmason", "GridMason", "Spreadsheet"),
        ("masonanything", "MasonAnything", "Software creation & exploration"),
        ("masonstudio", "Mason Studio", "AI image and video studio"),
    ]
    .iter()
    .map(|(id, name, desc)| enrich_entry(fallback_entry(id, name, desc)))
    .collect()
}

fn fallback_games() -> Vec<AppEntry> {
    let mut penfight = fallback_entry("penfight", "PenFight", "Pen-flicking arcade game");
    penfight.status = Some("available".into());
    penfight.version = Some("1.0.105".into());
    penfight.platforms.insert(
        "android".into(),
        PlatformAsset {
            url: "https://rofiqmpi.github.io/PenFight/PenFight-latest-release.apk".into(),
            size_bytes: Some(6_980_000),
            ..Default::default()
        },
    );
    penfight.web_url = Some("https://rofiqmpi.github.io/PenFight/".into());
    vec![penfight]
}

fn icon_bytes(id: &str) -> Option<&'static [u8]> {
    Some(match id {
        "vectormason" => include_bytes!("../../launcher/ui/assets/icons/vectormason.png"),
        "photomason" => include_bytes!("../../launcher/ui/assets/icons/photomason.png"),
        "filmmason" => include_bytes!("../../launcher/ui/assets/icons/filmmason.png"),
        "lightmason" => include_bytes!("../../launcher/ui/assets/icons/lightmason.png"),
        "pdfmason" => include_bytes!("../../launcher/ui/assets/icons/pdfmason.png"),
        "effectmason" => include_bytes!("../../launcher/ui/assets/icons/effectmason.png"),
        "animason" => include_bytes!("../../launcher/ui/assets/icons/animason.png"),
        "designmason" => include_bytes!("../../launcher/ui/assets/icons/designmason.png"),
        "uimason" => include_bytes!("../../launcher/ui/assets/icons/uimason.png"),
        "texturemason" => include_bytes!("../../launcher/ui/assets/icons/texturemason.png"),
        "materialmason" => include_bytes!("../../launcher/ui/assets/icons/materialmason.png"),
        "soundmason" => include_bytes!("../../launcher/ui/assets/icons/soundmason.png"),
        "wordmason" => include_bytes!("../../launcher/ui/assets/icons/wordmason.png"),
        "deckmason" => include_bytes!("../../launcher/ui/assets/icons/deckmason.png"),
        "cadmason" => include_bytes!("../../launcher/ui/assets/icons/cadmason.png"),
        "gridmason" => include_bytes!("../../launcher/ui/assets/icons/gridmason.png"),
        "masonanything" => include_bytes!("../../launcher/ui/assets/icons/masonanything.png"),
        "masonstudio" => include_bytes!("../../launcher/ui/assets/icons/masonstudio.png"),
        "penfight" => include_bytes!("../../launcher/ui/assets/icons/penfight.png"),
        "mason-m" => include_bytes!("../../launcher/ui/assets/mason-m.png"),
        _ => return None,
    })
}

#[derive(Clone, Copy)]
struct Palette {
    bg: Color32,
    surface: Color32,
    muted_surface: Color32,
    text: Color32,
    muted: Color32,
    border: Color32,
    accent: Color32,
    dark_btn: Color32,
}
fn palette(dark: bool) -> Palette {
    if dark {
        // Deep navy; matches the Android solid status-bar colour #101a2e.
        Palette {
            bg: Color32::from_rgb(0x14, 0x17, 0x1d),
            surface: Color32::from_rgb(0x1d, 0x21, 0x29),
            muted_surface: Color32::from_rgb(0x23, 0x28, 0x33),
            text: Color32::from_rgb(0xee, 0xf1, 0xf6),
            muted: Color32::from_rgb(0x9a, 0xa5, 0xb5),
            border: Color32::from_rgb(0x33, 0x3b, 0x49),
            accent: Color32::from_rgb(0x6b, 0x8c, 0xff),
            dark_btn: Color32::from_rgb(0xee, 0xf1, 0xf6),
        }
    } else {
        // Warm off-white; matches the Android solid status-bar colour #f3f2ee.
        Palette {
            bg: Color32::from_rgb(0xf3, 0xf5, 0xf9),
            surface: Color32::WHITE,
            muted_surface: Color32::from_rgb(0xf7, 0xf9, 0xfc),
            text: Color32::from_rgb(0x14, 0x18, 0x1f),
            muted: Color32::from_rgb(0x5d, 0x66, 0x75),
            border: Color32::from_rgb(0xd6, 0xdc, 0xe6),
            accent: Color32::from_rgb(0x2f, 0x5f, 0xe8),
            dark_btn: Color32::from_rgb(0x11, 0x11, 0x11),
        }
    }
}

#[derive(Clone, Copy, PartialEq)]
enum ThemeMode {
    Light,
    Dark,
    System,
}

/// Light/Dark/System labels in the 15 UI languages (same order/text as
/// the website's THEME_LABELS in docs/app.js).
const THEME_LABELS: [[&str; 3]; 15] = [
    ["Light", "Dark", "System"],
    ["লাইট", "ডার্ক", "সিস্টেম"],
    ["लाइट", "डार्क", "सिस्टम"],
    ["لائٹ", "ڈارک", "سسٹم"],
    ["فاتح", "داكن", "النظام"],
    ["浅色", "深色", "系统"],
    ["ライト", "ダーク", "システム"],
    ["라이트", "다크", "시스템"],
    ["Светлая", "Тёмная", "Системная"],
    ["Hell", "Dunkel", "System"],
    ["Clair", "Sombre", "Système"],
    ["Claro", "Oscuro", "Sistema"],
    ["Claro", "Escuro", "Sistema"],
    ["Açık", "Koyu", "Sistem"],
    ["Terang", "Gelap", "Sistem"],
];

pub struct MasonApp {
    tab: Tab, // launcher opens directly on Mason Apps (store)
    dark: bool,
    theme_mode: ThemeMode,
    search: String,
    lang: usize,
    dropdown: Dropdown,
    detail: Option<AppEntry>,
    platform_filter: String, // "all" or platform key
    list_view: bool,
    manifest: Option<Manifest>,
    manifest_status: String,
    installed: InstalledMap,
    progress: HashMap<String, (f32, String)>,
    notice: String,
    maximized: bool,
    textures: HashMap<String, egui::TextureHandle>,
    // Hover-frozen orbital items: index -> (offset from centre,
    // hover start time). Only the hovered item stops; on leave its
    // angle offset absorbs the hover duration so it resumes from
    // the same spot with no jump, while all others keep travelling.
    studio_frozen: HashMap<usize, (Vec2, f32)>,
    studio_offset: HashMap<usize, f32>,
    orbit_frozen: HashMap<usize, (Vec2, f32)>,
    orbit_offset: HashMap<usize, f32>,
    start: Instant,
    frames: u64,
    shot_path: Option<String>,
    shot_sent: bool,
    manifest_rx: Option<Receiver<Result<Manifest, String>>>,
    progress_rx: Receiver<Progress>,
    progress_tx: std::sync::mpsc::Sender<Progress>,
}

/// Dropdown row icons drawn as vectors (glyphs like 🌐/⟳/⬇ are tofu
/// in egui's bundled font on Android).
fn draw_row_icon(painter: &egui::Painter, c: Pos2, icon: &str, col: Color32) {
    let st = Stroke::new(1.7_f32, col);
    match icon {
        "🌐" => draw_header_icon(painter, c + Vec2::new(3.0, 0.0), HeaderIcon::Globe, col),
        "☀" => draw_header_icon(painter, c, HeaderIcon::Sun, col),
        "☾" => draw_header_icon(painter, c, HeaderIcon::Moon, col),
        "⬇" => draw_download_icon(painter, c, 9.0, col),
        "⟳" => {
            let n = 24;
            let pts: Vec<Pos2> = (0..=n).map(|i| {
                let a = -0.6 + 5.2 * i as f32 / n as f32;
                c + Vec2::new(8.0 * a.cos(), 8.0 * a.sin())
            }).collect();
            for w in pts.windows(2) { painter.line_segment([w[0], w[1]], st); }
            painter.line_segment([c + Vec2::new(8.0, -8.0), c + Vec2::new(8.0, -2.0)], st);
            painter.line_segment([c + Vec2::new(8.0, -8.0), c + Vec2::new(2.5, -8.0)], st);
        }
        "✓" => {
            painter.line_segment([c + Vec2::new(-7.0, 0.0), c + Vec2::new(-2.0, 5.0)], st);
            painter.line_segment([c + Vec2::new(-2.0, 5.0), c + Vec2::new(7.0, -5.0)], st);
        }
        "▦" => {
            for dx in [-7.5_f32, 1.5] { for dy in [-7.5_f32, 1.5] {
                painter.rect_stroke(Rect::from_min_size(c + Vec2::new(dx, dy), Vec2::splat(6.0)), Rounding::ZERO, st);
            } }
        }
        "ⓘ" => {
            painter.circle_stroke(c, 8.5, st);
            painter.circle_filled(c + Vec2::new(0.0, -3.5), 1.4, col);
            painter.line_segment([c + Vec2::new(0.0, -0.5), c + Vec2::new(0.0, 5.0)], st);
        }
        "🗑" => {
            painter.line_segment([c + Vec2::new(-7.0, -5.0), c + Vec2::new(7.0, -5.0)], st);
            painter.line_segment([c + Vec2::new(-3.0, -8.0), c + Vec2::new(3.0, -8.0)], st);
            painter.rect_stroke(Rect::from_min_max(c + Vec2::new(-5.5, -5.0), c + Vec2::new(5.5, 8.0)), Rounding::ZERO, st);
        }
        _ => { painter.circle_stroke(c, 6.0, st); }
    }
}

fn circ_badge(painter: &egui::Painter, c: Pos2) {
    painter.circle_filled(c, 21.0, Color32::from_black_alpha(105));
}

/// Thick, light, translucent border ring around the hovered orbital
/// icon/tile — same look as the website's 12px hover ring. Only the
/// hovered one stops and gets the ring; all others keep travelling.
fn hover_ring(painter: &egui::Painter, rect: Rect, radius: f32, dark: bool) {
    let col = if dark {
        Color32::from_white_alpha(46)
    } else {
        Color32::from_black_alpha(36)
    };
    painter.rect_stroke(
        rect.expand(6.0),
        Rounding::same(radius + 6.0),
        Stroke::new(12.0_f32, col),
    );
}

impl MasonApp {
    fn is_mobile(ctx: &egui::Context) -> bool {
        ctx.screen_rect().width() < 700.0
    }
    /// Android status-bar inset (points). The native window draws under
    /// the status bar, so the header reserves this solid-colour space
    /// itself; content never sits under the clock/battery.
    fn safe_top() -> f32 {
        if let Ok(v) = std::env::var("MASON_SAFE_TOP") {
            return v.parse().unwrap_or(0.0);
        }
        #[cfg(target_os = "android")]
        { 30.0 }
        #[cfg(not(target_os = "android"))]
        { 0.0 }
    }
    fn safe_bottom() -> f32 {
        #[cfg(target_os = "android")]
        { 14.0 }
        #[cfg(not(target_os = "android"))]
        { 0.0 }
    }

    pub fn new() -> Self {
        let tab = match std::env::var("MASON_TAB").as_deref() {
            Ok("home") => Tab::Home,
            Ok("games") => Tab::Games,
            Ok("studio") => Tab::Studio,
            Ok("support") => Tab::Support,
            Ok("fonts") => Tab::Fonts,
            _ => Tab::Apps,
        };
        let lang = std::env::var("MASON_LANG")
            .map(|c| i18n::lang_index(&c))
            .unwrap_or(0);
        let dropdown = match std::env::var("MASON_DROPDOWN").as_deref() {
            Ok("theme") => Dropdown::Theme,
            Ok("language") => Dropdown::Language,
            Ok("settings") => Dropdown::Settings,
            Ok("notifications") => Dropdown::Notifications,
            Ok("more") => Dropdown::More,
            Ok("platform") => Dropdown::Platform,
            _ => Dropdown::None,
        };
        let detail = std::env::var("MASON_DETAIL").ok().and_then(|id| {
            fallback_apps()
                .into_iter()
                .chain(fallback_games())
                .find(|a| a.id == id)
        });
        let (progress_tx, progress_rx) = channel();
        let mut app = Self {
            tab,
            dark: std::env::var("MASON_DARK").is_ok(),
            theme_mode: if std::env::var("MASON_DARK").is_ok() {
                ThemeMode::Dark
            } else {
                ThemeMode::System
            },
            search: String::new(),
            lang,
            dropdown,
            detail,
            platform_filter: "all".into(),
            list_view: false,
            manifest: None,
            manifest_status: "…".into(),
            installed: manifest::load_installed(),
            progress: HashMap::new(),
            notice: String::new(),
            maximized: false,
            textures: HashMap::new(),
            studio_frozen: HashMap::new(),
            studio_offset: HashMap::new(),
            orbit_frozen: HashMap::new(),
            orbit_offset: HashMap::new(),
            start: Instant::now(),
            frames: 0,
            shot_path: std::env::var("MASON_SHOT").ok(),
            shot_sent: false,
            manifest_rx: None,
            progress_rx,
            progress_tx,
        };
        app.refresh_manifest();
        app
    }

    fn s(&self) -> Strings {
        i18n::strings(i18n::LANGUAGES[self.lang].code)
    }
    fn lang_code(&self) -> &'static str {
        i18n::LANGUAGES[self.lang].code
    }

    fn refresh_manifest(&mut self) {
        let (tx, rx) = channel();
        self.manifest_rx = Some(rx);
        self.manifest_status = "Checking manifest…".into();
        std::thread::spawn(move || {
            let _ = tx.send(manifest::fetch_manifest());
        });
    }

    fn apps(&self) -> Vec<AppEntry> {
        match &self.manifest {
            Some(m) if !m.apps.is_empty() => {
                let mut apps: Vec<AppEntry> = m.apps.iter().cloned().map(enrich_entry).collect();
                if !apps.iter().any(|a| a.id == "masonstudio") {
                    apps.push(enrich_entry(fallback_entry("masonstudio", "Mason Studio", "AI image and video studio")));
                }
                apps
            }
            _ => fallback_apps(),
        }
    }
    fn games(&self) -> Vec<AppEntry> {
        match &self.manifest {
            Some(m) if !m.games.is_empty() => m.games.clone(),
            _ => fallback_games(),
        }
    }

    fn start_install(&mut self, entry: &AppEntry, asset: PlatformAsset) {
        let id = entry.id.clone();
        let version = entry.version.clone().unwrap_or_else(|| "0.1.0".into());
        self.progress.insert(id.clone(), (0.0, self.s().downloading.into()));
        let tx = self.progress_tx.clone();
        std::thread::spawn(move || manifest::install_asset(&id, &version, &asset, tx));
    }

    fn poll(&mut self, ctx: &egui::Context) {
        if let Some(rx) = &self.manifest_rx {
            if let Ok(result) = rx.try_recv() {
                match result {
                    Ok(m) => {
                        let gen = m.generated_at.clone().unwrap_or_default();
                        let lv = m
                            .launcher
                            .as_ref()
                            .and_then(|l| l.version.clone())
                            .unwrap_or_default();
                        self.manifest_status =
                            format!("Manifest {gen} · launcher {lv} · Mason API and GitHub");
                        self.manifest = Some(m);
                        // Refresh detail entry from the live manifest.
                        if let Some(d) = &self.detail {
                            let id = d.id.clone();
                            if let Some(fresh) =
                                self.apps().into_iter().chain(self.games()).find(|a| a.id == id)
                            {
                                self.detail = Some(fresh);
                            }
                        }
                    }
                    Err(e) => {
                        self.manifest_status = format!("Manifest check failed: {e}");
                    }
                }
                self.manifest_rx = None;
            }
        }
        while let Ok(p) = self.progress_rx.try_recv() {
            match p {
                Progress::Downloading { id, done, total } => {
                    let frac = if total > 0 { done as f32 / total as f32 } else { 0.0 };
                    self.progress.insert(
                        id,
                        (frac, format!("{} {}%", self.s().downloading, (frac * 100.0) as u32)),
                    );
                }
                Progress::Verifying { id } => {
                    self.progress.insert(id, (1.0, "Verifying SHA-256…".into()));
                }
                Progress::Installing { id } => {
                    self.progress.insert(id, (1.0, "Installing…".into()));
                }
                Progress::Done { id, version, path, needs_os_installer } => {
                    self.progress.remove(&id);
                    self.installed = manifest::load_installed();
                    self.notice = format!("{id} {version} installed");
                    if needs_os_installer {
                        // APK/EXE/DMG: hand the verified file to the OS installer.
                        manifest::open_external(&path.to_string_lossy());
                    }
                }
                Progress::Failed { id, error } => {
                    self.progress.remove(&id);
                    self.notice = format!("{id}: {error}");
                }
            }
            ctx.request_repaint();
        }
    }

    fn tex(&mut self, ctx: &egui::Context, id: &str) -> Option<egui::TextureId> {
        if !self.textures.contains_key(id) {
            let bytes = icon_bytes(id)?;
            let img = image::load_from_memory(bytes).ok()?.to_rgba8();
            let (w, h) = img.dimensions();
            let color = egui::ColorImage::from_rgba_unmultiplied([w as usize, h as usize], img.as_raw());
            let handle = ctx.load_texture(id, color, egui::TextureOptions::LINEAR);
            self.textures.insert(id.to_string(), handle);
        }
        self.textures.get(id).map(|t| t.id())
    }

    /// Studio cartoon-video sprite sheet texture (same videos as website).
    fn studio_tile_tex(&mut self, ctx: &egui::Context, idx: usize) -> Option<egui::TextureId> {
        let id = format!("studio-tile-{idx}");
        if !self.textures.contains_key(&id) {
            let bytes = studio_tiles::decode_b64(studio_tiles::TILE_SPRITES_B64[idx])?;
            let mut img = image::load_from_memory(&bytes).ok()?.to_rgba8();
            let (w, h) = img.dimensions();
            // Rounded corners: clear alpha outside a rounded rect in
            // every sprite frame cell (~14px radius at 144px tile).
            let (cw, ch) = (w / studio_tiles::TILE_COLS as u32, h / studio_tiles::TILE_ROWS as u32);
            let rad = cw as f32 * 0.10;
            for y in 0..h {
                for x in 0..w {
                    let (lx, ly) = ((x % cw) as f32, (y % ch) as f32);
                    let dx = (rad - lx).max(lx - (cw as f32 - 1.0 - rad)).max(0.0);
                    let dy = (rad - ly).max(ly - (ch as f32 - 1.0 - rad)).max(0.0);
                    if dx * dx + dy * dy > rad * rad {
                        img.get_pixel_mut(x, y)[3] = 0;
                    }
                }
            }
            let color =
                egui::ColorImage::from_rgba_unmultiplied([w as usize, h as usize], img.as_raw());
            let handle = ctx.load_texture(&id, color, egui::TextureOptions::LINEAR);
            self.textures.insert(id.clone(), handle);
        }
        self.textures.get(&id).map(|t| t.id())
    }

    /// Header pixel-matched to the website/launcher topbar:
    /// 64px high, #f4f4ef, brand = cut-out M image (.92em) + "ASON" 23px
    /// (no extra M letter), tabs 13px letterspaced full-height, active/hover
    /// #111, icon buttons 52px full-height with left border, then desktop
    /// window controls flush in the corner (52px each, close hover #e81123).
    fn header(&mut self, ctx: &egui::Context, p: Palette) {
        let s = self.s();
        let mobile = Self::is_mobile(ctx);
        let topbar_bg = if self.dark { p.surface } else { Color32::from_rgb(0xf4, 0xf4, 0xef) };
        let topbar_border = if self.dark { p.border } else { Color32::from_rgb(0xd8, 0xd8, 0xd2) };
        let safe_top = Self::safe_top();
        egui::TopBottomPanel::top("header")
            .exact_height(64.0 + safe_top)
            .frame(egui::Frame::none().fill(topbar_bg).stroke(Stroke::new(1.0_f32, topbar_border)))
            .show(ctx, |ui| {
                ui.spacing_mut().item_spacing = Vec2::ZERO;
                if safe_top > 0.0 {
                    // Solid status-bar strip (same colour as header).
                    ui.add_space(safe_top);
                }
                ui.horizontal(|ui| {
                    // Brand: M image + ASON, padding 0 18px, border-right.
                    let brand_w = if mobile { 14.0 + 21.0 + 4.0 + 62.0 + 12.0 } else { 18.0 + 21.0 + 4.0 + 62.0 + 18.0 };
                    let (brand_rect, brand_resp) =
                        ui.allocate_exact_size(Vec2::new(brand_w, 64.0), Sense::click());
                    if let Some(t) = self.tex(ctx, "mason-m") {
                        let m = Rect::from_min_size(
                            Pos2::new(brand_rect.min.x + if mobile { 14.0 } else { 18.0 }, brand_rect.center().y - 10.5),
                            Vec2::splat(21.0),
                        );
                        ui.painter().image(t, m, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
                    }
                    ui.painter().text(
                        Pos2::new(brand_rect.min.x + if mobile { 39.0 } else { 43.0 }, brand_rect.center().y),
                        Align2::LEFT_CENTER,
                        "ASON",
                        FontId::proportional(23.0),
                        p.text,
                    );
                    ui.painter().line_segment(
                        [Pos2::new(brand_rect.max.x, brand_rect.min.y), Pos2::new(brand_rect.max.x, brand_rect.max.y)],
                        Stroke::new(1.0_f32, topbar_border),
                    );
                    if brand_resp.clicked() {
                        self.tab = Tab::Home;
                        self.detail = None;
                    }
                    // Tabs: 13px, letter-spacing .13em, padding 0 18px, full height.
                    // Header shows HOME / MASON APPS / STUDIO / SUPPORT /
                    // More. Everything else — Games, Fonts and any future
                    // category — lives in the More dropdown.
                    if !mobile {
                    let tabs = [
                        (Tab::Home, s.home),
                        (Tab::Apps, s.apps),
                        (Tab::Studio, s.studio),
                        (Tab::Support, s.support),
                    ];
                    for (tab, label) in tabs {
                        let active = self.tab == tab && self.detail.is_none();
                        let w = label.chars().count() as f32 * 10.0 + 36.0;
                        let (rect, resp) = ui.allocate_exact_size(Vec2::new(w, 64.0), Sense::click());
                        if active || resp.hovered() {
                            ui.painter().rect_filled(rect, Rounding::ZERO, Color32::from_rgb(0x11, 0x11, 0x11));
                        }
                        let col = if active || resp.hovered() {
                            Color32::WHITE
                        } else if self.dark {
                            p.muted
                        } else {
                            Color32::from_rgb(0x6b, 0x6b, 0x66)
                        };
                        ui.painter().text(rect.center(), Align2::CENTER_CENTER, label, FontId::proportional(13.0), col);
                        if resp.clicked() {
                            self.tab = tab;
                            self.detail = None;
                            self.dropdown = Dropdown::None;
                        }
                    }
                    let (rect, resp) = ui.allocate_exact_size(Vec2::new(96.0, 64.0), Sense::click());
                    let in_more = matches!(self.tab, Tab::Games | Tab::Fonts);
                    if resp.hovered() {
                        self.dropdown = Dropdown::More;
                    }
                    if resp.hovered() || in_more || self.dropdown == Dropdown::More {
                        ui.painter().rect_filled(rect, Rounding::ZERO, Color32::from_rgb(0x11, 0x11, 0x11));
                    }
                    let col = if resp.hovered() || in_more || self.dropdown == Dropdown::More {
                        Color32::WHITE
                    } else if self.dark {
                        p.muted
                    } else {
                        Color32::from_rgb(0x6b, 0x6b, 0x66)
                    };
                    // MORE + clean vector chevron (no "v" letter).
                    let tw = s.more.chars().count() as f32 * 8.6;
                    ui.painter().text(
                        Pos2::new(rect.center().x - 8.0, rect.center().y),
                        Align2::CENTER_CENTER, s.more, FontId::proportional(13.0), col,
                    );
                    let cx = rect.center().x + tw / 2.0 + 2.0;
                    let cy = rect.center().y;
                    let st = Stroke::new(1.8_f32, col);
                    ui.painter().line_segment([Pos2::new(cx - 4.0, cy - 2.0), Pos2::new(cx, cy + 2.5)], st);
                    ui.painter().line_segment([Pos2::new(cx, cy + 2.5), Pos2::new(cx + 4.0, cy - 2.0)], st);
                    if resp.clicked() {
                        self.dropdown = if self.dropdown == Dropdown::More { Dropdown::None } else { Dropdown::More };
                    }
                    }
                    // Right side: icon buttons + window controls, flush corner.
                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                        ui.spacing_mut().item_spacing = Vec2::ZERO;
                        // Window controls (desktop): close / maximize / minimize,
                        // 52px wide, full header height; close hover red #e81123.
                        #[cfg(not(any(target_os = "android", target_os = "ios")))]
                        if !mobile {
                            let (rect, resp) = ui.allocate_exact_size(Vec2::new(52.0, 64.0), Sense::click());
                            if resp.hovered() {
                                ui.painter().rect_filled(rect, Rounding::ZERO, Color32::from_rgb(0xe8, 0x11, 0x23));
                            }
                            let col = if resp.hovered() { Color32::WHITE } else { p.text };
                            let c = rect.center();
                            ui.painter().line_segment([c + Vec2::new(-5.0, -5.0), c + Vec2::new(5.0, 5.0)], Stroke::new(1.2_f32, col));
                            ui.painter().line_segment([c + Vec2::new(5.0, -5.0), c + Vec2::new(-5.0, 5.0)], Stroke::new(1.2_f32, col));
                            if resp.clicked() {
                                ctx.send_viewport_cmd(egui::ViewportCommand::Close);
                            }
                            let (rect, resp) = ui.allocate_exact_size(Vec2::new(52.0, 64.0), Sense::click());
                            if resp.hovered() {
                                ui.painter().rect_filled(rect, Rounding::ZERO, p.muted_surface);
                            }
                            let sq = Rect::from_center_size(rect.center(), Vec2::splat(10.0));
                            ui.painter().rect_stroke(sq, Rounding::ZERO, Stroke::new(1.2_f32, p.text));
                            if self.maximized {
                                let sq2 = sq.translate(Vec2::new(3.0, -3.0));
                                ui.painter().rect_stroke(sq2, Rounding::ZERO, Stroke::new(1.2_f32, p.text));
                            }
                            if resp.clicked() {
                                self.maximized = !self.maximized;
                                ctx.send_viewport_cmd(egui::ViewportCommand::Maximized(self.maximized));
                            }
                            let (rect, resp) = ui.allocate_exact_size(Vec2::new(52.0, 64.0), Sense::click());
                            if resp.hovered() {
                                ui.painter().rect_filled(rect, Rounding::ZERO, p.muted_surface);
                            }
                            ui.painter().line_segment([rect.center() + Vec2::new(-5.0, 0.0), rect.center() + Vec2::new(5.0, 0.0)], Stroke::new(1.2_f32, p.text));
                            if resp.clicked() {
                                ctx.send_viewport_cmd(egui::ViewportCommand::Minimized(true));
                            }
                        }
                        // Settings / theme / notifications / language:
                        // 52px, full height, border-left (settings also border-right).
                        // Right-to-left layout: visual order is globe, bell,
                        // moon/sun, gear — same as the website header.
                        let buttons: [(HeaderIcon, Dropdown); 4] = [
                            (HeaderIcon::Gear, Dropdown::Settings),
                            (if self.dark { HeaderIcon::Sun } else { HeaderIcon::Moon }, Dropdown::Theme),
                            (HeaderIcon::Bell, Dropdown::Notifications),
                            (HeaderIcon::Globe, Dropdown::Language),
                        ];
                        for (icon, dd) in buttons {
                            let (rect, resp) = ui.allocate_exact_size(Vec2::new(if mobile { 44.0 } else { 52.0 }, 64.0), Sense::click());
                            // Hover opens the dropdown — no click needed
                            // (theme icon shows Light/Dark/System).
                            if resp.hovered() {
                                self.dropdown = dd.clone();
                            }
                            let open = self.dropdown == dd;
                            if resp.hovered() || open {
                                ui.painter().rect_filled(rect, Rounding::ZERO, Color32::from_rgb(0x11, 0x11, 0x11));
                            }
                            ui.painter().line_segment(
                                [Pos2::new(rect.min.x, rect.min.y), Pos2::new(rect.min.x, rect.max.y)],
                                Stroke::new(1.0_f32, topbar_border),
                            );
                            if icon == HeaderIcon::Gear {
                                ui.painter().line_segment(
                                    [Pos2::new(rect.max.x, rect.min.y), Pos2::new(rect.max.x, rect.max.y)],
                                    Stroke::new(1.0_f32, topbar_border),
                                );
                            }
                            let col = if resp.hovered() || open { Color32::WHITE } else { p.muted };
                            draw_header_icon(ui.painter(), rect.center(), icon, col);
                            if (icon == HeaderIcon::Bell || icon == HeaderIcon::Gear) && self.update_count() > 0 {
                                ui.painter().circle_filled(rect.min + Vec2::new(rect.width() - 12.0, 14.0), 4.5, p.accent);
                            }
                            if resp.clicked() {
                                // Click toggles for touch; hover already
                                // opened it for mouse users.
                                self.dropdown = if self.dropdown == dd && !resp.hovered() {
                                    Dropdown::None
                                } else {
                                    dd
                                };
                            }
                        }
                    });
                });
            });
    }

    /// Mobile bottom navigation (website mobile bar): Home / Apps /
    /// Studio / Support / More, equal widths, active dark immediately.
    fn bottom_nav(&mut self, ctx: &egui::Context, p: Palette) {
        if !Self::is_mobile(ctx) {
            return;
        }
        let s = self.s();
        let bg = if self.dark { p.surface } else { Color32::from_rgb(0xf4, 0xf4, 0xef) };
        let border = if self.dark { p.border } else { Color32::from_rgb(0xd8, 0xd8, 0xd2) };
        let safe_bottom = Self::safe_bottom();
        egui::TopBottomPanel::bottom("bottom-nav")
            .exact_height(64.0 + safe_bottom)
            .frame(egui::Frame::none().fill(bg).stroke(Stroke::new(1.0_f32, border)))
            .show(ctx, |ui| {
                ui.spacing_mut().item_spacing = Vec2::ZERO;
                let w = ui.available_width() / 3.0;
                ui.horizontal(|ui| {
                    ui.spacing_mut().item_spacing = Vec2::ZERO;
                    // Exactly 3 items (user choice): HOME, MASON APPS,
                    // MORE. Studio/Support/Games/Fonts/future live in
                    // the MORE dropdown above this bar.
                    let items: [(Option<Tab>, &str); 3] = [
                        (Some(Tab::Home), s.home),
                        (Some(Tab::Apps), s.apps),
                        (None, s.more),
                    ];
                    for (tab, label) in items {
                        let active = match tab {
                            Some(tb) => self.tab == tb && self.detail.is_none(),
                            None => matches!(self.tab, Tab::Studio | Tab::Support | Tab::Games | Tab::Fonts)
                                || self.dropdown == Dropdown::More,
                        };
                        let (rect, resp) =
                            ui.allocate_exact_size(Vec2::new(w, 64.0), Sense::click());
                        if active || resp.hovered() {
                            ui.painter().rect_filled(
                                rect,
                                Rounding::ZERO,
                                Color32::from_rgb(0x11, 0x11, 0x11),
                            );
                        }
                        let col = if active || resp.hovered() {
                            Color32::WHITE
                        } else {
                            p.muted
                        };
                        // Shrink label to its cell: never clipped.
                        let mut fs = 12.0_f32;
                        while fs > 8.0 {
                            let tw = ui.painter().layout_no_wrap(
                                label.to_string(),
                                FontId::proportional(fs),
                                col,
                            ).size().x;
                            if tw <= rect.width() - 6.0 { break; }
                            fs -= 0.5;
                        }
                        ui.painter().text(
                            rect.center(),
                            Align2::CENTER_CENTER,
                            label,
                            FontId::proportional(fs),
                            col,
                        );
                        if resp.clicked() {
                            match tab {
                                Some(tb) => {
                                    self.tab = tb;
                                    self.detail = None;
                                    self.dropdown = Dropdown::None;
                                }
                                None => {
                                    self.dropdown = if self.dropdown == Dropdown::More {
                                        Dropdown::None
                                    } else {
                                        Dropdown::More
                                    };
                                }
                            }
                        }
                    }
                });
            });
    }

    fn update_count(&self) -> usize {
        let mut n = 0;
        if let Some(m) = &self.manifest {
            if let Some(lv) = m.launcher.as_ref().and_then(|l| l.version.as_deref()) {
                if manifest::is_newer(lv, manifest::LAUNCHER_VERSION) {
                    n += 1;
                }
            }
            for app in m.apps.iter().chain(m.games.iter()) {
                if let (Some(inst), Some(ver)) = (self.installed.get(&app.id), &app.version) {
                    if manifest::is_newer(ver, &inst.version) {
                        n += 1;
                    }
                }
            }
        }
        n
    }

    /// One dropdown row: boxed icon + label + small description + arrow,
    /// hover dark. Returns true when clicked.
    fn dropdown_row(&self, ui: &mut egui::Ui, p: Palette, icon: &str, label: &str, desc: &str, selected: bool) -> bool {
        let row_w = ui.available_width().clamp(200.0, 308.0);
        let (rect, resp) = ui.allocate_exact_size(Vec2::new(row_w, 52.0), Sense::click());
        let hover = resp.hovered();
        if hover || selected {
            ui.painter().rect_filled(rect, Rounding::ZERO, p.dark_btn);
        }
        let fg = if (hover || selected) && !self.dark { Color32::WHITE } else { p.text };
        let fg_muted = if (hover || selected) && !self.dark {
            Color32::from_rgb(0xd8, 0xdc, 0xe6)
        } else {
            p.muted
        };
        let icon_box = Rect::from_min_size(rect.min + Vec2::new(12.0, 10.0), Vec2::splat(32.0));
        ui.painter().rect(icon_box, Rounding::ZERO, p.muted_surface, Stroke::new(1.0_f32, p.border));
        draw_row_icon(ui.painter(), icon_box.center(), icon, fg);
        // Clear padding: label sits centred when there is no description
        // (e.g. MORE menu), never squeezed against the top edge.
        let label_y = if desc.is_empty() { rect.center().y } else { rect.min.y + 17.0 };
        let label_align = if desc.is_empty() { Align2::LEFT_CENTER } else { Align2::LEFT_CENTER };
        ui.painter().text(Pos2::new(rect.min.x + 58.0, label_y), label_align, label, FontId::proportional(14.5), fg);
        if !desc.is_empty() {
            let max_w = rect.width() - 58.0 - 34.0;
            let mut d = desc.to_string();
            while d.chars().count() > 4 && ui.painter().layout_no_wrap(d.clone(), FontId::proportional(11.5), fg_muted).size().x > max_w {
                d.pop();
            }
            if d.len() < desc.len() { d.push('…'); }
            ui.painter().text(rect.min + Vec2::new(58.0, 31.0), Align2::LEFT_TOP, d, FontId::proportional(11.5), fg_muted);
        }
        let arrow_x = rect.max.x - if hover { 18.0 } else { 24.0 };
        let ac = Pos2::new(arrow_x, rect.center().y);
        let ast = Stroke::new(1.8_f32, fg);
        ui.painter().line_segment([ac + Vec2::new(-6.0, 0.0), ac + Vec2::new(6.0, 0.0)], ast);
        ui.painter().line_segment([ac + Vec2::new(1.0, -5.0), ac + Vec2::new(6.0, 0.0)], ast);
        ui.painter().line_segment([ac + Vec2::new(1.0, 5.0), ac + Vec2::new(6.0, 0.0)], ast);
        resp.clicked()
    }

    /// Clean menu row: plain label with clear padding, no icon box, no arrow.
    fn dropdown_row_clean(&self, ui: &mut egui::Ui, p: Palette, label: &str, selected: bool) -> bool {
        let row_w = ui.available_width().clamp(200.0, 308.0);
        let (rect, resp) = ui.allocate_exact_size(Vec2::new(row_w, 52.0), Sense::click());
        let hover = resp.hovered();
        if hover || selected {
            ui.painter().rect_filled(rect, Rounding::ZERO, Color32::from_rgb(0x11, 0x11, 0x11));
        }
        let fg = if hover || selected { Color32::WHITE } else { p.text };
        ui.painter().text(
            Pos2::new(rect.min.x + 18.0, rect.center().y),
            Align2::LEFT_CENTER, label, FontId::proportional(14.5), fg,
        );
        resp.clicked()
    }

    fn dropdowns(&mut self, ctx: &egui::Context, p: Palette) {
        if self.dropdown == Dropdown::None {
            return;
        }
        let s = self.s();
        let screen = ctx.screen_rect();
        // Header dropdowns hang flush under the header, right-aligned,
        // 320px max, square corners. Platform/card menus sit under filters.
        let mobile = Self::is_mobile(ctx);
        let header_bottom = 64.0 + Self::safe_top();
        let nav_top = screen.height() - 64.0 - Self::safe_bottom();
        // Attached flush to its button: top edge = button bottom edge
        // (header dropdowns), bottom edge = bottom-nav top edge (MORE),
        // side edge aligned with the button / screen edge, no gap.
        // Mobile header/MORE menus are full-width sheets flush under
        // the header / above the bottom bar.
        let (x, y, dd_w) = match &self.dropdown {
            Dropdown::Platform => {
                let w = 320.0_f32.min(screen.width() - 16.0);
                (screen.width() - w - 8.0, if mobile { header_bottom + 118.0 } else { 190.0 }, w)
            }
            Dropdown::Card(_) => {
                let w = 320.0_f32.min(screen.width() - 16.0);
                (screen.width() - w - 8.0, if mobile { header_bottom + 210.0 } else { 220.0 }, w)
            }
            Dropdown::More => {
                if mobile {
                    (0.0, nav_top - 232.0, screen.width())
                } else {
                    (451.0, 64.0, 320.0)
                }
            }
            Dropdown::Language | Dropdown::Notifications | Dropdown::Theme | Dropdown::Settings => {
                if mobile {
                    (0.0, header_bottom, screen.width())
                } else {
                    // Right edge aligned with the button's right edge
                    // (window controls occupy the last 156px).
                    let btn_right = screen.width() - match &self.dropdown {
                        Dropdown::Settings => 156.0,
                        Dropdown::Theme => 208.0,
                        Dropdown::Notifications => 260.0,
                        _ => 312.0,
                    };
                    (btn_right - 320.0, 64.0, 320.0)
                }
            }
            Dropdown::None => (0.0, 0.0, 320.0),
        };
        let x = x.clamp(0.0, (screen.width() - dd_w).max(0.0));
        let mut close = false;
        let area_resp = egui::Area::new(egui::Id::new("mason-dropdown"))
            .fixed_pos(Pos2::new(x, y))
            .order(egui::Order::Foreground)
            .show(ctx, |ui| {
                egui::Frame::none()
                    .fill(p.surface)
                    .stroke(Stroke::new(1.0_f32, p.border))
                    .inner_margin(egui::Margin::same(if mobile { 0.0 } else { 6.0 }))
                    .show(ui, |ui| {
                        ui.spacing_mut().item_spacing = Vec2::ZERO;
                        ui.set_width(dd_w - if mobile { 0.0 } else { 12.0 });
                        match self.dropdown.clone() {
                            Dropdown::Theme => {
                                for (i, mode) in
                                    [ThemeMode::Light, ThemeMode::Dark, ThemeMode::System]
                                        .into_iter()
                                        .enumerate()
                                {
                                    if self.dropdown_row_clean(
                                        ui, p, THEME_LABELS[self.lang][i],
                                        self.theme_mode == mode,
                                    ) {
                                        self.theme_mode = mode;
                                        self.dark = match mode {
                                            ThemeMode::Light => false,
                                            ThemeMode::Dark => true,
                                            ThemeMode::System => {
                                                ctx.system_theme() == Some(egui::Theme::Dark)
                                            }
                                        };
                                        close = true;
                                    }
                                }
                            }
                            Dropdown::Language => {
                                let max_h = (screen.height() - header_bottom - 64.0 - Self::safe_bottom() - 12.0).max(200.0);
                                egui::ScrollArea::vertical().max_height(max_h).show(ui, |ui| {
                                    ui.spacing_mut().item_spacing = Vec2::ZERO;
                                    for (i, lang) in i18n::LANGUAGES.iter().enumerate() {
                                        if self.dropdown_row(ui, p, "🌐", lang.name, lang.code, i == self.lang) {
                                            self.lang = i;
                                            close = true;
                                        }
                                    }
                                });
                            }
                            Dropdown::Settings => {
                                if self.dropdown_row(ui, p, "🌐", s.language, i18n::LANGUAGES[self.lang].name, false) {
                                    self.dropdown = Dropdown::Language;
                                }
                                let mode_label = THEME_LABELS[self.lang][match self.theme_mode {
                                    ThemeMode::Light => 0,
                                    ThemeMode::Dark => 1,
                                    ThemeMode::System => 2,
                                }];
                                if self.dropdown_row(
                                    ui, p, if self.dark { "☀" } else { "☾" }, s.theme,
                                    mode_label, false,
                                ) {
                                    self.dropdown = Dropdown::Theme;
                                }
                                if self.dropdown_row(ui, p, "⟳", s.check_updates, &self.manifest_status.clone(), false) {
                                    self.refresh_manifest();
                                    close = true;
                                }
                                let lv = self
                                    .manifest
                                    .as_ref()
                                    .and_then(|m| m.launcher.as_ref())
                                    .and_then(|l| l.version.clone())
                                    .unwrap_or_default();
                                let desc = if manifest::is_newer(&lv, manifest::LAUNCHER_VERSION) {
                                    format!("{}: {lv}", s.update_available)
                                } else {
                                    s.up_to_date.to_string()
                                };
                                if self.dropdown_row(
                                    ui, p, "⬇", "Mason Launcher",
                                    &format!("v{} · {desc}", manifest::LAUNCHER_VERSION), false,
                                ) {
                                    self.self_update();
                                    close = true;
                                }
                            }
                            Dropdown::Notifications => {
                                let mut any = false;
                                if let Some(m) = self.manifest.clone() {
                                    if let Some(lv) = m.launcher.as_ref().and_then(|l| l.version.clone()) {
                                        if manifest::is_newer(&lv, manifest::LAUNCHER_VERSION) {
                                            any = true;
                                            if self.dropdown_row(ui, p, "⬇", "Mason Launcher", &format!("{} {lv}", s.update_available), false) {
                                                self.self_update();
                                                close = true;
                                            }
                                        }
                                    }
                                    for app in m.apps.iter().chain(m.games.iter()) {
                                        if let (Some(inst), Some(ver)) =
                                            (self.installed.get(&app.id), &app.version)
                                        {
                                            if manifest::is_newer(ver, &inst.version) {
                                                any = true;
                                                if self.dropdown_row(ui, p, "⬇", &app.name, &format!("{} → {ver}", inst.version), false) {
                                                    self.detail = Some(app.clone());
                                                    close = true;
                                                }
                                            }
                                        }
                                    }
                                }
                                if !any {
                                    self.dropdown_row(ui, p, "✓", s.up_to_date, "", false);
                                }
                            }
                            Dropdown::More => {
                                if mobile {
                                    if self.dropdown_row_clean(ui, p, s.studio, self.tab == Tab::Studio) {
                                        self.tab = Tab::Studio;
                                        self.detail = None;
                                        close = true;
                                    }
                                    if self.dropdown_row_clean(ui, p, s.support, self.tab == Tab::Support) {
                                        self.tab = Tab::Support;
                                        self.detail = None;
                                        close = true;
                                    }
                                }
                                if self.dropdown_row_clean(ui, p, s.games, self.tab == Tab::Games) {
                                    self.tab = Tab::Games;
                                    self.detail = None;
                                    close = true;
                                }
                                if self.dropdown_row_clean(ui, p, s.fonts, self.tab == Tab::Fonts) {
                                    self.tab = Tab::Fonts;
                                    self.detail = None;
                                    close = true;
                                }
                                // Extra categories from the manifest appear here.
                                if let Some(m) = &self.manifest {
                                    let mut cats: Vec<String> = Vec::new();
                                    for a in m.apps.iter().chain(m.games.iter()).chain(m.fonts.iter()) {
                                        if let Some(c) = &a.category {
                                            // Header tabs (incl. SUPPORT) and the
                                            // fixed More entries never repeat here.
                                            let known = ["home", "apps", "games", "fonts", "studio", "support"];
                                            if !known.contains(&c.to_lowercase().as_str()) && !cats.contains(c) {
                                                cats.push(c.clone());
                                            }
                                        }
                                    }
                                    for c in cats {
                                        self.dropdown_row_clean(ui, p, &c, false);
                                    }
                                }
                            }
                            Dropdown::Platform => {
                                for (key, label) in [
                                    ("all", s.all_platforms),
                                    ("win64", "Windows"),
                                    ("macos", "macOS"),
                                    ("linux", "Linux"),
                                    ("android", "Android"),
                                    ("ios", "iOS"),
                                    ("web", "Web"),
                                    ("freebsd", "FreeBSD"),
                                ] {
                                    if self.dropdown_row(ui, p, "▦", label, "", self.platform_filter == key) {
                                        self.platform_filter = key.into();
                                        close = true;
                                    }
                                }
                            }
                            Dropdown::Card(id) => {
                                let entry = self
                                    .apps()
                                    .into_iter()
                                    .chain(self.games())
                                    .find(|a| a.id == id);
                                if self.dropdown_row(ui, p, "ⓘ", s.details, "", false) {
                                    self.detail = entry.clone();
                                    close = true;
                                }
                                if self.installed.contains_key(&id) {
                                    if self.dropdown_row(ui, p, "🗑", s.uninstall, "", false) {
                                        let _ = manifest::uninstall(&id);
                                        self.installed = manifest::load_installed();
                                        close = true;
                                    }
                                }
                            }
                            Dropdown::None => {}
                        }
                    });
            });
        if close {
            self.dropdown = Dropdown::None;
        }
        // Theme menu opened by hover closes when the pointer leaves both
        // the header theme button and the menu itself (they are flush).
        if self.dropdown == Dropdown::Theme {
            if let Some(pos) = ctx.pointer_hover_pos() {
                let w = screen.width();
                let btn = if mobile {
                    Rect::from_min_max(Pos2::new(w - 88.0, 0.0), Pos2::new(w - 44.0, 64.0))
                } else {
                    Rect::from_min_max(Pos2::new(w - 260.0, 0.0), Pos2::new(w - 208.0, 64.0))
                };
                let menu = Rect::from_min_size(Pos2::new(x, y), Vec2::new(320.0, 172.0));
                if !btn.contains(pos) && !menu.contains(pos) {
                    self.dropdown = Dropdown::None;
                }
            }
        }
        // Outside tap/click closes any open dropdown. Taps on the
        // header / bottom-nav buttons are left to those buttons
        // (toggle, or opening another dropdown replaces this one —
        // single Dropdown enum). Selecting an item already closes.
        let menu_rect = area_resp.response.rect;
        if self.frames > 5 && ctx.input(|i| i.pointer.button_pressed(egui::PointerButton::Primary)) {
            if let Some(pos) = ctx.input(|i| i.pointer.interact_pos()) {
                if outside_click_closes(pos, menu_rect, header_bottom, nav_top, mobile) {
                    self.dropdown = Dropdown::None;
                }
            }
        }
    }

    fn self_update(&mut self) {
        if let Some(l) = self.manifest.as_ref().and_then(|m| m.launcher.clone()) {
            let url = l.setup_url.clone().or(l.url.clone()).unwrap_or_default();
            if !url.is_empty() {
                let asset = PlatformAsset {
                    url,
                    size_bytes: l.size_bytes,
                    sha256: l.sha256.clone(),
                    exe: l.exe.clone(),
                    mirrors: Vec::new(),
                };
                let version = l.version.clone().unwrap_or_default();
                let tx = self.progress_tx.clone();
                self.progress.insert("launcher".into(), (0.0, self.s().downloading.into()));
                std::thread::spawn(move || {
                    manifest::install_asset("launcher", &version, &asset, tx)
                });
            }
        }
    }

    fn action_label(&self, entry: &AppEntry) -> (String, bool) {
        let s = self.s();
        if let Some((frac, label)) = self.progress.get(&entry.id) {
            return (format!("{label}"), *frac >= 0.0);
        }
        if let Some(inst) = self.installed.get(&entry.id) {
            if let Some(ver) = &entry.version {
                if manifest::is_newer(ver, &inst.version) {
                    return (s.update.into(), true);
                }
            }
            return (s.open.into(), true);
        }
        if entry.own_asset().is_none() && entry.platforms.is_empty() {
            // Web-only / not-yet-released apps: honest label, no fake install.
            if entry.web_url.is_some() {
                return (s.use_web.into(), true);
            }
            return (s.coming_soon.into(), false);
        }
        (s.install.into(), true)
    }

    fn run_action(&mut self, entry: &AppEntry) {
        if self.progress.contains_key(&entry.id) {
            return;
        }
        if let Some(inst) = self.installed.get(&entry.id).cloned() {
            let needs_update = entry
                .version
                .as_deref()
                .map(|v| manifest::is_newer(v, &inst.version))
                .unwrap_or(false);
            if !needs_update {
                match manifest::launch_installed(&inst) {
                    Ok(()) => self.notice = format!("{} {}", self.s().open, entry.name),
                    Err(e) => self.notice = e,
                }
                return;
            }
        }
        if let Some(asset) = entry.own_asset().map(|(_, a)| a.clone())
            .or_else(|| entry.platforms.values().next().cloned())
        {
            self.start_install(entry, asset);
        } else if let Some(web) = &entry.web_url {
            manifest::open_external(web);
        }
    }

    /// Card pixel-matched to the website/launcher card: padding 26/26/22,
    /// icon 88px radius 18% contain (final icon file, unchanged), name 22px,
    /// desc 15px, by-row 14px, menu button 46px bordered at top/right 26,
    /// actions row margin-top 20 with primary button (padding 15/20, 17px)
    /// + size label. No rounded card corners, no hover-dark card.
    fn card(&mut self, ctx: &egui::Context, ui: &mut egui::Ui, p: Palette, entry: &AppEntry, width: f32) {
        let mobile = width < 420.0;
        let pad = if mobile { 16.0 } else { 26.0 };
        let icon_s = if mobile { 64.0 } else { 88.0 };
        let (rect, resp) = ui.allocate_exact_size(Vec2::new(width, if mobile { 188.0 } else { 208.0 }), Sense::click());
        let painter = ui.painter().clone();
        painter.rect(rect, Rounding::ZERO, p.surface, Stroke::new(1.0_f32, p.border));
        if let Some(t) = self.tex(ctx, &entry.id) {
            let icon = Rect::from_min_size(rect.min + Vec2::new(pad, pad), Vec2::splat(icon_s));
            painter.image(t, icon, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
        }
        let tx = rect.min.x + pad + icon_s + if mobile { 14.0 } else { 20.0 };
        // Truncate name/description to the space left of the menu button
        // so text never runs under it or off the card on mobile.
        let fit = |text: &str, size: f32| -> String {
            let max_w = (rect.max.x - pad - 52.0 - tx).max(40.0);
            let mut out = text.to_string();
            loop {
                let w = ctx.fonts(|f| {
                    f.layout_no_wrap(out.clone(), FontId::proportional(size), Color32::WHITE)
                        .size()
                        .x
                });
                if w <= max_w || out.chars().count() <= 2 {
                    return out;
                }
                out = out.chars().take(out.chars().count() - 2).collect::<String>() + "…";
            }
        };
        let name = fit(&entry.name, if mobile { 19.0 } else { 22.0 });
        painter.text(Pos2::new(tx, rect.min.y + pad + 2.0), Align2::LEFT_TOP, &name, FontId::proportional(if mobile { 19.0 } else { 22.0 }), p.text);
        let desc = fit(entry.description(self.lang_code()), if mobile { 13.5 } else { 15.0 });
        painter.text(
            Pos2::new(tx, rect.min.y + pad + if mobile { 28.0 } else { 32.0 }),
            Align2::LEFT_TOP,
            &desc,
            FontId::proportional(if mobile { 13.5 } else { 15.0 }),
            p.muted,
        );
        let version = entry.version.clone().unwrap_or_else(|| "—".into());
        painter.text(
            Pos2::new(tx, rect.min.y + pad + icon_s - 22.0),
            Align2::LEFT_TOP,
            format!("By Mason"),
            FontId::proportional(14.0),
            p.muted,
        );
        if entry.version.is_some() {
            painter.text(
                Pos2::new(rect.max.x - pad, rect.min.y + pad + icon_s - 22.0),
                Align2::RIGHT_TOP,
                format!("v{version}"),
                FontId::proportional(14.0),
                p.accent,
            );
        }
        // Menu button: 46x46 bordered square, top/right 26.
        let dots_s = if mobile { 40.0 } else { 46.0 };
        let dots = Rect::from_min_size(Pos2::new(rect.max.x - pad - dots_s, rect.min.y + pad), Vec2::splat(dots_s));
        painter.rect(dots, Rounding::ZERO, p.surface, Stroke::new(1.0_f32, p.border));
        painter.text(dots.center(), Align2::CENTER_CENTER, "···", FontId::proportional(20.0), p.muted);
        // Actions row: primary button flex + size label.
        let (label, enabled) = self.action_label(entry);
        let size = entry
            .own_asset()
            .and_then(|(_, a)| a.size_bytes)
            .or_else(|| entry.platforms.values().next().and_then(|a| a.size_bytes))
            .map(|b| format!("{:.1} MB", b as f64 / 1_000_000.0))
            .unwrap_or_default();
        // Website layout: download icon + size on the LEFT of the button.
        let size_w = if size.is_empty() { 0.0 } else if mobile { 92.0 } else { 118.0 };
        let btn_h = if mobile { 48.0 } else { 52.0 };
        let btn = Rect::from_min_size(
            Pos2::new(rect.min.x + pad + size_w, rect.max.y - pad - btn_h),
            Vec2::new((width - pad * 2.0 - size_w).max(80.0), btn_h),
        );
        if !size.is_empty() {
            draw_download_icon(&painter, Pos2::new(rect.min.x + pad + 10.0, btn.center().y), 10.0, p.muted);
            painter.text(
                Pos2::new(rect.min.x + pad + 28.0, btn.center().y),
                Align2::LEFT_CENTER,
                &size,
                FontId::proportional(if mobile { 14.5 } else { 16.0 }),
                p.muted,
            );
        }
        let btn_hover = resp.hover_pos().map(|pos| btn.contains(pos)).unwrap_or(false);
        painter.rect(
            btn,
            Rounding::ZERO,
            if btn_hover && enabled { Color32::from_rgb(0x11, 0x11, 0x11) } else if enabled { p.muted_surface } else { p.border },
            Stroke::new(1.0_f32, p.border),
        );
        painter.text(
            btn.center(),
            Align2::CENTER_CENTER,
            &label,
            FontId::proportional(17.0),
            if btn_hover && enabled { Color32::WHITE } else { p.text },
        );
        if let Some((frac, _)) = self.progress.get(&entry.id) {
            let bar = Rect::from_min_size(Pos2::new(rect.min.x + pad, btn.min.y - 14.0), Vec2::new(width - pad * 2.0, 8.0));
            painter.rect_filled(bar, Rounding::ZERO, p.muted_surface);
            let mut fill = bar;
            fill.set_width(bar.width() * frac.clamp(0.0, 1.0));
            painter.rect_filled(fill, Rounding::ZERO, p.accent);
        }
        if resp.clicked() {
            let pos = resp.interact_pointer_pos().unwrap_or(rect.center());
            if dots.contains(pos) {
                self.dropdown = Dropdown::Card(entry.id.clone());
            } else if btn.contains(pos) {
                if enabled {
                    self.run_action(entry);
                }
            } else {
                self.detail = Some(entry.clone());
                self.dropdown = Dropdown::None;
            }
        }
    }

    fn platform_matches(&self, entry: &AppEntry) -> bool {
        if self.platform_filter == "all" {
            return true;
        }
        if entry.platforms.contains_key(&self.platform_filter) {
            return true;
        }
        // Fallback catalogue knowledge until the manifest carries assets:
        // 17 apps + Studio are desktop/Web, PenFight is Android/Web.
        match self.platform_filter.as_str() {
            "web" => true,
            "android" | "ios" => entry.id == "penfight" || entry.id == "masonstudio",
            "freebsd" => entry.id != "penfight" && entry.id != "masonstudio",
            _ => entry.id != "penfight",
        }
    }


    /// Filter buttons joined square; `total` = Some(w) on mobile so the
    /// four buttons share the full row width and never run off-screen.
    fn filter_bar(&mut self, ui: &mut egui::Ui, p: Palette, total: Option<f32>) {
        let s = self.s();
        ui.spacing_mut().item_spacing.x = -1.0;
        let labels = [s.all_apps, "Mason", s.community];
        let shares = [0.25_f32, 0.19, 0.26, 0.30];
        for (i, f) in labels.iter().enumerate() {
            let w = match total {
                Some(tw) => tw * shares[i],
                None => f.chars().count() as f32 * 8.5 + 44.0,
            };
            let (rect, resp) = ui.allocate_exact_size(Vec2::new(w, 52.0), Sense::click());
            let first = i == 0;
            let (bg, col) = if resp.hovered() {
                (p.dark_btn, Color32::WHITE)
            } else if first {
                (p.surface, p.text)
            } else {
                (p.muted_surface, p.muted)
            };
            ui.painter().rect(rect, Rounding::ZERO, bg, Stroke::new(1.0_f32, p.border));
            if first && !resp.hovered() {
                ui.painter().line_segment(
                    [Pos2::new(rect.min.x, rect.max.y - 1.0), Pos2::new(rect.max.x, rect.max.y - 1.0)],
                    Stroke::new(2.0_f32, p.accent),
                );
            }
            let fs = if total.is_some() { 13.0 } else { 14.5 };
            ui.painter().text(rect.center(), Align2::CENTER_CENTER, *f, FontId::proportional(fs), col);
        }
        let plat_label = if self.platform_filter == "all" {
            s.all_platforms.to_string()
        } else {
            self.platform_filter.clone()
        };
        let w = match total {
            Some(tw) => tw * shares[3],
            None => plat_label.chars().count() as f32 * 8.5 + 44.0,
        };
        let (rect, resp) = ui.allocate_exact_size(Vec2::new(w, 52.0), Sense::click());
        let (bg, col) = if resp.hovered() { (p.dark_btn, Color32::WHITE) } else { (p.surface, p.text) };
        ui.painter().rect(rect, Rounding::ZERO, bg, Stroke::new(1.0_f32, p.border));
        let fs = if total.is_some() { 13.0 } else { 14.5 };
        ui.painter().text(rect.center() + Vec2::new(-7.0, 0.0), Align2::CENTER_CENTER, &plat_label, FontId::proportional(fs), col);
        let a = Pos2::new(rect.max.x - 14.0, rect.center().y);
        let stroke = Stroke::new(1.8_f32, col);
        ui.painter().line_segment([a + Vec2::new(-4.0, -2.5), a + Vec2::new(0.0, 2.5)], stroke);
        ui.painter().line_segment([a + Vec2::new(0.0, 2.5), a + Vec2::new(4.0, -2.5)], stroke);
        if resp.clicked() {
            self.dropdown = if self.dropdown == Dropdown::Platform {
                Dropdown::None
            } else {
                Dropdown::Platform
            };
        }
    }

    /// Search + refresh + grid/list joined group, `search_w` wide search.
    fn search_group(&mut self, ui: &mut egui::Ui, p: Palette, search_w: f32) {
        let s = self.s();
        ui.spacing_mut().item_spacing.x = -1.0;
        let (srect, _) = ui.allocate_exact_size(Vec2::new(search_w, 52.0), Sense::hover());
        ui.painter().rect(srect, Rounding::ZERO, p.surface, Stroke::new(1.0_f32, p.border));
        {
            let mc = srect.min + Vec2::new(22.0, 24.0);
            let stroke = Stroke::new(1.8_f32, p.muted);
            ui.painter().circle_stroke(mc, 6.5, stroke);
            ui.painter().line_segment([mc + Vec2::new(4.8, 4.8), mc + Vec2::new(9.5, 9.5)], stroke);
        }
        let edit_rect = Rect::from_min_max(srect.min + Vec2::new(38.0, 6.0), srect.max - Vec2::new(8.0, 6.0));
        let edit = egui::TextEdit::singleline(&mut self.search)
            .hint_text(s.search)
            .frame(false)
            .desired_width(edit_rect.width())
            .margin(Vec2::new(4.0, 10.0));
        ui.put(edit_rect, edit);
        let (rect, resp) = ui.allocate_exact_size(Vec2::new(52.0, 52.0), Sense::click());
        let (bg, col) = if resp.hovered() { (p.dark_btn, Color32::WHITE) } else { (p.surface, p.text) };
        ui.painter().rect(rect, Rounding::ZERO, bg, Stroke::new(1.0_f32, p.border));
        {
            let c = rect.center();
            let stroke = Stroke::new(1.6_f32, col);
            let sc = 19.0 / 24.0;
            let pt = |x: f32, y: f32| c + Vec2::new((x - 12.0) * sc, (y - 12.0) * sc);
            for (a0, a1) in [(180.0_f32, 334.0_f32), (0.0_f32, 154.0_f32)] {
                let n = 30;
                let pts: Vec<Pos2> = (0..=n)
                    .map(|i| {
                        let a = (a0 + (a1 - a0) * i as f32 / n as f32).to_radians();
                        pt(12.0 + 9.0 * a.cos(), 12.0 + 9.0 * a.sin())
                    })
                    .collect();
                for w in pts.windows(2) {
                    ui.painter().line_segment([w[0], w[1]], stroke);
                }
            }
            ui.painter().line_segment([pt(21.0, 3.0), pt(21.0, 8.0)], stroke);
            ui.painter().line_segment([pt(21.0, 8.0), pt(16.0, 8.0)], stroke);
            ui.painter().line_segment([pt(8.0, 16.0), pt(3.0, 16.0)], stroke);
            ui.painter().line_segment([pt(3.0, 16.0), pt(3.0, 21.0)], stroke);
        }
        if resp.clicked() {
            self.refresh_manifest();
        }
        let (rect, resp) = ui.allocate_exact_size(Vec2::new(52.0, 52.0), Sense::click());
        let (bg, col) = if resp.hovered() { (p.dark_btn, Color32::WHITE) } else { (p.surface, p.text) };
        ui.painter().rect(rect, Rounding::ZERO, bg, Stroke::new(1.0_f32, p.border));
        {
            let c = rect.center();
            let stroke = Stroke::new(1.8_f32, col);
            if self.list_view {
                for dy in [-7.0_f32, 0.0, 7.0] {
                    ui.painter().line_segment([c + Vec2::new(-9.0, dy), c + Vec2::new(9.0, dy)], stroke);
                }
            } else {
                for dx in [-8.5_f32, 1.5] {
                    for dy in [-8.5_f32, 1.5] {
                        let sq = Rect::from_min_size(c + Vec2::new(dx, dy), Vec2::splat(7.0));
                        ui.painter().rect_stroke(sq, Rounding::ZERO, stroke);
                    }
                }
            }
        }
        if resp.clicked() {
            self.list_view = !self.list_view;
        }
    }

    fn store(&mut self, ctx: &egui::Context, ui: &mut egui::Ui, p: Palette, items: &[AppEntry], title: &str) {
        let s = self.s();
        let mobile = Self::is_mobile(ctx);
        let margin = if mobile { 16.0 } else { 30.0 };
        ui.add_space(if mobile { 16.0 } else { 22.0 });
        ui.horizontal(|ui| {
            ui.add_space(margin);
            ui.label(RichText::new(title).size(if mobile { 22.0 } else { 26.0 }).strong().color(p.text));
        });
        ui.add_space(14.0);
        if mobile {
            // Two full-width rows: filters, then search+refresh+grid.
            // Nothing runs off the 390px screen.
            let row_w = ui.available_width() - margin * 2.0;
            ui.horizontal(|ui| {
                ui.add_space(margin);
                self.filter_bar(ui, p, Some(row_w));
            });
            ui.add_space(10.0);
            ui.horizontal(|ui| {
                ui.add_space(margin);
                self.search_group(ui, p, (row_w - 104.0).max(120.0));
            });
        } else {
            ui.horizontal(|ui| {
                ui.add_space(margin);
                self.filter_bar(ui, p, None);
                let search_w = 340.0_f32.min((ui.available_width() - 46.0 - 102.0).max(120.0));
                let gap = (ui.available_width() - search_w - 102.0 - 30.0).max(16.0);
                ui.add_space(gap);
                self.search_group(ui, p, search_w);
            });
        }
        ui.add_space(18.0);
        let q = self.search.to_lowercase();
        let shown: Vec<AppEntry> = items
            .iter()
            .filter(|a| {
                (q.is_empty()
                    || a.name.to_lowercase().contains(&q)
                    || a.description_en.to_lowercase().contains(&q))
                    && self.platform_matches(a)
            })
            .cloned()
            .collect();
        egui::ScrollArea::vertical().show(ui, |ui| {
            if shown.is_empty() {
                ui.horizontal(|ui| {
                    ui.add_space(margin);
                    ui.label(RichText::new(s.empty).size(15.0).color(p.muted));
                });
            }
            let avail = ui.available_width() - margin * 2.0 - if mobile { 10.0 } else { 0.0 };
            let cols = if self.list_view { 1 } else if avail > 1180.0 { 3 } else if avail > 720.0 { 2 } else { 1 };
            let gap = 20.0;
            let w = (avail - gap * (cols as f32 - 1.0)) / cols as f32;
            for row in shown.chunks(cols) {
                ui.horizontal(|ui| {
                    ui.add_space(margin);
                    ui.spacing_mut().item_spacing.x = gap;
                    for entry in row {
                        self.card(ctx, ui, p, entry, w);
                    }
                });
                ui.add_space(gap);
            }
            ui.add_space(10.0);
            ui.horizontal(|ui| {
                ui.add_space(margin);
                let status = if self.notice.is_empty() {
                    self.manifest_status.clone()
                } else {
                    self.notice.clone()
                };
                ui.label(RichText::new(status).size(12.0).color(p.muted));
            });
            ui.add_space(20.0);
        });
    }

    /// Detail screen, like the Studio screen: logo, name, description,
    /// Download/Install + Use on Web, platform choices below.
    fn detail_screen(&mut self, ctx: &egui::Context, ui: &mut egui::Ui, p: Palette, entry: AppEntry) {
        let s = self.s();
        ui.add_space(18.0);
        ui.horizontal(|ui| {
            ui.add_space(30.0);
            if ui
                .add(egui::Button::new(format!("← {}", s.back)).min_size(Vec2::new(110.0, 38.0)))
                .clicked()
            {
                self.detail = None;
            }
        });
        egui::ScrollArea::vertical().show(ui, |ui| {
            ui.vertical_centered(|ui| {
                ui.add_space(26.0);
                if let Some(t) = self.tex(ctx, &entry.id) {
                    ui.image((t, Vec2::splat(128.0)));
                }
                ui.add_space(14.0);
                ui.label(RichText::new(&entry.name).size(38.0).strong().color(p.text));
                ui.add_space(6.0);
                ui.label(
                    RichText::new(entry.description(self.lang_code()))
                        .size(16.0)
                        .color(p.muted),
                );
                ui.add_space(6.0);
                let version = entry.version.clone().unwrap_or_else(|| "—".into());
                let installed = self
                    .installed
                    .get(&entry.id)
                    .map(|i| format!(" · {} v{}", s.installed, i.version))
                    .unwrap_or_default();
                ui.label(
                    RichText::new(if entry.version.is_some() { format!("By Mason · {} v{version}{installed}", s.version) } else { "By Mason".to_string() })
                        .size(13.5)
                        .color(p.muted),
                );
                if let Some((frac, label)) = self.progress.get(&entry.id).cloned() {
                    ui.add_space(12.0);
                    ui.add(
                        egui::ProgressBar::new(frac)
                            .desired_width(420.0_f32.min(ui.available_width() - 32.0))
                            .text(label),
                    );
                }
                ui.add_space(18.0);
                ui.horizontal(|ui| {
                    let total = 470.0_f32.min(ui.available_width() - 32.0);
                    ui.add_space(((ui.available_width() - total) / 2.0).max(0.0));
                    let (label, enabled) = self.action_label(&entry);
                    let btn = egui::Button::new(RichText::new(label).size(16.0).color(Color32::WHITE))
                        .fill(if enabled { p.accent } else { p.border })
                        .min_size(Vec2::new((total - 20.0) / 2.0, 50.0));
                    if ui.add(btn).clicked() && enabled {
                        self.run_action(&entry);
                    }
                    ui.add_space(20.0);
                    let web = entry
                        .web_url
                        .clone()
                        .unwrap_or_else(|| format!("https://rofiqmpi.github.io/Mason/apps/{}/", entry.id));
                    let btn = egui::Button::new(RichText::new(s.use_web).size(16.0).color(p.text))
                        .fill(p.surface)
                        .stroke(Stroke::new(1.0_f32, p.border))
                        .min_size(Vec2::new((total - 20.0) / 2.0, 50.0));
                    if ui.add(btn).clicked() {
                        manifest::open_external(&web);
                    }
                });
                ui.add_space(26.0);
                ui.label(RichText::new(s.platform).size(18.0).strong().color(p.text));
                ui.add_space(10.0);
                if entry.platforms.is_empty() {
                    ui.label(RichText::new(s.coming_soon).size(14.5).color(p.muted));
                }
                let platforms: Vec<(String, PlatformAsset)> =
                    entry.platforms.clone().into_iter().collect();
                for (key, asset) in platforms {
                    ui.horizontal(|ui| {
                        let total = 470.0_f32.min(ui.available_width() - 32.0);
                        ui.add_space(((ui.available_width() - total) / 2.0).max(0.0));
                        let size = asset
                            .size_bytes
                            .map(|b| format!("{:.1} MB", b as f64 / 1_000_000.0))
                            .unwrap_or_default();
                        ui.label(
                            RichText::new(format!("{key}  ·  {size}"))
                                .size(14.5)
                                .color(p.text),
                        );
                        ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                            ui.add_space(((ui.available_width() - 160.0) / 2.0).max(0.0));
                            if ui
                                .add(
                                    egui::Button::new(s.download)
                                        .min_size(Vec2::new(140.0, 36.0)),
                                )
                                .clicked()
                            {
                                self.start_install(&entry, asset.clone());
                            }
                        });
                    });
                    ui.add_space(8.0);
                }
                let notes = if self.lang_code() == "bn" {
                    entry.release_notes_bn.clone()
                } else {
                    entry.release_notes_en.clone()
                };
                if let Some(notes) = notes {
                    ui.add_space(14.0);
                    ui.label(RichText::new(notes).size(13.5).color(p.muted));
                }
                if !self.notice.is_empty() {
                    ui.add_space(14.0);
                    ui.label(RichText::new(&self.notice).size(13.5).color(p.muted));
                }
                ui.add_space(30.0);
            });
        });
    }

    /// Sections below the hero (website parity): 01 Mason Apps lineup
    /// 7-7-4, 02 Mason Studio. Reachable by scrolling on mobile.
    fn home_sections(&mut self, ctx: &egui::Context, ui: &mut egui::Ui, p: Palette) {
        let mobile = ui.available_width() < 700.0;
        let margin = if mobile { 20.0 } else { 60.0 };
        ui.add_space(36.0);
        ui.horizontal(|ui| {
            ui.add_space(margin);
            ui.label(RichText::new("01 — Mason Apps").size(13.0).color(p.muted));
        });
        ui.horizontal(|ui| {
            ui.add_space(margin);
            ui.label(RichText::new("Eighteen apps. One Mason.").size(if mobile { 26.0 } else { 38.0 }).strong().color(p.text));
        });
        ui.add_space(20.0);
        let apps = self.apps();
        let avail = ui.available_width() - margin * 2.0;
        let cell = avail / 7.0;
        let icon_s = (cell - 14.0).clamp(34.0, 84.0);
        for (r, row) in [&apps[0..7], &apps[7..14], &apps[14..18]].iter().enumerate() {
            ui.horizontal(|ui| {
                ui.spacing_mut().item_spacing.x = 0.0;
                let row_w = cell * row.len() as f32;
                ui.add_space(margin + ((avail - row_w) / 2.0).max(0.0));
                for entry in row.iter() {
                    let (rect, resp) = ui.allocate_exact_size(Vec2::new(cell, icon_s + 26.0), Sense::click());
                    if let Some(t) = self.tex(ctx, &entry.id) {
                        let ir = Rect::from_center_size(
                            Pos2::new(rect.center().x, rect.min.y + icon_s / 2.0),
                            Vec2::splat(icon_s),
                        );
                        ui.painter().image(t, ir, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
                    }
                    let short = entry.name.replace("Mason", "").trim().to_string();
                    let name = if short.is_empty() { entry.name.clone() } else { short };
                    ui.painter().text(
                        Pos2::new(rect.center().x, rect.min.y + icon_s + 12.0),
                        Align2::CENTER_CENTER, name,
                        FontId::proportional(if mobile { 10.0 } else { 12.0 }), p.muted,
                    );
                    if resp.clicked() {
                        self.detail = Some(entry.clone());
                    }
                }
                let _ = r;
            });
            ui.add_space(14.0);
        }
        ui.add_space(26.0);
        ui.horizontal(|ui| {
            ui.add_space(margin);
            ui.label(RichText::new("02 — Mason Studio").size(13.0).color(p.muted));
        });
        ui.horizontal(|ui| {
            ui.add_space(margin);
            if let Some(t) = self.tex(ctx, "masonstudio") {
                ui.image((t, Vec2::splat(if mobile { 56.0 } else { 72.0 })));
                ui.add_space(16.0);
            }
            ui.vertical(|ui| {
                ui.label(RichText::new("Mason Studio").size(if mobile { 24.0 } else { 32.0 }).strong().color(p.text));
                ui.label(RichText::new("Stage in 2D and 3D, then generate with AI").size(14.0).color(p.muted));
            });
        });
        ui.add_space(16.0);
        ui.horizontal(|ui| {
            ui.add_space(margin);
            let btn = egui::Button::new(RichText::new("Go to Studio").size(15.0).color(Color32::WHITE))
                .fill(Color32::from_rgb(0x0a, 0x0a, 0x0a))
                .min_size(Vec2::new(if mobile { avail.min(340.0) } else { 220.0 }, 50.0));
            if ui.add(btn).clicked() {
                self.tab = Tab::Studio;
            }
        });
        ui.add_space(48.0);
    }

    /// Orbital hero: 6 spiral arms, travelling thick segments, icons orbiting
    /// outside a centre keep-out — same spec as the website/launcher orbital.
    fn orbital(&mut self, ctx: &egui::Context, ui: &mut egui::Ui, p: Palette, studio: bool) {
        let s = self.s();
        let hero_h = ui.available_height().max(480.0);
        let (rect, _) = ui.allocate_exact_size(
            Vec2::new(ui.available_width(), hero_h),
            Sense::hover(),
        );
        let mobile = rect.width() < 700.0;
        // Scale desktop hero geometry to the actual width: on a phone
        // the fixed 260px buttons / 58px title / 300px+ orbit radii
        // were clipped on both sides.
        let scale = (rect.width() / 1100.0).clamp(0.34, 1.0);
        let painter = ui.painter().clone();
        painter.rect_filled(rect, Rounding::ZERO, if self.dark { p.surface } else { Color32::from_rgb(0xf4, 0xf4, 0xef) });
        let centre = rect.center();
        let t = self.start.elapsed().as_secs_f32();
        let max_r = rect.width().max(rect.height()) * 0.75;
        let apps = self.apps();
        let arm_point = |arm: f32, s_: f32| -> Pos2 {
            let ang = arm * std::f32::consts::TAU / 6.0 + s_ * 4.2;
            let r = 30.0 + s_ * max_r;
            centre + Vec2::new(ang.cos(), ang.sin() * 0.82) * r
        };
        for arm in 0..6 {
            let pts: Vec<Pos2> = (0..=120).map(|i| arm_point(arm as f32, i as f32 / 120.0)).collect();
            for w in pts.windows(2) {
                let d = (w[0] - centre).length();
                let a = ((d - 60.0) / 220.0).clamp(0.0, 1.0);
                let col = p.border.gamma_multiply(a * 0.9);
                painter.line_segment([w[0], w[1]], Stroke::new(1.0_f32, col));
            }
            for k in 0..5 {
                let phase = (t / 14.0 + k as f32 * 0.21 + arm as f32 * 0.13) % 1.0;
                let seg = 26;
                for i in 0..seg {
                    let s0 = phase + i as f32 / seg as f32 * 0.09;
                    if s0 > 1.0 {
                        continue;
                    }
                    let s1 = phase + (i + 1) as f32 / seg as f32 * 0.09;
                    let bell = (i as f32 / seg as f32 * std::f32::consts::PI).sin();
                    let d = (arm_point(arm as f32, s0) - centre).length();
                    let fade = ((d - 60.0) / 220.0).clamp(0.0, 1.0);
                    let col = p.muted.gamma_multiply(bell * fade * 0.85);
                    painter.line_segment(
                        [arm_point(arm as f32, s0), arm_point(arm as f32, s1.min(1.0))],
                        Stroke::new(1.0 + bell * 3.2, col),
                    );
                }
            }
        }
        let keep = if mobile {
            if studio { Vec2::new(155.0, 205.0) } else { Vec2::new(150.0, 175.0) }
        } else if studio { Vec2::new(400.0, 205.0) } else { Vec2::new(540.0, 230.0) };
        let n = if studio { 18 } else if mobile { 18 } else { 14 };
        for i in 0..n {
            // Each icon/tile is bound to ONE spiral arm and its centre
            // is exactly arm_point(arm, s) — the same curve the orbit
            // line is drawn with. It can never cross to another orbit
            // or drift on a separate ellipse path.
            let arm = (i % 6) as f32;
            let slot = (i / 6) as f32;
            let speed = 1.0 / 110.0; // full arm journey, in s per second
            let offset = if studio {
                self.studio_offset.get(&i).copied().unwrap_or(0.0)
            } else {
                self.orbit_offset.get(&i).copied().unwrap_or(0.0)
            };
            let phase0 = slot / 3.0 + arm * 0.045;
            let frac = (phase0 + t * speed + offset).rem_euclid(1.0);
            // Visible stretch of the arm: radius grows along the spiral.
            let (r_min, r_max) = if mobile { (150.0, 430.0) } else { (270.0, 720.0) };
            let r = r_min + frac * (r_max - r_min);
            let s_pos = ((r - 30.0) / max_r).clamp(0.0, 1.0);
            let pos = arm_point(arm, s_pos);
            let is_frozen = if studio {
                self.studio_frozen.contains_key(&i)
            } else {
                self.orbit_frozen.contains_key(&i)
            };
            if !is_frozen
                && (pos.x - centre.x).abs() < keep.x
                && (pos.y - centre.y).abs() < keep.y
            {
                continue;
            }
            if !is_frozen && !rect.contains(pos) {
                continue;
            }
            if studio {
                // Real cartoon video tile, same 8 videos as the website:
                // poster frame until hovered, then frames play at 8fps;
                // mouse leaving stops and resets. Hovered tile stays put.
                let tile_idx = i % studio_tiles::TILE_SPRITES_B64.len();
                let size = Vec2::new(144.0, 108.0) * scale.max(0.62);
                let pointer = ctx.input(|inp| inp.pointer.hover_pos());
                let force_hover = std::env::var("MASON_STUDIO_HOVER").is_ok() && tile_idx == 3
                    && (self.studio_frozen.is_empty() || self.studio_frozen.contains_key(&i));
                let frozen = self.studio_frozen.get(&i).copied();
                let draw_pos = frozen.map(|(off, _)| centre + off).unwrap_or(pos);
                let tile = Rect::from_center_size(draw_pos, size);
                let hovered = force_hover
                    || pointer.map(|pp| tile.contains(pp)).unwrap_or(false);
                if hovered {
                    self.studio_frozen
                        .entry(i)
                        .or_insert((draw_pos - centre, t));
                } else if let Some((_, hover_start)) = frozen {
                    self.studio_offset
                        .insert(i, offset - (t - hover_start) * speed);
                    self.studio_frozen.remove(&i);
                }
                if let Some(tex) = self.studio_tile_tex(ctx, tile_idx) {
                    let frame = if hovered {
                        ((t * studio_tiles::TILE_FPS) as usize) % studio_tiles::TILE_FRAMES
                    } else {
                        2 // poster frame
                    };
                    let (col, row) = (frame % studio_tiles::TILE_COLS, frame / studio_tiles::TILE_COLS);
                    let uv = Rect::from_min_max(
                        Pos2::new(
                            col as f32 / studio_tiles::TILE_COLS as f32,
                            row as f32 / studio_tiles::TILE_ROWS as f32,
                        ),
                        Pos2::new(
                            (col + 1) as f32 / studio_tiles::TILE_COLS as f32,
                            (row + 1) as f32 / studio_tiles::TILE_ROWS as f32,
                        ),
                    );
                    painter.image(tex, tile, uv, Color32::WHITE);
                } else {
                    painter.rect(tile, Rounding::same(14.0), p.muted_surface, Stroke::NONE);
                }
                painter.rect_stroke(tile, Rounding::same(14.0), Stroke::new(1.0_f32, p.border));
                if hovered {
                    hover_ring(&painter, tile, 14.0, self.dark);
                }
                if hovered {
                    let label = studio_tiles::TILE_LABELS[tile_idx];
                    let pill = Rect::from_center_size(
                        Pos2::new(draw_pos.x, tile.max.y + 16.0),
                        Vec2::new(84.0, 24.0),
                    );
                    painter.rect(pill, Rounding::same(12.0), Color32::from_rgb(0x11, 0x11, 0x11), Stroke::NONE);
                    painter.text(pill.center(), Align2::CENTER_CENTER, label, FontId::proportional(13.0), Color32::WHITE);
                } else {
                    // Play badge, like the website tile.
                    let c = draw_pos;
                    circ_badge(&painter, c);
                    painter.add(egui::Shape::convex_polygon(
                        vec![
                            Pos2::new(c.x - 6.0, c.y - 10.0),
                            Pos2::new(c.x - 6.0, c.y + 10.0),
                            Pos2::new(c.x + 11.0, c.y),
                        ],
                        Color32::from_white_alpha(242),
                        Stroke::NONE,
                    ));
                }
            } else if let Some(tex) = self.tex(ctx, &apps[i % apps.len()].id.clone()) {
                // Hover stops ONLY this icon (frozen in place, thick
                // light translucent ring + name); every other icon
                // keeps travelling — none gets stuck for it.
                let pointer = ctx.input(|inp| inp.pointer.hover_pos());
                let frozen = self.orbit_frozen.get(&i).copied();
                let draw_pos = frozen.map(|(off, _)| centre + off).unwrap_or(pos);
                let icon = Rect::from_center_size(draw_pos, Vec2::splat(if mobile { 54.0 } else { 76.0 }));
                let force_hover = std::env::var("MASON_ORBIT_HOVER").is_ok()
                    && (frozen.is_some()
                        || (self.orbit_frozen.is_empty()
                            && pos.x > centre.x
                            && pos.y > centre.y));
                let hovered = force_hover
                    || pointer.map(|pp| icon.contains(pp)).unwrap_or(false);
                if hovered {
                    self.orbit_frozen
                        .entry(i)
                        .or_insert((draw_pos - centre, t));
                } else if let Some((_, hover_start)) = frozen {
                    self.orbit_offset
                        .insert(i, offset - (t - hover_start) * speed);
                    self.orbit_frozen.remove(&i);
                }
                painter.image(tex, icon, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
                if hovered {
                    hover_ring(&painter, icon, 14.0, self.dark);
                    let label = apps[i % apps.len()].name.clone();
                    let pill = Rect::from_center_size(
                        Pos2::new(draw_pos.x, icon.max.y + 22.0),
                        Vec2::new(24.0 + label.len() as f32 * 7.0, 24.0),
                    );
                    painter.rect(pill, Rounding::same(12.0), Color32::from_rgb(0x11, 0x11, 0x11), Stroke::NONE);
                    painter.text(pill.center(), Align2::CENTER_CENTER, label, FontId::proportional(13.0), Color32::WHITE);
                }
            }
        }
        // Centre block pixel-matched to the website hero: title is the
        // cut-out M image (.90em, bigger than cap height) + "ASON",
        // i.e. the full MASON wordmark; tagline + sub below.
        let title_size = (rect.width() * 0.072).clamp(if mobile { 40.0 } else { 58.0 }, 122.0);
        if studio {
            if let Some(tex) = self.tex(ctx, "masonstudio") {
                let logo_s = if mobile { 84.0 } else { 112.0 };
                let r = Rect::from_center_size(centre + Vec2::new(0.0, if mobile { -150.0 } else { -170.0 }), Vec2::splat(logo_s));
                painter.image(tex, r, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
            }
            painter.text(centre + Vec2::new(0.0, if mobile { -78.0 } else { -86.0 }), Align2::CENTER_CENTER, "Mason Studio", FontId::proportional(if mobile { 40.0 } else { 58.0 }), p.text);
            if mobile {
                painter.text(centre + Vec2::new(0.0, -40.0), Align2::CENTER_CENTER, "Stage in 2D and 3D,", FontId::proportional(17.0), p.muted);
                painter.text(centre + Vec2::new(0.0, -16.0), Align2::CENTER_CENTER, "then generate with AI", FontId::proportional(17.0), p.muted);
            } else {
                painter.text(centre + Vec2::new(0.0, -38.0), Align2::CENTER_CENTER, "Stage in 2D and 3D, then generate with AI", FontId::proportional(21.0), p.muted);
            }
        } else {
            // M image + ASON centred as one wordmark.
            let m_h = title_size * 0.90;
            let ason_w = title_size * 2.55;
            let total_w = m_h + title_size * 0.03 + ason_w;
            let x0 = centre.x - total_w / 2.0;
            let title_y = centre.y + if mobile { -128.0 } else { -150.0 };
            if let Some(tex) = self.tex(ctx, "mason-m") {
                let r = Rect::from_min_size(Pos2::new(x0, title_y - m_h / 2.0), Vec2::splat(m_h));
                painter.image(tex, r, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
            }
            painter.text(
                Pos2::new(x0 + m_h + title_size * 0.03, title_y),
                Align2::LEFT_CENTER,
                "ASON",
                FontId::proportional(title_size),
                p.text,
            );
            if mobile {
                painter.text(centre + Vec2::new(0.0, -66.0), Align2::CENTER_CENTER,
                    "Install, update and uninstall", FontId::proportional(19.0), p.text);
                painter.text(centre + Vec2::new(0.0, -40.0), Align2::CENTER_CENTER,
                    "every Mason app from one place", FontId::proportional(19.0), p.text);
            } else {
                painter.text(
                    centre + Vec2::new(0.0, -62.0),
                    Align2::CENTER_CENTER,
                    "Install, update and uninstall every Mason app from one place",
                    FontId::proportional((rect.width() * 0.0235).clamp(24.0, 44.0)),
                    p.text,
                );
            }
            painter.text(
                centre + Vec2::new(0.0, if mobile { -8.0 } else { -18.0 }),
                Align2::CENTER_CENTER,
                "Eighteen apps. One Mason.",
                FontId::proportional(if mobile { 16.0 } else { 21.0 }),
                p.muted,
            );
        }
        let (b1, b2) = if studio {
            (format!("{} Studio", s.download), s.use_web.to_string())
        } else {
            (format!("{} Launcher", s.download), s.apps.to_string())
        };
        for (i, label) in [b1, b2].iter().enumerate() {
            let btn = if mobile {
                Rect::from_center_size(
                    centre + Vec2::new(0.0, if i == 0 { 42.0 } else { 110.0 }),
                    Vec2::new((rect.width() - 48.0).min(340.0), 54.0),
                )
            } else {
                Rect::from_center_size(centre + Vec2::new(if i == 0 { -140.0 } else { 140.0 }, 48.0), Vec2::new(260.0, 58.0))
            };
            if i == 0 {
                painter.rect(btn, Rounding::ZERO, Color32::from_rgb(0x0a, 0x0a, 0x0a), Stroke::NONE);
                let fg = if self.dark { Color32::BLACK } else { Color32::WHITE };
                if studio {
                    // Studio button: download icon only, no size.
                    draw_download_icon(&painter, Pos2::new(btn.center().x - 88.0, btn.center().y), 9.0, fg);
                    painter.text(btn.center() + Vec2::new(14.0, 0.0), Align2::CENTER_CENTER, label, FontId::proportional(16.0), fg);
                } else {
                    painter.text(btn.center(), Align2::CENTER_CENTER, label, FontId::proportional(16.0), fg);
                }
            } else {
                painter.rect(btn, Rounding::ZERO, Color32::TRANSPARENT, Stroke::new(1.0_f32, p.border));
                painter.text(btn.center(), Align2::CENTER_CENTER, label, FontId::proportional(16.0), p.text);
            }
            let resp = ui.interact(btn, egui::Id::new(("orbital-btn", i)), Sense::click());
            if resp.clicked() {
                if studio && i == 1 {
                    manifest::open_external("https://rofiqmpi.github.io/Mason/apps/masonstudio/");
                } else if studio {
                    if let Some(entry) = self.apps().into_iter().find(|a| a.id == "masonstudio") {
                        self.detail = Some(entry);
                    }
                } else {
                    self.tab = Tab::Apps;
                }
            }
        }
        if mobile {
            painter.text(centre + Vec2::new(0.0, 162.0), Align2::CENTER_CENTER,
                "MACOS · WINDOWS · LINUX", FontId::monospace(11.5), p.muted);
            painter.text(centre + Vec2::new(0.0, 184.0), Align2::CENTER_CENTER,
                "NO SUBSCRIPTION REQUIRED", FontId::monospace(11.5), p.muted);
        } else {
            painter.text(
                centre + Vec2::new(0.0, 108.0),
                Align2::CENTER_CENTER,
                "MACOS · WINDOWS · LINUX    NO SUBSCRIPTION REQUIRED",
                FontId::monospace(12.0),
                p.muted,
            );
        }
        ctx.request_repaint();
    }
}

impl eframe::App for MasonApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        self.frames += 1;
        self.poll(ctx);
        if let Some(path) = self.shot_path.clone() {
            let events = ctx.input(|i| i.events.clone());
            for e in events {
                if let egui::Event::Screenshot { image, .. } = e {
                    let (w, h) = (image.width() as u32, image.height() as u32);
                    let mut buf = Vec::with_capacity((w * h * 4) as usize);
                    for px in &image.pixels {
                        buf.extend_from_slice(&px.to_array());
                    }
                    if let Some(img) = image::RgbaImage::from_raw(w, h, buf) {
                        let _ = img.save(&path);
                    }
                    ctx.send_viewport_cmd(egui::ViewportCommand::Close);
                }
            }
            // Wait for the live manifest so the shot shows real data.
            if self.frames > 40 && !self.shot_sent && self.manifest_rx.is_none() {
                self.shot_sent = true;
                ctx.send_viewport_cmd(egui::ViewportCommand::Screenshot);
            }
            ctx.request_repaint();
        }
        // Ctrl+K focuses search (store screens).
        if ctx.input(|i| i.modifiers.ctrl && i.key_pressed(egui::Key::K)) {
            self.tab = Tab::Apps;
            self.detail = None;
        }
        if self.theme_mode == ThemeMode::System {
            self.dark = ctx.system_theme() == Some(egui::Theme::Dark);
        }
        let p = palette(self.dark);
        let mut style = (*ctx.style()).clone();
        style.visuals = if self.dark { egui::Visuals::dark() } else { egui::Visuals::light() };
        style.visuals.panel_fill = p.bg;
        style.visuals.window_fill = p.surface;
        ctx.set_style(style);
        self.header(ctx, p);
        self.bottom_nav(ctx, p);
        let s = self.s();
        egui::CentralPanel::default()
            .frame(egui::Frame::none().fill(p.bg))
            .show(ctx, |ui| {
                if let Some(entry) = self.detail.clone() {
                    self.detail_screen(ctx, ui, p, entry);
                    return;
                }
                match self.tab {
                    Tab::Home => {
                        egui::ScrollArea::vertical().show(ui, |ui| {
                            self.orbital(ctx, ui, p, false);
                            self.home_sections(ctx, ui, p);
                        });
                    }
                    Tab::Studio => {
                        egui::ScrollArea::vertical().show(ui, |ui| {
                            self.orbital(ctx, ui, p, true);
                            self.home_sections(ctx, ui, p);
                        });
                    }
                    Tab::Apps => {
                        let apps = self.apps();
                        self.store(ctx, ui, p, &apps, s.apps)
                    }
                    Tab::Games => {
                        let games = self.games();
                        self.store(ctx, ui, p, &games, s.games)
                    }
                    Tab::Fonts => {
                        let fonts = self
                            .manifest
                            .as_ref()
                            .map(|m| m.fonts.clone())
                            .unwrap_or_default();
                        self.store(ctx, ui, p, &fonts, s.fonts)
                    }
                    Tab::Support => {
                        ui.add_space(30.0);
                        ui.horizontal(|ui| {
                            ui.add_space(30.0);
                            ui.vertical(|ui| {
                                ui.label(RichText::new(s.support).size(26.0).strong().color(p.text));
                                ui.add_space(12.0);
                                for line in [
                                    "How do I install an app?  Open Mason Apps and press Install.",
                                    "How do updates work?  The launcher checks the manifest and updates in-app.",
                                    "Which platforms?  Windows, macOS, Linux, Android, iOS and Web.",
                                    "Need help?  GitHub Issues — rofiqmpi/Mason",
                                ] {
                                    ui.label(RichText::new(line).size(15.0).color(p.muted));
                                    ui.add_space(8.0);
                                }
                                ui.add_space(10.0);
                                ui.label(RichText::new(&self.manifest_status).size(12.5).color(p.muted));
                            });
                        });
                    }
                }
            });
        self.dropdowns(ctx, p);
        let _ = BTreeMap::<String, String>::new();
    }
}

/// Add system fonts for Bengali / Devanagari / Arabic / CJK so all
/// 15 languages render (egui's bundled fonts cover Latin/Cyrillic only).
fn load_system_fonts(ctx: &egui::Context) {
    // Embedded coverage fonts: Android system font paths/names differ
    // per device and egui's bundled font is Latin/Cyrillic only, which
    // made Bengali/Hindi/Urdu/Arabic/CJK language names tofu boxes.
    let embedded: [(&str, &[u8]); 4] = [
        ("noto-bengali", include_bytes!("../assets/fonts/NotoSansBengali-Regular.ttf")),
        ("noto-devanagari", include_bytes!("../assets/fonts/NotoSansDevanagari-Regular.ttf")),
        ("noto-arabic", include_bytes!("../assets/fonts/NotoSansArabic-Regular.ttf")),
        ("noto-cjk", include_bytes!("../assets/fonts/NotoSansCJK-subset.ttf")),
    ];
    let candidates = [
        "/usr/share/fonts/truetype/noto/NotoSansBengali-Regular.ttf",
        "/usr/share/fonts/truetype/noto/NotoSerifBengali-Regular.ttf",
        "/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf",
        "/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "/system/fonts/NotoSansBengali-Regular.ttf",
        "/system/fonts/NotoSansDevanagari-Regular.ttf",
        "/system/fonts/NotoSansArabic-Regular.ttf",
        "/system/fonts/NotoSansCJK-Regular.ttc",
        "C:\\Windows\\Fonts\\Nirmala.ttf",
        "C:\\Windows\\Fonts\\msyh.ttc",
    ];
    let mut fonts = egui::FontDefinitions::default();
    let mut added = Vec::new();
    for (name, bytes) in embedded {
        fonts.font_data.insert(
            name.to_string(),
            egui::FontData::from_static(bytes).into(),
        );
        added.push(name.to_string());
    }
    for (i, path) in candidates.iter().enumerate() {
        if let Ok(bytes) = std::fs::read(path) {
            let name = format!("sysfont{i}");
            fonts
                .font_data
                .insert(name.clone(), egui::FontData::from_owned(bytes).into());
            added.push(name);
        }
    }
    if !added.is_empty() {
        for family in [egui::FontFamily::Proportional, egui::FontFamily::Monospace] {
            let list = fonts.families.entry(family).or_default();
            for name in &added {
                list.push(name.clone());
            }
        }
        ctx.set_fonts(fonts);
    }
}

pub fn run() -> eframe::Result<()> {
    // MASON_WIN=390x844 forces a window size (mobile screenshot checks).
    let win: [f32; 2] = std::env::var("MASON_WIN")
        .ok()
        .and_then(|v| {
            let (w, h) = v.split_once('x')?;
            Some([w.parse().ok()?, h.parse().ok()?])
        })
        .unwrap_or([1440.0, 900.0]);
    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_title("Mason")
            .with_inner_size(win)
            .with_min_inner_size([320.0, 480.0]),
        ..Default::default()
    };
    eframe::run_native(
        "Mason",
        options,
        Box::new(|cc| {
            load_system_fonts(&cc.egui_ctx);
            Ok(Box::new(MasonApp::new()))
        }),
    )
}

/// True when a tap at `pos` should close the open dropdown: outside
/// the menu, and not on the header/bottom-nav buttons themselves.
fn outside_click_closes(pos: Pos2, menu: Rect, header_bottom: f32, nav_top: f32, mobile: bool) -> bool {
    if menu.contains(pos) {
        return false;
    }
    if pos.y < header_bottom {
        return false; // header buttons toggle/switch dropdowns
    }
    if mobile && pos.y >= nav_top {
        return false; // bottom-nav buttons toggle/switch
    }
    true
}

#[cfg(test)]
mod dropdown_tests {
    use super::*;
    #[test]
    fn outside_tap_closes_dropdown() {
        let menu = Rect::from_min_size(Pos2::new(0.0, 94.0), Vec2::new(360.0, 220.0));
        // tap below menu -> close
        assert!(outside_click_closes(Pos2::new(180.0, 500.0), menu, 94.0, 736.0, true));
        // tap inside menu -> stay
        assert!(!outside_click_closes(Pos2::new(180.0, 150.0), menu, 94.0, 736.0, true));
        // tap on header button -> button handles toggle/switch
        assert!(!outside_click_closes(Pos2::new(330.0, 60.0), menu, 94.0, 736.0, true));
        // tap on bottom nav -> nav handles toggle/switch
        assert!(!outside_click_closes(Pos2::new(300.0, 760.0), menu, 94.0, 736.0, true));
    }
}
