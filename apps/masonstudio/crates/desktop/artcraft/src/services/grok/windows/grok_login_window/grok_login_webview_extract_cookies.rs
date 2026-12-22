use cookie_store::cookie_store::CookieStore;
use errors::AnyhowResult;
#[cfg(not(any(target_os = "android", target_os = "ios")))]
use once_cell::sync::Lazy;
#[cfg(not(any(target_os = "android", target_os = "ios")))]
use reqwest::Url;
use tauri::webview::Cookie;
use tauri::WebviewWindow;

//static WWW_COOKIE_URL: Lazy<Url> = Lazy::new(|| {
//  Url::parse("https://www.grok.com").expect("URL should parse")
//});

#[cfg(not(any(target_os = "android", target_os = "ios")))]
static ROOT_COOKIE_URL: Lazy<Url> = Lazy::new(|| {
  Url::parse("https://grok.com").expect("URL should parse")
});

pub fn grok_login_webview_extract_cookies(webview: &WebviewWindow) -> AnyhowResult<CookieStore> {
  let mut cookie_store = CookieStore::empty();
  let cookies = get_all_grok_cookies(webview)?;
  for cookie in cookies.iter() {
    cookie_store.add_cookie_name_and_value(
      cookie.name().to_string(),
      cookie.value().to_string(),
    );
  }
  Ok(cookie_store)
}

#[cfg(not(any(target_os = "android", target_os = "ios")))]
fn get_all_grok_cookies(webview: &WebviewWindow) -> AnyhowResult<Vec<Cookie>> {
  //let www_cookies = webview.cookies_for_url(WWW_COOKIE_URL.clone())?;
  let root_cookies = webview.cookies_for_url(ROOT_COOKIE_URL.clone())?;

  let mut all_cookies = root_cookies;
  //let mut cookie_names = HashSet::new();

  //for cookie in root_cookies.iter() {
  //  if !cookie_names.contains(cookie.name()) {
  //    cookie_names.insert(cookie.name().to_string());
  //    all_cookies.push(cookie.clone());
  //  }
  //}

  Ok(all_cookies)
}

#[cfg(any(target_os = "android", target_os = "ios"))]
fn get_all_grok_cookies(_webview: &WebviewWindow) -> AnyhowResult<Vec<Cookie>> {
  // Tauri cookie extraction is desktop-only; mobile has no cookie access.
  Ok(Vec::new())
}
