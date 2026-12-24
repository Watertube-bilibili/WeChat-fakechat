/* UI Renderer for WeChat 8.0 Android Simulator */
window.WxUI = (function () {
  const I = window.WxIcons;
  const Store = window.WxStore;
  const WM = window.WxWatermark;
  const Presets = window.WxPresets;

  const EMOJIS = [
    '😀','😁','😂','🤣','😊','😍','🥰','😘','😎','🤔','😅','😭',
    '😤','😡','😱','🤗','🤫','🤭','🙄','😴','🤒','🥳','🤩','🥺',
    '👍','👎','👌','✌️','🙏','👏','🤝','💪','❤️','💔','🔥','✨',
    '🎉','🎁','🧧','💰','☕','🍻','🍜','🍰','🚗','✈️','🌙','☀️'
  ];

  let activeTab = 'chats';
  let subpages = []; // [{ id, type, data }]
  let activeChatRoomId = null;
  let activeSenderMode = 'me'; // 'me' | 'other' | memberId
  let activeDrawer = null; // null | 'plus' | 'emoji' | 'voice'
  let pendingImageCallback = null;
  let pendingOcrTargetChatId = null;
  let toastTimer = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function showToast(msg, ms = 2200) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
  }

  function setLoading(show, text = '处理中...') {
    const mask = document.getElementById('loading-mask');
    const txt = document.getElementById('loading-text');
    if (!mask) return;
    txt.textContent = text;
    mask.classList.toggle('hidden', !show);
  }

  function haptic() {
    if (Store.hasNativeBridge() && typeof window.AndroidBridge.vibrate === 'function') {
      try { window.AndroidBridge.vibrate(22); } catch (e) {}
    } else if (navigator.vibrate) {
      try { navigator.vibrate(15); } catch (e) {}
    }
  }

  function syncStatusBar(colorHex, darkIcons = true) {
    if (Store.hasNativeBridge() && typeof window.AndroidBridge.setStatusBarColor === 'function') {
      try { window.AndroidBridge.setStatusBarColor(colorHex, darkIcons); } catch (e) {}
    }
  }

  // Bind long-press (touch 420ms + desktop contextmenu) cleanly
  function bindLongPress(el, onLongPress, onClick) {
    let timer = null;
    let moved = false;
    let triggered = false;
    let startX = 0, startY = 0;

    const clear = () => {
      if (timer) { clearTimeout(timer); timer = null; }
      el.classList.remove('pressing');
    };

    el.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return;
      moved = false;
      triggered = false;
      startX = e.clientX;
      startY = e.clientY;
      el.classList.add('pressing');
      timer = setTimeout(() => {
        if (!moved) {
          triggered = true;
          haptic();
          el.classList.remove('pressing');
          onLongPress(e.clientX, e.clientY);
        }
      }, 420);
    });
    el.addEventListener('pointermove', (e) => {
      if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) {
        moved = true;
        clear();
      }
    });
    el.addEventListener('pointerup', () => clear());
    el.addEventListener('pointercancel', () => clear());
    el.addEventListener('click', (e) => {
      if (triggered) {
        e.preventDefault();
        e.stopPropagation();
        triggered = false;
        return;
      }
      if (onClick) onClick(e);
    });
    el.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      haptic();
      onLongPress(e.clientX, e.clientY);
    });
  }

  // Build authentic 2-to-9 grid group avatar HTML
  function renderGroupAvatarHtml(chat) {
    const members = Array.isArray(chat.members) ? chat.members : [];
    const urls = members.slice(0, 9).map((m) => m.avatar || I.avatarLibrary[0].src);
    if (urls.length === 0) {
      return `<img class="chat-avatar" src="${esc(chat.avatar || I.specialAvatars.groupIcon)}" alt="" />`;
    }
    if (urls.length === 1) {
      return `<img class="chat-avatar" src="${esc(urls[0])}" alt="" />`;
    }
    const n = urls.length;
    const rows = [];
    if (n === 2) rows.push([0, 1]);
    else if (n === 3) { rows.push([0]); rows.push([1, 2]); }
    else if (n === 4) { rows.push([0, 1]); rows.push([2, 3]); }
    else if (n === 5) { rows.push([0, 1]); rows.push([2, 3, 4]); }
    else if (n === 6) { rows.push([0, 1, 2]); rows.push([3, 4, 5]); }
    else if (n === 7) { rows.push([0]); rows.push([1, 2, 3]); rows.push([4, 5, 6]); }
    else if (n === 8) { rows.push([0, 1]); rows.push([2, 3, 4]); rows.push([5, 6, 7]); }
    else { rows.push([0, 1, 2]); rows.push([3, 4, 5]); rows.push([6, 7, 8]); }

    return `<div class="group-avatar-grid cnt-${n}">` +
      rows.map((r) => `<div class="ga-row">${r.map((idx) => `<img class="ga-cell" src="${esc(urls[idx])}" alt="" />`).join('')}</div>`).join('') +
      `</div>`;
  }

  function renderChatAvatarHtml(chat) {
    if (chat.type === 'group') return renderGroupAvatarHtml(chat);
    return `<img class="chat-avatar" src="${esc(chat.avatar || I.avatarLibrary[0].src)}" alt="" />`;
  }

  function renderBadgeHtml(unread, muted) {
    if (!unread || unread <= 0) return '';
    if (muted) return `<span class="badge-dot"></span>`;
    return `<span class="badge-num">${unread > 99 ? '99+' : unread}</span>`;
  }

  function applyWatermarks() {
    const state = Store.getState();
    WM.applyToElement(document.getElementById('shell-watermark'), state.watermark, true);
    document.querySelectorAll('.watermark-room').forEach((el) => {
      WM.applyToElement(el, state.watermark, false);
    });
    const viewerWm = document.getElementById('image-viewer-wm');
    if (viewerWm) WM.applyToElement(viewerWm, state.watermark, false);
  }

  // Pick image helper (Android native picker OR web file input)
  function pickImage(cb, forOcr = false, forVerify = false) {
    pendingImageCallback = cb;
    if (Store.hasNativeBridge()) {
      try {
        if (forOcr && typeof window.AndroidBridge.pickScreenshotForOcr === 'function') {
          window.AndroidBridge.pickScreenshotForOcr();
          return;
        }
        if (forVerify && typeof window.AndroidBridge.pickPngForVerify === 'function') {
          window.AndroidBridge.pickPngForVerify();
          return;
        }
        if (typeof window.AndroidBridge.pickImage === 'function') {
          window.AndroidBridge.pickImage();
          return;
        }
      } catch (e) { /* fallback to HTML input */ }
    }
    const input = document.getElementById(forOcr ? 'file-input-ocr' : (forVerify ? 'file-input-verify' : 'file-input-image'));
    input.value = '';
    input.click();
  }

  function handlePickedDataUrl(dataUrl) {
    const cb = pendingImageCallback;
    pendingImageCallback = null;
    if (cb && dataUrl) cb(dataUrl);
  }

  // Render Top Header + Bottom Tab Icons
  function renderChrome() {
    const state = Store.getState();
    const unread = Store.getTotalUnread();

    const header = document.getElementById('main-header');
    const titleEl = document.getElementById('main-header-title');
    const actionsEl = document.getElementById('main-header-actions');

    if (activeTab === 'me') {
      header.classList.add('hidden');
      syncStatusBar('#FFFFFF', true);
    } else {
      header.classList.remove('hidden');
      header.classList.toggle('has-border', activeTab === 'contacts' || activeTab === 'discover');
      if (activeTab === 'chats') {
        titleEl.textContent = unread > 0 ? `微信(${unread})` : '微信';
      } else if (activeTab === 'contacts') {
        titleEl.textContent = '通讯录';
      } else {
        titleEl.textContent = '发现';
      }
      actionsEl.innerHTML = '';
      const sBtn = document.createElement('button');
      sBtn.className = 'wx-icon-btn';
      sBtn.innerHTML = I.icons.search;
      sBtn.onclick = openSearchModal;
      const pBtn = document.createElement('button');
      pBtn.className = 'wx-icon-btn';
      pBtn.innerHTML = I.icons.plusCircle;
      pBtn.onclick = togglePlusDropdown;
      actionsEl.append(sBtn, pBtn);
      if (subpages.length === 0) syncStatusBar('#EDEDED', true);
    }

    document.getElementById('tab-icon-chats').innerHTML = activeTab === 'chats' ? I.icons.tabChatsActive : I.icons.tabChats;
    document.getElementById('tab-icon-contacts').innerHTML = activeTab === 'contacts' ? I.icons.tabContactsActive : I.icons.tabContacts;
    document.getElementById('tab-icon-discover').innerHTML = activeTab === 'discover' ? I.icons.tabDiscoverActive : I.icons.tabDiscover;
    document.getElementById('tab-icon-me').innerHTML = activeTab === 'me' ? I.icons.tabMeActive : I.icons.tabMe;

    const badge = document.getElementById('tab-badge-chats');
    if (unread > 0) {
      badge.textContent = unread > 99 ? '99+' : unread;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
    document.getElementById('tab-dot-discover').classList.toggle('hidden', !state.ui.discoverRedDot);

    document.querySelectorAll('.wx-tab-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
    });
    document.querySelectorAll('.tab-pane').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${activeTab}`);
    });
  }

  function renderChatsTab() {
    const state = Store.getState();
    const container = document.getElementById('tab-chats');
    container.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'chat-list-wrap';

    const visibleChats = state.chats.filter((c) => !c.folded);
    const pinnedVisible = visibleChats.filter((c) => c.pinned && !c.pinnedCollapsed);
    const pinnedCollapsed = visibleChats.filter((c) => c.pinned && c.pinnedCollapsed);
    const normalChats = visibleChats.filter((c) => !c.pinned);
    const foldedChats = state.chats.filter((c) => c.folded);

    // Pinned Chats (visible)
    pinnedVisible.forEach((chat) => wrap.appendChild(createChatRowEl(chat)));

    // Collapsed Pinned Chats ("折叠置顶聊天")
    if (pinnedCollapsed.length > 0) {
      if (state.ui.pinnedSectionExpanded) {
        pinnedCollapsed.forEach((chat) => wrap.appendChild(createChatRowEl(chat)));
      }
      const toggleRow = document.createElement('div');
      toggleRow.className = 'pinned-collapse-row';
      const miniImgs = pinnedCollapsed.slice(0, 3).map((c) => {
        const src = c.type === 'group' ? ((c.members && c.members[0] && c.members[0].avatar) || I.specialAvatars.groupIcon) : (c.avatar || I.avatarLibrary[0].src);
        return `<img src="${esc(src)}" alt="" />`;
      }).join('');
      toggleRow.innerHTML = state.ui.pinnedSectionExpanded
        ? `${I.icons.chevronUp}<span>收起 ${pinnedCollapsed.length} 个置顶聊天</span>`
        : `<div class="mini-avatars">${miniImgs}</div><span>${pinnedCollapsed.length} 个置顶聊天</span>${I.icons.chevronDown}`;
      toggleRow.onclick = () => Store.update((s) => { s.ui.pinnedSectionExpanded = !s.ui.pinnedSectionExpanded; });
      wrap.appendChild(toggleRow);
    }

    // Subscription Account Folder ("订阅号消息") placed authentically near top of normal list
    const showSub = state.ui.showSubFolder && state.officialAccounts.length > 0;
    let subInserted = false;
    const buildSubFolderRow = () => {
      const oaUnread = Store.getOfficialUnread();
      const firstOa = state.officialAccounts[0];
      const firstArt = firstOa && firstOa.articles && firstOa.articles[0];
      const preview = firstOa && firstArt ? `${firstOa.name}: ${firstArt.title}` : '暂无公众号推送';
      const row = document.createElement('div');
      row.className = 'chat-row';
      row.innerHTML = `
        <div class="chat-avatar-wrap">
          <img class="chat-avatar" src="${I.specialAvatars.subscription}" alt="" />
          ${oaUnread > 0 ? '<span class="badge-dot"></span>' : ''}
        </div>
        <div class="chat-info">
          <div class="chat-top-line">
            <div class="chat-name">订阅号消息</div>
            <div class="chat-time">${esc(firstArt ? firstArt.time.replace(/^今天\s*/, '') : '')}</div>
          </div>
          <div class="chat-bottom-line">
            <div class="chat-preview">${oaUnread > 0 ? `[${oaUnread}条] ` : ''}${esc(preview)}</div>
          </div>
        </div>
      `;
      bindLongPress(row, (x, y) => openSubFolderMenu(x, y), () => openOfficialFolder());
      return row;
    };

    normalChats.forEach((chat, idx) => {
      if (showSub && !subInserted && idx === 1) {
        wrap.appendChild(buildSubFolderRow());
        subInserted = true;
      }
      wrap.appendChild(createChatRowEl(chat));
    });
    if (showSub && !subInserted) {
      wrap.appendChild(buildSubFolderRow());
    }

    // Folded Chats Folder ("折叠的聊天")
    if (foldedChats.length > 0) {
      const hasUnread = foldedChats.some((c) => c.unread > 0);
      const latest = foldedChats[0];
      const fRow = document.createElement('div');
      fRow.className = 'chat-row';
      fRow.innerHTML = `
        <div class="chat-avatar-wrap">
          <img class="chat-avatar" src="${I.specialAvatars.foldedChats}" alt="" />
          ${hasUnread ? '<span class="badge-dot"></span>' : ''}
        </div>
        <div class="chat-info">
          <div class="chat-top-line">
            <div class="chat-name">折叠的聊天</div>
            <div class="chat-time">${esc(latest.time || '')}</div>
          </div>
          <div class="chat-bottom-line">
            <div class="chat-preview">${esc(latest.name)}: ${esc(latest.preview || '')}</div>
            <div class="chat-mute-icon">${I.icons.muteBell}</div>
          </div>
        </div>
      `;
      bindLongPress(fRow, (x, y) => {
        showContextList(x, y, [
          { label: '管理折叠聊天', action: openFoldedPage },
          { label: '全部移出折叠', action: () => Store.update((s) => s.chats.forEach((c) => { c.folded = false; })) },
        ]);
      }, () => openFoldedPage());
      wrap.appendChild(fRow);
    }

    if (wrap.children.length === 0) {
      wrap.innerHTML = `<div class="quick-empty-bar">
        <div>暂无聊天记录</div>
        <div style="margin-top:6px;font-size:12.5px;color:#AAA;">点击右上角「+」可新建单聊/群聊，或一键批量生成</div>
        <button class="wx-btn-green" id="btn-empty-bulk">一键批量生成演示</button>
      </div>`;
      wrap.querySelector('#btn-empty-bulk').onclick = () => openBulkModal();
    }

    container.appendChild(wrap);
  }

  function createChatRowEl(chat) {
    const row = document.createElement('div');
    row.className = 'chat-row' + (chat.pinned ? ' pinned' : '');
    const atPrefix = chat.atMe ? `<span class="at-tag">[有人@我] </span>` : '';
    const unreadPrefix = chat.muted && chat.unread > 0 && !chat.atMe ? `[${chat.unread}条] ` : '';
    const oaBadge = chat.type === 'oa' ? `<span class="oa-tag">公众号</span>` : '';

    row.innerHTML = `
      <div class="chat-avatar-wrap">
        ${renderChatAvatarHtml(chat)}
        ${renderBadgeHtml(chat.unread, chat.muted)}
      </div>
      <div class="chat-info">
        <div class="chat-top-line">
          <div class="chat-name">${esc(chat.name)}${oaBadge}</div>
          <div class="chat-time">${esc(chat.time || '')}</div>
        </div>
        <div class="chat-bottom-line">
          <div class="chat-preview">${atPrefix}${esc(unreadPrefix + (chat.preview || ''))}</div>
          ${chat.muted ? `<div class="chat-mute-icon">${I.icons.muteBell}</div>` : ''}
        </div>
      </div>
    `;

    bindLongPress(row, (x, y) => openChatRowMenu(chat, x, y), () => {
      if (chat.type === 'service') openServiceNotifPage(chat.id);
      else openChatRoom(chat.id);
    });
    return row;
  }

  function openChatRowMenu(chat, x, y) {
    const items = [
      {
        label: chat.unread > 0 ? '标为已读' : '标为未读',
        action: () => Store.update((s) => {
          const c = s.chats.find((t) => t.id === chat.id);
          if (c) c.unread = c.unread > 0 ? 0 : 1;
        })
      },
      {
        label: chat.pinned ? '取消置顶' : '置顶该聊天',
        action: () => Store.update((s) => {
          const c = s.chats.find((t) => t.id === chat.id);
          if (c) { c.pinned = !c.pinned; if (!c.pinned) c.pinnedCollapsed = false; }
        })
      },
    ];
    if (chat.pinned) {
      items.push({
        label: chat.pinnedCollapsed ? '取消折叠置顶' : '折叠该置顶',
        action: () => Store.update((s) => {
          const c = s.chats.find((t) => t.id === chat.id);
          if (c) c.pinnedCollapsed = !c.pinnedCollapsed;
        })
      });
    }
    items.push(
      {
        label: chat.folded ? '取消折叠该聊天' : '折叠该聊天',
        action: () => Store.update((s) => {
          const c = s.chats.find((t) => t.id === chat.id);
          if (c) { c.folded = !c.folded; if (c.folded) { c.pinned = false; c.muted = true; } }
        })
      },
      {
        label: chat.muted ? '开启新消息提醒' : '消息免打扰',
        action: () => Store.update((s) => {
          const c = s.chats.find((t) => t.id === chat.id);
          if (c) c.muted = !c.muted;
        })
      },
      { label: '编辑会话资料', action: () => openChatEditorModal(chat) },
      {
        label: '删除该聊天',
        danger: true,
        action: () => Store.update((s) => {
          s.chats = s.chats.filter((t) => t.id !== chat.id);
        })
      }
    );
    showContextList(x, y, items);
  }

  function openSubFolderMenu(x, y) {
    showContextList(x, y, [
      { label: '新增公众号', action: () => openOaEditorModal(null) },
      { label: '一键填充公众号', action: () => applyPresetPack('oa', false) },
      {
        label: '隐藏订阅号消息',
        danger: true,
        action: () => Store.update((s) => { s.ui.showSubFolder = false; })
      }
    ]);
  }

  // Pinyin First-Letter Helper for Authentic WeChat Contacts A-Z Grouping
  const PINYIN_BOUNDARIES = [
    ['A', '阿'], ['B', '芭'], ['C', '擦'], ['D', '搭'], ['E', '蛾'],
    ['F', '发'], ['G', '噶'], ['H', '哈'], ['J', '击'], ['K', '喀'],
    ['L', '垃'], ['M', '妈'], ['N', '拿'], ['O', '哦'], ['P', '啪'],
    ['Q', '期'], ['R', '然'], ['S', '撒'], ['T', '塌'], ['W', '挖'],
    ['X', '昔'], ['Y', '压'], ['Z', '匝']
  ];
  let zhCollator = null;
  try { zhCollator = new Intl.Collator('zh-Hans-u-co-pinyin'); } catch (e) {}

  function getInitialLetter(name) {
    const ch = String(name || '').trim().charAt(0);
    if (!ch) return '#';
    if (/[A-Za-z]/.test(ch)) return ch.toUpperCase();
    if (zhCollator) {
      let matched = '#';
      for (let i = 0; i < PINYIN_BOUNDARIES.length; i++) {
        if (zhCollator.compare(ch, PINYIN_BOUNDARIES[i][1]) >= 0) {
          matched = PINYIN_BOUNDARIES[i][0];
        } else {
          break;
        }
      }
      return matched;
    }
    return '#';
  }

  function openGroupsListPage() {
    pushSubpage('groups_list', (el) => {
      const groups = Store.getState().chats.filter((c) => c.type === 'group');
      el.innerHTML = `
        <header class="wx-header has-border">
          <div class="wx-header-left">
            <button class="wx-back-btn" id="gl-back">${I.icons.back}</button>
            <div class="wx-header-title">群聊</div>
          </div>
          <div class="wx-header-actions">
            <button class="wx-icon-btn" id="gl-add">${I.icons.plusCircle}</button>
          </div>
        </header>
        <div class="subpage-body" style="background:#FFF;">
          <div id="gl-rows"></div>
          <div class="contacts-footer-count">${groups.length} 个群聊</div>
        </div>
      `;
      el.querySelector('#gl-back').onclick = popSubpage;
      el.querySelector('#gl-add').onclick = () => openChatEditorModal(null, 'group');
      const box = el.querySelector('#gl-rows');
      groups.forEach((c) => {
        const r = document.createElement('div');
        r.className = 'contacts-row';
        r.innerHTML = `<div class="contacts-avatar">${renderGroupAvatarHtml(c).replace(/48px/g, '40px')}</div><div class="contacts-name">${esc(c.name)}</div>`;
        r.onclick = () => openChatRoom(c.id);
        box.appendChild(r);
      });
    }, '#EDEDED');
  }

  // Contacts Tab (通讯录 — Authentic A-Z Sections + Right-Side Alphabet Index Bar)
  function renderContactsTab() {
    const state = Store.getState();
    const container = document.getElementById('tab-contacts');
    const privates = state.chats.filter((c) => c.type === 'private' && !c.isSystem);
    const groups = state.chats.filter((c) => c.type === 'group');

    const topItems = [
      { name: '新的朋友', icon: I.specialAvatars.newFriends, action: () => openChatEditorModal(null, 'private') },
      { name: '仅聊天的朋友', icon: I.specialAvatars.chatOnly, action: () => showToast('可在聊天列表长按编辑任意好友') },
      { name: '群聊', icon: I.specialAvatars.groupIcon, action: () => openGroupsListPage() },
      { name: '标签', icon: I.specialAvatars.tagIcon, action: () => showToast(`${privates.length} 位朋友 · ${groups.length} 个群聊`) },
      { name: '公众号', icon: I.specialAvatars.oaIcon, action: () => openOfficialFolder() },
    ];

    // Bucket friends A-Z
    const buckets = {};
    privates.forEach((c) => {
      const k = getInitialLetter(c.name);
      if (!buckets[k]) buckets[k] = [];
      buckets[k].push(c);
    });
    const letters = Object.keys(buckets).sort((a, b) => (a === '#' ? 1 : b === '#' ? -1 : a.localeCompare(b)));

    const indexChars = ['↑', '☆', 'A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z','#'];

    container.innerHTML = `<div style="background:#FFF;min-height:100%;padding-bottom:24px;position:relative;">
      <div id="ct-top"></div>
      <div id="ct-az"></div>
      <div class="contacts-footer-count">${privates.length}个朋友</div>
      <div class="alpha-index">${indexChars.map((ch) => `<span>${ch}</span>`).join('')}</div>
    </div>`;

    const topEl = container.querySelector('#ct-top');
    topItems.forEach((it) => {
      const r = document.createElement('div');
      r.className = 'contacts-row';
      r.innerHTML = `<img class="contacts-avatar" src="${it.icon}" alt="" /><div class="contacts-name">${esc(it.name)}</div>`;
      r.onclick = it.action;
      topEl.appendChild(r);
    });

    const azEl = container.querySelector('#ct-az');
    letters.forEach((letter) => {
      const sec = document.createElement('div');
      sec.className = 'contacts-section-title';
      sec.textContent = letter;
      azEl.appendChild(sec);
      buckets[letter].forEach((c) => {
        const r = document.createElement('div');
        r.className = 'contacts-row';
        r.innerHTML = `<img class="contacts-avatar" src="${esc(c.avatar)}" alt="" /><div class="contacts-name">${esc(c.name)}</div>`;
        r.onclick = () => openChatRoom(c.id);
        azEl.appendChild(r);
      });
    });
  }

  // Discover Tab (发现 — 100% Authentic WeChat 8.0 Icons & Groupings)
  function renderDiscoverTab() {
    const state = Store.getState();
    const container = document.getElementById('tab-discover');
    const previewAva = (state.chats.find((c) => c.type === 'private' && !c.isSystem) || {}).avatar || I.avatarLibrary[4].src;

    const groups = [
      [{ id: 'moments', title: '朋友圈', icon: I.icons.discMoments, rightAvatar: previewAva, action: () => { Store.update((s) => { s.ui.discoverRedDot = false; }); showToast('朋友圈（模拟演示入口）'); } }],
      [
        { title: '视频号', icon: I.icons.discChannels, action: () => showToast('视频号（模拟演示入口）') },
        { title: '直播', icon: I.icons.discLive, action: () => showToast('直播（模拟演示入口）') },
      ],
      [
        { title: '扫一扫', icon: I.icons.discScan, action: () => startOcrImportFlow(null) },
        { title: '摇一摇', icon: I.icons.discShake, action: () => showToast('摇一摇（模拟演示入口）') },
      ],
      [
        { title: '看一看', icon: I.icons.discTopStories, action: () => openOfficialFolder() },
        { title: '搜一搜', icon: I.icons.discSearch, action: () => openSearchModal() },
      ],
      [
        { title: '附近', icon: I.icons.discNearby, action: () => showToast('附近（模拟演示入口）') },
        { title: '游戏', icon: I.icons.discGames, action: () => showToast('游戏（模拟演示入口）') },
      ],
      [
        { title: '小程序', icon: I.icons.discMini, action: () => openBulkModal() },
      ]
    ];

    container.innerHTML = '';
    groups.forEach((grp) => {
      const box = document.createElement('div');
      box.className = 'wx-group';
      grp.forEach((it) => {
        const cell = document.createElement('div');
        cell.className = 'wx-cell';
        cell.innerHTML = `
          <div class="wx-cell-icon">${it.icon}</div>
          <div class="wx-cell-title">${esc(it.title)}</div>
          ${it.value ? `<div class="wx-cell-value">${esc(it.value)}</div>` : ''}
          ${it.rightAvatar ? `<div class="wx-cell-preview-avatar"><img src="${esc(it.rightAvatar)}" alt="" />${state.ui.discoverRedDot ? '<span class="mini-dot"></span>' : ''}</div>` : ''}
          <div class="wx-cell-arrow">${I.icons.arrowRight}</div>
        `;
        cell.onclick = it.action;
        box.appendChild(cell);
      });
      container.appendChild(box);
    });
  }

  function openPluginHubModal() {
    const body = openModal('模拟工坊（快捷工具）', `
      <div class="wx-group" style="border-radius:8px;overflow:hidden;">
        <div class="wx-cell no-icon" id="ph-profile"><div class="wx-cell-title">修改「我」的头像、昵称与微信号</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
        <div class="wx-cell no-icon" id="ph-bulk"><div class="wx-cell-title">傻瓜式一键批量生成会话 / 公众号</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
        <div class="wx-cell no-icon" id="ph-ocr"><div class="wx-cell-title">从聊天截图一键识别导入</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
        <div class="wx-cell no-icon" id="ph-verify"><div class="wx-cell-title">导出图隐形数字水印检测器</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
      </div>
    `);
    body.querySelector('#ph-profile').onclick = () => { closeModal(); openProfileEditor(); };
    body.querySelector('#ph-bulk').onclick = () => { closeModal(); openBulkModal(); };
    body.querySelector('#ph-ocr').onclick = () => { closeModal(); startOcrImportFlow(null); };
    body.querySelector('#ph-verify').onclick = () => { closeModal(); openVerifierPage(); };
  }

  // Me Tab (我) — Authentic WeChat 8.0 Profile Card & Menu Cells
  function renderMeTab() {
    const state = Store.getState();
    const p = state.profile;
    const container = document.getElementById('tab-me');
    container.innerHTML = '';

    const head = document.createElement('div');
    head.className = 'me-header-card';
    head.innerHTML = `
      <img class="me-avatar" src="${esc(p.avatar)}" alt="" id="me-avatar-img" />
      <div class="me-profile-info">
        <div class="me-name">${esc(p.name)}</div>
        <div class="me-wxid-row">
          <div class="me-wxid">微信号：${esc(p.wxid)}</div>
          <div class="me-qr-arrow">
            <span id="me-qr-btn" style="display:inline-flex;">${I.icons.qrMini}</span>
            ${I.icons.arrowRight}
          </div>
        </div>
        <div class="me-status-row">
          <button class="me-status-pill" id="me-status-btn">+ ${esc(p.status || '状态')}</button>
          <button class="me-status-circle" id="me-more-btn" aria-label="更多状态"><svg viewBox="0 0 16 16" width="13" height="13"><circle cx="3.5" cy="8" r="1.15" fill="currentColor"/><circle cx="8" cy="8" r="1.15" fill="currentColor"/><circle cx="12.5" cy="8" r="1.15" fill="currentColor"/></svg></button>
        </div>
      </div>
    `;
    head.querySelector('#me-qr-btn').onclick = (e) => { e.stopPropagation(); openQrPage(); };
    head.querySelector('#me-status-btn').onclick = (e) => { e.stopPropagation(); openProfileEditor(); };
    head.querySelector('#me-more-btn').onclick = (e) => { e.stopPropagation(); openProfileEditor(); };
    head.onclick = () => openProfileEditor();
    container.appendChild(head);

    const groups = [
      [{ title: '服务', icon: I.icons.meService, action: () => openWalletPage() }],
      [
        { title: '收藏', icon: I.icons.meFav, action: () => showToast('收藏（模拟演示）') },
        { title: '朋友圈', icon: I.icons.meMoments, action: () => showToast('朋友圈相册（模拟演示）') },
        { title: '卡包', icon: I.icons.meCard, action: () => showToast('卡包（模拟演示）') },
        { title: '表情', icon: I.icons.meEmoji, action: () => showToast('表情（模拟演示）') },
      ],
      [
        { title: '插件', icon: I.icons.mePluginLab, value: '模拟工坊', action: () => openPluginHubModal() },
      ],
      [
        { title: '设置', icon: I.icons.meSettings, action: () => openSettingsPage() },
      ]
    ];

    groups.forEach((grp) => {
      const box = document.createElement('div');
      box.className = 'wx-group';
      grp.forEach((it) => {
        const cell = document.createElement('div');
        cell.className = 'wx-cell';
        cell.innerHTML = `
          <div class="wx-cell-icon">${it.icon}</div>
          <div class="wx-cell-title">${esc(it.title)}</div>
          ${it.value ? `<div class="wx-cell-value">${esc(it.value)}</div>` : ''}
          <div class="wx-cell-arrow">${I.icons.arrowRight}</div>
        `;
        cell.onclick = it.action;
        box.appendChild(cell);
      });
      container.appendChild(box);
    });
  }

  // Top-right '+' Popover (Authentic WeChat 8.0 Dark Menu)
  function togglePlusDropdown() {
    const dd = document.getElementById('plus-dropdown');
    const bd = document.getElementById('plus-dropdown-backdrop');
    const isHidden = dd.classList.contains('hidden');
    if (!isHidden) { closePlusDropdown(); return; }
    const items = [
      { icon: I.icons.menuGroup, label: '发起群聊', action: () => openChatEditorModal(null, 'group') },
      { icon: I.icons.menuAddFriend, label: '添加朋友', action: () => openChatEditorModal(null, 'private') },
      { icon: I.icons.menuOa, label: '添加公众号', action: () => openOaEditorModal(null) },
      { icon: I.icons.menuScan, label: '截图导入', action: () => startOcrImportFlow(null) },
      { icon: I.icons.menuBatch, label: '批量生成', action: () => openBulkModal() },
      { icon: I.icons.menuPay, label: '水印检测', action: () => openVerifierPage() },
    ];
    dd.innerHTML = '';
    items.forEach((it) => {
      const b = document.createElement('button');
      b.className = 'wx-plus-item';
      b.innerHTML = `${it.icon}<span>${esc(it.label)}</span>`;
      b.onclick = () => { closePlusDropdown(); it.action(); };
      dd.appendChild(b);
    });
    dd.classList.remove('hidden');
    bd.classList.remove('hidden');
  }

  function closePlusDropdown() {
    document.getElementById('plus-dropdown').classList.add('hidden');
    document.getElementById('plus-dropdown-backdrop').classList.add('hidden');
  }

  // Context Menu (List mode for rows, 4-col Monochrome SVG Bubble with Arrow for messages)
  function showContextList(x, y, items) {
    const menu = document.getElementById('ctx-menu');
    const bd = document.getElementById('ctx-backdrop');
    menu.className = 'wx-ctx-menu list-mode';
    menu.innerHTML = '';
    items.forEach((it) => {
      const b = document.createElement('button');
      b.className = 'wx-ctx-list-btn' + (it.danger ? ' danger' : '');
      b.textContent = it.label;
      b.onclick = () => { closeContextMenu(); it.action(); };
      menu.appendChild(b);
    });
    menu.classList.remove('hidden');
    bd.classList.remove('hidden');
    positionPopover(menu, x, y, false);
  }

  function showContextGrid(x, y, items) {
    const menu = document.getElementById('ctx-menu');
    const bd = document.getElementById('ctx-backdrop');
    menu.className = 'wx-ctx-menu has-arrow';
    menu.innerHTML = '';
    items.forEach((it) => {
      const b = document.createElement('button');
      b.className = 'wx-ctx-grid-btn';
      b.innerHTML = `<span class="ctx-svg">${it.icon}</span><span>${esc(it.label)}</span>`;
      b.onclick = () => { closeContextMenu(); it.action(); };
      menu.appendChild(b);
    });
    menu.classList.remove('hidden');
    bd.classList.remove('hidden');
    positionPopover(menu, x, y, true);
  }

  function positionPopover(el, x, y, withArrow = false) {
    const r = el.getBoundingClientRect();
    let left = Math.max(12, Math.min(window.innerWidth - r.width - 12, x - r.width / 2));
    let top = y - r.height - 14;
    let arrowOnTop = false;
    if (top < 54) {
      top = Math.min(window.innerHeight - r.height - 16, y + 16);
      arrowOnTop = true;
    }
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    if (withArrow) {
      const arrowX = Math.max(18, Math.min(r.width - 18, x - left));
      el.style.setProperty('--arrow-x', `${arrowX}px`);
      el.classList.toggle('arrow-top', arrowOnTop);
    }
  }

  function closeContextMenu() {
    document.getElementById('ctx-menu').classList.add('hidden');
    document.getElementById('ctx-backdrop').classList.add('hidden');
  }

  // Modal helpers
  function openModal(title, bodyHtml, footerButtons = [], options = {}) {
    const root = document.getElementById('modal-root');
    root.className = 'modal-root' + (options.center ? ' center' : '');
    const cardCls = options.center ? 'dialog-card' : 'sheet-card';
    root.innerHTML = `
      <div class="${cardCls}" role="dialog">
        <div class="sheet-head">
          <div class="sheet-title">${esc(title)}</div>
          <button class="sheet-close-btn" id="modal-close-btn">${esc(options.closeText || '关闭')}</button>
        </div>
        <div class="sheet-body" id="modal-body">${bodyHtml}</div>
        ${footerButtons.length ? `<div class="sheet-footer" id="modal-footer"></div>` : ''}
      </div>
    `;
    root.querySelector('#modal-close-btn').onclick = closeModal;
    root.onclick = (e) => { if (e.target === root) closeModal(); };
    if (footerButtons.length) {
      const f = root.querySelector('#modal-footer');
      footerButtons.forEach((btn) => {
        const b = document.createElement('button');
        b.className = (btn.cls || 'wx-btn-green') + ' flex-1';
        b.textContent = btn.label;
        b.onclick = btn.onClick;
        f.appendChild(b);
      });
    }
    return root.querySelector('#modal-body');
  }

  function closeModal() {
    document.getElementById('modal-root').classList.add('hidden');
    document.getElementById('modal-root').innerHTML = '';
  }

  // Sub-page Stack Manager
  function pushSubpage(id, renderFn, statusBarColor = '#EDEDED') {
    const existing = subpages.findIndex((p) => p.id === id);
    if (existing >= 0) {
      subpages.splice(existing, 1);
      const old = document.getElementById(`sp-${id}`);
      if (old) old.remove();
    }
    const el = document.createElement('div');
    el.className = 'subpage';
    el.id = `sp-${id}`;
    el.dataset.sb = statusBarColor;
    document.getElementById('subpage-stack').appendChild(el);
    subpages.push({ id, el, renderFn, statusBarColor });
    renderFn(el);
    syncStatusBar(statusBarColor, true);
    applyWatermarks();
    return el;
  }

  function popSubpage() {
    if (subpages.length === 0) return false;
    const top = subpages.pop();
    if (top.id.startsWith('chat_')) { activeChatRoomId = null; activeDrawer = null; }
    top.el.remove();
    if (subpages.length > 0) {
      syncStatusBar(subpages[subpages.length - 1].statusBarColor, true);
    } else {
      syncStatusBar(activeTab === 'me' ? '#FFFFFF' : '#EDEDED', true);
    }
    return true;
  }

  function refreshTopSubpage() {
    if (subpages.length === 0) return;
    const top = subpages[subpages.length - 1];
    top.renderFn(top.el);
    applyWatermarks();
  }

  let senderStripVisible = false;

  // ---------------- CHAT ROOM ----------------
  function openChatRoom(chatId) {
    activeChatRoomId = chatId;
    activeDrawer = null;
    senderStripVisible = false;
    const chat = Store.getChat(chatId);
    if (!chat) return;
    activeSenderMode = 'me';
    pushSubpage(`chat_${chatId}`, (el) => renderChatRoom(el, chatId), '#EDEDED');
  }

  function resolveMsgAvatar(chat, msg, state) {
    if (msg.sender === 'me') return state.profile.avatar;
    if (chat.type === 'group' && Array.isArray(chat.members)) {
      const m = chat.members.find((x) => x.id === msg.senderId || (msg.senderName && x.name === msg.senderName));
      if (m && m.avatar) return m.avatar;
      if (chat.members[0]) return chat.members[0].avatar;
    }
    return chat.avatar || I.avatarLibrary[0].src;
  }

  function renderChatRoom(el, chatId) {
    const state = Store.getState();
    const chat = Store.getChat(chatId);
    if (!chat) { popSubpage(); return; }

    const scrollPrev = el.querySelector('.chat-room-body');
    const prevScroll = scrollPrev ? scrollPrev.scrollTop : -1;
    const titleStr = chat.type === 'group' ? `${chat.name}(${chat.memberCount || (chat.members || []).length || 3})` : chat.name;
    const showStrip = senderStripVisible || !!activeDrawer;

    el.innerHTML = `
      <header class="wx-header has-border">
        <div class="wx-header-left">
          <button class="wx-back-btn" id="cr-back">${I.icons.back}</button>
          <div class="wx-header-title">${esc(titleStr)}</div>
          ${chat.muted ? `<span class="chat-mute-icon" style="margin-left:5px;">${I.icons.muteBell}</span>` : ''}
        </div>
        <div class="wx-header-actions">
          <button class="wx-icon-btn" id="cr-more">${I.icons.more}</button>
        </div>
      </header>
      <div class="subpage-body chat-room-body" id="cr-body">
        <div class="watermark-layer watermark-room" id="cr-wm"></div>
        <div id="cr-msgs"></div>
      </div>
      <div class="chat-composer-wrap">
        <div class="chat-sender-strip ${showStrip ? '' : 'hidden'}" id="cr-sender-strip">
          <span style="flex-shrink:0;">发言人:</span>
          <div class="sender-chip-group" id="cr-sender-chips"></div>
          <button class="mini-pill-btn" id="cr-hide-strip" style="padding:2px 8px;flex-shrink:0;color:#666;">收起</button>
        </div>
        <div class="chat-input-bar">
          <button class="chat-bar-btn" id="cr-voice-btn">${activeDrawer === 'voice' ? I.icons.keyboardBtn : I.icons.voiceBtn}</button>
          <textarea rows="1" class="chat-text-input" id="cr-input" placeholder=""></textarea>
          <button class="chat-bar-btn" id="cr-emoji-btn">${I.icons.emojiBtn}</button>
          <button class="chat-bar-btn" id="cr-plus-btn">${I.icons.plusBarBtn}</button>
          <button class="chat-send-btn hidden" id="cr-send-btn">发送</button>
        </div>
        <div class="chat-extra-panel ${activeDrawer ? '' : 'hidden'}" id="cr-drawer"></div>
      </div>
    `;

    el.querySelector('#cr-back').onclick = popSubpage;
    el.querySelector('#cr-more').onclick = () => openChatRoomSettings(chat);
    el.querySelector('#cr-hide-strip').onclick = () => {
      senderStripVisible = false;
      el.querySelector('#cr-sender-strip').classList.add('hidden');
    };

    // Sender Switcher Chips
    const chipBox = el.querySelector('#cr-sender-chips');
    const addChip = (id, label, ava) => {
      const btn = document.createElement('button');
      btn.className = 'sender-chip' + (activeSenderMode === id ? ' active' : '');
      btn.innerHTML = `<img src="${esc(ava)}" alt="" /><span>${esc(label)}</span>`;
      btn.onclick = () => { activeSenderMode = id; senderStripVisible = true; refreshTopSubpage(); };
      chipBox.appendChild(btn);
    };
    addChip('me', '我', state.profile.avatar);
    if (chat.type === 'group') {
      (chat.members || []).forEach((m) => addChip(m.id, m.name, m.avatar || I.avatarLibrary[0].src));
    } else {
      addChip('other', chat.name, chat.avatar || I.avatarLibrary[0].src);
    }

    // Messages
    const msgsEl = el.querySelector('#cr-msgs');
    (chat.messages || []).forEach((msg, idx) => {
      msgsEl.appendChild(createMessageEl(chat, msg, idx, state));
    });

    // Tapping empty chat body collapses open drawers for clean WeChat feel
    const bodyEl = el.querySelector('#cr-body');
    bodyEl.addEventListener('click', (e) => {
      if (e.target === bodyEl || e.target.id === 'cr-msgs') {
        if (activeDrawer) {
          activeDrawer = null;
          el.querySelector('#cr-drawer').classList.add('hidden');
        }
      }
    });

    // Apply mandatory watermark covering full scrollable content height
    const wmEl = el.querySelector('#cr-wm');
    WM.applyToElement(wmEl, state.watermark, false);
    setTimeout(() => {
      if (bodyEl && wmEl) wmEl.style.height = `${Math.max(bodyEl.scrollHeight, bodyEl.clientHeight)}px`;
    }, 30);

    if (prevScroll < 0) bodyEl.scrollTop = bodyEl.scrollHeight;
    else bodyEl.scrollTop = prevScroll;

    // Input interactions (focusing input reveals sender switcher strip seamlessly)
    const input = el.querySelector('#cr-input');
    const sendBtn = el.querySelector('#cr-send-btn');
    const plusBtn = el.querySelector('#cr-plus-btn');
    input.addEventListener('focus', () => {
      senderStripVisible = true;
      el.querySelector('#cr-sender-strip').classList.remove('hidden');
    });
    const syncSend = () => {
      const hasText = input.value.trim().length > 0;
      sendBtn.classList.toggle('hidden', !hasText);
      plusBtn.classList.toggle('hidden', hasText);
      input.style.height = 'auto';
      input.style.height = Math.min(96, input.scrollHeight) + 'px';
    };
    input.addEventListener('input', syncSend);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendCurrentText();
      }
    });
    const sendCurrentText = () => {
      const txt = input.value.trim();
      if (!txt) return;
      appendMessageToChat(chat.id, buildMsgWithActiveSender(chat, { type: 'text', text: txt }));
      input.value = '';
      syncSend();
    };
    sendBtn.onclick = sendCurrentText;

    el.querySelector('#cr-emoji-btn').onclick = () => {
      activeDrawer = activeDrawer === 'emoji' ? null : 'emoji';
      if (activeDrawer) { senderStripVisible = true; el.querySelector('#cr-sender-strip').classList.remove('hidden'); }
      renderChatDrawer(el, chat);
    };
    el.querySelector('#cr-plus-btn').onclick = () => {
      activeDrawer = activeDrawer === 'plus' ? null : 'plus';
      if (activeDrawer) { senderStripVisible = true; el.querySelector('#cr-sender-strip').classList.remove('hidden'); }
      renderChatDrawer(el, chat);
    };
    el.querySelector('#cr-voice-btn').onclick = () => {
      openMessageEditorModal(chat, { type: 'voice', sender: activeSenderMode === 'me' ? 'me' : 'other', duration: 6, unread: activeSenderMode !== 'me', transcript: '' }, -1);
    };
    if (activeDrawer) renderChatDrawer(el, chat);
  }

  function buildMsgWithActiveSender(chat, partial) {
    const msg = Object.assign({ id: Presets.uid() }, partial);
    if (activeSenderMode === 'me') {
      msg.sender = 'me';
    } else if (chat.type === 'group') {
      msg.sender = 'other';
      const mem = (chat.members || []).find((m) => m.id === activeSenderMode) || (chat.members || [])[0];
      if (mem) { msg.senderId = mem.id; msg.senderName = mem.name; }
    } else {
      msg.sender = 'other';
      msg.senderName = chat.name;
    }
    return msg;
  }

  function appendMessageToChat(chatId, msg, insertIdx = -1) {
    Store.update((s) => {
      const c = s.chats.find((x) => x.id === chatId);
      if (!c) return;
      if (!Array.isArray(c.messages)) c.messages = [];
      if (insertIdx >= 0 && insertIdx <= c.messages.length) c.messages.splice(insertIdx, 0, msg);
      else c.messages.push(msg);
      Store.refreshChatPreview(c);
    });
    const sp = document.getElementById(`sp-chat_${chatId}`);
    if (sp) {
      renderChatRoom(sp, chatId);
      const b = sp.querySelector('#cr-body');
      if (b && insertIdx < 0) b.scrollTop = b.scrollHeight;
    }
  }

  function createMessageEl(chat, msg, idx, state) {
    if (msg.type === 'time' || msg.type === 'system') {
      const tip = document.createElement('div');
      tip.className = msg.type === 'time' ? 'msg-time-tip' : 'msg-system-tip';
      tip.innerHTML = esc(msg.text || '') + (msg.reedit ? `<span class="reedit-link">重新编辑</span>` : '');
      bindLongPress(tip, (x, y) => openMessageMenu(chat, msg, idx, x, y), () => openMessageEditorModal(chat, msg, idx));
      return tip;
    }

    const row = document.createElement('div');
    const isMe = msg.sender === 'me';
    row.className = `msg-row ${isMe ? 'me' : 'other'}`;
    const avaUrl = resolveMsgAvatar(chat, msg, state);
    const showSenderName = chat.type === 'group' && chat.showMemberNames && !isMe;

    let innerHtml = '';
    if (msg.type === 'text') {
      innerHtml = `<div class="msg-bubble">${esc(msg.text || '')}</div>`;
    } else if (msg.type === 'image') {
      innerHtml = `<div class="msg-image-bubble"><img src="${esc(msg.image)}" alt="图片" /></div>`;
    } else if (msg.type === 'voice') {
      const dur = Math.min(60, Math.max(1, Number(msg.duration) || 3));
      const w = Math.min(200, 68 + dur * 2.5);
      const wave = isMe ? `<span style="transform:scaleX(-1);display:inline-flex;">${I.icons.voiceWave}</span>` : `<span style="display:inline-flex;">${I.icons.voiceWave}</span>`;
      innerHtml = `<div class="msg-voice-wrap">
        <div class="msg-bubble msg-voice-bubble" style="width:${w}px;">${wave}<span>${dur}"</span></div>
        ${!isMe && msg.unread ? '<span class="msg-voice-unread"></span>' : ''}
      </div>
      ${msg.transcript ? `<div class="msg-voice-text">${esc(msg.transcript)}</div>` : ''}`;
    } else if (msg.type === 'redpacket') {
      innerHtml = `<div class="msg-pay-outer ${msg.claimed ? 'claimed' : ''}">
        <div class="msg-pay-card ${msg.claimed ? 'claimed' : ''}">
          <div class="msg-pay-main">
            <div class="msg-pay-icon">${I.icons.redPacketIcon}</div>
            <div>
              <div class="msg-pay-title">${esc(msg.greeting || '恭喜发财，大吉大利')}</div>
              ${msg.status ? `<div class="msg-pay-sub">${esc(msg.status)}</div>` : ''}
            </div>
          </div>
          <div class="msg-pay-footer"><span>微信红包</span></div>
        </div>
      </div>`;
    } else if (msg.type === 'transfer') {
      innerHtml = `<div class="msg-pay-outer ${msg.claimed ? 'claimed' : ''}">
        <div class="msg-pay-card ${msg.claimed ? 'claimed' : ''}">
          <div class="msg-pay-main">
            <div class="msg-pay-icon">${msg.claimed ? I.icons.transferDoneIcon : I.icons.transferIcon}</div>
            <div>
              <div class="msg-pay-title">¥${esc(msg.amount || '0.00')}</div>
              <div class="msg-pay-sub">${esc(msg.note || msg.status || '转账给你')}</div>
            </div>
          </div>
          <div class="msg-pay-footer"><span>微信转账</span></div>
        </div>
      </div>`;
    } else if (msg.type === 'link') {
      innerHtml = `<div class="msg-link-card">
        <div class="msg-link-title">${esc(msg.title || '文章链接')}</div>
        <div class="msg-link-mid">
          <div class="msg-link-desc">${esc(msg.desc || '')}</div>
          <img class="msg-link-thumb" src="${esc(msg.thumb || I.makePlaceholderPhoto('文', '#4D7AB8', '#283593'))}" alt="" />
        </div>
        <div class="msg-link-foot">${esc(msg.source || '公众号文章')}</div>
      </div>`;
    }

    const quoteHtml = msg.quote ? `<div class="msg-quote-box">${esc(msg.quote)}</div>` : '';

    row.innerHTML = `
      <img class="msg-avatar" src="${esc(avaUrl)}" alt="" />
      <div class="msg-content-col">
        ${showSenderName ? `<div class="msg-sender-name">${esc(msg.senderName || '群成员')}</div>` : ''}
        <div class="msg-hit-target">${innerHtml}</div>
        ${quoteHtml}
      </div>
    `;

    // Tapping an avatar switches active speaker immediately
    row.querySelector('.msg-avatar').onclick = () => {
      if (isMe) {
        activeSenderMode = 'me';
        showToast('已切换发言人：我');
      } else if (chat.type === 'group' && msg.senderId) {
        activeSenderMode = msg.senderId;
        showToast(`已切换发言人：${msg.senderName || '群成员'}`);
      } else {
        activeSenderMode = 'other';
        showToast(`已切换发言人：${chat.name}`);
      }
      senderStripVisible = true;
      refreshTopSubpage();
    };

    const hit = row.querySelector('.msg-hit-target');
    bindLongPress(hit, (x, y) => openMessageMenu(chat, msg, idx, x, y), () => {
      if (msg.type === 'image' && msg.image) {
        openImageViewer(msg.image);
      } else if (msg.type === 'voice' && msg.unread) {
        Store.update((s) => {
          const c = s.chats.find((t) => t.id === chat.id);
          if (c && c.messages[idx]) c.messages[idx].unread = false;
        });
        refreshTopSubpage();
      } else if (msg.type === 'redpacket' || msg.type === 'transfer') {
        Store.update((s) => {
          const c = s.chats.find((t) => t.id === chat.id);
          if (c && c.messages[idx]) {
            c.messages[idx].claimed = !c.messages[idx].claimed;
            c.messages[idx].status = c.messages[idx].claimed ? (msg.type === 'transfer' ? '已被接收' : '已领取') : (msg.type === 'transfer' ? '待收款' : '');
          }
        });
        refreshTopSubpage();
      }
    });
    return row;
  }

  // Long-press Message Dark Bubble Menu (Authentic Monochrome White SVGs + Pointer Arrow)
  function openMessageMenu(chat, msg, idx, x, y) {
    const items = [
      { icon: I.icons.ctxCopy, label: '复制', action: () => { navigator.clipboard?.writeText(msg.text || msg.greeting || msg.title || ''); showToast('已复制'); } },
      { icon: I.icons.ctxEdit, label: '修改', action: () => openMessageEditorModal(chat, msg, idx) },
    ];
    if (msg.type !== 'time' && msg.type !== 'system') {
      items.push({
        icon: I.icons.ctxSwap, label: '换边', action: () => Store.update((s) => {
          const c = s.chats.find((t) => t.id === chat.id);
          if (!c || !c.messages[idx]) return;
          const m = c.messages[idx];
          if (c.type === 'group' && c.members && c.members.length > 0 && m.sender === 'other') {
            const curI = c.members.findIndex((x) => x.id === m.senderId);
            if (curI + 1 < c.members.length) {
              m.senderId = c.members[curI + 1].id;
              m.senderName = c.members[curI + 1].name;
            } else {
              m.sender = 'me'; m.senderId = null; m.senderName = s.profile.name;
            }
          } else {
            m.sender = m.sender === 'me' ? 'other' : 'me';
            if (m.sender === 'other' && c.type === 'group' && c.members && c.members[0]) {
              m.senderId = c.members[0].id;
              m.senderName = c.members[0].name;
            }
          }
          Store.refreshChatPreview(c);
          refreshTopSubpage();
        })
      });
    }
    items.push(
      { icon: I.icons.ctxQuote, label: '插入', action: () => openMessageEditorModal(chat, buildMsgWithActiveSender(chat, { type: 'text', text: '' }), idx + 1, true) },
      { icon: I.icons.ctxUp, label: '上移', action: () => moveMessage(chat.id, idx, -1) },
      { icon: I.icons.ctxDown, label: '下移', action: () => moveMessage(chat.id, idx, 1) },
      { icon: I.icons.ctxRecall, label: '撤回', action: () => Store.update((s) => {
        const c = s.chats.find((t) => t.id === chat.id);
        if (c && c.messages[idx]) {
          c.messages[idx] = { id: msg.id, type: 'system', text: msg.sender === 'me' ? '你撤回了一条消息' : `"${msg.senderName || c.name}" 撤回了一条消息`, reedit: msg.sender === 'me' };
          Store.refreshChatPreview(c);
        }
        refreshTopSubpage();
      }) },
      { icon: I.icons.ctxDelete, label: '删除', action: () => Store.update((s) => {
        const c = s.chats.find((t) => t.id === chat.id);
        if (c) { c.messages.splice(idx, 1); Store.refreshChatPreview(c); }
        refreshTopSubpage();
      }) }
    );
    showContextGrid(x, y, items);
  }

  function moveMessage(chatId, idx, dir) {
    Store.update((s) => {
      const c = s.chats.find((t) => t.id === chatId);
      if (!c) return;
      const target = idx + dir;
      if (target < 0 || target >= c.messages.length) return;
      const tmp = c.messages[idx];
      c.messages[idx] = c.messages[target];
      c.messages[target] = tmp;
      Store.refreshChatPreview(c);
    });
    refreshTopSubpage();
  }

  function renderChatDrawer(el, chat) {
    const drawer = el.querySelector('#cr-drawer');
    if (!activeDrawer) { drawer.classList.add('hidden'); return; }
    drawer.classList.remove('hidden');
    if (activeDrawer === 'emoji') {
      drawer.innerHTML = `<div class="emoji-grid">${EMOJIS.map((em) => `<button class="emoji-cell">${em}</button>`).join('')}</div>`;
      drawer.querySelectorAll('.emoji-cell').forEach((btn) => {
        btn.onclick = () => {
          const inp = el.querySelector('#cr-input');
          inp.value += btn.textContent;
          inp.dispatchEvent(new Event('input'));
        };
      });
    } else if (activeDrawer === 'plus') {
      const tools = [
        { icon: I.icons.toolAlbum, label: '相册', action: () => pickImage((url) => appendMessageToChat(chat.id, buildMsgWithActiveSender(chat, { type: 'image', image: url }))) },
        { icon: I.icons.toolCamera, label: '保存截图', action: () => runExportChat(chat, false) },
        { icon: I.icons.toolVoice, label: '语音', action: () => openMessageEditorModal(chat, buildMsgWithActiveSender(chat, { type: 'voice', duration: 6, unread: activeSenderMode !== 'me', transcript: '' }), -1, true) },
        { icon: I.icons.toolSpeaker, label: '切换发言', action: () => { senderStripVisible = true; refreshTopSubpage(); } },
        { icon: I.icons.toolRedPacket, label: '红包', action: () => openMessageEditorModal(chat, buildMsgWithActiveSender(chat, { type: 'redpacket', greeting: '恭喜发财，大吉大利', status: '', claimed: false }), -1, true) },
        { icon: I.icons.toolTransfer, label: '转账', action: () => openMessageEditorModal(chat, buildMsgWithActiveSender(chat, { type: 'transfer', amount: '200.00', note: '请喝奶茶', status: '待收款', claimed: false }), -1, true) },
        { icon: I.icons.toolOcr, label: '截图导入', action: () => startOcrImportFlow(chat.id) },
        { icon: I.icons.toolTime, label: '时间戳', action: () => openMessageEditorModal(chat, { type: 'time', text: '14:30' }, -1, true) },
        { icon: I.icons.toolSystem, label: '系统提示', action: () => openMessageEditorModal(chat, { type: 'system', text: '你撤回了一条消息', reedit: true }, -1, true) },
        { icon: I.icons.toolLink, label: '链接卡片', action: () => openMessageEditorModal(chat, buildMsgWithActiveSender(chat, { type: 'link', title: '周末城市漫游指南', desc: '精选 5 条人少景美的徒步路线', source: '城市漫游指南' }), -1, true) },
        { icon: I.icons.toolBatch, label: '脚本导入', action: () => openBulkModal('script', chat.id) },
        { icon: I.icons.toolShare, label: '分享截图', action: () => runExportChat(chat, true) },
      ];
      drawer.innerHTML = `<div class="chat-tools-grid">${tools.map((t, i) => `
        <button class="chat-tool-item" data-i="${i}">
          <div class="chat-tool-box">${t.icon}</div><span>${esc(t.label)}</span>
        </button>`).join('')}</div>`;
      drawer.querySelectorAll('.chat-tool-item').forEach((btn) => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.i);
          activeDrawer = null;
          drawer.classList.add('hidden');
          tools[idx].action();
        };
      });
    }
  }

  async function runExportChat(chat, share) {
    setLoading(true, share ? '正在合成带水印截图并调起分享...' : '正在渲染高清截图并写入双重强制水印...');
    try {
      const res = await window.WxExport.exportChatScreenshot(chat, Store.getState(), share);
      setLoading(false);
      if (res.ok) {
        showToast(res.native
          ? `已保存带可见+隐形水印截图至相册`
          : `已下载带双重水印截图：${res.filename}`, 3200);
      } else {
        showToast('导出失败，请重试');
      }
    } catch (e) {
      setLoading(false);
      showToast('导出异常：' + e.message);
    }
  }

  // ---------------- OFFICIAL ACCOUNTS (订阅号消息) ----------------
  function openOfficialFolder() {
    pushSubpage('official_folder', (el) => renderOfficialFolder(el), '#EDEDED');
  }

  function renderOfficialFolder(el) {
    const state = Store.getState();
    el.innerHTML = `
      <header class="wx-header has-border">
        <div class="wx-header-left">
          <button class="wx-back-btn" id="oa-back">${I.icons.back}</button>
          <div class="wx-header-title">订阅号消息</div>
        </div>
        <div class="wx-header-actions">
          <button class="wx-icon-btn" id="oa-search">${I.icons.search}</button>
          <button class="wx-icon-btn" id="oa-add">${I.icons.more}</button>
        </div>
      </header>
      <div class="subpage-body" style="position:relative;">
        <div class="watermark-layer watermark-room" id="oa-wm"></div>
        <div class="oa-often-bar">
          <div class="oa-often-title">常读的订阅号</div>
          <div class="oa-often-list" id="oa-often"></div>
        </div>
        <div id="oa-feed"></div>
      </div>
    `;
    el.querySelector('#oa-back').onclick = popSubpage;
    el.querySelector('#oa-search').onclick = openSearchModal;
    el.querySelector('#oa-add').onclick = (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      showContextList(r.left, r.bottom, [
        { label: '新增公众号', action: () => openOaEditorModal(null) },
        { label: '一键填充公众号内容包', action: () => applyPresetPack('oa', false) },
      ]);
    };

    const oftenBox = el.querySelector('#oa-often');
    state.officialAccounts.forEach((oa) => {
      const item = document.createElement('div');
      item.className = 'oa-often-item';
      item.innerHTML = `
        <div class="oa-often-ava-wrap">
          <img src="${esc(oa.avatar)}" alt="" />
          ${oa.unread > 0 ? '<span class="mini-dot"></span>' : ''}
        </div>
        <div class="oa-often-name">${esc(oa.name)}</div>
      `;
      item.onclick = () => openOaDetail(oa.id);
      oftenBox.appendChild(item);
    });

    const feed = el.querySelector('#oa-feed');
    state.officialAccounts.forEach((oa) => {
      const arts = oa.articles || [];
      if (arts.length === 0) return;
      const hero = arts[0];
      const subs = arts.slice(1);
      const card = document.createElement('div');
      card.className = 'oa-card';
      card.innerHTML = `
        <div class="oa-card-head">
          <div class="oa-card-author">
            <img src="${esc(oa.avatar)}" alt="" />
            <div class="oa-card-name">${esc(oa.name)}</div>
          </div>
          <div class="oa-card-time">${esc(hero.time || '今天')}</div>
        </div>
        <div class="oa-hero">
          <img src="${esc(hero.cover || I.makeCover(oa.name, '#1E3C72', '#2A5298', '#56CCF2'))}" alt="" />
          <div class="oa-hero-title">${esc(hero.title)}</div>
        </div>
        ${subs.map((s) => `
          <div class="oa-sub-article">
            <div class="oa-sub-title">${esc(s.title)}</div>
            <img class="oa-sub-thumb" src="${esc(s.cover || I.makePlaceholderPhoto('文', '#4D7AB8', '#283593'))}" alt="" />
          </div>
        `).join('')}
        <div class="oa-card-foot">
          <span>阅读 ${esc(hero.readCount || '1万+')} · 虚构演示内容</span>
          <span>赞 ${esc(hero.likes || '268')}</span>
        </div>
      `;
      bindLongPress(card, (x, y) => {
        showContextList(x, y, [
          { label: '发布新文章', action: () => openArticleEditorModal(oa, null) },
          { label: '编辑公众号', action: () => openOaEditorModal(oa) },
          { label: '删除该公众号', danger: true, action: () => Store.update((s) => { s.officialAccounts = s.officialAccounts.filter((o) => o.id !== oa.id); refreshTopSubpage(); }) },
        ]);
      }, () => openOaDetail(oa.id));
      feed.appendChild(card);
    });
    WM.applyToElement(el.querySelector('#oa-wm'), state.watermark, false);
  }

  function openOaDetail(oaId) {
    pushSubpage(`oa_${oaId}`, (el) => {
      const state = Store.getState();
      const oa = Store.getOa(oaId);
      if (!oa) { popSubpage(); return; }
      el.innerHTML = `
        <header class="wx-header has-border">
          <div class="wx-header-left">
            <button class="wx-back-btn" id="oad-back">${I.icons.back}</button>
            <div class="wx-header-title">${esc(oa.name)}</div>
            <span class="oa-tag" style="margin-left:6px;">公众号</span>
          </div>
          <div class="wx-header-actions">
            <button class="wx-icon-btn" id="oad-add" title="添加推送文章">${I.icons.plusCircle}</button>
            <button class="wx-icon-btn" id="oad-edit">${I.icons.more}</button>
          </div>
        </header>
        <div class="subpage-body" style="position:relative;">
          <div class="watermark-layer watermark-room" id="oad-wm"></div>
          <div style="background:#FFF;padding:16px;display:flex;align-items:center;gap:12px;margin-bottom:8px;">
            <img src="${esc(oa.avatar)}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;" alt="" />
            <div style="flex:1;">
              <div style="font-size:17px;font-weight:500;">${esc(oa.name)}</div>
              <div style="font-size:12.5px;color:#888;margin-top:3px;">${esc(oa.desc || '模拟公众号')}</div>
            </div>
          </div>
          <div id="oad-arts"></div>
        </div>
      `;
      el.querySelector('#oad-back').onclick = popSubpage;
      el.querySelector('#oad-add').onclick = () => openArticleEditorModal(oa, null);
      el.querySelector('#oad-edit').onclick = () => openOaEditorModal(oa);
      const box = el.querySelector('#oad-arts');
      (oa.articles || []).forEach((art, idx) => {
        const c = document.createElement('div');
        c.className = 'oa-feed-card';
        c.innerHTML = `
          <img src="${esc(art.cover)}" style="width:100%;height:160px;object-fit:cover;display:block;" alt="" />
          <div class="oa-feed-body">
            <div class="oa-feed-title">${esc(art.title)}</div>
            <div class="oa-feed-summary">${esc(art.summary || '')}</div>
            <div style="font-size:11.5px;color:#9A9A9A;margin-top:8px;">${esc(art.time || '')} · 阅读 ${esc(art.readCount || '1万+')} · 长按编辑</div>
          </div>
        `;
        bindLongPress(c, (x, y) => showContextList(x, y, [
          { label: '编辑文章', action: () => openArticleEditorModal(oa, art, idx) },
          { label: '删除文章', danger: true, action: () => Store.update((s) => { const o = s.officialAccounts.find((k) => k.id === oa.id); if (o) o.articles.splice(idx, 1); refreshTopSubpage(); }) },
        ]), () => openArticleEditorModal(oa, art, idx));
        box.appendChild(c);
      });
      WM.applyToElement(el.querySelector('#oad-wm'), state.watermark, false);
    }, '#EDEDED');
  }

  // ---------------- FOLDED CHATS PAGE (折叠的聊天) ----------------
  function openFoldedPage() {
    pushSubpage('folded', (el) => {
      const folded = Store.getState().chats.filter((c) => c.folded);
      el.innerHTML = `
        <header class="wx-header has-border">
          <div class="wx-header-left">
            <button class="wx-back-btn" id="fp-back">${I.icons.back}</button>
            <div class="wx-header-title">折叠的聊天</div>
          </div>
        </header>
        <div class="subpage-body" style="background:#FFF;">
          <div id="fp-list"></div>
          ${folded.length === 0 ? '<div class="quick-empty-bar">暂无折叠聊天（可在主列表长按任意会话选择「折叠该聊天」）</div>' : ''}
        </div>
      `;
      el.querySelector('#fp-back').onclick = popSubpage;
      const list = el.querySelector('#fp-list');
      folded.forEach((c) => list.appendChild(createChatRowEl(c)));
    }, '#EDEDED');
  }

  // ---------------- SERVICE NOTIFICATIONS (服务通知) ----------------
  function openServiceNotifPage(chatId) {
    pushSubpage(`svc_${chatId}`, (el) => {
      const chat = Store.getChat(chatId);
      if (!chat) { popSubpage(); return; }
      el.innerHTML = `
        <header class="wx-header has-border">
          <div class="wx-header-left">
            <button class="wx-back-btn" id="sv-back">${I.icons.back}</button>
            <div class="wx-header-title">${esc(chat.name)}</div>
            <span class="wx-header-sub-badge">模拟</span>
          </div>
          <div class="wx-header-actions">
            <button class="wx-icon-btn" id="sv-add">${I.icons.plusCircle}</button>
          </div>
        </header>
        <div class="subpage-body" style="position:relative;">
          <div class="watermark-layer watermark-room" id="sv-wm"></div>
          <div id="sv-cards"></div>
        </div>
      `;
      el.querySelector('#sv-back').onclick = popSubpage;
      el.querySelector('#sv-add').onclick = () => {
        const body = openModal('新增服务通知卡片（模拟）', `
          <div class="form-group"><label class="form-label">来源服务号</label><input class="form-input" id="sv-brand" value="演示生活服务" /></div>
          <div class="form-group"><label class="form-label">通知标题</label><input class="form-input" id="sv-title" value="订单状态更新提醒" /></div>
          <div class="form-group"><label class="form-label">详情行（每行：键=值）</label><textarea class="form-textarea" id="sv-rows">订单编号=MOCK123456\n状态=已完成\n备注=虚构演示</textarea></div>
        `, [{
          label: '添加通知', onClick: () => {
            const rows = body.querySelector('#sv-rows').value.split('\n').map((l) => l.split(/[=:：]/).map((x) => x.trim())).filter((p) => p[0]);
            Store.update((s) => {
              const c = s.chats.find((x) => x.id === chatId);
              if (!c) return;
              if (!c.serviceCards) c.serviceCards = [];
              c.serviceCards.unshift({
                id: Presets.uid(),
                brand: body.querySelector('#sv-brand').value.trim() || '模拟服务',
                time: '刚刚',
                title: body.querySelector('#sv-title').value.trim() || '模拟通知',
                rows: rows.map((p) => [p[0], p[1] || ''])
              });
              c.preview = body.querySelector('#sv-title').value.trim();
              c.time = '刚刚';
            });
            closeModal();
            refreshTopSubpage();
          }
        }]);
      };
      const cardsBox = el.querySelector('#sv-cards');
      (chat.serviceCards || []).forEach((sc, idx) => {
        const d = document.createElement('div');
        d.className = 'svc-card';
        d.innerHTML = `
          <div class="svc-card-head">
            <div class="svc-card-brand"><img src="${I.specialAvatars.serviceNotif}" style="width:22px;height:22px;border-radius:50%;" alt=""/><span>${esc(sc.brand)}</span></div>
            <span style="font-size:11.5px;color:#B2B2B2;">${esc(sc.time)}</span>
          </div>
          <div class="svc-card-title">${esc(sc.title)}</div>
          <div class="svc-card-kv">${(sc.rows || []).map(([k, v]) => `<div>${esc(k)}：<strong>${esc(v)}</strong></div>`).join('')}</div>
          <div class="svc-card-foot"><span>进入小程序查看（模拟）</span><span>›</span></div>
        `;
        bindLongPress(d, (x, y) => showContextList(x, y, [
          { label: '删除此通知卡片', danger: true, action: () => Store.update((s) => { const c = s.chats.find((t) => t.id === chatId); if (c) c.serviceCards.splice(idx, 1); refreshTopSubpage(); }) }
        ]));
        cardsBox.appendChild(d);
      });
      WM.applyToElement(el.querySelector('#sv-wm'), Store.getState().watermark, false);
    }, '#EDEDED');
  }

  // ---------------- PROFILE / QR / WALLET / SETTINGS / VERIFIER ----------------
  function openProfileEditor() {
    const p = Store.getState().profile;
    let selectedAvatar = p.avatar;
    const body = openModal('编辑「我」的资料', `
      <div class="avatar-edit-preview">
        <img id="pf-ava-prev" src="${esc(selectedAvatar)}" alt="" />
        <div style="flex:1;">
          <button class="wx-btn-gray full-w" id="pf-upload-btn">从相册上传头像</button>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">或选择内置素材头像</label>
        <div class="avatar-grid" id="pf-ava-grid">
          ${I.avatarLibrary.slice(0, 12).map((a) => `<button class="avatar-pick-cell ${a.src === selectedAvatar ? 'selected' : ''}" data-src="${esc(a.src)}"><img src="${esc(a.src)}" alt="" /></button>`).join('')}
        </div>
      </div>
      <div class="form-group"><label class="form-label">我的昵称</label><input class="form-input" id="pf-name" value="${esc(p.name)}" /></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">微信号</label><input class="form-input" id="pf-wxid" value="${esc(p.wxid)}" /></div>
        <div class="form-group"><label class="form-label">状态文字</label><input class="form-input" id="pf-status" value="${esc(p.status || '')}" /></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">模拟零钱余额(¥)</label><input class="form-input" id="pf-bal" value="${esc(p.balance || '0.00')}" /></div>
        <div class="form-group"><label class="form-label">模拟零钱通(¥)</label><input class="form-input" id="pf-lqt" value="${esc(p.lingqianTong || '0.00')}" /></div>
      </div>
    `, [{
      label: '保存修改', onClick: () => {
        Store.update((s) => {
          s.profile.avatar = selectedAvatar;
          s.profile.name = body.querySelector('#pf-name').value.trim() || '我';
          s.profile.wxid = body.querySelector('#pf-wxid').value.trim() || 'mock_user';
          s.profile.status = body.querySelector('#pf-status').value.trim();
          s.profile.balance = body.querySelector('#pf-bal').value.trim() || '0.00';
          s.profile.lingqianTong = body.querySelector('#pf-lqt').value.trim() || '0.00';
        });
        closeModal();
        showToast('已更新个人资料');
      }
    }]);

    body.querySelector('#pf-upload-btn').onclick = () => pickImage((url) => {
      selectedAvatar = url;
      body.querySelector('#pf-ava-prev').src = url;
    });
    body.querySelectorAll('.avatar-pick-cell').forEach((btn) => {
      btn.onclick = () => {
        selectedAvatar = btn.dataset.src;
        body.querySelector('#pf-ava-prev').src = selectedAvatar;
        body.querySelectorAll('.avatar-pick-cell').forEach((c) => c.classList.remove('selected'));
        btn.classList.add('selected');
      };
    });
  }

  function openQrPage() {
    pushSubpage('qr', (el) => {
      const p = Store.getState().profile;
      // Decorative non-scannable geometric matrix
      let cells = '';
      for (let r = 0; r < 19; r++) {
        for (let c = 0; c < 19; c++) {
          const isFinder = (r < 5 && c < 5) || (r < 5 && c > 13) || (r > 13 && c < 5);
          if (isFinder || ((r * 31 + c * 17 + p.wxid.length) % 3 === 0)) {
            cells += `<rect x="${c * 10 + 15}" y="${r * 10 + 15}" width="8" height="8" rx="1" fill="#181818"/>`;
          }
        }
      }
      el.innerHTML = `
        <header class="wx-header has-border">
          <div class="wx-header-left">
            <button class="wx-back-btn" id="qr-back">${I.icons.back}</button>
            <div class="wx-header-title">二维码名片（模拟）</div>
          </div>
        </header>
        <div class="subpage-body" style="position:relative;">
          <div class="watermark-layer watermark-room"></div>
          <div class="qr-card">
            <div class="qr-card-head">
              <img src="${esc(p.avatar)}" alt="" />
              <div>
                <div style="font-size:18px;font-weight:500;">${esc(p.name)}</div>
                <div style="font-size:13px;color:#888;">微信号：${esc(p.wxid)}</div>
              </div>
            </div>
            <div class="qr-box">
              <svg viewBox="0 0 220 220" width="210" height="210">${cells}</svg>
            </div>
            <div style="text-align:center;font-size:12px;color:#9A9A9A;">此图案为界面演示占位图，不可真实扫码添加</div>
          </div>
        </div>
      `;
      el.querySelector('#qr-back').onclick = popSubpage;
    }, '#EDEDED');
  }

  function openWalletPage() {
    pushSubpage('wallet', (el) => {
      const p = Store.getState().profile;
      el.innerHTML = `
        <header class="wx-header has-border">
          <div class="wx-header-left">
            <button class="wx-back-btn" id="wl-back">${I.icons.back}</button>
            <div class="wx-header-title">服务（模拟钱包）</div>
          </div>
        </header>
        <div class="subpage-body" style="position:relative;">
          <div class="watermark-layer watermark-room"></div>
          <div class="compliance-banner" style="margin:12px;">以下余额为纯虚构演示数字，不关联任何银行卡或真实资金，严禁用于诈骗或伪造资产证明！</div>
          <div class="wallet-grid">
            <div class="wallet-card"><div>零钱（模拟）</div><div class="wallet-amount">¥${esc(p.balance)}</div></div>
            <div class="wallet-card alt"><div>零钱通（模拟）</div><div class="wallet-amount">¥${esc(p.lingqianTong)}</div></div>
          </div>
          <div style="padding:12px;">
            <button class="wx-btn-green full-w" id="wl-edit">修改模拟余额</button>
          </div>
        </div>
      `;
      el.querySelector('#wl-back').onclick = popSubpage;
      el.querySelector('#wl-edit').onclick = openProfileEditor;
    }, '#EDEDED');
  }

  function openSettingsPage() {
    pushSubpage('settings', (el) => {
      const st = Store.getState();
      el.innerHTML = `
        <header class="wx-header has-border">
          <div class="wx-header-left">
            <button class="wx-back-btn" id="st-back">${I.icons.back}</button>
            <div class="wx-header-title">设置与防伪水印</div>
          </div>
        </header>
        <div class="subpage-body" style="padding:12px;">
          <div class="compliance-banner">
            <strong>强制水印保护已锁定：</strong>为防伪造误导，聊天室与导出图必须显示浅色可见水印（透明度下限 10%，不可关闭）；应用内导出的 PNG 截图同时强制写入 <strong>LSB 隐形水印与 PNG 元数据</strong>。
          </div>
          <div class="form-group">
            <label class="form-label">水印文案（自动保留“模拟/伪造”关键词）</label>
            <input class="form-input" id="st-wm-text" value="${esc(st.watermark.text)}" />
          </div>
          <div class="form-group">
            <label class="form-label">可见水印透明度：<span id="st-wm-op-val">${Math.round(st.watermark.opacity * 100)}%</span>（最低 10%，不可关闭）</label>
            <input type="range" min="10" max="30" step="1" class="wx-range" id="st-wm-op" value="${Math.round(st.watermark.opacity * 100)}" />
          </div>
          <div class="form-group">
            <label class="form-label">水印密度</label>
            <select class="form-select" id="st-wm-den">
              <option value="loose" ${st.watermark.density === 'loose' ? 'selected' : ''}>稀疏</option>
              <option value="normal" ${st.watermark.density === 'normal' ? 'selected' : ''}>标准（推荐）</option>
              <option value="dense" ${st.watermark.density === 'dense' ? 'selected' : ''}>密集</option>
            </select>
          </div>
          <button class="wx-btn-green full-w" id="st-save-wm" style="margin-bottom:14px;">保存水印配置</button>

          <div class="wx-group" style="border-radius:8px;overflow:hidden;">
            <div class="wx-cell no-icon" id="st-verify"><div class="wx-cell-title">隐形水印检测器</div><div class="wx-cell-value">核验截图</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
            <div class="wx-cell no-icon" id="st-bulk"><div class="wx-cell-title">批量一键生成 / 填充演示</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
            <div class="wx-cell no-icon" id="st-export-json"><div class="wx-cell-title">备份数据（复制 JSON）</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
            <div class="wx-cell no-icon" id="st-import-json"><div class="wx-cell-title">导入 JSON 备份</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
            <div class="wx-cell no-icon" id="st-disclaimer"><div class="wx-cell-title">查看免责声明与使用条款</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
          </div>

          <div class="form-row" style="margin-top:14px;">
            <button class="wx-btn-gray" id="st-reset">重置为默认演示</button>
            <button class="wx-btn-danger" id="st-clear">清空全部会话</button>
          </div>
          <div style="text-align:center;font-size:11.5px;color:#999;margin-top:18px;">微聊模拟 v1.0.0 · 纯离线运行 · 无网络权限</div>
        </div>
      `;
      el.querySelector('#st-back').onclick = popSubpage;
      const opRange = el.querySelector('#st-wm-op');
      opRange.oninput = () => { el.querySelector('#st-wm-op-val').textContent = opRange.value + '%'; };
      el.querySelector('#st-save-wm').onclick = () => {
        Store.update((s) => {
          const t = el.querySelector('#st-wm-text').value.trim() || '模拟聊天 · 伪造记录 · 仅供娱乐';
          s.watermark.text = /模拟|伪造|虚构/.test(t) ? t : `模拟伪造 · ${t}`;
          s.watermark.opacity = WM.clampRoomOpacity(Number(opRange.value) / 100);
          s.watermark.density = el.querySelector('#st-wm-den').value;
        });
        applyWatermarks();
        showToast('已保存水印设置（强制保护不可关闭）');
      };
      el.querySelector('#st-verify').onclick = openVerifierPage;
      el.querySelector('#st-bulk').onclick = () => openBulkModal();
      el.querySelector('#st-export-json').onclick = () => {
        const json = Store.exportJson();
        if (navigator.clipboard) {
          navigator.clipboard.writeText(json).then(() => showToast('已复制 JSON 备份到剪贴板')).catch(() => showToast('复制失败'));
        } else {
          showToast('已准备 JSON 数据');
        }
      };
      el.querySelector('#st-import-json').onclick = () => {
        const inp = document.getElementById('file-input-json');
        inp.value = '';
        inp.click();
      };
      el.querySelector('#st-disclaimer').onclick = () => showDisclaimerGate(true);
      el.querySelector('#st-reset').onclick = () => { Store.resetToDemo(); showToast('已恢复默认演示数据'); refreshAll(); };
      el.querySelector('#st-clear').onclick = () => { Store.clearAll(); showToast('已清空所有会话与公众号'); refreshAll(); };
    }, '#EDEDED');
  }

  function openVerifierPage() {
    pushSubpage('verifier', (el) => {
      el.innerHTML = `
        <header class="wx-header has-border">
          <div class="wx-header-left">
            <button class="wx-back-btn" id="vf-back">${I.icons.back}</button>
            <div class="wx-header-title">隐形水印检测器</div>
          </div>
        </header>
        <div class="subpage-body" style="padding:16px;">
          <div class="compliance-banner">
            上传由「微聊模拟」导出的 PNG 原图，离线解析并校验其中强制嵌入的 <strong>LSB 像素隐形水印</strong> 与 <strong>PNG tEXt 元数据</strong>。
          </div>
          <button class="wx-btn-green full-w" id="vf-pick-btn">选择 PNG 截图进行检测</button>
          <div id="vf-result"></div>
        </div>
      `;
      el.querySelector('#vf-back').onclick = popSubpage;
      el.querySelector('#vf-pick-btn').onclick = () => {
        pickImage((dataUrl) => {
          verifyPngDataUrl(dataUrl, el.querySelector('#vf-result'));
        }, false, true);
      };
    }, '#EDEDED');
  }

  function verifyPngDataUrl(dataUrl, targetEl, nativeMeta = null) {
    const img = new Image();
    img.onload = () => {
      const lsb = WM.verifyImageElement(img);
      const hit = lsb.found || (nativeMeta && nativeMeta.metaFound);
      targetEl.innerHTML = `
        <div class="verify-report ${hit ? 'hit' : 'miss'}">
          <div style="font-size:15.5px;font-weight:600;margin-bottom:6px;">
            ${hit ? '✅ 检测到本应用强制隐形水印（伪造模拟记录）' : '⚠️ 未检测到隐形水印'}
          </div>
          ${lsb.found ? `<div><strong>LSB 像素水印：</strong>有效（CRC32 ${lsb.crcValid ? '校验通过' : '部分损坏'}）</div>
            <div><strong>标识载荷：</strong><code>${esc(lsb.payload)}</code></div>` : `<div><strong>LSB 检测：</strong>${esc(lsb.reason || '未命中')}</div>`}
          ${nativeMeta ? `<div style="margin-top:6px;"><strong>PNG 元数据检测：</strong>${nativeMeta.metaFound ? `命中（${esc(nativeMeta.metaPayload || '')}）` : '未命中'}</div>` : ''}
          <img src="${esc(dataUrl)}" style="max-width:140px;margin-top:10px;border-radius:4px;border:0.5px solid #CCC;" alt="被检测图片" />
        </div>
      `;
    };
    img.src = dataUrl;
  }

  // ---------------- EDITORS: CHAT / MESSAGE / OA / ARTICLE ----------------
  function openChatEditorModal(chat, forceType = null) {
    const isNew = !chat;
    const data = chat ? JSON.parse(JSON.stringify(chat)) : {
      id: Presets.uid(),
      type: forceType || 'private',
      name: '',
      avatar: I.avatarLibrary[1].src,
      pinned: false,
      pinnedCollapsed: false,
      folded: false,
      muted: false,
      unread: 0,
      atMe: false,
      time: '刚刚',
      preview: '你好，这是一条模拟消息',
      memberCount: 5,
      showMemberNames: true,
      members: [
        Presets.createMember('成员A', 'av13', 1),
        Presets.createMember('成员B', 'av4', 2),
        Presets.createMember('成员C', 'av3', 3),
        Presets.createMember('成员D', 'av2', 4),
      ],
      messages: []
    };

    const body = openModal(isNew ? (data.type === 'group' ? '新建虚拟群聊' : '新建单聊会话') : '编辑会话信息', `
      <div class="seg-tabs" id="ce-type-tabs">
        <button class="seg-tab ${data.type === 'private' ? 'active' : ''}" data-t="private">单聊好友</button>
        <button class="seg-tab ${data.type === 'group' ? 'active' : ''}" data-t="group">虚拟群聊</button>
      </div>
      <div id="ce-private-ava" class="${data.type === 'private' ? '' : 'hidden'}">
        <div class="avatar-edit-preview">
          <img id="ce-ava-img" src="${esc(data.avatar || I.avatarLibrary[1].src)}" alt="" />
          <button class="wx-btn-gray flex-1" id="ce-upload-ava">上传好友头像</button>
        </div>
        <div class="avatar-grid" id="ce-ava-grid" style="margin-bottom:12px;">
          ${I.avatarLibrary.slice(1, 13).map((a) => `<button class="avatar-pick-cell" data-src="${esc(a.src)}"><img src="${esc(a.src)}" alt=""/></button>`).join('')}
        </div>
      </div>
      <div class="form-group"><label class="form-label">名称 / 群名</label><input class="form-input" id="ce-name" placeholder="例如：林总监 / 周末小分队" value="${esc(data.name)}" /></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">时间显示</label><input class="form-input" id="ce-time" value="${esc(data.time)}" /></div>
        <div class="form-group"><label class="form-label">未读角标数</label><input type="number" min="0" max="999" class="form-input" id="ce-unread" value="${esc(data.unread || 0)}" /></div>
      </div>
      <div class="form-group"><label class="form-label">列表预览文案</label><input class="form-input" id="ce-preview" value="${esc(data.preview)}" /></div>
      <div id="ce-group-box" class="${data.type === 'group' ? '' : 'hidden'}">
        <div class="form-group"><label class="form-label">群总人数显示</label><input type="number" min="2" max="500" class="form-input" id="ce-mcount" value="${esc(data.memberCount || 5)}" /></div>
        <div class="form-switch-row"><span>群内显示成员昵称</span><button class="wx-switch ${data.showMemberNames ? 'on' : ''}" id="ce-sw-names"></button></div>
        <div class="form-label" style="margin-top:8px;">群成员列表（自动合成 2～9 宫格群头像）</div>
        <div id="ce-members"></div>
        <button class="wx-btn-gray full-w" id="ce-add-member" style="margin-bottom:10px;">+ 添加群成员</button>
      </div>
      <div class="form-switch-row"><span>置顶聊天</span><button class="wx-switch ${data.pinned ? 'on' : ''}" id="ce-sw-pin"></button></div>
      <div class="form-switch-row"><span>放入「折叠的聊天」</span><button class="wx-switch ${data.folded ? 'on' : ''}" id="ce-sw-fold"></button></div>
      <div class="form-switch-row"><span>消息免打扰（铃铛图标）</span><button class="wx-switch ${data.muted ? 'on' : ''}" id="ce-sw-mute"></button></div>
    `, [{
      label: isNew ? '创建并进入' : '保存修改', onClick: () => {
        data.name = body.querySelector('#ce-name').value.trim() || (data.type === 'group' ? '虚拟群聊' : '新好友');
        data.time = body.querySelector('#ce-time').value.trim() || '刚刚';
        data.unread = Math.max(0, parseInt(body.querySelector('#ce-unread').value, 10) || 0);
        data.preview = body.querySelector('#ce-preview').value.trim();
        data.memberCount = Math.max(2, parseInt(body.querySelector('#ce-mcount').value, 10) || data.members.length);
        if (data.folded) { data.pinned = false; data.muted = true; }
        if (isNew && data.messages.length === 0) {
          data.messages = Presets.createStarterMessages(data.name, data.type === 'group', data.members);
        }
        Store.update((s) => {
          const idx = s.chats.findIndex((x) => x.id === data.id);
          if (idx >= 0) s.chats[idx] = data;
          else s.chats.unshift(data);
        });
        closeModal();
        refreshAll();
        if (isNew) openChatRoom(data.id);
      }
    }]);

    const toggleSw = (sel, key) => {
      const btn = body.querySelector(sel);
      btn.onclick = () => { data[key] = !data[key]; btn.classList.toggle('on', data[key]); };
    };
    toggleSw('#ce-sw-pin', 'pinned');
    toggleSw('#ce-sw-fold', 'folded');
    toggleSw('#ce-sw-mute', 'muted');
    toggleSw('#ce-sw-names', 'showMemberNames');

    const renderMembers = () => {
      const box = body.querySelector('#ce-members');
      box.innerHTML = '';
      data.members.forEach((m, i) => {
        const row = document.createElement('div');
        row.className = 'member-item-row';
        row.innerHTML = `
          <img src="${esc(m.avatar)}" alt="" class="m-ava" />
          <div class="info"><input class="form-input" value="${esc(m.name)}" style="padding:6px 8px;font-size:13.5px;" /></div>
          <button class="mini-pill-btn m-del" style="color:#FA5151;">删</button>
        `;
        row.querySelector('.m-ava').onclick = () => pickImage((url) => { m.avatar = url; renderMembers(); });
        row.querySelector('input').oninput = (e) => { m.name = e.target.value; };
        row.querySelector('.m-del').onclick = () => { data.members.splice(i, 1); renderMembers(); };
        box.appendChild(row);
      });
    };
    renderMembers();
    body.querySelector('#ce-add-member').onclick = () => {
      data.members.push(Presets.createMember(`成员${data.members.length + 1}`, null, data.members.length * 3));
      renderMembers();
    };
    body.querySelector('#ce-upload-ava').onclick = () => pickImage((url) => {
      data.avatar = url;
      body.querySelector('#ce-ava-img').src = url;
    });
    body.querySelectorAll('#ce-ava-grid .avatar-pick-cell').forEach((btn) => {
      btn.onclick = () => { data.avatar = btn.dataset.src; body.querySelector('#ce-ava-img').src = data.avatar; };
    });
    body.querySelectorAll('#ce-type-tabs .seg-tab').forEach((tab) => {
      tab.onclick = () => {
        data.type = tab.dataset.t;
        body.querySelectorAll('#ce-type-tabs .seg-tab').forEach((x) => x.classList.toggle('active', x === tab));
        body.querySelector('#ce-private-ava').classList.toggle('hidden', data.type !== 'private');
        body.querySelector('#ce-group-box').classList.toggle('hidden', data.type !== 'group');
      };
    });
  }

  function openChatRoomSettings(chat) {
    const body = openModal('聊天设置', `
      <div class="wx-group" style="border-radius:8px;overflow:hidden;">
        <div class="wx-cell no-icon" id="cs-edit"><div class="wx-cell-title">编辑会话资料 / 头像 / 群成员</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
        <div class="wx-cell no-icon" id="cs-ocr"><div class="wx-cell-title">从截图一键导入聊天记录</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
        <div class="wx-cell no-icon" id="cs-script"><div class="wx-cell-title">批量导入文本对话脚本</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
        <div class="wx-cell no-icon" id="cs-save"><div class="wx-cell-title">保存带强制水印截图到相册</div><div class="wx-cell-arrow">${I.icons.arrowRight}</div></div>
      </div>
      <div class="form-switch-row"><span>置顶聊天</span><button class="wx-switch ${chat.pinned ? 'on' : ''}" id="cs-pin"></button></div>
      <div class="form-switch-row"><span>折叠该聊天</span><button class="wx-switch ${chat.folded ? 'on' : ''}" id="cs-fold"></button></div>
      <div class="form-switch-row"><span>消息免打扰</span><button class="wx-switch ${chat.muted ? 'on' : ''}" id="cs-mute"></button></div>
      ${chat.type === 'group' ? `<div class="form-switch-row"><span>显示群成员昵称</span><button class="wx-switch ${chat.showMemberNames ? 'on' : ''}" id="cs-names"></button></div>` : ''}
      <button class="wx-btn-danger full-w" id="cs-clear-msgs" style="margin-top:10px;">清空当前聊天记录</button>
    `);
    body.querySelector('#cs-edit').onclick = () => { closeModal(); openChatEditorModal(chat); };
    body.querySelector('#cs-ocr').onclick = () => { closeModal(); startOcrImportFlow(chat.id); };
    body.querySelector('#cs-script').onclick = () => { closeModal(); openBulkModal('script', chat.id); };
    body.querySelector('#cs-save').onclick = () => { closeModal(); runExportChat(chat, false); };
    const bindSw = (sel, key) => {
      const btn = body.querySelector(sel);
      if (!btn) return;
      btn.onclick = () => Store.update((s) => {
        const c = s.chats.find((x) => x.id === chat.id);
        if (!c) return;
        c[key] = !c[key];
        btn.classList.toggle('on', c[key]);
        refreshTopSubpage();
      });
    };
    bindSw('#cs-pin', 'pinned');
    bindSw('#cs-fold', 'folded');
    bindSw('#cs-mute', 'muted');
    bindSw('#cs-names', 'showMemberNames');
    body.querySelector('#cs-clear-msgs').onclick = () => {
      Store.update((s) => { const c = s.chats.find((x) => x.id === chat.id); if (c) { c.messages = []; c.preview = ''; } });
      closeModal();
      refreshTopSubpage();
    };
  }

  function openMessageEditorModal(chat, msg, idx, isInsert = false) {
    const draft = JSON.parse(JSON.stringify(msg || { id: Presets.uid(), type: 'text', sender: 'me', text: '' }));
    const groupOpts = chat.type === 'group' && chat.members ? chat.members : [];

    const body = openModal(idx >= 0 && !isInsert ? '修改消息内容' : '添加消息', `
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">消息类型</label>
          <select class="form-select" id="me-type">
            <option value="text" ${draft.type === 'text' ? 'selected' : ''}>文字消息</option>
            <option value="time" ${draft.type === 'time' ? 'selected' : ''}>时间提示</option>
            <option value="system" ${draft.type === 'system' ? 'selected' : ''}>系统/撤回提示</option>
            <option value="voice" ${draft.type === 'voice' ? 'selected' : ''}>语音消息</option>
            <option value="redpacket" ${draft.type === 'redpacket' ? 'selected' : ''}>微信红包</option>
            <option value="transfer" ${draft.type === 'transfer' ? 'selected' : ''}>微信转账</option>
            <option value="link" ${draft.type === 'link' ? 'selected' : ''}>文章链接卡片</option>
          </select>
        </div>
        <div class="form-group" id="me-sender-wrap">
          <label class="form-label">发送方</label>
          <select class="form-select" id="me-sender">
            <option value="me" ${draft.sender === 'me' ? 'selected' : ''}>我（右侧绿气泡）</option>
            ${groupOpts.length
              ? groupOpts.map((m) => `<option value="m:${esc(m.id)}" ${draft.sender === 'other' && draft.senderId === m.id ? 'selected' : ''}>${esc(m.name)}</option>`).join('')
              : `<option value="other" ${draft.sender === 'other' ? 'selected' : ''}>${esc(chat.name)}（左侧白气泡）</option>`
            }
          </select>
        </div>
      </div>
      <div id="me-fields"></div>
      <div class="form-group" id="me-quote-wrap"><label class="form-label">引用回复（选填）</label><input class="form-input" id="me-quote" value="${esc(draft.quote || '')}" placeholder="例如：张三: 明天几点？" /></div>
    `, [{
      label: '确认保存', onClick: () => {
        draft.type = body.querySelector('#me-type').value;
        const sv = body.querySelector('#me-sender').value;
        if (sv === 'me') { draft.sender = 'me'; draft.senderId = null; }
        else if (sv.startsWith('m:')) {
          const mid = sv.slice(2);
          const m = groupOpts.find((x) => x.id === mid);
          draft.sender = 'other'; draft.senderId = mid; draft.senderName = m ? m.name : chat.name;
        } else {
          draft.sender = 'other'; draft.senderName = chat.name;
        }
        const q = body.querySelector('#me-quote');
        draft.quote = q ? q.value.trim() : '';

        if (draft.type === 'text' || draft.type === 'time' || draft.type === 'system') {
          draft.text = body.querySelector('#mf-text').value;
          if (draft.type === 'system') draft.reedit = body.querySelector('#mf-reedit').classList.contains('on');
        } else if (draft.type === 'voice') {
          draft.duration = Math.min(60, Math.max(1, parseInt(body.querySelector('#mf-dur').value, 10) || 5));
          draft.transcript = body.querySelector('#mf-trans').value.trim();
          draft.unread = body.querySelector('#mf-unread').classList.contains('on');
        } else if (draft.type === 'redpacket') {
          draft.greeting = body.querySelector('#mf-greet').value.trim() || '恭喜发财，大吉大利';
          draft.status = body.querySelector('#mf-status').value.trim();
          draft.claimed = body.querySelector('#mf-claimed').classList.contains('on');
        } else if (draft.type === 'transfer') {
          draft.amount = body.querySelector('#mf-amt').value.trim() || '0.00';
          draft.note = body.querySelector('#mf-note').value.trim();
          draft.claimed = body.querySelector('#mf-claimed').classList.contains('on');
        } else if (draft.type === 'link') {
          draft.title = body.querySelector('#mf-title').value.trim();
          draft.desc = body.querySelector('#mf-desc').value.trim();
          draft.source = body.querySelector('#mf-src').value.trim();
        }
        if (!draft.id) draft.id = Presets.uid();

        if (idx >= 0 && !isInsert) {
          Store.update((s) => {
            const c = s.chats.find((x) => x.id === chat.id);
            if (c) { c.messages[idx] = draft; Store.refreshChatPreview(c); }
          });
          refreshTopSubpage();
        } else {
          appendMessageToChat(chat.id, draft, isInsert ? idx : -1);
        }
        closeModal();
      }
    }]);

    const renderFields = () => {
      const t = body.querySelector('#me-type').value;
      body.querySelector('#me-sender-wrap').classList.toggle('hidden', t === 'time' || t === 'system');
      body.querySelector('#me-quote-wrap').classList.toggle('hidden', t !== 'text');
      const box = body.querySelector('#me-fields');
      if (t === 'text' || t === 'time' || t === 'system') {
        box.innerHTML = `<div class="form-group"><label class="form-label">内容</label><textarea class="form-textarea" id="mf-text">${esc(draft.text || '')}</textarea></div>` +
          (t === 'system' ? `<div class="form-switch-row"><span>显示「重新编辑」蓝字</span><button class="wx-switch ${draft.reedit ? 'on' : ''}" id="mf-reedit"></button></div>` : '');
        const re = box.querySelector('#mf-reedit');
        if (re) re.onclick = () => re.classList.toggle('on');
      } else if (t === 'voice') {
        box.innerHTML = `
          <div class="form-group"><label class="form-label">语音时长（秒 1-60）</label><input type="number" min="1" max="60" class="form-input" id="mf-dur" value="${esc(draft.duration || 6)}" /></div>
          <div class="form-group"><label class="form-label">转文字内容（选填）</label><input class="form-input" id="mf-trans" value="${esc(draft.transcript || '')}" /></div>
          <div class="form-switch-row"><span>未读红点（仅对方语音）</span><button class="wx-switch ${draft.unread ? 'on' : ''}" id="mf-unread"></button></div>
        `;
        box.querySelector('#mf-unread').onclick = (e) => e.currentTarget.classList.toggle('on');
      } else if (t === 'redpacket') {
        box.innerHTML = `
          <div class="form-group"><label class="form-label">红包祝福语</label><input class="form-input" id="mf-greet" value="${esc(draft.greeting || '恭喜发财，大吉大利')}" /></div>
          <div class="form-group"><label class="form-label">状态副标</label><input class="form-input" id="mf-status" value="${esc(draft.status || '')}" placeholder="如：已被领完 / 已领取" /></div>
          <div class="form-switch-row"><span>已领取（浅橙色状态）</span><button class="wx-switch ${draft.claimed ? 'on' : ''}" id="mf-claimed"></button></div>
        `;
        box.querySelector('#mf-claimed').onclick = (e) => e.currentTarget.classList.toggle('on');
      } else if (t === 'transfer') {
        box.innerHTML = `
          <div class="form-group"><label class="form-label">模拟转账金额（¥）</label><input class="form-input" id="mf-amt" value="${esc(draft.amount || '200.00')}" /></div>
          <div class="form-group"><label class="form-label">备注 / 状态</label><input class="form-input" id="mf-note" value="${esc(draft.note || '转账给你')}" /></div>
          <div class="form-switch-row"><span>已被接收（浅橙色状态）</span><button class="wx-switch ${draft.claimed ? 'on' : ''}" id="mf-claimed"></button></div>
        `;
        box.querySelector('#mf-claimed').onclick = (e) => e.currentTarget.classList.toggle('on');
      } else if (t === 'link') {
        box.innerHTML = `
          <div class="form-group"><label class="form-label">卡片标题</label><input class="form-input" id="mf-title" value="${esc(draft.title || '')}" /></div>
          <div class="form-group"><label class="form-label">摘要</label><textarea class="form-textarea" id="mf-desc">${esc(draft.desc || '')}</textarea></div>
          <div class="form-group"><label class="form-label">底部来源</label><input class="form-input" id="mf-src" value="${esc(draft.source || '公众号文章')}" /></div>
        `;
      }
    };
    body.querySelector('#me-type').onchange = renderFields;
    renderFields();
  }

  function openOaEditorModal(oa) {
    const isNew = !oa;
    const draft = oa ? JSON.parse(JSON.stringify(oa)) : {
      id: Presets.uid(), name: '', avatar: I.getAvatarById('av20'), desc: '虚构演示公众号', unread: 1, often: true,
      articles: [{ id: Presets.uid(), title: '示例推文标题', summary: '点击编辑文章详情', cover: I.makeCover('公众号推文', '#1E3C72', '#2A5298', '#56CCF2'), time: '今天 09:00', readCount: '1.2万', likes: '320' }]
    };
    const body = openModal(isNew ? '新增公众号 / 订阅号' : '编辑公众号', `
      <div class="avatar-edit-preview">
        <img id="oa-ava-prev" src="${esc(draft.avatar)}" alt="" style="border-radius:50%;" />
        <button class="wx-btn-gray flex-1" id="oa-ava-upload">上传公众号头像</button>
      </div>
      <div class="form-group"><label class="form-label">公众号名称</label><input class="form-input" id="oa-name" value="${esc(draft.name)}" placeholder="例如：科技早报" /></div>
      <div class="form-group"><label class="form-label">简介</label><input class="form-input" id="oa-desc" value="${esc(draft.desc || '')}" /></div>
      <div class="form-group"><label class="form-label">未读篇数</label><input type="number" min="0" class="form-input" id="oa-unread" value="${esc(draft.unread || 0)}" /></div>
    `, [{
      label: '保存公众号', onClick: () => {
        draft.name = body.querySelector('#oa-name').value.trim() || '新建公众号';
        draft.desc = body.querySelector('#oa-desc').value.trim();
        draft.unread = Math.max(0, parseInt(body.querySelector('#oa-unread').value, 10) || 0);
        Store.update((s) => {
          s.ui.showSubFolder = true;
          const idx = s.officialAccounts.findIndex((x) => x.id === draft.id);
          if (idx >= 0) s.officialAccounts[idx] = draft;
          else s.officialAccounts.unshift(draft);
        });
        closeModal();
        refreshAll();
      }
    }]);
    body.querySelector('#oa-ava-upload').onclick = () => pickImage((url) => { draft.avatar = url; body.querySelector('#oa-ava-prev').src = url; });
  }

  function openArticleEditorModal(oa, art, idx) {
    const isNew = !art;
    const draft = art ? JSON.parse(JSON.stringify(art)) : {
      id: Presets.uid(), title: '', summary: '', cover: I.makeCover(oa.name, '#0F9B8E', '#114B5F', '#FFE082'), time: '刚刚', readCount: '2.5万', likes: '580'
    };
    const body = openModal(isNew ? '发布模拟文章' : '编辑文章内容', `
      <div class="form-group">
        <img id="ar-cover-prev" src="${esc(draft.cover)}" style="width:100%;height:120px;object-fit:cover;border-radius:6px;margin-bottom:6px;" alt="" />
        <button class="wx-btn-gray full-w" id="ar-cover-btn">上传自定义封面图</button>
      </div>
      <div class="form-group"><label class="form-label">文章标题</label><input class="form-input" id="ar-title" value="${esc(draft.title)}" /></div>
      <div class="form-group"><label class="form-label">摘要</label><textarea class="form-textarea" id="ar-sum">${esc(draft.summary || '')}</textarea></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">发布时间</label><input class="form-input" id="ar-time" value="${esc(draft.time || '')}" /></div>
        <div class="form-group"><label class="form-label">阅读量</label><input class="form-input" id="ar-read" value="${esc(draft.readCount || '1万+')}" /></div>
      </div>
    `, [{
      label: '保存文章', onClick: () => {
        draft.title = body.querySelector('#ar-title').value.trim() || '模拟文章标题';
        draft.summary = body.querySelector('#ar-sum').value.trim();
        draft.time = body.querySelector('#ar-time').value.trim() || '刚刚';
        draft.readCount = body.querySelector('#ar-read').value.trim() || '1万+';
        Store.update((s) => {
          const target = s.officialAccounts.find((o) => o.id === oa.id);
          if (!target) return;
          if (!Array.isArray(target.articles)) target.articles = [];
          if (isNew) target.articles.unshift(draft);
          else target.articles[idx] = draft;
        });
        closeModal();
        refreshAll();
      }
    }]);
    body.querySelector('#ar-cover-btn').onclick = () => pickImage((url) => { draft.cover = url; body.querySelector('#ar-cover-prev').src = url; });
  }

  // ---------------- BULK ONE-CLICK GENERATOR ----------------
  function applyPresetPack(packId, replace = false) {
    const pack = Presets.buildPack(packId);
    Store.update((s) => {
      if (replace) {
        s.chats = pack.chats;
        s.officialAccounts = pack.officialAccounts;
      } else {
        s.chats = [...pack.chats, ...s.chats];
        s.officialAccounts = [...pack.officialAccounts, ...s.officialAccounts];
      }
      if (pack.showSubFolder) s.ui.showSubFolder = true;
    });
    showToast(`已一键生成 ${pack.chats.length} 个会话与 ${pack.officialAccounts.length} 个公众号`);
    refreshAll();
  }

  function openBulkModal(initialTab = 'pack', targetChatId = null) {
    let tab = initialTab;
    const body = openModal('傻瓜式批量一键生成', `
      <div class="seg-tabs" id="bk-tabs">
        <button class="seg-tab ${tab === 'pack' ? 'active' : ''}" data-t="pack">一键模板包</button>
        <button class="seg-tab ${tab === 'custom' ? 'active' : ''}" data-t="custom">批量生成</button>
        <button class="seg-tab ${tab === 'script' ? 'active' : ''}" data-t="script">脚本导入</button>
      </div>
      <div id="bk-content"></div>
    `);
    const renderTab = () => {
      const box = body.querySelector('#bk-content');
      if (tab === 'pack') {
        const packs = [
          { id: 'full', title: '全家桶一键铺满（推荐）', desc: '12+ 会话：置顶聊天、折叠置顶、虚拟群聊(九宫格头像)、折叠的聊天、服务通知、4 个公众号推送' },
          { id: 'work', title: '职场日常包', desc: '老板、研发群、HR、设计、午饭拼单群(已折叠)与行政通知群' },
          { id: 'life', title: '生活社交包', desc: '家人、死党、房东、周末骑行群、小区业主群(已折叠)' },
          { id: 'oa', title: '公众号内容包', desc: '一次性新增 6 个高质感模拟订阅号与图文推送卡片' },
        ];
        box.innerHTML = packs.map((p) => `
          <div class="preset-card">
            <div style="flex:1;min-width:0;">
              <div class="preset-card-title">${esc(p.title)}</div>
              <div class="preset-card-desc">${esc(p.desc)}</div>
            </div>
            <button class="wx-btn-green" data-pack="${p.id}" style="padding:8px 13px;font-size:13.5px;flex-shrink:0;">一键添加</button>
          </div>
        `).join('') + `<button class="wx-btn-gray full-w" id="bk-replace-full" style="margin-top:6px;">清空并用「全家桶」重铺整个列表</button>`;
        box.querySelectorAll('[data-pack]').forEach((b) => {
          b.onclick = () => { closeModal(); applyPresetPack(b.dataset.pack, false); };
        });
        box.querySelector('#bk-replace-full').onclick = () => { closeModal(); applyPresetPack('full', true); };
      } else if (tab === 'custom') {
        const opts = { includePrivate: true, includeGroup: true, includeOa: true, includePinned: true, includeFolded: true, includeMuted: true };
        box.innerHTML = `
          <div class="form-group">
            <label class="form-label">一口气添加数量：<strong id="bk-cnt-v">12</strong> 个</label>
            <input type="range" min="3" max="30" value="12" class="wx-range" id="bk-cnt" />
          </div>
          <div class="form-group">
            <label class="form-label">包含内容类型（点选开关）</label>
            <div class="chip-wrap" id="bk-chips">
              <button class="check-chip on" data-k="includePrivate">单聊好友</button>
              <button class="check-chip on" data-k="includeGroup">虚拟群聊</button>
              <button class="check-chip on" data-k="includeOa">公众号</button>
              <button class="check-chip on" data-k="includePinned">含置顶聊天</button>
              <button class="check-chip on" data-k="includeFolded">含折叠聊天</button>
              <button class="check-chip on" data-k="includeMuted">含未读与免打扰</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">自定义名称列表（选填，逗号或换行分隔）</label>
            <textarea class="form-textarea" id="bk-names" placeholder="例如：张三, 李四, 产品群, 家族群"></textarea>
          </div>
          <button class="wx-btn-green full-w" id="bk-gen-go">立即批量生成</button>
        `;
        const rng = box.querySelector('#bk-cnt');
        rng.oninput = () => { box.querySelector('#bk-cnt-v').textContent = rng.value; };
        box.querySelectorAll('#bk-chips .check-chip').forEach((ch) => {
          ch.onclick = () => { const k = ch.dataset.k; opts[k] = !opts[k]; ch.classList.toggle('on', opts[k]); };
        });
        box.querySelector('#bk-gen-go').onclick = () => {
          const gen = Presets.generateCustomBulk({ ...opts, count: rng.value, customNames: box.querySelector('#bk-names').value });
          Store.update((s) => {
            s.chats = [...gen.chats, ...s.chats];
            s.officialAccounts = [...gen.officialAccounts, ...s.officialAccounts];
            if (gen.showSubFolder) s.ui.showSubFolder = true;
          });
          closeModal();
          showToast(`成功批量添加 ${gen.chats.length} 个会话与 ${gen.officialAccounts.length} 个公众号`);
          refreshAll();
        };
      } else {
        const chats = Store.getState().chats.filter((c) => c.type !== 'service');
        box.innerHTML = `
          <div class="form-group">
            <label class="form-label">导入目标会话</label>
            <select class="form-select" id="bk-target">
              <option value="__new__">+ 创建新聊天并导入</option>
              ${chats.map((c) => `<option value="${esc(c.id)}" ${c.id === targetChatId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">对话脚本（支持快速粘贴生成整段对话）</label>
            <textarea class="form-textarea" id="bk-script" style="min-height:145px;">[时间] 昨天 21:10
对方: 明天有空一起吃晚饭吗？
我: 可以呀，去哪家吃？
[语音] 对方 6" | 去老地方那家火锅吧，我请客！
[红包] 饭前小红包 | 88
我: 太客气啦，六点见！</textarea>
          </div>
          <button class="wx-btn-green full-w" id="bk-script-go">一键解析并导入</button>
        `;
        box.querySelector('#bk-script-go').onclick = () => {
          const tgt = box.querySelector('#bk-target').value;
          const raw = box.querySelector('#bk-script').value;
          if (!raw.trim()) return;
          let destId = tgt;
          Store.update((s) => {
            let chat = tgt === '__new__' ? null : s.chats.find((x) => x.id === tgt);
            if (!chat) {
              chat = {
                id: Presets.uid(), type: 'private', name: '脚本导入对话', avatar: I.avatarLibrary[7].src,
                pinned: false, folded: false, muted: false, unread: 0, time: '刚刚', preview: '', messages: []
              };
              s.chats.unshift(chat);
            }
            const parsed = Store.parseScript(raw, chat);
            chat.messages = [...(chat.messages || []), ...parsed];
            Store.refreshChatPreview(chat);
            destId = chat.id;
          });
          closeModal();
          refreshAll();
          openChatRoom(destId);
          showToast('已成功导入对话脚本');
        };
      }
    };
    body.querySelectorAll('#bk-tabs .seg-tab').forEach((t) => {
      t.onclick = () => {
        tab = t.dataset.t;
        body.querySelectorAll('#bk-tabs .seg-tab').forEach((x) => x.classList.toggle('active', x === t));
        renderTab();
      };
    });
    renderTab();
  }

  // ---------------- SCREENSHOT ONE-CLICK OCR IMPORT ----------------
  function startOcrImportFlow(targetChatId = null) {
    pendingOcrTargetChatId = targetChatId;
    const body = openModal('截图一键上传聊天', `
      <div class="compliance-banner">
        基于手机本地离线 <strong>Google ML Kit 中文识别</strong>，图片不上传至任何服务器。自动识别顶部标题、左右气泡归属（绿/白）与居中时间提示，并允许导入前自由修改！
      </div>
      <button class="wx-btn-green full-w" id="ocr-btn-parse" style="margin-bottom:10px;">选择聊天截图 · 智能识别转可编辑对话</button>
      <button class="wx-btn-gray full-w" id="ocr-btn-direct" style="margin-bottom:10px;">仅将截图作为图片消息直接插入</button>
      <button class="wx-btn-gray full-w" id="ocr-btn-script">改用文本脚本粘贴导入</button>
    `);
    body.querySelector('#ocr-btn-parse').onclick = () => {
      closeModal();
      setLoading(true, '正在选择并离线识别截图文字...');
      if (Store.hasNativeBridge() && typeof window.AndroidBridge.pickScreenshotForOcr === 'function') {
        try { window.AndroidBridge.pickScreenshotForOcr(); return; } catch (e) {}
      }
      setLoading(false);
      showToast('当前为网页预览模式，将自动打开演示识别预览；安装 APK 可使用离线 ML Kit OCR');
      openOcrReviewModal({
        title: '截图识别示例好友',
        messages: [
          { type: 'time', sender: 'system', text: '14:20' },
          { type: 'text', sender: 'other', text: '这是从截图识别出来的左侧消息（点击可切换左右/编辑）' },
          { type: 'text', sender: 'me', text: '这是识别出来的右侧绿色气泡消息！' },
        ]
      });
    };
    body.querySelector('#ocr-btn-direct').onclick = () => {
      closeModal();
      pickImage((dataUrl) => {
        if (targetChatId) {
          appendMessageToChat(targetChatId, { id: Presets.uid(), type: 'image', sender: 'other', image: dataUrl });
        } else {
          const id = Presets.uid();
          Store.update((s) => s.chats.unshift({
            id, type: 'private', name: '截图导入聊天', avatar: I.avatarLibrary[3].src,
            pinned: false, folded: false, muted: false, unread: 0, time: '刚刚', preview: '[图片]',
            messages: [{ id: Presets.uid(), type: 'image', sender: 'other', image: dataUrl }]
          }));
          openChatRoom(id);
        }
        showToast('已直接上传截图图片');
      });
    };
    body.querySelector('#ocr-btn-script').onclick = () => { closeModal(); openBulkModal('script', targetChatId); };
  }

  function openOcrReviewModal(result) {
    setLoading(false);
    const items = (result && Array.isArray(result.messages) ? result.messages : []).map((m) => ({
      type: m.type || 'text',
      sender: m.sender || 'other',
      text: m.text || '',
    }));
    const chatTitle = (result && result.title) || '截图导入对话';

    const body = openModal('核对截图识别结果', `
      <div class="form-group">
        <label class="form-label">聊天标题 / 联系人名称</label>
        <input class="form-input" id="ocr-title" value="${esc(chatTitle)}" />
      </div>
      <div class="form-group">
        <label class="form-label">导入方式</label>
        <select class="form-select" id="ocr-dest">
          <option value="__new__" ${!pendingOcrTargetChatId ? 'selected' : ''}>新建独立聊天会话</option>
          ${pendingOcrTargetChatId ? `<option value="${esc(pendingOcrTargetChatId)}" selected>追加到当前聊天</option>` : ''}
        </select>
      </div>
      <div class="form-label">识别到 ${items.length} 条记录（点击左侧标签切换 我/对方/时间）</div>
      <div id="ocr-list"></div>
      <button class="wx-btn-gray full-w" id="ocr-add-row">+ 手动补一条</button>
    `, [{
      label: '一键确认导入', onClick: () => {
        const dest = body.querySelector('#ocr-dest').value;
        const name = body.querySelector('#ocr-title').value.trim() || '截图导入对话';
        const cleanMsgs = items.filter((m) => m.text.trim()).map((m) => ({
          id: Presets.uid(),
          type: m.type === 'time' ? 'time' : 'text',
          sender: m.sender === 'me' ? 'me' : 'other',
          text: m.text.trim(),
        }));
        if (cleanMsgs.length === 0) { showToast('没有可导入的消息'); return; }
        let openId = dest;
        Store.update((s) => {
          let c = dest === '__new__' ? null : s.chats.find((x) => x.id === dest);
          if (!c) {
            c = {
              id: Presets.uid(), type: 'private', name, avatar: I.avatarLibrary[5].src,
              pinned: false, folded: false, muted: false, unread: 0, time: '刚刚', preview: '', messages: []
            };
            s.chats.unshift(c);
          }
          c.messages = [...(c.messages || []), ...cleanMsgs];
          Store.refreshChatPreview(c);
          openId = c.id;
        });
        closeModal();
        refreshAll();
        openChatRoom(openId);
        showToast(`已成功导入 ${cleanMsgs.length} 条聊天记录`);
      }
    }]);

    const renderList = () => {
      const box = body.querySelector('#ocr-list');
      box.innerHTML = '';
      items.forEach((it, idx) => {
        const card = document.createElement('div');
        card.className = 'ocr-item-card';
        const modeCls = it.type === 'time' ? 'time' : (it.sender === 'me' ? 'me' : 'other');
        const modeTxt = it.type === 'time' ? '时间' : (it.sender === 'me' ? '我(右)' : '对方(左)');
        card.innerHTML = `
          <div class="ocr-item-top">
            <button class="ocr-side-btn ${modeCls}">${modeTxt}</button>
            <span style="flex:1"></span>
            <button class="mini-pill-btn" style="color:#FA5151;padding:2px 8px;">删除</button>
          </div>
          <input class="form-input" value="${esc(it.text)}" style="padding:7px 9px;font-size:14px;" />
        `;
        card.querySelector('.ocr-side-btn').onclick = () => {
          if (it.type === 'text' && it.sender === 'other') { it.sender = 'me'; }
          else if (it.type === 'text' && it.sender === 'me') { it.type = 'time'; it.sender = 'system'; }
          else { it.type = 'text'; it.sender = 'other'; }
          renderList();
        };
        card.querySelector('.mini-pill-btn').onclick = () => { items.splice(idx, 1); renderList(); };
        card.querySelector('input').oninput = (e) => { it.text = e.target.value; };
        box.appendChild(card);
      });
    };
    renderList();
    body.querySelector('#ocr-add-row').onclick = () => { items.push({ type: 'text', sender: 'other', text: '' }); renderList(); };
  }

  // Search Modal
  function openSearchModal() {
    const body = openModal('搜索聊天与公众号', `
      <input class="form-input" id="sr-q" placeholder="输入联系人、群名或公众号..." style="margin-bottom:12px;" />
      <div id="sr-res"></div>
    `);
    const run = () => {
      const q = body.querySelector('#sr-q').value.trim().toLowerCase();
      const box = body.querySelector('#sr-res');
      const chats = Store.getState().chats.filter((c) => !q || c.name.toLowerCase().includes(q) || (c.preview || '').toLowerCase().includes(q));
      const oas = Store.getState().officialAccounts.filter((o) => !q || o.name.toLowerCase().includes(q));
      box.innerHTML = '';
      chats.slice(0, 12).forEach((c) => {
        const r = document.createElement('div');
        r.className = 'contacts-row';
        r.innerHTML = `<div class="contacts-avatar">${renderChatAvatarHtml(c).replace(/48px/g, '40px')}</div><div class="contacts-name">${esc(c.name)}</div>`;
        r.onclick = () => { closeModal(); openChatRoom(c.id); };
        box.appendChild(r);
      });
      oas.forEach((o) => {
        const r = document.createElement('div');
        r.className = 'contacts-row';
        r.innerHTML = `<img class="contacts-avatar" src="${esc(o.avatar)}" style="border-radius:50%;" /><div class="contacts-name">${esc(o.name)} <span class="oa-tag">公众号</span></div>`;
        r.onclick = () => { closeModal(); openOaDetail(o.id); };
        box.appendChild(r);
      });
      if (!box.children.length) box.innerHTML = '<div style="text-align:center;color:#999;padding:18px;">未找到相关内容</div>';
    };
    body.querySelector('#sr-q').oninput = run;
    run();
  }

  function openImageViewer(src) {
    const v = document.getElementById('image-viewer');
    document.getElementById('image-viewer-img').src = src;
    WM.applyToElement(document.getElementById('image-viewer-wm'), Store.getState().watermark, false);
    v.classList.remove('hidden');
  }

  // First-Launch Disclaimer Gate
  function showDisclaimerGate(force = false) {
    const state = Store.getState();
    if (state.disclaimerAccepted && !force) return;
    const gate = document.getElementById('disclaimer-gate');
    gate.innerHTML = `
      <div class="disclaimer-box">
        <div class="disclaimer-head">使用前必读 · 免责声明</div>
        <div class="disclaimer-body">
          <p>欢迎使用「微聊模拟」本地界面演示工具。在继续前，请确认您已了解并同意：</p>
          <h4>1. 纯虚构本地演示</h4>
          <p>本软件与腾讯公司及“微信/WeChat”无任何关联，不申请网络权限，所有数据均仅存储在设备本地，所有聊天/红包/转账均为虚构。</p>
          <h4>2. 严禁违法违规用途</h4>
          <p>严禁将本软件及生成截图用于诈骗、造谣传谣、伪造法律/财务证据、敲诈勒索、诽谤、冒充他人或商业欺诈等违法行为。</p>
          <h4>3. 强制双重水印保护</h4>
          <p>为防止误导他人，本软件强制开启<strong>不可关闭的浅色可见水印</strong>（最低透明度 10%），并在导出 PNG 截图时<strong>强制嵌入隐形 LSB 数字水印与元数据</strong>，禁止故意遮挡或抹除水印。</p>
          <h4>4. 责任自负</h4>
          <p>因使用本软件产生的任何后果与法律责任，由使用者本人独立承担。详见仓库 <code>DISCLAIMER.md</code> 与 <code>TERMS_OF_USE.md</code>。</p>
        </div>
        <label class="disclaimer-check">
          <input type="checkbox" id="dg-check" ${state.disclaimerAccepted ? 'checked' : ''} />
          <span>我已阅读并同意，仅将本软件用于合法的娱乐、教学或 UI 演示用途。</span>
        </label>
        <div class="disclaimer-actions">
          <button class="wx-btn-green full-w" id="dg-accept" ${state.disclaimerAccepted ? '' : 'disabled'}>同意并进入</button>
        </div>
      </div>
    `;
    gate.classList.remove('hidden');
    const cb = gate.querySelector('#dg-check');
    const btn = gate.querySelector('#dg-accept');
    cb.onchange = () => { btn.disabled = !cb.checked; };
    btn.onclick = () => {
      Store.update((s) => { s.disclaimerAccepted = true; });
      gate.classList.add('hidden');
    };
  }

  function switchTab(tab) {
    activeTab = tab;
    renderChrome();
    refreshCurrentTab();
  }

  function refreshCurrentTab() {
    if (activeTab === 'chats') renderChatsTab();
    else if (activeTab === 'contacts') renderContactsTab();
    else if (activeTab === 'discover') renderDiscoverTab();
    else if (activeTab === 'me') renderMeTab();
    applyWatermarks();
  }

  function refreshAll() {
    renderChrome();
    renderChatsTab();
    renderContactsTab();
    renderDiscoverTab();
    renderMeTab();
    if (subpages.length > 0) refreshTopSubpage();
    applyWatermarks();
  }

  function handleBackPressed() {
    if (!document.getElementById('image-viewer').classList.contains('hidden')) {
      document.getElementById('image-viewer').classList.add('hidden');
      return true;
    }
    if (!document.getElementById('ctx-menu').classList.contains('hidden')) {
      closeContextMenu();
      return true;
    }
    if (!document.getElementById('plus-dropdown').classList.contains('hidden')) {
      closePlusDropdown();
      return true;
    }
    if (!document.getElementById('modal-root').classList.contains('hidden')) {
      closeModal();
      return true;
    }
    if (popSubpage()) return true;
    if (activeTab !== 'chats') {
      switchTab('chats');
      return true;
    }
    return false;
  }

  return {
    refreshAll,
    switchTab,
    openChatRoom,
    openOfficialFolder,
    openFoldedPage,
    openSettingsPage,
    openVerifierPage,
    openBulkModal,
    openProfileEditor,
    openOcrReviewModal,
    verifyPngDataUrl,
    handlePickedDataUrl,
    handleBackPressed,
    closePlusDropdown,
    closeContextMenu,
    showDisclaimerGate,
    showToast,
    setLoading,
  };
})();
