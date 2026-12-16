//! PDF-Kombi: the small native part of the app.
//!
//! It only reads and writes files on this computer and keeps the settings in a
//! local JSON file. There is no network code in this app.

use std::fs::{self, OpenOptions};
use std::io::{ErrorKind, Write};
use std::path::{Path, PathBuf};

use serde_json::Value;
use tauri::ipc::{InvokeBody, Request, Response};
use tauri::{AppHandle, Manager};

const SETTINGS_FILE: &str = "settings.json";

/// Error code for "this is not a PDF file"; the user interface shows a translated message.
const NOT_PDF: &str = "not_pdf";

/// True if the data looks like a PDF: "%PDF-" within the first 1024 bytes
/// (the PDF standard allows a few bytes before it).
fn looks_like_pdf(bytes: &[u8]) -> bool {
    bytes[..bytes.len().min(1024)].windows(5).any(|w| w == b"%PDF-")
}

fn has_pdf_extension(path: &Path) -> bool {
    path.extension()
        .and_then(|e| e.to_str())
        .is_some_and(|e| e.eq_ignore_ascii_case("pdf"))
}

/// Reads a PDF file and returns its bytes to the user interface.
/// Only regular files ending in ".pdf" whose content is a PDF are read.
#[tauri::command]
fn read_file(path: String) -> Result<Response, String> {
    let path = Path::new(&path);
    if !has_pdf_extension(path) || !path.is_file() {
        return Err(NOT_PDF.into());
    }
    let bytes = fs::read(path).map_err(|e| e.to_string())?;
    if !looks_like_pdf(&bytes) {
        return Err(NOT_PDF.into());
    }
    Ok(Response::new(bytes))
}

/// Sizes of the given files in bytes (0 if unknown), to warn before very large jobs.
#[tauri::command]
fn file_sizes(paths: Vec<String>) -> Vec<u64> {
    paths
        .iter()
        .map(|p| fs::metadata(p).map(|m| m.len()).unwrap_or(0))
        .collect()
}

/// True if the path exists and is a folder.
#[tauri::command]
fn is_dir(path: String) -> bool {
    Path::new(&path).is_dir()
}

/// Language of the operating system, e.g. "de-DE" or "en-US".
#[tauri::command]
fn system_locale() -> String {
    sys_locale::get_locale().unwrap_or_else(|| "en".into())
}

/// Saves the combined PDF. The bytes come as the raw request body, folder and
/// name (without ".pdf") as URL-encoded headers. Existing files are never
/// overwritten: "Name (2).pdf", "Name (3).pdf", … are used instead.
/// Returns the full path of the new file.
#[tauri::command]
fn save_pdf(request: Request<'_>) -> Result<String, String> {
    let bytes = match request.body() {
        InvokeBody::Raw(bytes) => bytes,
        _ => return Err("no PDF data received".into()),
    };
    let header = |key: &str| -> Result<String, String> {
        let raw = request
            .headers()
            .get(key)
            .and_then(|v| v.to_str().ok())
            .ok_or_else(|| format!("missing {key}"))?;
        urlencoding::decode(raw)
            .map(|s| s.into_owned())
            .map_err(|e| e.to_string())
    };
    let dir = PathBuf::from(header("x-dir")?);
    let name = header("x-name")?;
    write_unique(&dir, &name, bytes).map(|p| p.to_string_lossy().into_owned())
}

fn write_unique(dir: &Path, name: &str, bytes: &[u8]) -> Result<PathBuf, String> {
    if !looks_like_pdf(bytes) {
        return Err("only PDF data can be saved".into());
    }
    if !dir.is_dir() {
        return Err(format!("folder not found: {}", dir.display()));
    }
    let name = name.trim();
    if name.is_empty() || name.contains(['/', '\\']) || name == "." || name == ".." {
        return Err(format!("invalid file name: {name}"));
    }
    for n in 1..10_000 {
        let file_name = if n == 1 {
            format!("{name}.pdf")
        } else {
            format!("{name} ({n}).pdf")
        };
        let path = dir.join(file_name);
        match OpenOptions::new().write(true).create_new(true).open(&path) {
            Ok(mut file) => {
                if let Err(e) = file.write_all(bytes).and_then(|_| file.sync_all()) {
                    let _ = fs::remove_file(&path);
                    return Err(e.to_string());
                }
                return Ok(path);
            }
            Err(e) if e.kind() == ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(e.to_string()),
        }
    }
    Err("too many files with the same name".into())
}

fn settings_path(app: &AppHandle) -> Result<PathBuf, String> {
    app.path()
        .app_config_dir()
        .map(|dir| dir.join(SETTINGS_FILE))
        .map_err(|e| e.to_string())
}

/// Settings from the local settings file, or an empty object.
#[tauri::command]
fn load_settings(app: AppHandle) -> Value {
    settings_path(&app)
        .ok()
        .and_then(|p| fs::read_to_string(p).ok())
        .and_then(|s| serde_json::from_str::<Value>(&s).ok())
        .filter(Value::is_object)
        .unwrap_or_else(|| Value::Object(Default::default()))
}

#[tauri::command]
fn save_settings(app: AppHandle, settings: Value) -> Result<(), String> {
    if !settings.is_object() {
        return Err("settings must be an object".into());
    }
    let path = settings_path(&app)?;
    if let Some(dir) = path.parent() {
        fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    }
    let text = serde_json::to_string_pretty(&settings).map_err(|e| e.to_string())?;
    fs::write(path, text).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            read_file,
            file_sizes,
            is_dir,
            system_locale,
            save_pdf,
            load_settings,
            save_settings
        ])
        .run(tauri::generate_context!())
        .expect("error while running PDF-Kombi");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn never_overwrites_existing_files() {
        let dir = std::env::temp_dir().join(format!("pdf-kombi-test-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let a = write_unique(&dir, "Rechnung_kombiniert", b"%PDF-one").unwrap();
        let b = write_unique(&dir, "Rechnung_kombiniert", b"%PDF-two").unwrap();
        assert_eq!(a.file_name().unwrap(), "Rechnung_kombiniert.pdf");
        assert_eq!(b.file_name().unwrap(), "Rechnung_kombiniert (2).pdf");
        assert_eq!(fs::read(&a).unwrap(), b"%PDF-one");
        assert_eq!(fs::read(&b).unwrap(), b"%PDF-two");
        fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn rejects_bad_names_and_missing_folders() {
        let dir = std::env::temp_dir();
        assert!(write_unique(&dir, "../evil", b"%PDF-x").is_err());
        assert!(write_unique(&dir, "", b"%PDF-x").is_err());
        assert!(write_unique(&dir.join("does-not-exist-pdf-kombi"), "a", b"%PDF-x").is_err());
        assert!(write_unique(&dir, "no-pdf-data", b"hello").is_err());
    }

    #[test]
    fn reads_only_pdf_files() {
        let dir = std::env::temp_dir().join(format!("pdf-kombi-read-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let pdf = dir.join("a.PDF");
        let fake = dir.join("fake.pdf");
        let txt = dir.join("secret.txt");
        fs::write(&pdf, b"%PDF-1.7 data").unwrap();
        fs::write(&fake, b"not a pdf").unwrap();
        fs::write(&txt, b"%PDF-1.7 but wrong extension").unwrap();
        let s = |p: &Path| p.to_string_lossy().into_owned();
        assert!(read_file(s(&pdf)).is_ok());
        assert_eq!(read_file(s(&fake)).err().as_deref(), Some(NOT_PDF));
        assert_eq!(read_file(s(&txt)).err().as_deref(), Some(NOT_PDF));
        assert_eq!(read_file(s(&dir)).err().as_deref(), Some(NOT_PDF));
        assert_eq!(file_sizes(vec![s(&pdf), s(&dir.join("missing.pdf"))]), vec![13, 0]);
        fs::remove_dir_all(&dir).unwrap();
    }
}
