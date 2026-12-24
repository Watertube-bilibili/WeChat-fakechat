package com.watertube.wechatfakechat;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.Rect;
import android.net.Uri;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.chinese.ChineseTextRecognizerOptions;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Fully offline WeChat screenshot parser powered by Google ML Kit Chinese Text Recognition.
 * Analyzes bounding box alignment + bubble background colors (green = outgoing, white = incoming)
 * and merges wrapped lines belonging to the same message bubble.
 */
public final class ScreenshotOcrHelper {
    private static final Pattern TIME_PATTERN = Pattern.compile(
            "^(\\d{1,2}:\\d{2}|昨天.*|前天.*|刚刚|星期[一二三四五六日天].*|\\d{1,2}月\\d{1,2}日.*|.*撤回了一条消息.*|.*拍了拍.*|.*加入群聊.*|.*领取了.*红包.*)$"
    );

    public interface Callback {
        void onResult(String jsonResult);
    }

    private static final class LineItem {
        final Rect box;
        final String text;
        String type;   // "text" or "time"
        String sender; // "me", "other", "system"

        LineItem(Rect box, String text, String type, String sender) {
            this.box = box;
            this.text = text;
            this.type = type;
            this.sender = sender;
        }
    }

    private ScreenshotOcrHelper() {}

    public static void recognizeScreenshot(Context ctx, Uri uri, Callback callback) {
        new Thread(() -> {
            Bitmap bmp;
            try {
                bmp = StorageHelper.decodeBoundedBitmap(ctx, uri, 2048);
            } catch (Exception e) {
                callback.onResult(errorJson("读取截图失败：" + e.getMessage()));
                return;
            }

            final int w = bmp.getWidth();
            final int h = bmp.getHeight();
            InputImage image = InputImage.fromBitmap(bmp, 0);
            TextRecognizer recognizer = TextRecognition.getClient(new ChineseTextRecognizerOptions.Builder().build());

            recognizer.process(image)
                    .addOnSuccessListener(result -> {
                        try {
                            String json = parseOcrResult(result, bmp, w, h);
                            callback.onResult(json);
                        } catch (Exception e) {
                            callback.onResult(errorJson("解析失败：" + e.getMessage()));
                        } finally {
                            bmp.recycle();
                            recognizer.close();
                        }
                    })
                    .addOnFailureListener(e -> {
                        bmp.recycle();
                        recognizer.close();
                        callback.onResult(errorJson("离线 OCR 识别失败：" + e.getMessage()));
                    });
        }).start();
    }

    private static String parseOcrResult(Text textResult, Bitmap bmp, int w, int h) throws Exception {
        String detectedTitle = "";
        int bestTitleTop = Integer.MAX_VALUE;
        List<LineItem> lines = new ArrayList<>();

        for (Text.TextBlock block : textResult.getTextBlocks()) {
            for (Text.Line line : block.getLines()) {
                Rect box = line.getBoundingBox();
                String raw = line.getText() == null ? "" : line.getText().trim();
                if (box == null || raw.isEmpty()) continue;

                float cy = (box.top + box.bottom) / 2f;
                float cx = (box.left + box.right) / 2f;

                // Ignore status bar at very top & composer/navigation bar at very bottom
                if (cy < h * 0.042f || cy > h * 0.905f) continue;

                // Header area title candidate
                if (cy >= h * 0.042f && cy <= h * 0.118f) {
                    if (raw.length() >= 1 && !raw.equals("...") && !raw.equals("···")
                            && cx < w * 0.78f && box.top < bestTitleTop) {
                        String cleaned = raw.replaceAll("^[<‹〈\\s]+", "")
                                .replaceAll("[（(]\\d+[）)]$", "")
                                .trim();
                        if (!cleaned.isEmpty()) {
                            detectedTitle = cleaned;
                            bestTitleTop = box.top;
                        }
                    }
                    continue;
                }

                // Ignore common UI chrome labels inside notice/input bars
                if (raw.contains("按住说话") || raw.contains("虚构模拟聊天") || raw.contains("模拟聊天")) {
                    continue;
                }

                // Centered timestamp or system prompt
                boolean centered = Math.abs(cx - w / 2f) < w * 0.14f && box.width() < w * 0.68f;
                if ((centered && TIME_PATTERN.matcher(raw).matches()) || raw.contains("撤回了一条消息")) {
                    lines.add(new LineItem(box, raw, "time", "system"));
                    continue;
                }

                // Determine outgoing (me) vs incoming (other) via actual bubble pixel sampling + position
                boolean isGreen = isBubbleGreen(bmp, box, w, h);
                String sender;
                if (isGreen) {
                    sender = "me";
                } else if (box.right > w * 0.76f && box.left > w * 0.24f) {
                    sender = "me";
                } else {
                    sender = "other";
                }
                lines.add(new LineItem(box, raw, "text", sender));
            }
        }

        // Sort top-to-bottom
        lines.sort(Comparator.comparingInt(a -> a.box.top));

        // Merge consecutive wrapped lines from the same bubble
        List<LineItem> merged = new ArrayList<>();
        for (LineItem cur : lines) {
            if (merged.isEmpty()) {
                merged.add(cur);
                continue;
            }
            LineItem prev = merged.get(merged.size() - 1);
            int vGap = cur.box.top - prev.box.bottom;
            boolean sameSide = prev.type.equals("text") && cur.type.equals("text") && prev.sender.equals(cur.sender);
            boolean horizOverlap = Math.min(prev.box.right, cur.box.right) - Math.max(prev.box.left, cur.box.left) > -w * 0.12f;
            if (sameSide && vGap >= -8 && vGap < h * 0.026f && horizOverlap) {
                Rect union = new Rect(
                        Math.min(prev.box.left, cur.box.left),
                        Math.min(prev.box.top, cur.box.top),
                        Math.max(prev.box.right, cur.box.right),
                        Math.max(prev.box.bottom, cur.box.bottom)
                );
                merged.set(merged.size() - 1, new LineItem(union, prev.text + cur.text, "text", prev.sender));
            } else {
                merged.add(cur);
            }
        }

        JSONObject root = new JSONObject();
        root.put("title", detectedTitle.isEmpty() ? "截图导入对话" : detectedTitle);
        JSONArray arr = new JSONArray();
        for (LineItem item : merged) {
            JSONObject o = new JSONObject();
            o.put("type", item.type);
            o.put("sender", item.sender);
            o.put("text", item.text);
            arr.put(o);
        }
        root.put("messages", arr);
        return root.toString();
    }

    /**
     * Samples ring of pixels right outside text bounding box to detect WeChat's signature
     * outgoing green bubble (#95EC69 / #A9EA7A / #8CEB6A / compressed variants).
     */
    private static boolean isBubbleGreen(Bitmap bmp, Rect box, int w, int h) {
        int greenHits = 0;
        int total = 0;
        int pad = Math.max(6, Math.round(w * 0.015f));
        int[] xs = new int[]{
                Math.max(0, box.left - pad),
                Math.min(w - 1, box.right + pad),
                Math.min(w - 1, Math.max(0, (box.left + box.right) / 2))
        };
        int[] ys = new int[]{
                Math.max(0, box.top - pad / 2),
                Math.min(h - 1, box.bottom + pad / 2),
                Math.min(h - 1, Math.max(0, (box.top + box.bottom) / 2))
        };
        for (int x : xs) {
            for (int y : ys) {
                int c = bmp.getPixel(x, y);
                int r = Color.red(c);
                int g = Color.green(c);
                int b = Color.blue(c);
                total++;
                if (g > 165 && g > r + 18 && g > b + 22) {
                    greenHits++;
                }
            }
        }
        return total > 0 && greenHits >= 2;
    }

    private static String errorJson(String msg) {
        try {
            JSONObject o = new JSONObject();
            o.put("error", msg);
            return o.toString();
        } catch (Exception e) {
            return "{\"error\":\"OCR failed\"}";
        }
    }
}
