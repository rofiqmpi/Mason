//! Community and project links (shown in Help ▸, the About dialog, the start screen and the
//! header's Support button).

pub const APP_NAME: &str = "EffectMason";
pub const DISCORD: &str = "https://github.com/rofiqmpi/Mason/issues";
pub const WEBSITE: &str = "https://masonapps.pages.dev";
pub const APP_PAGE: &str = "https://effectmason.pages.dev";
pub const GITHUB: &str = "https://github.com/rofiqmpi/Mason";
pub const ISSUES: &str = "https://github.com/rofiqmpi/Mason/issues";

/// Sibling apps of the Mason family: (name, app id).
pub const SIBLINGS: &[(&str, &str)] = &[
    ("PhotoMason", "photomason"),
    ("VectorMason", "vectormason"),
    ("FilmMason", "filmmason"),
    ("LightMason", "lightmason"),
    ("PdfMason", "pdfmason"),
    ("DesignMason", "designmason"),
];

pub fn github_of(slug: &str) -> String {
    let _ = slug;
    "https://github.com/rofiqmpi/Mason".to_string()
}
pub fn page_of(slug: &str) -> String {
    format!("https://{slug}.pages.dev")
}
