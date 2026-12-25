// Économat Pro pour Mac : une fenêtre qui ouvre l'appli en ligne, donc toujours à jour.
// Sans connexion, elle rouvre la dernière version gardée sur le Mac.
import Cocoa
import WebKit

let SITE = URL(string: "https://emmanuelpradie-byte.github.io/eco-2/")!

final class Appli: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    var fenetre: NSWindow!
    var vue: WKWebView!
    var fichiers: [Int: (url: URL, poignee: FileHandle, ouvrir: Bool)] = [:]
    var enregistres: [Int: URL] = [:]
    var horsLigne = false

    var copie: URL {
        let d = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("Economat Pro")
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d.appendingPathComponent("appli.html")
    }

    func applicationDidFinishLaunching(_ n: Notification) {
        menus()
        let c = WKWebViewConfiguration()
        c.userContentController.add(self, name: "eco")
        c.applicationNameForUserAgent = "Version/18.0 Safari/605.1.15 EconomatPro/1.0"
        vue = WKWebView(frame: NSRect(x: 0, y: 0, width: 1400, height: 900), configuration: c)
        vue.navigationDelegate = self
        vue.uiDelegate = self
        fenetre = NSWindow(contentRect: vue.frame, styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        fenetre.title = "Économat Pro"
        fenetre.minSize = NSSize(width: 380, height: 600)
        fenetre.isReleasedWhenClosed = false
        fenetre.contentView = vue
        fenetre.center()
        fenetre.setFrameAutosaveName("principale")
        fenetre.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        charger()
        garderCopie()
        if let t = ProcessInfo.processInfo.environment["ECO_TEST"] { essai(t) }
    }
    func applicationShouldHandleReopen(_ s: NSApplication, hasVisibleWindows v: Bool) -> Bool { fenetre.makeKeyAndOrderFront(nil); return true }

    func charger() { horsLigne = false; vue.load(URLRequest(url: SITE, cachePolicy: .reloadRevalidatingCacheData, timeoutInterval: 20)) }
    @objc func recharger() { charger(); garderCopie() }

    // garde la dernière version de la page pour l'ouvrir sans connexion
    func garderCopie() {
        URLSession.shared.dataTask(with: SITE) { d, r, _ in
            if let d = d, d.count > 100_000, (r as? HTTPURLResponse)?.statusCode == 200 { try? d.write(to: self.copie, options: .atomic) }
        }.resume()
    }
    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) {
        let code = (e as NSError).code
        if code == NSURLErrorCancelled || code == 102 { return }
        if !horsLigne, let h = try? String(contentsOf: copie, encoding: .utf8) {
            horsLigne = true
            w.loadSimulatedRequest(URLRequest(url: SITE), responseHTML: h)
            return
        }
        w.loadHTMLString("<meta charset='utf-8'><body style='font:16px -apple-system;display:grid;place-items:center;height:90vh;background:#FBF8F3;color:#231F20'><div style='text-align:center'><h2>Pas de connexion</h2><p>Connecte-toi à Internet puis fais Présentation → Actualiser (⌘R).</p></div>", baseURL: nil)
    }

    // la fenêtre reste sur l'appli ; tout autre site s'ouvre dans le navigateur
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler f: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url, a.targetFrame?.isMainFrame ?? true else { f(.allow); return }
        if u.absoluteString.hasPrefix(SITE.absoluteString) || u.scheme == "about" || u.scheme == "blob" { f(.allow); return }
        if ["https", "http", "mailto"].contains(u.scheme ?? "") { NSWorkspace.shared.open(u) }
        f(.cancel)
    }
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url, ["https", "http", "mailto"].contains(u.scheme ?? "") { NSWorkspace.shared.open(u) }
        return nil
    }

    // messages, confirmations et choix de fichiers
    func alerte(_ t: String, _ boutons: [String]) -> NSAlert { let a = NSAlert(); a.messageText = "Économat Pro"; a.informativeText = t; boutons.forEach { a.addButton(withTitle: $0) }; return a }
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame: WKFrameInfo, completionHandler f: @escaping () -> Void) {
        alerte(m, ["OK"]).beginSheetModal(for: fenetre) { _ in f() }
    }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame: WKFrameInfo, completionHandler f: @escaping (Bool) -> Void) {
        alerte(m, ["OK", "Annuler"]).beginSheetModal(for: fenetre) { f($0 == .alertFirstButtonReturn) }
    }
    func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt m: String, defaultText d: String?, initiatedByFrame: WKFrameInfo, completionHandler f: @escaping (String?) -> Void) {
        let a = alerte(m, ["OK", "Annuler"]), t = NSTextField(frame: NSRect(x: 0, y: 0, width: 280, height: 24))
        t.stringValue = d ?? ""; a.accessoryView = t
        a.beginSheetModal(for: fenetre) { f($0 == .alertFirstButtonReturn ? t.stringValue : nil) }
    }
    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame: WKFrameInfo, completionHandler f: @escaping ([URL]?) -> Void) {
        let o = NSOpenPanel(); o.allowsMultipleSelection = p.allowsMultipleSelection; o.canChooseDirectories = p.allowsDirectories
        o.beginSheetModal(for: fenetre) { f($0 == .OK ? o.urls : nil) }
    }

    // fichiers préparés par l'appli (PDF, Word, Excel, sauvegarde) → Téléchargements
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame, let s = m.body as? String, let d = s.data(using: .utf8),
              let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any], let a = o["a"] as? String, let id = o["id"] as? Int else { return }
        switch a {
        case "debut":
            let u = libre((o["nom"] as? String) ?? "fichier")
            FileManager.default.createFile(atPath: u.path, contents: nil)
            if let h = try? FileHandle(forWritingTo: u) { fichiers[id] = (u, h, (o["ouvrir"] as? Bool) ?? false) } else { retour(id, false) }
        case "part":
            if let f = fichiers[id], let b = Data(base64Encoded: (o["b"] as? String) ?? "") { f.poignee.write(b) }
        case "fin":
            if let f = fichiers.removeValue(forKey: id) { try? f.poignee.close(); enregistres[id] = f.url; retour(id, true); if f.ouvrir { NSWorkspace.shared.open(f.url) } }
        case "ouvrir":
            if let u = enregistres[id] { NSWorkspace.shared.open(u) }
        default: break
        }
    }
    func retour(_ id: Int, _ ok: Bool) { vue.evaluateJavaScript("natSaved(\(id),\(ok))") }
    func libre(_ nom: String) -> URL {
        let propre = nom.replacingOccurrences(of: "/", with: "-").replacingOccurrences(of: ":", with: "-")
        let dossier = FileManager.default.urls(for: .downloadsDirectory, in: .userDomainMask)[0]
        var u = dossier.appendingPathComponent(propre.hasPrefix(".") ? "fichier" + propre : propre), i = 1
        let base = u.deletingPathExtension().lastPathComponent, ext = u.pathExtension
        while FileManager.default.fileExists(atPath: u.path) { u = dossier.appendingPathComponent("\(base) (\(i))" + (ext.isEmpty ? "" : "." + ext)); i += 1 }
        return u
    }

    func menus() {
        let barre = NSMenu(); NSApp.mainMenu = barre
        func menu(_ t: String) -> NSMenu { let i = NSMenuItem(); barre.addItem(i); let m = NSMenu(title: t); i.submenu = m; return m }
        let a = menu("Économat Pro")
        a.addItem(withTitle: "À propos d’Économat Pro", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        a.addItem(.separator())
        a.addItem(withTitle: "Masquer Économat Pro", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        a.addItem(withTitle: "Quitter Économat Pro", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let e = menu("Édition")
        e.addItem(withTitle: "Annuler", action: Selector(("undo:")), keyEquivalent: "z")
        e.addItem(withTitle: "Rétablir", action: Selector(("redo:")), keyEquivalent: "Z")
        e.addItem(.separator())
        e.addItem(withTitle: "Couper", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        e.addItem(withTitle: "Copier", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        e.addItem(withTitle: "Coller", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        e.addItem(withTitle: "Tout sélectionner", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        let p = menu("Présentation")
        p.addItem(withTitle: "Actualiser", action: #selector(recharger), keyEquivalent: "r")
        p.addItem(withTitle: "Plein écran", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f").keyEquivalentModifierMask = [.command, .control]
        let f = menu("Fenêtre")
        f.addItem(withTitle: "Fermer", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        f.addItem(withTitle: "Réduire", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        NSApp.windowsMenu = f
    }

    // même chemin que sans connexion : la copie gardée sur le Mac, avec les données du site
    func essaiHorsLigne(_ dossier: String) {
        self.vue.evaluateJavaScript("localStorage.setItem('essai','42')") { _, _ in
            guard let h = try? String(contentsOf: self.copie, encoding: .utf8) else { NSApp.terminate(nil); return }
            self.vue.loadSimulatedRequest(URLRequest(url: SITE), responseHTML: h)
            DispatchQueue.main.asyncAfter(deadline: .now() + 12) {
                self.vue.evaluateJavaScript("JSON.stringify({horsligne:true,url:location.href,connexion:!!document.getElementById('g-go'),donnees:localStorage.getItem('essai'),natif:NAT})") { r, e in
                    if let f = FileHandle(forWritingAtPath: dossier + "/resultat.txt") { f.seekToEndOfFile(); f.write("\n\(r ?? "nul") \(e.map { "\($0)" } ?? "")\n".data(using: .utf8)!) }
                    NSApp.terminate(nil)
                }
            }
        }
    }

    // essai automatique (fabrication) : ouvre l'appli, enregistre un fichier, prend une image
    func essai(_ dossier: String) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 25) {
            let js = "(function(){ var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['bonjour é'],{type:'text/plain'})); a.download='essai-economat.txt'; a.click(); return JSON.stringify({natif:NAT,build:ECO_BUILD,titre:document.title,connexion:!!document.getElementById('g-go'),push:pushOk(),idb:!!window.indexedDB,url:location.href,horsligne:!navigator.onLine}); })()"
            self.vue.evaluateJavaScript(js) { r, e in
                try? "\(r ?? "nul") \(e.map { "\($0)" } ?? "")".write(toFile: dossier + "/resultat.txt", atomically: true, encoding: .utf8)
                DispatchQueue.main.asyncAfter(deadline: .now() + 4) {
                    self.vue.takeSnapshot(with: nil) { i, _ in
                        if let t = i?.tiffRepresentation, let b = NSBitmapImageRep(data: t)?.representation(using: .png, properties: [:]) { try? b.write(to: URL(fileURLWithPath: dossier + "/mac.png")) }
                        self.essaiHorsLigne(dossier)
                    }
                }
            }
        }
    }
}

let appli = NSApplication.shared
let delegue = Appli()
appli.delegate = delegue
appli.setActivationPolicy(.regular)
appli.run()
