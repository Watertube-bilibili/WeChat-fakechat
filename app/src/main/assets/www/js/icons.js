/* Inline WeChat-style Vector Icons & Offline Built-in Avatar/Cover Library */
window.WxIcons = (function () {
  const svg = (paths, vb = '0 0 24 24', sz = 24) =>
    `<svg viewBox="${vb}" width="${sz}" height="${sz}" fill="none" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;

  const toDataUri = (markup) =>
    'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup.trim());

  const icons = {
    search: svg(`<circle cx="10.8" cy="10.8" r="6.6" stroke="currentColor" stroke-width="1.65"/><path d="M15.8 15.8L20 20" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"/>`, '0 0 24 24', 22),
    plusCircle: svg(`<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M12 7.8v8.4M7.8 12h8.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 22),
    back: svg(`<path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 24),
    more: svg(`<circle cx="5.5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="18.5" cy="12" r="1.6" fill="currentColor"/>`, '0 0 24 24', 22),
    arrowRight: svg(`<path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 16),
    chevronDown: svg(`<path d="M7 10l5 5 5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 15),
    chevronUp: svg(`<path d="M7 14l5-5 5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 15),
    muteBell: svg(`<path d="M18 14v-3.5a6 6 0 0 0-9.3-5M6 10.5V14l-1.5 2h11M10 18.5a2 2 0 0 0 4 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 14),
    pinIcon: svg(`<path d="M14.5 3.5l6 6-3 1-3 3 .5 3.5-1.5 1.5-3.8-3.8-4.7 4.7-.8-.8 4.7-4.7L5.1 10.1l1.5-1.5 3.5.5 3-3 1.4-2.6z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`, '0 0 24 24', 16),
    pcIcon: svg(`<rect x="3" y="4" width="18" height="12" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M8 20h8M12 16v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`, '0 0 24 24', 19),
    qrMini: svg(`<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h6v2h-6zM18 16h2v2h-2z" fill="currentColor" opacity="0.72"/>`, '0 0 24 24', 18),
    camera: svg(`<path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="13.5" r="3.2" stroke="currentColor" stroke-width="1.7"/>`, '0 0 24 24', 22),
    shield: svg(`<path d="M12 3l7 3v5.5c0 4.6-3 8.1-7 9.5-4-1.4-7-4.9-7-9.5V6l7-3z" stroke="#576B95" stroke-width="1.6"/><path d="M9.5 12l1.8 1.8 3.4-3.6" stroke="#576B95" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 14),

    // Bottom Navigation Tabs (outline & filled)
    tabChats: svg(`<path d="M12 4.5c-4.7 0-8.5 3.1-8.5 7 0 2.1 1.1 4 2.9 5.3L5.6 20l3.5-1.8c.9.2 1.9.3 2.9.3 4.7 0 8.5-3.1 8.5-7s-3.8-7-8.5-7z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`, '0 0 24 24', 25),
    tabChatsActive: svg(`<path d="M12 4.2c-4.8 0-8.7 3.2-8.7 7.1 0 2.2 1.2 4.1 3 5.4l-.8 3.4 3.6-1.9c.9.2 1.9.3 2.9.3 4.8 0 8.7-3.2 8.7-7.2s-3.9-7.1-8.7-7.1z" fill="currentColor"/><circle cx="9.2" cy="10.8" r="1.1" fill="#FFFFFF"/><circle cx="14.8" cy="10.8" r="1.1" fill="#FFFFFF"/>`, '0 0 24 24', 25),

    tabContacts: svg(`<rect x="4.5" y="3.5" width="15" height="17" rx="2" stroke="currentColor" stroke-width="1.55"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.45"/><path d="M7.8 17c.5-2.3 2.2-3.4 4.2-3.4s3.7 1.1 4.2 3.4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>`, '0 0 24 24', 25),
    tabContactsActive: svg(`<rect x="4" y="3" width="16" height="18" rx="2.2" fill="currentColor"/><circle cx="12" cy="9.8" r="2.7" fill="#FFFFFF"/><path d="M7.5 17.3c.6-2.4 2.4-3.6 4.5-3.6s3.9 1.2 4.5 3.6" fill="#FFFFFF"/>`, '0 0 24 24', 25),

    tabDiscover: svg(`<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.55"/><path d="M15.4 8.6l-1.9 4.9-4.9 1.9 1.9-4.9 4.9-1.9z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`, '0 0 24 24', 25),
    tabDiscoverActive: svg(`<circle cx="12" cy="12" r="8.8" fill="currentColor"/><path d="M15.7 8.3l-2.1 5.3-5.3 2.1 2.1-5.3 5.3-2.1z" fill="#FFFFFF"/><circle cx="12" cy="12" r="1" fill="currentColor"/>`, '0 0 24 24', 25),

    tabMe: svg(`<circle cx="12" cy="8.2" r="3.8" stroke="currentColor" stroke-width="1.55"/><path d="M4.8 19.5c.8-3.8 3.6-5.8 7.2-5.8s6.4 2 7.2 5.8" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`, '0 0 24 24', 25),
    tabMeActive: svg(`<circle cx="12" cy="8.2" r="4.1" fill="currentColor"/><path d="M4.5 20c.8-4.1 3.7-6.1 7.5-6.1s6.7 2 7.5 6.1a.6.6 0 0 1-.6.7H5.1a.6.6 0 0 1-.6-.7z" fill="currentColor"/>`, '0 0 24 24', 25),

    // Chat Input Bar Icons
    voiceBtn: svg(`<circle cx="12" cy="12" r="9.3" stroke="currentColor" stroke-width="1.55"/><path d="M9 12a3 3 0 0 0 3 3 3 3 0 0 0 3-3M10.4 10.6a2 2 0 0 1 0 2.8M13.6 9.5a3.5 3.5 0 0 1 0 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`, '0 0 24 24', 27),
    keyboardBtn: svg(`<circle cx="12" cy="12" r="9.3" stroke="currentColor" stroke-width="1.55"/><rect x="7" y="8.5" width="2" height="2" rx=".4" fill="currentColor"/><rect x="11" y="8.5" width="2" height="2" rx=".4" fill="currentColor"/><rect x="15" y="8.5" width="2" height="2" rx=".4" fill="currentColor"/><rect x="7" y="12" width="2" height="2" rx=".4" fill="currentColor"/><rect x="11" y="12" width="2" height="2" rx=".4" fill="currentColor"/><rect x="15" y="12" width="2" height="2" rx=".4" fill="currentColor"/><rect x="8.5" y="15.3" width="7" height="1.7" rx=".6" fill="currentColor"/>`, '0 0 24 24', 27),
    emojiBtn: svg(`<circle cx="12" cy="12" r="9.3" stroke="currentColor" stroke-width="1.55"/><circle cx="9" cy="10" r="1.2" fill="currentColor"/><circle cx="15" cy="10" r="1.2" fill="currentColor"/><path d="M8 14a4.5 4.5 0 0 0 8 0" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`, '0 0 24 24', 27),
    plusBarBtn: svg(`<circle cx="12" cy="12" r="9.3" stroke="currentColor" stroke-width="1.55"/><path d="M12 7.5v9M7.5 12h9" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>`, '0 0 24 24', 27),

    // Voice wave inside chat bubble (facing right for 'other', mirrored via CSS for 'me')
    voiceWave: svg(`<path d="M6 10.2a2.5 2.5 0 0 1 0 3.6" stroke="#181818" stroke-width="1.8" stroke-linecap="round"/><path d="M9.5 7.5a6 6 0 0 1 0 9" stroke="#181818" stroke-width="1.8" stroke-linecap="round"/><path d="M13 4.8a10 10 0 0 1 0 14.4" stroke="#181818" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 20),

    // Red Packet & Transfer Icons
    redPacketIcon: svg(`<rect x="2" y="1" width="24" height="30" rx="3" fill="#E64340"/><path d="M2 8.5c4.5 4 9 5.5 12 5.5s7.5-1.5 12-5.5" stroke="#F8D179" stroke-width="1.6" fill="none"/><circle cx="14" cy="13.5" r="4.2" fill="#F8D179"/><text x="14" y="15.8" font-size="6.5" font-weight="bold" fill="#C93B2B" text-anchor="middle">¥</text>`, '0 0 28 32', 32),
    transferIcon: svg(`<circle cx="16" cy="16" r="14" stroke="rgba(255,255,255,0.92)" stroke-width="2" fill="none"/><path d="M9.5 13h13l-3.2-3.2M22.5 19h-13l3.2 3.2" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 32 32', 34),
    transferDoneIcon: svg(`<circle cx="16" cy="16" r="14" stroke="#FFFFFF" stroke-width="2" fill="none"/><path d="M10 16.5l4.2 4.2L22.5 12" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 32 32', 34),

    // Tools Icons (+ drawer)
    toolAlbum: svg(`<rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" stroke-width="1.6"/><circle cx="8.5" cy="9.5" r="1.5" fill="currentColor"/><path d="M4 17l5-4.5 4 3.5 3-2.8 5 4.3" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>`, '0 0 24 24', 26),
    toolOcr: svg(`<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" stroke="#07C160" stroke-width="1.8" stroke-linecap="round"/><path d="M7 12h10" stroke="#07C160" stroke-width="1.8" stroke-linecap="round"/><rect x="8" y="7" width="8" height="10" rx="1" stroke="#333" stroke-width="1.3" stroke-dasharray="2 1"/>`, '0 0 24 24', 26),
    toolRedPacket: svg(`<rect x="5" y="3" width="14" height="18" rx="2" fill="#FA5151"/><path d="M5 8.5c3 2.5 5 3 7 3s4-.5 7-3" stroke="#FFE08A" stroke-width="1.4"/><circle cx="12" cy="11.2" r="2.2" fill="#FFE08A"/>`, '0 0 24 24', 26),
    toolTransfer: svg(`<circle cx="12" cy="12" r="9" stroke="#FA9D3B" stroke-width="1.7"/><path d="M8 10h8l-2-2M16 14H8l2 2" stroke="#FA9D3B" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 26),
    toolVoice: svg(`<rect x="9" y="4" width="6" height="11" rx="3" stroke="currentColor" stroke-width="1.6"/><path d="M6 11a6 6 0 0 0 12 0M12 17v3.5M9 20.5h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolTime: svg(`<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5.2l3.4 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolSystem: svg(`<path d="M4 6h16v11H8l-4 3V6z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9v3.5M12 14.5h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolLink: svg(`<path d="M10 14a4 4 0 0 0 5.6 0l2.8-2.8a4 4 0 0 0-5.6-5.6L11.5 7" stroke="#576B95" stroke-width="1.7" stroke-linecap="round"/><path d="M14 10a4 4 0 0 0-5.6 0L5.6 12.8a4 4 0 1 0 5.6 5.6l1.3-1.4" stroke="#576B95" stroke-width="1.7" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolExport: svg(`<path d="M12 4v11m0 0l-4-4m4 4l4-4" stroke="#07C160" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolBatch: svg(`<rect x="3" y="4" width="8" height="7" rx="1.5" stroke="#07C160" stroke-width="1.6"/><rect x="13" y="4" width="8" height="7" rx="1.5" stroke="#576B95" stroke-width="1.6"/><rect x="3" y="13" width="8" height="7" rx="1.5" stroke="#FA9D3B" stroke-width="1.6"/><path d="M17 13.5v6M14 16.5h6" stroke="#07C160" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolShare: svg(`<circle cx="18" cy="6" r="2.6" stroke="currentColor" stroke-width="1.6"/><circle cx="6" cy="12" r="2.6" stroke="currentColor" stroke-width="1.6"/><circle cx="18" cy="18" r="2.6" stroke="currentColor" stroke-width="1.6"/><path d="M8.3 10.9l7.4-3.8M8.3 13.1l7.4 3.8" stroke="currentColor" stroke-width="1.5"/>`, '0 0 24 24', 24),

    // Plus Dropdown Menu Icons (white)
    menuChat: svg(`<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v9.5a1.5 1.5 0 0 1-1.5 1.5H9l-4.2 3.2A.5.5 0 0 1 4 19.3V5.5z" fill="#FFFFFF"/>`, '0 0 24 24', 20),
    menuGroup: svg(`<circle cx="9" cy="8.5" r="3" fill="#FFFFFF"/><path d="M3.5 18c.5-3 2.5-4.5 5.5-4.5s5 1.5 5.5 4.5" fill="#FFFFFF"/><circle cx="16.5" cy="9.5" r="2.4" fill="#FFFFFF"/><path d="M15.2 14c2.4.2 4.3 1.4 4.8 4" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 20),
    menuOa: svg(`<rect x="4" y="4" width="16" height="16" rx="3" stroke="#FFFFFF" stroke-width="1.8"/><path d="M8 9h8M8 13h5M8 16.5h6.5" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 20),
    menuBatch: svg(`<rect x="4" y="4" width="7" height="7" rx="1.4" fill="#FFFFFF"/><rect x="13" y="4" width="7" height="7" rx="1.4" fill="#FFFFFF" opacity=".8"/><rect x="4" y="13" width="7" height="7" rx="1.4" fill="#FFFFFF" opacity=".8"/><path d="M16.5 13.5v6M13.5 16.5h6" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 20),
    menuOcr: svg(`<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/><path d="M6 12h12" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 20),
    menuVerify: svg(`<path d="M12 3l7 3v5.5c0 4.6-3 8.1-7 9.5-4-1.4-7-4.9-7-9.5V6l7-3z" stroke="#FFFFFF" stroke-width="1.8"/><path d="M9 12l2 2 4-4" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 20),

    // Discover & Me Colorful Icons
    discMoments: svg(`<circle cx="12" cy="12" r="9.5" stroke="#36C559" stroke-width="2" stroke-dasharray="6.5 3.5"/><circle cx="12" cy="12" r="9.5" stroke="#539CF6" stroke-width="2" stroke-dasharray="6.5 3.5" stroke-dashoffset="5"/><circle cx="12" cy="12" r="9.5" stroke="#FA6244" stroke-width="2" stroke-dasharray="6.5 3.5" stroke-dashoffset="10"/><circle cx="12" cy="12" r="3.4" fill="#FFD147"/>`, '0 0 24 24', 22),
    discChannels: svg(`<path d="M12 4.5c2.2 0 4.2 1.1 5.5 3.2-1.8 1-3.3 2.5-4.3 4.3 1 1.8 2.5 3.3 4.3 4.3-1.3 2.1-3.3 3.2-5.5 3.2s-4.2-1.1-5.5-3.2c1.8-1 3.3-2.5 4.3-4.3-1-1.8-2.5-3.3-4.3-4.3 1.3-2.1 3.3-3.2 5.5-3.2z" stroke="#FA9D3B" stroke-width="1.8" stroke-linejoin="round"/>`, '0 0 24 24', 22),
    discLive: svg(`<circle cx="12" cy="12" r="8" stroke="#FA5151" stroke-width="1.8"/><circle cx="12" cy="12" r="3.5" fill="#FA5151"/>`, '0 0 24 24', 22),
    discScan: svg(`<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" stroke="#2D8CF0" stroke-width="1.8" stroke-linecap="round"/><path d="M5 12h14" stroke="#2D8CF0" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 22),
    discTopStories: svg(`<path d="M12 3.5l2.1 5.4 5.9.5-4.5 3.8 1.4 5.8-4.9-3.2-4.9 3.2 1.4-5.8L4 9.4l5.9-.5L12 3.5z" fill="#FA9D3B"/>`, '0 0 24 24', 22),
    discSearch: svg(`<circle cx="10.5" cy="10.5" r="6" stroke="#FA5151" stroke-width="2"/><path d="M15.2 15.2L20 20" stroke="#FA5151" stroke-width="2" stroke-linecap="round"/>`, '0 0 24 24', 22),
    discGames: svg(`<path d="M7 9h10l2.5 7.5a2 2 0 0 1-3.3 2L14 16h-4l-2.2 2.5a2 2 0 0 1-3.3-2L7 9z" stroke="#07C160" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 12v2M8 13h2M15.5 12.5h.01M14.5 13.5h.01" stroke="#07C160" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 22),
    discMini: svg(`<circle cx="12" cy="12" r="8.5" stroke="#7561E8" stroke-width="1.7"/><path d="M10.5 9.2a2.2 2.2 0 1 1 3.5 1.8c-.6.4-.8.8-.8 1.6M12 15.6h.01" stroke="#7561E8" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 22),

    meService: svg(`<rect x="3.5" y="4.5" width="17" height="15" rx="3" fill="#07C160"/><path d="M8.5 12.3l2.4 2.4 4.8-5.1" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 22),
    meFav: svg(`<path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7L12 3.5z" fill="#FA9D3B"/><path d="M12 3.5v8.5m0 0l7.5-4.3M12 12l-7.5-4.3" stroke="#FFFFFF" stroke-width="1.3"/>`, '0 0 24 24', 22),
    meMoments: svg(`<rect x="3.5" y="5" width="17" height="14" rx="2" stroke="#2D8CF0" stroke-width="1.8"/><circle cx="9" cy="9.5" r="1.5" fill="#2D8CF0"/><path d="M4.5 16.5l4.5-4 3.5 3 2.5-2.2 4.5 3.7" stroke="#2D8CF0" stroke-width="1.5" stroke-linejoin="round"/>`, '0 0 24 24', 22),
    meCard: svg(`<rect x="3.5" y="5.5" width="17" height="13" rx="2" stroke="#2D8CF0" stroke-width="1.8"/><path d="M3.5 10h17" stroke="#2D8CF0" stroke-width="1.8"/>`, '0 0 24 24', 22),
    meEmoji: svg(`<circle cx="12" cy="12" r="8.8" stroke="#FA9D3B" stroke-width="1.8"/><circle cx="9.2" cy="10" r="1.1" fill="#FA9D3B"/><circle cx="14.8" cy="10" r="1.1" fill="#FA9D3B"/><path d="M8.5 14a4 4 0 0 0 7 0" stroke="#FA9D3B" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 22),
    meSettings: svg(`<circle cx="12" cy="12" r="3.2" stroke="#2D8CF0" stroke-width="1.8"/><path d="M12 3.5l1.4 2.4 2.8-.2.9 2.6 2.6 1.2-1 2.6 1 2.6-2.6 1.2-.9 2.6-2.8-.2L12 20.5l-1.4-2.4-2.8.2-.9-2.6-2.6-1.2 1-2.6-1-2.6 2.6-1.2.9-2.6 2.8.2L12 3.5z" stroke="#2D8CF0" stroke-width="1.4" stroke-linejoin="round"/>`, '0 0 24 24', 22),
  };

  // Special WeChat Folder & System Square Icons (96x96 SVG data URIs)
  const specialAvatars = {
    subscription: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#4D7AB8"/>
      <rect x="24" y="25" width="48" height="46" rx="6" fill="none" stroke="#FFFFFF" stroke-width="5.5"/>
      <rect x="34" y="37" width="28" height="5.5" rx="2.7" fill="#FFFFFF"/>
      <rect x="34" y="48.5" width="20" height="5.5" rx="2.7" fill="#FFFFFF"/>
      <rect x="34" y="60" width="12" height="4.5" rx="2.2" fill="#FFFFFF" opacity="0.85"/>
    </svg>`),
    serviceNotif: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#F2B233"/>
      <path d="M48 22c-10 0-17 7.5-17 17.5V54l-6 8h46l-6-8V39.5C65 29.5 58 22 48 22z" fill="#FFFFFF"/>
      <path d="M41 65a7 7 0 0 0 14 0" fill="#FFFFFF"/>
    </svg>`),
    fileTransfer: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#2BA245"/>
      <path d="M22 33a5 5 0 0 1 5-5h17l6 7h19a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5V33z" fill="#FFFFFF"/>
      <path d="M35 53h26M54 46l7 7-7 7" stroke="#2BA245" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </svg>`),
    foldedChats: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#5B86D6"/>
      <rect x="24" y="28" width="48" height="10" rx="3" fill="#FFFFFF" opacity="0.65"/>
      <rect x="24" y="43" width="48" height="10" rx="3" fill="#FFFFFF" opacity="0.82"/>
      <rect x="24" y="58" width="48" height="10" rx="3" fill="#FFFFFF"/>
    </svg>`),
    wxTeam: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#3C9EE7"/>
      <path d="M40 28c-10 0-18 6.5-18 14.5 0 4.5 2.5 8.5 6.5 11.2l-1.6 6.2 7.2-3.7c1.9.5 3.9.8 5.9.8 10 0 18-6.5 18-14.5S50 28 40 28z" fill="#FFFFFF"/>
      <path d="M58 43c-8 0-14.5 5.2-14.5 11.5S50 66 58 66c1.6 0 3.2-.2 4.7-.6l5.8 3-1.3-5c3.2-2.2 5.3-5.4 5.3-8.9C72.5 48.2 66 43 58 43z" fill="#E3F2FD"/>
    </svg>`),
    wxSports: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" rx="10" fill="#21C064"/>
      <path d="M26 57l14-14 10 10 18-20" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="69" cy="32" r="5" fill="#FFFFFF"/>
    </svg>`),
    newFriends: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" rx="8" fill="#FA9D3B"/>
      <circle cx="34" cy="30" r="10" fill="#FFFFFF"/>
      <path d="M18 58c1.6-10 8-15 16-15s14.4 5 16 15" fill="#FFFFFF"/>
      <path d="M56 26v16M48 34h16" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`),
    chatOnly: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" rx="8" fill="#FA9D3B"/>
      <circle cx="40" cy="30" r="10" fill="#FFFFFF"/>
      <path d="M24 58c1.6-10 8-15 16-15s14.4 5 16 15" fill="#FFFFFF"/>
    </svg>`),
    groupIcon: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" rx="8" fill="#07C160"/>
      <circle cx="30" cy="31" r="8" fill="#FFFFFF"/>
      <circle cx="51" cy="33" r="7" fill="#E1F7EB"/>
      <path d="M16 56c1.2-8.5 6.5-12.5 14-12.5s12.8 4 14 12.5" fill="#FFFFFF"/>
      <path d="M44 55c1-6.5 4.8-9.5 10.5-9.5 5 0 8.8 3 10 9.5" fill="#E1F7EB"/>
    </svg>`),
    tagIcon: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" rx="8" fill="#2D8CF0"/>
      <path d="M22 26h20l18 18-16 16-18-18V26z" fill="#FFFFFF"/>
      <circle cx="32" cy="35" r="3.5" fill="#2D8CF0"/>
    </svg>`),
    oaIcon: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" rx="8" fill="#2D8CF0"/>
      <circle cx="40" cy="40" r="19" fill="#FFFFFF"/>
      <path d="M31 35a12 12 0 0 1 18 0M35 41a7 7 0 0 1 10 0" stroke="#2D8CF0" stroke-width="3.6" stroke-linecap="round" fill="none"/>
      <circle cx="40" cy="47" r="2.8" fill="#2D8CF0"/>
    </svg>`),
  };

  // Helper: generate crisp stylized SVG avatar
  function makeAvatar(opts) {
    const { bg1, bg2, glyph, text, shape = 'person' } = opts;
    const gid = 'g' + Math.abs((bg1 + bg2 + (text || glyph || '')).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7));
    let inner = '';
    if (shape === 'text') {
      inner = `<text x="50" y="61" font-family="sans-serif" font-size="38" font-weight="600" fill="#FFFFFF" text-anchor="middle">${escapeXml(text || '友')}</text>`;
    } else if (shape === 'person') {
      inner = `<circle cx="50" cy="39" r="16" fill="rgba(255,255,255,0.92)"/>
        <path d="M20 88c2-20 14-31 30-31s28 11 30 31" fill="rgba(255,255,255,0.92)"/>`;
    } else if (shape === 'cat') {
      inner = `<path d="M26 48L24 22l18 12h16l18-12-2 26c0 16-11 27-24 27S26 64 26 48z" fill="#FFFFFF" opacity="0.93"/>
        <circle cx="40" cy="49" r="3.5" fill="${bg1}"/><circle cx="60" cy="49" r="3.5" fill="${bg1}"/>
        <path d="M46 57l4 3.5 4-3.5" stroke="${bg1}" stroke-width="2.5" stroke-linecap="round" fill="none"/>`;
    } else if (shape === 'mountain') {
      inner = `<circle cx="71" cy="27" r="9" fill="#FFE8A3"/>
        <path d="M8 82L34 40l20 28 14-18 24 32z" fill="rgba(255,255,255,0.88)"/>
        <path d="M28 82L54 46l30 36z" fill="rgba(255,255,255,0.45)"/>`;
    } else if (shape === 'logo') {
      inner = `<rect x="23" y="23" width="54" height="54" rx="14" fill="rgba(255,255,255,0.2)"/>
        <text x="50" y="61" font-family="sans-serif" font-size="30" font-weight="700" fill="#FFFFFF" text-anchor="middle">${escapeXml(text || '号')}</text>`;
    } else if (shape === 'coffee') {
      inner = `<rect x="26" y="38" width="38" height="32" rx="8" fill="#FFFFFF" opacity="0.92"/>
        <path d="M64 44h6a7 7 0 0 1 0 14h-6" stroke="#FFFFFF" stroke-width="4" fill="none"/>
        <path d="M38 24c0 4 4 4 4 8M49 21c0 4 4 4 4 8" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.8"/>`;
    } else if (shape === 'star') {
      inner = `<path d="M50 18l9 20 22 2-17 15 5 22-19-11-19 11 5-22-17-15 22-2z" fill="#FFFFFF" opacity="0.92"/>`;
    } else if (shape === 'flower') {
      inner = `<circle cx="50" cy="30" r="12" fill="rgba(255,255,255,0.9)"/><circle cx="69" cy="45" r="12" fill="rgba(255,255,255,0.9)"/>
        <circle cx="62" cy="67" r="12" fill="rgba(255,255,255,0.9)"/><circle cx="38" cy="67" r="12" fill="rgba(255,255,255,0.9)"/>
        <circle cx="31" cy="45" r="12" fill="rgba(255,255,255,0.9)"/><circle cx="50" cy="50" r="10" fill="#FFE082"/>`;
    } else if (shape === 'me') {
      inner = `<circle cx="72" cy="28" r="10" fill="#A5D6A7" opacity="0.5"/>
        <circle cx="50" cy="40" r="16" fill="#FFFFFF" opacity="0.96"/>
        <path d="M19 90c2-21 14-33 31-33s29 12 31 33z" fill="#FFFFFF" opacity="0.94"/>
        <path d="M37 33c3-9 23-9 26 0" stroke="#2E7D32" stroke-width="0" fill="none"/>`;
    }
    return toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
      <rect width="100" height="100" fill="url(#${gid})"/>${inner}</svg>`);
  }

  function escapeXml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // 24 Built-in Stylized Offline Avatars
  const avatarLibrary = [
    { id: 'me_default', name: '默认头像', src: makeAvatar({ bg1: '#43A047', bg2: '#1B5E20', shape: 'me' }) },
    { id: 'av1', name: '青提', src: makeAvatar({ bg1: '#56AB2F', bg2: '#A8E063', shape: 'mountain' }) },
    { id: 'av2', name: '橘猫', src: makeAvatar({ bg1: '#F2994A', bg2: '#F2C94C', shape: 'cat' }) },
    { id: 'av3', name: '晴空', src: makeAvatar({ bg1: '#2F80ED', bg2: '#56CCF2', shape: 'mountain' }) },
    { id: 'av4', name: '樱花', src: makeAvatar({ bg1: '#F093FB', bg2: '#F5576C', shape: 'flower' }) },
    { id: 'av5', name: '咖啡', src: makeAvatar({ bg1: '#8D6E63', bg2: '#D7CCC8', shape: 'coffee' }) },
    { id: 'av6', name: '星夜', src: makeAvatar({ bg1: '#141E30', bg2: '#243B55', shape: 'star' }) },
    { id: 'av7', name: '森系', src: makeAvatar({ bg1: '#11998E', bg2: '#38EF7D', shape: 'person' }) },
    { id: 'av8', name: '暖阳', src: makeAvatar({ bg1: '#FF7E5F', bg2: '#FEB47B', shape: 'person' }) },
    { id: 'av9', name: '雾蓝', src: makeAvatar({ bg1: '#4568DC', bg2: '#B06AB3', shape: 'cat' }) },
    { id: 'av10', name: '桃粉', src: makeAvatar({ bg1: '#FF9A9E', bg2: '#FECFEF', shape: 'flower' }) },
    { id: 'av11', name: '墨灰', src: makeAvatar({ bg1: '#485563', bg2: '#29323C', shape: 'person' }) },
    { id: 'av12', name: '柠檬', src: makeAvatar({ bg1: '#F7971E', bg2: '#FFD200', shape: 'coffee' }) },
    { id: 'av13', name: '王', src: makeAvatar({ bg1: '#2C7BE5', bg2: '#1A56B0', shape: 'text', text: '王' }) },
    { id: 'av14', name: '林', src: makeAvatar({ bg1: '#07A351', bg2: '#057B3C', shape: 'text', text: '林' }) },
    { id: 'av15', name: '陈', src: makeAvatar({ bg1: '#E86A33', bg2: '#C84B1C', shape: 'text', text: '陈' }) },
    { id: 'av16', name: '李', src: makeAvatar({ bg1: '#7E57C2', bg2: '#512DA8', shape: 'text', text: '李' }) },
    { id: 'av17', name: '张', src: makeAvatar({ bg1: '#00ACC1', bg2: '#00838F', shape: 'text', text: '张' }) },
    { id: 'av18', name: '妈', src: makeAvatar({ bg1: '#EC407A', bg2: '#D81B60', shape: 'text', text: '妈' }) },
    { id: 'av19', name: '爸', src: makeAvatar({ bg1: '#546E7A', bg2: '#37474F', shape: 'text', text: '爸' }) },
    { id: 'av20', name: '科技', src: makeAvatar({ bg1: '#0F2027', bg2: '#2C5364', shape: 'logo', text: '科' }) },
    { id: 'av21', name: '财经', src: makeAvatar({ bg1: '#B71C1C', bg2: '#E53935', shape: 'logo', text: '财' }) },
    { id: 'av22', name: '生活', src: makeAvatar({ bg1: '#00897B', bg2: '#4DB6AC', shape: 'logo', text: '活' }) },
    { id: 'av23', name: '日报', src: makeAvatar({ bg1: '#283593', bg2: '#5C6BC0', shape: 'logo', text: '报' }) },
  ];

  // Article Cover Illustrations (offline SVG banners)
  function makeCover(title, bg1, bg2, accent) {
    return toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300">
      <defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
      <rect width="640" height="300" fill="url(#cg)"/>
      <circle cx="540" cy="70" r="110" fill="${accent}" opacity="0.2"/>
      <circle cx="110" cy="240" r="140" fill="#FFFFFF" opacity="0.08"/>
      <rect x="44" y="42" width="64" height="6" rx="3" fill="${accent}" opacity="0.9"/>
      <text x="44" y="96" font-family="sans-serif" font-size="28" font-weight="600" fill="#FFFFFF" opacity="0.88">${escapeXml(title)}</text>
      <path d="M40 240 Q200 180 340 230 T640 190 L640 300 L0 300 Z" fill="rgba(0,0,0,0.16)"/>
    </svg>`);
  }

  function makeInitialAvatar(name, seed = 0) {
    const palettes = [
      ['#2C7BE5', '#1C57B5'], ['#07A351', '#067C3D'], ['#F08A24', '#D16B0E'],
      ['#8E54E9', '#4776E6'], ['#E55353', '#C93838'], ['#00A8B5', '#007C88'],
      ['#5B6E8D', '#3B4B66'], ['#D46B98', '#AD4271']
    ];
    const ch = (name || '友').trim().charAt(0);
    const idx = Math.abs(seed + ch.charCodeAt(0)) % palettes.length;
    return makeAvatar({ bg1: palettes[idx][0], bg2: palettes[idx][1], shape: 'text', text: ch });
  }

  function makePlaceholderPhoto(label = '模拟图片', c1 = '#4E6E81', c2 = '#2E4057') {
    return toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280">
      <defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
      <rect width="420" height="280" fill="url(#pg)"/>
      <circle cx="320" cy="80" r="28" fill="#FFE8A3" opacity="0.9"/>
      <path d="M0 230L120 130l90 80 70-60 140 100v30H0z" fill="rgba(255,255,255,0.22)"/>
      <text x="210" y="252" font-family="sans-serif" font-size="16" fill="rgba(255,255,255,0.85)" text-anchor="middle">${escapeXml(label)}</text>
    </svg>`);
  }

  return {
    icons,
    specialAvatars,
    avatarLibrary,
    makeAvatar,
    makeInitialAvatar,
    makeCover,
    makePlaceholderPhoto,
    getAvatarById: (id) => (avatarLibrary.find((a) => a.id === id) || avatarLibrary[0]).src,
  };
})();
