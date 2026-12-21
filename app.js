/* Prototype core: state, sample data, router, render loop, actions, live timers.
   Screens and sheets register themselves from screens/*.js through window.P.
   Storage follows the app's law: SI units + timestamps; US units only on display. */
(function () {
  'use strict';
  var SD = window.SoftDawn, BR = window.BRAND;
  var MIN = 60000, HR = 3600000, DAY = 86400000;

  /* ---------- Icons: the design system's set + a few the prototype needs ---------- */
  var XI = {
    pump: '<path d="M9 3h6v4H9z"/><path d="M7 7h10l-1 5H8z"/><path d="M10 12v4a2 2 0 0 0 4 0v-4"/><path d="M12 18v3"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    cloudoff: '<path d="M4 4l16 16"/><path d="M8 8.5A5 5 0 0 0 6.5 18H17M13 6.2A6 6 0 0 1 19 12a4 4 0 0 1 1.5 5.2"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 15.5l-5-5-9 8.5"/>',
    syringe: '<path d="M18 2l4 4M20 4l-9.5 9.5M14 4l6 6M15 9l-8.5 8.5H4v-2.5L12.5 6.5"/><path d="M2 22l2.5-2.5"/>',
    pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M8.5 8.5l7 7"/>',
    steth: '<path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    send: '<path d="M4 12l16-8-6 16-2.5-6.5z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>',
    minus: '<path d="M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    bath: '<path d="M3 12h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6z"/><path d="M6 12V6a2 2 0 0 1 4 0"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    signal: '<path d="M4 18v-2M8 18v-5M12 18v-8M16 18V7" />',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M6 12.5a9 9 0 0 1 12 0M9.5 16a4 4 0 0 1 5 0"/><path d="M12 19.5h.01"/>',
    batt: '<rect x="2.5" y="7" width="17" height="10" rx="3"/><path d="M22 10.5v3"/><rect x="4.5" y="9" width="13" height="6" rx="1.5" fill="currentColor"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7 6 6 0 0 1-5-3l-2.5-4a1.5 1.5 0 0 1 2.5-1.5L8 15"/>',
    swap: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    roll: '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1M19.5 12a7.5 7.5 0 0 1-13 5.1"/><path d="M18 3.5v3.8h-3.8M6 20.5v-3.8h3.8"/>',
    ball: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5c-3 3-3 14 0 17M12 3.5c3 3 3 14 0 17M3.5 12h17"/>',
    leaf: '<path d="M5 19C5 10.5 10 5.5 19.5 4.5 18.5 14 13.5 19 5 19z"/><path d="M5 19l7.5-7.5"/>',
    scissors: '<circle cx="6" cy="6.5" r="2.5"/><circle cx="6" cy="17.5" r="2.5"/><path d="M8.2 7.8L20 18M8.2 16.2L20 6"/>',
    tooth: '<path d="M7.5 3.5c-2.3 0-3.8 1.8-3.8 4.2 0 2.3 1.4 3.8 1.9 6.1.5 2.8.9 6.7 2.4 6.7s1.7-3.7 2.3-5.6c.3-.9.7-1.4 1.7-1.4s1.4.5 1.7 1.4c.6 1.9.8 5.6 2.3 5.6s1.9-3.9 2.4-6.7c.5-2.3 1.9-3.8 1.9-6.1 0-2.4-1.5-4.2-3.8-4.2-1.8 0-2.7.9-4.5.9s-2.7-.9-4.5-.9z"/>',
    tv: '<rect x="3" y="6.5" width="18" height="12" rx="2"/><path d="M9 21h6M8.5 3l3.5 3.5L15.5 3"/>',
    music: '<path d="M9 17.5V5.5l10.5-2v12"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17" cy="15.5" r="2.5"/>'
  };
  function icon(n) {
    if (XI[n]) return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + XI[n] + '</svg>';
    return SD.icon(n);
  }

  /* ---------- Small helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function now() { return Date.now(); }
  function mid(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function at(dayMs, h, m) { var d = new Date(dayMs); d.setHours(h, m || 0, 0, 0); return d.getTime(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function h24() { return !!(window.P && P.st && P.st.prefs && String(P.st.prefs.clock) === '24'); }
  function dmy() { return !!(window.P && P.st && P.st.prefs && P.st.prefs.dateFmt === 'dmy'); }
  var F = {
    time: function (t) { var d = new Date(t), h = d.getHours(); if (h24()) return pad(h) + ':' + pad(d.getMinutes()); return ((h + 11) % 12 + 1) + ':' + pad(d.getMinutes()) + ' ' + (h < 12 ? 'AM' : 'PM'); },
    hm: function (t) { var d = new Date(t); return (h24() ? pad(d.getHours()) : ((d.getHours() + 11) % 12 + 1)) + ':' + pad(d.getMinutes()); },
    date: function (t) { var d = new Date(t); return dmy() ? pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() : pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + '/' + d.getFullYear(); },
    short: function (t) { var d = new Date(t); return MON[d.getMonth()] + ' ' + d.getDate(); },
    day: function (t) {
      var d0 = mid(now()), m = mid(t);
      if (m === d0) return 'Today';
      if (m === d0 - DAY) return 'Yesterday';
      var d = new Date(t); return WD[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate();
    },
    long: function (t) { var d = new Date(t); return WDL[d.getDay()] + ', ' + MONL[d.getMonth()] + ' ' + d.getDate(); },
    wd: function (t) { return WD[new Date(t).getDay()].slice(0, 1); },
    dur: function (ms) { if (ms > 0 && ms < 30 * 1000) return '<1m'; var m = Math.max(0, Math.round(ms / MIN)), h = Math.floor(m / 60); m = m % 60; return h ? h + 'h ' + pad(m) + 'm' : m + 'm'; },
    durL: function (ms) { var m = Math.max(0, Math.round(ms / MIN)), h = Math.floor(m / 60); m = m % 60; return h ? h + ' h ' + m + ' min' : m + ' min'; },
    clock: function (ms) { var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); s = s % 60; return h ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s); },
    ago: function (t) { var d = now() - t; if (d < MIN) return 'just now'; if (d >= 2 * DAY) return Math.floor(d / DAY) + ' days ago'; if (d >= 20 * HR && mid(t) === mid(now()) - DAY) return 'yesterday, ' + F.time(t); return F.dur(d) + ' ago'; },
    age: function (birth) {
      var b = new Date(birth), n = new Date(), months = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth();
      if (n.getDate() < b.getDate()) months--;
      var anchor = new Date(b); anchor.setMonth(b.getMonth() + months);
      var days = Math.floor((n - anchor) / DAY), w = Math.floor(days / 7);
      if (months < 1) { var dd = Math.floor((n - b) / DAY); return dd < 14 ? dd + ' day' + (dd === 1 ? '' : 's') + ' old' : Math.floor(dd / 7) + ' weeks old'; }
      if (months >= 24) { var yy = Math.floor(months / 12), rr = months % 12; return yy + ' years' + (rr && yy < 6 ? ', ' + rr + ' month' + (rr === 1 ? '' : 's') : ''); }
      return months + ' month' + (months === 1 ? '' : 's') + (w ? ', ' + w + ' week' + (w === 1 ? '' : 's') : '');
    },
    months: function (birth) { return (now() - birth) / (DAY * 30.4375); },
    ageShort: function (birth) { var m = F.months(birth); if (m < 1) return Math.max(0, Math.floor((now() - birth) / DAY / 7)) + ' wk'; if (m < 24) return Math.floor(m) + ' mo'; var y = Math.floor(m / 12), r = Math.floor(m - y * 12); return y + ' yr' + (y < 6 && r >= 6 ? ' ½' : ''); }
  };
  /* Units: storage is SI; conversion only here (mirrors packages/core/units) */
  var U = {
    us: function () { return P.st.units !== 'metric'; },
    /* Each measure can differ (Settings → Units): volume, weight, length, temperature */
    pref: function (k) { var p = P.st.prefs || {}, m = P.st.units === 'metric'; return p['u_' + k] || (m ? { vol: 'ml', w: 'kg', len: 'cm', temp: 'C' } : { vol: 'oz', w: 'lb', len: 'in', temp: 'F' })[k]; },
    isOz: function () { return U.pref('vol') === 'oz'; }, isLb: function () { return U.pref('w') === 'lb'; }, isIn: function () { return U.pref('len') === 'in'; }, isF: function () { return U.pref('temp') === 'F'; },
    vol: function (ml) { if (!U.isOz()) return Math.round(ml / 5) * 5 + ' ml'; var oz = Math.round(ml / 29.5735 * 2) / 2; return oz + ' oz'; },
    ozToMl: function (oz) { return oz * 29.5735; },
    w: function (g) { if (!U.isLb()) return (g / 1000).toFixed(2) + ' kg'; var oz = g / 28.3495, lb = Math.floor(oz / 16), r = Math.round(oz - lb * 16); if (r === 16) { lb++; r = 0; } return lb + ' lb ' + r + ' oz'; },
    len: function (cm) { return U.isIn() ? (cm / 2.54).toFixed(1) + ' in' : cm.toFixed(1) + ' cm'; },
    temp: function (c) { return U.isF() ? (c * 9 / 5 + 32).toFixed(1) + '°F' : c.toFixed(1) + '°C'; }
  };

  /* ---------- Log types ---------- */
  var T = {
    breast: { cat: 'feeding', icon: 'heart', label: 'Breastfeeding', perm: 'feeding' },
    bottle: { cat: 'feeding', icon: 'bottle', label: 'Bottle', perm: 'feeding' },
    solids: { cat: 'feeding', icon: 'spoon', label: 'Solids', perm: 'feeding' },
    tube: { cat: 'feeding', icon: 'drop', label: 'Tube feeding', perm: 'feeding' },
    sleep: { cat: 'sleep', icon: 'moon', label: 'Sleep', perm: 'sleep' },
    diaper: { cat: 'diaper', icon: 'diaper', label: 'Diaper', perm: 'diaper' },
    pump: { cat: 'pumping', icon: 'pump', label: 'Pumping', perm: 'feeding' },
    growth: { cat: 'growth', icon: 'growth', label: 'Growth', perm: 'health' },
    temp: { cat: 'health', icon: 'thermo', label: 'Temperature', perm: 'health' },
    med: { cat: 'health', icon: 'pill', label: 'Medicine', perm: 'health' },
    activity: { cat: 'activity', icon: 'sun', label: 'Activity', perm: 'activities' },
    note: { cat: 'note', icon: 'note', label: 'Note', perm: 'journal' },
    milestone: { cat: 'milestone', icon: 'star', label: 'Milestone', perm: 'journal' },
    visit: { cat: 'health', icon: 'steth', label: 'Doctor visit', perm: 'health' }
  };
  function title(l) {
    var d = l.d || {};
    switch (l.type) {
      case 'breast': return 'Breastfeeding · ' + F.dur((d.L || 0) + (d.R || 0));
      case 'bottle': return (d.topup ? 'Top-up bottle · ' : 'Bottle · ') + U.vol(d.ml);
      case 'tube': return 'Tube feeding · ' + U.vol(d.ml);
      case 'sleep': return (isNight(l) ? 'Night sleep' : 'Nap') + ' · ' + F.dur(l.end - l.t);
      case 'diaper': return 'Diaper · ' + ({ wet: 'Wet', dirty: 'Dirty', both: 'Wet + dirty', dry: 'Dry' }[d.kind]);
      case 'pump': return 'Pumped · ' + U.vol((d.L || 0) + (d.R || 0));
      case 'solids': return (d.meal ? esc(d.meal) : 'Solids') + ' · ' + esc(d.food);
      case 'temp': return 'Temperature · ' + U.temp(d.c);
      case 'med': return esc(d.name);
      case 'activity': return esc(d.kind) + (d.ms ? ' · ' + F.dur(d.ms) : '');
      case 'note': return 'Note';
      case 'milestone': return esc(d.name);
      case 'growth': return 'Measured · ' + U.w(d.g);
      case 'visit': return P.visitTitle ? P.visitTitle(d) : 'Doctor visit';
    }
    return T[l.type].label;
  }
  function detail(l) {
    var d = l.d || {}, out = [];
    if (l.type === 'breast') out.push('Left ' + Math.round((d.L || 0) / MIN) + ' · Right ' + Math.round((d.R || 0) / MIN) + ' min' + (d.topupMl ? ' · + ' + U.vol(d.topupMl) + ' top-up' : ''));
    if (l.type === 'bottle') {
      var mn = (P.MILK_NAME || {})[d.milk] || (d.milk === 'formula' ? 'Formula' : d.milk === 'whole' ? 'Cow’s milk' : 'Breast milk');
      out.push(d.mix ? 'Breast milk ' + U.vol(d.mix.bm) + ' + formula ' + U.vol(d.mix.f) : mn);
      if (d.left) out.push(U.vol(d.left) + ' left over');
      if (d.brand) out.push(esc(d.brand));
    }
    if (l.type === 'tube') {
      out.push(((P.TUBE_ROUTE || {})[d.route] || 'Tube') + ' · ' + ((P.MILK_NAME || {})[d.what] || { blend: 'Blended diet', water: 'Water' }[d.what] || 'Formula'));
      out.push(((P.TUBE_HOW || {})[d.how] || '') + (d.rate ? ' ' + d.rate + ' ml/h' : '') + (d.min ? ' · ' + d.min + ' min' : ''));
      if (d.flush) out.push(U.vol(d.flush) + ' flush');
    }
    if (l.type === 'diaper' && P.DIAPER) {
      var D = P.DIAPER;
      if (d.pee) out.push('Pee ' + D.amt[d.pee].toLowerCase());
      if (d.poo) out.push('Poo ' + D.amt[d.poo].toLowerCase());
      if (d.color) out.push('<i class="swd" style="--c:var(--stool-' + d.color + ')"></i>' + D.color[d.color]);
      if (d.tex) out.push(D.tex[d.tex]);
      ['diarrhea', 'mucus', 'rash', 'cream'].forEach(function (k) { if (d[k]) out.push({ diarrhea: 'Diarrhea', mucus: 'Mucus', rash: 'Rash', cream: 'Cream on' }[k]); });
    }
    if (l.type === 'sleep') out.push(F.time(l.t) + ' – ' + F.time(l.end) + (d.where ? ' · ' + d.where : ''));
    if (l.type === 'pump') out.push((d.side === 'L' ? 'Left only' : d.side === 'R' ? 'Right only' : 'Left ' + U.vol(d.L || 0) + ' · Right ' + U.vol(d.R || 0)) + (d.min ? ' · ' + d.min + ' min' : ''));
    if (l.type === 'solids') { if (d.amt) out.push(d.amt); if (d.reaction) out.push(d.reaction); if (d.first) out.push('First time'); }
    if (l.type === 'med') out.push('Given' + (d.amt != null && P.medAmt ? ' · ' + P.medAmt(d.amt, d.unit) : '') + (d.kind && d.kind !== 'medicine' ? ' · ' + d.kind : ''));
    if (l.type === 'visit' && P.visitDetail) out.push(P.visitDetail(d));
    if (l.type === 'temp') { out.push(esc(d.how || '') + (P.isFever && P.isFever(d) ? ' · fever range' : '')); if (d.sy && d.sy.length) out.push(d.sy.map(esc).join(', ')); }
    if (l.type === 'note') out.push(esc(d.text));
    if (l.by && l.by !== P.st.user.name) out.push('by ' + esc(l.by));
    return out.join(' · ');
  }
  function isNight(l) { var h = new Date(l.t).getHours(); return h >= 19 || h < 5 || (l.end - l.t) > 4 * HR; }

  /* ---------- Sample data: 15 days of a 3½-month-old's life, relative to now ---------- */
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var uid = 0;
  function id() { return 'x' + (++uid) + '-' + Math.floor(Math.random() * 1e6); }
  /* One infant's 15 days. o: { seed, shift (min), awake: no sleep running now } */
  function genInfant(b, o) {
    o = o || {};
    var r = rng(o.seed || 7), n = now(), d0 = mid(n), logs = [], running = null, sh = (o.shift || 0) * MIN;
    function j(m) { return Math.round((r() - .5) * 2 * m) * MIN + sh; }
    function add(type, t, extra, end) { if (t > n) return; if (end && end > n) { if (type === 'sleep') running = { b: b, start: t }; return; } logs.push({ id: id(), b: b, type: type, t: t, end: end, d: extra || {}, by: extra && extra.by || 'Sarah' }); if (extra) delete extra.by; }
    for (var k = 14; k >= 0; k--) {
      var day = d0 - k * DAY, better = (14 - k) * 2;
      // night that started yesterday evening
      var wake1 = at(day, 2, 10 + better) + j(15), back = wake1 + Math.max(14, 32 - (14 - k)) * MIN + j(4);
      add('sleep', at(day - DAY, 19, 30) + j(10), { where: 'Crib' }, wake1);
      add('breast', wake1 + 3 * MIN, { L: 9 * MIN + j(2), R: 8 * MIN + j(2) });
      add('diaper', wake1 + 2 * MIN, { kind: 'wet' });
      add('sleep', back, { where: 'Crib' }, at(day, 6, 10) + (14 - k) * 2 * MIN + j(10));
      var naps = [[8, 15, 65], [11, 10, 75], [14, 30, 45], [17, 5, 30]];
      naps.forEach(function (p, i) { var s = at(day, p[0], p[1]) + j(12); add('sleep', s, { where: i === 1 ? 'Stroller' : 'Crib' }, s + (p[2] + Math.round(j(12) / MIN)) * MIN); });
      add('breast', at(day, 6, 40) + j(8), { L: 10 * MIN + j(2), R: 8 * MIN + j(2) });
      add('diaper', at(day, 6, 50) + j(6), { kind: 'wet' });
      add('med', at(day, 9, 0) + j(6), { name: 'Vitamin D drops', medId: 'm1', kind: 'vitamin', amt: 1, unit: 'ml' }); if (b === 'b1' && k % 2 === 0) add('med', at(day, 8, 10) + j(6), { name: 'Probiotic drops', medId: 'm3', kind: 'probiotic', amt: 5, unit: 'drops' });
      add('breast', at(day, 9, 35) + j(8), { L: 8 * MIN + j(2), R: 9 * MIN + j(2) });
      add('diaper', at(day, 9, 30) + j(10), { kind: 'dirty', poo: 'medium', color: 'mustard', tex: 'seedy' });
      add('activity', at(day, 10, 25) + j(10), { kind: 'Tummy time', ms: (7 + Math.round(r() * 5)) * MIN });
      add('pump', at(day, 10, 45) + j(10), { L: U.ozToMl(2), R: U.ozToMl(2.5) });
      add('bottle', at(day, 12, 40) + j(10), { ml: U.ozToMl(4), milk: 'breast', by: 'Grandma Rose' });
      add('diaper', at(day, 12, 35) + j(8), { kind: 'wet', by: 'Grandma Rose' });
      add('breast', at(day, 15, 30) + j(10), { L: 9 * MIN + j(2), R: 7 * MIN + j(2) });
      add('diaper', at(day, 15, 25) + j(8), { kind: 'wet' });
      add('bottle', at(day, 18, 0) + j(10), { ml: U.ozToMl(4.5), milk: k % 3 ? 'breast' : 'formula', by: 'Dan' });
      add('diaper', at(day, 18, 5) + j(8), { kind: 'both', pee: 'lot', poo: 'little', color: 'yellow', by: 'Dan' });
      if (k % 2 === 0) add('activity', at(day, 18, 50) + j(5), { kind: 'Bath', by: 'Dan' });
      add('breast', at(day, 19, 10) + j(5), { L: 10 * MIN + j(2), R: 9 * MIN + j(2) });
      add('diaper', at(day, 19, 15) + j(5), { kind: 'wet' });
    }
    // the night that starts this evening
    if (!o.awake) add('sleep', at(d0, 19, 30) + j(10), { where: 'Crib' }, at(d0 + DAY, 2, 30));
    return { logs: logs, running: running };
  }
  function sample(st) {
    var g = genInfant('b1', { seed: 7 }), logs = g.logs;
    logs.sort(function (a, c) { return a.t - c.t; });
    st.logs = logs;
    st.timers.sleep = g.running;
    var birth = st.babies[0].birth;
    st.growth = [
      { id: 'g0', t: birth, g: 3300, cm: 49.5, head: 34.0 },
      { id: 'g1', t: birth + 33 * DAY, g: 4300, cm: 54.0, head: 37.0 },
      { id: 'g2', t: birth + 63 * DAY, g: 5250, cm: 57.6, head: 38.9 },
      { id: 'g3', t: birth + 95 * DAY, g: 5900, cm: 60.3, head: 40.1 }
    ];
    st.vax = { hepb1: birth, hepb2: birth + 31 * DAY, rsv: birth + 1 * DAY, dtap1: birth + 63 * DAY, hib1: birth + 63 * DAY, ipv1: birth + 63 * DAY, pcv1: birth + 63 * DAY, rv1: birth + 63 * DAY };
    st.miles = { m1: birth + 44 * DAY, m3: birth + 70 * DAY, m4: birth + 80 * DAY, m6: birth + 90 * DAY, m9: birth + 99 * DAY };
    st.firsts = [
      { id: 'f1', key: 'bath', name: 'First bath', t: birth + 9 * DAY + 18 * P.HR, note: 'Screamed, then loved it.', who: ['Sarah', 'Dan'], photos: [], by: 'Dan' },
      { id: 'f2', key: 'smile', name: 'First smile', t: birth + 44 * DAY + 6.6 * P.HR, note: 'At 6:40 in the morning, right at me.', who: ['Sarah'], photos: [], by: 'Sarah' },
      { id: 'f3', key: 'laugh', name: 'First laugh', t: birth + 99 * DAY + 17 * P.HR, note: 'Dan did the sneeze thing again.', who: ['Sarah', 'Dan', 'Grandma Rose'], photos: [], by: 'Sarah' }
    ];
    var vt = function (dd, h, m) { return at(mid(birth + dd * DAY), h, m); }, sick = at(mid(now()) - 6 * DAY, 10, 40);
    st.visits = [
      { id: 'v1', status: 'done', type: 'checkup', t: vt(33, 9, 30), doctor: 'Dr. Patel', clinic: 'Sunny Kids Pediatrics', who: ['Sarah'], reasons: [], reason: '1-month checkup', growthId: 'g1', vax: ['hepb2'], meds: [], said: 'Growing well, feeding is going fine. Start vitamin D drops every day.', qa: [{ t: 'How much tummy time?', a: 'A few minutes, several times a day, building up.' }], photos: [], by: 'Sarah' },
      { id: 'v2', status: 'done', type: 'checkup', t: vt(63, 9, 30), doctor: 'Dr. Patel', clinic: 'Sunny Kids Pediatrics', who: ['Sarah', 'Dan'], reasons: [], reason: '2-month checkup', growthId: 'g2', vax: ['dtap1', 'hib1', 'ipv1', 'pcv1', 'rv1'], meds: [], said: 'On her curve. Shots today — she may be fussy or sleepy for a day.', qa: [], photos: [], by: 'Dan' },
      { id: 'v3', status: 'done', type: 'sick', t: sick, doctor: 'Dr. Kim', clinic: 'Sunny Kids Pediatrics', who: ['Dan'], reasons: ['cold', 'cough'], reason: 'Stuffy nose for 3 days, cough at night', vax: [], meds: [], said: 'A cold. Saline drops and gentle suction before feeds, a cool-mist humidifier. Call back if she has a fever, breathes fast or feeds less.', qa: [{ t: 'Can she still go to Grandma’s?', a: 'Yes, with hand washing.' }], follow: null, photos: [], by: 'Dan' },
      { id: 'v4', status: 'planned', type: 'checkup', t: at(birth + 122 * DAY, 9, 30), doctor: 'Dr. Patel', clinic: 'Sunny Kids Pediatrics', who: ['Sarah', 'Dan'], reasons: [], reason: '4-month checkup', remind: true, photos: [], qa: [], by: 'Sarah' }
    ];
    st.visits.forEach(function (v) { if (v.status === 'done') st.logs.push({ id: 'lv' + v.id, b: 'b1', type: 'visit', t: v.t, end: null, d: { visitId: v.id, type: v.type, reason: v.reason, reasons: v.reasons, doctor: v.doctor, who: v.who }, by: v.by }); });
    st.logs.sort(function (a, c) { return a.t - c.t; });
    st.memories = [
      { id: 'me1', t: birth + 99 * DAY, title: 'First real laugh', text: 'Dan did the sneeze thing again. She lost it.', by: 'Sarah', art: 2, likes: ['Grandma Rose', 'Dan'] },
      { id: 'me2', t: birth + 91 * DAY, title: 'Month 3', text: 'Three months of you.', by: 'Sarah', art: 1, month: 3, likes: ['Grandma Rose'] },
      { id: 'me3', t: birth + 44 * DAY, title: 'First smile', text: 'At 6:40 in the morning, right at me.', by: 'Sarah', art: 3, likes: ['Dan'] }
    ];
    st.sampled = true;
  }

  function freshState() {
    var n = now();
    return {
      v: 1, route: 'appstore', stack: [],
      theme: 'day', auto3: true, units: 'us', plus: false, offline: false,
      user: { name: 'Sarah', role: 'Mom', email: 'sarah@email.com', twoStep: false, faceId: false, analytics: true },
      notif: { nap: true, logs: true, meds: true, weekly: true },
      babies: [{ id: 'b1', name: 'Mia', sex: 'girl', birth: at(mid(n) - 107 * DAY, 4, 12), feeding: 'both', early: 0, photo: null }],
      cur: 'b1', fam: false, per: {}, logFor: null, family: null,
      logs: [], growth: [], vax: {}, vaxd: {}, vaxCard: { photos: [] }, miles: {}, firsts: [], memories: [],
      timers: { sleep: null, feed: null, tummy: null },
      meds: [{ id: 'm1', name: 'Vitamin D drops', kind: 'vitamin', amt: 1, unit: 'ml', sched: 'daily', how: 'Once a day, as the pediatrician said', remind: '9:00 AM', daily: true }, { id: 'm3', name: 'Probiotic drops', kind: 'probiotic', amt: 5, unit: 'drops', sched: 'daily', how: 'With the morning feed', remind: '8:00 AM', daily: true }, { id: 'm2', name: 'Infant acetaminophen', kind: 'medicine', unit: 'ml', sched: 'asneeded', how: 'Only when needed — ask your pediatrician first', remind: null, daily: false }],
      questions: [{ t: 'Is it time to start a bedtime routine?', done: false }, { t: 'Rolling over — what to expect', done: false }], visits: [],
      circle: [
        { id: 'u1', name: 'Sarah', role: 'Mom', kind: 'owner', color: 'feeding-soft', you: true, online: true },
        { id: 'u2', name: 'Dan', role: 'Dad', kind: 'parent', color: 'sleep-soft', online: true, note: 'logged 20m ago' },
        { id: 'u3', name: 'Grandma Rose', role: 'Family', kind: 'family', color: 'milestone-soft', note: 'logged 3 feeds today', access: { feeding: 'rw', sleep: 'rw', diaper: 'rw', activities: 'rw', health: 'r', journal: 'r', mother: 'none' } },
        { id: 'u4', name: 'Jess', role: 'Doula', kind: 'pro', color: 'diaper-soft', ends: n + 90 * DAY, note: 'access until ' + F.short(n + 90 * DAY), access: { feeding: 'rw', sleep: 'rw', diaper: 'rw', activities: 'r', health: 'r', journal: 'none', mother: 'r' } }
      ],
      invites: [{ id: 'i1', name: 'Ana', role: 'Nanny', exp: n + 5 * DAY }],
      links: [{ id: 'l1', who: 'Dr. Patel (pediatrician)', scope: 'Growth, feeding, vaccines', exp: n + 6 * DAY }],
      audit: [], inv: null, join: {}, ob: {}, ai: [], expect: { due: null, kicks: 0, contractions: [] },
      sampled: false, onboarded: false, coach: false, seenLate: false
    };
  }

  /* ---------- Store ---------- */
  var KEY = 'proto-state-v1';
  var P = window.P = {
    st: null, SCR: {}, SH: {}, A: {}, icon: icon, esc: esc, F: F, U: U, T: T, MIN: MIN, HR: HR, DAY: DAY,
    title: title, detail: detail, isNight: isNight, mid: mid, at: at, now: now, id: id, brand: BR,
    ui: { sheet: null, dialog: null, toast: null, banner: null, alert: null, share: null }
  };
  P.genInfant = genInfant; P.rng = rng;
  function load() {
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { saved = null; }
    var hot = window.claude && window.claude.hot && window.claude.hot.data;
    if (hot && hot.v === 1) saved = hot;
    P.st = saved && saved.v === 1 ? saved : freshState();
  }
  /* Photos live under their own key: a full photo store must never stop the logs from saving. */
  var PKEY = 'proto-photos-v1';
  try { P.photos = JSON.parse(localStorage.getItem(PKEY) || '{}') || {}; } catch (e) { P.photos = {}; }
  P.addPhoto = function (data) {
    var pid = 'ph' + id(); P.photos[pid] = data;
    try { localStorage.setItem(PKEY, JSON.stringify(P.photos)); return pid; } catch (e) { delete P.photos[pid]; return null; }
  };
  P.delPhoto = function (pid) { delete P.photos[pid]; try { localStorage.setItem(PKEY, JSON.stringify(P.photos)); } catch (e) { /* ignore */ } };
  P.photo = function (pid) { return P.photos[pid] || ''; };
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(P.st)); } catch (e) { /* storage may be off: the prototype still works */ }
  }
  P.save = save;
  P.reset = function (opts) {
    P.st = freshState();
    if (opts && opts.sample) { sample(P.st); P.st.onboarded = true; }
    P.ui = { sheet: null, dialog: null, toast: null, banner: null, alert: null, share: null };
    if (opts && opts.route) P.st.route = opts.route;
    P.render('fade');
  };
  P.sample = function () {
    var keep = { user: P.st.user, theme: P.st.theme, units: P.st.units, plus: P.st.plus, auto3: P.st.auto3, route: P.st.route, stack: P.st.stack };
    var b = P.st.babies[0];
    var fresh = freshState(); sample(fresh);
    Object.assign(P.st, fresh, keep, { onboarded: true });
    P.st.babies[0].name = b.name; P.st.babies[0].sex = b.sex; P.st.babies[0].photo = b.photo;
    P.render();
  };

  /* ---------- Children ----------
     Logs carry their child id. Each child's other records (growth, vaccines, milestones,
     memories, medicines, questions, running timers) live in P.st while that child is shown,
     and in P.st.per[childId] otherwise — so every single-child screen works unchanged. */
  var PER = ['growth', 'vax', 'vaxd', 'vaxCard', 'miles', 'firsts', 'memories', 'timers', 'meds', 'questions', 'visits'];
  function blankKid() { return { growth: [], vax: {}, vaxd: {}, vaxCard: { photos: [] }, miles: {}, firsts: [], memories: [], timers: { sleep: null, feed: null, tummy: null }, meds: [], questions: [], visits: [] }; }
  P.blankKid = blankKid; P.PER = PER;
  P.kid = function (bid) {
    var st = P.st;
    if (!bid || bid === st.cur) { var o = {}; PER.forEach(function (k) { o[k] = st[k]; }); return o; }
    return (st.per && st.per[bid]) || blankKid();
  };
  P.switchKid = function (bid) {
    var st = P.st;
    if (!bid || bid === st.cur || !st.babies.some(function (x) { return x.id === bid; })) return;
    st.per = st.per || {};
    var o = {}; PER.forEach(function (k) { o[k] = st[k]; }); st.per[st.cur] = o;
    var nk = st.per[bid] || blankKid(); PER.forEach(function (k) { st[k] = nk[k]; });
    delete st.per[bid]; st.cur = bid;
  };
  /* Child colours: 10 aliases of existing tokens (app.css --kid-1 … --kid-10) */
  P.kidColor = function (b) { return 'kid-' + ((((b && b.color) || 1) - 1) % 10 + 1); };
  P.kidsNames = function (ids) { var n = ids.map(function (i) { return P.baby(i).name; }); return n.length < 3 ? n.join(' and ') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; };
  /* What each child tracks: a baby everything; a toddler meals, sleep and diapers; an older child health only */
  P.tracking = function (b) { b = b || P.baby(); return b.tracking || 'baby'; };
  P.MULTI = { diaper: 1, bottle: 1, solids: 1, activity: 1, note: 1 };

  P.baby = function (bid) { var st = P.st; return st.babies.filter(function (x) { return x.id === (bid || st.cur); })[0] || st.babies[0]; };
  P.pr = function (b) { b = b || P.baby(); return b.sex === 'boy' ? { s: 'he', o: 'him', p: 'his' } : b.sex === 'girl' ? { s: 'she', o: 'her', p: 'her' } : { s: 'they', o: 'them', p: 'their' }; };
  P.logs = function (from, to, type, bid) {
    var b = bid || P.st.cur;
    return P.st.logs.filter(function (l) { return l.b === b && (!type || l.type === type || (type === 'feed' && (l.type === 'breast' || l.type === 'tube' || (l.type === 'bottle' && !l.d.topup)))) && l.t >= (from || 0) && l.t < (to || Infinity); });
  };
  P.last = function (type, bid) { var l = P.logs(0, Infinity, type, bid); return l[l.length - 1] || null; };
  P.addLog = function (type, t, d, end, opts) {
    var st = P.st, kids = P.MULTI[type] && st.logFor && st.logFor.length ? st.logFor.slice() : [st.cur];
    var grp = kids.length > 1 ? id() : null, first = null;
    kids.forEach(function (bid) {
      var l = { id: id(), b: bid, type: type, t: t, end: end, d: JSON.parse(JSON.stringify(d || {})), by: st.user.name };
      if (grp) l.grp = grp;
      st.logs.push(l); if (!first) first = l;
    });
    st.logs.sort(function (a, c) { return a.t - c.t; });
    st.coach = false;
    var who = kids.length > 1 || kids[0] !== st.cur ? ' for ' + P.kidsNames(kids) : '';
    if (!(opts && opts.quiet)) P.toast(((opts && opts.msg) ? opts.msg + (who ? ' ·' + who : '') : T[type].label + ' saved' + who) + (st.offline ? ' on this phone' : ''), { undo: grp || first.id, more: grp ? null : first.id });
    return first;
  };
  /* Deleting by a group id removes every log saved together ("log for both") */
  P.delLog = function (lid) { P.st.logs = P.st.logs.filter(function (l) { return l.id !== lid && l.grp !== lid; }); };
  P.sleepMs = function (from, to, bid) {
    return P.logs(from - DAY, to, 'sleep', bid).reduce(function (s, l) { return s + Math.max(0, Math.min(l.end, to) - Math.max(l.t, from)); }, 0);
  };
  P.feedElapsed = function (f) { f = f || P.st.timers.feed; if (!f) return { L: 0, R: 0, all: 0 }; var L = f.L, R = f.R, n = now(); if (f.side && f.since) { if (f.side === 'L') L += n - f.since; else R += n - f.since; } return { L: L, R: R, all: L + R }; };
  P.lastSide = function () { var l = P.last('breast'); if (!l) return null; return (l.d.lastSide) || ((l.d.R || 0) >= (l.d.L || 0) ? 'R' : 'L'); };

  /* ---------- Theme ---------- */
  P.isNightNow = function () { var h = new Date().getHours(); return h >= 22 || h < 6; };
  P.theme = function () { var st = P.st; if (st.theme === 'late') return 'late'; if (st.auto3 && P.isNightNow() && st.onboarded) return 'late'; return st.theme; };

  /* ---------- Router ---------- */
  P.go = function (r, opts) {
    opts = opts || {};
    var st = P.st;
    if (!P.SCR[r]) r = 'today';
    if (opts.root) st.stack = [];
    else if (!opts.replace && st.route !== r) st.stack.push(st.route);
    if (st.stack.length > 40) st.stack = st.stack.slice(-40);
    st.route = r;
    P.ui.sheet = null; P.ui.share = null; P.ui.alert = null;
    P.render(opts.dir || (opts.root ? 'fade' : 'fwd'));
  };
  P.back = function () { var st = P.st; var r = st.stack.pop(); st.route = r && P.SCR[r] ? r : (st.onboarded ? 'today' : 'appstore'); P.ui.sheet = null; P.render('back'); };
  P.sheet = function (type, data) { if (type && !P.ui.sheet && !(data && data.keepFor)) P.st.logFor = [P.st.cur]; P.ui.sheet = type ? Object.assign({ type: type }, data || {}) : null; P.render(); };
  P.dialog = function (d) { P.ui.dialog = d; P.render(); };
  var toastTimer = null, bannerTimer = null;
  P.toast = function (msg, opts) {
    P.ui.toast = Object.assign({ msg: msg }, opts || {});
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { P.ui.toast = null; P.render(); }, (opts && opts.undo) ? 5000 : 3200);
  };
  P.banner = function (b) { P.ui.banner = b; P.render(); clearTimeout(bannerTimer); bannerTimer = setTimeout(function () { P.ui.banner = null; P.render(); }, 7000); };

  /* ---------- Render ---------- */
  function statusBar(scr) {
    var t = P.st.timers, liveT = (t.sleep || t.feed) && scr.island;
    var isl = '<div class="island' + (liveT ? ' live' : '') + '">' + (liveT ? '<span class="ia" style="background:var(--' + (t.feed ? 'feeding' : 'sleep') + ')">' + icon(t.feed ? 'heart' : 'moon') + '</span><span data-live="' + (t.feed ? 'feed' : 'sleep') + '"></span>' : '') + '</div>';
    return '<div class="sb"' + (scr.sbLight ? ' style="color:#fff"' : '') + '><span data-live="sbclock">' + F.hm(now()) + '</span>' + isl + '<span class="r">' + icon('signal') + icon('wifi') + icon('batt') + '</span></div>';
  }
  P.tabbar = function (on) {
    var tabs = [['today', 'home', 'Today'], ['insights', 'chart', 'Insights'], null, ['health', 'heart', 'Health'], ['journal', 'book', 'Journal']];
    return '<nav class="tabbar" aria-label="Tabs">' + tabs.map(function (x) {
      if (!x) return '<div><button class="fab" data-a="logsheet" aria-label="Log something">' + icon('plus') + '</button></div>';
      return '<button class="tab' + (on === x[0] ? ' on' : '') + '" data-a="tab" data-v="' + x[0] + '">' + icon(x[1]) + x[2] + '</button>';
    }).join('') + '</nav>';
  };
  var lastRoute = null;
  P.render = function (dir) {
    var st = P.st, scr = P.SCR[st.route] || P.SCR.today, app = document.getElementById('app');
    var phone = document.getElementById('phone');
    var th = P.theme();
    phone.setAttribute('data-theme', scr.chrome ? 'day' : th);
    var body = app.querySelector('.body'), keep = body && lastRoute === st.route ? body.scrollTop : 0;
    var html = '<div class="scr' + (scr.chrome ? ' ios-s' : '') + (dir ? ' in-' + dir : '') + '"' + (scr.bg ? ' style="background:' + scr.bg + '"' : '') + '>' + statusBar(scr) + scr.render() + '</div>';
    var u = P.ui;
    if (u.sheet && P.SH[u.sheet.type]) {
      var shHtml = P.SH[u.sheet.type](u.sheet);
      if ((P.MULTI[u.sheet.type] || u.sheet.type === 'log') && P.K.forKids) shHtml = shHtml.replace(/(<div class="sh-h">[\s\S]*?<\/button><\/div>)/, function (m) { return m + P.K.forKids(); });
      html += '<div class="scrim" data-a="closesheet"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><div class="sh-in">' + shHtml + '</div></div>';
    }
    if (u.share) html += '<div class="scrim" data-a="closeshare"></div>' + P.SH.__share(u.share);
    if (u.alert) html += '<div class="scrim" style="background:rgba(0,0,0,.35)"></div>' + u.alert;
    if (u.dialog) html += '<div class="scrim" data-a="closedialog"></div><div class="dialog" role="alertdialog"><h3>' + u.dialog.title + '</h3><p>' + u.dialog.text + '</p><div class="row"><button class="ab-btn ab-btn-secondary ab-btn-block sm" data-a="closedialog">' + (u.dialog.cancel || 'Cancel') + '</button><button class="ab-btn ab-btn-block sm ' + (u.dialog.danger ? 'ab-btn-destructive' : 'ab-btn-primary') + '" data-a="dialogok">' + u.dialog.ok + '</button></div></div>';
    if (u.banner) html += '<button class="banner" data-a="bannertap">' + u.banner.html + '</button>';
    if (u.toast) html += '<div class="toast' + (scr.tabs ? '' : ' low') + '" role="status"><span>' + u.toast.msg + '</span>' + (u.toast.more ? '<button data-a="editlog" data-v="' + u.toast.more + '">Details</button>' : '') + (u.toast.undo ? '<button data-a="' + (u.toast.act || 'undo') + '" data-v="' + u.toast.undo + '">' + (u.toast.label || 'Undo') + '</button>' : '') + '</div>';
    app.innerHTML = html;
    var nb = app.querySelector('.body'); if (nb && keep) nb.scrollTop = keep;
    lastRoute = st.route;
    tick();
    if (scr.after) scr.after(app);
    try { if (location.hash.slice(1) !== st.route) location.replace('#' + st.route); } catch (e) { /* hash may be locked */ }
    save();
    if (P.panel) P.panel();
    if (th === 'late' && !st.seenLate && st.onboarded && !scr.chrome && st.auto3 && st.theme !== 'late') { st.seenLate = true; setTimeout(function () { P.toast('3 AM mode turns on by itself at night. Change it in Settings.'); P.render(); }, 600); }
  };

  /* ---------- Live values (timers, clocks) ---------- */
  var LIVE = {
    sbclock: function () { return F.hm(now()); },
    sleep: function () { var s = P.st.timers.sleep; return s ? F.clock(now() - s.start) : ''; },
    feed: function () { return F.clock(P.feedElapsed().all); },
    feedL: function () { return F.clock(P.feedElapsed().L); },
    feedR: function () { return F.clock(P.feedElapsed().R); },
    tummy: function () { var t = P.st.timers.tummy; return t ? F.clock(now() - t.start) : ''; },
    tube: function () { var t = P.st.timers.tube; return t ? F.clock(now() - t.start) : ''; },
    contraction: function () { var c = P.st.expect.cur; return c ? F.clock(now() - c) : '0:00'; }
  };
  function tick() {
    document.querySelectorAll('[data-live]').forEach(function (e) {
      var k = e.getAttribute('data-live'), v;
      if (k.indexOf('ago:') === 0) v = F.ago(+k.slice(4));
      else if (k.indexOf('for:') === 0) v = F.dur(now() - +k.slice(4));
      else v = LIVE[k] ? LIVE[k]() : '';
      if (e.textContent !== v) e.textContent = v;
    });
  }
  P.LIVE = LIVE;

  /* ---------- Events ---------- */
  var A = P.A;
  A.tab = function (v) { P.go(v, { root: true }); };
  A.go = function (v) { P.go(v); };
  A.back = function () { P.back(); };
  A.logsheet = function () { P.sheet('log'); };
  A.closesheet = function () { P.sheet(null); };
  A.closeshare = function () { P.ui.share = null; P.render(); };
  A.closedialog = function () { P.ui.dialog = null; P.render(); };
  A.dialogok = function () { var d = P.ui.dialog; P.ui.dialog = null; if (d && d.onOk) d.onOk(); P.render(); };
  A.bannertap = function () { var b = P.ui.banner; P.ui.banner = null; if (b && b.go) P.go(b.go); else P.render(); };
  A.undo = function (v) { P.delLog(v); P.ui.toast = null; P.toast('Removed'); P.render(); };
  A.sheet = function (v) { P.sheet(v); };
  A.set = function (v, el) { // data-v="path=value"
    var i = v.indexOf('='), path = v.slice(0, i), val = v.slice(i + 1);
    if (val === 'true') val = true; else if (val === 'false') val = false; else if (/^-?\d+(\.\d+)?$/.test(val)) val = +val;
    setPath(path, val); P.render();
  };
  A.toggle = function (v) { setPath(v, !getPath(v)); P.render(); };
  A.toast = function (v) { P.toast(v); P.render(); };
  function getPath(p) { return p.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, P.st); }
  function setPath(p, val) { var ks = p.split('.'), o = P.st; ks.slice(0, -1).forEach(function (k) { if (o[k] == null) o[k] = {}; o = o[k]; }); o[ks[ks.length - 1]] = val; }
  P.getPath = getPath; P.setPath = setPath;

  function onClick(e) {
    var el = e.target.closest('[data-a],[data-go]');
    if (!el || !document.getElementById('app').contains(el) && !el.closest('#panel')) return;
    if (el.hasAttribute('data-go')) { e.preventDefault(); P.go(el.getAttribute('data-go')); return; }
    var a = el.getAttribute('data-a');
    if (A[a]) { e.preventDefault(); A[a](el.getAttribute('data-v'), el, e); }
  }
  function onInput(e) {
    var el = e.target, p = el.getAttribute && el.getAttribute('data-in');
    if (!p) return;
    var v = el.type === 'checkbox' ? el.checked : el.value;
    setPath(p, v); save();
    if (el.hasAttribute('data-rerender')) { var pos = el.selectionStart; P.render(); var again = document.querySelector('[data-in="' + p + '"]'); if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (x) { /* not a text field */ } } }
    if (P.onInput) P.onInput(p, v, el);
  }

  /* ---------- Start ---------- */
  P.start = function () {
    load();
    var h = location.hash.slice(1);
    if (h && P.SCR[h] && h !== P.st.route) { P.st.route = h; }
    document.addEventListener('click', onClick);
    /* Mouse drag scrolls sideways lists ([data-drag]); touch already swipes natively. */
    (function () {
      var el = null, x0 = 0, s0 = 0, moved = false;
      document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; el = e.target.closest && e.target.closest('[data-drag]'); if (!el) return; x0 = e.clientX; s0 = el.scrollLeft; moved = false; el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto'; });
      document.addEventListener('pointermove', function (e) { if (!el) return; var dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; if (moved) { el.scrollLeft = s0 - dx; e.preventDefault(); } });
      document.addEventListener('pointerup', function () {
        if (!el) return; var t = el; el = null; t.style.scrollSnapType = ''; t.style.scrollBehavior = '';
        if (moved) { var eat = function (ev) { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', eat, true); setTimeout(function () { document.removeEventListener('click', eat, true); }, 0); }
      });
    })();
    document.addEventListener('input', onInput);
    document.addEventListener('change', function (e) { if (e.target.getAttribute && e.target.getAttribute('data-change')) { var a = e.target.getAttribute('data-change'); if (A[a]) A[a](e.target.value, e.target, e); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (P.ui.sheet || P.ui.dialog || P.ui.share)) { P.ui.sheet = P.ui.dialog = P.ui.share = null; P.render(); } });
    window.addEventListener('hashchange', function () { var r = location.hash.slice(1); if (r && P.SCR[r] && r !== P.st.route) P.go(r); });
    if (window.claude && window.claude.hot) window.claude.hot.snapshot(function () { return P.st; });
    /* Scale the phone to fit the window. Below KMIN it would be too small to read: keep KMIN and let the page scroll. */
    function fit() {
      var ph = document.getElementById('phone'), dev = document.getElementById('device'), stg = document.getElementById('stage'); if (!ph || !dev) return;
      if (window.innerWidth <= 760) { stg.style.removeProperty('--need'); document.body.classList.remove('scroll'); return; }
      var KMIN = 0.55, PH = 844 + 36, PW = 390 + 36, pad = 48;
      var k = Math.min(1, (window.innerHeight - pad) / PH, dev.clientWidth / PW);
      var tooShort = (window.innerHeight - pad) / PH < KMIN;
      if (tooShort) k = Math.min(KMIN, dev.clientWidth / PW);
      ph.style.setProperty('--k', k > 0 ? k : 1);
      if (tooShort) stg.style.setProperty('--need', Math.ceil(PH * k + pad) + 'px'); else stg.style.removeProperty('--need');
      document.body.classList.toggle('scroll', tooShort);
    }
    window.addEventListener('resize', fit); fit();
    setInterval(tick, 1000);
    P.render('fade');
  };
})();
