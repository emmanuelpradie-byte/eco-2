package fr.emmanuelpradie.economat;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.MediaScannerConnection;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.JsPromptResult;
import android.webkit.JsResult;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.FrameLayout;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import org.json.JSONObject;

/** Économat Pro pour Android : ouvre l'appli en ligne (toujours à jour) dans sa propre fenêtre. */
public class Appli extends Activity {
    static final String SITE = "https://emmanuelpradie-byte.github.io/eco-2/";
    static final int CHOIX = 1, ECRITURE = 2;
    WebView vue;
    ValueCallback<Uri[]> choix;
    Uri photo;
    boolean enPanne;   // page « Pas de connexion » affichée
    ConnectivityManager.NetworkCallback reseau;
    final HashMap<Integer, Fichier> fichiers = new HashMap<>();

    static class Fichier { Uri uri; File file; OutputStream flux; String mime; boolean ouvrir; }

    @Override protected void onCreate(Bundle etat) {
        super.onCreate(etat);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        couleur(getColor(R.color.fond));
        creer();
        // le réseau revient : l'appli se recharge seule si elle n'avait pas pu s'ouvrir
        ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).registerDefaultNetworkCallback(reseau = new ConnectivityManager.NetworkCallback() {
            @Override public void onAvailable(Network n) { vue.postDelayed(() -> { if (enPanne) vue.loadUrl(SITE); }, 1200); }
        });
        if (etat == null || vue.restoreState(etat) == null) vue.loadUrl(SITE);
        // Android 9 et avant : autorisation pour enregistrer dans Téléchargements
        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, ECRITURE);
    }

    void creer() {
        vue = new WebView(this);
        vue.setBackgroundColor(getColor(R.color.fond));
        FrameLayout cadre = new FrameLayout(this);
        cadre.addView(vue, new FrameLayout.LayoutParams(-1, -1));
        setContentView(cadre);
        WebSettings s = vue.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setTextZoom(100);
        s.setUserAgentString(s.getUserAgentString() + " EconomatPro/1.0");
        vue.addJavascriptInterface(new Pont(), "EcoPont");
        vue.setWebViewClient(new Client());
        vue.setWebChromeClient(new Chrome());
    }

    static boolean chezNous(Uri u) { return u != null && u.toString().startsWith(SITE); }

    class Client extends WebViewClient {
        // l'appli reste sur son site ; tout autre lien s'ouvre dans le navigateur
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (chezNous(u)) return false;
            String p = String.valueOf(u.getScheme());
            if (p.equals("https") || p.equals("http") || p.equals("mailto") || p.equals("tel"))
                try { startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { }
            return true;
        }
        @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (!r.isForMainFrame()) return;
            enPanne = true;
            v.loadDataWithBaseURL(null, "<meta charset=utf-8><meta name=viewport content='width=device-width'><body style='font:16px sans-serif;background:#FBF8F3;color:#231F20;display:grid;place-items:center;height:90vh;text-align:center'><div><h2>Pas de connexion</h2><p>Connecte-toi à Internet pour la première ouverture.</p><p><a href='" + SITE + "' style='display:inline-block;padding:14px 22px;border-radius:12px;background:#231F20;color:#fff;text-decoration:none'>Réessayer</a></p></div>", "text/html", "utf-8", null);
        }
        @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap b) { if (u != null && u.startsWith(SITE)) enPanne = false; }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { v.destroy(); creer(); vue.loadUrl(SITE); return true; }
    }

    class Chrome extends WebChromeClient {
        AlertDialog.Builder boite(String m) { return new AlertDialog.Builder(Appli.this).setMessage(m); }
        @Override public boolean onJsAlert(WebView v, String u, String m, final JsResult r) {
            boite(m).setPositiveButton("OK", (d, i) -> r.confirm()).setOnCancelListener(d -> r.cancel()).show(); return true;
        }
        @Override public boolean onJsConfirm(WebView v, String u, String m, final JsResult r) {
            boite(m).setPositiveButton("OK", (d, i) -> r.confirm()).setNegativeButton("Annuler", (d, i) -> r.cancel()).setOnCancelListener(d -> r.cancel()).show(); return true;
        }
        @Override public boolean onJsPrompt(WebView v, String u, String m, String def, final JsPromptResult r) {
            final EditText t = new EditText(Appli.this); t.setText(def); int e = (int) (20 * getResources().getDisplayMetrics().density);
            FrameLayout c = new FrameLayout(Appli.this); c.setPadding(e, 0, e, 0); c.addView(t);
            boite(m).setView(c).setPositiveButton("OK", (d, i) -> r.confirm(t.getText().toString())).setNegativeButton("Annuler", (d, i) -> r.cancel()).setOnCancelListener(d -> r.cancel()).show(); return true;
        }
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (choix != null) choix.onReceiveValue(null);
            choix = cb; photo = null;
            // plusieurs formats à la fois : on laisse l'appli vérifier, le sélecteur montre tout
            ArrayList<String> mimes = new ArrayList<>(); boolean image = false, tout = false;
            for (String a : p.getAcceptTypes()) for (String x : a.split(",")) {
                x = x.trim(); if (x.isEmpty()) continue;
                if (x.startsWith("image/") || x.matches("(?i)\\.(jpe?g|png|webp|heic)")) image = true;
                if (x.indexOf('/') > 0) mimes.add(x); else tout = true;
            }
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(!tout && mimes.size() == 1 ? mimes.get(0) : "*/*");
            if (!tout && mimes.size() > 1) i.putExtra(Intent.EXTRA_MIME_TYPES, mimes.toArray(new String[0]));
            i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
            Intent c = Intent.createChooser(i, "Choisir un fichier");
            if (image && Build.VERSION.SDK_INT >= 29) try {
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Images.Media.DISPLAY_NAME, "economat_" + System.currentTimeMillis() + ".jpg");
                cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                photo = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                if (photo != null) c.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, photo).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION)});
            } catch (Exception e) { photo = null; }
            try { startActivityForResult(c, CHOIX); } catch (Exception e) { choix = null; cb.onReceiveValue(null); }
            return true;
        }
    }

    @Override protected void onActivityResult(int code, int res, Intent d) {
        if (code != CHOIX || choix == null) return;
        List<Uri> l = new ArrayList<>();
        if (res == RESULT_OK) {
            if (d != null && d.getClipData() != null) for (int i = 0; i < d.getClipData().getItemCount(); i++) l.add(d.getClipData().getItemAt(i).getUri());
            else if (d != null && d.getData() != null) l.add(d.getData());
            else if (photo != null) l.add(photo);
        }
        if (photo != null && !l.contains(photo)) try { getContentResolver().delete(photo, null, null); } catch (Exception e) { }
        choix.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0]));
        choix = null; photo = null;
    }

    /** Messages de la page : fichiers à enregistrer, couleur de la barre du haut. */
    class Pont {
        @JavascriptInterface public void msg(String s) {
            int id = 0;
            try {
                JSONObject o = new JSONObject(s); String a = o.getString("a"); id = o.optInt("id");
                if (a.equals("couleur")) { final int c = Color.parseColor(o.getString("c").trim()); runOnUiThread(() -> couleur(c)); }
                else if (a.equals("debut")) fichiers.put(id, ouvrirFlux(o.getString("nom"), o.optString("mime"), o.optBoolean("ouvrir")));
                else if (a.equals("part")) { Fichier f = fichiers.get(id); if (f != null) f.flux.write(Base64.decode(o.getString("b"), Base64.DEFAULT)); }
                else if (a.equals("fin")) {
                    Fichier f = fichiers.get(id); f.flux.close();
                    if (Build.VERSION.SDK_INT >= 29) { ContentValues v = new ContentValues(); v.put(MediaStore.Downloads.IS_PENDING, 0); getContentResolver().update(f.uri, v, null, null); }
                    else MediaScannerConnection.scanFile(Appli.this, new String[]{f.file.getPath()}, new String[]{f.mime}, (p, u) -> f.uri = u);
                    retour(id, true); if (f.ouvrir) voir(f);
                }
                else if (a.equals("ouvrir")) voir(fichiers.get(id));
            } catch (Exception e) { android.util.Log.w("Economat", e); if (id > 0) { fichiers.remove(id); retour(id, false); } }
        }
    }

    void retour(int id, boolean ok) { runOnUiThread(() -> vue.evaluateJavascript("natSaved(" + id + "," + ok + ")", null)); }

    Fichier ouvrirFlux(String nom, String mime, boolean ouvrir) throws Exception {
        Fichier f = new Fichier(); f.mime = mime == null || mime.isEmpty() ? "application/octet-stream" : mime; f.ouvrir = ouvrir;
        nom = nom.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_");
        if (Build.VERSION.SDK_INT >= 29) {
            ContentValues v = new ContentValues();
            v.put(MediaStore.Downloads.DISPLAY_NAME, nom); v.put(MediaStore.Downloads.MIME_TYPE, f.mime); v.put(MediaStore.Downloads.IS_PENDING, 1);
            f.uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
            f.flux = getContentResolver().openOutputStream(f.uri);
        } else {
            File d = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS); d.mkdirs();
            int p = nom.lastIndexOf('.'); String b = p > 0 ? nom.substring(0, p) : nom, x = p > 0 ? nom.substring(p) : "";
            f.file = new File(d, nom); for (int i = 1; f.file.exists(); i++) f.file = new File(d, b + " (" + i + ")" + x);
            f.flux = new FileOutputStream(f.file);
        }
        return f;
    }

    void voir(final Fichier f) {
        runOnUiThread(() -> {
            try {
                if (f == null || f.uri == null) return;
                startActivity(Intent.createChooser(new Intent(Intent.ACTION_VIEW).setDataAndType(f.uri, f.mime).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), "Ouvrir avec"));
            } catch (Exception e) { }
        });
    }

    void couleur(int c) {
        getWindow().setStatusBarColor(c); getWindow().setNavigationBarColor(c);
        boolean clair = (Color.red(c) * 299 + Color.green(c) * 587 + Color.blue(c) * 114) / 1000 > 140;
        View v = getWindow().getDecorView(); int m = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | (Build.VERSION.SDK_INT >= 26 ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0);
        v.setSystemUiVisibility(clair ? v.getSystemUiVisibility() | m : v.getSystemUiVisibility() & ~m);
    }

    @Override public void onBackPressed() {
        vue.evaluateJavascript("window.natBack?natBack():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); vue.saveState(b); }
    @Override protected void onDestroy() { super.onDestroy(); try { ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).unregisterNetworkCallback(reseau); } catch (Exception e) { } vue.destroy(); }
    @Override protected void onPause() { super.onPause(); vue.onPause(); }
    @Override protected void onResume() { super.onResume(); vue.onResume(); }
}
