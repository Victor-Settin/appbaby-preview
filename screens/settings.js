/* Settings (V3.8): the full map — units one by one, time & date, the Today screen, logging
   defaults, routines, notifications, appearance, children, privacy, data, account & Plus. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, U = P.U, A = P.A, S = P.SCR, SH = P.SH, T = P.T;
  var NAME = (P.brand && P.brand.appName) || '';

  function prefs() { var st = P.st; st.prefs = st.prefs || {}; return st.prefs; }
  function row(t, s, right, attr) { return attr ? K.li({ title: t, sub: s, right: right, attr: attr }) : '<div class="ab-li"><span class="t"><b>' + t + '</b>' + (s ? '<span>' + s + '</span>' : '') + '</span>' + (right || '') + '</div>'; }
  function go(icon, cat, t, s, route) { return K.li({ icon: icon, cat: cat, title: t, sub: s, attr: 'data-go="' + route + '"' }); }
  function segRow(label, path, list, cur, sub) { return '<div class="ab-li setseg"><span class="t"><b>' + label + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</span>' + K.seg(path, list, cur, 'sm') + '</div>'; }
  function t12(s) { var p = (s || '19:00').split(':'), h = +p[0]; return F.time(P.at(P.mid(P.now()), h, +p[1])); }

  /* ---------- Hub ---------- */
  S.settings = {
    group: 'Family & settings', name: 'Settings',
    note: 'The full Settings map, grouped so it never feels like a wall: units one by one, time & date, the Today screen, logging defaults, routines, notifications, appearance, children, privacy, data (export and import) and Plus. Every change applies live.',
    try: ['Units → set volume to ml but keep weight in lb.', 'Time & date → 24-hour clock.', 'Today screen → pick a preset.'],
    render: function () {
      var st = P.st, p = prefs(), u = function (k) { return U.pref(k); };
      return '<div class="body">' + K.nav({ title: 'Settings' }) +
        K.list([K.li({ av: K.av(st.user.name, 'feeding-soft'), title: esc(st.user.name), sub: esc(st.user.email) + ' · Sign in with Apple', attr: 'data-go="setprivacy"' })]) +
        '<div class="over">Everyday</div>' + K.list([
          go('growth', 'growth', 'Units', (u('vol') === 'oz' ? 'fl oz' : 'ml') + ' · ' + (u('w') === 'lb' ? 'lb' : 'kg') + ' · ' + u('len') + ' · °' + u('temp'), 'setunits'),
          go('clock', 'sleep', 'Time & date', (String(p.clock) === '24' ? '24-hour' : '12-hour') + ' · ' + (p.dateFmt === 'dmy' ? 'DD/MM/YYYY' : 'MM/DD/YYYY') + ' · week starts ' + (p.weekStart === 'mon' ? 'Monday' : 'Sunday'), 'settime'),
          go('home', 'brand', 'Today screen', 'Cards, quick-log buttons, hidden kinds', 'customize'),
          go('pen', 'feeding', 'Logging defaults', 'Bottle, breast side, timers, details', 'setlog'),
          go('sun', 'activity', 'Routines', P.routines ? P.routines().filter(function (r) { return !r.hidden; }).length + ' on the Routines sheet' : '', 'routines'),
          go('bell', 'milestone', 'Notifications', 'Per kind, quiet hours, Lock Screen', 'setnotif'),
          go('eye', 'note', 'Appearance', { day: 'Day', night: 'Night', late: '3 AM', system: 'System' }[st.theme] + ' · text ' + { m: 'default', l: 'large', xl: 'larger' }[p.text || 'm'], 'setlook')
        ]) +
        '<div class="over">Family & privacy</div>' + K.list([
          go('baby', 'feeding', 'Children', P.kids().length + (P.kids().length === 1 ? ' child' : ' children') + ' · order, colour, tracking', 'more'),
          go('users', 'sleep', 'Care Circle', st.circle.length + ' people', 'circle'),
          go('lock', 'health', 'Privacy & security', (st.user.faceId ? 'Face ID on' : 'Face ID off') + ' · two-step ' + (st.user.twoStep ? 'on' : 'off'), 'setprivacy')
        ]) +
        '<div class="over">Data</div>' + K.list([
          go('download', 'growth', 'Export', 'CSV or PDF, any range', 'export'),
          go('swap', 'brand', 'Import from another app', 'Huckleberry, Nara, Baby Tracker (CSV)', 'import'),
          row('Backup', 'Synced and backed up · ' + F.ago(P.now() - 2 * P.MIN), '<span class="badge ok">On</span>')
        ]) +
        '<div class="over">Plan</div>' + K.list([K.li({ icon: 'sparkle', cat: 'brand', title: st.plus ? NAME + ' Plus' : 'Free', sub: st.plus ? 'Renews yearly · manage in the App Store' : 'Tracking, sharing and twins — free forever', attr: 'data-go="paywall"' })]) +
        '<div class="over">Prototype</div>' + K.list([row('Simulate offline', 'Logs still save — they sync later', K.sw('offline', st.offline))]) +
        K.btn('Delete account', 'data-a="delacct"', 'ab-btn-destructive') + '<p class="fine">Version 0.3 · prototype</p></div>';
    }
  };

  /* ---------- Units ---------- */
  S.setunits = {
    group: 'Settings', name: 'Units',
    note: 'US by default. Each measure can be set on its own — many US parents weigh in pounds but feed in ml. Storage is always metric; only the display changes.',
    render: function () {
      var st = P.st;
      return '<div class="body">' + K.nav({ title: 'Units' }) +
        '<div class="card"><div class="fld" style="margin:0"><label>Quick set</label>' + K.seg('unitsAll', [['us', 'US (oz, lb, in, °F)'], ['metric', 'Metric']], st.units === 'metric' && !hasOverride() ? 'metric' : !hasOverride() ? 'us' : '') + '</div></div>' +
        K.list([
          segRow('Volume', 'prefs.u_vol', [['oz', 'fl oz'], ['ml', 'ml']], U.pref('vol'), 'Bottles, pumping, tube'),
          segRow('Weight', 'prefs.u_w', [['lb', 'lb & oz'], ['kg', 'kg']], U.pref('w'), 'Growth'),
          segRow('Length', 'prefs.u_len', [['in', 'in'], ['cm', 'cm']], U.pref('len'), 'Length, height, head'),
          segRow('Temperature', 'prefs.u_temp', [['F', '°F'], ['C', '°C']], U.pref('temp'), 'Thermometer readings')
        ]) + '<p class="fine">Example: a 4 oz bottle shows as ' + U.vol(U.ozToMl(4)) + ' · 13 lb shows as ' + U.w(5897) + '.</p></div>';
    }
  };
  function hasOverride() { var p = prefs(); return !!(p.u_vol || p.u_w || p.u_len || p.u_temp); }
  var prevSet = A.set;
  A.set = function (v, el) {
    if (v.indexOf('unitsAll=') === 0) { var p = prefs(); ['u_vol', 'u_w', 'u_len', 'u_temp'].forEach(function (k) { delete p[k]; }); P.st.units = v.slice(9); P.render(); return; }
    if (v.indexOf('prefs.preset=') === 0) { applyPreset(v.slice(13)); return; }
    prevSet(v, el);
  };

  /* ---------- Time & date ---------- */
  S.settime = {
    group: 'Settings', name: 'Time & date',
    note: '12-hour clock and MM/DD/YYYY by default (US). Week start changes History and Summary. The night window drives the Night view and the morning card.',
    render: function () {
      var p = prefs();
      return '<div class="body">' + K.nav({ title: 'Time & date' }) + K.list([
        segRow('Clock', 'prefs.clock', [[12, '12-hour'], [24, '24-hour']], +(p.clock || 12), 'Now ' + F.time(P.now())),
        segRow('Date', 'prefs.dateFmt', [['mdy', 'MM/DD'], ['dmy', 'DD/MM']], p.dateFmt || 'mdy', 'Today is ' + F.date(P.now())),
        segRow('Week starts on', 'prefs.weekStart', [['sun', 'Sunday'], ['mon', 'Monday']], p.weekStart || 'sun')
      ]) +
        '<div class="over">Night window</div>' + K.list([
          row('Night starts', t12(p.nightStart || '19:00'), '<input type="time" class="inp tinp" data-in="prefs.nightStart" data-rerender value="' + esc(p.nightStart || '19:00') + '" aria-label="Night starts">'),
          row('Night ends', t12(p.nightEnd || '07:00'), '<input type="time" class="inp tinp" data-in="prefs.nightEnd" data-rerender value="' + esc(p.nightEnd || '07:00') + '" aria-label="Night ends">')
        ]) + '<p class="fine">Sleep that starts in this window counts as night sleep in the Night view.</p></div>';
    }
  };

  /* ---------- Today screen ---------- */
  var PRESETS = {
    newborn: { name: 'Newborn', sub: 'Feeds, sleep, diapers — everything on', quick: ['breast', 'bottle', 'sleep', 'diaper'], off: [], hide: [] },
    breast: { name: 'Breastfeeding', sub: 'Breast and pump first', quick: ['breast', 'pump', 'sleep', 'diaper'], off: [], hide: ['tube'] },
    formula: { name: 'Formula', sub: 'Bottles first, no breast or pump', quick: ['bottle', 'sleep', 'diaper', 'activity'], off: [], hide: ['breast', 'pump', 'tube'] },
    toddler: { name: 'Toddler', sub: 'Meals, sleep, diapers, routines', quick: ['solids', 'sleep', 'diaper', 'activity'], off: ['handoff'], hide: ['breast', 'pump', 'tube'] },
    minimal: { name: 'Minimal', sub: 'Only the timer and four buttons', quick: ['bottle', 'sleep', 'diaper', 'note'], off: ['night', 'since', 'handoff'], hide: ['pump', 'tube', 'growth'] }
  };
  function applyPreset(k) {
    var pr = PRESETS[k], p = prefs(), b = P.baby(); if (!pr) return;
    p.preset = k; b.quick = pr.quick.slice(); p.cardsOff = pr.off.slice(); p.hiddenKinds = pr.hide.slice(); p.cards = null;
    P.toast(pr.name + ' layout on Today'); P.render();
  }
  var CHOICES = ['breast', 'bottle', 'pump', 'solids', 'tube', 'sleep', 'diaper', 'activity', 'temp', 'med', 'growth', 'note'];
  var KIND_NAMES = { breast: 'Breast', bottle: 'Bottle', pump: 'Pump', solids: 'Solids', tube: 'Tube', sleep: 'Sleep', diaper: 'Diaper', activity: 'Routine', temp: 'Temp', med: 'Medicine', growth: 'Growth', note: 'Note', milestone: 'First' };
  S.customize = {
    group: 'Settings', name: 'Customize Today',
    note: 'Each family makes Today its own: start from a preset (Newborn, Breastfeeding, Formula, Toddler, Minimal), pick 4 or 8 quick-log buttons per child, order or turn off cards, and hide log kinds you never use. Free forever.',
    try: ['Pick Minimal, then open Today.', 'Add 4 more quick buttons (up to 8).', 'Move “Since last” to the top.'],
    render: function () {
      var p = prefs(), b = P.baby(), q = P.quickTypes(b), order = (p.cards || []).slice(), off = p.cardsOff || [], hid = p.hiddenKinds || [];
      var cardName = {}; P.TODAY_CARDS.forEach(function (c) { cardName[c[0]] = c[1]; if (order.indexOf(c[0]) < 0) order.push(c[0]); });
      return '<div class="body">' + K.nav({ title: 'Today screen' }) +
        '<div class="over" style="margin-top:0">Start from a preset</div><div class="presets">' + Object.keys(PRESETS).map(function (k) { var pr = PRESETS[k]; return '<button class="pset' + (p.preset === k ? ' on' : '') + '" data-a="set" data-v="prefs.preset=' + k + '"><b>' + pr.name + '</b><span>' + pr.sub + '</span></button>'; }).join('') + '</div>' +
        '<div class="over">Quick-log buttons' + (P.kids().length > 1 ? ' · ' + esc(b.name) : '') + '<span style="font-weight:500;color:var(--ink-tertiary)">' + q.length + ' of 8</span></div>' +
        '<div class="qprev quick' + (q.length > 4 ? ' q8' : '') + '">' + q.map(function (k) { return '<button class="qb" data-a="qtog" data-v="' + k + '" aria-label="Remove ' + KIND_NAMES[k] + '">' + K.cat(T[k].cat, T[k].icon) + KIND_NAMES[k] + '<i class="qx">' + ic('close') + '</i></button>'; }).join('') + '</div>' +
        '<div class="ab-pills" style="margin-top:var(--space-3)">' + CHOICES.filter(function (k) { return q.indexOf(k) < 0 && hid.indexOf(k) < 0; }).map(function (k) { return '<button class="ab-pill" data-a="qtog" data-v="' + k + '"' + (q.length >= 8 ? ' disabled' : '') + '>' + ic('plus') + ' ' + KIND_NAMES[k] + '</button>'; }).join('') + '</div>' +
        '<p class="fine" style="text-align:left">Four buttons fit one row; up to eight make two rows. 3 AM mode always shows them big.</p>' +
        '<div class="over">Cards, top to bottom</div>' + K.list(order.map(function (k, i) {
          var on = off.indexOf(k) < 0 || k === 'quick';
          return '<div class="ab-li rrow"><span class="t"><b>' + cardName[k] + '</b>' + (k === 'quick' ? '<span>Always on</span>' : '') + '</span><button class="icb sm" data-a="cardmove" data-v="' + k + '" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>' + ic('chevron') + '</button>' + (k === 'quick' ? '<span style="width:51px"></span>' : '<button class="ab-switch' + (on ? ' on' : '') + '" data-a="cardtog" data-v="' + k + '" role="switch" aria-checked="' + on + '" aria-label="' + cardName[k] + '"></button>') + '</div>';
        })) + '<p class="fine" style="text-align:left">The timeline always stays at the bottom.</p>' +
        '<div class="over">Log kinds you use</div><div class="ab-pills">' + ['breast', 'bottle', 'pump', 'solids', 'tube', 'sleep', 'diaper', 'activity', 'note', 'growth', 'temp', 'med', 'milestone'].map(function (k) { var on = hid.indexOf(k) < 0; return '<button class="ab-pill' + (on ? ' on' : '') + '" data-a="kindtog" data-v="' + k + '" aria-pressed="' + on + '">' + KIND_NAMES[k] + '</button>'; }).join('') + '</div>' +
        '<p class="fine" style="text-align:left">Hidden kinds leave the + sheet and the quick buttons. Nothing is deleted.</p>' +
        '<div class="center"><button class="linkbtn" data-a="layoutreset">Back to the default layout</button></div></div>';
    }
  };
  A.qtog = function (v) { var b = P.baby(), q = P.quickTypes(b).slice(), i = q.indexOf(v); if (i >= 0) { if (q.length <= 2) { P.toast('Keep at least 2 buttons'); P.render(); return; } q.splice(i, 1); } else if (q.length < 8) q.push(v); b.quick = q; prefs().preset = null; P.render(); };
  A.cardmove = function (v) { var p = prefs(), o = (p.cards || []).slice(); P.TODAY_CARDS.forEach(function (c) { if (o.indexOf(c[0]) < 0) o.push(c[0]); }); var i = o.indexOf(v); if (i <= 0) return; o.splice(i, 1); o.splice(i - 1, 0, v); p.cards = o; P.render(); };
  A.cardtog = function (v) { var p = prefs(), o = p.cardsOff = p.cardsOff || [], i = o.indexOf(v); if (i >= 0) o.splice(i, 1); else o.push(v); p.preset = null; P.render(); };
  A.kindtog = function (v) { var p = prefs(), h = p.hiddenKinds = p.hiddenKinds || [], i = h.indexOf(v); if (i >= 0) h.splice(i, 1); else { h.push(v); var b = P.baby(), q = P.quickTypes(b).filter(function (k) { return k !== v; }); if (q.length >= 2) b.quick = q; } p.preset = null; P.render(); };
  A.layoutreset = function () { var p = prefs(); p.cards = null; p.cardsOff = []; p.hiddenKinds = []; p.preset = null; P.kids().forEach(function (b) { delete b.quick; }); P.toast('Default layout'); P.render(); };

  /* ---------- Logging defaults ---------- */
  S.setlog = {
    group: 'Settings', name: 'Logging defaults',
    note: 'How logging behaves: what a new bottle starts at, whether breastfeeding suggests the other side, when a forgotten timer asks if it is still running, and whether Details opens after every save.',
    render: function () {
      var p = prefs();
      return '<div class="body">' + K.nav({ title: 'Logging defaults' }) +
        '<div class="over" style="margin-top:0">Bottle</div>' + K.list([
          row('Start from the last bottle', 'Amount and milk from last time', K.sw('prefs.useLast', p.useLast !== false, 'Start from the last bottle').replace('data-a="toggle" data-v="prefs.useLast"', 'data-a="set" data-v="prefs.useLast=' + (p.useLast === false) + '"')),
          '<div class="ab-li setseg"><span class="t"><b>Default amount</b><span>When there is no last bottle</span></span>' + K.seg('prefs.defOz', [[2, U.vol(U.ozToMl(2))], [3, U.vol(U.ozToMl(3))], [4, U.vol(U.ozToMl(4))], [5, U.vol(U.ozToMl(5))], [6, U.vol(U.ozToMl(6))]], p.defOz || 4, 'sm') + '</div>',
          '<div class="ab-li setseg"><span class="t"><b>Default milk</b></span>' + K.seg('prefs.defMilk', [['breast', 'Breast milk'], ['formula', 'Formula'], ['mixed', 'Both']], p.defMilk || 'breast', 'sm') + '</div>'
        ]) +
        '<div class="over">Breastfeeding</div>' + K.list([row('Suggest the other side', 'Marks the side to start on next', K.sw('prefs.otherSide', p.otherSide !== false, 'Suggest the other side').replace('data-a="toggle" data-v="prefs.otherSide"', 'data-a="set" data-v="prefs.otherSide=' + (p.otherSide === false) + '"'))]) +
        '<div class="over">Timers</div>' + K.list(['<div class="ab-li setseg"><span class="t"><b>Still running?</b><span>Ask about a timer left on after</span></span>' + K.seg('prefs.autoStop', [[2, '2 h'], [4, '4 h'], [8, '8 h'], [12, '12 h'], [0, 'Never']], p.autoStop == null ? 4 : p.autoStop, 'sm') + '</div>']) +
        '<div class="over">After saving</div>' + K.list([row('Open Details after every save', 'Note and photos right away. Off: tap Details on the message.', K.sw('prefs.askDetails', p.askDetails, 'Open Details after every save'))]) + '</div>';
    }
  };
  var prevAdd = P.addLog;
  P.addLog = function (type, t, d, end, opts) {
    var l = prevAdd.apply(this, arguments);
    if (prefs().askDetails && type !== 'milestone' && !(opts && opts.quiet) && l) { P.ui.toast = null; setTimeout(function () { if (!P.ui.sheet && !P.ui.dialog) { P.sheet('edit', { lid: l.id }); } }, 0); }
    return l;
  };

  /* ---------- Notifications ---------- */
  S.setnotif = {
    group: 'Settings', name: 'Notifications',
    note: 'Per kind, so nobody turns everything off: feeds, naps, medicines, routines, caregiver logs, the weekly report. Quiet hours hold everything except medicine reminders. Lock Screen timers and Live Activities show a running timer.',
    render: function () {
      var n = P.st.notif, p = prefs();
      ['feeds', 'nap', 'meds', 'routines', 'logs', 'weekly', 'live'].forEach(function (k) { if (n[k] == null) n[k] = true; }); if (n.quiet == null) n.quiet = false;
      function sw(k, label) { return K.sw('notif.' + k, !!n[k], label); }
      return '<div class="body">' + K.nav({ title: 'Notifications' }) + K.list([
        row('Feeds', 'When it’s been longer than usual', sw('feeds', 'Feeds')), row('Nap window', '15 minutes before', sw('nap', 'Nap window')), row('Medicines', 'For medicines with a reminder', sw('meds', 'Medicines')),
        row('Routines', 'Routines with a reminder', sw('routines', 'Routines')), row('Caregiver logs', 'When someone in your Care Circle logs', sw('logs', 'Caregiver logs')), row('Weekly report', 'Sundays · Plus', sw('weekly', 'Weekly report'))
      ]) + '<div class="over">Quiet hours</div>' + K.list([
        row('Quiet hours', 'Medicine reminders still come through', sw('quiet', 'Quiet hours')),
        n.quiet ? row('From', t12(p.quietFrom || '22:00'), '<input type="time" class="inp tinp" data-in="prefs.quietFrom" data-rerender value="' + esc(p.quietFrom || '22:00') + '" aria-label="Quiet from">') : '',
        n.quiet ? row('Until', t12(p.quietTo || '06:00'), '<input type="time" class="inp tinp" data-in="prefs.quietTo" data-rerender value="' + esc(p.quietTo || '06:00') + '" aria-label="Quiet until">') : ''
      ]) + '<div class="over">Lock Screen</div>' + K.list([row('Live timer', 'Running timers on the Lock Screen and Dynamic Island', sw('live', 'Live timer'))]) + '</div>';
    }
  };

  /* ---------- Appearance ---------- */
  S.setlook = {
    group: 'Settings', name: 'Appearance',
    note: 'Day, Night, 3 AM or follow the phone. 3 AM mode can turn on by itself at night. Text size and reduced motion apply across the app.',
    render: function () {
      var st = P.st, p = prefs();
      return '<div class="body">' + K.nav({ title: 'Appearance' }) +
        '<div class="card"><div class="fld" style="margin:0"><label>Theme</label>' + K.seg('theme', [['system', 'System'], ['day', 'Day'], ['night', 'Night'], ['late', '3 AM']], st.theme) + '</div></div>' +
        K.list([row('3 AM mode at night', 'Pure black, warm amber, bigger buttons · 10 PM – 6 AM', K.sw('auto3', st.auto3, '3 AM mode at night'))]) +
        '<div class="over">Reading</div>' + K.list(['<div class="ab-li setseg"><span class="t"><b>Text size</b></span>' + K.seg('prefs.text', [['m', 'Default'], ['l', 'Large'], ['xl', 'Larger']], p.text || 'm', 'sm') + '</div>',
          row('Reduce motion', 'No sliding sheets or animations', K.sw('prefs.reduceMotion', p.reduceMotion, 'Reduce motion')),
          row('Haptics', 'A light tap when a log saves', K.sw('prefs.haptics', p.haptics !== false, 'Haptics').replace('data-a="toggle" data-v="prefs.haptics"', 'data-a="set" data-v="prefs.haptics=' + (p.haptics === false) + '"'))]) + '</div>';
    }
  };
  var prevTheme = P.theme;
  P.theme = function () {
    var st = P.st;
    if (st.theme !== 'system') return prevTheme();
    var base = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
    return st.auto3 && P.isNightNow() && st.onboarded ? 'late' : base;
  };
  var prevRender = P.render;
  P.render = function (dir) {
    var p = (P.st && P.st.prefs) || {}, ph = document.getElementById('phone');
    if (ph) { ph.setAttribute('data-text', p.text || 'm'); if (p.reduceMotion) ph.setAttribute('data-rm', ''); else ph.removeAttribute('data-rm'); }
    return prevRender.apply(this, arguments);
  };

  /* ---------- Privacy & security ---------- */
  S.setprivacy = {
    group: 'Settings', name: 'Privacy & security',
    note: 'The account, Face ID lock, two-step sign-in (required for professionals), analytics opt-out (never health data), and the policy in plain words.',
    render: function () {
      var st = P.st;
      return '<div class="body">' + K.nav({ title: 'Privacy & security' }) +
        K.list([K.li({ av: K.av(st.user.name, 'feeding-soft'), title: esc(st.user.name), sub: esc(st.user.email) + ' · Sign in with Apple' })]) +
        '<div class="over">Security</div>' + K.list([row('Face ID lock', 'Ask for Face ID when the app opens', K.sw('user.faceId', st.user.faceId, 'Face ID')), row('Two-step sign-in', 'Required for professionals, optional for you', K.sw('user.twoStep', st.user.twoStep, 'Two-step'))]) +
        '<div class="over">Privacy</div>' + K.list([row('Share anonymous usage stats', 'Never health data', K.sw('user.analytics', st.user.analytics, 'Usage stats')), K.li({ title: 'Location in photos', sub: 'Always removed before upload' }), K.li({ title: 'Privacy policy', attr: 'data-a="toast" data-v="Opens the privacy policy"' })]) +
        '<p class="fine">Health data is never sold or used for ads. Your Care Circle sees only what you allow.</p></div>';
    }
  };

  /* Bottle defaults and breast side read these */
  P.bottleDefaults = function () { var p = prefs(); return { ml: U.ozToMl(p.defOz || 4), milk: p.defMilk || 'breast', useLast: p.useLast !== false }; };
})();
