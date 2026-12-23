(() => {
  'use strict';

  const STORAGE_KEY = 'wa_mimic_studio_v3';
  const WA_DOODLE_DARK_URL = (window.__WA_REMOTE_ASSETS__ && window.__WA_REMOTE_ASSETS__.doodleDarkUrl) || '';
  let cachedLightDoodleUrl = null;

  const CHAT_COLOR_THEMES = {
    green:    { darkOut: [0, 92, 75],   oledOut: [1, 79, 64],   lightOut: [217, 253, 211], accent: '#00a884', gradDark: ['#071e1b', '#0d2e28', '#09151a'], gradLight: ['#e2f3e6', '#efeae2', '#d7ece1'] },
    ocean:    { darkOut: [15, 76, 129], oledOut: [12, 62, 108], lightOut: [214, 236, 255], accent: '#0284c7', gradDark: ['#071829', '#0d2a45', '#09141f'], gradLight: ['#dceeff', '#edf5fc', '#d1e5f7'] },
    lavender: { darkOut: [67, 50, 125], oledOut: [56, 40, 106], lightOut: [232, 225, 255], accent: '#7c3aed', gradDark: ['#130d26', '#211642', '#0d0c18'], gradLight: ['#ece7ff', '#f4f0ff', '#e2d9ff'] },
    rose:     { darkOut: [107, 33, 70], oledOut: [90, 26, 58],  lightOut: [255, 224, 238], accent: '#db2777', gradDark: ['#220c18', '#381327', '#130b11'], gradLight: ['#ffe8f2', '#fff1f7', '#fbdce9'] },
    amber:    { darkOut: [108, 59, 20], oledOut: [92, 49, 15],  lightOut: [255, 236, 214], accent: '#d97706', gradDark: ['#211408', '#36200d', '#14100c'], gradLight: ['#fff1e0', '#faf3eb', '#fae4cb'] },
    mono:     { darkOut: [46, 53, 61],  oledOut: [38, 43, 49],  lightOut: [229, 231, 235], accent: '#64748b', gradDark: ['#111418', '#1c2128', '#0c0f13'], gradLight: ['#eceef2', '#f4f5f7', '#e3e6eb'] }
  };

  function isDarkAppearance(t = state.waTheme) {
    return t === 'dark' || t === 'oled' || t === 'dark-glass';
  }
  function isGlassAppearance(t = state.waTheme) {
    return t === 'dark-glass' || t === 'light-glass';
  }

  function getResolvedTheme() {
    const mode = state.waTheme || 'dark';
    const isDark = isDarkAppearance(mode);
    const isGlass = isGlassAppearance(mode);
    const isOled = mode === 'oled';
    const isWeb = state.previewMode === 'web';
    const isIos = !isWeb && state.mobileOS === 'ios';
    const isModernHdr = !isWeb && !isIos && state.androidHeader === 'modern';
    const ct = CHAT_COLOR_THEMES[state.chatColorTheme] || CHAT_COLOR_THEMES.green;
    const ga = Math.max(0.35, Math.min(0.88, (state.glassOpacity ?? 60) / 100));
    const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

    const inRgb = isDark ? (isOled || isIos ? [28, 28, 30] : [32, 44, 51]) : [255, 255, 255];
    const outRgb = isDark ? (isOled ? ct.oledOut : ct.darkOut) : ct.lightOut;

    const inBg = isGlass ? rgba(inRgb, Math.min(0.88, ga + (isDark ? 0 : 0.1))) : `rgb(${inRgb.join(',')})`;
    const outBg = isGlass ? rgba(outRgb, Math.min(0.90, ga + 0.06)) : `rgb(${outRgb.join(',')})`;

    let bg = isDark ? (isOled ? '#000000' : '#0b141a') : '#efeae2';
    let bgGrad = 'none';
    let gradStops = null;
    if (state.wallpaper.type === 'aurora' || (isGlass && state.wallpaper.type === 'doodle')) {
      gradStops = isDark
        ? [ct.gradDark[1], '#0b1726', ct.gradDark[0]]
        : [ct.gradLight[0], '#f8fafc', ct.gradLight[2]];
      bgGrad = `linear-gradient(145deg, ${gradStops[0]} 0%, ${gradStops[1]} 52%, ${gradStops[2]} 100%)`;
    } else if (state.wallpaper.type === 'doodle-grad') {
      gradStops = isDark ? ct.gradDark : ct.gradLight;
      bgGrad = `linear-gradient(160deg, ${gradStops[0]} 0%, ${gradStops[1]} 55%, ${gradStops[2]} 100%)`;
    }

    let header, statusBg, headerText, headerSub, headerSubAndroid, composerBg, inputBg, sidebarBg, sidebarActive, border;
    if (isGlass) {
      header = isDark ? 'rgba(20, 28, 36, 0.58)' : 'rgba(255, 255, 255, 0.65)';
      statusBg = isDark ? 'rgba(14, 20, 26, 0.62)' : 'rgba(245, 247, 250, 0.68)';
      headerText = isDark ? '#f1f5f9' : '#111b21';
      headerSub = isDark ? 'rgba(226, 232, 240, 0.78)' : '#475569';
      headerSubAndroid = headerSub;
      composerBg = isDark ? 'rgba(20, 28, 36, 0.58)' : 'rgba(255, 255, 255, 0.66)';
      inputBg = isDark ? 'rgba(34, 46, 58, 0.62)' : 'rgba(255, 255, 255, 0.72)';
      sidebarBg = isDark ? 'rgba(15, 23, 32, 0.68)' : 'rgba(255, 255, 255, 0.72)';
      sidebarActive = isDark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(0, 0, 0, 0.06)';
      border = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)';
    } else if (isDark) {
      header = isOled ? '#000000' : (isIos ? 'rgba(22, 23, 25, 0.86)' : (isModernHdr ? '#0b141a' : '#1f2c34'));
      statusBg = isOled ? '#000000' : (isModernHdr ? '#0b141a' : '#18242b');
      headerText = '#e9edef';
      headerSub = '#aebac1';
      headerSubAndroid = '#aebac1';
      composerBg = isOled ? '#000000' : (isIos ? 'rgba(22, 23, 25, 0.88)' : '#1f2c34');
      inputBg = isOled ? '#1c1c1e' : '#202c33';
      sidebarBg = isOled ? '#000000' : '#111b21';
      sidebarActive = '#2a3942';
      border = isOled ? '#1c1c1e' : '#222d34';
    } else {
      header = isIos ? 'rgba(246, 246, 246, 0.86)' : (isWeb || isModernHdr ? '#f0f2f5' : '#008069');
      statusBg = isIos ? 'rgba(246, 246, 246, 0.86)' : (isModernHdr ? '#ffffff' : '#006c58');
      headerText = (isWeb || isIos || isModernHdr) ? '#111b21' : '#ffffff';
      headerSub = (isWeb || isIos || isModernHdr) ? '#667781' : 'rgba(255,255,255,0.88)';
      headerSubAndroid = isModernHdr ? '#667781' : 'rgba(255,255,255,0.88)';
      composerBg = isIos ? 'rgba(246, 246, 246, 0.88)' : '#f0f2f5';
      inputBg = '#ffffff';
      sidebarBg = '#ffffff';
      sidebarActive = '#f0f2f5';
      border = '#e9edef';
    }

    return {
      mode, isDark, isGlass, isOled, ct, bg, bgGrad, gradStops,
      statusBg, statusText: (isDark || (!isWeb && !isIos && !isModernHdr && !isGlass)) ? '#ffffff' : '#111b21',
      header, headerText, headerSub, headerSubAndroid,
      inBg, outBg, inRgb, outRgb,
      bubbleBorder: isGlass ? (isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.68)') : 'transparent',
      text: isDark ? '#e9edef' : '#111b21',
      meta: isDark ? 'rgba(233,237,239,0.65)' : '#667781',
      tick: isDark ? 'rgba(233,237,239,0.65)' : '#667781',
      tickRead: '#53bdeb',
      pillBg: isGlass ? (isDark ? 'rgba(24,34,44,0.60)' : 'rgba(255,255,255,0.72)') : (isDark ? (isOled ? '#1c1c1e' : '#1f2c34') : 'rgba(255,255,255,0.92)'),
      pillText: isDark ? '#cbd5e1' : '#54656f',
      encBg: isDark ? '#182229' : '#ffeecd',
      encText: isDark ? '#ffd279' : '#54656f',
      cardInner: isDark ? 'rgba(0,0,0,0.20)' : 'rgba(0,0,0,0.055)',
      link: isDark ? '#53bdeb' : '#027eb5',
      composerBg, inputBg, sidebarBg, sidebarActive, border,
      accent: ct.accent,
      iosTint: isDark ? (ct.accent === '#00a884' ? '#25d366' : ct.accent) : (ct.accent === '#00a884' ? '#1dab61' : ct.accent)
    };
  }

  function applyPreviewThemeVars(root, t) {
    const vars = {
      '--wa-bg': t.bg,
      '--wa-bg-grad': t.bgGrad,
      '--wa-status-bg': t.statusBg,
      '--wa-status-text': t.statusText,
      '--wa-header-bg': t.header,
      '--wa-header-android-bg': t.header,
      '--wa-header-text': t.headerText,
      '--wa-header-sub': t.headerSub,
      '--wa-header-sub-android': t.headerSubAndroid,
      '--wa-in-bg': t.inBg,
      '--wa-out-bg': t.outBg,
      '--wa-bubble-border': t.bubbleBorder,
      '--wa-text': t.text,
      '--wa-meta': t.meta,
      '--wa-tick': t.tick,
      '--wa-tick-read': t.tickRead,
      '--wa-pill-bg': t.pillBg,
      '--wa-pill-text': t.pillText,
      '--wa-enc-bg': t.encBg,
      '--wa-enc-text': t.encText,
      '--wa-composer-bg': t.composerBg,
      '--wa-input-bg': t.inputBg,
      '--wa-card-inner': t.cardInner,
      '--wa-link': t.link,
      '--wa-sidebar-bg': t.sidebarBg,
      '--wa-sidebar-active': t.sidebarActive,
      '--wa-border': t.border,
      '--wa-green': t.accent,
      '--wa-ios-tint': t.iosTint
    };
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
  }

  function getLightDoodleUrl() {
    if (cachedLightDoodleUrl) return cachedLightDoodleUrl;
    if (typeof Image === 'undefined') return buildDoodleWallpaperUrl(false);
    return null;
  }

  function warmLightDoodleUrl() {
    if (cachedLightDoodleUrl || typeof Image === 'undefined') return;
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.width || 460;
        c.height = img.height || 381;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#786c5c';
        ctx.fillRect(0, 0, c.width, c.height);
        cachedLightDoodleUrl = c.toDataURL('image/png');
        if (!isDarkAppearance() && (state.wallpaper.type === 'doodle' || state.wallpaper.type === 'doodle-grad' || state.wallpaper.type === 'aurora')) renderPreview(false);
      } catch (e) { /* fallback handled safely */ }
    };
    img.src = WA_DOODLE_DARK_URL;
  }

  /* =========================================================
     DATE & TIME UTILITIES
     ========================================================= */
  const uid = () => 'm_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

  function toIsoDate(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function shiftIsoDate(dateStr, deltaDays) {
    const parts = String(dateStr || toIsoDate()).split('-').map(Number);
    const dt = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
    dt.setDate(dt.getDate() + deltaDays);
    return toIsoDate(dt);
  }

  function formatShortDate(dateStr) {
    const parts = String(dateStr || toIsoDate()).split('-').map(Number);
    const dt = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
    return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }

  function formatDatePillLabel(dateStr, mode = 'ddmmyyyy') {
    if (!dateStr) return 'TODAY';
    const parts = dateStr.split('-').map(Number);
    if (mode === 'ddmmyyyy') {
      return `${String(parts[2] || 1).padStart(2, '0')}/${String(parts[1] || 1).padStart(2, '0')}/${parts[0] || 2026}`;
    }
    const today = toIsoDate(new Date());
    const yesterday = shiftIsoDate(today, -1);
    if (mode === 'smart') {
      if (dateStr === today) return 'TODAY';
      if (dateStr === yesterday) return 'YESTERDAY';
    }
    const dt = new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
    return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBytes(bytes) {
    if (!bytes || isNaN(bytes)) return '120 KB';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + String(r).padStart(2, '0');
  }

  function getNowMinutes() {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }

  function getSystemClockStr(fmt = state.timeFormat) {
    const d = new Date();
    const h24 = d.getHours();
    const mm = String(d.getMinutes()).padStart(2, '0');
    if (fmt === '24h') return `${String(h24).padStart(2, '0')}:${mm}`;
    const h12 = h24 % 12 || 12;
    return `${h12}:${mm}`;
  }

  function getPhoneBarDisplayTime() {
    if (state.phoneBar && state.phoneBar.syncSystemTime !== false) {
      return getSystemClockStr(state.timeFormat);
    }
    return state.phoneBar.time || getSystemClockStr(state.timeFormat);
  }

  function formatTime(mins, fmt = '12h') {
    const m = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h24 = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, '0');
    if (fmt === '24h') {
      return `${String(h24).padStart(2, '0')}:${mm}`;
    }
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${h12}:${mm} ${ampm}`;
  }

  function parseTimeInput(str) {
    if (!str) return null;
    const clean = str.trim().toUpperCase();
    const match = clean.match(/^(\d{1,2})\s*[:.]\s*(\d{2})\s*(AM|PM)?$/);
    if (!match) return null;
    let h = parseInt(match[1], 10);
    const min = parseInt(match[2], 10);
    const mer = match[3];
    if (min < 0 || min > 59) return null;
    if (mer) {
      if (h < 1 || h > 12) return null;
      if (mer === 'AM' && h === 12) h = 0;
      if (mer === 'PM' && h !== 12) h += 12;
    } else {
      if (h < 0 || h > 23) return null;
    }
    return h * 60 + min;
  }

  function nudgeDateTime(dateStr, mins, deltaMins) {
    const total = mins + deltaMins;
    const dayShift = Math.floor(total / 1440);
    const newMins = ((total % 1440) + 1440) % 1440;
    return {
      dateValue: dayShift !== 0 ? shiftIsoDate(dateStr, dayShift) : dateStr,
      timeMinutes: newMins
    };
  }

  function getSortKey(m) {
    const d = (m.dateValue || '1970-01-01').replace(/-/g, '');
    const t = String(Math.max(0, Math.min(1439, m.timeMinutes ?? 0))).padStart(4, '0');
    return `${d}_${t}`;
  }

  function sortMessagesChronologically() {
    state.messages.sort((a, b) => {
      const ka = getSortKey(a);
      const kb = getSortKey(b);
      if (ka < kb) return -1;
      if (ka > kb) return 1;
      if (a.kind === 'date' && b.kind !== 'date') return -1;
      if (b.kind === 'date' && a.kind !== 'date') return 1;
      return 0;
    });
  }

  function getInitials(name) {
    const parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2300);
  }

  /* =========================================================
     WHATSAPP TEXT FORMATTER (SHARED DOM + CANVAS)
     ========================================================= */
  function tokenizeLine(line) {
    const tokens = [];
    const regex = /(https?:\/\/[^\s]+)|(\*[^*\n]+\*)|(_[^_\n]+_)|(~[^~\n]+~)|(`[^`\n]+`)/g;
    let last = 0;
    let m;
    while ((m = regex.exec(line)) !== null) {
      if (m.index > last) {
        tokens.push({ text: line.slice(last, m.index) });
      }
      if (m[1]) tokens.push({ text: m[1], link: true });
      else if (m[2]) tokens.push({ text: m[2].slice(1, -1), bold: true });
      else if (m[3]) tokens.push({ text: m[3].slice(1, -1), italic: true });
      else if (m[4]) tokens.push({ text: m[4].slice(1, -1), strike: true });
      else if (m[5]) tokens.push({ text: m[5].slice(1, -1), code: true });
      last = regex.lastIndex;
    }
    if (last < line.length) {
      tokens.push({ text: line.slice(last) });
    }
    return tokens;
  }

  function renderFormattedHtml(text) {
    const lines = String(text || '').split('\n');
    return lines.map(line => {
      const runs = tokenizeLine(line);
      return runs.map(r => {
        const esc = escapeHtml(r.text);
        if (r.link) return `<a href="${esc}" target="_blank" rel="noopener noreferrer">${esc}</a>`;
        if (r.bold) return `<strong>${esc}</strong>`;
        if (r.italic) return `<em>${esc}</em>`;
        if (r.strike) return `<del>${esc}</del>`;
        if (r.code) return `<code>${esc}</code>`;
        return esc;
      }).join('');
    }).join('\n');
  }

  /* =========================================================
     MOCK THUMBNAIL GENERATORS (OFFLINE DATA URLS)
     ========================================================= */
  function generateSamplePhotoDataUrl(title = 'Project Site Preview', bg1 = '#0f766e', bg2 = '#0284c7') {
    const c = document.createElement('canvas');
    c.width = 560;
    c.height = 360;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 560, 360);
    g.addColorStop(0, bg1);
    g.addColorStop(1, bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 560, 360);

    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(460, 85, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 360);
    ctx.lineTo(190, 210);
    ctx.lineTo(350, 295);
    ctx.lineTo(470, 230);
    ctx.lineTo(560, 310);
    ctx.lineTo(560, 360);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(title, 28, 56);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '500 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('WhatsApp Media Attachment Preview', 28, 84);
    return c.toDataURL('image/jpeg', 0.88);
  }

  function generateSampleVideoThumb(label = 'Demo_Walkthrough.mp4') {
    return generateSamplePhotoDataUrl(label, '#1e1b4b', '#0f766e');
  }

  function buildDoodleWallpaperUrl(isDark) {
    const stroke = isDark ? '%23ffffff' : '%23000000';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">
      <g fill="none" stroke="${stroke}" stroke-width="1.4" opacity="0.065" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="32" cy="30" r="10"/><path d="M28 28h8M28 33h5"/>
        <path d="M90 22l12 6-5 12-12-6z"/>
        <path d="M165 25c6 0 11 4 11 9s-5 9-11 9l-7 4 2-6c-4-2-6-4-6-7 0-5 5-9 11-9z"/>
        <path d="M40 96l8-14 8 14z"/>
        <rect x="108" y="80" width="20" height="15" rx="3"/><circle cx="118" cy="87" r="3"/>
        <path d="M178 90a11 11 0 1 1-14 14"/>
        <path d="M24 162c0-7 10-12 10-12s10 5 10 12a10 10 0 0 1-20 0z"/>
        <path d="M94 150l14 14M108 150l-14 14"/>
        <circle cx="172" cy="166" r="12"/><path d="M167 164h10M167 169h7"/>
        <path d="M60 198h18l-4-10H64z"/>
        <path d="M136 200c5-8 14-8 19 0"/>
      </g>
    </svg>`;
    return `url("data:image/svg+xml,${svg.replace(/\n\s+/g, '')}")`;
  }

  /* =========================================================
     DEFAULT DEMO STATE
     ========================================================= */
  function createDefaultState() {
    const now = new Date();
    const today = toIsoDate(now);
    const yesterday = shiftIsoDate(today, -1);
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const t1 = Math.max(2, nowMins - 14);
    const t2 = Math.max(3, nowMins - 10);
    const t3 = Math.max(4, nowMins - 6);
    const t4 = Math.max(5, nowMins - 2);
    const samplePhoto = generateSamplePhotoDataUrl('Site Design Snapshot', '#0f766e', '#0369a1');
    const sampleVidThumb = generateSampleVideoThumb('Product_Demo_Clip.mp4');
    return {
      previewMode: 'mobile',
      mobileOS: 'android',
      androidHeader: 'classic',
      waTheme: 'dark',
      chatColorTheme: 'green',
      glassOpacity: 60,
      iosUnreadCount: '14',
      timeFormat: '24h',
      autoDateMode: 'ddmmyyyy',
      autoSortChronological: true,
      showEncryptionBanner: false,
      zoom: 100,
      composerRole: 'me',
      composerDateValue: today,
      composerTimeMinutes: nowMins,
      composerTicks: 'read',
      autoAdvanceTime: true,
      contact: {
        name: 'Aarav Sharma',
        status: 'online',
        avatarDataUrl: '',
        avatarColor: '#00a884',
      },
      me: {
        name: 'You',
        avatarDataUrl: '',
        avatarColor: '#2563eb',
      },
      phoneBar: {
        syncSystemTime: true,
        time: getSystemClockStr('24h'),
        battery: 92,
        network: '5G',
        showWifi: true,
        dynamicNotifs: true,
        autoVaryOnExport: true,
        notifSeed: 1,
      },
      wallpaper: {
        type: 'doodle',
        customUrl: '',
      },
      sidebarChats: [
        { id: 'sc1', name: 'Design & Product Team', lastMsg: 'Shared the revised mockups', time: formatTime(Math.max(1, nowMins - 45), '24h'), unread: 2, color: '#6366f1' },
        { id: 'sc2', name: 'Priya Nair', lastMsg: 'Sounds good, see you at 5!', time: 'Yesterday', unread: 0, color: '#ec4899' },
        { id: 'sc3', name: 'Accounts Desk', lastMsg: 'Invoice_Dec_2026.pdf', time: 'Yesterday', unread: 0, color: '#f59e0b' },
      ],
      messages: [
        {
          id: uid(),
          kind: 'message',
          sender: 'them',
          text: 'Hi! Please share the *updated proposal PDF* and walkthrough video when ready.',
          dateValue: yesterday,
          timeMinutes: 17 * 60 + 20,
          ticks: 'read',
          attachment: null,
          replyToId: null,
          reaction: '',
          forwarded: false
        },
        {
          id: uid(),
          kind: 'message',
          sender: 'me',
          text: 'Sure, sending the final files tomorrow morning!',
          dateValue: yesterday,
          timeMinutes: 17 * 60 + 24,
          ticks: 'read',
          attachment: null,
          replyToId: null,
          reaction: '👍',
          forwarded: false
        },
        {
          id: uid(),
          kind: 'message',
          sender: 'me',
          text: 'Here is the final PDF report — let me know if any edits are needed.',
          dateValue: today,
          timeMinutes: t1,
          ticks: 'read',
          attachment: {
            type: 'pdf',
            name: 'Project_Proposal_v2.pdf',
            sizeText: '14 pages • PDF • 1.8 MB',
            pages: 14,
            showPreviewStrip: false,
            dataUrl: '',
            mediaUrl: ''
          },
          replyToId: null,
          reaction: '',
          forwarded: false
        },
        {
          id: uid(),
          kind: 'message',
          sender: 'me',
          text: 'Attaching the short screen walkthrough video too:',
          dateValue: today,
          timeMinutes: t2,
          ticks: 'read',
          attachment: {
            type: 'video',
            name: 'Product_Demo_Clip.mp4',
            sizeText: '0:24 • 4.2 MB',
            durationSec: 24,
            dataUrl: sampleVidThumb,
            mediaUrl: ''
          },
          replyToId: null,
          reaction: '',
          forwarded: false
        },
        {
          id: uid(),
          kind: 'message',
          sender: 'them',
          text: 'Got both! Reviewing the PDF and clip now. Looks super clean 🙌',
          dateValue: today,
          timeMinutes: t3,
          ticks: 'read',
          attachment: null,
          replyToId: null,
          reaction: '❤️',
          forwarded: false
        },
        {
          id: uid(),
          kind: 'message',
          sender: 'me',
          text: 'Awesome, also attaching the banner snapshot for reference.',
          dateValue: today,
          timeMinutes: t4,
          ticks: 'read',
          attachment: {
            type: 'image',
            name: 'Site_Snapshot.jpg',
            sizeText: '310 KB',
            dataUrl: samplePhoto,
            mediaUrl: samplePhoto
          },
          replyToId: null,
          reaction: '',
          forwarded: false
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const def = createDefaultState();
        const msgs = Array.isArray(parsed.messages)
          ? parsed.messages.map(m => ({ dateValue: toIsoDate(new Date()), ...m }))
          : def.messages;
        return {
          ...def,
          ...parsed,
          contact: { ...def.contact, ...(parsed.contact || {}) },
          me: { ...def.me, ...(parsed.me || {}) },
          phoneBar: { ...def.phoneBar, ...(parsed.phoneBar || {}) },
          wallpaper: { ...def.wallpaper, ...(parsed.wallpaper || {}) },
          sidebarChats: Array.isArray(parsed.sidebarChats) ? parsed.sidebarChats : def.sidebarChats,
          messages: msgs,
        };
      }
    } catch (e) { /* ignore storage errors */ }
    return createDefaultState();
  }

  function saveState() {
    try {
      const safeMsgs = state.messages.map(m => {
        if (!m.attachment) return m;
        const att = { ...m.attachment };
        if (att.mediaUrl && att.mediaUrl.startsWith('blob:')) att.mediaUrl = '';
        if (att.dataUrl && att.dataUrl.length > 450000) att.dataUrl = '';
        return { ...m, attachment: att };
      });
      const payload = { ...state, messages: safeMsgs };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) { /* quota exceeded ignored */ }
  }

  let state = loadState();
  let stagedAttachment = null;
  let replyTargetId = null;
  let editingMsgId = null;
  let dragSrcIdx = null;
  let voicePlayTimer = null;
  let playingVoiceId = null;

  /* =========================================================
     BUILD DISPLAY STREAM (SHARED BY DOM PREVIEW & PNG EXPORT)
     ========================================================= */
  function buildRenderEntries() {
    const entries = [];
    let lastDateShown = null;

    state.messages.forEach((m, idx) => {
      if (m.kind === 'date') {
        entries.push({ type: 'manual_date', msg: m, idx });
        lastDateShown = m.dateValue || lastDateShown;
        return;
      }

      const msgDate = m.dateValue || toIsoDate(new Date());
      if (state.autoDateMode !== 'manual' && msgDate !== lastDateShown) {
        // Avoid duplicating if the immediate previous entry was a manual date pill
        const prevEntry = entries[entries.length - 1];
        if (!prevEntry || prevEntry.type !== 'manual_date') {
          entries.push({
            type: 'auto_date',
            label: formatDatePillLabel(msgDate, state.autoDateMode),
            dateValue: msgDate
          });
        }
        lastDateShown = msgDate;
      }

      const prevEntry = entries[entries.length - 1];
      const prevMsg = prevEntry && prevEntry.type === 'message' ? prevEntry.msg : null;
      const isNewGroup = !prevMsg || prevMsg.sender !== m.sender;

      entries.push({ type: 'message', msg: m, idx, isNewGroup });
    });

    entries.forEach((entry, ei) => {
      if (entry.type !== 'message') return;
      const next = entries[ei + 1];
      entry.isLastInGroup = !next || next.type !== 'message' || next.msg.sender !== entry.msg.sender;
    });

    return entries;
  }

  /* =========================================================
     PDF / VIDEO / IMAGE REAL FILE PROCESSORS
     ========================================================= */
  async function estimatePdfPages(file) {
    try {
      const slice = file.slice(0, Math.min(file.size, 2 * 1024 * 1024));
      const buf = await slice.arrayBuffer();
      const text = new TextDecoder('latin1').decode(buf);
      const counts = [...text.matchAll(/\/Type\s*\/Pages[\s\S]{0,160}?\/Count\s+(\d+)/g)].map(m => parseInt(m[1], 10));
      if (counts.length) return Math.max(...counts);
      const pages = text.match(/\/Type\s*\/Page\b(?!s)/g);
      if (pages && pages.length) return pages.length;
    } catch (e) { /* ignore */ }
    return 1;
  }

  function extractVideoMetadataAndThumb(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.muted = true;
      video.playsInline = true;
      let done = false;

      const finish = (durationSec, dataUrl) => {
        if (done) return;
        done = true;
        resolve({
          durationSec: Math.round(durationSec || 0),
          dataUrl: dataUrl || generateSampleVideoThumb(file.name),
          mediaUrl: url
        });
      };

      const timeout = setTimeout(() => finish(0, generateSampleVideoThumb(file.name)), 4000);

      video.onloadedmetadata = () => {
        const seekAt = Math.min(0.4, (video.duration || 1) * 0.2);
        try { video.currentTime = seekAt; } catch { /* ignore */ }
      };

      video.onseeked = () => {
        clearTimeout(timeout);
        try {
          const w = video.videoWidth || 480;
          const h = video.videoHeight || 270;
          const scale = Math.min(1, 520 / w);
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(w * scale));
          canvas.height = Math.max(1, Math.round(h * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          finish(video.duration, canvas.toDataURL('image/jpeg', 0.85));
        } catch {
          finish(video.duration, generateSampleVideoThumb(file.name));
        }
      };

      video.onerror = () => {
        clearTimeout(timeout);
        finish(0, generateSampleVideoThumb(file.name));
      };

      video.src = url;
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = reject;
      fr.readAsDataURL(file);
    });
  }

  function getAudioDuration(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const audio = document.createElement('audio');
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => resolve({ durationSec: Math.round(audio.duration || 12), mediaUrl: url });
      audio.onerror = () => resolve({ durationSec: 12, mediaUrl: url });
      audio.src = url;
    });
  }

  async function handleFileAttachment(file, forcedKind = null) {
    if (!file) return;
    const mime = (file.type || '').toLowerCase();
    const name = file.name || 'Attachment';
    let kind = forcedKind;
    if (!kind) {
      if (mime.startsWith('image/')) kind = 'image';
      else if (mime.startsWith('video/')) kind = 'video';
      else if (mime.startsWith('audio/')) kind = 'audio';
      else kind = 'pdf';
    }

    if (kind === 'image') {
      const dataUrl = await readFileAsDataUrl(file);
      stagedAttachment = {
        type: 'image',
        name,
        sizeText: formatBytes(file.size),
        dataUrl,
        mediaUrl: dataUrl,
      };
    } else if (kind === 'video') {
      showToast('Processing video thumbnail...');
      const info = await extractVideoMetadataAndThumb(file);
      stagedAttachment = {
        type: 'video',
        name,
        durationSec: info.durationSec,
        sizeText: `${formatDuration(info.durationSec)} • ${formatBytes(file.size)}`,
        dataUrl: info.dataUrl,
        mediaUrl: info.mediaUrl,
      };
    } else if (kind === 'audio') {
      const info = await getAudioDuration(file);
      stagedAttachment = {
        type: 'audio',
        name,
        durationSec: info.durationSec,
        sizeText: formatDuration(info.durationSec),
        dataUrl: '',
        mediaUrl: info.mediaUrl,
      };
    } else {
      const isPdf = name.toLowerCase().endsWith('.pdf') || mime.includes('pdf');
      const pages = isPdf ? await estimatePdfPages(file) : null;
      const ext = (name.split('.').pop() || 'DOC').toUpperCase();
      const blobUrl = URL.createObjectURL(file);
      stagedAttachment = {
        type: 'pdf',
        name,
        pages,
        sizeText: pages ? `${pages} ${pages === 1 ? 'page' : 'pages'} • ${ext} • ${formatBytes(file.size)}` : `${ext} • ${formatBytes(file.size)}`,
        dataUrl: '',
        mediaUrl: blobUrl,
      };
    }
    renderStagedAttachment();
    showToast(`Attached ${name}`);
  }

  /* =========================================================
     STAGED ATTACHMENT & COMPOSER UI
     ========================================================= */
  function renderStagedAttachment() {
    const box = document.getElementById('stagedAttachBox');
    if (!stagedAttachment) {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'flex';
    const thumb = document.getElementById('stagedThumb');
    if ((stagedAttachment.type === 'image' || stagedAttachment.type === 'video') && stagedAttachment.dataUrl) {
      thumb.innerHTML = `<img src="${stagedAttachment.dataUrl}" style="width:100%;height:100%;object-fit:cover;border-radius:6px;" />`;
    } else if (stagedAttachment.type === 'pdf') {
      thumb.textContent = '📄';
    } else {
      thumb.textContent = '🎙️';
    }
    document.getElementById('stagedName').textContent = stagedAttachment.name;
    document.getElementById('stagedSub').textContent = stagedAttachment.sizeText;
    document.getElementById('stagedEditName').value = stagedAttachment.name;
    document.getElementById('stagedEditMeta').value = stagedAttachment.sizeText;
    const pdfPrevLbl = document.getElementById('stagedPdfPreviewLabel');
    const pdfPrevChk = document.getElementById('chkStagedPdfPreview');
    if (pdfPrevLbl && pdfPrevChk) {
      pdfPrevLbl.style.display = stagedAttachment.type === 'pdf' ? 'flex' : 'none';
      pdfPrevChk.checked = Boolean(stagedAttachment.showPreviewStrip);
    }
  }

  function renderReplyChip() {
    const box = document.getElementById('compReplyBox');
    if (!replyTargetId) {
      box.style.display = 'none';
      return;
    }
    const target = state.messages.find(m => m.id === replyTargetId);
    if (!target) {
      replyTargetId = null;
      box.style.display = 'none';
      return;
    }
    box.style.display = 'flex';
    document.getElementById('compReplyAuthor').textContent =
      `Replying to ${target.sender === 'me' ? state.me.name : state.contact.name}`;
    document.getElementById('compReplyText').textContent =
      target.text || (target.attachment ? `[${target.attachment.type.toUpperCase()}] ${target.attachment.name}` : '');
  }

  function syncComposerControls() {
    const roleSeg = document.getElementById('composerRoleSeg');
    roleSeg.querySelectorAll('.seg-btn').forEach(btn => {
      btn.classList.remove('active', 'sender-active', 'receiver-active');
      if (btn.dataset.role === state.composerRole) {
        btn.classList.add(
          state.composerRole === 'me' ? 'sender-active' :
          state.composerRole === 'them' ? 'receiver-active' : 'active'
        );
      }
    });

    const roleLabel = state.composerRole === 'me'
      ? 'Sending as: You'
      : state.composerRole === 'them'
      ? `Sending as: ${state.contact.name}`
      : 'Inserting Date / Notification Pill';
    const badge = document.getElementById('composerRoleBadge');
    badge.textContent = roleLabel;
    badge.style.color = state.composerRole === 'me' ? '#34d399' : state.composerRole === 'them' ? '#e2e8f0' : '#7dd3fc';

    const isDate = state.composerRole === 'date';
    document.getElementById('compTicksWrap').style.display = (isDate || state.composerRole !== 'me') ? 'none' : 'block';
    document.getElementById('attachSection').style.display = isDate ? 'none' : 'block';
    const sysRow = document.getElementById('systemNotifQuickRow');
    if (sysRow) sysRow.style.display = isDate ? 'flex' : 'none';
    document.getElementById('compTextLabel').textContent = isDate ? 'Date / Notification Pill Label' : 'Message / Caption';
    document.getElementById('compText').placeholder = isDate
      ? 'TODAY, 1 unread message, Missed voice call, or 🔒 Security notice...'
      : 'Type message or caption... (Enter to send, Shift+Enter for new line)';

    document.getElementById('compDateInput').value = state.composerDateValue || toIsoDate(new Date());
    document.getElementById('compTimeInput').value = formatTime(state.composerTimeMinutes, state.timeFormat);
    document.getElementById('compTicks').value = state.composerTicks;
    document.getElementById('chkAutoTime').checked = state.autoAdvanceTime;
    document.getElementById('chkAutoSort').checked = state.autoSortChronological;
    document.getElementById('selAutoDateMode').value = state.autoDateMode;
  }

  function sendMessageFromComposer(customText = null) {
    const compTextEl = document.getElementById('compText');
    const text = customText !== null ? customText : compTextEl.value;
    const trimmed = text.trim();

    const dateVal = document.getElementById('compDateInput').value || state.composerDateValue || toIsoDate(new Date());
    state.composerDateValue = dateVal;
    const parsedTime = parseTimeInput(document.getElementById('compTimeInput').value);
    if (parsedTime !== null) state.composerTimeMinutes = parsedTime;

    if (state.composerRole === 'date') {
      if (!trimmed) {
        showToast('Enter a date label like TODAY');
        return;
      }
      state.messages.push({
        id: uid(),
        kind: 'date',
        text: trimmed,
        dateValue: dateVal,
        timeMinutes: state.composerTimeMinutes,
      });
      if (customText === null) compTextEl.value = '';
    } else {
      if (!trimmed && !stagedAttachment) {
        showToast('Type a message or attach a file');
        return;
      }

      const msg = {
        id: uid(),
        kind: 'message',
        sender: state.composerRole,
        text: trimmed,
        dateValue: dateVal,
        timeMinutes: state.composerTimeMinutes,
        ticks: state.composerTicks,
        attachment: stagedAttachment ? { ...stagedAttachment } : null,
        replyToId: replyTargetId,
        reaction: '',
        forwarded: document.getElementById('chkForwarded').checked,
      };
      state.messages.push(msg);

      if (customText === null) compTextEl.value = '';
      stagedAttachment = null;
      replyTargetId = null;
      document.getElementById('chkForwarded').checked = false;
      renderStagedAttachment();
      renderReplyChip();

      if (state.autoAdvanceTime) {
        const next = nudgeDateTime(state.composerDateValue, state.composerTimeMinutes, 1);
        state.composerDateValue = next.dateValue;
        state.composerTimeMinutes = next.timeMinutes;
      }
    }

    if (state.autoSortChronological) {
      sortMessagesChronologically();
    }

    saveState();
    syncComposerControls();
    renderAll(true);
  }

  /* =========================================================
     TIMELINE LIST (LEFT PANEL)
     ========================================================= */
  function renderTimeline() {
    const list = document.getElementById('timelineList');
    document.getElementById('msgCountLabel').textContent = state.messages.length;
    list.innerHTML = '';

    state.messages.forEach((m, idx) => {
      const item = document.createElement('div');
      item.className = 'tl-item';
      item.draggable = true;
      item.dataset.idx = idx;

      let badgeCls = 'date', badgeText = 'DATE';
      if (m.kind === 'message') {
        badgeCls = m.sender === 'me' ? 'me' : 'them';
        badgeText = m.sender === 'me' ? 'YOU' : 'THEM';
      }

      let attTag = '';
      if (m.attachment) {
        const icons = { pdf: '📄', video: '🎬', image: '🖼️', audio: '🎙️' };
        attTag = `${icons[m.attachment.type] || '📎'} ${m.attachment.name} `;
      }
      const snippet = (attTag + (m.text || '')).trim() || '(Attachment)';

      item.innerHTML = `
        <div class="tl-top">
          <span style="color:#64748b;font-size:12px;cursor:grab;" title="Drag to reorder">⋮⋮</span>
          <span class="tl-badge ${badgeCls}">${badgeText}</span>
          <span class="tl-snippet" title="${escapeHtml(snippet)}">${escapeHtml(snippet)}</span>
        </div>
        <div class="tl-controls">
          <div class="tl-time-group">
            <span class="tl-date-pill" data-act="edit" title="Click to change date">${escapeHtml(formatShortDate(m.dateValue))}</span>
            ${m.kind === 'message' ? `
              <button class="tl-mini-btn" data-act="nudge" data-val="-5" title="-5 minutes">-5m</button>
              <button class="tl-mini-btn" data-act="nudge" data-val="-1" title="-1 minute">-1m</button>
              <span class="tl-time-pill" data-act="edit" title="Click to edit exact time">${escapeHtml(formatTime(m.timeMinutes, state.timeFormat))}</span>
              <button class="tl-mini-btn" data-act="nudge" data-val="1" title="+1 minute">+1m</button>
              <button class="tl-mini-btn" data-act="nudge" data-val="5" title="+5 minutes">+5m</button>
            ` : `<span style="font-size:10.5px;color:#64748b;">Manual Pill</span>`}
          </div>
          <div class="row-auto" style="gap:3px;">
            <button class="tl-mini-btn" data-act="up" title="Move Up" ${idx === 0 ? 'disabled' : ''}>↑</button>
            <button class="tl-mini-btn" data-act="down" title="Move Down" ${idx === state.messages.length - 1 ? 'disabled' : ''}>↓</button>
            ${m.kind === 'message' ? `<button class="tl-mini-btn" data-act="flip" title="Flip Sender/Receiver">⇄</button>` : ''}
            <button class="tl-mini-btn" data-act="edit" title="Edit message, date & time">Edit</button>
            <button class="tl-mini-btn del" data-act="del" title="Delete">✕</button>
          </div>
        </div>
      `;

      item.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-act]');
        if (!btn) return;
        const act = btn.dataset.act;
        if (act === 'nudge') nudgeMessageTime(m.id, parseInt(btn.dataset.val, 10));
        else if (act === 'up') moveMessage(idx, -1);
        else if (act === 'down') moveMessage(idx, 1);
        else if (act === 'flip') flipMessageSender(m.id);
        else if (act === 'edit') openEditModal(m.id);
        else if (act === 'del') deleteMessage(m.id);
      });

      item.addEventListener('dragstart', () => {
        dragSrcIdx = idx;
        item.classList.add('dragging');
      });
      item.addEventListener('dragend', () => {
        item.classList.remove('dragging');
        list.querySelectorAll('.tl-item').forEach(el => el.classList.remove('drag-over'));
      });
      item.addEventListener('dragover', (e) => {
        e.preventDefault();
        item.classList.add('drag-over');
      });
      item.addEventListener('dragleave', () => item.classList.remove('drag-over'));
      item.addEventListener('drop', (e) => {
        e.preventDefault();
        item.classList.remove('drag-over');
        if (dragSrcIdx === null || dragSrcIdx === idx) return;
        state.autoSortChronological = false;
        const moved = state.messages.splice(dragSrcIdx, 1)[0];
        state.messages.splice(idx, 0, moved);
        dragSrcIdx = null;
        saveState();
        syncComposerControls();
        renderAll();
      });

      list.appendChild(item);
    });
  }

  /* =========================================================
     MESSAGE ACTIONS (TIME, DATE, ORDER, FLIP, TICKS, DELETE)
     ========================================================= */
  function moveMessage(idx, dir) {
    const target = idx + dir;
    if (target < 0 || target >= state.messages.length) return;
    state.autoSortChronological = false;
    const tmp = state.messages[idx];
    state.messages[idx] = state.messages[target];
    state.messages[target] = tmp;
    saveState();
    syncComposerControls();
    renderAll();
  }

  function nudgeMessageTime(id, delta) {
    const msg = state.messages.find(m => m.id === id);
    if (!msg) return;
    const next = nudgeDateTime(msg.dateValue || toIsoDate(new Date()), msg.timeMinutes || 0, delta);
    msg.dateValue = next.dateValue;
    msg.timeMinutes = next.timeMinutes;
    if (state.autoSortChronological) sortMessagesChronologically();
    saveState();
    renderAll();
  }

  function flipMessageSender(id) {
    const msg = state.messages.find(m => m.id === id);
    if (!msg || msg.kind !== 'message') return;
    msg.sender = msg.sender === 'me' ? 'them' : 'me';
    saveState();
    renderAll();
  }

  function cycleMessageTicks(id) {
    const msg = state.messages.find(m => m.id === id);
    if (!msg || msg.kind !== 'message') return;
    const order = ['read', 'delivered', 'sent', 'none'];
    const i = order.indexOf(msg.ticks || 'read');
    msg.ticks = order[(i + 1) % order.length];
    saveState();
    renderAll();
  }

  function deleteMessage(id) {
    state.messages = state.messages.filter(m => m.id !== id);
    if (replyTargetId === id) {
      replyTargetId = null;
      renderReplyChip();
    }
    saveState();
    renderAll();
  }

  /* =========================================================
     SVG ICONS & MESSAGE BUBBLE RENDERING
     ========================================================= */
  function renderTickSvg(ticks) {
    if (ticks === 'none') {
      return `<svg class="tick-svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/></svg>`;
    }
    if (ticks === 'sent') {
      return `<svg class="tick-svg" viewBox="0 0 16 11" fill="none"><path d="M11.5 1.5L5.2 8.2L2.5 5.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    }
    const cls = ticks === 'read' ? 'tick-svg read' : 'tick-svg';
    return `<svg class="${cls}" viewBox="0 0 18 11" fill="none">
      <path d="M11.2 1.5L4.9 8.2L2.2 5.4" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15.8 1.5L9.5 8.2L7.8 6.5" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  function renderAvatarHtml(person, extraSize = 36) {
    if (person.avatarDataUrl) {
      return `<div class="wa-avatar" style="width:${extraSize}px;height:${extraSize}px;"><img src="${person.avatarDataUrl}" alt="" /></div>`;
    }
    return `<div class="wa-avatar" style="width:${extraSize}px;height:${extraSize}px;background:${escapeHtml(person.avatarColor || '#00a884')};">${escapeHtml(getInitials(person.name))}</div>`;
  }

  function renderMessageBubbleHtml(m, isNewGroup, isLastInGroup = true) {
    const rowCls = [
      'msg-row',
      m.sender === 'me' ? 'me' : 'them',
      isNewGroup ? 'new-group' : '',
      isLastInGroup ? 'last-in-group' : '',
      m.reaction ? 'has-reaction' : ''
    ].filter(Boolean).join(' ');

    const att = m.attachment;
    const hasText = Boolean(m.text && m.text.trim().length > 0);
    const mediaOnlyOverlay = att && (att.type === 'image' || att.type === 'video') && !hasText;

    let replyHtml = '';
    if (m.replyToId) {
      const q = state.messages.find(x => x.id === m.replyToId);
      if (q) {
        const qAuthor = q.sender === 'me' ? state.me.name : state.contact.name;
        const qText = q.text || (q.attachment ? `[${q.attachment.type.toUpperCase()}] ${q.attachment.name}` : '');
        replyHtml = `
          <div class="quote-box ${q.sender === 'them' ? 'from-them' : ''}">
            <div class="quote-author">${escapeHtml(qAuthor)}</div>
            <div class="quote-text">${escapeHtml(qText)}</div>
          </div>
        `;
      }
    }

    let attHtml = '';
    if (att) {
      if (att.type === 'image') {
        attHtml = `
          <div class="media-box" data-open-media="${m.id}">
            <img src="${att.dataUrl || att.mediaUrl}" alt="${escapeHtml(att.name)}" />
            ${mediaOnlyOverlay ? '<div class="media-gradient-bottom"></div>' : ''}
          </div>
        `;
      } else if (att.type === 'video') {
        const dur = att.durationSec ? formatDuration(att.durationSec) : (att.sizeText || '0:15').split('•')[0].trim();
        attHtml = `
          <div class="media-box" data-open-media="${m.id}">
            <img src="${att.dataUrl}" alt="${escapeHtml(att.name)}" />
            <div class="video-play-circle">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
            </div>
            <div class="media-gradient-bottom"></div>
            <div class="video-duration-pill">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>
              <span>${escapeHtml(dur)}</span>
            </div>
          </div>
        `;
      } else if (att.type === 'pdf') {
        const ext = (att.name.split('.').pop() || 'PDF').toUpperCase().slice(0, 4);
        const badgeColor = ext === 'PDF' ? '#ea4335' : (ext === 'DOC' || ext === 'DOCX') ? '#2563eb' : (ext === 'XLS' || ext === 'XLSX') ? '#16a34a' : '#64748b';
        const previewStripHtml = att.showPreviewStrip ? `
          <div class="doc-preview-strip">
            <div style="font-weight:700;color:#0f172a;margin-bottom:2px;">${escapeHtml(att.name)}</div>
            <div style="color:#475569;">Document Header • Reference Copy</div>
            <div style="color:#64748b;margin-top:2px;">Status: Confirmed • Page 1 Preview</div>
          </div>
        ` : '';
        attHtml = `
          <div class="doc-wrap ${att.showPreviewStrip ? 'has-preview' : ''}" data-open-media="${m.id}" title="Click to preview / download">
            ${previewStripHtml}
            <div class="doc-card">
              <div class="pdf-badge" style="background:${badgeColor};">${escapeHtml(ext)}</div>
              <div class="doc-info">
                <div class="doc-name">${escapeHtml(att.name)}</div>
                <div class="doc-sub">${escapeHtml(att.sizeText || 'PDF Document')}</div>
              </div>
            </div>
          </div>
        `;
      } else if (att.type === 'audio') {
        const bars = [6,12,18,10,16,20,9,14,19,12,7,15,21,13,8,17,11,14,9,16,12,7];
        const isPlaying = playingVoiceId === m.id;
        const senderPerson = m.sender === 'me' ? state.me : state.contact;
        const barsHtml = bars.map((h, bi) => `<span class="voice-bar ${isPlaying && bi < 11 ? 'played' : ''}" style="height:${h}px"></span>`).join('');
        attHtml = `
          <div class="voice-card">
            <button class="voice-play-btn" data-play-voice="${m.id}" title="Play voice note">
              ${isPlaying
                ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>'
                : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'}
            </button>
            <div class="voice-wave-wrap">
              <div class="voice-bars">${barsHtml}</div>
              <div class="voice-dur">${escapeHtml(att.sizeText || '0:15')}</div>
            </div>
            <div class="voice-avatar-mini" style="background:${escapeHtml(senderPerson.avatarColor || '#00a884')};">
              ${senderPerson.avatarDataUrl ? `<img src="${senderPerson.avatarDataUrl}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" />` : escapeHtml(getInitials(senderPerson.name))}
              <span class="voice-mic-dot">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>
              </span>
            </div>
          </div>
        `;
      }
    }

    const fwdHtml = m.forwarded ? `
      <div class="forwarded-tag">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z"/></svg>
        Forwarded
      </div>
    ` : '';

    const textHtml = hasText
      ? `<div class="msg-body">${renderFormattedHtml(m.text)}<span class="meta-spacer"></span></div>`
      : (!att) ? `<span class="meta-spacer" style="height:14px;"></span>`
      : (att.type === 'pdf') ? `<span class="meta-spacer" style="height:9px;"></span>` : '';

    const metaHtml = `
      <span class="msg-meta ${mediaOnlyOverlay ? 'overlay' : ''}">
        <span>${escapeHtml(formatTime(m.timeMinutes, state.timeFormat))}</span>
        ${m.sender === 'me' ? renderTickSvg(m.ticks || 'read') : ''}
      </span>
    `;

    return `
      <div class="${rowCls}" data-msg-id="${m.id}">
        <div class="bubble ${mediaOnlyOverlay ? 'media-only' : ''}">
          <svg class="bubble-tail tail-me" viewBox="0 0 8 13" fill="currentColor"><path d="M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z"/></svg>
          <svg class="bubble-tail tail-them" viewBox="0 0 8 13" fill="currentColor"><path d="M1.533 3.568L8 12.193V1H2.812C1.042 1 .474 2.156 1.533 3.568z"/></svg>
          <svg class="bubble-tail tail-ios-me" viewBox="0 0 11 15" fill="currentColor"><path d="M0 0v14.8c3.6 0 7.4-1.5 10.6-3.8-2.6-1.9-3.9-5.3-4.2-11H0z"/></svg>
          <svg class="bubble-tail tail-ios-them" viewBox="0 0 11 15" fill="currentColor"><path d="M11 0v14.8C7.4 14.8 3.6 13.3.4 11 3 9.1 4.3 5.7 4.6 0H11z"/></svg>
          ${fwdHtml}
          ${replyHtml}
          ${attHtml}
          ${textHtml}
          ${metaHtml}
          ${m.reaction ? `<div class="reaction-pill">${escapeHtml(m.reaction)}</div>` : ''}
          <div class="bubble-hover-bar">
            <button class="bhb-btn" data-p-act="up" title="Move Up">↑</button>
            <button class="bhb-btn" data-p-act="down" title="Move Down">↓</button>
            <button class="bhb-btn" data-p-act="nudge-" title="Time -1m">-1m</button>
            <button class="bhb-btn" data-p-act="nudge+" title="Time +1m">+1m</button>
            <button class="bhb-btn" data-p-act="flip" title="Flip Sender/Receiver">⇄</button>
            ${m.sender === 'me' ? `<button class="bhb-btn" data-p-act="ticks" title="Cycle Ticks">✓✓</button>` : ''}
            <button class="bhb-btn" data-p-act="reply" title="Reply">↩</button>
            <button class="bhb-btn" data-p-act="edit" title="Edit">Edit</button>
            <button class="bhb-btn danger" data-p-act="del" title="Delete">✕</button>
          </div>
        </div>
      </div>
    `;
  }

  const NOTIF_ICON_POOL = ['whatsapp', 'mail', 'bell', 'missed', 'alarm', 'silent', 'download', 'calendar'];
  const ENC_VARIANTS = [
    '🔒 Messages and calls are end-to-end encrypted. No one outside of this chat, not even WhatsApp, can read or listen to them.',
    '🔒 Messages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or share them.',
    '🔒 Messages and calls are end-to-end encrypted. Tap to learn more.'
  ];

  function seededRand(seed, step) {
    let h = ((Math.imul(seed + 11, 374761393) + Math.imul(step + 7, 668265263)) >>> 0);
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function getEffectivePhoneBar() {
    const pb = state.phoneBar || {};
    const baseBat = Math.max(8, Math.min(100, Number(pb.battery || 92)));
    const rawNet = pb.network === 'WiFiOnly' ? '' : (pb.network || '5G');
    const dyn = pb.dynamicNotifs !== false;
    const seed = Math.max(1, Number(pb.notifSeed || 1));

    if (!dyn) {
      return {
        seed,
        battery: baseBat,
        charging: false,
        showPctText: true,
        networkLabel: rawNet,
        signalBars: 4,
        showWifi: pb.showWifi !== false,
        wifiLevel: 3,
        notifs: [],
        overflowDot: false,
        notifLeadGap: 7,
        notifItemGap: 5,
        extraRightIcon: '',
        iosLocation: false,
        encText: ENC_VARIANTS[0],
        composerPlaceholder: state.androidHeader === 'modern' ? 'Message' : 'Type a message',
      };
    }

    const r1 = seededRand(seed, 1);
    const r2 = seededRand(seed, 2);
    const r3 = seededRand(seed, 3);
    const r4 = seededRand(seed, 4);
    const r5 = seededRand(seed, 5);

    const batSteps = [2, -11, -5, 5, -18, -3, 7, -14, -8, 1];
    const batDelta = batSteps[seed % batSteps.length] + Math.round((r1 - 0.5) * 4);
    const battery = Math.max(16, Math.min(99, baseBat + batDelta));
    const charging = (seed % 4 === 1) && r2 < 0.75;
    const showPctText = seed % 5 !== 0;

    let networkLabel = rawNet;
    if (rawNet) {
      const netChoices = rawNet === '5G'
        ? ['VoLTE', '5G', '4G+', '5G+', 'LTE']
        : rawNet === '4G'
        ? ['4G+', '4G', 'VoLTE', 'LTE']
        : ['LTE', rawNet, 'VoLTE'];
      networkLabel = netChoices[seed % netChoices.length];
    }

    const notifCount = 1 + (seed % 4);
    const poolCopy = NOTIF_ICON_POOL.slice();
    for (let i = poolCopy.length - 1; i > 0; i--) {
      const j = Math.floor(seededRand(seed, 20 + i) * (i + 1));
      [poolCopy[i], poolCopy[j]] = [poolCopy[j], poolCopy[i]];
    }

    return {
      seed,
      battery,
      charging,
      showPctText,
      networkLabel,
      signalBars: r3 < 0.45 ? 3 : 4,
      showWifi: pb.showWifi !== false,
      wifiLevel: r4 < 0.35 ? 2 : 3,
      notifs: poolCopy.slice(0, notifCount),
      overflowDot: notifCount >= 3 && (seed % 2 === 0),
      notifLeadGap: 6 + (seed % 3) * 2,
      notifItemGap: 4 + (seed % 2) * 2,
      extraRightIcon: r5 < 0.28 ? 'alarm' : r5 < 0.52 ? 'silent' : r5 < 0.68 ? 'bt' : '',
      iosLocation: seed % 3 === 1,
      encText: ENC_VARIANTS[seed % ENC_VARIANTS.length],
      composerPlaceholder: (state.androidHeader === 'modern' || seed % 3 === 0) ? 'Message' : 'Type a message',
    };
  }

  function bumpStatusSeed(notify = true) {
    if (!state.phoneBar) state.phoneBar = createDefaultState().phoneBar;
    state.phoneBar.notifSeed = (Number(state.phoneBar.notifSeed || 1) % 999) + 1;
    saveState();
    syncProfileAndDeviceUI();
    renderPreview(false);
    if (notify) showToast('Notifications & layout varied!');
  }

  function renderStatusNotifSvg(kind) {
    const s = 'width="11" height="11" viewBox="0 0 24 24"';
    if (kind === 'whatsapp') return `<svg ${s} fill="currentColor"><path d="M12 2a9.8 9.8 0 0 0-8.4 14.9L2.4 22l5.3-1.3A9.8 9.8 0 1 0 12 2zm4.6 13.7c-.2.5-1.1 1-1.6 1.1-.4.1-.9.1-1.5-.1-2.5-.8-4.2-2.6-5.2-4.1-.4-.6-.8-1.4-.8-2.2 0-.8.4-1.2.6-1.4.2-.2.5-.2.7-.2h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2.1.4 0 .5l-.4.6c-.1.1-.2.3-.1.5.5.9 1.2 1.6 2.1 2.1.2.1.4.1.5-.1l.6-.7c.2-.2.3-.2.5-.1l1.5.7c.2.1.4.2.4.4.1.2 0 .6-.1.8z"/></svg>`;
    if (kind === 'mail') return `<svg ${s} fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>`;
    if (kind === 'bell') return `<svg ${s} fill="currentColor"><path d="M12 22a2.2 2.2 0 0 0 2.2-2H9.8A2.2 2.2 0 0 0 12 22zm6-6v-5a6 6 0 0 0-4.8-5.9V4a1.2 1.2 0 0 0-2.4 0v1.1A6 6 0 0 0 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>`;
    if (kind === 'missed') return `<svg ${s} fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l5 5 5-5"/><path d="M3 13V8h5"/><path d="M21 16.5c-2.5-1.5-5.5-2.3-9-2.3-2 0-3.8.3-5.4.8"/></svg>`;
    if (kind === 'alarm') return `<svg ${s} fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5v4l2.5 1.5M5 3L2 6m20 0l-3-3"/></svg>`;
    if (kind === 'silent') return `<svg ${s} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M13.7 21a2 2 0 0 1-3.4 0M18.6 18H4l1.5-2.5V10a6.5 6.5 0 0 1 1.1-3.6M10.4 4.2A6.5 6.5 0 0 1 18.5 10v3.5M2 2l20 20"/></svg>`;
    if (kind === 'download') return `<svg ${s} fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m-5-4l5 5 5-5M5 20h14"/></svg>`;
    return `<svg ${s} fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4m8-4v4M3 10h18"/></svg>`;
  }

  function renderChatStreamHtml() {
    const bar = getEffectivePhoneBar();
    const encHtml = state.showEncryptionBanner ? `
      <div class="wa-pill-row">
        <div class="wa-enc-pill">${escapeHtml(bar.encText)}</div>
      </div>
    ` : '';

    const entries = buildRenderEntries();
    const streamHtml = entries.map(entry => {
      if (entry.type === 'auto_date') {
        return `<div class="wa-pill-row"><div class="wa-date-pill">${escapeHtml(entry.label)}</div></div>`;
      }
      if (entry.type === 'manual_date') {
        const isSysBanner = /^[🔒🔐🛡️]/.test(entry.msg.text || '');
        return `
          <div class="wa-pill-row" data-msg-id="${entry.msg.id}">
            <div class="${isSysBanner ? 'wa-enc-pill' : 'wa-date-pill'}">${escapeHtml(entry.msg.text)}</div>
            <div class="bubble-hover-bar">
              <button class="bhb-btn" data-p-act="up">↑</button>
              <button class="bhb-btn" data-p-act="down">↓</button>
              <button class="bhb-btn" data-p-act="edit">Edit</button>
              <button class="bhb-btn danger" data-p-act="del">✕</button>
            </div>
          </div>
        `;
      }
      return renderMessageBubbleHtml(entry.msg, entry.isNewGroup, entry.isLastInGroup);
    }).join('');

    return encHtml + streamHtml;
  }

  function getWallpaperStyle() {
    if (state.wallpaper.type === 'custom' && state.wallpaper.customUrl) {
      return `background-image: url('${state.wallpaper.customUrl}');`;
    }
    if (state.wallpaper.type === 'doodle' || state.wallpaper.type === 'doodle-grad' || state.wallpaper.type === 'aurora') {
      if (isDarkAppearance()) {
        return `background-image: url('${WA_DOODLE_DARK_URL}');`;
      }
      const lightUrl = getLightDoodleUrl();
      if (lightUrl) return `background-image: url('${lightUrl}');`;
      warmLightDoodleUrl();
      return `background-image: ${buildDoodleWallpaperUrl(false)};`;
    }
    return '';
  }

  function renderQuickRoleStrip() {
    const isMe = state.composerRole === 'me';
    return `
      <div class="quick-role-strip">
        <span style="padding:0 4px;">Send as:</span>
        <button class="qr-btn ${isMe ? 'active-me' : ''}" data-quick-role="me" type="button">You</button>
        <button class="qr-btn ${!isMe ? 'active-them' : ''}" data-quick-role="them" type="button">${escapeHtml(state.contact.name.split(' ')[0] || 'Contact')}</button>
      </div>
    `;
  }

  /* =========================================================
     RENDER PREVIEW (MOBILE OR WEB)
     ========================================================= */
  function renderPreview(scrollToBottom = false) {
    const root = document.getElementById('waRoot');
    const theme = getResolvedTheme();
    root.className = 'wa-root' + (theme.isDark ? ' dark' : '') + (theme.isGlass ? ' glass' : '');
    applyPreviewThemeVars(root, theme);
    const wpStyle = getWallpaperStyle();

    if (state.previewMode === 'mobile') {
      const osCls = state.mobileOS === 'ios' ? 'ios' : 'android';
      const hdrCls = (osCls === 'android' && state.androidHeader === 'modern') ? 'modern-header' : '';
      const isModernAndroid = osCls === 'android' && state.androidHeader === 'modern';
      const isTyping = (state.contact.status || '').toLowerCase().includes('typing');
      const bar = getEffectivePhoneBar();
      const netLabel = bar.networkLabel;
      const batPct = bar.battery;
      const notifsHtml = bar.notifs.length ? `
        <span class="sb-notifs" style="margin-left:${bar.notifLeadGap}px;gap:${bar.notifItemGap}px;">
          ${bar.notifs.map(k => `<span class="sb-notif-ico">${renderStatusNotifSvg(k)}</span>`).join('')}
          ${bar.overflowDot ? '<span class="sb-overflow-dot"></span>' : ''}
        </span>
      ` : '';
      const extraRightHtml = bar.extraRightIcon === 'alarm'
        ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" style="opacity:0.85;"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5v4l2.5 1.5M5 3L2 6m20 0l-3-3"/></svg>'
        : bar.extraRightIcon === 'silent'
        ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" style="opacity:0.85;"><path d="M18.6 18H4l1.5-2.5V10a6.5 6.5 0 0 1 1.1-3.6M10.4 4.2A6.5 6.5 0 0 1 18.5 10v3.5M2 2l20 20"/></svg>'
        : bar.extraRightIcon === 'bt'
        ? '<svg width="10" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="opacity:0.85;"><path d="M6.5 6.5l11 11L12 22V2l5.5 5.5-11 11"/></svg>'
        : '';

      const liveBarTime = getPhoneBarDisplayTime();
      const statusBarHtml = osCls === 'ios' ? `
        <div class="phone-statusbar">
          <div class="ios-island"></div>
          <span class="sb-left" style="gap:4px;">
            <span style="font-weight:700;letter-spacing:-0.01em;">${escapeHtml(liveBarTime)}</span>
            ${bar.iosLocation ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style="opacity:0.88;"><polygon points="3,11 22,2 13,21 11,13"/></svg>' : ''}
          </span>
          <div class="sb-right" style="gap:6px;">
            <svg width="15" height="11" viewBox="0 0 18 12" fill="currentColor">
              <rect x="1" y="8" width="2.6" height="4" rx="0.8"/>
              <rect x="5.2" y="5.5" width="2.6" height="6.5" rx="0.8"/>
              <rect x="9.4" y="3" width="2.6" height="9" rx="0.8"/>
              <rect x="13.6" y="0.5" width="2.6" height="11.5" rx="0.8" opacity="${bar.signalBars >= 4 ? '1' : '0.36'}"/>
            </svg>
            ${bar.showWifi ? `
              <svg width="14" height="11" viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round">
                <path d="M2 6a14 14 0 0 1 20 0" opacity="${bar.wifiLevel >= 3 ? '1' : '0.35'}"/><path d="M6 10.5a8.5 8.5 0 0 1 12 0"/><circle cx="12" cy="15.5" r="1.5" fill="currentColor" stroke="none"/>
              </svg>
            ` : (netLabel ? `<span style="font-size:10px;font-weight:600;">${escapeHtml(netLabel)}</span>` : '')}
            <span class="battery-pill">
              <span class="battery-icon"><span class="battery-fill" style="width:${batPct}%"></span></span>
              ${bar.charging ? '<svg width="8" height="10" viewBox="0 0 12 16" fill="currentColor" style="opacity:0.92;"><polygon points="7,0 1,9 5.5,9 4.5,16 11,6.5 6.5,6.5"/></svg>' : ''}
            </span>
          </div>
        </div>
      ` : `
        <div class="phone-statusbar">
          <div class="android-camera"></div>
          <div class="sb-left">
            <span style="font-weight:600;letter-spacing:-0.01em;">${escapeHtml(liveBarTime)}</span>
            ${notifsHtml}
          </div>
          <div class="sb-right">
            ${extraRightHtml}
            ${bar.showWifi ? `
              <svg width="14" height="11" viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                <path d="M2.5 6.5a13.5 13.5 0 0 1 19 0" opacity="${bar.wifiLevel >= 3 ? '1' : '0.35'}"/>
                <path d="M6.2 10.6a8.2 8.2 0 0 1 11.6 0"/>
                <circle cx="12" cy="15.2" r="1.5" fill="currentColor" stroke="none"/>
              </svg>
            ` : ''}
            <svg width="14" height="11" viewBox="0 0 16 12" fill="currentColor">
              <rect x="1" y="8" width="2.4" height="3.5" rx="0.6"/>
              <rect x="4.6" y="5.8" width="2.4" height="5.7" rx="0.6"/>
              <rect x="8.2" y="3.5" width="2.4" height="8" rx="0.6"/>
              <rect x="11.8" y="1" width="2.4" height="10.5" rx="0.6" opacity="${bar.signalBars >= 4 ? '1' : '0.34'}"/>
            </svg>
            ${netLabel ? `<span style="font-size:9.5px;font-weight:700;opacity:0.9;">${escapeHtml(netLabel)}</span>` : ''}
            <span class="battery-pill">
              ${bar.showPctText ? `<span style="font-size:10px;opacity:0.88;">${batPct}%</span>` : ''}
              <svg width="11" height="14" viewBox="0 0 12 16" fill="currentColor">
                <rect x="3.5" y="0.5" width="5" height="2" rx="0.6"/>
                <rect x="1.5" y="2.5" width="9" height="12.5" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.3"/>
                <rect x="2.6" y="${Math.round(3.5 + (1 - batPct / 100) * 10.5)}" width="6.8" height="${Math.round((batPct / 100) * 10.5)}" rx="0.6"/>
              </svg>
              ${bar.charging ? '<svg width="7" height="10" viewBox="0 0 12 16" fill="currentColor" style="margin-left:-1px;opacity:0.9;"><polygon points="7,0 1,9 5.5,9 4.5,16 11,6.5 6.5,6.5"/></svg>' : ''}
            </span>
          </div>
        </div>
      `;

      const iosUnreadHtml = state.iosUnreadCount && String(state.iosUnreadCount).trim()
        ? `<span class="ios-unread-count">${escapeHtml(state.iosUnreadCount)}</span>` : '';

      const chatHeaderHtml = `
        <div class="mobile-chat-header">
          <button class="icon-btn-flat" type="button" aria-label="Back">
            ${osCls === 'ios'
              ? `<span class="ios-back-wrap"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>${iosUnreadHtml}</span>`
              : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m6-7l-7 7 7 7"/></svg>'}
          </button>
          ${renderAvatarHtml(state.contact, osCls === 'ios' ? 34 : 36)}
          <div class="header-info">
            <div class="header-name">${escapeHtml(state.contact.name || 'Contact')}</div>
            <div class="header-sub ${isTyping ? 'typing' : ''}">${escapeHtml(state.contact.status || 'online')}</div>
          </div>
          <div class="header-icons">
            <button class="icon-btn-flat" type="button" title="Video Call">
              ${(osCls === 'ios' || isModernAndroid)
                ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="${osCls === 'ios' ? 'var(--wa-ios-tint)' : 'currentColor'}" stroke-width="1.85" stroke-linejoin="round"><rect x="2" y="6" width="14" height="12" rx="2.5"/><path d="M16 10l5-3v10l-5-3z"/></svg>`
                : '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>'}
            </button>
            <button class="icon-btn-flat" type="button" title="Voice Call">
              ${(osCls === 'ios' || isModernAndroid)
                ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${osCls === 'ios' ? 'var(--wa-ios-tint)' : 'currentColor'}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`
                : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z"/></svg>'}
            </button>
            ${osCls === 'android' ? `
              <button class="icon-btn-flat" type="button" title="More">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
              </button>
            ` : ''}
          </div>
        </div>
      `;

      const composerHtml = osCls === 'ios' ? `
        <div class="preview-composer-area">
          ${renderQuickRoleStrip()}
          <div class="ios-composer">
            <button class="icon-btn-flat" data-preview-attach="1" title="Attach file" type="button" style="color:var(--wa-ios-tint);">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>
            </button>
            <div class="ios-input-pill">
              <input class="preview-text-input" id="previewMsgInput" type="text" placeholder="Message" />
              <button class="icon-btn-flat" data-preview-attach="1" type="button" title="Stickers / Attach">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M15 3v6h6"/></svg>
              </button>
            </div>
            <button class="icon-btn-flat" data-preview-photo="1" title="Camera" type="button" style="color:var(--wa-ios-tint);">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            </button>
            <button class="icon-btn-flat" id="previewSendBtn" type="button" title="Send" style="color:var(--wa-ios-tint);">
              <svg id="previewFabIcon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>
            </button>
          </div>
          <div class="ios-home-bar"><div class="ios-home-pill"></div></div>
        </div>
      ` : `
        <div class="preview-composer-area">
          ${renderQuickRoleStrip()}
          <div class="android-composer">
            <div class="android-input-pill">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>
              <input class="preview-text-input" id="previewMsgInput" type="text" placeholder="${escapeHtml(bar.composerPlaceholder)}" />
              <button class="icon-btn-flat" data-preview-attach="1" title="Attach PDF / File" type="button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
              </button>
              <button class="icon-btn-flat" data-preview-photo="1" title="Attach Photo" type="button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
              </button>
            </div>
            <button class="android-send-fab" id="previewSendBtn" type="button" title="Send message" style="background:${theme.accent};">
              <svg id="previewFabIcon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>
            </button>
          </div>
          <div class="android-nav-bar"><div class="android-nav-pill"></div></div>
        </div>
      `;

      root.innerHTML = `
        <div class="mobile-device ${osCls} ${hdrCls}" id="captureTarget">
          <div class="mobile-screen">
            ${statusBarHtml}
            ${chatHeaderHtml}
            <div class="wa-chat-bg">
              <div class="wa-wallpaper-layer ${state.wallpaper.type === 'custom' ? 'custom-wp' : ''}" style="${wpStyle}"></div>
              <div class="wa-chat-scroll" id="waChatScroll">${renderChatStreamHtml()}</div>
              ${composerHtml}
            </div>
          </div>
        </div>
      `;
    } else {
      const lastMsg = [...state.messages].reverse().find(m => m.kind === 'message');
      let lastSnippet = 'No messages yet';
      let lastTime = '';
      if (lastMsg) {
        lastTime = formatTime(lastMsg.timeMinutes, state.timeFormat);
        const prefix = lastMsg.sender === 'me' ? '✓✓ ' : '';
        const attPart = lastMsg.attachment
          ? ({ pdf: '📄 ', video: '🎬 ', image: '📷 ', audio: '🎙️ ' }[lastMsg.attachment.type] || '') + (lastMsg.text || lastMsg.attachment.name)
          : lastMsg.text;
        lastSnippet = prefix + attPart;
      }

      const otherRows = state.sidebarChats.map(c => `
        <div class="web-chat-row">
          <div class="wa-avatar" style="background:${escapeHtml(c.color || '#6366f1')};">${escapeHtml(getInitials(c.name))}</div>
          <div class="web-chat-meta">
            <div class="web-chat-top">
              <div class="web-chat-name">${escapeHtml(c.name)}</div>
              <div class="web-chat-time">${escapeHtml(c.time)}</div>
            </div>
            <div class="web-chat-bottom">
              <div class="web-chat-last">${escapeHtml(c.lastMsg)}</div>
              ${c.unread > 0 ? `<span class="web-unread-badge">${c.unread}</span>` : ''}
            </div>
          </div>
        </div>
      `).join('');

      const isTyping = (state.contact.status || '').toLowerCase().includes('typing');

      root.innerHTML = `
        <div class="web-device" id="captureTarget">
          <div class="web-titlebar">
            <div class="win-dots">
              <span class="win-dot" style="background:#ef4444;"></span>
              <span class="win-dot" style="background:#f59e0b;"></span>
              <span class="win-dot" style="background:#22c55e;"></span>
            </div>
            <span>WhatsApp Web — ${escapeHtml(state.contact.name)}</span>
            <span style="font-size:11px;opacity:0.6;">Web Preview</span>
          </div>
          <div class="web-main">
            <div class="web-sidebar">
              <div class="web-sidebar-header">
                ${renderAvatarHtml(state.me, 38)}
                <div class="header-icons" style="gap:16px;">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                </div>
              </div>
              <div class="web-search-wrap">
                <div class="web-search-box">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>
                  <span>Search or start a new chat</span>
                </div>
              </div>
              <div class="web-filter-row">
                <span class="web-chip active">All</span>
                <span class="web-chip">Unread</span>
                <span class="web-chip">Favorites</span>
                <span class="web-chip">Groups</span>
              </div>
              <div class="wa-web-chatlist">
                <div class="web-chat-row active">
                  ${renderAvatarHtml(state.contact, 44)}
                  <div class="web-chat-meta">
                    <div class="web-chat-top">
                      <div class="web-chat-name">${escapeHtml(state.contact.name)}</div>
                      <div class="web-chat-time">${escapeHtml(lastTime)}</div>
                    </div>
                    <div class="web-chat-bottom">
                      <div class="web-chat-last">${escapeHtml(lastSnippet)}</div>
                    </div>
                  </div>
                </div>
                ${otherRows}
              </div>
            </div>

            <div class="web-chat-pane">
              <div class="web-chat-header">
                ${renderAvatarHtml(state.contact, 38)}
                <div class="header-info">
                  <div class="header-name">${escapeHtml(state.contact.name)}</div>
                  <div class="header-sub ${isTyping ? 'typing' : ''}">${escapeHtml(state.contact.status || 'online')}</div>
                </div>
                <div class="header-icons" style="color:var(--wa-header-sub);">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>
                </div>
              </div>
              <div class="wa-chat-bg">
                <div class="wa-wallpaper-layer ${state.wallpaper.type === 'custom' ? 'custom-wp' : ''}" style="${wpStyle}"></div>
                <div class="wa-chat-scroll" id="waChatScroll">${renderChatStreamHtml()}</div>
                <div class="preview-composer-area">
                  ${renderQuickRoleStrip()}
                  <div class="web-composer">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/></svg>
                    <button class="icon-btn-flat" data-preview-attach="1" title="Attach file (PDF / Video / Image)" type="button">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
                    </button>
                    <div class="web-input-box">
                      <input class="preview-text-input" id="previewMsgInput" type="text" placeholder="Type a message" />
                    </div>
                    <button class="icon-btn-flat" id="previewSendBtn" type="button" title="Send message" style="color:var(--wa-green);">
                      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    bindPreviewEvents();
    if (scrollToBottom) {
      const scroller = document.getElementById('waChatScroll');
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
    }
  }

  function bindPreviewEvents() {
    const scroller = document.getElementById('waChatScroll');
    if (scroller) {
      scroller.onclick = (e) => {
        const actBtn = e.target.closest('[data-p-act]');
        if (actBtn) {
          e.stopPropagation();
          const row = actBtn.closest('[data-msg-id]');
          const id = row?.dataset.msgId;
          const idx = state.messages.findIndex(m => m.id === id);
          if (idx === -1) return;
          const act = actBtn.dataset.pAct;
          if (act === 'up') moveMessage(idx, -1);
          else if (act === 'down') moveMessage(idx, 1);
          else if (act === 'nudge-') nudgeMessageTime(id, -1);
          else if (act === 'nudge+') nudgeMessageTime(id, 1);
          else if (act === 'flip') flipMessageSender(id);
          else if (act === 'ticks') cycleMessageTicks(id);
          else if (act === 'reply') {
            replyTargetId = id;
            renderReplyChip();
            showToast('Quoted reply attached to composer');
          }
          else if (act === 'edit') openEditModal(id);
          else if (act === 'del') deleteMessage(id);
          return;
        }

        const voiceBtn = e.target.closest('[data-play-voice]');
        if (voiceBtn) {
          e.stopPropagation();
          toggleVoicePlayback(voiceBtn.dataset.playVoice);
          return;
        }

        const mediaBox = e.target.closest('[data-open-media]');
        if (mediaBox) {
          openMediaViewer(mediaBox.dataset.openMedia);
        }
      };
    }

    document.querySelectorAll('[data-quick-role]').forEach(btn => {
      btn.onclick = () => {
        state.composerRole = btn.dataset.quickRole;
        syncComposerControls();
        renderPreview(false);
      };
    });

    const prevInput = document.getElementById('previewMsgInput');
    const prevSend = document.getElementById('previewSendBtn');
    const sendFromPreview = () => {
      if (!prevInput) return;
      const val = prevInput.value;
      if (!val.trim() && !stagedAttachment) return;
      if (state.composerRole === 'date') state.composerRole = 'me';
      sendMessageFromComposer(val);
    };
    if (prevInput) {
      prevInput.addEventListener('input', () => {
        const fabIcon = document.getElementById('previewFabIcon');
        if (!fabIcon) return;
        fabIcon.innerHTML = prevInput.value.trim()
          ? '<path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>'
          : '<path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/>';
      });
      prevInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendFromPreview();
        }
      });
    }
    if (prevSend) prevSend.onclick = sendFromPreview;

    document.querySelectorAll('[data-preview-attach]').forEach(btn => {
      btn.onclick = () => document.getElementById('fileInputPdf').click();
    });
    document.querySelectorAll('[data-preview-photo]').forEach(btn => {
      btn.onclick = () => document.getElementById('fileInputImage').click();
    });
  }

  function toggleVoicePlayback(id) {
    if (playingVoiceId === id) {
      playingVoiceId = null;
      clearTimeout(voicePlayTimer);
      renderPreview(false);
      return;
    }
    const m = state.messages.find(x => x.id === id);
    if (!m) return;
    playingVoiceId = id;
    renderPreview(false);
    if (m.attachment && m.attachment.mediaUrl) {
      const a = new Audio(m.attachment.mediaUrl);
      a.onended = () => { playingVoiceId = null; renderPreview(false); };
      a.play().catch(() => {});
    } else {
      clearTimeout(voicePlayTimer);
      voicePlayTimer = setTimeout(() => { playingVoiceId = null; renderPreview(false); }, 2500);
    }
  }

  /* =========================================================
     MEDIA LIGHTBOX VIEWER
     ========================================================= */
  function openMediaViewer(msgId) {
    const m = state.messages.find(x => x.id === msgId);
    if (!m || !m.attachment) return;
    const att = m.attachment;
    const modal = document.getElementById('mediaViewerModal');
    const body = document.getElementById('mediaViewerBody');
    const dl = document.getElementById('mediaViewerDownload');
    document.getElementById('mediaViewerTitle').textContent = att.name || 'Attachment';

    if (att.mediaUrl || att.dataUrl) {
      dl.href = att.mediaUrl || att.dataUrl;
      dl.download = att.name || 'attachment';
      dl.style.display = 'inline-flex';
    } else {
      dl.style.display = 'none';
    }

    if (att.type === 'image') {
      body.innerHTML = `<img src="${att.dataUrl || att.mediaUrl}" alt="" />`;
    } else if (att.type === 'video') {
      if (att.mediaUrl) {
        body.innerHTML = `<video src="${att.mediaUrl}" controls autoplay></video>`;
      } else {
        body.innerHTML = `
          <img src="${att.dataUrl}" alt="" />
          <div style="font-size:12.5px;color:#94a3b8;">Sample mock video thumbnail (${escapeHtml(att.sizeText)}). Upload a real .mp4/.webm file to play full video!</div>
        `;
      }
    } else if (att.type === 'pdf') {
      if (att.mediaUrl && att.name.toLowerCase().endsWith('.pdf')) {
        body.innerHTML = `<iframe src="${att.mediaUrl}"></iframe>`;
      } else {
        body.innerHTML = `
          <div style="padding:28px;text-align:center;background:#0f172a;border-radius:10px;width:100%;">
            <div style="font-size:44px;margin-bottom:8px;">📄</div>
            <div style="font-size:16px;font-weight:700;">${escapeHtml(att.name)}</div>
            <div style="font-size:13px;color:#94a3b8;margin-top:4px;">${escapeHtml(att.sizeText)}</div>
            <div style="font-size:12px;color:#64748b;margin-top:10px;">Upload a real PDF file via the 📄 PDF button to preview live PDF pages inside this modal.</div>
          </div>
        `;
      }
    }
    modal.classList.add('open');
  }

  /* =========================================================
     EDIT MODAL
     ========================================================= */
  function openEditModal(id) {
    const m = state.messages.find(x => x.id === id);
    if (!m) return;
    editingMsgId = id;
    document.getElementById('editRole').value = m.kind === 'date' ? 'date' : m.sender;
    document.getElementById('editTicks').value = m.ticks || 'read';
    document.getElementById('editDateInput').value = m.dateValue || toIsoDate(new Date());
    document.getElementById('editTimeInput').value = formatTime(m.timeMinutes || 600, state.timeFormat);
    document.getElementById('editText').value = m.text || '';
    document.getElementById('editReaction').value = m.reaction || '';
    document.getElementById('editForwarded').checked = Boolean(m.forwarded);

    const repSel = document.getElementById('editReplySelect');
    repSel.innerHTML = '<option value="">None</option>';
    state.messages.forEach(other => {
      if (other.id === id || other.kind !== 'message') return;
      const who = other.sender === 'me' ? state.me.name : state.contact.name;
      const sn = (other.text || (other.attachment ? other.attachment.name : '')).slice(0, 32);
      const opt = document.createElement('option');
      opt.value = other.id;
      opt.textContent = `${who}: ${sn}`;
      if (m.replyToId === other.id) opt.selected = true;
      repSel.appendChild(opt);
    });

    const attWrap = document.getElementById('editAttachFields');
    const pdfPrevWrap = document.getElementById('editPdfPreviewWrap');
    if (m.attachment) {
      attWrap.style.display = 'flex';
      document.getElementById('editAttachName').value = m.attachment.name || '';
      document.getElementById('editAttachMeta').value = m.attachment.sizeText || '';
      if (pdfPrevWrap) {
        pdfPrevWrap.style.display = m.attachment.type === 'pdf' ? 'flex' : 'none';
        document.getElementById('chkEditPdfPreview').checked = Boolean(m.attachment.showPreviewStrip);
      }
    } else {
      attWrap.style.display = 'none';
      if (pdfPrevWrap) pdfPrevWrap.style.display = 'none';
    }

    syncEditModalFields();
    document.getElementById('editModal').classList.add('open');
  }

  function syncEditModalFields() {
    const role = document.getElementById('editRole').value;
    const isDate = role === 'date';
    document.getElementById('editTicksBox').style.display = role === 'me' ? 'block' : 'none';
    document.getElementById('editTimeRow').style.display = isDate ? 'none' : 'block';
    document.getElementById('editExtraRow').style.display = isDate ? 'none' : 'flex';
    document.getElementById('editFwdLabel').style.display = isDate ? 'none' : 'flex';
  }

  /* =========================================================
     PROFILE & DEVICE PANEL SYNC
     ========================================================= */
  function syncProfileAndDeviceUI() {
    document.getElementById('inpContactName').value = state.contact.name;
    document.getElementById('inpContactStatus').value = state.contact.status;
    document.getElementById('inpContactColor').value = state.contact.avatarColor || '#00a884';
    document.getElementById('inpMeName').value = state.me.name;
    document.getElementById('chkEncBanner').checked = state.showEncryptionBanner;

    const syncSys = state.phoneBar.syncSystemTime !== false;
    document.getElementById('chkSyncSysTime').checked = syncSys;
    document.getElementById('liveClockBadge').textContent = syncSys ? '● LIVE SYSTEM' : 'CUSTOM TIME';
    document.getElementById('liveClockBadge').style.color = syncSys ? '#34d399' : '#94a3b8';
    document.getElementById('inpPhoneTime').value = getPhoneBarDisplayTime();
    document.getElementById('inpBattery').value = state.phoneBar.battery;
    document.getElementById('selNetwork').value = state.phoneBar.network;
    document.getElementById('chkShowWifi').checked = state.phoneBar.showWifi;
    const dynEl = document.getElementById('chkDynamicNotifs');
    if (dynEl) dynEl.checked = state.phoneBar.dynamicNotifs !== false;
    const autoVaryEl = document.getElementById('chkAutoVaryExport');
    if (autoVaryEl) autoVaryEl.checked = state.phoneBar.autoVaryOnExport !== false;
    document.getElementById('inpIosUnread').value = state.iosUnreadCount ?? '';

    const syncBtn = document.getElementById('btnGitHubSync');
    if (syncBtn) {
      const ra = window.__WA_REMOTE_ASSETS__;
      syncBtn.textContent = (ra && ra.statusText) ? ra.statusText : '🔄 Refresh';
    }

    const syncSeg = (id, val, cls = '.seg-btn', attr = 'val') => {
      const el = document.getElementById(id);
      if (!el) return;
      el.querySelectorAll(cls).forEach(b => b.classList.toggle('active', b.dataset[attr] === val));
    };
    syncSeg('devModeSeg', state.previewMode);
    syncSeg('toolbarModeSeg', state.previewMode);
    syncSeg('devOsSeg', state.mobileOS);
    syncSeg('toolbarOsSeg', state.mobileOS);
    syncSeg('devAndroidHeaderSeg', state.androidHeader);
    syncSeg('devThemeGrid', state.waTheme, '.theme-chip');
    syncSeg('colorThemeGrid', state.chatColorTheme || 'green', '.swatch-btn', 'color');
    syncSeg('devTimeFmtSeg', state.timeFormat);
    syncSeg('wallpaperSeg', state.wallpaper.type, '.theme-chip');

    document.getElementById('toolbarOsSeg').style.display = state.previewMode === 'mobile' ? 'grid' : 'none';
    document.getElementById('iosExtraRow').style.display = (state.previewMode === 'mobile' && state.mobileOS === 'ios') ? 'flex' : 'none';
    document.getElementById('glassOpacityRow').style.display = isGlassAppearance() ? 'block' : 'none';
    document.getElementById('rngGlassOpacity').value = state.glassOpacity ?? 60;
    document.getElementById('glassOpacityVal').textContent = (state.glassOpacity ?? 60) + '%';
    document.getElementById('toolbarThemeSelect').value = state.waTheme;
    document.getElementById('toolbarColorSelect').value = state.chatColorTheme || 'green';

    const scWrap = document.getElementById('sidebarChatsEditor');
    scWrap.innerHTML = '';
    state.sidebarChats.forEach((c, i) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.innerHTML = `
        <input type="text" value="${escapeHtml(c.name)}" data-sc-idx="${i}" data-sc-field="name" placeholder="Name" />
        <input type="text" value="${escapeHtml(c.lastMsg)}" data-sc-idx="${i}" data-sc-field="lastMsg" placeholder="Last message" />
        <input type="text" value="${escapeHtml(c.time)}" data-sc-idx="${i}" data-sc-field="time" style="max-width:75px;" />
      `;
      scWrap.appendChild(row);
    });
    scWrap.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => {
        const i = parseInt(inp.dataset.scIdx, 10);
        state.sidebarChats[i][inp.dataset.scField] = inp.value;
        saveState();
        if (state.previewMode === 'web') renderPreview(false);
      });
    });

    applyZoom();
  }

  function applyZoom() {
    document.getElementById('zoomLabel').textContent = state.zoom + '%';
    document.getElementById('previewScaleWrap').style.transform = `scale(${state.zoom / 100})`;
  }

  function renderAll(scrollToBottom = false) {
    renderTimeline();
    renderPreview(scrollToBottom);
  }

  /* =========================================================
     PURE CANVAS HIGH-DPI PNG EXPORTER (100% OFFLINE & FILE:// SAFE)
     ========================================================= */
  function loadImageSafe(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = typeof r === 'number' ? { tl: r, tr: r, br: r, bl: r } : r;
    ctx.beginPath();
    ctx.moveTo(x + rad.tl, y);
    ctx.lineTo(x + w - rad.tr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad.tr);
    ctx.lineTo(x + w, y + h - rad.br);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad.br, y + h);
    ctx.lineTo(x + rad.bl, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad.bl);
    ctx.lineTo(x, y + rad.tl);
    ctx.quadraticCurveTo(x, y, x + rad.tl, y);
    ctx.closePath();
  }

  function measureAndWrapFormattedText(ctx, text, maxWidth, fontBase = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif') {
    const linesOut = [];
    const rawLines = String(text || '').split('\n');
    rawLines.forEach(rawLine => {
      const runs = tokenizeLine(rawLine);
      if (runs.length === 0) {
        linesOut.push([]);
        return;
      }
      const words = [];
      runs.forEach(r => {
        const parts = r.text.split(/(\s+)/);
        parts.forEach(p => {
          if (p.length > 0) words.push({ ...r, text: p });
        });
      });

      let curLine = [];
      let curW = 0;

      const setFont = (r) => {
        let style = '';
        if (r.italic) style += 'italic ';
        if (r.bold) style += '700 ';
        ctx.font = r.code
          ? '12.5px ui-monospace, Consolas, monospace'
          : `${style}${fontBase}`;
      };

      words.forEach(w => {
        setFont(w);
        const ww = ctx.measureText(w.text).width;
        if (curW + ww > maxWidth && curLine.length > 0 && w.text.trim() !== '') {
          linesOut.push(curLine);
          curLine = [];
          curW = 0;
          if (/^\s+$/.test(w.text)) return;
        }
        if (ww > maxWidth) {
          let chunk = '';
          for (const ch of w.text) {
            const test = chunk + ch;
            if (ctx.measureText(test).width > maxWidth && chunk.length > 0) {
              curLine.push({ ...w, text: chunk });
              linesOut.push(curLine);
              curLine = [];
              curW = 0;
              chunk = ch;
            } else {
              chunk = test;
            }
          }
          if (chunk) {
            curLine.push({ ...w, text: chunk });
            curW = ctx.measureText(chunk).width;
          }
        } else {
          curLine.push(w);
          curW += ww;
        }
      });
      if (curLine.length > 0) linesOut.push(curLine);
    });
    return linesOut;
  }

  function drawPhoneHandsetIcon(ctx, cx, cy, size, filled, color) {
    const s = size / 24;
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(6.62, 10.79);
    ctx.bezierCurveTo(8.06, 13.62, 10.38, 15.93, 13.21, 17.38);
    ctx.lineTo(15.41, 15.18);
    ctx.bezierCurveTo(15.68, 14.91, 16.08, 14.82, 16.43, 14.94);
    ctx.bezierCurveTo(17.55, 15.31, 18.76, 15.51, 20.0, 15.51);
    ctx.bezierCurveTo(20.55, 15.51, 21.0, 15.96, 21.0, 16.51);
    ctx.lineTo(21.0, 20.0);
    ctx.bezierCurveTo(21.0, 20.55, 20.55, 21.0, 20.0, 21.0);
    ctx.bezierCurveTo(10.61, 21.0, 3.0, 13.39, 3.0, 4.0);
    ctx.bezierCurveTo(3.0, 3.45, 3.45, 3.0, 4.0, 3.0);
    ctx.lineTo(7.5, 3.0);
    ctx.bezierCurveTo(8.05, 3.0, 8.5, 3.45, 8.5, 4.0);
    ctx.bezierCurveTo(8.5, 5.25, 8.7, 6.45, 9.07, 7.57);
    ctx.bezierCurveTo(9.18, 7.92, 9.10, 8.31, 8.82, 8.59);
    ctx.lineTo(6.62, 10.79);
    ctx.closePath();
    if (filled) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.9 / s;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawVideoCamIcon(ctx, cx, cy, size, filled, color) {
    const s = size / 24;
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(s, s);
    roundRectPath(ctx, 2, 6, 13.5, 12, 2.4);
    if (filled) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.9 / s;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(15.5, 10);
    ctx.lineTo(21.5, 6.8);
    ctx.lineTo(21.5, 17.2);
    ctx.lineTo(15.5, 14);
    ctx.closePath();
    if (filled) {
      ctx.fill();
    } else {
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWifiArcsCanvas(ctx, cx, baseY, level, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, baseY - 1, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(cx, baseY - 0.8, 4.6, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();
    ctx.globalAlpha = level >= 3 ? 1 : 0.34;
    ctx.beginPath();
    ctx.arc(cx, baseY - 0.8, 8.1, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();
    ctx.restore();
  }

  function drawStatusNotifCanvas(ctx, kind, cx, cy, color) {
    const size = 10;
    const s = size / 24;
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(s, s);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.2 / s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.88;
    if (kind === 'whatsapp') {
      ctx.beginPath();
      ctx.arc(12, 11.5, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(5.5, 17); ctx.lineTo(3.5, 21.5); ctx.lineTo(8.8, 19.5); ctx.fill();
    } else if (kind === 'mail') {
      roundRectPath(ctx, 2.5, 5, 19, 14, 2);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, 7); ctx.lineTo(12, 13.5); ctx.lineTo(21, 7); ctx.stroke();
    } else if (kind === 'bell') {
      ctx.beginPath();
      ctx.arc(12, 10.5, 5.5, Math.PI, 0);
      ctx.lineTo(19, 16.5); ctx.lineTo(5, 16.5); ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.arc(12, 19.5, 2, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'missed') {
      ctx.beginPath(); ctx.moveTo(3, 8); ctx.lineTo(8.5, 13.5); ctx.lineTo(15, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, 13); ctx.lineTo(3, 8); ctx.lineTo(8, 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, 18.5); ctx.quadraticCurveTo(12, 14, 20, 18.5); ctx.stroke();
    } else if (kind === 'alarm') {
      ctx.beginPath(); ctx.arc(12, 13, 7.2, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(12, 9.5); ctx.lineTo(12, 13.2); ctx.lineTo(14.8, 14.8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5, 3.5); ctx.lineTo(2.5, 6); ctx.moveTo(19, 3.5); ctx.lineTo(21.5, 6); ctx.stroke();
    } else if (kind === 'silent') {
      ctx.beginPath(); ctx.arc(12, 11, 5.5, Math.PI, 0); ctx.lineTo(18.5, 17); ctx.lineTo(5.5, 17); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, 3); ctx.lineTo(21, 21); ctx.stroke();
    } else if (kind === 'download') {
      ctx.beginPath(); ctx.moveTo(12, 4); ctx.lineTo(12, 15.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(7, 11); ctx.lineTo(12, 16); ctx.lineTo(17, 11); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4.5, 20); ctx.lineTo(19.5, 20); ctx.stroke();
    } else {
      roundRectPath(ctx, 3, 4.5, 18, 16.5, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 2.5); ctx.lineTo(8, 6); ctx.moveTo(16, 2.5); ctx.lineTo(16, 6); ctx.moveTo(3, 10); ctx.lineTo(21, 10); ctx.stroke();
    }
    ctx.restore();
  }

  async function exportChatPNG(fullLength = false) {
    showToast('Rendering PNG screenshot...');
    const theme = getResolvedTheme();
    const isDark = theme.isDark;
    const isGlass = theme.isGlass;
    const isWeb = state.previewMode === 'web';
    const isIos = !isWeb && state.mobileOS === 'ios';
    const isModernAndroid = !isWeb && !isIos && state.androidHeader === 'modern';
    const bar = getEffectivePhoneBar();
    const colors = {
      bg: theme.bg,
      statusBg: theme.statusBg,
      header: theme.header,
      headerText: theme.headerText,
      headerSub: theme.headerSub,
      inBg: theme.inBg,
      outBg: theme.outBg,
      text: theme.text,
      meta: theme.meta,
      tick: theme.tick,
      tickRead: theme.tickRead,
      pillBg: theme.pillBg,
      pillText: theme.pillText,
      encBg: theme.encBg,
      encText: theme.encText,
      cardInner: theme.cardInner,
      link: theme.link,
      composerBg: theme.composerBg,
      inputBg: theme.inputBg,
      sidebarBg: theme.sidebarBg,
      sidebarActive: theme.sidebarActive,
      border: theme.border,
      accent: theme.accent
    };

    const imgCache = {};
    imgCache.contactAvatar = await loadImageSafe(state.contact.avatarDataUrl);
    imgCache.meAvatar = await loadImageSafe(state.me.avatarDataUrl);
    imgCache.wallpaper = state.wallpaper.type === 'custom' ? await loadImageSafe(state.wallpaper.customUrl) : null;
    if (state.wallpaper.type === 'doodle' || state.wallpaper.type === 'doodle-grad' || state.wallpaper.type === 'aurora') {
      const dUrl = isDark ? WA_DOODLE_DARK_URL : (getLightDoodleUrl() || WA_DOODLE_DARK_URL);
      imgCache.doodleTile = await loadImageSafe(dUrl);
    }
    for (const m of state.messages) {
      if (m.attachment && (m.attachment.dataUrl || m.attachment.mediaUrl) && (m.attachment.type === 'image' || m.attachment.type === 'video')) {
        imgCache[m.id] = await loadImageSafe(m.attachment.dataUrl || m.attachment.mediaUrl);
      }
    }

    const sidebarW = isWeb ? 300 : 0;
    const chatW = isWeb ? 680 : 390;
    const totalW = sidebarW + chatW;
    const topChromeH = isWeb ? 56 : (isIos ? 88 : 78);
    const bottomChromeH = isWeb ? 58 : (isIos ? 68 : 58);
    const maxBubbleW = isWeb ? Math.round(chatW * 0.64) : Math.round(chatW * 0.80);
    const chatPadX = isWeb ? 36 : 14;

    const mCanvas = document.createElement('canvas');
    const mCtx = mCanvas.getContext('2d');
    const itemsLayout = [];
    let curY = 12;

    if (state.showEncryptionBanner) {
      const encText = bar.encText || ENC_VARIANTS[0];
      const encLines = measureAndWrapFormattedText(mCtx, encText, chatW - 90, '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif');
      const h = encLines.length * 15 + 14;
      itemsLayout.push({ kind: 'enc', y: curY, h, lines: encLines });
      curY += h + 10;
    }

    const renderEntries = buildRenderEntries();
    renderEntries.forEach(entry => {
      if (entry.type === 'auto_date' || entry.type === 'manual_date') {
        const label = entry.type === 'auto_date' ? entry.label : (entry.msg.text || '');
        const isSysBanner = entry.type === 'manual_date' && /^[🔒🔐🛡️]/.test(label);
        if (isSysBanner || label.length > 34) {
          const lines = measureAndWrapFormattedText(mCtx, label, chatW - 90, '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif');
          const h = lines.length * 15 + 14;
          itemsLayout.push({ kind: isSysBanner ? 'enc' : 'date_multi', label, lines, y: curY, w: Math.min(chatW - 44, 340), h });
          curY += h + 10;
        } else {
          mCtx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
          const tw = mCtx.measureText(label.toUpperCase()).width;
          const w = Math.min(chatW - 40, tw + 24);
          const h = 24;
          itemsLayout.push({ kind: 'date', label, y: curY, w, h });
          curY += h + 10;
        }
        return;
      }

      const m = entry.msg;
      const isNewGroup = entry.isNewGroup;
      if (isNewGroup) curY += 7;

      const att = m.attachment;
      const hasText = Boolean(m.text && m.text.trim());
      const innerPadX = 10;
      const innerPadY = 7;
      let contentW = 0;
      let h = innerPadY * 2;
      let quoteObj = null;
      let attLayout = null;
      let textLines = [];
      const metaReserve = m.sender === 'me' ? 68 : 52;
      let lastLineW = 0;

      if (m.forwarded) {
        h += 16;
        contentW = Math.max(contentW, 95);
      }

      if (m.replyToId) {
        const q = state.messages.find(x => x.id === m.replyToId);
        if (q) {
          quoteObj = {
            author: q.sender === 'me' ? state.me.name : state.contact.name,
            text: q.text || (q.attachment ? `[${q.attachment.type.toUpperCase()}] ${q.attachment.name}` : ''),
            fromThem: q.sender === 'them'
          };
          h += 40;
          contentW = Math.max(contentW, Math.min(maxBubbleW - 22, 220));
        }
      }

      if (att) {
        if (att.type === 'image' || att.type === 'video') {
          const im = imgCache[m.id];
          const targetW = isWeb ? 290 : 255;
          let drawW = targetW;
          let drawH = 175;
          if (im && im.width && im.height) {
            const ratio = im.height / im.width;
            drawW = Math.min(targetW, im.width);
            drawH = Math.min(280, Math.max(100, Math.round(drawW * ratio)));
          }
          attLayout = { type: att.type, w: drawW, h: drawH, img: im };
          contentW = Math.max(contentW, drawW);
          h += drawH + (hasText ? 6 : 0);
        } else if (att.type === 'pdf') {
          const docW = isWeb ? 270 : 245;
          const stripH = att.showPreviewStrip ? 50 : 0;
          attLayout = { type: 'pdf', w: docW, h: 54 + stripH, stripH };
          contentW = Math.max(contentW, docW);
          h += (54 + stripH) + (hasText ? 6 : 12);
        } else if (att.type === 'audio') {
          const vW = 230;
          attLayout = { type: 'audio', w: vW, h: 48 };
          contentW = Math.max(contentW, vW);
          h += 48 + (hasText ? 4 : 10);
        }
      }

      if (hasText) {
        const fontStr = `${isWeb ? 14 : 13.5}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
        textLines = measureAndWrapFormattedText(mCtx, m.text, maxBubbleW - innerPadX * 2, fontStr);
        let maxLineW = 0;
        textLines.forEach((line, li) => {
          let lw = 0;
          line.forEach(r => {
            mCtx.font = r.code ? '12.5px Consolas, monospace' : `${r.italic ? 'italic ' : ''}${r.bold ? '700 ' : ''}${fontStr}`;
            lw += mCtx.measureText(r.text).width;
          });
          if (li === textLines.length - 1) {
            lastLineW = lw;
            maxLineW = Math.max(maxLineW, lw + metaReserve);
          } else {
            maxLineW = Math.max(maxLineW, lw);
          }
        });
        contentW = Math.max(contentW, Math.min(maxBubbleW - innerPadX * 2, maxLineW));
        h += textLines.length * 19;
        // If the final line is too wide to share space with timestamp + ticks, drop meta to a clean extra line
        const availW = Math.max(contentW, maxLineW);
        if (lastLineW + metaReserve > Math.min(maxBubbleW - innerPadX * 2, availW) + 2) {
          h += 17;
        }
      }

      const bW = Math.max(88, Math.min(maxBubbleW, contentW + innerPadX * 2));
      const reactionGap = m.reaction ? 14 : 0;
      itemsLayout.push({
        kind: 'message',
        msg: m,
        isNewGroup,
        isLastInGroup: entry.isLastInGroup,
        y: curY,
        w: bW,
        h,
        quoteObj,
        attLayout,
        textLines,
        mediaOnlyOverlay: Boolean(att && (att.type === 'image' || att.type === 'video') && !hasText)
      });
      curY += h + 3 + reactionGap;
    });

    const contentTotalH = curY + 14;
    const screenBodyH = isWeb ? 586 : 624;
    const drawBodyH = fullLength ? Math.max(screenBodyH, contentTotalH) : screenBodyH;
    const totalH = topChromeH + drawBodyH + bottomChromeH;

    const dpr = 2;
    const canvas = document.createElement('canvas');
    canvas.width = totalW * dpr;
    canvas.height = totalH * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // 1. Chat Background (extends cleanly through mobile bottom composer & nav bar)
    const fullBleedBg = isGlass || isIos;
    const bgY = fullBleedBg ? 0 : topChromeH;
    const bgH = fullBleedBg ? totalH : (isWeb ? drawBodyH : totalH - topChromeH);
    ctx.fillStyle = colors.bg;
    ctx.fillRect(sidebarW, bgY, chatW, bgH);

    if (theme.gradStops) {
      const gradBg = ctx.createLinearGradient(sidebarW, bgY, totalW, bgY + bgH);
      gradBg.addColorStop(0, theme.gradStops[0]);
      gradBg.addColorStop(0.52, theme.gradStops[1]);
      gradBg.addColorStop(1, theme.gradStops[2]);
      ctx.fillStyle = gradBg;
      ctx.fillRect(sidebarW, bgY, chatW, bgH);
    }

    if (imgCache.wallpaper) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(sidebarW, bgY, chatW, bgH);
      ctx.clip();
      const sc = Math.max(chatW / imgCache.wallpaper.width, bgH / imgCache.wallpaper.height);
      const dw = imgCache.wallpaper.width * sc;
      const dh = imgCache.wallpaper.height * sc;
      ctx.drawImage(imgCache.wallpaper, sidebarW + (chatW - dw) / 2, bgY + (bgH - dh) / 2, dw, dh);
      ctx.restore();
    } else if (state.wallpaper.type === 'doodle' || state.wallpaper.type === 'doodle-grad' || state.wallpaper.type === 'aurora') {
      ctx.save();
      ctx.beginPath();
      ctx.rect(sidebarW, bgY, chatW, bgH);
      ctx.clip();
      if (imgCache.doodleTile && imgCache.doodleTile.width) {
        const tileW = isWeb ? 460 : 390;
        const tileH = Math.round(tileW * (imgCache.doodleTile.height / imgCache.doodleTile.width));
        ctx.globalAlpha = isDark ? 0.48 : 0.36;
        for (let gy = bgY; gy < bgY + bgH; gy += tileH) {
          for (let gx = sidebarW; gx < totalW; gx += tileW) {
            ctx.drawImage(imgCache.doodleTile, gx, gy, tileW, tileH);
          }
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    // 2. Chat Messages (clipped to chat body)
    ctx.save();
    ctx.beginPath();
    ctx.rect(sidebarW, topChromeH, chatW, drawBodyH);
    ctx.clip();

    const scrollOffset = (!fullLength && contentTotalH > drawBodyH) ? (contentTotalH - drawBodyH) : 0;

    itemsLayout.forEach(it => {
      const y = topChromeH + it.y - scrollOffset;
      if (y + it.h < topChromeH - 20 || y > topChromeH + drawBodyH + 20) return;

      if (it.kind === 'enc' || it.kind === 'date_multi') {
        const bw = Math.min(chatW - 44, 340);
        const bx = sidebarW + (chatW - bw) / 2;
        ctx.fillStyle = it.kind === 'enc' ? colors.encBg : colors.pillBg;
        roundRectPath(ctx, bx, y, bw, it.h, 8);
        ctx.fill();
        ctx.fillStyle = it.kind === 'enc' ? colors.encText : colors.pillText;
        ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        it.lines.forEach((ln, li) => {
          const lineStr = ln.map(r => r.text).join('');
          ctx.fillText(lineStr, sidebarW + chatW / 2, y + 17 + li * 15);
        });
        ctx.textAlign = 'left';
        return;
      }

      if (it.kind === 'date') {
        const bx = sidebarW + (chatW - it.w) / 2;
        ctx.fillStyle = colors.pillBg;
        roundRectPath(ctx, bx, y, it.w, it.h, 7);
        ctx.fill();
        ctx.fillStyle = colors.pillText;
        ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(it.label.toUpperCase(), sidebarW + chatW / 2, y + 16);
        ctx.textAlign = 'left';
        return;
      }

      const m = it.msg;
      const isMe = m.sender === 'me';
      const bx = isMe ? (totalW - chatPadX - it.w) : (sidebarW + chatPadX);
      const bColor = isMe ? colors.outBg : colors.inBg;
      const bRadius = (isGlass || isIos) ? (isIos ? 15 : 13) : {
        tl: (!isMe && it.isNewGroup) ? 0 : 8,
        tr: (isMe && it.isNewGroup) ? 0 : 8,
        br: 8, bl: 8
      };

      ctx.fillStyle = 'rgba(0,0,0,0.09)';
      roundRectPath(ctx, bx, y + 1, it.w, it.h, bRadius);
      ctx.fill();

      ctx.fillStyle = bColor;
      roundRectPath(ctx, bx, y, it.w, it.h, bRadius);
      ctx.fill();

      if (isGlass) {
        ctx.strokeStyle = theme.bubbleBorder;
        ctx.lineWidth = 1;
        roundRectPath(ctx, bx, y, it.w, it.h, bRadius);
        ctx.stroke();
      } else if (isIos && it.isLastInGroup) {
        ctx.beginPath();
        if (isMe) {
          ctx.moveTo(bx + it.w - 4, y + it.h);
          ctx.quadraticCurveTo(bx + it.w + 3, y + it.h, bx + it.w + 6, y + it.h - 3);
          ctx.quadraticCurveTo(bx + it.w + 1, y + it.h - 5, bx + it.w, y + it.h - 11);
        } else {
          ctx.moveTo(bx + 4, y + it.h);
          ctx.quadraticCurveTo(bx - 3, y + it.h, bx - 6, y + it.h - 3);
          ctx.quadraticCurveTo(bx - 1, y + it.h - 5, bx, y + it.h - 11);
        }
        ctx.closePath();
        ctx.fill();
      } else if (!isIos && it.isNewGroup) {
        ctx.beginPath();
        if (isMe) {
          ctx.moveTo(bx + it.w - 1, y);
          ctx.lineTo(bx + it.w + 5.5, y);
          ctx.quadraticCurveTo(bx + it.w + 7, y + 0.8, bx + it.w + 5, y + 3);
          ctx.lineTo(bx + it.w - 1, y + 10.5);
        } else {
          ctx.moveTo(bx + 1, y);
          ctx.lineTo(bx - 5.5, y);
          ctx.quadraticCurveTo(bx - 7, y + 0.8, bx - 5, y + 3);
          ctx.lineTo(bx + 1, y + 10.5);
        }
        ctx.closePath();
        ctx.fill();
      }

      let curInnerY = y + (it.mediaOnlyOverlay ? 4 : 7);
      const padX = it.mediaOnlyOverlay ? 4 : 10;

      if (m.forwarded) {
        ctx.fillStyle = colors.meta;
        ctx.font = 'italic 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText('↪ Forwarded', bx + padX, curInnerY + 10);
        curInnerY += 16;
      }

      if (it.quoteObj) {
        const qw = it.w - padX * 2;
        ctx.fillStyle = colors.cardInner;
        roundRectPath(ctx, bx + padX, curInnerY, qw, 35, 6);
        ctx.fill();
        ctx.fillStyle = it.quoteObj.fromThem ? '#f15c6d' : '#06cf9c';
        ctx.fillRect(bx + padX, curInnerY, 3.5, 35);
        ctx.font = '600 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText(it.quoteObj.author, bx + padX + 9, curInnerY + 13);
        ctx.fillStyle = colors.meta;
        ctx.font = '11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText((it.quoteObj.text || '').slice(0, 34), bx + padX + 9, curInnerY + 28);
        curInnerY += 40;
      }

      if (it.attLayout) {
        const al = it.attLayout;
        if (al.type === 'image' || al.type === 'video') {
          const mw = it.w - padX * 2;
          ctx.save();
          roundRectPath(ctx, bx + padX, curInnerY, mw, al.h, 6);
          ctx.clip();
          if (al.img) {
            ctx.drawImage(al.img, bx + padX, curInnerY, mw, al.h);
          } else {
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(bx + padX, curInnerY, mw, al.h);
          }
          if (al.type === 'video') {
            ctx.fillStyle = 'rgba(11,20,26,0.58)';
            ctx.beginPath();
            ctx.arc(bx + padX + mw / 2, curInnerY + al.h / 2, 22, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.8)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.moveTo(bx + padX + mw / 2 - 6, curInnerY + al.h / 2 - 9);
            ctx.lineTo(bx + padX + mw / 2 - 6, curInnerY + al.h / 2 + 9);
            ctx.lineTo(bx + padX + mw / 2 + 10, curInnerY + al.h / 2);
            ctx.closePath();
            ctx.fill();

            const dur = m.attachment.durationSec ? formatDuration(m.attachment.durationSec) : (m.attachment.sizeText || '0:15').split('•')[0].trim();
            ctx.font = '500 11px -apple-system, sans-serif';
            ctx.fillText('🎥 ' + dur, bx + padX + 8, curInnerY + al.h - 8);
          }
          if (it.mediaOnlyOverlay) {
            const grad = ctx.createLinearGradient(0, curInnerY + al.h - 40, 0, curInnerY + al.h);
            grad.addColorStop(0, 'rgba(0,0,0,0)');
            grad.addColorStop(1, 'rgba(0,0,0,0.62)');
            ctx.fillStyle = grad;
            ctx.fillRect(bx + padX, curInnerY + al.h - 40, mw, 40);
          }
          ctx.restore();
          curInnerY += al.h + 6;
        } else if (al.type === 'pdf') {
          const dw = it.w - padX * 2;
          const ext = (m.attachment.name.split('.').pop() || 'PDF').toUpperCase().slice(0, 4);
          const badgeColor = ext === 'PDF' ? '#ea4335' : (ext === 'DOC' || ext === 'DOCX') ? '#2563eb' : (ext === 'XLS' || ext === 'XLSX') ? '#16a34a' : '#64748b';
          const sh = al.stripH || 0;
          if (sh > 0) {
            ctx.fillStyle = '#f8fafc';
            roundRectPath(ctx, bx + padX, curInnerY, dw, sh, { tl: 6, tr: 6, bl: 0, br: 0 });
            ctx.fill();
            ctx.fillStyle = '#0f172a';
            ctx.font = '700 8.5px ui-monospace, Consolas, monospace';
            ctx.fillText((m.attachment.name || '').slice(0, 34), bx + padX + 8, curInnerY + 15);
            ctx.fillStyle = '#475569';
            ctx.font = '8px ui-monospace, Consolas, monospace';
            ctx.fillText('Document Header • Reference Copy', bx + padX + 8, curInnerY + 29);
            ctx.fillText('Page 1 Preview', bx + padX + 8, curInnerY + 41);
          }
          ctx.fillStyle = colors.cardInner;
          roundRectPath(ctx, bx + padX, curInnerY + sh, dw, 50, sh > 0 ? { tl: 0, tr: 0, bl: 6, br: 6 } : 6);
          ctx.fill();
          ctx.fillStyle = badgeColor;
          roundRectPath(ctx, bx + padX + 8, curInnerY + sh + 7, 29, 36, 4);
          ctx.fill();
          // Folded top-right corner on PDF badge
          ctx.fillStyle = 'rgba(255,255,255,0.38)';
          ctx.beginPath();
          ctx.moveTo(bx + padX + 28, curInnerY + sh + 7);
          ctx.lineTo(bx + padX + 37, curInnerY + sh + 16);
          ctx.lineTo(bx + padX + 28, curInnerY + sh + 16);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = '800 8.5px sans-serif';
          ctx.fillText(ext, bx + padX + 13, curInnerY + sh + 34);
          ctx.fillStyle = colors.text;
          ctx.font = '600 13px -apple-system, sans-serif';
          ctx.fillText((m.attachment.name || 'Document.pdf').slice(0, 26), bx + padX + 45, curInnerY + sh + 22);
          ctx.fillStyle = colors.meta;
          ctx.font = '11px -apple-system, sans-serif';
          ctx.fillText((m.attachment.sizeText || '').slice(0, 32), bx + padX + 45, curInnerY + sh + 38);
          curInnerY += 54 + sh;
        } else if (al.type === 'audio') {
          const bars = [6,12,18,10,16,20,9,14,19,12,7,15,21,13,8,17,11,14,9,16];
          ctx.fillStyle = colors.meta;
          ctx.beginPath();
          ctx.moveTo(bx + padX + 6, curInnerY + 10);
          ctx.lineTo(bx + padX + 6, curInnerY + 26);
          ctx.lineTo(bx + padX + 19, curInnerY + 18);
          ctx.closePath();
          ctx.fill();
          bars.forEach((bh, bi) => {
            ctx.fillRect(bx + padX + 30 + bi * 6, curInnerY + 18 - bh / 2, 2.5, bh);
          });
          ctx.font = '10.5px -apple-system, sans-serif';
          ctx.fillText(m.attachment.sizeText || '0:15', bx + padX + 30, curInnerY + 40);
          curInnerY += 48;
        }
      }

      if (it.textLines.length) {
        const fontStr = `${isWeb ? 14 : 13.5}px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
        it.textLines.forEach((line, li) => {
          let tx = bx + padX;
          const ty = curInnerY + 14 + li * 19;
          line.forEach(r => {
            ctx.font = r.code ? '12.5px Consolas, monospace' : `${r.italic ? 'italic ' : ''}${r.bold ? '700 ' : ''}${fontStr}`;
            ctx.fillStyle = r.link ? colors.link : colors.text;
            ctx.fillText(r.text, tx, ty);
            const w = ctx.measureText(r.text).width;
            if (r.strike) {
              ctx.strokeStyle = colors.text;
              ctx.lineWidth = 1.2;
              ctx.beginPath(); ctx.moveTo(tx, ty - 4); ctx.lineTo(tx + w, ty - 4); ctx.stroke();
            }
            tx += w;
          });
        });
      }

      const timeStr = formatTime(m.timeMinutes, state.timeFormat);
      ctx.font = '10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const tw = ctx.measureText(timeStr).width;
      const tickW = isMe ? 17 : 0;
      const metaX = bx + it.w - 8 - tw - tickW;
      const metaY = y + it.h - (it.mediaOnlyOverlay ? 10 : 6);
      ctx.fillStyle = it.mediaOnlyOverlay ? '#ffffff' : colors.meta;
      ctx.fillText(timeStr, metaX, metaY);

      if (isMe) {
        const tx = metaX + tw + 4;
        const ty = metaY - 6;
        ctx.strokeStyle = m.ticks === 'read' ? colors.tickRead : (it.mediaOnlyOverlay ? '#ffffff' : colors.tick);
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (m.ticks === 'none') {
          ctx.beginPath(); ctx.arc(tx + 5, ty + 3, 4.5, 0, Math.PI * 2); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(tx, ty + 4); ctx.lineTo(tx + 3, ty + 7); ctx.lineTo(tx + 9, ty); ctx.stroke();
          if (m.ticks === 'delivered' || m.ticks === 'read') {
            ctx.beginPath(); ctx.moveTo(tx + 4.5, ty + 5.5); ctx.lineTo(tx + 6.5, ty + 7); ctx.lineTo(tx + 12.5, ty); ctx.stroke();
          }
        }
      }

      if (m.reaction) {
        const rx = isMe ? bx + it.w - 30 : bx + 8;
        const ry = y + it.h - 4;
        ctx.fillStyle = colors.inBg;
        roundRectPath(ctx, rx, ry, 24, 18, 9);
        ctx.fill();
        ctx.font = '12px sans-serif';
        ctx.fillText(m.reaction, rx + 5, ry + 13);
      }
    });
    ctx.restore();

    // 3. Top Header + Status Bar
    ctx.fillStyle = colors.header;
    ctx.fillRect(sidebarW, 0, chatW, topChromeH);
    const hdrOffset = isWeb ? 0 : (isIos ? 36 : 26);
    const exportClockStr = getPhoneBarDisplayTime();

    if (!isWeb) {
      if (isIos) {
        // Dynamic Island + iOS status bar
        ctx.fillStyle = '#000000';
        roundRectPath(ctx, chatW / 2 - 44, 8, 88, 21, 10.5);
        ctx.fill();

        ctx.fillStyle = colors.headerText;
        ctx.font = '700 12px -apple-system, sans-serif';
        ctx.fillText(exportClockStr, 20, 22);
        if (bar.iosLocation) {
          const clkW = ctx.measureText(exportClockStr).width;
          ctx.save();
          ctx.translate(20 + clkW + 4, 13.5);
          ctx.scale(9 / 24, 9 / 24);
          ctx.beginPath();
          ctx.moveTo(3, 11); ctx.lineTo(22, 2); ctx.lineTo(13, 21); ctx.lineTo(11, 13); ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        const bxRight = chatW - 20;
        const batX = bar.charging ? bxRight - 27 : bxRight - 21;
        roundRectPath(ctx, batX, 13, 19, 10, 2.5);
        ctx.strokeStyle = colors.headerText;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = colors.headerText;
        ctx.fillRect(batX + 19.5, 16, 1.8, 4);
        roundRectPath(ctx, batX + 2, 15, Math.max(2, Math.round(15 * bar.battery / 100)), 6, 1.2);
        ctx.fill();
        if (bar.charging) {
          ctx.save();
          ctx.translate(bxRight - 7, 13);
          ctx.scale(0.6, 0.6);
          ctx.beginPath();
          ctx.moveTo(7, 0); ctx.lineTo(1, 9); ctx.lineTo(5.5, 9); ctx.lineTo(4.5, 16); ctx.lineTo(11, 6.5); ctx.lineTo(6.5, 6.5);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        const netAnchor = batX - 7;
        if (bar.showWifi) {
          drawWifiArcsCanvas(ctx, netAnchor - 6, 21.5, bar.wifiLevel, colors.headerText);
        } else if (bar.networkLabel) {
          ctx.font = '700 10px -apple-system, sans-serif';
          ctx.textAlign = 'right';
          ctx.fillText(bar.networkLabel, netAnchor, 21);
          ctx.textAlign = 'left';
        }
        const sigBase = netAnchor - (bar.showWifi ? 30 : (bar.networkLabel ? 36 : 20));
        for (let bi = 0; bi < 4; bi++) {
          ctx.globalAlpha = bi < bar.signalBars ? 1 : 0.34;
          roundRectPath(ctx, sigBase + bi * 3.6, 19 - bi * 2, 2.4, 3.5 + bi * 2, 0.7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = colors.statusBg;
        ctx.fillRect(sidebarW, 0, chatW, hdrOffset);
        const sbColor = colors.statusText || colors.headerText;
        ctx.fillStyle = sbColor;
        ctx.font = '600 11.5px -apple-system, sans-serif';
        ctx.fillText(exportClockStr, 17, 17.5);
        const clockW = ctx.measureText(exportClockStr).width;

        // Dynamic status bar notification icons on left (Android)
        if (bar.notifs.length) {
          let nx = 17 + clockW + bar.notifLeadGap + 4;
          bar.notifs.forEach(kind => {
            drawStatusNotifCanvas(ctx, kind, nx, 13.5, sbColor);
            nx += 10 + bar.notifItemGap;
          });
          if (bar.overflowDot) {
            ctx.beginPath();
            ctx.arc(nx - 1, 13.5, 1.4, 0, Math.PI * 2);
            ctx.globalAlpha = 0.75;
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }

        // Subtle Android pinhole camera dot centered at top
        ctx.fillStyle = '#080c11';
        ctx.beginPath(); ctx.arc(chatW / 2, 13, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 0.8; ctx.stroke();

        // Right status icons (Dynamic Battery % + Battery + Network + Signal + Wi-Fi + Extra badge)
        ctx.fillStyle = sbColor;
        let rx = chatW - 18;
        if (bar.charging) {
          ctx.save();
          ctx.translate(rx - 7.5, 8.5);
          ctx.scale(0.62, 0.62);
          ctx.beginPath();
          ctx.moveTo(7, 0); ctx.lineTo(1, 9); ctx.lineTo(5.5, 9); ctx.lineTo(4.5, 16); ctx.lineTo(11, 6.5); ctx.lineTo(6.5, 6.5);
          ctx.closePath(); ctx.fill();
          ctx.restore();
          rx -= 9;
        }
        roundRectPath(ctx, rx - 8.5, 7.8, 8.5, 11.2, 1.5);
        ctx.strokeStyle = sbColor;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillRect(rx - 6.2, 6.2, 4, 1.6);
        const fillH = Math.max(1.5, Math.round(9.2 * bar.battery / 100));
        ctx.fillRect(rx - 7.3, 18 - fillH, 6.1, fillH);
        rx -= 13;

        if (bar.showPctText) {
          const pctStr = `${bar.battery}%`;
          ctx.font = '600 10px -apple-system, sans-serif';
          const pw = ctx.measureText(pctStr).width;
          ctx.fillText(pctStr, rx - pw, 17);
          rx -= (pw + 5);
        }

        if (bar.networkLabel) {
          ctx.font = '700 9.5px -apple-system, sans-serif';
          const nw = ctx.measureText(bar.networkLabel).width;
          ctx.fillText(bar.networkLabel, rx - nw, 17);
          rx -= (nw + 5);
        }

        // Stepped 4-bar cellular signal
        const sigX = rx - 14;
        for (let bi = 0; bi < 4; bi++) {
          ctx.globalAlpha = bi < bar.signalBars ? 1 : 0.34;
          roundRectPath(ctx, sigX + bi * 3.4, 15.8 - bi * 2.1, 2.2, 2.6 + bi * 2.1, 0.5);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        rx = sigX - 5;

        if (bar.showWifi) {
          drawWifiArcsCanvas(ctx, rx - 6, 17.5, bar.wifiLevel, sbColor);
          rx -= 16;
        }
        if (bar.extraRightIcon) {
          drawStatusNotifCanvas(ctx, bar.extraRightIcon, rx - 5, 13.5, sbColor);
        }
      }
    }

    const iosUnreadStr = (isIos && state.iosUnreadCount && String(state.iosUnreadCount).trim()) ? String(state.iosUnreadCount).trim() : '';
    const avX = sidebarW + (isWeb ? 16 : (isIos ? (iosUnreadStr ? 52 : 34) : 36));
    const avY = hdrOffset + 10;
    ctx.save();
    ctx.beginPath();
    ctx.arc(avX + 18, avY + 18, 18, 0, Math.PI * 2);
    ctx.clip();
    if (imgCache.contactAvatar) {
      ctx.drawImage(imgCache.contactAvatar, avX, avY, 36, 36);
    } else {
      ctx.fillStyle = state.contact.avatarColor || '#00a884';
      ctx.fillRect(avX, avY, 36, 36);
      ctx.fillStyle = '#fff';
      ctx.font = '700 14px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(getInitials(state.contact.name), avX + 18, avY + 23);
      ctx.textAlign = 'left';
    }
    ctx.restore();

    if (!isWeb) {
      const cy = hdrOffset + 28;
      if (isIos) {
        ctx.strokeStyle = theme.iosTint;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(20, cy - 7); ctx.lineTo(12.5, cy); ctx.lineTo(20, cy + 7); ctx.stroke();
        if (iosUnreadStr) {
          ctx.fillStyle = theme.iosTint;
          ctx.font = '500 13.5px -apple-system, sans-serif';
          ctx.fillText(iosUnreadStr, 25, hdrOffset + 33);
        }
      } else {
        // Real WhatsApp Android horizontal back arrow (←)
        ctx.strokeStyle = colors.headerText;
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(24, cy); ctx.lineTo(12, cy);
        ctx.moveTo(17.5, cy - 5.5); ctx.lineTo(12, cy); ctx.lineTo(17.5, cy + 5.5);
        ctx.stroke();
      }
    }

    ctx.fillStyle = colors.headerText;
    ctx.font = '600 15px -apple-system, sans-serif';
    ctx.fillText(state.contact.name || 'Contact', avX + 44, hdrOffset + 25);
    ctx.fillStyle = (state.contact.status || '').toLowerCase().includes('typing') ? '#25d366' : colors.headerSub;
    ctx.font = '11.5px -apple-system, sans-serif';
    ctx.fillText(state.contact.status || 'online', avX + 44, hdrOffset + 41);

    // Header right icons (authentic real WhatsApp Video & Voice Call handset icons)
    const hIconY = hdrOffset + 28;
    const hdrIconColor = isIos ? theme.iosTint : colors.headerText;
    ctx.strokeStyle = hdrIconColor;
    ctx.fillStyle = hdrIconColor;
    if (isWeb) {
      ctx.strokeStyle = colors.headerSub;
      ctx.fillStyle = colors.headerSub;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(totalW - 52, hIconY, 6, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(totalW - 47, hIconY + 5); ctx.lineTo(totalW - 43, hIconY + 9); ctx.stroke();
    } else if (isIos) {
      drawVideoCamIcon(ctx, totalW - 68, hIconY, 19, false, hdrIconColor);
      drawPhoneHandsetIcon(ctx, totalW - 29, hIconY, 18, false, hdrIconColor);
    } else {
      const solidIcons = !isModernAndroid;
      drawVideoCamIcon(ctx, totalW - 92, hIconY, 19.5, solidIcons, hdrIconColor);
      drawPhoneHandsetIcon(ctx, totalW - 52, hIconY, 17.5, solidIcons, hdrIconColor);
    }
    if (!isIos) {
      ctx.fillStyle = isWeb ? colors.headerSub : hdrIconColor;
      ctx.beginPath(); ctx.arc(totalW - 21, hIconY - 5, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(totalW - 21, hIconY, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(totalW - 21, hIconY + 5, 1.6, 0, Math.PI * 2); ctx.fill();
    }

    // 4. Bottom Composer Chrome
    const compY = topChromeH + drawBodyH;
    if (isIos || isWeb) {
      ctx.fillStyle = colors.composerBg;
      ctx.fillRect(sidebarW, compY, chatW, bottomChromeH);
      ctx.fillStyle = colors.border;
      ctx.fillRect(sidebarW, compY, chatW, 1);
    } else {
      // Subtle bottom scrim for Android gesture nav bar so pill never sits on white
      const navScrim = ctx.createLinearGradient(0, compY, 0, totalH);
      navScrim.addColorStop(0, 'rgba(0,0,0,0)');
      navScrim.addColorStop(0.75, isDark ? 'rgba(0,0,0,0.16)' : 'rgba(0,0,0,0.03)');
      navScrim.addColorStop(1, isDark ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.06)');
      ctx.fillStyle = navScrim;
      ctx.fillRect(sidebarW, compY, chatW, bottomChromeH);
    }
    if (isIos) {
      ctx.strokeStyle = theme.iosTint;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(20, compY + 16); ctx.lineTo(20, compY + 30); ctx.moveTo(13, compY + 23); ctx.lineTo(27, compY + 23); ctx.stroke();
      ctx.fillStyle = colors.inputBg;
      roundRectPath(ctx, 38, compY + 7, chatW - 114, 33, 16.5);
      ctx.fill();
      ctx.fillStyle = colors.headerSub;
      ctx.font = '13.5px -apple-system, sans-serif';
      ctx.fillText('Message', 52, compY + 28);
      // Sticker icon inside iOS pill
      ctx.strokeStyle = colors.headerSub;
      ctx.lineWidth = 1.4;
      roundRectPath(ctx, chatW - 98, compY + 17, 13, 13, 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(chatW - 89, compY + 17); ctx.lineTo(chatW - 89, compY + 21); ctx.lineTo(chatW - 85, compY + 21); ctx.stroke();
      // Camera & Mic icons
      ctx.strokeStyle = theme.iosTint;
      ctx.lineWidth = 1.7;
      roundRectPath(ctx, chatW - 64, compY + 16, 16, 12, 2.5); ctx.stroke();
      ctx.beginPath(); ctx.arc(chatW - 56, compY + 22, 3, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = theme.iosTint;
      roundRectPath(ctx, chatW - 29, compY + 15, 5, 9, 2.5); ctx.fill();
      ctx.beginPath(); ctx.arc(chatW - 26.5, compY + 21.5, 5, 0, Math.PI); ctx.stroke();
      // iOS Home Indicator
      ctx.fillStyle = colors.text;
      ctx.globalAlpha = 0.28;
      roundRectPath(ctx, chatW / 2 - 58, totalH - 9, 116, 4, 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      const pillX = isWeb ? sidebarW + 46 : sidebarW + 9;
      const pillW = isWeb ? chatW - 98 : chatW - 62;
      const pillTop = compY + 5;
      const pillH = 38;
      const pillCy = pillTop + pillH / 2;
      if (!isWeb) {
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        roundRectPath(ctx, pillX, pillTop + 1, pillW, pillH, 19);
        ctx.fill();
      }
      ctx.fillStyle = colors.inputBg;
      roundRectPath(ctx, pillX, pillTop, pillW, pillH, isWeb ? 9 : 19);
      ctx.fill();

      const icoCol = colors.headerSub;
      if (!isWeb) {
        // Left Emoji Smiley inside Android pill
        ctx.save();
        ctx.strokeStyle = icoCol;
        ctx.fillStyle = icoCol;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(pillX + 19, pillCy, 7.5, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(pillX + 16.5, pillCy - 1.5, 1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(pillX + 21.5, pillCy - 1.5, 1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(pillX + 19, pillCy + 0.5, 4, 0.25, Math.PI - 0.25); ctx.stroke();

        // Right Paperclip & Camera icons inside Android pill
        const camX = pillX + pillW - 19;
        roundRectPath(ctx, camX - 7, pillCy - 5, 14, 10.5, 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(camX, pillCy + 0.2, 2.5, 0, Math.PI * 2); ctx.stroke();
        ctx.fillRect(camX - 2.5, pillCy - 6.8, 5, 1.8);

        const clipX = pillX + pillW - 44;
        ctx.save();
        ctx.translate(clipX, pillCy);
        ctx.rotate(-Math.PI / 4);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-4, 2); ctx.lineTo(3, 2);
        ctx.arc(3, 0, 2, Math.PI / 2, -Math.PI / 2, true);
        ctx.lineTo(-4, -2);
        ctx.arc(-4, 0.5, 2.5, -Math.PI / 2, Math.PI / 2, true);
        ctx.lineTo(1.5, 3);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
      } else {
        // Web left smiley + plus icons outside box
        ctx.strokeStyle = icoCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(sidebarW + 17, pillCy, 7.5, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sidebarW + 31, pillCy - 5.5); ctx.lineTo(sidebarW + 31, pillCy + 5.5); ctx.moveTo(sidebarW + 25.5, pillCy); ctx.lineTo(sidebarW + 36.5, pillCy); ctx.stroke();
      }

      ctx.fillStyle = icoCol;
      ctx.font = '13.5px -apple-system, sans-serif';
      ctx.fillText(isWeb ? 'Type a message' : bar.composerPlaceholder, pillX + (isWeb ? 14 : 34), pillCy + 4.5);

      // Right FAB / Send button
      const fabCx = totalW - 27;
      const fabCy = pillCy;
      ctx.fillStyle = colors.accent;
      ctx.beginPath();
      ctx.arc(fabCx, fabCy, 18.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      if (isWeb) {
        ctx.font = '14px sans-serif';
        ctx.fillText('➤', fabCx - 6, fabCy + 5);
      } else {
        roundRectPath(ctx, fabCx - 2.5, fabCy - 7.5, 5, 9, 2.5);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(fabCx, fabCy - 1, 5, 0.1, Math.PI - 0.1); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fabCx, fabCy + 4); ctx.lineTo(fabCx, fabCy + 7.5); ctx.stroke();

        // Android system gesture indicator centered at bottom
        ctx.fillStyle = colors.text;
        ctx.globalAlpha = 0.56;
        roundRectPath(ctx, chatW / 2 - 36, totalH - 7, 72, 3, 1.5);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // 5. Web Left Sidebar
    if (isWeb) {
      ctx.fillStyle = colors.sidebarBg;
      ctx.fillRect(0, 0, sidebarW, totalH);
      ctx.fillStyle = colors.header;
      ctx.fillRect(0, 0, sidebarW, topChromeH);
      ctx.fillStyle = colors.border;
      ctx.fillRect(sidebarW - 1, 0, 1, totalH);

      ctx.save();
      ctx.beginPath(); ctx.arc(32, 28, 17, 0, Math.PI * 2); ctx.clip();
      if (imgCache.meAvatar) ctx.drawImage(imgCache.meAvatar, 15, 11, 34, 34);
      else {
        ctx.fillStyle = state.me.avatarColor || '#2563eb';
        ctx.fillRect(15, 11, 34, 34);
        ctx.fillStyle = '#fff'; ctx.font = '700 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(getInitials(state.me.name), 32, 33); ctx.textAlign = 'left';
      }
      ctx.restore();

      ctx.fillStyle = colors.header;
      roundRectPath(ctx, 12, 66, sidebarW - 24, 32, 8);
      ctx.fill();
      ctx.fillStyle = colors.headerSub;
      ctx.font = '12px -apple-system, sans-serif';
      ctx.fillText('Search or start a new chat', 26, 86);

      const lastMsg = [...state.messages].reverse().find(m => m.kind === 'message');
      const rows = [
        {
          name: state.contact.name,
          lastMsg: lastMsg ? (lastMsg.text || (lastMsg.attachment ? lastMsg.attachment.name : 'Attachment')) : 'No messages',
          time: lastMsg ? formatTime(lastMsg.timeMinutes, state.timeFormat) : '',
          active: true,
          color: state.contact.avatarColor,
          av: imgCache.contactAvatar
        },
        ...state.sidebarChats.map(c => ({ ...c, active: false }))
      ];
      rows.forEach((r, ri) => {
        const ry = 110 + ri * 66;
        if (r.active) {
          ctx.fillStyle = colors.sidebarActive;
          ctx.fillRect(0, ry, sidebarW - 1, 66);
        }
        ctx.save();
        ctx.beginPath(); ctx.arc(34, ry + 33, 21, 0, Math.PI * 2); ctx.clip();
        if (r.av) ctx.drawImage(r.av, 13, ry + 12, 42, 42);
        else {
          ctx.fillStyle = r.color || '#00a884';
          ctx.fillRect(13, ry + 12, 42, 42);
          ctx.fillStyle = '#fff'; ctx.font = '700 15px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(getInitials(r.name), 34, ry + 38); ctx.textAlign = 'left';
        }
        ctx.restore();
        ctx.fillStyle = colors.headerText;
        ctx.font = '500 14px -apple-system, sans-serif';
        ctx.fillText((r.name || '').slice(0, 22), 66, ry + 27);
        ctx.fillStyle = colors.headerSub;
        ctx.font = '11px -apple-system, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(r.time || '', sidebarW - 14, ry + 26);
        ctx.textAlign = 'left';
        ctx.font = '12px -apple-system, sans-serif';
        ctx.fillText((r.lastMsg || '').slice(0, 29), 66, ry + 47);
      });
    }

    canvas.toBlob((blob) => {
      if (!blob) return showToast('Could not generate PNG');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `whatsapp-${state.previewMode}-${fullLength ? 'full' : 'screen'}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast('Screenshot PNG downloaded!');
      if (state.phoneBar && state.phoneBar.autoVaryOnExport !== false && state.phoneBar.dynamicNotifs !== false) {
        bumpStatusSeed(false);
      }
    }, 'image/png');
  }

  /* =========================================================
     EVENT WIRING
     ========================================================= */
  function bindEvents() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
      };
    });

    document.getElementById('composerRoleSeg').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-role]');
      if (!btn) return;
      state.composerRole = btn.dataset.role;
      syncComposerControls();
      renderPreview(false);
    });

    document.querySelectorAll('[data-sys-pill]').forEach(btn => {
      btn.onclick = () => {
        state.composerRole = 'date';
        const firstContact = (state.contact.name || 'Contact').split(' ')[0];
        const msg = btn.dataset.sysPill
          .replace('{now}', getSystemClockStr(state.timeFormat))
          .replace('{contact}', firstContact);
        sendMessageFromComposer(msg);
      };
    });

    // Composer Date controls
    document.getElementById('compDateInput').onchange = (e) => {
      if (e.target.value) {
        state.composerDateValue = e.target.value;
        saveState();
      }
    };
    document.querySelectorAll('[data-comp-day]').forEach(btn => {
      btn.onclick = () => {
        const d = parseInt(btn.dataset.compDay, 10);
        if (d === 0) state.composerDateValue = toIsoDate(new Date());
        else state.composerDateValue = shiftIsoDate(state.composerDateValue || toIsoDate(new Date()), d);
        syncComposerControls();
      };
    });

    // Composer Time controls
    document.querySelectorAll('[data-comp-nudge]').forEach(btn => {
      btn.onclick = () => {
        const parsed = parseTimeInput(document.getElementById('compTimeInput').value);
        if (parsed !== null) state.composerTimeMinutes = parsed;
        const next = nudgeDateTime(state.composerDateValue || toIsoDate(new Date()), state.composerTimeMinutes, parseInt(btn.dataset.compNudge, 10));
        state.composerDateValue = next.dateValue;
        state.composerTimeMinutes = next.timeMinutes;
        syncComposerControls();
      };
    });

    document.getElementById('btnCompNow').onclick = () => {
      state.composerDateValue = toIsoDate(new Date());
      state.composerTimeMinutes = getNowMinutes();
      syncComposerControls();
      showToast('Synced message time to current clock');
    };

    document.getElementById('compTimeInput').addEventListener('blur', () => {
      const p = parseTimeInput(document.getElementById('compTimeInput').value);
      if (p !== null) {
        state.composerTimeMinutes = p;
        syncComposerControls();
      }
    });

    document.getElementById('compTicks').onchange = (e) => { state.composerTicks = e.target.value; };
    document.getElementById('chkAutoTime').onchange = (e) => {
      state.autoAdvanceTime = e.target.checked;
      saveState();
    };
    document.getElementById('chkAutoSort').onchange = (e) => {
      state.autoSortChronological = e.target.checked;
      if (state.autoSortChronological) {
        sortMessagesChronologically();
        renderAll(false);
      }
      saveState();
    };
    document.getElementById('selAutoDateMode').onchange = (e) => {
      state.autoDateMode = e.target.value;
      saveState();
      renderPreview(false);
    };

    // Attachments
    document.getElementById('pickImageBtn').onclick = () => document.getElementById('fileInputImage').click();
    document.getElementById('pickPdfBtn').onclick = () => document.getElementById('fileInputPdf').click();
    document.getElementById('pickVideoBtn').onclick = () => document.getElementById('fileInputVideo').click();
    document.getElementById('pickAudioBtn').onclick = () => document.getElementById('fileInputAudio').click();

    document.getElementById('fileInputImage').onchange = (e) => { handleFileAttachment(e.target.files[0], 'image'); e.target.value = ''; };
    document.getElementById('fileInputPdf').onchange = (e) => { handleFileAttachment(e.target.files[0], 'pdf'); e.target.value = ''; };
    document.getElementById('fileInputVideo').onchange = (e) => { handleFileAttachment(e.target.files[0], 'video'); e.target.value = ''; };
    document.getElementById('fileInputAudio').onchange = (e) => { handleFileAttachment(e.target.files[0], 'audio'); e.target.value = ''; };

    document.getElementById('clearStagedBtn').onclick = () => {
      stagedAttachment = null;
      renderStagedAttachment();
    };
    document.getElementById('stagedEditName').oninput = (e) => {
      if (stagedAttachment) {
        stagedAttachment.name = e.target.value;
        document.getElementById('stagedName').textContent = e.target.value;
      }
    };
    document.getElementById('stagedEditMeta').oninput = (e) => {
      if (stagedAttachment) {
        stagedAttachment.sizeText = e.target.value;
        document.getElementById('stagedSub').textContent = e.target.value;
      }
    };
    document.getElementById('chkStagedPdfPreview').onchange = (e) => {
      if (stagedAttachment) stagedAttachment.showPreviewStrip = e.target.checked;
    };
    document.getElementById('clearReplyBtn').onclick = () => {
      replyTargetId = null;
      renderReplyChip();
    };

    const dropArea = document.getElementById('appShell');
    dropArea.addEventListener('dragover', (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files')) e.preventDefault();
    });
    dropArea.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        e.preventDefault();
        handleFileAttachment(e.dataTransfer.files[0]);
      }
    });

    document.querySelectorAll('[data-fmt]').forEach(btn => {
      btn.onclick = () => {
        const ta = document.getElementById('compText');
        const ch = btn.dataset.fmt;
        const start = ta.selectionStart || 0;
        const end = ta.selectionEnd || 0;
        const sel = ta.value.slice(start, end) || 'text';
        ta.setRangeText(ch + sel + ch, start, end, 'select');
        ta.focus();
      };
    });
    document.querySelectorAll('.emoji-btn').forEach(btn => {
      btn.onclick = () => {
        const ta = document.getElementById('compText');
        const pos = ta.selectionStart || ta.value.length;
        ta.setRangeText(btn.textContent, pos, pos, 'end');
        ta.focus();
      };
    });

    document.getElementById('compText').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessageFromComposer();
      }
    });
    document.getElementById('btnSendComposer').onclick = () => sendMessageFromComposer();

    // Timeline bulk actions
    document.getElementById('btnShiftAllDown').onclick = () => {
      state.messages.forEach(m => {
        if (m.kind === 'message') {
          const nxt = nudgeDateTime(m.dateValue || toIsoDate(new Date()), m.timeMinutes || 0, -5);
          m.dateValue = nxt.dateValue;
          m.timeMinutes = nxt.timeMinutes;
        }
      });
      saveState(); renderAll(); showToast('Shifted all messages -5 min');
    };
    document.getElementById('btnShiftAllUp').onclick = () => {
      state.messages.forEach(m => {
        if (m.kind === 'message') {
          const nxt = nudgeDateTime(m.dateValue || toIsoDate(new Date()), m.timeMinutes || 0, 5);
          m.dateValue = nxt.dateValue;
          m.timeMinutes = nxt.timeMinutes;
        }
      });
      saveState(); renderAll(); showToast('Shifted all messages +5 min');
    };
    document.getElementById('btnSortByTime').onclick = () => {
      sortMessagesChronologically();
      saveState(); renderAll(); showToast('Sorted timeline by Date & Time');
    };

    // Profile inputs
    document.getElementById('inpContactName').oninput = (e) => {
      state.contact.name = e.target.value;
      saveState(); syncComposerControls(); renderPreview(false);
    };
    document.getElementById('inpContactStatus').oninput = (e) => {
      state.contact.status = e.target.value;
      saveState(); renderPreview(false);
    };
    document.querySelectorAll('.status-preset').forEach(btn => {
      btn.onclick = () => {
        state.contact.status = btn.dataset.status;
        document.getElementById('inpContactStatus').value = btn.dataset.status;
        saveState(); renderPreview(false);
      };
    });
    document.getElementById('inpContactColor').oninput = (e) => {
      state.contact.avatarColor = e.target.value;
      saveState(); renderPreview(false);
    };
    document.getElementById('btnUploadContactAvatar').onclick = () => document.getElementById('fileContactAvatar').click();
    document.getElementById('fileContactAvatar').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      state.contact.avatarDataUrl = await readFileAsDataUrl(f);
      saveState(); renderPreview(false); e.target.value = '';
    };
    document.getElementById('btnResetContactAvatar').onclick = () => {
      state.contact.avatarDataUrl = '';
      saveState(); renderPreview(false);
    };

    document.getElementById('inpMeName').oninput = (e) => {
      state.me.name = e.target.value;
      saveState(); renderPreview(false);
    };
    document.getElementById('btnUploadMeAvatar').onclick = () => document.getElementById('fileMeAvatar').click();
    document.getElementById('fileMeAvatar').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      state.me.avatarDataUrl = await readFileAsDataUrl(f);
      saveState(); renderPreview(false); e.target.value = '';
    };
    document.getElementById('btnResetMeAvatar').onclick = () => {
      state.me.avatarDataUrl = '';
      saveState(); renderPreview(false);
    };
    document.getElementById('chkEncBanner').onchange = (e) => {
      state.showEncryptionBanner = e.target.checked;
      saveState(); renderPreview(false);
    };

    const wireSeg = (id, prop, cb) => {
      document.getElementById(id).addEventListener('click', (e) => {
        const btn = e.target.closest('[data-val]');
        if (!btn) return;
        state[prop] = btn.dataset.val;
        saveState();
        syncProfileAndDeviceUI();
        if (cb) cb();
        renderAll(false);
      });
    };
    wireSeg('devModeSeg', 'previewMode');
    wireSeg('toolbarModeSeg', 'previewMode');
    wireSeg('devOsSeg', 'mobileOS');
    wireSeg('toolbarOsSeg', 'mobileOS');
    wireSeg('devAndroidHeaderSeg', 'androidHeader');
    wireSeg('devThemeGrid', 'waTheme');
    wireSeg('devTimeFmtSeg', 'timeFormat', syncComposerControls);

    document.getElementById('colorThemeGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-color]');
      if (!btn) return;
      state.chatColorTheme = btn.dataset.color;
      saveState(); syncProfileAndDeviceUI(); renderPreview(false);
    });
    document.getElementById('toolbarThemeSelect').onchange = (e) => {
      state.waTheme = e.target.value;
      saveState(); syncProfileAndDeviceUI(); renderPreview(false);
    };
    document.getElementById('toolbarColorSelect').onchange = (e) => {
      state.chatColorTheme = e.target.value;
      saveState(); syncProfileAndDeviceUI(); renderPreview(false);
    };
    document.getElementById('rngGlassOpacity').oninput = (e) => {
      state.glassOpacity = Number(e.target.value || 60);
      document.getElementById('glassOpacityVal').textContent = state.glassOpacity + '%';
      saveState(); renderPreview(false);
    };
    document.getElementById('inpIosUnread').oninput = (e) => {
      state.iosUnreadCount = e.target.value;
      saveState(); renderPreview(false);
    };

    document.getElementById('wallpaperSeg').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-val]');
      if (!btn) return;
      state.wallpaper.type = btn.dataset.val;
      if (state.wallpaper.type === 'custom' && !state.wallpaper.customUrl) {
        document.getElementById('fileWallpaper').click();
      }
      saveState(); syncProfileAndDeviceUI(); renderPreview(false);
    });
    document.getElementById('btnUploadWallpaper').onclick = () => document.getElementById('fileWallpaper').click();
    document.getElementById('fileWallpaper').onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      state.wallpaper.customUrl = await readFileAsDataUrl(f);
      state.wallpaper.type = 'custom';
      saveState(); syncProfileAndDeviceUI(); renderPreview(false); e.target.value = '';
    };

    document.getElementById('chkSyncSysTime').onchange = (e) => {
      state.phoneBar.syncSystemTime = e.target.checked;
      saveState(); syncProfileAndDeviceUI(); renderPreview(false);
    };
    document.getElementById('inpPhoneTime').oninput = (e) => {
      state.phoneBar.syncSystemTime = false;
      state.phoneBar.time = e.target.value;
      saveState(); syncProfileAndDeviceUI(); renderPreview(false);
    };
    document.getElementById('btnGitHubSync').onclick = () => {
      if (window.__WA_REMOTE_ASSETS__ && typeof window.__WA_REMOTE_ASSETS__.openSyncModal === 'function') {
        window.__WA_REMOTE_ASSETS__.openSyncModal();
      } else {
        showToast('Running standalone offline build');
      }
    };
    document.getElementById('inpBattery').oninput = (e) => { state.phoneBar.battery = Number(e.target.value || 92); saveState(); renderPreview(false); };
    document.getElementById('selNetwork').onchange = (e) => { state.phoneBar.network = e.target.value; saveState(); renderPreview(false); };
    document.getElementById('chkShowWifi').onchange = (e) => { state.phoneBar.showWifi = e.target.checked; saveState(); renderPreview(false); };
    document.getElementById('chkDynamicNotifs').onchange = (e) => { state.phoneBar.dynamicNotifs = e.target.checked; saveState(); renderPreview(false); };
    document.getElementById('chkAutoVaryExport').onchange = (e) => { state.phoneBar.autoVaryOnExport = e.target.checked; saveState(); };
    document.getElementById('btnVaryNotifsNow').onclick = () => bumpStatusSeed(true);
    document.getElementById('btnToolbarVary').onclick = () => bumpStatusSeed(true);

    document.getElementById('btnZoomOut').onclick = () => { state.zoom = Math.max(55, state.zoom - 10); applyZoom(); saveState(); };
    document.getElementById('btnZoomIn').onclick = () => { state.zoom = Math.min(140, state.zoom + 10); applyZoom(); saveState(); };
    document.getElementById('btnZoomReset').onclick = () => {
      const area = document.getElementById('stageCanvasArea');
      if (state.previewMode === 'web') {
        const fit = Math.floor(Math.min((area.clientWidth - 40) / 1040, (area.clientHeight - 40) / 700) * 100);
        state.zoom = Math.max(55, Math.min(100, fit));
      } else {
        const fit = Math.floor(Math.min((area.clientWidth - 40) / 390, (area.clientHeight - 40) / 780) * 100);
        state.zoom = Math.max(65, Math.min(110, fit));
      }
      applyZoom(); saveState();
    };
    document.getElementById('btnFocusPreview').onclick = () => document.getElementById('appShell').classList.add('focus-preview');
    document.getElementById('btnExitFocus').onclick = () => document.getElementById('appShell').classList.remove('focus-preview');

    document.getElementById('btnExportPngScreen').onclick = () => exportChatPNG(false);
    document.getElementById('btnExportPngFull').onclick = () => exportChatPNG(true);
    document.getElementById('btnPrint').onclick = () => window.print();

    document.getElementById('btnLoadDemo').onclick = () => {
      state = createDefaultState();
      saveState();
      syncComposerControls();
      syncProfileAndDeviceUI();
      renderAll(true);
      showToast('Demo chat loaded');
    };
    document.getElementById('btnClearChat').onclick = () => {
      state.messages = [];
      saveState();
      renderAll(false);
      showToast('Chat cleared');
    };

    // Edit Modal
    const closeEdit = () => document.getElementById('editModal').classList.remove('open');
    document.getElementById('closeEditModal').onclick = closeEdit;
    document.getElementById('cancelEditModal').onclick = closeEdit;
    document.getElementById('editRole').onchange = syncEditModalFields;

    document.querySelectorAll('[data-edit-day]').forEach(btn => {
      btn.onclick = () => {
        const inp = document.getElementById('editDateInput');
        const d = parseInt(btn.dataset.editDay, 10);
        inp.value = d === 0 ? toIsoDate(new Date()) : shiftIsoDate(inp.value || toIsoDate(new Date()), d);
      };
    });

    document.querySelectorAll('[data-edit-nudge]').forEach(btn => {
      btn.onclick = () => {
        const tInp = document.getElementById('editTimeInput');
        const dInp = document.getElementById('editDateInput');
        const cur = parseTimeInput(tInp.value);
        const nxt = nudgeDateTime(dInp.value || toIsoDate(new Date()), cur !== null ? cur : 600, parseInt(btn.dataset.editNudge, 10));
        dInp.value = nxt.dateValue;
        tInp.value = formatTime(nxt.timeMinutes, state.timeFormat);
      };
    });

    document.getElementById('btnRemoveEditAttach').onclick = () => {
      const m = state.messages.find(x => x.id === editingMsgId);
      if (m) m.attachment = null;
      document.getElementById('editAttachFields').style.display = 'none';
    };

    document.getElementById('saveEditModal').onclick = () => {
      const m = state.messages.find(x => x.id === editingMsgId);
      if (!m) return closeEdit();
      const role = document.getElementById('editRole').value;
      m.dateValue = document.getElementById('editDateInput').value || m.dateValue || toIsoDate(new Date());
      if (role === 'date') {
        m.kind = 'date';
        m.text = document.getElementById('editText').value.trim() || 'TODAY';
      } else {
        m.kind = 'message';
        m.sender = role;
        m.ticks = document.getElementById('editTicks').value;
        const parsedT = parseTimeInput(document.getElementById('editTimeInput').value);
        if (parsedT !== null) m.timeMinutes = parsedT;
        m.text = document.getElementById('editText').value;
        m.replyToId = document.getElementById('editReplySelect').value || null;
        m.reaction = document.getElementById('editReaction').value;
        m.forwarded = document.getElementById('editForwarded').checked;
        if (m.attachment) {
          m.attachment.name = document.getElementById('editAttachName').value;
          m.attachment.sizeText = document.getElementById('editAttachMeta').value;
          if (m.attachment.type === 'pdf') {
            m.attachment.showPreviewStrip = document.getElementById('chkEditPdfPreview').checked;
          }
        }
      }
      if (state.autoSortChronological) sortMessagesChronologically();
      saveState();
      closeEdit();
      renderAll(false);
      showToast('Message updated');
    };

    // Mock Attachment Modal
    const mockModal = document.getElementById('mockAttachModal');
    const closeMock = () => mockModal.classList.remove('open');
    document.getElementById('openMockAttachBtn').onclick = () => mockModal.classList.add('open');
    document.getElementById('closeMockModal').onclick = closeMock;
    document.getElementById('cancelMockModal').onclick = closeMock;

    document.getElementById('mockType').onchange = (e) => {
      const t = e.target.value;
      if (t === 'pdf') {
        document.getElementById('mockName').value = 'Monthly_Report_2026.pdf';
        document.getElementById('mockMeta').value = '8 pages • PDF • 1.4 MB';
      } else if (t === 'video') {
        document.getElementById('mockName').value = 'Walkthrough_Clip.mp4';
        document.getElementById('mockMeta').value = '0:32 • 6.5 MB';
      } else if (t === 'image') {
        document.getElementById('mockName').value = 'Design_Preview.jpg';
        document.getElementById('mockMeta').value = '420 KB';
      } else {
        document.getElementById('mockName').value = 'Voice Note';
        document.getElementById('mockMeta').value = '0:18';
      }
    };

    document.getElementById('applyMockModal').onclick = () => {
      const type = document.getElementById('mockType').value;
      const name = document.getElementById('mockName').value.trim() || 'Attachment';
      const meta = document.getElementById('mockMeta').value.trim();
      stagedAttachment = {
        type,
        name,
        sizeText: meta,
        dataUrl: type === 'image' ? generateSamplePhotoDataUrl(name) : type === 'video' ? generateSampleVideoThumb(name) : '',
        mediaUrl: '',
      };
      renderStagedAttachment();
      closeMock();
      showToast(`Mock ${type.toUpperCase()} staged`);
    };

    document.getElementById('closeMediaViewer').onclick = () => {
      document.getElementById('mediaViewerModal').classList.remove('open');
      document.getElementById('mediaViewerBody').innerHTML = '';
    };

    const jsonModal = document.getElementById('jsonModal');
    const closeJson = () => jsonModal.classList.remove('open');
    document.getElementById('btnJsonMenu').onclick = () => {
      document.getElementById('jsonTextArea').value = JSON.stringify(state, null, 2);
      jsonModal.classList.add('open');
    };
    document.getElementById('closeJsonModal').onclick = closeJson;
    document.getElementById('closeJsonModal2').onclick = closeJson;
    document.getElementById('btnDownloadJson').onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'whatsapp-mimic-chat.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    };
    document.getElementById('btnUploadJson').onclick = () => document.getElementById('fileInputJson').click();
    document.getElementById('fileInputJson').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const fr = new FileReader();
      fr.onload = () => {
        try {
          const parsed = JSON.parse(fr.result);
          state = { ...createDefaultState(), ...parsed };
          saveState(); syncComposerControls(); syncProfileAndDeviceUI(); renderAll(true);
          closeJson();
          showToast('Chat loaded from JSON!');
        } catch { showToast('Invalid JSON file'); }
      };
      fr.readAsText(f);
      e.target.value = '';
    };
    document.getElementById('btnApplyJsonText').onclick = () => {
      try {
        const parsed = JSON.parse(document.getElementById('jsonTextArea').value);
        state = { ...createDefaultState(), ...parsed };
        saveState(); syncComposerControls(); syncProfileAndDeviceUI(); renderAll(true);
        closeJson();
        showToast('Chat loaded from JSON!');
      } catch { showToast('Invalid JSON text'); }
    };
  }

  /* =========================================================
     INIT
     ========================================================= */
  bindEvents();
  warmLightDoodleUrl();
  syncComposerControls();
  syncProfileAndDeviceUI();
  renderAll(true);

  if (!window.__WA_CLOCK_INTERVAL__) {
    window.__WA_CLOCK_INTERVAL__ = setInterval(() => {
      if (state.phoneBar && state.phoneBar.syncSystemTime !== false && document.getElementById('waRoot')) {
        const tInp = document.getElementById('inpPhoneTime');
        if (tInp) tInp.value = getPhoneBarDisplayTime();
        renderPreview(false);
      }
    }, 10000);
  }
})();
