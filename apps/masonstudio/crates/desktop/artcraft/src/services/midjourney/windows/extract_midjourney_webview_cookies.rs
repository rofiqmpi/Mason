use cookie_store_wrapper::cookie_store::CookieStore;
use errors::AnyhowResult;
use tauri::WebviewWindow;
#[cfg(not(any(target_os = "android", target_os = "ios")))]
use url::Url;

#[cfg(not(any(target_os = "android", target_os = "ios")))]
pub fn extract_midjourney_webview_cookies(webview: &WebviewWindow) -> AnyhowResult<CookieStore> {
  let mut store = CookieStore::empty();
  for origin in ["https://www.midjourney.com/", "https://midjourney.com/"] {
    let origin = Url::parse(origin)?;
    for cookie in webview.cookies_for_url(origin.clone())? {
      // Tauri's cookie serialization retains path, domain, Secure, HttpOnly,
      // SameSite, and expiry. The jar deduplicates by domain/path/name.
      store.apply_set_cookie_header(&cookie.to_string(), &origin);
    }
  }
  Ok(store)
}

#[cfg(any(target_os = "android", target_os = "ios"))]
pub fn extract_midjourney_webview_cookies(_webview: &WebviewWindow) -> AnyhowResult<CookieStore> {
  // Tauri cookie extraction is desktop-only; mobile has no cookie access.
  Ok(CookieStore::empty())
}
