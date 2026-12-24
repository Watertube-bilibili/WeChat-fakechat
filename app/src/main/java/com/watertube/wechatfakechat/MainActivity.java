package com.watertube.wechatfakechat;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.view.WindowInsetsControllerCompat;

import org.json.JSONObject;

/**
 * Purely offline Android WebView container for WeChat-fakechat (微聊模拟).
 * Provides native file persistence, Photo Picker, ML Kit offline Chinese OCR,
 * lossless PNG tEXt metadata watermark injection, MediaStore save, and haptic feedback.
 */
public class MainActivity extends AppCompatActivity {
    private static final int PICK_MODE_IMAGE = 1;
    private static final int PICK_MODE_OCR = 2;
    private static final int PICK_MODE_VERIFY = 3;

    private WebView webView;
    private int currentPickMode = PICK_MODE_IMAGE;
    private ValueCallback<Uri[]> webFileCallback;

    private ActivityResultLauncher<Intent> filePickerLauncher;
    private ActivityResultLauncher<Intent> webFileChooserLauncher;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        registerLaunchers();

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#EDEDED"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setDatabaseEnabled(true);

        webView.addJavascriptInterface(new JsBridge(), "AndroidBridge");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                // Keep everything strictly local/offline inside assets
                return uri == null || !"file".equals(uri.getScheme());
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (webFileCallback != null) {
                    webFileCallback.onReceiveValue(null);
                }
                webFileCallback = callback;
                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("image/*");
                webFileChooserLauncher.launch(Intent.createChooser(intent, "选择图片"));
                return true;
            }
        });

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                webView.evaluateJavascript("window.__onBackPressed ? window.__onBackPressed() : false", value -> {
                    if (!"true".equals(value)) {
                        setEnabled(false);
                        getOnBackPressedDispatcher().onBackPressed();
                        setEnabled(true);
                    }
                });
            }
        });

        webView.loadUrl("file:///android_asset/www/index.html");
    }

    private void registerLaunchers() {
        filePickerLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    if (result.getResultCode() != RESULT_OK || result.getData() == null || result.getData().getData() == null) {
                        evalJs("window.__onPickerCancelled && window.__onPickerCancelled()");
                        return;
                    }
                    Uri uri = result.getData().getData();
                    if (currentPickMode == PICK_MODE_IMAGE) {
                        new Thread(() -> {
                            try {
                                String dataUrl = StorageHelper.uriToResizedDataUrl(this, uri, 800);
                                evalJs("window.__onImagePicked && window.__onImagePicked(" + JSONObject.quote(dataUrl) + ")");
                            } catch (Exception e) {
                                evalJs("window.__onPickerCancelled && window.__onPickerCancelled()");
                            }
                        }).start();
                    } else if (currentPickMode == PICK_MODE_OCR) {
                        ScreenshotOcrHelper.recognizeScreenshot(this, uri,
                                json -> evalJs("window.__onOcrResult && window.__onOcrResult(" + JSONObject.quote(json) + ")"));
                    } else if (currentPickMode == PICK_MODE_VERIFY) {
                        new Thread(() -> {
                            try {
                                byte[] bytes = StorageHelper.readAllBytes(this, uri);
                                String meta = WatermarkPngHelper.extractWatermarkMetadata(bytes);
                                JSONObject out = new JSONObject();
                                out.put("metaFound", meta != null && !meta.isEmpty());
                                out.put("metaPayload", meta == null ? "" : meta);
                                if (bytes.length <= 8 * 1024 * 1024) {
                                    String mime = WatermarkPngHelper.isPng(bytes) ? "image/png" : "image/jpeg";
                                    String b64 = Base64.encodeToString(bytes, Base64.NO_WRAP);
                                    out.put("dataUrl", "data:" + mime + ";base64," + b64);
                                }
                                evalJs("window.__onVerifyResult && window.__onVerifyResult(" + JSONObject.quote(out.toString()) + ")");
                            } catch (Exception e) {
                                evalJs("window.__onVerifyResult && window.__onVerifyResult(" + JSONObject.quote("{\"error\":\"读取图片失败\"}") + ")");
                            }
                        }).start();
                    }
                }
        );

        webFileChooserLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    if (webFileCallback == null) return;
                    Uri[] uris = null;
                    if (result.getResultCode() == RESULT_OK && result.getData() != null && result.getData().getData() != null) {
                        uris = new Uri[]{result.getData().getData()};
                    }
                    webFileCallback.onReceiveValue(uris);
                    webFileCallback = null;
                }
        );
    }

    private void launchPicker(int mode, String mimeType, String title) {
        currentPickMode = mode;
        runOnUiThread(() -> {
            Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType(mimeType);
            filePickerLauncher.launch(Intent.createChooser(intent, title));
        });
    }

    private void evalJs(String script) {
        runOnUiThread(() -> {
            if (webView != null) webView.evaluateJavascript(script, null);
        });
    }

    public class JsBridge {
        @JavascriptInterface
        public void saveState(String json) {
            StorageHelper.saveState(MainActivity.this, json);
        }

        @JavascriptInterface
        public String loadState() {
            return StorageHelper.loadState(MainActivity.this);
        }

        @JavascriptInterface
        public void pickImage() {
            launchPicker(PICK_MODE_IMAGE, "image/*", "选择头像或图片");
        }

        @JavascriptInterface
        public void pickScreenshotForOcr() {
            launchPicker(PICK_MODE_OCR, "image/*", "选择聊天截图识别");
        }

        @JavascriptInterface
        public void pickPngForVerify() {
            launchPicker(PICK_MODE_VERIFY, "image/png", "选择 PNG 原图检测水印");
        }

        @JavascriptInterface
        public String saveWatermarkedPng(String base64Png, String filename, String payload) {
            try {
                byte[] raw = Base64.decode(base64Png, Base64.DEFAULT);
                byte[] tagged = WatermarkPngHelper.injectMetadataChunks(raw, payload);
                String safeName = (filename == null || filename.isEmpty())
                        ? "WeChatFakeChat_" + System.currentTimeMillis() + ".png" : filename;
                return StorageHelper.savePngToGallery(MainActivity.this, tagged, safeName);
            } catch (Exception e) {
                return null;
            }
        }

        @JavascriptInterface
        public boolean shareWatermarkedPng(String base64Png, String filename, String payload) {
            try {
                byte[] raw = Base64.decode(base64Png, Base64.DEFAULT);
                byte[] tagged = WatermarkPngHelper.injectMetadataChunks(raw, payload);
                String safeName = (filename == null || filename.isEmpty())
                        ? "WeChatFakeChat_" + System.currentTimeMillis() + ".png" : filename;
                StorageHelper.sharePngBytes(MainActivity.this, tagged, safeName);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void setStatusBarColor(String colorHex, boolean darkIcons) {
            runOnUiThread(() -> {
                try {
                    Window w = getWindow();
                    w.setStatusBarColor(Color.parseColor(colorHex));
                    WindowInsetsControllerCompat ctrl = new WindowInsetsControllerCompat(w, w.getDecorView());
                    ctrl.setAppearanceLightStatusBars(darkIcons);
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void vibrate(long ms) {
            runOnUiThread(() -> {
                try {
                    Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
                    if (v != null && v.hasVibrator()) {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                            v.vibrate(VibrationEffect.createOneShot(Math.min(100, Math.max(10, ms)), VibrationEffect.DEFAULT_AMPLITUDE));
                        } else {
                            v.vibrate(Math.min(100, Math.max(10, ms)));
                        }
                    }
                } catch (Exception ignored) {}
            });
        }
    }
}
