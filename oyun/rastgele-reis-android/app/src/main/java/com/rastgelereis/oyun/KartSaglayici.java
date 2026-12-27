package com.rastgelereis.oyun;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Paylaşılan av kartını, yalnızca seçilen uygulamaya ve yalnızca okumak için verir. Başka hiçbir dosyayı açmaz. */
public class KartSaglayici extends ContentProvider {
    static File dosya(Context c) { return new File(c.getCacheDir(), "av-karti.jpg"); }
    /** Sondaki sayı değişir ki uygulamalar eski kartı göstermesin. */
    static Uri adres(Context c) {
        return Uri.parse("content://" + c.getPackageName() + ".kart/" + System.currentTimeMillis() + "/rastgele-reis.jpg");
    }

    @Override
    public boolean onCreate() { return true; }
    @Override
    public String getType(Uri u) { return "image/jpeg"; }
    @Override
    public ParcelFileDescriptor openFile(Uri u, String m) throws FileNotFoundException {
        if (!"r".equals(m)) throw new FileNotFoundException("Yalnızca okunur");
        return ParcelFileDescriptor.open(dosya(getContext()), ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override
    public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        String[] k = p != null ? p : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        Object[] v = new Object[k.length];
        for (int i = 0; i < k.length; i++)
            v[i] = OpenableColumns.DISPLAY_NAME.equals(k[i]) ? "rastgele-reis.jpg" : OpenableColumns.SIZE.equals(k[i]) ? (Object) dosya(getContext()).length() : null;
        MatrixCursor c = new MatrixCursor(k, 1);
        c.addRow(v);
        return c;
    }
    @Override
    public Uri insert(Uri u, ContentValues v) { return null; }
    @Override
    public int delete(Uri u, String s, String[] a) { return 0; }
    @Override
    public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
