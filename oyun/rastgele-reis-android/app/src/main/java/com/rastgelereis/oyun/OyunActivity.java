package com.rastgelereis.oyun;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.FileOutputStream;
import java.io.IOException;

/** Oyunu uygulamanın içindeki dosyadan açar; sayfanın kendisi internete hiç çıkmaz. */
public class OyunActivity extends Activity {
    /** Android'in uygulama içi dosyalar için ayırdığı, gerçekte var olmayan adres. */
    private static final String KOK = "https://appassets.androidplatform.net/";
    private WebView web;
    private FrameLayout kutu;
    private SharedPreferences kayit;
    private Magaza magaza;
    private Bildirim bildirim;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        kayit = getSharedPreferences("kayit", MODE_PRIVATE);
        magaza = new Magaza(this);
        if (Bildirim.kurulu(this)) bildirim = new Bildirim(this, kayit);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        if (Build.VERSION.SDK_INT >= 33)
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::geri);
        kutu = new FrameLayout(this);
        kutu.setBackgroundColor(getColor(R.color.deniz));
        kutu.setOnApplyWindowInsetsListener((v, i) -> { // çentik ve klavye payı
            if (Build.VERSION.SDK_INT >= 30) {
                Insets c = i.getInsets(WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(c.left, c.top, c.right, c.bottom);
            } else if (Build.VERSION.SDK_INT >= 28 && i.getDisplayCutout() != null) {
                v.setPadding(i.getDisplayCutout().getSafeInsetLeft(), i.getDisplayCutout().getSafeInsetTop(),
                        i.getDisplayCutout().getSafeInsetRight(), i.getDisplayCutout().getSafeInsetBottom());
            }
            return i;
        });
        setContentView(kutu);
        webKur();
        tamEkran();
    }

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    private void webKur() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.deniz));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> !(web.getHitTestResult().getType() == WebView.HitTestResult.EDIT_TEXT_TYPE));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100); // telefonun yazı boyu ayarı oyun düzenini bozmasın
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        web.addJavascriptInterface(new Kopru(), "ReisKayit");
        web.addJavascriptInterface(magaza, "ReisMagaza");
        if (bildirim != null) web.addJavascriptInterface(bildirim, "ReisBildirim");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (r.getUrl().toString().equals(KOK + "index.html")) try {
                    return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html"));
                } catch (IOException e) { throw new IllegalStateException(e); }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", null, new ByteArrayInputStream(new byte[0]));
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { // bellek azalınca kapanırsa oyunu yeniden kur
                kutu.removeAllViews();
                v.destroy();
                webKur();
                return true;
            }
        });
        kutu.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(KOK + "index.html");
    }

    /** Kaydı telefonun kendi deposunda da tutar; ani kapanmada ve telefon değişiminde kaybolmaz. */
    private class Kopru {
        @JavascriptInterface
        public String oku() { return kayit.getString("oyun", ""); }
        @JavascriptInterface
        public void yaz(String v) { if (v != null && v.length() < 200000) kayit.edit().putString("oyun", v).apply(); }
        /** Av kartını telefonun paylaşma ekranına verir (WhatsApp, Instagram...). r: base64 JPEG. */
        @JavascriptInterface
        public void paylas(String r) throws IOException {
            if (r == null || r.length() > 8000000) return;
            try (FileOutputStream o = new FileOutputStream(KartSaglayici.dosya(OyunActivity.this))) {
                o.write(Base64.decode(r, Base64.DEFAULT));
            }
            runOnUiThread(OyunActivity.this::paylasAc);
        }
    }

    private void paylasAc() {
        Uri u = KartSaglayici.adres(this);
        Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, u)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        i.setClipData(ClipData.newRawUri("", u));
        startActivity(Intent.createChooser(i, getString(R.string.paylas)));
    }

    FrameLayout kutu() { return kutu; }
    void js(String s) { if (!isDestroyed()) web.evaluateJavascript(s, null); }

    @Override
    public void onRequestPermissionsResult(int k, String[] p, int[] s) {
        super.onRequestPermissionsResult(k, p, s);
        if (k == Bildirim.IZIN && bildirim != null) bildirim.izinSonucu();
    }

    private void geri() {
        web.evaluateJavascript("window.geriTusu?geriTusu():0", r -> { if (!"1".equals(r)) moveTaskToBack(true); });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { geri(); }

    @SuppressWarnings("deprecation")
    private void tamEkran() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController k = getWindow().getInsetsController();
            if (k != null) {
                k.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                k.hide(WindowInsets.Type.systemBars());
            }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean o) { super.onWindowFocusChanged(o); if (o) tamEkran(); }
    @Override
    protected void onPause() { web.evaluateJavascript("window.arkaPlan&&arkaPlan(1)", null); super.onPause(); }
    @Override
    protected void onStop() { web.onPause(); super.onStop(); }
    @Override
    protected void onStart() { super.onStart(); web.onResume(); }
    @Override
    protected void onResume() { super.onResume(); web.evaluateJavascript("window.arkaPlan&&arkaPlan(0)", null); magaza.donus(); }
    @Override
    protected void onDestroy() { magaza.kapat(); kutu.removeAllViews(); web.destroy(); super.onDestroy(); }
}
