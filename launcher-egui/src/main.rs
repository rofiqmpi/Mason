//! Mason Launcher — pure Rust (egui) prototype.
//! Same design as the HTML/Tauri launcher (header, tabs, cards, orbital),
//! but the screen is drawn by Rust/egui: no HTML, no JavaScript, no WebView.
//! The existing launcher/ is untouched; this is a parallel prototype.

use eframe::egui;
use egui::{Align2, Color32, FontId, Pos2, Rect, RichText, Rounding, Sense, Stroke, Vec2};
use std::collections::HashMap;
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

struct AppInfo {
    id: &'static str,
    name: &'static str,
    desc: &'static str,
    version: &'static str,
    size: &'static str,
}

const APPS: &[AppInfo] = &[
    AppInfo { id: "vectormason", name: "VectorMason", desc: "Vector illustration editor", version: "0.1.0", size: "42 MB" },
    AppInfo { id: "photomason", name: "PhotoMason", desc: "Photo editor", version: "0.1.0", size: "48 MB" },
    AppInfo { id: "filmmason", name: "FilmMason", desc: "Video editor", version: "0.1.0", size: "55 MB" },
    AppInfo { id: "lightmason", name: "LightMason", desc: "Photo library & RAW developer", version: "0.1.0", size: "38 MB" },
    AppInfo { id: "pdfmason", name: "PdfMason", desc: "PDF reader & editor", version: "0.1.0", size: "30 MB" },
    AppInfo { id: "effectmason", name: "EffectMason", desc: "Motion graphics & VFX", version: "0.1.0", size: "46 MB" },
    AppInfo { id: "animason", name: "AniMason", desc: "2D animation studio", version: "0.1.0", size: "40 MB" },
    AppInfo { id: "designmason", name: "DesignMason", desc: "Page layout & publishing design", version: "0.1.0", size: "36 MB" },
    AppInfo { id: "uimason", name: "UiMason", desc: "UI/UX interface design", version: "0.1.0", size: "34 MB" },
    AppInfo { id: "texturemason", name: "TextureMason", desc: "3D texture painting", version: "0.1.0", size: "44 MB" },
    AppInfo { id: "materialmason", name: "MaterialMason", desc: "Procedural material creation", version: "0.1.0", size: "41 MB" },
    AppInfo { id: "soundmason", name: "SoundMason", desc: "Audio recording & editing", version: "0.1.0", size: "32 MB" },
    AppInfo { id: "wordmason", name: "WordMason", desc: "Word processor", version: "0.1.0", size: "28 MB" },
    AppInfo { id: "deckmason", name: "DeckMason", desc: "Presentation maker", version: "0.1.0", size: "29 MB" },
    AppInfo { id: "cadmason", name: "CadMason", desc: "CAD drafting", version: "0.1.0", size: "50 MB" },
    AppInfo { id: "gridmason", name: "GridMason", desc: "Spreadsheet", version: "0.1.0", size: "27 MB" },
    AppInfo { id: "masonanything", name: "MasonAnything", desc: "Software creation & exploration", version: "0.1.0", size: "52 MB" },
    AppInfo { id: "masonstudio", name: "Mason Studio", desc: "AI image and video studio", version: "0.1.0", size: "60 MB" },
];
const GAMES: &[AppInfo] = &[AppInfo {
    id: "penfight",
    name: "PenFight",
    desc: "Pen-flicking arcade game",
    version: "1.0.105",
    size: "6.7 MB",
}];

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

struct MasonApp {
    tab: Tab, // launcher opens directly on Mason Apps (store), like the HTML launcher
    dark: bool,
    search: String,
    textures: HashMap<String, egui::TextureHandle>,
    start: Instant,
    frames: u64,
    shot_path: Option<String>,
    shot_sent: bool,
}

impl MasonApp {
    fn new() -> Self {
        let tab = match std::env::var("MASON_TAB").as_deref() {
            Ok("home") => Tab::Home,
            Ok("games") => Tab::Games,
            Ok("studio") => Tab::Studio,
            Ok("support") => Tab::Support,
            _ => Tab::Apps,
        };
        Self {
            tab,
            dark: std::env::var("MASON_DARK").is_ok(),
            search: String::new(),
            textures: HashMap::new(),
            start: Instant::now(),
            frames: 0,
            shot_path: std::env::var("MASON_SHOT").ok(),
            shot_sent: false,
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
}

impl MasonApp {
    fn header(&mut self, ctx: &egui::Context, p: Palette) {
        egui::TopBottomPanel::top("header")
            .exact_height(84.0)
            .frame(egui::Frame::none().fill(p.surface).stroke(Stroke::new(1.0_f32, p.border)))
            .show(ctx, |ui| {
                ui.horizontal_centered(|ui| {
                    ui.add_space(30.0);
                    // Brand: cut-out M + MASON (centre M bigger, blue italic)
                    ui.label(RichText::new("M").size(36.0).strong().italics().color(p.accent));
                    ui.label(RichText::new("ASON").size(30.0).strong().color(p.text));
                    ui.add_space(34.0);
                    // Tabs in one bordered box, active = dark full-height block
                    let tabs = [
                        (Tab::Home, "HOME"),
                        (Tab::Apps, "MASON APPS"),
                        (Tab::Games, "GAMES"),
                        (Tab::Fonts, "FONTS"),
                        (Tab::Studio, "STUDIO"),
                        (Tab::Support, "SUPPORT"),
                    ];
                    egui::Frame::none()
                        .fill(p.muted_surface)
                        .stroke(Stroke::new(1.0_f32, p.border))
                        .show(ui, |ui| {
                            ui.spacing_mut().item_spacing.x = 0.0;
                            ui.horizontal(|ui| {
                                for (tab, label) in tabs {
                                    let active = self.tab == tab;
                                    let (rect, resp) =
                                        ui.allocate_exact_size(Vec2::new(label.len() as f32 * 9.5 + 28.0, 52.0), Sense::click());
                                    let hover = resp.hovered();
                                    if active || hover {
                                        ui.painter().rect_filled(rect, Rounding::ZERO, p.dark_btn);
                                    }
                                    let col = if active || hover {
                                        if self.dark { Color32::BLACK } else { Color32::WHITE }
                                    } else {
                                        p.text
                                    };
                                    ui.painter().text(rect.center(), Align2::CENTER_CENTER, label, FontId::proportional(14.0), col);
                                    if resp.clicked() {
                                        self.tab = tab;
                                    }
                                }
                                let (rect, _r) = ui.allocate_exact_size(Vec2::new(84.0, 52.0), Sense::click());
                                ui.painter().text(rect.center(), Align2::CENTER_CENTER, "More  v", FontId::proportional(14.0), p.text);
                            });
                        });
                    // Right side: language / notifications / theme / settings
                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                        ui.add_space(46.0);
                        for glyph in ["⚙", if self.dark { "☀" } else { "☾" }, "🔔", "🌐"] {
                            let (rect, resp) = ui.allocate_exact_size(Vec2::new(44.0, 44.0), Sense::click());
                            if resp.hovered() {
                                ui.painter().rect_filled(rect, Rounding::ZERO, p.dark_btn);
                            }
                            let col = if resp.hovered() && !self.dark { Color32::WHITE } else { p.text };
                            ui.painter().text(rect.center(), Align2::CENTER_CENTER, glyph, FontId::proportional(18.0), col);
                            if resp.clicked() && (glyph == "☾" || glyph == "☀") {
                                self.dark = !self.dark;
                            }
                        }
                    });
                });
            });
    }

    fn card(&mut self, ctx: &egui::Context, ui: &mut egui::Ui, p: Palette, app: &AppInfo, width: f32) {
        let (rect, resp) = ui.allocate_exact_size(Vec2::new(width, 132.0), Sense::click());
        let hover = resp.hovered();
        let painter = ui.painter().clone();
        painter.rect(rect, Rounding::same(10.0), if hover { p.dark_btn } else { p.surface }, Stroke::new(1.0_f32, p.border));
        let fg = if hover && !self.dark { Color32::WHITE } else { p.text };
        let fg_muted = if hover && !self.dark { Color32::from_rgb(0xd8, 0xdc, 0xe6) } else { p.muted };
        if let Some(t) = self.tex(ctx, app.id) {
            let icon = Rect::from_min_size(rect.min + Vec2::new(18.0, 18.0), Vec2::splat(64.0));
            painter.image(t, icon, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
        }
        let tx = rect.min.x + 98.0;
        painter.text(Pos2::new(tx, rect.min.y + 20.0), Align2::LEFT_TOP, app.name, FontId::proportional(19.0), fg);
        painter.text(Pos2::new(tx, rect.min.y + 48.0), Align2::LEFT_TOP, app.desc, FontId::proportional(13.5), fg_muted);
        painter.text(
            Pos2::new(tx, rect.min.y + 72.0),
            Align2::LEFT_TOP,
            format!("By Mason  ·  v{}  ·  {}", app.version, app.size),
            FontId::proportional(12.5),
            fg_muted,
        );
        // Install button (in-app install in the real launcher)
        let btn = Rect::from_min_size(Pos2::new(tx, rect.min.y + 94.0), Vec2::new(96.0, 28.0));
        painter.rect(btn, Rounding::same(6.0), p.accent, Stroke::NONE);
        painter.text(btn.center(), Align2::CENTER_CENTER, "Install", FontId::proportional(13.5), Color32::WHITE);
        painter.text(Pos2::new(rect.max.x - 22.0, rect.min.y + 14.0), Align2::CENTER_TOP, "···", FontId::proportional(18.0), fg_muted);
    }

    fn store(&mut self, ctx: &egui::Context, ui: &mut egui::Ui, p: Palette, items: &[AppInfo], title: &str) {
        ui.add_space(22.0);
        ui.horizontal(|ui| {
            ui.add_space(30.0);
            ui.label(RichText::new(title).size(26.0).strong().color(p.text));
            ui.add_space(24.0);
            let edit = egui::TextEdit::singleline(&mut self.search)
                .hint_text("Search Mason apps…  (Ctrl+K)")
                .desired_width(340.0)
                .margin(Vec2::new(12.0, 10.0));
            ui.add(edit);
        });
        ui.add_space(14.0);
        ui.horizontal(|ui| {
            ui.add_space(30.0);
            for f in ["All Apps", "Mason", "Community", "All platforms  v", "⟳"] {
                let (rect, resp) = ui.allocate_exact_size(Vec2::new(f.len() as f32 * 8.0 + 30.0, 40.0), Sense::click());
                let first = f == "All Apps";
                if first || resp.hovered() {
                    ui.painter().rect(rect, Rounding::same(6.0), p.dark_btn, Stroke::NONE);
                } else {
                    ui.painter().rect(rect, Rounding::same(6.0), p.surface, Stroke::new(1.0_f32, p.border));
                }
                let col = if (first || resp.hovered()) && !self.dark { Color32::WHITE } else { p.text };
                ui.painter().text(rect.center(), Align2::CENTER_CENTER, f, FontId::proportional(13.5), col);
            }
        });
        ui.add_space(18.0);
        let q = self.search.to_lowercase();
        let shown: Vec<&AppInfo> = items
            .iter()
            .filter(|a| q.is_empty() || a.name.to_lowercase().contains(&q) || a.desc.to_lowercase().contains(&q))
            .collect();
        egui::ScrollArea::vertical().show(ui, |ui| {
            let avail = ui.available_width() - 60.0;
            let cols = if avail > 1180.0 { 3 } else if avail > 720.0 { 2 } else { 1 };
            let gap = 18.0;
            let w = (avail - gap * (cols as f32 - 1.0)) / cols as f32;
            for row in shown.chunks(cols) {
                ui.horizontal(|ui| {
                    ui.add_space(30.0);
                    ui.spacing_mut().item_spacing.x = gap;
                    for app in row {
                        self.card(ctx, ui, p, app, w);
                    }
                });
                ui.add_space(gap);
            }
            ui.add_space(10.0);
            ui.horizontal(|ui| {
                ui.add_space(30.0);
                ui.label(RichText::new("Checked just now using Mason API and GitHub").size(12.0).color(p.muted));
            });
            ui.add_space(20.0);
        });
    }

    /// Orbital hero: 6 spiral arms, travelling thick segments, icons orbiting
    /// outside a centre keep-out — same spec as the website/launcher orbital.
    fn orbital(&mut self, ctx: &egui::Context, ui: &mut egui::Ui, p: Palette, studio: bool) {
        let rect = ui.available_rect_before_wrap();
        let painter = ui.painter().clone();
        painter.rect_filled(rect, Rounding::ZERO, p.surface);
        let centre = rect.center();
        let t = self.start.elapsed().as_secs_f32();
        let max_r = rect.width().max(rect.height()) * 0.75;
        let line_gap = (rect.width() / 16.0).clamp(52.0, 110.0);
        // spiral arms: r grows with angle; 6 arms offset by 60°
        let arm_point = |arm: f32, s: f32| -> Pos2 {
            // s: 0..1 along the arm
            let ang = arm * std::f32::consts::TAU / 6.0 + s * 4.2;
            let r = 30.0 + s * max_r;
            centre + Vec2::new(ang.cos(), ang.sin() * 0.82) * r
        };
        let _ = line_gap;
        for arm in 0..6 {
            let pts: Vec<Pos2> = (0..=120).map(|i| arm_point(arm as f32, i as f32 / 120.0)).collect();
            // thin line, fading in from the centre
            for w in pts.windows(2) {
                let d = (w[0] - centre).length();
                let a = ((d - 60.0) / 220.0).clamp(0.0, 1.0);
                let col = p.border.gamma_multiply(a * 0.9);
                painter.line_segment([w[0], w[1]], Stroke::new(1.0_f32, col));
            }
            // travelling thick segments (train, staggered, ~14s journey, clockwise)
            for k in 0..5 {
                let phase = (t / 14.0 + k as f32 * 0.21 + arm as f32 * 0.13) % 1.0;
                let seg = 26;
                for i in 0..seg {
                    let s0 = phase + i as f32 / seg as f32 * 0.09;
                    if s0 > 1.0 { continue; }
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
        // orbiting icons (apps) / media tiles (studio), outside centre keep-out
        let keep = Vec2::new(340.0, 210.0);
        let n = 14;
        for i in 0..n {
            let band = (i % 4) as f32;
            let radius = 300.0 + band * 130.0;
            let speed = 0.055 - band * 0.008; // rad/s, inner faster, clockwise
            let ang = t * speed + i as f32 * std::f32::consts::TAU / n as f32;
            let pos = centre + Vec2::new(ang.cos() * radius * 1.25, ang.sin() * radius * 0.72);
            if (pos.x - centre.x).abs() < keep.x && (pos.y - centre.y).abs() < keep.y {
                continue; // keep-out: never enter the centre text block
            }
            if !rect.contains(pos) {
                continue;
            }
            if studio {
                let tile = Rect::from_center_size(pos, Vec2::new(150.0, 96.0));
                painter.rect(tile, Rounding::same(14.0), p.muted_surface, Stroke::new(1.0_f32, p.border));
                let labels = ["Image", "Video", "3D", "Audio", "World"];
                painter.text(pos, Align2::CENTER_CENTER, labels[i % labels.len()], FontId::proportional(15.0), p.muted);
            } else if let Some(tex) = self.tex(ctx, APPS[i % APPS.len()].id) {
                let icon = Rect::from_center_size(pos, Vec2::splat(76.0));
                painter.image(tex, icon, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
            }
        }
        // centre block
        if studio {
            if let Some(tex) = self.tex(ctx, "masonstudio") {
                let r = Rect::from_center_size(centre + Vec2::new(0.0, -150.0), Vec2::splat(112.0));
                painter.image(tex, r, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
            }
            painter.text(centre + Vec2::new(0.0, -70.0), Align2::CENTER_CENTER, "Mason Studio", FontId::proportional(40.0), p.text);
            painter.text(centre + Vec2::new(0.0, -30.0), Align2::CENTER_CENTER, "Create images and video with AI", FontId::proportional(17.0), p.muted);
        } else {
            if let Some(tex) = self.tex(ctx, "mason-m") {
                let r = Rect::from_center_size(centre + Vec2::new(0.0, -150.0), Vec2::splat(96.0));
                painter.image(tex, r, Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0)), Color32::WHITE);
            }
            painter.text(centre + Vec2::new(0.0, -70.0), Align2::CENTER_CENTER, "Eighteen apps. One Mason.", FontId::proportional(40.0), p.text);
            painter.text(centre + Vec2::new(0.0, -30.0), Align2::CENTER_CENTER, "Every tool you need, in one launcher", FontId::proportional(17.0), p.muted);
        }
        let (b1, b2) = if studio { ("Download Studio", "Use on Web") } else { ("Download Launcher", "Browse Mason Apps") };
        for (i, label) in [b1, b2].iter().enumerate() {
            let btn = Rect::from_center_size(centre + Vec2::new(if i == 0 { -130.0 } else { 130.0 }, 34.0), Vec2::new(240.0, 52.0));
            if i == 0 {
                painter.rect(btn, Rounding::same(8.0), p.dark_btn, Stroke::NONE);
                painter.text(btn.center(), Align2::CENTER_CENTER, *label, FontId::proportional(16.0), if self.dark { Color32::BLACK } else { Color32::WHITE });
            } else {
                painter.rect(btn, Rounding::same(8.0), p.surface, Stroke::new(1.0_f32, p.border));
                painter.text(btn.center(), Align2::CENTER_CENTER, *label, FontId::proportional(16.0), p.text);
            }
        }
        painter.text(
            centre + Vec2::new(0.0, 86.0),
            Align2::CENTER_CENTER,
            "Windows · macOS · Linux · Android · iOS · Web",
            FontId::proportional(13.5),
            p.muted,
        );
        ctx.request_repaint(); // smooth orbital animation, drawn by Rust
    }
}

impl eframe::App for MasonApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        self.frames += 1;
        // screenshot proof mode: MASON_SHOT=/path/out.png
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
            if self.frames > 40 && !self.shot_sent {
                self.shot_sent = true;
                ctx.send_viewport_cmd(egui::ViewportCommand::Screenshot);
            }
            ctx.request_repaint();
        }
        let p = palette(self.dark);
        let mut style = (*ctx.style()).clone();
        style.visuals = if self.dark { egui::Visuals::dark() } else { egui::Visuals::light() };
        style.visuals.panel_fill = p.bg;
        style.visuals.window_fill = p.surface;
        ctx.set_style(style);
        self.header(ctx, p);
        egui::CentralPanel::default()
            .frame(egui::Frame::none().fill(p.bg))
            .show(ctx, |ui| match self.tab {
                Tab::Home => self.orbital(ctx, ui, p, false),
                Tab::Studio => self.orbital(ctx, ui, p, true),
                Tab::Apps => self.store(ctx, ui, p, APPS, "Mason Apps"),
                Tab::Games => self.store(ctx, ui, p, GAMES, "Games"),
                Tab::Fonts => self.store(ctx, ui, p, &[], "Fonts"),
                Tab::Support => {
                    ui.add_space(30.0);
                    ui.horizontal(|ui| {
                        ui.add_space(30.0);
                        ui.vertical(|ui| {
                            ui.label(RichText::new("Support").size(26.0).strong().color(p.text));
                            ui.add_space(12.0);
                            for line in [
                                "How do I install an app?  Open Mason Apps and press Install.",
                                "How do updates work?  The launcher checks and updates in-app.",
                                "Which platforms?  Windows, macOS, Linux, Android, iOS and Web.",
                                "Need help?  GitHub Issues — rofiqmpi/Mason",
                            ] {
                                ui.label(RichText::new(line).size(15.0).color(p.muted));
                                ui.add_space(8.0);
                            }
                        });
                    });
                }
            });
    }
}

fn main() -> eframe::Result<()> {
    let options = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_title("Mason")
            .with_inner_size([1440.0, 900.0])
            .with_min_inner_size([380.0, 560.0]),
        ..Default::default()
    };
    eframe::run_native("Mason", options, Box::new(|_cc| Ok(Box::new(MasonApp::new()))))
}
