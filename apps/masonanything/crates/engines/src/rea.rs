//! REA (Reverse Engineer Anything, an external MIT-licensed program) as an optional engine.
//!
//! MasonAnything never links REA: it runs the `rea` command the person installed
//! (`npm install -g rea-agents@<exact-version>`, or a path set in Settings → Engines) and
//! reads its JSON evidence. Only static analysis commands are used here, so the target
//! program is inspected, never executed. REA's own license and notices stay with REA;
//! nothing of REA is copied into MasonAnything.

use serde_json::Value;
use std::path::Path;

/// The REA version this integration was verified against. Other versions may work;
/// their JSON shape is read defensively and unknown fields are passed through.
pub const VERIFIED_VERSION: &str = "7.2.0";

/// Arguments for REA's static JavaScript/Electron analysis of `target`
/// (a directory, ASAR or JS file). `--json` keeps the evidence machine-readable;
/// `complete` asks for the full evidence view instead of the summary.
pub fn analyze_javascript_args(target: &Path, complete: bool) -> Vec<String> {
    let mut args = vec![
        "analyze-javascript-application".to_string(),
        target.display().to_string(),
        "--json".to_string(),
    ];
    if complete {
        args.extend(["--detail".to_string(), "complete".to_string()]);
    }
    args
}

/// Arguments for REA's own health check (which analysis engines it can find).
pub fn doctor_args() -> Vec<String> {
    vec!["doctor".to_string()]
}

/// The coverage REA reported for an analysis, when its JSON carries one:
/// `(status, examined, total)`, e.g. `("complete-within-view", 4, 4)`.
pub fn coverage(report: &Value) -> Option<(String, u64, u64)> {
    let cov = report
        .pointer("/summary/normalized_result/coverage")
        .or_else(|| report.pointer("/normalized_result/coverage"))
        .or_else(|| report.get("coverage"))?;
    Some((
        cov.get("status")?.as_str()?.to_string(),
        cov.get("examined")?.as_u64()?,
        cov.get("total")?.as_u64()?,
    ))
}

/// The limitations REA itself declared for an analysis, verbatim.
pub fn limitations(report: &Value) -> Vec<String> {
    let list = report
        .pointer("/summary/normalized_result/limitations")
        .or_else(|| report.pointer("/normalized_result/limitations"))
        .or_else(|| report.get("limitations"));
    match list.and_then(Value::as_array) {
        Some(items) => items.iter().filter_map(|v| v.as_str().map(str::to_string)).collect(),
        None => Vec::new(),
    }
}

/// Parse REA's stdout as one JSON document. REA prints the report as a single
/// JSON object; anything else is reported as an error by the caller.
pub fn parse_report(stdout: &str) -> Option<Value> {
    serde_json::from_str(stdout.trim()).ok()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn arguments_are_static_and_json() {
        assert_eq!(
            analyze_javascript_args(Path::new("/tmp/app"), false),
            ["analyze-javascript-application", "/tmp/app", "--json"]
        );
        assert_eq!(
            analyze_javascript_args(Path::new("/tmp/app"), true),
            ["analyze-javascript-application", "/tmp/app", "--json", "--detail", "complete"]
        );
        assert_eq!(doctor_args(), ["doctor"]);
    }

    #[test]
    fn reads_coverage_and_limitations() {
        // Shape verified against rea-agents 7.2.0 on 2026-12-22.
        let report = json!({
            "summary": {"normalized_result": {
                "coverage": {"status": "complete-within-view", "examined": 4, "total": 4},
                "limitations": ["Boundary extraction covers unshadowed coercions."]
            }}
        });
        assert_eq!(coverage(&report), Some(("complete-within-view".to_string(), 4, 4)));
        assert_eq!(limitations(&report), ["Boundary extraction covers unshadowed coercions."]);
        assert_eq!(coverage(&json!({})), None);
        assert!(limitations(&json!({})).is_empty());
        assert!(parse_report("{\"a\":1}").is_some());
        assert!(parse_report("not json").is_none());
    }
}
