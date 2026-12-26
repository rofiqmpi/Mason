//! Mason startup splash: approved light 3D-cartoon card (artwork, logo, name,
//! version, description, support) shown over the first frames, then faded out.
//! The card is pre-rendered (assets/splash.jpg); only the loading-bar fill and
//! percentage are drawn here. Never blocks startup: any decode failure skips
//! the splash, and `MASON_NO_SPLASH=1` disables it (tests/agents).

use std::cell::RefCell;
use std::time::Instant;

const CARD_JPG: &[u8] = include_bytes!("../assets/splash.jpg");
const SHOW_SECS: f32 = 1.6;
const FADE_SECS: f32 = 0.35;
// Loading-bar track inside the 1200x800 card image (render_cards.py BAR).
const BAR: (f32, f32, f32, f32) = (66.0 / 1200.0, 716.0 / 800.0, 770.0 / 1200.0, 730.0 / 800.0);

thread_local! {
    static STATE: RefCell<Option<(Instant, Option<egui::TextureHandle>)>> = const { RefCell::new(None) };
}

/// Draw the splash over the current frame if it is still within its window.
pub fn show(ctx: &egui::Context) {
    if std::env::var_os("MASON_NO_SPLASH").is_some() {
        return;
    }
    let (elapsed, texture) = STATE.with(|state| {
        let mut state = state.borrow_mut();
        let (start, texture) = state.get_or_insert_with(|| {
            let texture = image::load_from_memory(CARD_JPG).ok().map(|img| {
                let rgb = img.to_rgb8();
                let size = [rgb.width() as usize, rgb.height() as usize];
                ctx.load_texture(
                    "mason-splash",
                    egui::ColorImage::from_rgb(size, rgb.as_raw()),
                    egui::TextureOptions::LINEAR,
                )
            });
            (Instant::now(), texture)
        });
        (start.elapsed().as_secs_f32(), texture.clone())
    });
    if elapsed >= SHOW_SECS {
        return;
    }
    let Some(texture) = texture else { return };
    ctx.request_repaint();
    let alpha = if elapsed > SHOW_SECS - FADE_SECS {
        ((SHOW_SECS - elapsed) / FADE_SECS).clamp(0.0, 1.0)
    } else {
        1.0
    };
    let progress = (elapsed / SHOW_SECS).clamp(0.0, 1.0);
    let screen = ctx.content_rect();
    let card_w = (screen.width() * 0.94).min(760.0);
    let card_h = (card_w * 2.0 / 3.0).min(screen.height() * 0.92);
    let card = egui::Rect::from_center_size(screen.center(), egui::vec2(card_w, card_h));
    let painter = ctx.layer_painter(egui::LayerId::new(
        egui::Order::Foreground,
        egui::Id::unique("mason-splash"),
    ));
    let fade = |c: egui::Color32| c.gamma_multiply(alpha);
    painter.rect_filled(screen, 0.0, fade(egui::Color32::from_rgb(238, 242, 246)));
    painter.image(
        texture.id(),
        card,
        egui::Rect::from_min_max(egui::pos2(0.0, 0.0), egui::pos2(1.0, 1.0)),
        fade(egui::Color32::WHITE),
    );
    // Loading-bar fill over the track baked into the card.
    let bar = egui::Rect::from_min_max(
        egui::pos2(card.left() + BAR.0 * card.width(), card.top() + BAR.1 * card.height()),
        egui::pos2(card.left() + BAR.2 * card.width(), card.top() + BAR.3 * card.height()),
    );
    let fill = egui::Rect::from_min_max(
        bar.min,
        egui::pos2(bar.left() + bar.width() * progress, bar.bottom()),
    );
    painter.rect_filled(fill, bar.height() / 2.0, fade(egui::Color32::from_rgb(47, 111, 237)));
    painter.text(
        egui::pos2(bar.left() + 118.0 * card.width() / 1200.0, bar.top() - 30.0 * card.height() / 800.0),
        egui::Align2::LEFT_TOP,
        format!("{}%", (progress * 100.0).round() as u32),
        egui::FontId::proportional(15.0 * card.width() / 760.0),
        fade(egui::Color32::from_rgb(51, 65, 92)),
    );
}
