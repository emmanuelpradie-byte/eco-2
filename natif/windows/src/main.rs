// Économat Pro pour Windows : une fenêtre qui ouvre l'appli en ligne, donc toujours à jour.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::webview::NewWindowResponse;
use tauri::{WebviewUrl, WebviewWindowBuilder};

const SITE: &str = "https://emmanuelpradie-byte.github.io/eco-2/";

fn ouvrir_dehors(url: &str) {
    let _ = tauri_plugin_opener::open_url(url, None::<&str>);
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            WebviewWindowBuilder::new(app, "main", WebviewUrl::External(SITE.parse().unwrap()))
                .title("Économat Pro")
                .inner_size(1400.0, 900.0)
                .min_inner_size(380.0, 600.0)
                .center()
                .initialization_script("window.ECO_NATIF='win';")
                // la fenêtre reste sur l'appli ; tout autre site s'ouvre dans le navigateur
                .on_navigation(|url| {
                    if url.scheme() == "blob" || url.scheme() == "about" || url.as_str().starts_with(SITE) {
                        return true;
                    }
                    if url.scheme() == "https" || url.scheme() == "http" || url.scheme() == "mailto" {
                        ouvrir_dehors(url.as_str());
                    }
                    false
                })
                .on_new_window(|url, _| {
                    if url.scheme() == "blob" {
                        return NewWindowResponse::Allow;
                    }
                    if url.scheme() == "https" || url.scheme() == "http" || url.scheme() == "mailto" {
                        ouvrir_dehors(url.as_str());
                    }
                    NewWindowResponse::Deny
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("Économat Pro n'a pas pu démarrer");
}
