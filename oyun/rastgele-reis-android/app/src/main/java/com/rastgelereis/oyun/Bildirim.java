package com.rastgelereis.oyun;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.JavascriptInterface;

import com.google.firebase.FirebaseApp;
import com.google.firebase.messaging.FirebaseMessaging;

/**
 * Firebase panelinden gönderilen bildirimler. Oyuncu açıkça istemeden telefon Firebase'e kaydedilmez.
 * google-services.json eklenmeden bu bölüm kapalı kalır, oyun bildirimden hiç söz etmez.
 */
class Bildirim {
    static final int IZIN = 7;
    private final OyunActivity ev;
    private final SharedPreferences kayit;

    Bildirim(OyunActivity a, SharedPreferences k) { ev = a; kayit = k; }

    static boolean kurulu(Context c) { return !FirebaseApp.getApps(c).isEmpty(); }

    private boolean izinli() {
        return ev.getSystemService(NotificationManager.class).areNotificationsEnabled()
                && (Build.VERSION.SDK_INT < 33 || ev.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED);
    }

    @JavascriptInterface
    public boolean acik() { return kayit.getBoolean("bildirim", false) && izinli(); }

    @JavascriptInterface
    public void ayarla(boolean ac) {
        ev.runOnUiThread(() -> {
            if (!ac) { yaz(false); return; }
            if (izinli()) { yaz(true); return; }
            boolean ilk = !kayit.getBoolean("izinSoruldu", false);
            if (Build.VERSION.SDK_INT >= 33 && (ilk || ev.shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
                kayit.edit().putBoolean("izinSoruldu", true).apply();
                ev.requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, IZIN);
            } else { // telefon artık sormuyor: ayar sayfası açılır
                Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", ev.getPackageName(), null));
                ev.startActivity(i);
            }
        });
    }

    void izinSonucu() { yaz(izinli()); }

    private void yaz(boolean ac) {
        kayit.edit().putBoolean("bildirim", ac).apply();
        FirebaseMessaging m = FirebaseMessaging.getInstance();
        m.setAutoInitEnabled(ac);
        if (ac) {
            NotificationChannel k = Build.VERSION.SDK_INT >= 26 ? new NotificationChannel("haber", "Limandan haberler", NotificationManager.IMPORTANCE_DEFAULT) : null;
            if (k != null) ev.getSystemService(NotificationManager.class).createNotificationChannel(k);
            m.getToken();
        } else m.deleteToken();
        ev.js("bildirimDurum(" + ac + ")");
    }
}
