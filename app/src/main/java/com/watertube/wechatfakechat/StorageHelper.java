package com.watertube.wechatfakechat;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import androidx.core.content.FileProvider;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Handles atomic local state persistence, lossless MediaStore PNG export,
 * FileProvider sharing, and safe image resizing to data URLs.
 */
public final class StorageHelper {
    private static final String STATE_FILE = "wechat_sim_state_v2.json";

    private StorageHelper() {}

    public static void saveState(Context ctx, String json) {
        if (json == null) return;
        File dir = ctx.getFilesDir();
        File tmp = new File(dir, STATE_FILE + ".tmp");
        File dest = new File(dir, STATE_FILE);
        try (FileOutputStream fos = new FileOutputStream(tmp)) {
            fos.write(json.getBytes(StandardCharsets.UTF_8));
            fos.getFD().sync();
        } catch (IOException ignored) {
            return;
        }
        // Atomic rename
        if (!tmp.renameTo(dest)) {
            try (FileOutputStream fos = new FileOutputStream(dest)) {
                fos.write(json.getBytes(StandardCharsets.UTF_8));
            } catch (IOException ignored) {}
            tmp.delete();
        }
    }

    public static String loadState(Context ctx) {
        File file = new File(ctx.getFilesDir(), STATE_FILE);
        if (!file.exists()) return "";
        try (FileInputStream fis = new FileInputStream(file);
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = fis.read(buf)) > 0) bos.write(buf, 0, n);
            return bos.toString(StandardCharsets.UTF_8.name());
        } catch (IOException e) {
            return "";
        }
    }

    public static String savePngToGallery(Context ctx, byte[] pngBytes, String filename) {
        ContentResolver cr = ctx.getContentResolver();
        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, filename);
        values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/WeChatFakeChat");
            values.put(MediaStore.Images.Media.IS_PENDING, 1);
        }

        Uri uri = cr.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
        if (uri == null) return null;

        try (OutputStream os = cr.openOutputStream(uri)) {
            if (os == null) return null;
            os.write(pngBytes);
            os.flush();
        } catch (IOException e) {
            cr.delete(uri, null, null);
            return null;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            values.clear();
            values.put(MediaStore.Images.Media.IS_PENDING, 0);
            cr.update(uri, values, null, null);
        }
        return uri.toString();
    }

    public static void sharePngBytes(Context ctx, byte[] pngBytes, String filename) throws IOException {
        File dir = new File(ctx.getCacheDir(), "shared");
        if (!dir.exists()) dir.mkdirs();
        File file = new File(dir, filename);
        try (FileOutputStream fos = new FileOutputStream(file)) {
            fos.write(pngBytes);
            fos.flush();
        }
        Uri uri = FileProvider.getUriForFile(ctx, ctx.getPackageName() + ".fileprovider", file);
        Intent intent = new Intent(Intent.ACTION_SEND);
        intent.setType("image/png");
        intent.putExtra(Intent.EXTRA_STREAM, uri);
        intent.putExtra(Intent.EXTRA_TEXT, "由「微聊模拟」生成（虚构模拟聊天记录，仅供娱乐）");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        Intent chooser = Intent.createChooser(intent, "分享模拟聊天截图");
        chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(chooser);
    }

    public static byte[] readAllBytes(Context ctx, Uri uri) throws IOException {
        try (InputStream is = ctx.getContentResolver().openInputStream(uri);
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            if (is == null) throw new IOException("无法读取所选文件");
            byte[] buf = new byte[8192];
            int n;
            while ((n = is.read(buf)) > 0) bos.write(buf, 0, n);
            return bos.toByteArray();
        }
    }

    public static String uriToResizedDataUrl(Context ctx, Uri uri, int maxDim) throws IOException {
        byte[] raw = readAllBytes(ctx, uri);
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(raw, 0, raw.length, bounds);

        int sample = 1;
        while (bounds.outWidth / sample > maxDim * 2 || bounds.outHeight / sample > maxDim * 2) {
            sample *= 2;
        }
        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inSampleSize = sample;
        Bitmap bmp = BitmapFactory.decodeByteArray(raw, 0, raw.length, opts);
        if (bmp == null) throw new IOException("不支持的图片格式");

        float ratio = Math.min(1f, Math.min((float) maxDim / bmp.getWidth(), (float) maxDim / bmp.getHeight()));
        Bitmap scaled = bmp;
        if (ratio < 1f) {
            scaled = Bitmap.createScaledBitmap(bmp, Math.max(1, Math.round(bmp.getWidth() * ratio)),
                    Math.max(1, Math.round(bmp.getHeight() * ratio)), true);
        }

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        scaled.compress(Bitmap.CompressFormat.JPEG, 86, out);
        if (scaled != bmp) scaled.recycle();
        bmp.recycle();

        String b64 = Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        return "data:image/jpeg;base64," + b64;
    }

    public static Bitmap decodeBoundedBitmap(Context ctx, Uri uri, int maxDim) throws IOException {
        byte[] raw = readAllBytes(ctx, uri);
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        BitmapFactory.decodeByteArray(raw, 0, raw.length, bounds);
        int sample = 1;
        while (bounds.outWidth / sample > maxDim || bounds.outHeight / sample > maxDim) {
            sample *= 2;
        }
        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inSampleSize = sample;
        Bitmap bmp = BitmapFactory.decodeByteArray(raw, 0, raw.length, opts);
        if (bmp == null) throw new IOException("无法解码截图图片");
        return bmp;
    }
}
