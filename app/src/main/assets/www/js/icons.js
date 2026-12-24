/* Hand-Crafted Authentic WeChat 8.0 Vector SVG Icon System & Illustrated Avatar Library
 * 100% original clean SVG geometry modeled faithfully after WeChat 8.0 / WeUI visual specs.
 */
window.WxIcons = (function () {
  const svg = (paths, vb = '0 0 24 24', sz = 24) =>
    `<svg viewBox="${vb}" width="${sz}" height="${sz}" fill="none" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;

  const toDataUri = (markup) =>
    'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup.trim());

  function escapeXml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Build authentic 8-blade WeChat Moments camera shutter ring SVG
  function buildMomentsShutterSvg(sz = 22) {
    // 8 angled shutter blades clipped inside an annulus, separated by crisp white tangent gaps
    const colors = [
      '#FA5151', // top: red
      '#FF8F1F', // top-right: orange
      '#FFC300', // right: yellow
      '#91D300', // bottom-right: lime
      '#07C160', // bottom: green
      '#10AEFF', // bottom-left: cyan-blue
      '#2782D7', // left: royal blue
      '#F2557E'  // top-left: rose-red
    ];
    let blades = '';
    for (let i = 0; i < 8; i++) {
      const a1 = (i * 45 - 112.5) * Math.PI / 180;
      const a2 = ((i + 1) * 45 - 112.5) * Math.PI / 180;
      const x1 = (12 + 11 * Math.cos(a1)).toFixed(2);
      const y1 = (12 + 11 * Math.sin(a1)).toFixed(2);
      const x2 = (12 + 11 * Math.cos(a2)).toFixed(2);
      const y2 = (12 + 11 * Math.sin(a2)).toFixed(2);
      blades += `<path d="M12 12 L${x1} ${y1} A11 11 0 0 1 ${x2} ${y2} Z" fill="${colors[i]}"/>`;
    }
    // Tangent shutter gap lines offset slightly from center to create authentic overlapping camera iris blades
    let gaps = '';
    for (let i = 0; i < 8; i++) {
      const ang = i * 45;
      gaps += `<line x1="12" y1="8.7" x2="22.5" y2="6.2" stroke="#FFFFFF" stroke-width="1.35" transform="rotate(${ang} 12 12)"/>`;
    }
    return `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id="wx_mom_clip"><circle cx="12" cy="12" r="9.4"/></clipPath>
      </defs>
      <g clip-path="url(#wx_mom_clip)">
        ${blades}
        ${gaps}
      </g>
      <circle cx="12" cy="12" r="3.45" fill="#FFFFFF"/>
    </svg>`;
  }

  const icons = {
    // Top AppBar & Navigation Icons (WeUI exact stroke proportions)
    search: svg(`<path fill-rule="evenodd" clip-rule="evenodd" d="M10.6 4.5a6.1 6.1 0 1 0 3.88 10.81l4.18 4.19 1.06-1.06-4.19-4.18A6.1 6.1 0 0 0 10.6 4.5zm-4.6 6.1a4.6 4.6 0 1 1 9.2 0 4.6 4.6 0 0 1-9.2 0z" fill="currentColor"/>`, '0 0 24 24', 22),
    plusCircle: svg(`<circle cx="12" cy="12" r="9.1" stroke="currentColor" stroke-width="1.45"/><path d="M12 7.5v9M7.5 12h9" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>`, '0 0 24 24', 22),
    back: svg(`<path d="M15.2 19.2L8.3 12.3a.45.45 0 0 1 0-.64L15.2 4.8" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 23),
    more: svg(`<circle cx="5.5" cy="12" r="1.55" fill="currentColor"/><circle cx="12" cy="12" r="1.55" fill="currentColor"/><circle cx="18.5" cy="12" r="1.55" fill="currentColor"/>`, '0 0 24 24', 22),
    arrowRight: svg(`<path d="M9.2 6.5l5.4 5.4a.2.2 0 0 1 0 .28l-5.4 5.4" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 16),
    chevronDown: svg(`<path d="M7.5 9.8l4.5 4.5 4.5-4.5" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 15),
    chevronUp: svg(`<path d="M7.5 14.2l4.5-4.5 4.5 4.5" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 15),
    muteBell: svg(`<path d="M16.8 14.2V10a4.8 4.8 0 0 0-7.6-3.9M7.2 9.4v4.8L5.6 16h10.8M10.3 18.6a1.8 1.8 0 0 0 3.4 0" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.2 4.2l15.6 15.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>`, '0 0 24 24', 14),
    pinnedFoldIcon: svg(`<path d="M5 7.5h14M5 12h14M5 16.5h9" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/><path d="M16.5 17.5l2-2 2 2" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 15),
    qrMini: svg(`<path d="M4 4h6.5v6.5H4V4zm1.5 1.5v3.5h3.5V5.5H5.5zM13.5 4H20v6.5h-6.5V4zm1.5 1.5v3.5h3.5V5.5H15zM4 13.5h6.5V20H4v-6.5zm1.5 1.5v3.5h3.5V15H5.5zM13.5 13.5h2.2v2.2h-2.2v-2.2zm4.3 0H20v2.2h-2.2v-2.2zM15.7 15.7h2.1v2.1h-2.1v-2.1zm-2.2 2.1h2.2V20h-2.2v-2.2zm4.3 0H20V20h-2.2v-2.2z" fill="currentColor"/>`, '0 0 24 24', 16),
    camera: svg(`<path d="M3.5 7.8h3.2l1.6-2.3h7.4l1.6 2.3h3.2c.7 0 1.3.6 1.3 1.3v9.4c0 .7-.6 1.3-1.3 1.3H3.5c-.7 0-1.3-.6-1.3-1.3V9.1c0-.7.6-1.3 1.3-1.3z" stroke="currentColor" stroke-width="1.55"/><circle cx="12" cy="13.5" r="3.2" stroke="currentColor" stroke-width="1.55"/>`, '0 0 24 24', 22),

    // ---------------- BOTTOM 4 NAVIGATION TABS (Authentic WeChat 8.0) ----------------
    // 1. 微信 (Single clean rounded speech bubble with bottom-left tail, NO inner dots!)
    tabChats: svg(`<path d="M12 4.3c-5.05 0-9.1 3.36-9.1 7.5 0 2.28 1.24 4.32 3.2 5.7-.24 1.05-.68 2.25-.9 2.74a.22.22 0 0 0 .3.29c.78-.34 2.15-.98 3.16-1.48 1.06.3 2.18.45 3.34.45 5.05 0 9.1-3.36 9.1-7.5S17.05 4.3 12 4.3z" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>`, '0 0 24 24', 25),
    tabChatsActive: svg(`<path d="M12 4.1c-5.18 0-9.35 3.44-9.35 7.7 0 2.36 1.28 4.46 3.3 5.88-.26 1.1-.72 2.32-.95 2.83a.24.24 0 0 0 .32.31c.82-.36 2.24-1.02 3.28-1.54 1.08.31 2.22.47 3.4.47 5.18 0 9.35-3.44 9.35-7.7S17.18 4.1 12 4.1z" fill="currentColor"/>`, '0 0 24 24', 25),

    // 2. 通讯录 (Address book with 3 left spine notches + person bust inside)
    tabContacts: svg(`<rect x="5.8" y="3.6" width="13.8" height="16.8" rx="1.8" stroke="currentColor" stroke-width="1.45"/><path d="M3.8 7.6h2M3.8 12h2M3.8 16.4h2" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><circle cx="12.7" cy="9.7" r="2.35" stroke="currentColor" stroke-width="1.35"/><path d="M9.1 16.4c.42-2.05 1.85-3.1 3.6-3.1s3.18 1.05 3.6 3.1" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/>`, '0 0 24 24', 25),
    tabContactsActive: svg(`<path d="M3.8 7.6h1.8M3.8 12h1.8M3.8 16.4h1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path fill-rule="evenodd" clip-rule="evenodd" d="M7.5 3.3h10.4a2 2 0 0 1 2 2v13.4a2 2 0 0 1-2 2H7.5a2 2 0 0 1-2-2V5.3a2 2 0 0 1 2-2zm5.2 4a2.45 2.45 0 1 0 0 4.9 2.45 2.45 0 0 0 0-4.9zm-3.85 9.3c.38-2.1 1.9-3.2 3.85-3.2s3.47 1.1 3.85 3.2a.45.45 0 0 1-.44.54H9.29a.45.45 0 0 1-.44-.54z" fill="currentColor"/>`, '0 0 24 24', 25),

    // 3. 发现 (Compass circle + 45° diamond needle with center pivot)
    tabDiscover: svg(`<circle cx="12" cy="12" r="8.7" stroke="currentColor" stroke-width="1.45"/><path d="M15.45 8.55l-1.92 4.98-4.98 1.92 1.92-4.98 4.98-1.92z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/>`, '0 0 24 24', 25),
    tabDiscoverActive: svg(`<path fill-rule="evenodd" clip-rule="evenodd" d="M12 2.9a9.1 9.1 0 1 0 0 18.2 9.1 9.1 0 0 0 0-18.2zm3.78 5.32l-2.12 5.44-5.44 2.12 2.12-5.44 5.44-2.12zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" fill="currentColor"/>`, '0 0 24 24', 25),

    // 4. 我 (Smooth head circle + closed rounded-base shoulder bust)
    tabMe: svg(`<circle cx="12" cy="7.9" r="3.6" stroke="currentColor" stroke-width="1.45"/><path d="M5.3 18.7c0-3.35 2.88-5.45 6.7-5.45s6.7 2.1 6.7 5.45c0 .58-.45 1-1.05 1H6.35c-.6 0-1.05-.42-1.05-1z" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/>`, '0 0 24 24', 25),
    tabMeActive: svg(`<circle cx="12" cy="7.8" r="3.85" fill="currentColor"/><path d="M5.0 18.8c0-3.55 3.0-5.7 7.0-5.7s7.0 2.15 7.0 5.7c0 .65-.5 1.1-1.15 1.1H6.15c-.65 0-1.15-.45-1.15-1.1z" fill="currentColor"/>`, '0 0 24 24', 25),

    // ---------------- CHAT INPUT BAR ICONS (Authentic WeChat 8.0) ----------------
    // Left voice icon: circle with rightward 3-wave speaker arcs (NO bottom smile!)
    voiceBtn: svg(`<circle cx="12" cy="12" r="9.4" stroke="currentColor" stroke-width="1.45"/><circle cx="8.3" cy="12" r="1.05" fill="currentColor"/><path d="M10.9 9.7a3.25 3.25 0 0 1 0 4.6" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/><path d="M13.6 7.5a6.35 6.35 0 0 1 0 9.0" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>`, '0 0 24 24', 28),
    keyboardBtn: svg(`<circle cx="12" cy="12" r="9.4" stroke="currentColor" stroke-width="1.45"/><rect x="7.2" y="8.6" width="1.7" height="1.7" rx=".35" fill="currentColor"/><rect x="10.1" y="8.6" width="1.7" height="1.7" rx=".35" fill="currentColor"/><rect x="13.0" y="8.6" width="1.7" height="1.7" rx=".35" fill="currentColor"/><rect x="15.1" y="8.6" width="1.7" height="1.7" rx=".35" fill="currentColor"/><rect x="7.2" y="11.5" width="1.7" height="1.7" rx=".35" fill="currentColor"/><rect x="10.1" y="11.5" width="1.7" height="1.7" rx=".35" fill="currentColor"/><rect x="13.0" y="11.5" width="1.7" height="1.7" rx=".35" fill="currentColor"/><rect x="15.1" y="11.5" width="1.7" height="1.7" rx=".35" fill="currentColor"/><rect x="8.6" y="14.7" width="6.8" height="1.5" rx=".5" fill="currentColor"/>`, '0 0 24 24', 28),
    emojiBtn: svg(`<circle cx="12" cy="12" r="9.4" stroke="currentColor" stroke-width="1.45"/><ellipse cx="9.1" cy="10.1" rx="1.05" ry="1.25" fill="currentColor"/><ellipse cx="14.9" cy="10.1" rx="1.05" ry="1.25" fill="currentColor"/><path d="M8.1 13.7a4.3 4.3 0 0 0 7.8 0" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>`, '0 0 24 24', 28),
    plusBarBtn: svg(`<circle cx="12" cy="12" r="9.4" stroke="currentColor" stroke-width="1.45"/><path d="M12 7.3v9.4M7.3 12h9.4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>`, '0 0 24 24', 28),

    // Voice wave inside chat bubble
    voiceWave: svg(`<circle cx="5.2" cy="12" r="1.25" fill="#181818"/><path d="M8.4 9.2a4.0 4.0 0 0 1 0 5.6" stroke="#181818" stroke-width="1.65" stroke-linecap="round"/><path d="M11.6 6.7a7.5 7.5 0 0 1 0 10.6" stroke="#181818" stroke-width="1.65" stroke-linecap="round"/>`, '0 0 18 24', 17),

    // ---------------- RED PACKET & TRANSFER BUBBLE ICONS (WeChat 8.0) ----------------
    redPacketIcon: svg(`<rect x="2" y="1.5" width="28" height="33" rx="3.8" fill="#E84E36"/><path d="M2 1.5h28v11.5c-4.2 3.8-8.9 5.7-14 5.7S6.2 16.8 2 13V1.5z" fill="#F25D44"/><path d="M2 12.6c4.2 3.9 8.9 5.8 14 5.8s9.8-1.9 14-5.8" stroke="#FAD689" stroke-width="1.4" fill="none"/><circle cx="16" cy="18" r="4.8" fill="#F8D585"/><text x="16" y="20.6" font-family="sans-serif" font-size="7.4" font-weight="700" fill="#C93F2B" text-anchor="middle">¥</text>`, '0 0 32 36', 34),
    transferIcon: svg(`<circle cx="18" cy="18" r="15.5" stroke="#FFFFFF" stroke-width="1.8"/><path d="M11.2 14.8h13.6l-3.4-3.4M24.8 21.2H11.2l3.4 3.4" stroke="#FFFFFF" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 36 36', 36),
    transferDoneIcon: svg(`<circle cx="18" cy="18" r="15.5" stroke="#FFFFFF" stroke-width="1.8"/><path d="M11.8 18.4l4.3 4.3 8.5-8.8" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 36 36', 36),

    // ---------------- LONG-PRESS MESSAGE DARK POPUP ICONS (Monochrome White SVGs — NO EMOJIS!) ----------------
    ctxCopy: svg(`<rect x="8.5" y="7.5" width="10.5" height="12" rx="1.4" stroke="#FFFFFF" stroke-width="1.5"/><path d="M15.5 7.5V6a1.4 1.4 0 0 0-1.4-1.4H6.4A1.4 1.4 0 0 0 5 6v10.5a1.4 1.4 0 0 0 1.4 1.4h2.1" stroke="#FFFFFF" stroke-width="1.5"/>`, '0 0 24 24', 20),
    ctxEdit: svg(`<path d="M15.8 4.8l3.4 3.4-9.8 9.8H6v-3.4l9.8-9.8z" stroke="#FFFFFF" stroke-width="1.5" stroke-linejoin="round"/><path d="M5 20h14" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>`, '0 0 24 24', 20),
    ctxSwap: svg(`<path d="M6.5 9h11l-2.8-2.8M17.5 15h-11l2.8 2.8" stroke="#FFFFFF" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 20),
    ctxQuote: svg(`<path d="M6 7.5h12M6 12h9M6 16.5h6" stroke="#FFFFFF" stroke-width="1.55" stroke-linecap="round"/><path d="M16 14.5l3 2-3 2" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 20),
    ctxUp: svg(`<path d="M12 18.5v-13M7.2 10.2L12 5.4l4.8 4.8" stroke="#FFFFFF" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 20),
    ctxDown: svg(`<path d="M12 5.5v13M7.2 13.8L12 18.6l4.8-4.8" stroke="#FFFFFF" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 20),
    ctxRecall: svg(`<path d="M8.5 8.2L5 11.7l3.5 3.5" stroke="#FFFFFF" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 11.7h8.8a4.5 4.5 0 1 1 0 9H11" stroke="#FFFFFF" stroke-width="1.55" stroke-linecap="round"/>`, '0 0 24 24', 20),
    ctxDelete: svg(`<path d="M5 7h14M9.5 7V5.2c0-.5.4-.9.9-.9h3.2c.5 0 .9.4.9.9V7M7.2 7l.7 11.4c.05.9.8 1.6 1.7 1.6h4.8c.9 0 1.65-.7 1.7-1.6L16.8 7M10.2 10.5v6M13.8 10.5v6" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>`, '0 0 24 24', 20),

    // ---------------- CHAT '+' DRAWER TOOL ICONS (Clean Filled/Outlined Monochrome WeChat 8.0 Style) ----------------
    toolAlbum: svg(`<rect x="3.2" y="4.8" width="17.6" height="14.4" rx="2.2" fill="#2B2B2B"/><circle cx="8.4" cy="9.4" r="1.5" fill="#FFFFFF"/><path d="M4.6 17.2l4.8-4.6 3.5 3.2 2.7-2.4 3.8 3.8H4.6z" fill="#FFFFFF"/>`, '0 0 24 24', 26),
    toolCamera: svg(`<path d="M4.2 7.5h3l1.5-2h6.6l1.5 2h3a1.6 1.6 0 0 1 1.6 1.6v8.8a1.6 1.6 0 0 1-1.6 1.6H4.2a1.6 1.6 0 0 1-1.6-1.6V9.1a1.6 1.6 0 0 1 1.6-1.6z" fill="#2B2B2B"/><circle cx="12" cy="13.2" r="3.1" fill="#FFFFFF"/><circle cx="12" cy="13.2" r="1.7" fill="#2B2B2B"/>`, '0 0 24 24', 26),
    toolRedPacket: svg(`<rect x="5" y="3.2" width="14" height="17.6" rx="2.2" fill="#2B2B2B"/><path d="M5 8.5c2.2 2.1 4.5 3.1 7 3.1s4.8-1 7-3.1" stroke="#FFFFFF" stroke-width="1.4" fill="none"/><circle cx="12" cy="11.6" r="2.1" fill="#FFFFFF"/>`, '0 0 24 24', 26),
    toolTransfer: svg(`<circle cx="12" cy="12" r="9.2" fill="#2B2B2B"/><path d="M8.2 10.2h7.6l-2-2M15.8 13.8H8.2l2 2" stroke="#FFFFFF" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 26),
    toolVoice: svg(`<rect x="9.2" y="3.8" width="5.6" height="10.4" rx="2.8" fill="#2B2B2B"/><path d="M6.4 11.2a5.6 5.6 0 0 0 11.2 0M12 16.8v3.4M9.2 20.2h5.6" stroke="#2B2B2B" stroke-width="1.75" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolSpeaker: svg(`<circle cx="9.5" cy="8.5" r="3.2" fill="#2B2B2B"/><path d="M4.2 18.8c.5-2.9 2.6-4.4 5.3-4.4s4.8 1.5 5.3 4.4H4.2z" fill="#2B2B2B"/><path d="M16 9.5h4.5l-1.5-1.5M20.5 13H16l1.5 1.5" stroke="#2B2B2B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 26),
    toolOcr: svg(`<path d="M4.5 8.5V6a1.5 1.5 0 0 1 1.5-1.5h2.5M15.5 4.5H18A1.5 1.5 0 0 1 19.5 6v2.5M19.5 15.5V18a1.5 1.5 0 0 1-1.5 1.5h-2.5M8.5 19.5H6A1.5 1.5 0 0 1 4.5 18v-2.5" stroke="#2B2B2B" stroke-width="1.85" stroke-linecap="round"/><path d="M7.2 12h9.6" stroke="#2B2B2B" stroke-width="1.85" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolTime: svg(`<circle cx="12" cy="12" r="8.8" stroke="#2B2B2B" stroke-width="1.8"/><path d="M12 7.4v4.8l3.2 2" stroke="#2B2B2B" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolSystem: svg(`<path d="M4.2 5.5h15.6a1.2 1.2 0 0 1 1.2 1.2v9.6a1.2 1.2 0 0 1-1.2 1.2H8.6L4.2 20.5v-15z" fill="#2B2B2B"/><path d="M8.5 10.2h7M8.5 13.4h4.5" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolLink: svg(`<rect x="4" y="4" width="16" height="16" rx="2.5" fill="#2B2B2B"/><path d="M8 9h8M8 12.5h8M8 16h5" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolBatch: svg(`<rect x="3.8" y="3.8" width="7.2" height="7.2" rx="1.6" fill="#2B2B2B"/><rect x="13" y="3.8" width="7.2" height="7.2" rx="1.6" fill="#2B2B2B"/><rect x="3.8" y="13" width="7.2" height="7.2" rx="1.6" fill="#2B2B2B"/><path d="M16.6 13.4v6.4M13.4 16.6h6.4" stroke="#2B2B2B" stroke-width="1.9" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolExport: svg(`<path d="M12 4.2v10.6m0 0l-3.6-3.6m3.6 3.6l3.6-3.6" stroke="#2B2B2B" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/><path d="M4.5 15.8v2.8c0 .7.6 1.3 1.3 1.3h12.4c.7 0 1.3-.6 1.3-1.3v-2.8" stroke="#2B2B2B" stroke-width="1.85" stroke-linecap="round"/>`, '0 0 24 24', 26),
    toolShare: svg(`<path d="M14.5 6.2l4.8 4.6-4.8 4.6V12.4c-4.5 0-7.6 1.6-9.8 5.2.8-5.2 4.1-8.4 9.8-8.8V6.2z" fill="#2B2B2B"/>`, '0 0 24 24', 26),

    // ---------------- TOP-RIGHT '+' POPOVER MENU ICONS (Authentic WeChat White Filled) ----------------
    menuGroup: svg(`<path d="M12 4.2c-4.9 0-8.8 3.2-8.8 7.2 0 2.1 1.1 4 2.9 5.3L5.3 19.6l3.4-1.7c1 .3 2.1.5 3.3.5 4.9 0 8.8-3.2 8.8-7.2S16.9 4.2 12 4.2z" fill="#FFFFFF"/>`, '0 0 24 24', 20),
    menuAddFriend: svg(`<circle cx="10" cy="8.2" r="3.4" fill="#FFFFFF"/><path d="M3.8 18.8c.5-3.3 2.9-5.1 6.2-5.1s5.7 1.8 6.2 5.1c.08.5-.3.9-.8.9H4.6c-.5 0-.88-.4-.8-.9z" fill="#FFFFFF"/><path d="M18.6 8.2v5.2M16 10.8h5.2" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round"/>`, '0 0 24 24', 20),
    menuOa: svg(`<circle cx="12" cy="7.8" r="3.3" fill="#FFFFFF"/><path d="M5.2 19.2c.5-3.3 3.1-5.1 6.8-5.1s6.3 1.8 6.8 5.1H5.2z" fill="#FFFFFF"/><path d="M12 13.8l-1.1 3.1 1.1 1.2 1.1-1.2-1.1-3.1z" fill="#4C4C4C"/>`, '0 0 24 24', 20),
    menuScan: svg(`<path d="M4.5 8.5V5.8A1.3 1.3 0 0 1 5.8 4.5h2.7M15.5 4.5h2.7a1.3 1.3 0 0 1 1.3 1.3v2.7M19.5 15.5v2.7a1.3 1.3 0 0 1-1.3 1.3h-2.7M8.5 19.5H5.8a1.3 1.3 0 0 1-1.3-1.3v-2.7" stroke="#FFFFFF" stroke-width="1.85" stroke-linecap="round"/><path d="M4.5 12h15" stroke="#FFFFFF" stroke-width="1.85" stroke-linecap="round"/>`, '0 0 24 24', 20),
    menuBatch: svg(`<rect x="4" y="4" width="6.8" height="6.8" rx="1.4" fill="#FFFFFF"/><rect x="13.2" y="4" width="6.8" height="6.8" rx="1.4" fill="#FFFFFF"/><rect x="4" y="13.2" width="6.8" height="6.8" rx="1.4" fill="#FFFFFF"/><path d="M16.6 13.5v6.2M13.5 16.6h6.2" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>`, '0 0 24 24', 20),
    menuPay: svg(`<path fill-rule="evenodd" clip-rule="evenodd" d="M12 4.5c-4.8 0-8.6 3.2-8.6 7.2 0 2.2 1.2 4.2 3.1 5.5l-.7 2.5 2.9-1.4c1 .3 2.1.4 3.3.4 4.8 0 8.6-3.2 8.6-7.2 0-1.1-.3-2.1-.8-3l-7.5 5.4a.8.8 0 0 1-1.05-.12l-2.4-2.6a.7.7 0 0 1 .98-.98l1.95 1.5L18.4 7a9.4 9.4 0 0 0-6.4-2.5z" fill="#FFFFFF"/>`, '0 0 24 24', 20),

    // ---------------- DISCOVER TAB (发现页 — 100% Authentic WeChat 8.0 Icons!) ----------------
    // 1. 朋友圈: 8-blade colorful camera shutter wheel
    discMoments: buildMomentsShutterSvg(22),

    // 2. 视频号: Tilted orange butterfly / Möbius ribbon (#FA9D3B)
    discChannels: svg(`<g transform="rotate(-12 12 12)">
      <path d="M4.6 8.2C4.6 6.2 6.8 5.4 8.5 6.8L15.8 13.0C17.4 14.3 19.4 13.5 19.4 11.5V9.3C19.4 7.3 17.4 6.5 15.8 7.8L8.5 14.0C6.8 15.4 4.6 14.6 4.6 12.6V8.2Z" stroke="#FA9D3B" stroke-width="1.85" stroke-linejoin="round"/>
    </g>`, '0 0 24 24', 22),

    // 3. 直播: Coral-red center dot + symmetrical inner & outer broadcast wave arcs (#FA5151)
    discLive: svg(`<circle cx="12" cy="12" r="2.15" fill="#FA5151"/>
      <path d="M8.3 8.8a5.0 5.0 0 0 0 0 6.4M15.7 8.8a5.0 5.0 0 0 1 0 6.4" stroke="#FA5151" stroke-width="1.65" stroke-linecap="round"/>
      <path d="M5.6 6.3a8.6 8.6 0 0 0 0 11.4M18.4 6.3a8.6 8.6 0 0 1 0 11.4" stroke="#FA5151" stroke-width="1.65" stroke-linecap="round"/>`, '0 0 24 24', 22),

    // 4. 扫一扫: Clean blue viewfinder brackets + horizontal scan bar (#3D83E6)
    discScan: svg(`<path d="M4.4 8.6V6.1A1.7 1.7 0 0 1 6.1 4.4h2.5M15.4 4.4h2.5a1.7 1.7 0 0 1 1.7 1.7v2.5M19.6 15.4v2.5a1.7 1.7 0 0 1-1.7 1.7h-2.5M8.6 19.6H6.1a1.7 1.7 0 0 1-1.7-1.7v-2.5" stroke="#3D83E6" stroke-width="1.75" stroke-linecap="round"/><path d="M4.4 12h15.2" stroke="#3D83E6" stroke-width="1.75" stroke-linecap="round"/>`, '0 0 24 24', 22),

    // 5. 摇一摇: Tilted blue smartphone with vibration motion curves (#3D83E6)
    discShake: svg(`<g transform="rotate(-28 12 12)">
      <rect x="8.1" y="5.0" width="7.8" height="14.0" rx="1.5" stroke="#3D83E6" stroke-width="1.65"/>
      <line x1="10.7" y1="7.2" x2="13.3" y2="7.2" stroke="#3D83E6" stroke-width="1.3" stroke-linecap="round"/>
      <circle cx="12" cy="16.5" r="0.85" fill="#3D83E6"/>
    </g>
    <path d="M4.6 8.8c-.7-2 .2-4.1 2.1-4.9M19.4 15.2c.7 2-.2 4.1-2.1 4.9" stroke="#3D83E6" stroke-width="1.55" stroke-linecap="round"/>`, '0 0 24 24', 22),

    // 6. 看一看: Warm golden-amber 6-petal geometric flower (#F6B93B)
    discTopStories: svg(`<g stroke="#F6B532" stroke-width="1.55" fill="none">
      <ellipse cx="12" cy="12" rx="3.4" ry="8.8"/>
      <ellipse cx="12" cy="12" rx="3.4" ry="8.8" transform="rotate(60 12 12)"/>
      <ellipse cx="12" cy="12" rx="3.4" ry="8.8" transform="rotate(120 12 12)"/>
    </g>
    <circle cx="12" cy="12" r="2.2" fill="#FFFFFF"/>`, '0 0 24 24', 22),

    // 7. 搜一搜: Iconic coral-red 6-spoke WeChat Search spark-wand (#FA5151)
    discSearch: svg(`<g stroke="#FA5151" stroke-width="1.85" stroke-linecap="round">
      <line x1="10.8" y1="4.0" x2="10.8" y2="9.0"/>
      <line x1="10.8" y1="12.6" x2="10.8" y2="17.6"/>
      <line x1="4.9" y1="7.4" x2="9.2" y2="9.9"/>
      <line x1="16.7" y1="7.4" x2="12.4" y2="9.9"/>
      <line x1="9.2" y1="11.7" x2="4.9" y2="14.2"/>
      <line x1="12.4" y1="11.7" x2="19.6" y2="18.9"/>
    </g>`, '0 0 24 24', 22),

    // 8. 附近: Clean blue map location pin (#3D83E6)
    discNearby: svg(`<path d="M12 20.4s6.4-5.2 6.4-10.1a6.4 6.4 0 1 0-12.8 0c0 4.9 6.4 10.1 6.4 10.1z" stroke="#3D83E6" stroke-width="1.65" stroke-linejoin="round"/><circle cx="12" cy="10.2" r="2.3" stroke="#3D83E6" stroke-width="1.55"/>`, '0 0 24 24', 22),

    // 9. 游戏: 4-color geometric diamond prism (#07C160, #10AEFF, #FFC300, #FA5151)
    discGames: svg(`<path d="M12 3.2L17.5 8.7L12 12L6.5 8.7Z" fill="#FFC300"/>
      <path d="M17.5 8.7L20.8 14.2L12 20.6L12 12Z" fill="#10AEFF"/>
      <path d="M6.5 8.7L12 12L12 20.6L3.2 14.2Z" fill="#FA5151"/>
      <path d="M6.5 8.7L12 6.4L17.5 8.7L12 12Z" fill="#07C160"/>`, '0 0 24 24', 22),

    // 10. 小程序: Exact tangent-continuous WeChat Mini Program S-emblem (#6467E8)
    discMini: svg(`<g transform="rotate(-45 12 12)">
      <path d="M7.9 7.9A4.1 4.1 0 1 1 12 12A4.1 4.1 0 1 0 16.1 16.1" stroke="#6467E8" stroke-width="2.0" stroke-linecap="round"/>
    </g>`, '0 0 24 24', 22),

    // ---------------- ME TAB (我页面 — 100% Authentic WeChat 8.0 Icons!) ----------------
    // 1. 服务 (WeChat Pay green outlined speech-bubble with sweeping checkmark #07C160)
    meService: svg(`<path d="M19.3 9.4c.5.9.8 1.9.8 3 0 4.0-3.9 7.2-8.7 7.2-1.1 0-2.2-.16-3.2-.46l-2.9 1.4.72-2.45C4.2 16.8 3.0 14.8 3.0 12.4c0-4.0 3.9-7.2 8.7-7.2 2.4 0 4.6.8 6.2 2.1" stroke="#07C160" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M8.3 12.1l2.4 2.5L20.4 7.3" stroke="#07C160" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 22),

    // 2. 收藏 (Tricolor 3D isometric cube: Top Yellow #FFC300, Left Red #FA5151, Right Blue #3D83E6)
    meFav: svg(`<path d="M12 3.3L19.8 7.8L12 12.2L4.2 7.8Z" fill="#FFC300"/>
      <path d="M4.2 7.8L12 12.2V20.9L4.2 16.4Z" fill="#FA5151"/>
      <path d="M19.8 7.8L19.8 16.4L12 20.9V12.2Z" fill="#3D83E6"/>
      <path d="M4.2 7.8L12 12.2L19.8 7.8M12 12.2V20.9" stroke="#FFFFFF" stroke-width="1.15" stroke-linejoin="round"/>`, '0 0 24 24', 22),

    // 3. 朋友圈 (Me -> Album: Blue landscape picture frame #3D83E6)
    meMoments: svg(`<rect x="3.5" y="4.8" width="17" height="14.4" rx="2" stroke="#3D83E6" stroke-width="1.65"/>
      <circle cx="15.8" cy="9.0" r="1.35" fill="#3D83E6"/>
      <path d="M3.8 16.8l4.8-4.8 3.8 3.5 2.4-2.1 5.4 4.2" stroke="#3D83E6" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>`, '0 0 24 24', 22),

    // 4. 卡包 (Colorful stacked cards peeking out of blue card wallet)
    meCard: svg(`<rect x="5.6" y="4.2" width="12.8" height="6" rx="1.4" fill="#FFC300"/>
      <rect x="4.6" y="6.2" width="14.8" height="6" rx="1.5" fill="#07C160"/>
      <path d="M3.4 9.6A1.6 1.6 0 0 1 5 8h14a1.6 1.6 0 0 1 1.6 1.6v8.2a1.8 1.8 0 0 1-1.8 1.8H5.2a1.8 1.8 0 0 1-1.8-1.8V9.6z" fill="#3D83E6"/>
      <path d="M9.4 8c0 1.4 1.15 2.5 2.6 2.5S14.6 9.4 14.6 8" fill="#07C160"/>`, '0 0 24 24', 22),

    // 5. 表情 (Warm amber smiley face #EDA150)
    meEmoji: svg(`<circle cx="12" cy="12" r="8.7" stroke="#EDA150" stroke-width="1.65"/>
      <ellipse cx="9.2" cy="10.2" rx="1.0" ry="1.25" fill="#EDA150"/>
      <ellipse cx="14.8" cy="10.2" rx="1.0" ry="1.25" fill="#EDA150"/>
      <path d="M8.3 13.8a4.2 4.2 0 0 0 7.4 0" stroke="#EDA150" stroke-width="1.6" stroke-linecap="round"/>`, '0 0 24 24', 22),

    // 6. 设置 (WeChat 8.0 signature rounded hexagonal nut #3D83E6)
    meSettings: svg(`<path d="M11.1 3.7a1.8 1.8 0 0 1 1.8 0l5.8 3.35a1.8 1.8 0 0 1 .9 1.56v6.78a1.8 1.8 0 0 1-.9 1.56l-5.8 3.35a1.8 1.8 0 0 1-1.8 0l-5.8-3.35a1.8 1.8 0 0 1-.9-1.56V8.61a1.8 1.8 0 0 1 .9-1.56l5.8-3.35z" stroke="#3D83E6" stroke-width="1.65"/>
      <circle cx="12" cy="12" r="3.0" stroke="#3D83E6" stroke-width="1.65"/>`, '0 0 24 24', 22),

    // 7. 插件 / 模拟工坊 (WeChat Lab Erlenmeyer flask #FA9D3B / #07C160)
    mePluginLab: svg(`<path d="M9.5 4.2h5M10.4 4.2v4.6L5.5 17.3A1.7 1.7 0 0 0 7.0 19.8h10.0a1.7 1.7 0 0 0 1.5-2.5L13.6 8.8V4.2" stroke="#07C160" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.6 14.8h8.8" stroke="#07C160" stroke-width="1.5" stroke-linecap="round"/>`, '0 0 24 24', 22),
  };

  // ---------------- SPECIAL WECHAT SYSTEM & CONTACTS SQUARE BADGES (96x96) ----------------
  const specialAvatars = {
    // 订阅号消息: Blue rounded square + authentic white folded newspaper/article card
    subscription: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" fill="#2782D7"/>
      <path d="M22 31a4 4 0 0 1 4-4h4v44h-4a4 4 0 0 1-4-4V31z" fill="#A9CCF2"/>
      <rect x="30" y="23" width="44" height="50" rx="4" fill="#FFFFFF"/>
      <rect x="38" y="33" width="16" height="12" rx="2" fill="#2782D7"/>
      <rect x="58" y="34" width="9" height="4" rx="1.5" fill="#7FB3E8"/>
      <rect x="58" y="41" width="9" height="4" rx="1.5" fill="#7FB3E8"/>
      <rect x="38" y="51" width="29" height="4.2" rx="2" fill="#2782D7"/>
      <rect x="38" y="60" width="21" height="4.2" rx="2" fill="#7FB3E8"/>
    </svg>`),

    // 服务通知: Warm amber-orange square + graceful white notification bell
    serviceNotif: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" fill="#FA9D3B"/>
      <circle cx="48" cy="22" r="4" fill="#FFFFFF"/>
      <path d="M48 25c-11.5 0-19 8.2-19 19.5v10.2l-5.5 6.3a2.2 2.2 0 0 0 1.7 3.6h45.6a2.2 2.2 0 0 0 1.7-3.6L67 54.7V44.5C67 33.2 59.5 25 48 25z" fill="#FFFFFF"/>
      <path d="M41.5 68a6.8 6.8 0 0 0 13 0h-13z" fill="#FFFFFF"/>
    </svg>`),

    // 文件传输助手: WeChat green square + white folder with opposing transfer arrows ⇄
    fileTransfer: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" fill="#2BA245"/>
      <path d="M20 30a5 5 0 0 1 5-5h16l6 6.5h24a5 5 0 0 1 5 5v31a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5V30z" fill="#FFFFFF"/>
      <path d="M35 48.5h25l-5.5-5.5M61 57.5H36l5.5 5.5" stroke="#2BA245" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </svg>`),

    // 折叠的聊天: Cool light-slate container with stacked chat-bubble archive icon (NOT hamburger bars!)
    foldedChats: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" fill="#EEF1F6"/>
      <rect x="27" y="23" width="42" height="10" rx="3" fill="#9BB2D1"/>
      <rect x="23" y="31" width="50" height="12" rx="3.5" fill="#7696C4"/>
      <rect x="19" y="40" width="58" height="33" rx="6" fill="#4D7AB8"/>
      <path d="M39 54h18" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`),

    // 微信团队: Authentic WeChat green square + two overlapping speech bubbles WITH eyes
    wxTeam: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <rect width="96" height="96" fill="#07C160"/>
      <path d="M39 24c-12.2 0-22 8.1-22 18.2 0 5.5 3 10.4 7.7 13.8l-2 6.8 7.8-4c2.7.9 5.5 1.4 8.5 1.4 12.2 0 22-8.1 22-18S51.2 24 39 24z" fill="#FFFFFF"/>
      <circle cx="31.5" cy="39" r="2.7" fill="#07C160"/>
      <circle cx="46.5" cy="39" r="2.7" fill="#07C160"/>
      <path d="M59 42c-10.2 0-18.5 6.7-18.5 15s8.3 15 18.5 15c2.4 0 4.8-.4 7-1.1l6.4 3.3-1.7-5.6c4.2-2.8 6.8-6.9 6.8-11.6 0-8.3-8.3-15-18.5-15z" fill="#FFFFFF" stroke="#07C160" stroke-width="2.6"/>
      <circle cx="53" cy="54.5" r="2.3" fill="#07C160"/>
      <circle cx="65" cy="54.5" r="2.3" fill="#07C160"/>
    </svg>`),

    // 微信运动: Vibrant green gradient + dynamic white running figure & circular step ring
    wxSports: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <defs><linearGradient id="wxs" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22D56E"/><stop offset="100%" stop-color="#07B354"/></linearGradient></defs>
      <rect width="96" height="96" fill="url(#wxs)"/>
      <circle cx="48" cy="48" r="29" stroke="rgba(255,255,255,0.32)" stroke-width="5" fill="none"/>
      <path d="M48 19A29 29 0 1 1 21 58" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="55" cy="33" r="5" fill="#FFFFFF"/>
      <path d="M36 45l10-4 7 6 9-3M47 43l-4 12 9 7v10M43 55l-10 8" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </svg>`),

    // 通讯录 1: 新的朋友
    newFriends: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="#FA9D3B"/>
      <circle cx="34" cy="29" r="10.5" fill="#FFFFFF"/>
      <path d="M16 58c0-9.8 7.8-15.5 18-15.5S52 48.2 52 58c0 1.4-1 2.4-2.4 2.4H18.4C17 60.4 16 59.4 16 58z" fill="#FFFFFF"/>
      <path d="M58 25v16M50 33h16" stroke="#FFFFFF" stroke-width="4.2" stroke-linecap="round"/>
    </svg>`),

    // 通讯录 2: 仅聊天的朋友 (Person + hollow mini speech bubble)
    chatOnly: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="#FA9D3B"/>
      <circle cx="35" cy="29" r="10.5" fill="#FFFFFF"/>
      <path d="M17 58c0-9.8 7.8-15.5 18-15.5 4.3 0 8.1 1.1 11.1 3.1a13 13 0 0 0-2.1 7.2c0 2.8.9 5.3 2.4 7.4H19.4C18 60.2 17 59.3 17 58z" fill="#FFFFFF"/>
      <path d="M56 42c-5.2 0-9.4 3.4-9.4 7.6 0 2.1 1.1 4 2.8 5.3l-.7 2.8 3-1.4c1.3.5 2.8.8 4.3.8 5.2 0 9.4-3.4 9.4-7.5S61.2 42 56 42z" fill="#FFFFFF"/>
    </svg>`),

    // 通讯录 3: 群聊
    groupIcon: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="#07C160"/>
      <circle cx="51" cy="31" r="8.2" fill="rgba(255,255,255,0.78)"/>
      <path d="M40 55.5c.8-7.4 5.4-11.4 12.2-11.4 6.8 0 11.8 4.1 12.4 11.4.1 1-.7 1.8-1.7 1.8H40z" fill="rgba(255,255,255,0.78)"/>
      <circle cx="32" cy="29.5" r="9.8" fill="#FFFFFF"/>
      <path d="M15 57.8c0-9.2 7.2-14.5 17-14.5s17 5.3 17 14.5c0 1.2-.9 2.1-2.1 2.1H17.1c-1.2 0-2.1-.9-2.1-2.1z" fill="#FFFFFF" stroke="#07C160" stroke-width="1.8"/>
    </svg>`),

    // 通讯录 4: 标签
    tagIcon: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="#2782D7"/>
      <path d="M21 24a4 4 0 0 1 4-4h16.5a4 4 0 0 1 2.8 1.2l17.5 17.5a4 4 0 0 1 0 5.6L46.3 59.8a4 4 0 0 1-5.6 0L23.2 42.3A4 4 0 0 1 22 39.5V24z" fill="#FFFFFF"/>
      <circle cx="32" cy="31" r="3.8" fill="#2782D7"/>
    </svg>`),

    // 通讯录 5: 公众号 (Authentic WeChat Official Account silhouette with collar & tie)
    oaIcon: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <rect width="80" height="80" fill="#2782D7"/>
      <circle cx="40" cy="28" r="10.5" fill="#FFFFFF"/>
      <path d="M20 58.2c0-10.2 8.5-16.2 20-16.2s20 6 20 16.2c0 1.3-1 2.3-2.3 2.3H22.3c-1.3 0-2.3-1-2.3-2.3z" fill="#FFFFFF"/>
      <path d="M40 43.5l-3.2 9.5 3.2 3.8 3.2-3.8-3.2-9.5z" fill="#2782D7"/>
    </svg>`),
  };

  // ---------------- 24 RICH ILLUSTRATED REALISTIC-STYLE AVATARS (People, Pets, Scenery, Brands) ----------------
  const avatarLibrary = [
    // 0: me_default — Young guy in hoodie & headphones against soft sky gradient
    {
      id: 'me_default', name: '白卫衣少年',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="m0" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8EC5FC"/><stop offset="100%" stop-color="#E0C3FC"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#m0)"/>
        <circle cx="96" cy="24" r="14" fill="rgba(255,255,255,0.35)"/>
        <path d="M22 120c4-25 18-38 38-38s34 13 38 38H22z" fill="#FFFFFF"/>
        <path d="M44 84l16 14 16-14" stroke="#CBD5E1" stroke-width="3" fill="none"/>
        <rect x="52" y="68" width="16" height="16" rx="6" fill="#FAD2B8"/>
        <circle cx="60" cy="50" r="22" fill="#FFE0C8"/>
        <path d="M37 48c0-15 10-25 24-25 13 0 23 9 23 24-3-6-8-10-15-11-5 4-13 6-22 5-4 1-7 4-10 7z" fill="#2D3748"/>
        <circle cx="52" cy="52" r="2.2" fill="#1A202C"/><circle cx="68" cy="52" r="2.2" fill="#1A202C"/>
        <path d="M55 61c3 2.5 7 2.5 10 0" stroke="#C07A60" stroke-width="2" stroke-linecap="round" fill="none"/>
      </svg>`)
    },
    // 1: av1 — Scenic pine mountains at golden sunrise
    {
      id: 'av1', name: '日照金山',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="s1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2C3E50"/><stop offset="55%" stop-color="#FD746C"/><stop offset="100%" stop-color="#FF9068"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#s1)"/>
        <circle cx="84" cy="40" r="15" fill="#FFF3B0"/>
        <path d="M0 95L38 48l28 34 22-24 32 37v25H0z" fill="#354F6B"/>
        <path d="M38 48l12 15-8 2-4-5-5 6-6-3z" fill="#FFE6B3"/>
        <path d="M0 104L26 70l28 24 32-30 34 40v16H0z" fill="#1D2D44"/>
      </svg>`)
    },
    // 2: av2 — Cute fluffy orange tabby cat portrait
    {
      id: 'av2', name: '橘猫团子',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#FFF3E2"/>
        <path d="M26 56L22 22l26 16h24l26-16-4 34c0 22-15 36-34 36S26 78 26 56z" fill="#F59E42"/>
        <path d="M27 29l15 10-12 7zM93 29L78 39l12 7z" fill="#FBCFE8"/>
        <path d="M54 38v10M60 36v12M66 38v10" stroke="#C96A1B" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="60" cy="73" rx="22" ry="16" fill="#FFFDF9"/>
        <circle cx="45" cy="58" r="4.5" fill="#2D241E"/><circle cx="75" cy="58" r="4.5" fill="#2D241E"/>
        <circle cx="43.5" cy="56.5" r="1.5" fill="#FFF"/><circle cx="73.5" cy="56.5" r="1.5" fill="#FFF"/>
        <polygon points="57,66 63,66 60,70" fill="#F27289"/>
        <path d="M53 73q3.5 4 7 0q3.5 4 7 0" stroke="#6B4C35" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <ellipse cx="36" cy="66" rx="5" ry="3" fill="#FCA5A5" opacity="0.6"/><ellipse cx="84" cy="66" rx="5" ry="3" fill="#FCA5A5" opacity="0.6"/>
      </svg>`)
    },
    // 3: av3 — Cool guy with baseball cap & sky backdrop (阿明 / 弟弟)
    {
      id: 'av3', name: '晴空少年',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#D8F0FA"/>
        <path d="M20 120c5-25 18-37 40-37s35 12 40 37z" fill="#2B6CB0"/>
        <circle cx="60" cy="53" r="21" fill="#FCD7B6"/>
        <path d="M37 46c2-14 11-22 24-22s21 8 22 22H37z" fill="#1E40AF"/>
        <path d="M34 45h55c3 0 4 4 0 5H34z" fill="#1D4ED8"/>
        <circle cx="53" cy="55" r="2.2" fill="#1E293B"/><circle cx="69" cy="55" r="2.2" fill="#1E293B"/>
        <path d="M56 64c3 2.5 7 2.5 10 0" stroke="#B4694E" stroke-width="2" stroke-linecap="round" fill="none"/>
      </svg>`)
    },
    // 4: av4 — Sweet girl portrait with bob hair & blush (陈小雨 / 表姐)
    {
      id: 'av4', name: '甜系女孩',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#FDE8EE"/>
        <path d="M33 48c0-18 11-28 27-28s27 10 27 28v24c0 6-5 10-11 10H44c-6 0-11-4-11-10V48z" fill="#3B282A"/>
        <path d="M24 120c5-24 18-35 36-35s31 11 36 35z" fill="#F472B6"/>
        <path d="M48 85c4 6 20 6 24 0" fill="#FFF"/>
        <rect x="53" y="69" width="14" height="16" rx="6" fill="#FFE2CC"/>
        <circle cx="60" cy="52" r="20" fill="#FFE5D0"/>
        <path d="M39 48c2-13 12-20 22-20 11 0 19 7 21 20-6-5-12-7-20-6-7 1-16 3-23 6z" fill="#3B282A"/>
        <circle cx="52" cy="54" r="2.3" fill="#271C19"/><circle cx="68" cy="54" r="2.3" fill="#271C19"/>
        <ellipse cx="46" cy="60" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.7"/><ellipse cx="74" cy="60" rx="4" ry="2.2" fill="#FDA4AF" opacity="0.7"/>
        <path d="M56 63q4 3.5 8 0" stroke="#D96B6B" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>`)
    },
    // 5: av5 — Cozy latte art coffee cup on warm table
    {
      id: 'av5', name: '拿铁时光',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#DCC7B2"/>
        <circle cx="60" cy="62" r="40" fill="#F5EFEA"/>
        <path d="M92 54h9a9 9 0 0 1 0 18h-9" stroke="#FFFFFF" stroke-width="6" fill="none"/>
        <circle cx="60" cy="62" r="30" fill="#FFFFFF"/>
        <circle cx="60" cy="62" r="25" fill="#9C6644"/>
        <path d="M60 72c-9-6-12-14-6-18 4-3 6 1 6 3 0-2 2-6 6-3 6 4 3 12-6 18z" fill="#F3E5D8"/>
      </svg>`)
    },
    // 6: av6 — Starry night tent & crescent moon
    {
      id: 'av6', name: '星空露营',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="n6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0F172A"/><stop offset="100%" stop-color="#1E3A5F"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#n6)"/>
        <path d="M84 22a11 11 0 1 0 12 15 9 9 0 1 1-12-15z" fill="#FDE047"/>
        <circle cx="28" cy="28" r="1.5" fill="#FFF"/><circle cx="52" cy="20" r="1.2" fill="#FFF"/><circle cx="38" cy="44" r="1" fill="#FFF"/>
        <path d="M0 94c35-10 85-10 120 0v26H0z" fill="#122438"/>
        <polygon points="60,56 34,94 86,94" fill="#F59E0B"/>
        <polygon points="60,56 50,94 70,94" fill="#FDE68A"/>
      </svg>`)
    },
    // 7: av7 — Designer girl with glasses & beret (设计-小林)
    {
      id: 'av7', name: '文艺画师',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#D1FAE5"/>
        <path d="M23 120c5-24 18-35 37-35s32 11 37 35z" fill="#059669"/>
        <circle cx="60" cy="55" r="20" fill="#FFE4CE"/>
        <ellipse cx="60" cy="34" rx="26" ry="10" fill="#B45309" transform="rotate(-8 60 34)"/>
        <circle cx="52" cy="55" r="6" stroke="#374151" stroke-width="2" fill="none"/>
        <circle cx="68" cy="55" r="6" stroke="#374151" stroke-width="2" fill="none"/>
        <line x1="58" y1="55" x2="62" y2="55" stroke="#374151" stroke-width="2"/>
        <circle cx="52" cy="55" r="1.8" fill="#1F2937"/><circle cx="68" cy="55" r="1.8" fill="#1F2937"/>
        <path d="M56 65q4 3 8 0" stroke="#C26D53" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>`)
    },
    // 8: av8 — Cute Shiba Inu puppy portrait
    {
      id: 'av8', name: '柴犬旺财',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#FEF3C7"/>
        <path d="M28 54L24 20l25 16h22l25-16-4 34c0 22-14 37-32 37S28 76 28 54z" fill="#E08E3C"/>
        <path d="M32 62c0-10 8-14 14-8 4 4 8 4 14 4s10 0 14-4c6-6 14-2 14 8 0 18-13 29-28 29S32 80 32 62z" fill="#FFFBEB"/>
        <circle cx="47" cy="49" r="3.5" fill="#FFFBEB"/><circle cx="73" cy="49" r="3.5" fill="#FFFBEB"/>
        <circle cx="46" cy="57" r="4" fill="#1F2937"/><circle cx="74" cy="57" r="4" fill="#1F2937"/>
        <ellipse cx="60" cy="67" rx="4.5" ry="3.2" fill="#1F2937"/>
        <path d="M53 74q7 6 14 0" stroke="#1F2937" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </svg>`)
    },
    // 9: av9 — Ocean sunset & sailboat
    {
      id: 'av9', name: '橘子海风',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="sea9" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF7E5F"/><stop offset="60%" stop-color="#FEB47B"/><stop offset="60.1%" stop-color="#2B5876"/><stop offset="100%" stop-color="#1A365D"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#sea9)"/>
        <circle cx="60" cy="56" r="18" fill="#FFF3C4"/>
        <rect x="0" y="72" width="120" height="48" fill="#1E4E79"/>
        <ellipse cx="60" cy="78" rx="18" ry="2.2" fill="#FFE8A3" opacity="0.7"/>
        <ellipse cx="60" cy="86" rx="12" ry="1.8" fill="#FFE8A3" opacity="0.5"/>
        <polygon points="62,42 62,69 78,69" fill="#1E293B"/>
        <polygon points="59,48 59,69 47,69" fill="#334155"/>
        <path d="M44 70h36l-5 5H49z" fill="#0F172A"/>
      </svg>`)
    },
    // 10: av10 — Fashion girl with ponytail (UI-小林 / 琳琳)
    {
      id: 'av10', name: '元气马尾',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#EDE9FE"/>
        <circle cx="84" cy="44" r="14" fill="#4A2C2A"/>
        <path d="M24 120c5-24 18-35 36-35s31 11 36 35z" fill="#8B5CF6"/>
        <circle cx="60" cy="53" r="20" fill="#FFE4CE"/>
        <path d="M40 50c1-14 10-22 21-22s20 8 20 21c-7-6-15-8-23-7-7 1-13 4-18 8z" fill="#4A2C2A"/>
        <circle cx="53" cy="55" r="2.2" fill="#1F2937"/><circle cx="68" cy="55" r="2.2" fill="#1F2937"/>
        <path d="M56 63q4 3.5 8 0" stroke="#D96B6B" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>`)
    },
    // 11: av11 — Executive / Director in suit, tie & glasses (林总监 / 张总)
    {
      id: 'av11', name: '职场精英',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#CBD5E1"/>
        <path d="M20 120c4-26 18-38 40-38s36 12 40 38z" fill="#1E293B"/>
        <polygon points="50,82 60,108 70,82" fill="#FFFFFF"/>
        <polygon points="60,86 56,106 60,114 64,106" fill="#2563EB"/>
        <rect x="53" y="68" width="14" height="15" rx="5" fill="#F5CBA7"/>
        <circle cx="60" cy="50" r="20" fill="#F8D5B8"/>
        <path d="M40 46c0-14 9-22 21-22 11 0 19 7 20 20-5-5-11-8-19-8-8 0-15 4-22 10z" fill="#1F2937"/>
        <rect x="45" y="48" width="12" height="8" rx="2" stroke="#334155" stroke-width="2" fill="none"/>
        <rect x="63" y="48" width="12" height="8" rx="2" stroke="#334155" stroke-width="2" fill="none"/>
        <line x1="57" y1="52" x2="63" y2="52" stroke="#334155" stroke-width="2"/>
        <path d="M55 62c3 1.8 7 1.8 10 0" stroke="#A8644D" stroke-width="2" stroke-linecap="round" fill="none"/>
      </svg>`)
    },
    // 12: av12 — Fresh botanical lemon & leaves
    {
      id: 'av12', name: '夏日青柠',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#ECFCCB"/>
        <path d="M58 26c12-10 26-6 26-6s-2 15-14 22z" fill="#16A34A"/>
        <ellipse cx="58" cy="68" rx="28" ry="24" fill="#FACC15" transform="rotate(-18 58 68)"/>
        <circle cx="48" cy="62" r="2" fill="#EAB308"/><circle cx="64" cy="72" r="2" fill="#EAB308"/><circle cx="56" cy="78" r="2" fill="#EAB308"/>
      </svg>`)
    },
    // 13: av13 — Tech guy in hoodie with laptop sticker vibe (产品-阿凯)
    {
      id: 'av13', name: '极客青年',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#DBEAFE"/>
        <path d="M22 120c5-25 18-37 38-37s33 12 38 37z" fill="#2563EB"/>
        <circle cx="60" cy="51" r="20" fill="#FAD4B8"/>
        <path d="M39 48c1-14 10-23 22-23s20 9 20 22c-6-6-13-8-21-8s-15 3-21 9z" fill="#1E293B"/>
        <circle cx="53" cy="53" r="2.2" fill="#0F172A"/><circle cx="67" cy="53" r="2.2" fill="#0F172A"/>
        <path d="M55 62c3 2.5 7 2.5 10 0" stroke="#B0684E" stroke-width="2" stroke-linecap="round" fill="none"/>
      </svg>`)
    },
    // 14: av14 — Smiling woman in mint cardigan (运营-思琪)
    {
      id: 'av14', name: '薄荷女生',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#E0F2FE"/>
        <path d="M32 48c0-17 11-27 28-27s28 10 28 27v34H32V48z" fill="#432818"/>
        <path d="M23 120c5-24 18-35 37-35s32 11 37 35z" fill="#10B981"/>
        <circle cx="60" cy="52" r="19.5" fill="#FFE4CC"/>
        <path d="M40 46c3-12 12-18 21-18s18 6 20 18c-8-4-14-6-21-6s-13 2-20 6z" fill="#432818"/>
        <circle cx="53" cy="54" r="2.1" fill="#1F2937"/><circle cx="67" cy="54" r="2.1" fill="#1F2937"/>
        <path d="M56 62q4 3.5 8 0" stroke="#D96B6B" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>`)
    },
    // 15: av15 — Beard developer guy in plaid/orange shirt (后端-大陈)
    {
      id: 'av15', name: '暖橙大叔',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#FFEDD5"/>
        <path d="M22 120c4-25 18-37 38-37s34 12 38 37z" fill="#EA580C"/>
        <circle cx="60" cy="51" r="20.5" fill="#F5CBA7"/>
        <path d="M40 45c1-13 9-21 20-21s19 8 20 21c-6-5-13-7-20-7s-14 2-20 7z" fill="#27272A"/>
        <circle cx="53" cy="52" r="2.2" fill="#18181B"/><circle cx="67" cy="52" r="2.2" fill="#18181B"/>
        <path d="M48 61c3 7 21 7 24 0" stroke="#3F3F46" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      </svg>`)
    },
    // 16: av16 — Cute chubby panda chewing bamboo
    {
      id: 'av16', name: '国宝滚滚',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#DCFCE7"/>
        <circle cx="33" cy="34" r="12" fill="#1F2937"/><circle cx="87" cy="34" r="12" fill="#1F2937"/>
        <circle cx="60" cy="62" r="34" fill="#FFFFFF"/>
        <ellipse cx="45" cy="58" rx="9" ry="11" transform="rotate(-18 45 58)" fill="#1F2937"/>
        <ellipse cx="75" cy="58" rx="9" ry="11" transform="rotate(18 75 58)" fill="#1F2937"/>
        <circle cx="46" cy="56" r="2.8" fill="#FFF"/><circle cx="74" cy="56" r="2.8" fill="#FFF"/>
        <ellipse cx="60" cy="69" rx="4.5" ry="3" fill="#1F2937"/>
        <path d="M54 75q6 5 12 0" stroke="#1F2937" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      </svg>`)
    },
    // 17: av17 — Sporty guy with headband (前端-子轩)
    {
      id: 'av17', name: '运动达人',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#CCFBF1"/>
        <path d="M22 120c5-25 18-37 38-37s33 12 38 37z" fill="#0D9488"/>
        <circle cx="60" cy="52" r="20" fill="#FAD4B6"/>
        <path d="M40 44c2-13 10-20 20-20s18 7 20 20z" fill="#1F2937"/>
        <rect x="40" y="40" width="40" height="6" rx="2" fill="#EF4444"/>
        <circle cx="53" cy="54" r="2.2" fill="#111827"/><circle cx="67" cy="54" r="2.2" fill="#111827"/>
        <path d="M55 63q5 3.5 10 0" stroke="#B4694E" stroke-width="2" fill="none" stroke-linecap="round"/>
      </svg>`)
    },
    // 18: av18 — Blooming pink lotus pond (Classic Chinese Mom's favorite WeChat avatar! 花开富贵)
    {
      id: 'av18', name: '荷塘清韵',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="lot18" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#E0F7FA"/><stop offset="100%" stop-color="#80CBC4"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#lot18)"/>
        <ellipse cx="60" cy="92" rx="44" ry="15" fill="#2E7D32"/>
        <path d="M60 28c10 14 12 32 0 46-12-14-10-32 0-46z" fill="#F48FB1"/>
        <path d="M60 74c-16-8-26-24-20-40 11 8 18 22 20 40z" fill="#F06292"/>
        <path d="M60 74c16-8 26-24 20-40-11 8-18 22-20 40z" fill="#F06292"/>
        <path d="M60 75c-22-2-36-15-34-30 14 4 26 15 34 30z" fill="#F8BBD0"/>
        <path d="M60 75c22-2 36-15 34-30-14 4-26 15-34 30z" fill="#F8BBD0"/>
        <circle cx="60" cy="68" r="6" fill="#FFD54F"/>
      </svg>`)
    },
    // 19: av19 — Traditional ink-wash misty mountains & flying birds (Classic Chinese Dad's WeChat avatar!)
    {
      id: 'av19', name: '远山如黛',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#F4F1EA"/>
        <circle cx="84" cy="34" r="13" fill="#D9534F" opacity="0.85"/>
        <path d="M0 84L30 52l26 24 28-32 36 40v36H0z" fill="#8FA3B0" opacity="0.65"/>
        <path d="M0 98L24 72l30 20 34-28 32 34v22H0z" fill="#3D5A6C"/>
        <path d="M36 32q4-4 8 0q4-4 8 0" stroke="#333" stroke-width="1.6" fill="none"/>
        <path d="M50 24q3-3 6 0q3-3 6 0" stroke="#333" stroke-width="1.4" fill="none"/>
      </svg>`)
    },
    // 20: av20 — Tech Official Account Logo (极客晨报)
    {
      id: 'av20', name: '科技标识',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs><linearGradient id="b20" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0F2027"/><stop offset="100%" stop-color="#2C5364"/></linearGradient></defs>
        <rect width="120" height="120" fill="url(#b20)"/>
        <polygon points="60,24 90,41 90,79 60,96 30,79 30,41" stroke="#38BDF8" stroke-width="5" fill="none"/>
        <circle cx="60" cy="60" r="12" fill="#38BDF8"/>
        <line x1="60" y1="24" x2="60" y2="48" stroke="#38BDF8" stroke-width="4"/>
        <line x1="90" y1="79" x2="70" y2="66" stroke="#38BDF8" stroke-width="4"/>
        <line x1="30" y1="79" x2="50" y2="66" stroke="#38BDF8" stroke-width="4"/>
      </svg>`)
    },
    // 21: av21 — Finance Official Account Logo (早安财经观察)
    {
      id: 'av21', name: '财经标识',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#991B1B"/>
        <rect x="30" y="64" width="12" height="28" rx="3" fill="#FDE68A"/>
        <rect x="49" y="48" width="12" height="44" rx="3" fill="#FCD34D"/>
        <rect x="68" y="34" width="12" height="58" rx="3" fill="#FBBF24"/>
        <path d="M28 54l22-16 16 6 24-20" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </svg>`)
    },
    // 22: av22 — City Lifestyle Official Account Logo (城市漫游指南)
    {
      id: 'av22', name: '城市漫游',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#0F766E"/>
        <circle cx="84" cy="34" r="10" fill="#FDE047"/>
        <rect x="26" y="52" width="20" height="44" rx="2" fill="#99F6E4"/>
        <rect x="48" y="36" width="24" height="60" rx="2" fill="#FFFFFF"/>
        <rect x="74" y="60" width="20" height="36" rx="2" fill="#5EEAD4"/>
        <rect x="54" y="44" width="5" height="5" fill="#0F766E"/><rect x="63" y="44" width="5" height="5" fill="#0F766E"/>
        <rect x="54" y="55" width="5" height="5" fill="#0F766E"/><rect x="63" y="55" width="5" height="5" fill="#0F766E"/>
      </svg>`)
    },
    // 23: av23 — Photography Studio Official Account Logo (影像创作室)
    {
      id: 'av23', name: '影像标识',
      src: toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#1E1B4B"/>
        <rect x="26" y="38" width="68" height="48" rx="10" stroke="#A5B4FC" stroke-width="5" fill="none"/>
        <path d="M44 38l5-8h22l5 8" stroke="#A5B4FC" stroke-width="5" stroke-linejoin="round" fill="none"/>
        <circle cx="60" cy="62" r="14" stroke="#818CF8" stroke-width="5" fill="none"/>
        <circle cx="82" cy="48" r="3.5" fill="#F472B6"/>
      </svg>`)
    },
  ];

  // Article Cover Illustrations (offline rich editorial banners)
  function makeCover(title, bg1, bg2, accent) {
    return toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300">
      <defs><linearGradient id="cg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
      <rect width="640" height="300" fill="url(#cg)"/>
      <circle cx="530" cy="74" r="115" fill="${accent}" opacity="0.18"/>
      <circle cx="130" cy="235" r="135" fill="#FFFFFF" opacity="0.08"/>
      <path d="M360 220L460 110l75 75 55-50 50 65v100H360z" fill="rgba(255,255,255,0.1)"/>
      <rect x="44" y="46" width="52" height="5" rx="2.5" fill="${accent}" opacity="0.92"/>
      <text x="44" y="96" font-family="sans-serif" font-size="26" font-weight="600" fill="#FFFFFF" opacity="0.92">${escapeXml(title)}</text>
      <path d="M0 245 Q190 190 350 235 T640 195 L640 300 L0 300 Z" fill="rgba(0,0,0,0.18)"/>
    </svg>`);
  }

  // Deterministic illustrated avatar selection for dynamic members (never ugly single-letter DingTalk blocks!)
  function makeInitialAvatar(name, seed = 0) {
    const pool = avatarLibrary.slice(1, 20);
    const s = String(name || '友');
    let h = seed;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return pool[Math.abs(h) % pool.length].src;
  }

  function makeAvatar(opts) {
    const { bg1 = '#1E3C72', bg2 = '#2A5298', text = '号' } = opts || {};
    return toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <defs><linearGradient id="oa_g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
      <rect width="100" height="100" fill="url(#oa_g)"/>
      <circle cx="50" cy="50" r="32" stroke="rgba(255,255,255,0.3)" stroke-width="3" fill="rgba(255,255,255,0.1)"/>
      <text x="50" y="61" font-family="sans-serif" font-size="31" font-weight="700" fill="#FFFFFF" text-anchor="middle">${escapeXml(text)}</text>
    </svg>`);
  }

  function makePlaceholderPhoto(label = '图片', c1 = '#3B6998', c2 = '#1F3A60') {
    return toDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 280">
      <defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
      <rect width="420" height="280" fill="url(#pg)"/>
      <circle cx="326" cy="76" r="26" fill="#FFE8A3" opacity="0.9"/>
      <path d="M0 225L125 122l92 80 72-58 131 96v40H0z" fill="rgba(255,255,255,0.22)"/>
      <text x="210" y="252" font-family="sans-serif" font-size="15" fill="rgba(255,255,255,0.88)" text-anchor="middle">${escapeXml(label)}</text>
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
