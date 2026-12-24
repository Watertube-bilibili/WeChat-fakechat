package com.watertube.wechatfakechat;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.zip.CRC32;

/**
 * Injects and extracts mandatory PNG tEXt metadata watermark chunks losslessly
 * right before IEND, complementing the JS LSB steganographic pixel watermark.
 */
public final class WatermarkPngHelper {
    private static final byte[] PNG_SIG = new byte[]{
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A
    };

    public static final String KEY_SOFTWARE = "Software";
    public static final String KEY_DISCLAIMER = "Disclaimer";
    public static final String KEY_WATERMARK = "WeChatFakeChat-Watermark";

    private WatermarkPngHelper() {}

    public static boolean isPng(byte[] data) {
        if (data == null || data.length < 33) return false;
        for (int i = 0; i < PNG_SIG.length; i++) {
            if (data[i] != PNG_SIG[i]) return false;
        }
        return true;
    }

    public static byte[] injectMetadataChunks(byte[] pngBytes, String watermarkPayload) {
        if (!isPng(pngBytes)) return pngBytes;

        int iendOffset = findIendChunkOffset(pngBytes);
        if (iendOffset < 0) return pngBytes;

        ByteArrayOutputStream out = new ByteArrayOutputStream(pngBytes.length + 512);
        out.write(pngBytes, 0, iendOffset);

        writeTextChunk(out, KEY_SOFTWARE, "WeChatFakeChat-Simulator");
        writeTextChunk(out, KEY_DISCLAIMER, "Fabricated/Simulated Chat Record - Not Real WeChat");
        writeItxtChunk(out, KEY_WATERMARK, watermarkPayload == null ? "WCFC1|FAKE_CHAT_SIMULATION" : watermarkPayload);

        out.write(pngBytes, iendOffset, pngBytes.length - iendOffset);
        return out.toByteArray();
    }

    public static String extractWatermarkMetadata(byte[] pngBytes) {
        if (!isPng(pngBytes)) return null;
        String softwareFallback = null;
        int pos = 8;
        while (pos + 12 <= pngBytes.length) {
            int len = readIntBE(pngBytes, pos);
            if (len < 0 || pos + 12 + len > pngBytes.length) break;
            String type = new String(pngBytes, pos + 4, 4, StandardCharsets.US_ASCII);
            int start = pos + 8;
            int end = start + len;
            if ("tEXt".equals(type)) {
                int nul = indexOfByte(pngBytes, start, end, (byte) 0);
                if (nul > start) {
                    String key = new String(pngBytes, start, nul - start, StandardCharsets.ISO_8859_1);
                    String val = new String(pngBytes, nul + 1, end - (nul + 1), StandardCharsets.ISO_8859_1);
                    if (KEY_WATERMARK.equals(key)) return val;
                    if (KEY_SOFTWARE.equals(key) && val.contains("WeChatFakeChat")) {
                        softwareFallback = val;
                    }
                }
            } else if ("iTXt".equals(type)) {
                int nul1 = indexOfByte(pngBytes, start, end, (byte) 0);
                if (nul1 > start && nul1 + 3 <= end) {
                    String key = new String(pngBytes, start, nul1 - start, StandardCharsets.ISO_8859_1);
                    int langStart = nul1 + 3; // skip compFlag + compMethod
                    int nul2 = indexOfByte(pngBytes, langStart, end, (byte) 0);
                    if (nul2 >= langStart) {
                        int nul3 = indexOfByte(pngBytes, nul2 + 1, end, (byte) 0);
                        if (nul3 >= nul2 + 1) {
                            String val = new String(pngBytes, nul3 + 1, end - (nul3 + 1), StandardCharsets.UTF_8);
                            if (KEY_WATERMARK.equals(key)) return val;
                        }
                    }
                }
            } else if ("IEND".equals(type)) {
                break;
            }
            pos += 12 + len;
        }
        return softwareFallback;
    }

    private static int indexOfByte(byte[] arr, int from, int to, byte target) {
        for (int i = from; i < to; i++) {
            if (arr[i] == target) return i;
        }
        return -1;
    }

    private static int findIendChunkOffset(byte[] png) {
        int pos = 8;
        while (pos + 12 <= png.length) {
            int len = readIntBE(png, pos);
            if (len < 0 || pos + 12 + len > png.length) return -1;
            if (png[pos + 4] == 'I' && png[pos + 5] == 'E' && png[pos + 6] == 'N' && png[pos + 7] == 'D') {
                return pos;
            }
            pos += 12 + len;
        }
        return -1;
    }

    private static void writeTextChunk(ByteArrayOutputStream out, String key, String value) {
        byte[] keyBytes = key.getBytes(StandardCharsets.ISO_8859_1);
        byte[] valBytes = value.replace('\0', ' ').getBytes(StandardCharsets.ISO_8859_1);
        byte[] typeAndData = new byte[4 + keyBytes.length + 1 + valBytes.length];
        typeAndData[0] = 't'; typeAndData[1] = 'E'; typeAndData[2] = 'X'; typeAndData[3] = 't';
        System.arraycopy(keyBytes, 0, typeAndData, 4, keyBytes.length);
        typeAndData[4 + keyBytes.length] = 0;
        System.arraycopy(valBytes, 0, typeAndData, 5 + keyBytes.length, valBytes.length);
        writeChunkBytes(out, typeAndData);
    }

    private static void writeItxtChunk(ByteArrayOutputStream out, String key, String value) {
        byte[] keyBytes = key.getBytes(StandardCharsets.ISO_8859_1);
        byte[] valBytes = value.replace('\0', ' ').getBytes(StandardCharsets.UTF_8);
        // iTXt: key + 0x00 + compFlag(0) + compMethod(0) + lang("") + 0x00 + transKey("") + 0x00 + utf8Value
        ByteArrayOutputStream body = new ByteArrayOutputStream(4 + keyBytes.length + 5 + valBytes.length);
        body.write('i'); body.write('T'); body.write('X'); body.write('t');
        body.write(keyBytes, 0, keyBytes.length);
        body.write(0); // null after key
        body.write(0); // compression flag (0 = uncompressed)
        body.write(0); // compression method
        body.write(0); // null after empty language tag
        body.write(0); // null after empty translated keyword
        body.write(valBytes, 0, valBytes.length);
        writeChunkBytes(out, body.toByteArray());
    }

    private static void writeChunkBytes(ByteArrayOutputStream out, byte[] typeAndData) {
        CRC32 crc = new CRC32();
        crc.update(typeAndData);
        writeIntBE(out, typeAndData.length - 4);
        out.write(typeAndData, 0, typeAndData.length);
        writeIntBE(out, (int) crc.getValue());
    }

    private static int readIntBE(byte[] b, int off) {
        return ((b[off] & 0xFF) << 24)
                | ((b[off + 1] & 0xFF) << 16)
                | ((b[off + 2] & 0xFF) << 8)
                | (b[off + 3] & 0xFF);
    }

    private static void writeIntBE(ByteArrayOutputStream out, int v) {
        out.write((v >>> 24) & 0xFF);
        out.write((v >>> 16) & 0xFF);
        out.write((v >>> 8) & 0xFF);
        out.write(v & 0xFF);
    }
}
