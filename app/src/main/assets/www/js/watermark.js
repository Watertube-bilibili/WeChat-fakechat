/* Mandatory Dual Watermark System:
 * 1) Non-removable visible translucent SVG repeating watermark (opacity floor enforced >= 0.10 in chats).
 * 2) Forced invisible LSB steganographic watermark (+ CRC32) embedded into exported PNG images.
 */
window.WxWatermark = (function () {
  const MAGIC = 'WCFC1|';
  const MIN_ROOM_OPACITY = 0.10;
  const MAX_ROOM_OPACITY = 0.30;
  const SHELL_OPACITY = 0.055;

  function buildTileDataUri(text, opacity, density = 'normal') {
    const safeText = String(text || '模拟聊天 · 伪造记录 · 仅供娱乐')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const w = density === 'dense' ? 270 : (density === 'loose' ? 390 : 325);
    const h = density === 'dense' ? 145 : (density === 'loose' ? 215 : 178);
    const fs = density === 'dense' ? 11.5 : 12.5;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <g transform="rotate(-22 ${w / 2} ${h / 2})">
        <text x="${w / 2}" y="${h / 2}" text-anchor="middle" font-family="sans-serif" font-size="${fs}" font-weight="500" fill="rgba(24,24,24,${opacity.toFixed(3)})" letter-spacing="1">${safeText}</text>
      </g>
    </svg>`;
    return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
  }

  function clampRoomOpacity(val) {
    const n = Number(val);
    if (isNaN(n)) return 0.12;
    return Math.min(MAX_ROOM_OPACITY, Math.max(MIN_ROOM_OPACITY, n));
  }

  function applyToElement(el, opts = {}, isShell = false) {
    if (!el) return;
    const baseText = (opts.text && String(opts.text).trim()) || '模拟聊天 · 伪造记录 · 仅供娱乐';
    // Enforce core anti-fraud wording stays present
    const enforcedText = /模拟|伪造|虚构/.test(baseText) ? baseText : `模拟伪造 · ${baseText}`;
    const op = isShell ? SHELL_OPACITY : clampRoomOpacity(opts.opacity);
    el.style.backgroundImage = buildTileDataUri(enforcedText, op, opts.density || 'normal');
    el.style.display = 'block';
    el.style.visibility = 'visible';
    el.style.opacity = '1';
    el.style.pointerEvents = 'none';
  }

  // CRC32 for integrity validation of invisible watermark payload
  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1));
      }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function strToUtf8Bytes(str) {
    return new TextEncoder().encode(str);
  }

  function utf8BytesToStr(bytes) {
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  }

  function makePayload(chatTitle = '') {
    const ts = new Date().toISOString();
    const shortTitle = String(chatTitle || 'chat').replace(/[|\r\n]/g, ' ').slice(0, 24);
    const body = `${MAGIC}FAKE_CHAT_SIMULATION|app=WeChatFakeChat|ts=${ts}|title=${shortTitle}`;
    const sum = crc32(strToUtf8Bytes(body)).toString(16).padStart(8, '0');
    return `${body}|crc=${sum}`;
  }

  /* Embed invisible LSB watermark redundantly across RGB channels (1 bit per R,G,B channel, alpha untouched).
   * Format: [4-byte big-endian length][UTF-8 payload bytes] repeated up to 3 times inside the pixel stream!
   */
  function embedLsbIntoImageData(imageData, payload) {
    const data = imageData.data;
    const payloadBytes = strToUtf8Bytes(payload);
    const header = new Uint8Array(4 + payloadBytes.length);
    const len = payloadBytes.length;
    header[0] = (len >>> 24) & 0xFF;
    header[1] = (len >>> 16) & 0xFF;
    header[2] = (len >>> 8) & 0xFF;
    header[3] = len & 0xFF;
    header.set(payloadBytes, 4);

    const totalBits = header.length * 8;
    const maxSlots = Math.floor((data.length / 4) * 3);
    if (totalBits > maxSlots) return false;

    const copies = Math.min(3, Math.floor(maxSlots / totalBits));
    let bitIdx = 0;
    for (let copy = 0; copy < copies; copy++) {
      for (let i = 0; i < totalBits; i++) {
        const byte = header[i >> 3];
        const bit = (byte >>> (7 - (i & 7))) & 1;
        const pixelIdx = Math.floor(bitIdx / 3);
        const ch = bitIdx % 3;
        const idx = pixelIdx * 4 + ch;
        data[idx] = (data[idx] & 0xFE) | bit;
        bitIdx++;
      }
    }
    return true;
  }

  function extractLsbFromImageData(imageData) {
    const data = imageData.data;
    const maxBits = Math.floor((data.length / 4) * 3);
    if (maxBits < 32) return { found: false, reason: '图片尺寸过小' };

    const readByteAt = (bitOffset) => {
      let b = 0;
      for (let k = 0; k < 8; k++) {
        const bi = bitOffset + k;
        const idx = Math.floor(bi / 3) * 4 + (bi % 3);
        b = (b << 1) | (data[idx] & 1);
      }
      return b;
    };

    const len = ((readByteAt(0) << 24) | (readByteAt(8) << 16) | (readByteAt(16) << 8) | readByteAt(24)) >>> 0;
    if (len < 12 || len > 1024 || (32 + len * 8) > maxBits) {
      return { found: false, reason: '未检测到有效的隐形 LSB 水印头（可能经过微信/社交平台重压缩或并非本应用导出）' };
    }

    const out = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      out[i] = readByteAt(32 + i * 8);
    }
    const text = utf8BytesToStr(out);
    if (!text.startsWith(MAGIC)) {
      return { found: false, reason: 'LSB 数据不匹配本应用标识' };
    }
    const crcIdx = text.lastIndexOf('|crc=');
    let crcOk = false;
    if (crcIdx > 0) {
      const body = text.slice(0, crcIdx);
      const expected = text.slice(crcIdx + 5, crcIdx + 13).toLowerCase();
      const actual = crc32(strToUtf8Bytes(body)).toString(16).padStart(8, '0');
      crcOk = expected === actual;
    }
    return {
      found: true,
      method: 'LSB 像素最低有效位隐形水印',
      payload: text,
      crcValid: crcOk,
      fields: parsePayload(text),
    };
  }

  function parsePayload(text) {
    const map = {};
    String(text || '').split('|').forEach((part) => {
      const eq = part.indexOf('=');
      if (eq > 0) map[part.slice(0, eq)] = part.slice(eq + 1);
    });
    return map;
  }

  function verifyImageElement(imgEl) {
    const canvas = document.createElement('canvas');
    canvas.width = imgEl.naturalWidth || imgEl.width;
    canvas.height = imgEl.naturalHeight || imgEl.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(imgEl, 0, 0);
    const id = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return extractLsbFromImageData(id);
  }

  return {
    MIN_ROOM_OPACITY,
    MAX_ROOM_OPACITY,
    clampRoomOpacity,
    buildTileDataUri,
    applyToElement,
    makePayload,
    embedLsbIntoImageData,
    extractLsbFromImageData,
    verifyImageElement,
    parsePayload,
  };
})();
