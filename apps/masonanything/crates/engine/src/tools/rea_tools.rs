//! REA (Reverse Engineer Anything) as an optional external engine: a second,
//! independent static analysis of a JavaScript/Electron app, run as a program
//! (never linked) and read back as JSON evidence. The target is inspected,
//! never executed. Deep mode only, like every tool that reads a target's code.

use super::external_disasm_tools::{locate, run};
use super::native_common::{params_json, spec};
use super::static_input::builder;
use crate::tool::{Ctx, Effects, Requires, ToolOutput, ToolSpec, Toolset, parse_params, schema_of};
use craft_anything_engines::rea;
use craft_anything_evidence::{Authority, Confidence, Coverage, Limitation, Subject, ToolError};
use schemars::JsonSchema;
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::path::PathBuf;

pub fn specs() -> Vec<ToolSpec> {
    let eng = Requires::Engine("rea");
    vec![
        spec(
            "js_rea_analyze",
            "Analyze a JavaScript app with REA",
            "Static analysis of a JavaScript or Electron app (absolute path of a directory, ASAR or JS file) with REA, an optional external engine: modules, functions, endpoints and boundaries, with REA's own coverage and limitations. The target is inspected, never run. detail=complete returns REA's full evidence view instead of its summary. Use only on software you own or are authorized to examine. Optional engine.",
            "Get REA's independent evidence about how a JavaScript app is put together.",
            Toolset::Javascript,
            Effects::LAUNCHES_PROCESS,
            eng,
            schema_of::<AnalyzeParams>,
            js_rea_analyze,
        ),
        spec(
            "engines_rea_check",
            "Check REA's engines",
            "Run REA's own health check: which of its analysis engines (Ghidra, Hopper, IDA, jadx…) it can find on this computer, and what is missing. Optional engine.",
            "See which deeper REA analyses this computer can do.",
            Toolset::Javascript,
            Effects::LAUNCHES_PROCESS,
            eng,
            schema_of::<DoctorParams>,
            engines_rea_check,
        ),
    ]
}

#[derive(Debug, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct AnalyzeParams {
    /// Absolute path of the JavaScript/Electron app (directory, ASAR or JS file).
    pub path: String,
    /// Ask REA for its complete evidence view instead of the summary.
    #[serde(default)]
    pub complete: bool,
}

#[derive(Debug, Deserialize, Serialize, JsonSchema)]
#[serde(deny_unknown_fields)]
pub struct DoctorParams {}

fn target_path(path: &str) -> Result<PathBuf, ToolError> {
    let p = PathBuf::from(path);
    if !p.is_absolute() {
        return Err(ToolError::invalid("path must be absolute"));
    }
    if !p.exists() {
        return Err(ToolError::invalid(format!("no such file or folder: {path}")));
    }
    Ok(p)
}

fn js_rea_analyze(ctx: &mut Ctx<'_>, params: serde_json::Value) -> Result<ToolOutput, ToolError> {
    let p: AnalyzeParams = parse_params(params)?;
    let target = target_path(&p.path)?;
    let exe = locate(ctx, "rea")?;
    let args = rea::analyze_javascript_args(&target, p.complete);
    ctx.report(None, "Analyzing with REA");
    let out = run(ctx, &exe, &args, "rea")?;
    let report = rea::parse_report(&out.stdout_text());
    let Some(report) = report else {
        return Err(craft_anything_platform::process::nonzero_error("rea", &out)
            .with_remediation("REA did not print a JSON report; check its version (verified against rea-agents 7.2.0)."));
    };
    if !out.success {
        return Err(craft_anything_platform::process::nonzero_error("rea", &out));
    }
    let (status, examined, total) = rea::coverage(&report).unwrap_or_else(|| ("unknown".to_string(), 0, 0));
    let mut lims: Vec<Limitation> = rea::limitations(&report)
        .into_iter()
        .map(|text| Limitation::new("rea_limitation", text))
        .collect();
    lims.push(Limitation::new(
        "external_engine",
        format!("Evidence comes from the installed REA program (verified against rea-agents {}); other versions may report differently.", rea::VERIFIED_VERSION),
    ));
    if out.stdout_truncated {
        lims.push(Limitation::new("output_capped", "REA printed more than 16 MiB; the report was cut off."));
    }
    let name = target.file_name().map(|n| n.to_string_lossy().into_owned());
    let subject = Subject { kind: "javascript".into(), sha256: None, name };
    let e = builder(ctx, "js_rea_analyze", subject, params_json(&p))
        .result(json!({
            "tool": exe,
            "arguments": args,
            "exit_code": out.code,
            "coverage_status": status,
            "report": report,
        }))
        .summary(format!("REA analyzed {} ({status}, {examined}/{total} examined).", p.path))
        .confidence(Confidence::Observed)
        .authority(Authority::OutsideService)
        .limitations(lims)
        .coverage(Coverage::page(examined, total.max(examined), 0))
        .build()?;
    Ok(ToolOutput::evidence(e))
}

fn engines_rea_check(ctx: &mut Ctx<'_>, params: serde_json::Value) -> Result<ToolOutput, ToolError> {
    let p: DoctorParams = parse_params(params)?;
    let exe = locate(ctx, "rea")?;
    let args = rea::doctor_args();
    let out = run(ctx, &exe, &args, "rea")?;
    let text = format!("{}\n{}", out.stdout_text(), out.stderr_text());
    let subject = Subject { kind: "engine".into(), sha256: None, name: Some("REA".into()) };
    let e = builder(ctx, "engines_rea_check", subject, params_json(&p))
        .result(json!({"tool": exe, "exit_code": out.code, "doctor": text.trim()}))
        .summary("REA reported which of its analysis engines it can find.".to_string())
        .confidence(Confidence::Observed)
        .authority(Authority::OutsideService)
        .coverage(Coverage::complete(1))
        .build()?;
    Ok(ToolOutput::evidence(e))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{CallOptions, Caller, Consent, Engine};

    #[test]
    fn bad_paths_are_refused_before_running() {
        let mut s = crate::testing::session();
        let stand_in = craft_anything_testkit::temp_file("rea.exe", b"");
        s.settings.engines.tools.rea = Some(stand_in);
        let e = Engine::new(s);
        for bad in [json!({"path": "relative/app"}), json!({"path": "/no/such/rea-target-xyz"})] {
            assert!(e.call("js_rea_analyze", bad.clone(), CallOptions::new(Caller::Mcp)).is_err(), "{bad}");
        }
    }

    /// A real analysis, only where `MASONANYTHING_TEST_REA` names the rea program
    /// and `MASONANYTHING_TEST_REA_APP` a JavaScript app folder to analyze.
    #[test]
    fn live_analyze_with_rea() {
        let (Some(exe), Some(app)) = (std::env::var_os("MASONANYTHING_TEST_REA"), std::env::var("MASONANYTHING_TEST_REA_APP").ok()) else { return };
        let mut s = crate::testing::session();
        s.settings.engines.tools.rea = Some(exe.into());
        let e = Engine::new(s);
        let out = e.call("js_rea_analyze", json!({"path": app}), CallOptions::new(Caller::Mcp).with_consent(Consent::Granted));
        let Ok(ToolOutput::Evidence(ev)) = out else {
            panic!("REA analysis failed: {:?}", out.err())
        };
        let r = serde_json::to_value(&*ev).unwrap()["result"].clone();
        assert_eq!(r["coverage_status"], "complete-within-view", "{r}");
    }
}
