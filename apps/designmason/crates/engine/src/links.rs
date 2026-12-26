//! Mason community and project links (Help menu, About, start screen, CLI, MCP).

use serde_json::{Value, json};

/// The app's upstream slug (source repository name).
pub const APP: &str = "designcraft";
/// Where to get support.
pub const DISCORD: &str = "https://github.com/rofiqmpi/Mason/issues";
/// The Mason website.
pub const WEBSITE: &str = "https://masonapps.pages.dev";
/// DesignMason's web app.
pub const APP_PAGE: &str = "https://designmason.pages.dev";
/// DesignCraft's source repository.
pub const GITHUB: &str = "https://github.com/storytold/designcraft";
/// Where to report bugs and request features.
pub const ISSUES: &str = "https://github.com/storytold/designcraft/issues";

/// All links as JSON (the `app.links` command).
pub fn all() -> Value {
    json!({
        "discord": DISCORD,
        "website": WEBSITE,
        "appPage": APP_PAGE,
        "github": GITHUB,
        "issues": ISSUES,
    })
}

/// A link by key (`discord`, `website`, `appPage`, `github`, `issues`).
pub fn get(key: &str) -> Option<&'static str> {
    Some(match key {
        "discord" => DISCORD,
        "website" => WEBSITE,
        "appPage" => APP_PAGE,
        "github" => GITHUB,
        "issues" => ISSUES,
        _ => return None,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn links_follow_the_app_slug() {
        assert!(APP_PAGE.starts_with("https://designmason."));
        assert!(GITHUB.ends_with(&format!("/storytold/{APP}")));
        assert!(ISSUES.starts_with(GITHUB));
        for k in ["discord", "website", "appPage", "github", "issues"] {
            assert!(get(k).is_some_and(|u| u.starts_with("https://")), "{k}");
            assert_eq!(all()[k], get(k).unwrap());
        }
    }
}
