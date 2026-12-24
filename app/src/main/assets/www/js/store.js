/* Reactive State Store with Native Android File Persistence + localStorage Fallback */
window.WxStore = (function () {
  const STORAGE_KEY = 'wechat_fakechat_state_v1';
  let state = null;
  let listeners = [];

  function hasNativeBridge() {
    return typeof window.AndroidBridge === 'object' && window.AndroidBridge !== null;
  }

  function loadRaw() {
    if (hasNativeBridge() && typeof window.AndroidBridge.loadState === 'function') {
      try {
        const s = window.AndroidBridge.loadState();
        if (s && s.length > 5) return s;
      } catch (e) { /* fallback */ }
    }
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function persist() {
    const json = JSON.stringify(state);
    if (hasNativeBridge() && typeof window.AndroidBridge.saveState === 'function') {
      try { window.AndroidBridge.saveState(json); } catch (e) {}
    }
    try { localStorage.setItem(STORAGE_KEY, json); } catch (e) {}
  }

  function normalizeState(s) {
    const def = window.WxPresets.buildFullDemoState();
    const merged = Object.assign({}, def, s || {});
    merged.profile = Object.assign({}, def.profile, (s && s.profile) || {});
    merged.ui = Object.assign({}, def.ui, (s && s.ui) || {});
    merged.watermark = Object.assign({}, def.watermark, (s && s.watermark) || {});
    // Hard-enforce watermark visibility floor (cannot be disabled)
    merged.watermark.opacity = window.WxWatermark.clampRoomOpacity(merged.watermark.opacity);
    if (!merged.watermark.text || !String(merged.watermark.text).trim()) {
      merged.watermark.text = '模拟聊天 · 伪造记录 · 仅供娱乐';
    }
    if (!Array.isArray(merged.chats)) merged.chats = def.chats;
    if (!Array.isArray(merged.officialAccounts)) merged.officialAccounts = def.officialAccounts;
    return merged;
  }

  function init() {
    const raw = loadRaw();
    if (raw) {
      try {
        state = normalizeState(JSON.parse(raw));
      } catch (e) {
        state = window.WxPresets.buildFullDemoState();
      }
    } else {
      state = window.WxPresets.buildFullDemoState();
    }
    persist();
    return state;
  }

  function getState() {
    return state;
  }

  function subscribe(fn) {
    listeners.push(fn);
  }

  function notify() {
    persist();
    listeners.forEach((fn) => fn(state));
  }

  function update(mutator) {
    mutator(state);
    state.watermark.opacity = window.WxWatermark.clampRoomOpacity(state.watermark.opacity);
    notify();
  }

  function getChat(chatId) {
    return state.chats.find((c) => c.id === chatId) || null;
  }

  function getOa(oaId) {
    return state.officialAccounts.find((o) => o.id === oaId) || null;
  }

  function computePreviewFromMsg(msg, chat) {
    if (!msg) return chat.preview || '';
    const prefix = (chat.type === 'group' && msg.sender === 'other' && msg.senderName)
      ? `${msg.senderName}: ` : '';
    switch (msg.type) {
      case 'text': return prefix + (msg.text || '');
      case 'image': return prefix + '[图片]';
      case 'voice': return prefix + `[语音] ${msg.duration || 3}"`;
      case 'redpacket': return prefix + `[红包] ${msg.greeting || '恭喜发财，大吉大利'}`;
      case 'transfer': return prefix + `[转账] ¥${msg.amount || '0.00'}`;
      case 'link': return prefix + `[链接] ${msg.title || '分享文章'}`;
      case 'system': return msg.text || '';
      case 'time': return chat.preview || '';
      default: return prefix + (msg.text || '');
    }
  }

  function refreshChatPreview(chat) {
    if (!chat || !Array.isArray(chat.messages)) return;
    for (let i = chat.messages.length - 1; i >= 0; i--) {
      const m = chat.messages[i];
      if (m.type !== 'time') {
        chat.preview = computePreviewFromMsg(m, chat);
        break;
      }
    }
  }

  function getTotalUnread() {
    let sum = 0;
    state.chats.forEach((c) => {
      if (!c.muted && !c.folded && c.unread > 0) sum += c.unread;
    });
    return sum;
  }

  function getOfficialUnread() {
    return state.officialAccounts.reduce((acc, o) => acc + (o.unread > 0 ? o.unread : 0), 0);
  }

  /* Parse simple text conversation scripts:
   *  我: 你好呀
   *  对方: 在的
   *  张三: 哈哈
   *  [时间] 昨天 21:05
   *  [系统] 对方拍了拍你
   *  [红包] 恭喜发财 | 88
   *  [转账] 200.00 | 请喝奶茶
   *  [语音] 我 6" | 转文字内容
   */
  function parseScript(rawText, chat) {
    const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const out = [];
    const uid = window.WxPresets.uid;

    lines.forEach((line) => {
      if (line.startsWith('[时间]')) {
        out.push({ id: uid(), type: 'time', text: line.replace('[时间]', '').trim() || '刚刚' });
        return;
      }
      if (line.startsWith('[系统]')) {
        out.push({ id: uid(), type: 'system', text: line.replace('[系统]', '').trim() });
        return;
      }
      if (line.startsWith('[红包]')) {
        const rest = line.replace('[红包]', '').trim();
        const parts = rest.split('|').map((s) => s.trim());
        out.push({
          id: uid(), type: 'redpacket', sender: 'other',
          senderName: chat && chat.name,
          greeting: parts[0] || '恭喜发财，大吉大利',
          status: parts[1] || '微信红包',
          claimed: false
        });
        return;
      }
      if (line.startsWith('[转账]')) {
        const rest = line.replace('[转账]', '').trim();
        const parts = rest.split('|').map((s) => s.trim());
        out.push({
          id: uid(), type: 'transfer', sender: 'me',
          amount: (parts[0] || '88.00').replace(/[^\d.]/g, '') || '88.00',
          note: parts[1] || '转账给你',
          status: '待收款',
          claimed: false
        });
        return;
      }
      if (line.startsWith('[语音]')) {
        const rest = line.replace('[语音]', '').trim();
        const [meta, trans] = rest.split('|').map((s) => (s || '').trim());
        const isMe = /^我/.test(meta);
        const durMatch = meta.match(/(\d+)/);
        out.push({
          id: uid(), type: 'voice', sender: isMe ? 'me' : 'other',
          senderName: chat && chat.name,
          duration: durMatch ? Math.min(60, Math.max(1, parseInt(durMatch[1], 10))) : 5,
          unread: !isMe,
          transcript: trans || ''
        });
        return;
      }

      const sepMatch = line.match(/^([^:：]{1,12})[:：]\s*(.+)$/);
      if (sepMatch) {
        const speaker = sepMatch[1].trim();
        const text = sepMatch[2].trim();
        const isMe = speaker === '我' || speaker.toLowerCase() === 'me';
        let senderId = null;
        if (!isMe && chat && chat.type === 'group' && Array.isArray(chat.members)) {
          const hit = chat.members.find((m) => m.name === speaker);
          if (hit) senderId = hit.id;
        }
        out.push({
          id: uid(),
          type: 'text',
          sender: isMe ? 'me' : 'other',
          senderId,
          senderName: isMe ? state.profile.name : speaker,
          text,
        });
      } else {
        out.push({
          id: uid(),
          type: 'text',
          sender: 'other',
          senderName: chat ? chat.name : '好友',
          text: line,
        });
      }
    });
    return out;
  }

  function resetToDemo() {
    state = window.WxPresets.buildFullDemoState();
    state.disclaimerAccepted = true;
    notify();
  }

  function clearAll() {
    state.chats = [];
    state.officialAccounts = [];
    state.ui.showSubFolder = false;
    notify();
  }

  function exportJson() {
    return JSON.stringify(state, null, 2);
  }

  function importJson(text) {
    const parsed = JSON.parse(text);
    state = normalizeState(parsed);
    notify();
  }

  return {
    init,
    getState,
    subscribe,
    notify,
    update,
    getChat,
    getOa,
    refreshChatPreview,
    getTotalUnread,
    getOfficialUnread,
    parseScript,
    resetToDemo,
    clearAll,
    exportJson,
    importJson,
    hasNativeBridge,
  };
})();
