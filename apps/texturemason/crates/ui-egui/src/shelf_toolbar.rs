//! The shelf's footer: the side pane toggles at the start; import, new panel, reset query and refresh at the end

use craft::behavior::cursor::IconId;
use craft::ui::contract::PopupKind;
use craft::ui::sections::{FooterAction, FooterBar};
use egui::Ui;
use egui_phosphor::regular as ic;

use crate::TextureCraftApp;
use crate::i18n::tr;
use crate::shelf_query::ShelfQuery;

// PLAN: assumed `FooterOutput::responses: Vec<Response>` in action order and `PopupKind` exported from `craft::ui::contract`. The Refresh flag is kept in egui's memory under the footer ui's id because this function receives no `cx`.

/// The footer actions, in order: Saved searches and Filter by path sit at the start, the rest at the end
const REFRESH: usize = 5;

/// The footer bar of an Assets panel
pub(crate) fn footer(app: &mut TextureCraftApp, ui: &mut Ui, query: &mut ShelfQuery) {
    let ctx = ui.ctx().clone();
    let open_id = ui.make_persistent_id("shelf_refresh_open");
    let mut open = ui.data(|data| data.get_temp::<bool>(open_id)).unwrap_or(false);
    let panes = &app.ui.shelf_panes;
    let icon = |glyph: &'static str| IconId::new(glyph);
    let actions = [
        FooterAction::new(icon(ic::BOOKMARKS_SIMPLE), tr("Saved searches")).pressed(panes.saved_searches),
        FooterAction::new(icon(ic::TREE_STRUCTURE), tr("Filter by path")).pressed(panes.filter_by_path),
        FooterAction::new(icon(ic::PLUS), tr("Import resources...")),
        FooterAction::new(icon(ic::FOLDER), tr("New Assets panel")),
        FooterAction::new(icon(ic::X_CIRCLE), tr("Reset query")),
        FooterAction::new(icon(ic::ARROWS_CLOCKWISE), tr("Refresh")).popup(PopupKind::Dialog).expanded(open),
    ];
    let out = FooterBar::actions(actions).at_start(2).show_footer(ui);
    let responses = &out.responses;
    // A narrow footer (e.g. a phone-width window) collapses the end actions:
    // `responses` then holds only the at_start actions (len 2), so indexing
    // the end actions panics ("index out of bounds: the len is 2 but the
    // index is 2" on first load at 390px wide). A collapsed action was not
    // shown, so it cannot have been clicked; treat it as absent.
    let clicked = |index: usize| responses.get(index).is_some_and(|r| r.clicked());

    if clicked(0) {
        app.ui.shelf_panes.saved_searches = !app.ui.shelf_panes.saved_searches;
    }
    if clicked(1) {
        app.ui.shelf_panes.filter_by_path = !app.ui.shelf_panes.filter_by_path;
    }
    if clicked(2) {
        crate::menus::invoke(app, &ctx, "resource.import");
    }
    if clicked(3) {
        app.ui.dock.focus(crate::docking::Panel::AssetsSecond);
    }
    if clicked(4) {
        *query = ShelfQuery::default();
    }
    if clicked(REFRESH) {
        open = !open;
    }
    if let Some(refresh) = responses.get(REFRESH) {
        crate::shelf_updates::popover(app, ui, refresh, &mut open);
    }
    ui.data_mut(|data| data.insert_temp(open_id, open));
}
