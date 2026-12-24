/* High-DPI Canvas Chat Screenshot Exporter with Dual Forced Watermarks:
 * 1) Always-visible repeating diagonal translucent watermark baked into pixels.
 * 2) Always-embedded invisible LSB steganographic watermark (+ CRC32) & PNG tEXt metadata via AndroidBridge.
 */
window.WxExport = (function () {
  const WIDTH = 390;
  const SCALE = 2;

  function loadImg(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxW) {
    const lines = [];
    const paras = String(text || '').split('\n');
    paras.forEach((p) => {
      if (!p) { lines.push(''); return; }
      let cur = '';
      for (const ch of Array.from(p)) {
        const test = cur + ch;
        if (ctx.measureText(test).width > maxW && cur) {
          lines.push(cur);
          cur = ch;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
    });
    return lines;
  }

  function drawAvatar(ctx, img, x, y, size, radius) {
    ctx.save();
    roundRect(ctx, x, y, size, size, radius);
    ctx.clip();
    if (img) {
      const ratio = Math.max(size / img.width, size / img.height);
      const dw = img.width * ratio;
      const dh = img.height * ratio;
      ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = '#D0D0D0';
      ctx.fillRect(x, y, size, size);
    }
    ctx.restore();
  }

  function resolveMemberAvatar(chat, msg, state) {
    if (msg.sender === 'me') return state.profile.avatar;
    if (chat.type === 'group' && Array.isArray(chat.members)) {
      const hit = chat.members.find((m) => m.id === msg.senderId || (msg.senderName && m.name === msg.senderName));
      if (hit && hit.avatar) return hit.avatar;
      if (chat.members[0] && chat.members[0].avatar) return chat.members[0].avatar;
    }
    return chat.avatar || window.WxIcons.avatarLibrary[0].src;
  }

  async function renderChatToCanvas(chat, state) {
    const fontFamily = '"Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';
    const measureCanvas = document.createElement('canvas');
    const mctx = measureCanvas.getContext('2d');

    const msgs = chat.messages || [];
    const headerH = 50;
    const noticeH = 26;
    const footerH = 38;
    const maxBubbleW = 246;
    const avatarSize = 40;
    const padX = 12;

    // Preload images
    const imgCache = new Map();
    const urls = new Set([state.profile.avatar]);
    if (chat.avatar) urls.add(chat.avatar);
    (chat.members || []).forEach((m) => m.avatar && urls.add(m.avatar));
    msgs.forEach((m) => {
      if (m.image) urls.add(m.image);
      if (m.thumb) urls.add(m.thumb);
    });
    await Promise.all(Array.from(urls).map(async (u) => {
      const im = await loadImg(u);
      imgCache.set(u, im);
    }));

    // Layout pass
    const layouts = [];
    let y = headerH + noticeH + 14;
    for (const msg of msgs) {
      if (msg.type === 'time' || msg.type === 'system') {
        mctx.font = `12px ${fontFamily}`;
        const label = msg.type === 'system' && msg.reedit ? `${msg.text} 重新编辑` : (msg.text || '');
        const lines = wrapText(mctx, label, WIDTH - 56);
        const h = Math.max(20, lines.length * 17) + 12;
        layouts.push({ msg, y, h, lines });
        y += h + 6;
        continue;
      }
      const showName = chat.type === 'group' && chat.showMemberNames && msg.sender === 'other';
      const nameH = showName ? 16 : 0;

      let bh = 40;
      let bw = 80;
      let extra = {};
      if (msg.type === 'text') {
        mctx.font = `16px ${fontFamily}`;
        const lines = wrapText(mctx, msg.text || '', maxBubbleW - 24);
        const maxLineW = Math.max(...lines.map((l) => mctx.measureText(l).width), 20);
        bw = Math.min(maxBubbleW, Math.ceil(maxLineW) + 24);
        bh = Math.max(40, lines.length * 22 + 18);
        extra.lines = lines;
      } else if (msg.type === 'image') {
        const im = imgCache.get(msg.image);
        if (im && im.width && im.height) {
          const r = Math.min(186 / im.width, 220 / im.height, 1);
          bw = Math.max(60, Math.round(im.width * r));
          bh = Math.max(60, Math.round(im.height * r));
        } else {
          bw = 160; bh = 110;
        }
      } else if (msg.type === 'voice') {
        const dur = Math.min(60, Math.max(1, Number(msg.duration) || 3));
        bw = Math.min(200, 68 + dur * 2.5);
        bh = 40;
        if (msg.transcript) {
          mctx.font = `13.5px ${fontFamily}`;
          extra.tlines = wrapText(mctx, msg.transcript, maxBubbleW - 22);
        }
      } else if (msg.type === 'redpacket' || msg.type === 'transfer') {
        bw = 228;
        bh = 86;
      } else if (msg.type === 'link') {
        bw = 232;
        bh = 112;
      }

      let quoteH = 0;
      if (msg.quote) {
        mctx.font = `12px ${fontFamily}`;
        extra.qlines = wrapText(mctx, msg.quote, maxBubbleW - 20);
        quoteH = extra.qlines.length * 16 + 12;
      }
      let transH = 0;
      if (extra.tlines && extra.tlines.length) {
        transH = extra.tlines.length * 19 + 16;
      }

      const totalH = Math.max(avatarSize, nameH + bh + quoteH + transH);
      layouts.push({ msg, y, h: totalH, bw, bh, nameH, showName, extra });
      y += totalH + 14;
    }

    const totalHeight = Math.max(580, y + 18 + footerH);
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH * SCALE;
    canvas.height = totalHeight * SCALE;
    const ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);

    // Background
    ctx.fillStyle = '#EDEDED';
    ctx.fillRect(0, 0, WIDTH, totalHeight);

    // Header
    ctx.fillStyle = '#EDEDED';
    ctx.fillRect(0, 0, WIDTH, headerH);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, headerH - 0.5, WIDTH, 0.5);
    // Back arrow
    ctx.strokeStyle = '#181818';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(22, 18); ctx.lineTo(15, 25); ctx.lineTo(22, 32);
    ctx.stroke();
    // Title
    ctx.fillStyle = '#181818';
    ctx.font = `500 17px ${fontFamily}`;
    const titleText = chat.type === 'group' ? `${chat.name}(${chat.memberCount || (chat.members || []).length || 3})` : chat.name;
    ctx.fillText(titleText, 38, 31);
    // More dots
    ctx.fillStyle = '#181818';
    [358, 365, 372].forEach((dx) => {
      ctx.beginPath(); ctx.arc(dx, 25, 1.6, 0, Math.PI * 2); ctx.fill();
    });

    // Subtle Simulation Notice Strip
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.fillRect(0, headerH, WIDTH, noticeH);
    ctx.fillStyle = '#7A7A7A';
    ctx.font = `11px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText('虚构模拟聊天演示 · 以下内容非真实微信记录', WIDTH / 2, headerH + 17);
    ctx.textAlign = 'left';

    // Messages
    for (const item of layouts) {
      const { msg, y: my, bw, bh, nameH, showName, extra } = item;
      if (msg.type === 'time' || msg.type === 'system') {
        ctx.font = `12px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#A6A6A6';
        extra?.lines?.length;
        (item.lines || []).forEach((line, idx) => {
          ctx.fillText(line, WIDTH / 2, my + 16 + idx * 17);
        });
        ctx.textAlign = 'left';
        continue;
      }

      const isMe = msg.sender === 'me';
      const avaX = isMe ? WIDTH - padX - avatarSize : padX;
      const avaUrl = resolveMemberAvatar(chat, msg, state);
      drawAvatar(ctx, imgCache.get(avaUrl), avaX, my, avatarSize, 5);

      if (showName) {
        ctx.font = `11.5px ${fontFamily}`;
        ctx.fillStyle = '#8C8C8C';
        ctx.fillText(msg.senderName || '群成员', padX + avatarSize + 11, my + 11);
      }

      const bx = isMe ? WIDTH - padX - avatarSize - 10 - bw : padX + avatarSize + 10;
      const by = my + nameH;

      if (msg.type === 'text') {
        const bg = isMe ? '#95EC69' : '#FFFFFF';
        ctx.fillStyle = bg;
        roundRect(ctx, bx, by, bw, bh, 4);
        ctx.fill();
        // Bubble tail triangle
        ctx.beginPath();
        if (isMe) {
          ctx.moveTo(bx + bw, by + 13);
          ctx.lineTo(bx + bw + 6, by + 19);
          ctx.lineTo(bx + bw, by + 25);
        } else {
          ctx.moveTo(bx, by + 13);
          ctx.lineTo(bx - 6, by + 19);
          ctx.lineTo(bx, by + 25);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#181818';
        ctx.font = `16px ${fontFamily}`;
        extra.lines.forEach((l, idx) => {
          ctx.fillText(l, bx + 12, by + 24 + idx * 22);
        });
      } else if (msg.type === 'image') {
        const im = imgCache.get(msg.image);
        ctx.save();
        roundRect(ctx, bx, by, bw, bh, 5);
        ctx.clip();
        if (im) ctx.drawImage(im, bx, by, bw, bh);
        else {
          ctx.fillStyle = '#DDD';
          ctx.fillRect(bx, by, bw, bh);
        }
        ctx.restore();
      } else if (msg.type === 'voice') {
        const bg = isMe ? '#95EC69' : '#FFFFFF';
        ctx.fillStyle = bg;
        roundRect(ctx, bx, by, bw, bh, 4);
        ctx.fill();
        ctx.beginPath();
        if (isMe) {
          ctx.moveTo(bx + bw, by + 13); ctx.lineTo(bx + bw + 6, by + 19); ctx.lineTo(bx + bw, by + 25);
        } else {
          ctx.moveTo(bx, by + 13); ctx.lineTo(bx - 6, by + 19); ctx.lineTo(bx, by + 25);
        }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#181818';
        ctx.font = `14.5px ${fontFamily}`;
        const label = `${msg.duration || 3}"`;
        ctx.fillText(label, isMe ? bx + 14 : bx + bw - 32, by + 25);
        // Simple arcs
        ctx.strokeStyle = '#181818';
        ctx.lineWidth = 1.6;
        const cx = isMe ? bx + bw - 14 : bx + 14;
        [4, 8, 12].forEach((rad) => {
          ctx.beginPath();
          if (isMe) ctx.arc(cx, by + 20, rad, Math.PI * 0.72, Math.PI * 1.28);
          else ctx.arc(cx, by + 20, rad, -Math.PI * 0.28, Math.PI * 0.28);
          ctx.stroke();
        });
        if (extra.tlines && extra.tlines.length) {
          ctx.font = `13.5px ${fontFamily}`;
          const maxTW = Math.max(...extra.tlines.map((l) => ctx.measureText(l).width), 40);
          const tw = Math.min(maxBubbleW, Math.ceil(maxTW) + 22);
          const tx = isMe ? (WIDTH - padX - avatarSize - 10 - tw) : bx;
          const ty = by + bh + 5;
          const th = extra.tlines.length * 19 + 14;
          ctx.fillStyle = '#FFFFFF';
          roundRect(ctx, tx, ty, tw, th, 4);
          ctx.fill();
          ctx.fillStyle = '#181818';
          ctx.font = `13.5px ${fontFamily}`;
          extra.tlines.forEach((l, i) => ctx.fillText(l, tx + 10, ty + 21 + i * 19));
        }
      } else if (msg.type === 'redpacket' || msg.type === 'transfer') {
        const bg = msg.claimed ? '#FCE1C3' : '#FA9D3B';
        ctx.fillStyle = bg;
        roundRect(ctx, bx, by, bw, bh, 5);
        ctx.fill();
        // Bottom white bar clipped to card rounded corners
        ctx.save();
        roundRect(ctx, bx, by, bw, bh, 5);
        ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.fillRect(bx, by + bh - 22, bw, 22);
        ctx.restore();
        // Tail
        ctx.fillStyle = bg;
        ctx.beginPath();
        if (isMe) {
          ctx.moveTo(bx + bw, by + 13); ctx.lineTo(bx + bw + 6, by + 19); ctx.lineTo(bx + bw, by + 25);
        } else {
          ctx.moveTo(bx, by + 13); ctx.lineTo(bx - 6, by + 19); ctx.lineTo(bx, by + 25);
        }
        ctx.closePath(); ctx.fill();
        // Icon badge
        ctx.fillStyle = msg.type === 'redpacket' ? '#E64340' : 'rgba(255,255,255,0.22)';
        roundRect(ctx, bx + 13, by + 15, 30, 34, 4);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold 15px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.fillText(msg.type === 'redpacket' ? '¥' : '⇄', bx + 28, by + 37);
        ctx.textAlign = 'left';
        // Text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `500 15.5px ${fontFamily}`;
        const t1 = msg.type === 'redpacket' ? (msg.greeting || '恭喜发财，大吉大利') : `¥${msg.amount || '0.00'}`;
        ctx.fillText(t1.slice(0, 12), bx + 53, by + 31);
        ctx.font = `12px ${fontFamily}`;
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        const t2 = msg.type === 'redpacket' ? (msg.status || (msg.claimed ? '已领取' : '查看红包')) : (msg.note || msg.status || '转账给你');
        ctx.fillText(t2.slice(0, 14), bx + 53, by + 50);
        // Footer
        ctx.fillStyle = '#8C8C8C';
        ctx.font = `11px ${fontFamily}`;
        ctx.fillText(msg.type === 'redpacket' ? '微信红包 · 模拟' : '微信转账 · 模拟', bx + 12, by + bh - 7);
      } else if (msg.type === 'link') {
        ctx.fillStyle = '#FFFFFF';
        roundRect(ctx, bx, by, bw, bh, 5);
        ctx.fill();
        ctx.fillStyle = '#181818';
        ctx.font = `500 14px ${fontFamily}`;
        wrapText(ctx, msg.title || '文章链接', bw - 24).slice(0, 2).forEach((l, i) => ctx.fillText(l, bx + 12, by + 23 + i * 18));
        ctx.fillStyle = '#9A9A9A';
        ctx.font = `11.5px ${fontFamily}`;
        wrapText(ctx, msg.desc || '', bw - 74).slice(0, 2).forEach((l, i) => ctx.fillText(l, bx + 12, by + 62 + i * 16));
        const th = imgCache.get(msg.thumb);
        if (th) drawAvatar(ctx, th, bx + bw - 54, by + 48, 42, 3);
        ctx.fillStyle = '#E5E5E5';
        ctx.fillRect(bx + 12, by + bh - 22, bw - 24, 0.5);
        ctx.fillStyle = '#9A9A9A';
        ctx.font = `11px ${fontFamily}`;
        ctx.fillText(msg.source || '公众号文章', bx + 12, by + bh - 7);
      }

      // Quote box below bubble
      if (msg.quote && extra.qlines && extra.qlines.length) {
        const qy = by + bh + 4;
        const qh = extra.qlines.length * 16 + 10;
        const qw = Math.min(maxBubbleW, Math.max(100, bw));
        const qx = isMe ? (bx + bw - qw) : bx;
        ctx.fillStyle = '#E1E1E1';
        roundRect(ctx, qx, qy, qw, qh, 3);
        ctx.fill();
        ctx.fillStyle = '#666666';
        ctx.font = `12px ${fontFamily}`;
        extra.qlines.forEach((l, i) => ctx.fillText(l, qx + 8, qy + 16 + i * 16));
      }
    }

    // Bottom Attribution Footer
    ctx.fillStyle = '#E4E4E4';
    ctx.fillRect(0, totalHeight - footerH, WIDTH, footerH);
    ctx.fillStyle = '#7A7A7A';
    ctx.font = `11px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText('由「微聊模拟」生成 · 伪造聊天记录 · 仅供娱乐演示 · 含隐形溯源水印', WIDTH / 2, totalHeight - 15);
    ctx.textAlign = 'left';

    // Mandatory Visible Diagonal Repeating Watermark Baked Directly Onto Pixels
    const wmText = (state.watermark.text && /模拟|伪造|虚构/.test(state.watermark.text))
      ? state.watermark.text
      : `模拟伪造 · ${state.watermark.text || '仅供娱乐'}`;
    const wmOp = window.WxWatermark.clampRoomOpacity(state.watermark.opacity);
    ctx.save();
    ctx.fillStyle = `rgba(24, 24, 24, ${wmOp.toFixed(3)})`;
    ctx.font = `500 13px ${fontFamily}`;
    ctx.textAlign = 'center';
    const stepX = state.watermark.density === 'dense' ? 190 : (state.watermark.density === 'loose' ? 290 : 230);
    const stepY = state.watermark.density === 'dense' ? 115 : (state.watermark.density === 'loose' ? 170 : 140);
    for (let gy = -40; gy < totalHeight + 120; gy += stepY) {
      for (let gx = -60; gx < WIDTH + 120; gx += stepX) {
        ctx.save();
        ctx.translate(gx + ((Math.floor(gy / stepY) % 2) * 70), gy);
        ctx.rotate(-24 * Math.PI / 180);
        ctx.fillText(wmText, 0, 0);
        ctx.restore();
      }
    }
    ctx.restore();

    // Forced Invisible LSB Steganographic Watermark Embedded Into RGBA Pixels
    const payload = window.WxWatermark.makePayload(chat.name);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    window.WxWatermark.embedLsbIntoImageData(imgData, payload);
    ctx.putImageData(imgData, 0, 0);

    return { canvas, payload };
  }

  async function exportChatScreenshot(chat, state, share = false) {
    const { canvas, payload } = await renderChatToCanvas(chat, state);
    const dataUrl = canvas.toDataURL('image/png');
    const base64 = dataUrl.split(',')[1];
    const filename = `WeChatFakeChat_${Date.now()}.png`;

    if (window.WxStore.hasNativeBridge()) {
      if (share && typeof window.AndroidBridge.shareWatermarkedPng === 'function') {
        window.AndroidBridge.shareWatermarkedPng(base64, filename, payload);
        return { ok: true, filename, payload, native: true };
      }
      if (typeof window.AndroidBridge.saveWatermarkedPng === 'function') {
        const res = window.AndroidBridge.saveWatermarkedPng(base64, filename, payload);
        return { ok: !!res, filename, payload, path: res, native: true };
      }
    }
    // Web / Playwright fallback download
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    return { ok: true, filename, payload, dataUrl, native: false };
  }

  return {
    renderChatToCanvas,
    exportChatScreenshot,
  };
})();
