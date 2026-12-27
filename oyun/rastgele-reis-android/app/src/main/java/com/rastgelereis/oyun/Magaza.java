package com.rastgelereis.oyun;

import android.webkit.JavascriptInterface;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Ödüllü reklam (AdMob) ve paket satışı (Google Play). Oyun buna ReisMagaza adıyla ulaşır; her iş ana iş parçacığında yürür. */
class Magaza {
    /** Play Console'daki ürün kimlikleri. Sıra oyundaki PAK listesiyle aynıdır ve değişmez. */
    private static final String[] URUN = {"reklamsiz", "baslangic", "saltanat", "korsan"};
    /** Google'ın deneme yayıncısı; bu kimlikle gelen reklamlar para kazandırmaz. */
    private static final String DENEME = "ca-app-pub-3940256099942544";
    private final OyunActivity ev;
    private final Map<String, ProductDetails> urunler = new HashMap<>();
    private ConsentInformation riza;
    private BillingClient fatura;
    private RewardedAd reklam;
    private boolean basladi, reklamAcik, yukleniyor, bekliyor, odul;
    private final Runnable vazgec = () -> { if (bekliyor) sonuc(-1); };

    Magaza(OyunActivity a) { ev = a; }

    @JavascriptInterface
    public void hazir() { ev.runOnUiThread(this::kur); }
    @JavascriptInterface
    public void reklam() { ev.runOnUiThread(this::goster); }
    @JavascriptInterface
    public void satinAl(String id) { ev.runOnUiThread(() -> satis(id)); }
    @JavascriptInterface
    public void reklamTercihi() { ev.runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(ev, h -> { })); }

    private void kur() {
        if (!basladi) {
            basladi = true;
            rizaAl();
            fatura = BillingClient.newBuilder(ev).setListener(this::satildi).enableAutoServiceReconnection()
                    .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()).build();
        }
        if (fatura.isReady()) { sor(); return; }
        fatura.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult r) { if (tamam(r)) ev.runOnUiThread(Magaza.this::sor); }
            @Override
            public void onBillingServiceDisconnected() { }
        });
    }

    /* ---------- Reklam ---------- */
    private void rizaAl() { // Avrupa'da reklam için kişiden izin istenmesi zorunlu; gerekmeyen ülkede hiçbir şey çıkmaz
        riza = UserMessagingPlatform.getConsentInformation(ev);
        if (BuildConfig.REKLAM_ODULLU.startsWith(DENEME)) { reklamBaslat(); return; }
        riza.requestConsentInfoUpdate(ev, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(ev, h -> {
                    reklamBaslat();
                    if (riza.getPrivacyOptionsRequirementStatus() == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED)
                        ev.js("window.tercihVar=1");
                }), h -> reklamBaslat());
        reklamBaslat();
    }

    private void reklamBaslat() {
        if (reklamAcik || !BuildConfig.REKLAM_ODULLU.startsWith(DENEME) && !riza.canRequestAds()) return;
        reklamAcik = true;
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder()
                .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_G).build()); // yalnızca herkese uygun reklam
        new Thread(() -> MobileAds.initialize(ev, s -> ev.runOnUiThread(this::yukle))).start();
    }

    private void yukle() {
        if (reklam != null || yukleniyor || ev.isDestroyed()) return;
        yukleniyor = true;
        RewardedAd.load(ev, BuildConfig.REKLAM_ODULLU, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(RewardedAd r) { yukleniyor = false; reklam = r; if (bekliyor) goster(); }
            @Override
            public void onAdFailedToLoad(LoadAdError h) { yukleniyor = false; if (bekliyor) sonuc(-1); }
        });
    }

    private void goster() {
        ev.kutu().removeCallbacks(vazgec);
        if (reklam == null) { // henüz inmediyse en çok 8 saniye beklenir
            bekliyor = true;
            if (!reklamAcik) { sonuc(-1); return; }
            ev.kutu().postDelayed(vazgec, 8000);
            yukle();
            return;
        }
        bekliyor = false;
        odul = false;
        RewardedAd r = reklam;
        reklam = null;
        r.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdDismissedFullScreenContent() { sonuc(odul ? 1 : 0); yukle(); }
            @Override
            public void onAdFailedToShowFullScreenContent(AdError h) { sonuc(-1); yukle(); }
        });
        r.show(ev, o -> odul = true);
    }

    private void sonuc(int n) {
        bekliyor = false;
        ev.kutu().removeCallbacks(vazgec);
        ev.js("reklamSonuc(" + n + ")");
    }

    /* ---------- Satış ---------- */
    private static boolean tamam(BillingResult r) { return r.getResponseCode() == BillingClient.BillingResponseCode.OK; }

    private void sor() {
        List<QueryProductDetailsParams.Product> l = new ArrayList<>();
        for (String u : URUN) l.add(QueryProductDetailsParams.Product.newBuilder().setProductId(u).setProductType(BillingClient.ProductType.INAPP).build());
        fatura.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(l).build(), (r, s) -> ev.runOnUiThread(() -> {
            if (!tamam(r)) return;
            JSONObject f = new JSONObject();
            for (ProductDetails d : s.getProductDetailsList()) {
                urunler.put(d.getProductId(), d);
                ProductDetails.OneTimePurchaseOfferDetails o = d.getOneTimePurchaseOfferDetails();
                try { if (o != null) f.put(d.getProductId(), o.getFormattedPrice()); } catch (JSONException e) { throw new IllegalStateException(e); }
            }
            ev.js("fiyatlar(" + f + ")");
        }));
        sahiplik();
    }

    /** Oyuncunun sahip olduğu paketleri Google Play'den okur; telefon değişse de paketler geri gelir. */
    private void sahiplik() {
        fatura.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (r, l) -> ev.runOnUiThread(() -> {
            if (!tamam(r)) return;
            int m = 0;
            for (Purchase p : l) {
                if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED) continue;
                for (int i = 0; i < URUN.length; i++) if (p.getProducts().contains(URUN[i])) m |= 1 << i;
                if (!p.isAcknowledged()) // onaylanmayan satışı Google üç gün sonra geri alır
                    fatura.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), o -> { });
            }
            ev.js("sahipOl(" + m + ")");
        }));
    }

    private void satis(String id) {
        ProductDetails d = urunler.get(id);
        if (d == null) { ev.js("magazaHata('Google Play\\'e ulaşılamadı. İnternetini kontrol edip yeniden dene.')"); kur(); return; }
        List<BillingFlowParams.ProductDetailsParams> l = new ArrayList<>();
        l.add(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build());
        fatura.launchBillingFlow(ev, BillingFlowParams.newBuilder().setProductDetailsParamsList(l).build());
    }

    private void satildi(BillingResult r, List<Purchase> l) {
        ev.runOnUiThread(() -> {
            int k = r.getResponseCode();
            if (k == BillingClient.BillingResponseCode.USER_CANCELED) return;
            if (!tamam(r) && k != BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) { ev.js("magazaHata('Satın alma tamamlanmadı. Birazdan yeniden dene.')"); return; }
            if (l != null) for (Purchase p : l) if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                ev.js("magazaHata('Ödemen bekleniyor. Onaylanınca paketin kendiliğinden açılır.')"); return;
            }
            sahiplik();
        });
    }

    /** Uygulamaya dönüldüğünde, dışarıda tamamlanan ödemeleri yakalar. */
    void donus() { if (fatura != null && fatura.isReady()) sahiplik(); }

    void kapat() { ev.kutu().removeCallbacks(vazgec); if (fatura != null) fatura.endConnection(); }
}
