/* The page around the phone: jump to any screen, switch theme, presets, and notes for
   the current screen. Not part of the app itself. */
(function () {
  var P = window.P, ic = P.icon, esc = P.esc, A = P.A;
  var ORDER = ['Install', 'First launch', 'Account', 'Baby setup', 'Privacy', 'First day', 'Everyday', 'Health', 'Memories', 'Care Circle', 'Invitee (doula)', 'Family & settings', 'Settings', 'Big family', 'Phone', 'Expecting', 'Coming later'];
  var NEEDS_APP = ['Everyday', 'Health', 'Memories', 'Care Circle', 'Family & settings', 'Phone'];
  function list() { var out = []; ORDER.forEach(function (g) { Object.keys(P.SCR).forEach(function (k) { if (P.SCR[k].group === g) out.push(k); }); }); return out; }
  P.screenOrder = list;

  function prep(r) {
    var st = P.st, g = P.SCR[r].group;
    if (NEEDS_APP.indexOf(g) > -1 && !st.sampled) P.sample();
    if (g === 'Invitee (doula)') { st.joining = true; if (r === 'j-store' || r === 'j-msg') st.install = 'get'; if (!st.sampled) P.sample(); }
    else st.joining = false;
    if (r === 'appstore') st.install = 'get';
    if (r === 'member') st.memberId = (st.circle.filter(function (m) { return m.kind === 'pro'; })[0] || st.circle.filter(function (m) { return !m.you; })[0] || {}).id;
    if (/^inv-/.test(r)) {
      st.inv = st.inv && st.inv.role ? st.inv : { role: 'doula', name: 'Jess', access: Object.assign({}, P.ROLES.doula.access), ends: 90 };
      if ((r === 'inv-link' || r === 'inv-qr') && !st.invites.some(function (i) { return i.id === st.inv.id; })) { var inv = { id: P.id(), name: 'Jess', role: 'Doula', kind: 'pro', access: st.inv.access, ends: P.now() + 90 * P.DAY, exp: P.now() + 7 * P.DAY, code: 'MIA-7K4Q' }; st.invites.unshift(inv); st.inv.id = inv.id; }
    }
    if (['allset', 'b-birth', 'b-feed', 'you'].indexOf(r) > -1 && !st.ob.name) st.ob.name = P.baby().name;
    if (g === 'Big family') {
      if (!st.big) P.bigFamily();
      st = P.st;
      if (r === 'family') st.fam = true;
      if (r === 'kid') { st.fam = false; if (P.tracking() === 'kid' || !P.twinOf(P.baby()).length) P.switchKid('leo'); }
      if (r === 'compare') st.cmp = null;
    }
  }
  A.pgo = function (r) { prep(r); P.ui = { sheet: null, dialog: null, toast: null, banner: null, alert: null, share: null }; P.go(r, { root: true }); closePanel(); };
  A.pnav = function (d) { var l = list(), i = l.indexOf(P.st.route); A.pgo(l[(i + (+d) + l.length) % l.length]); };
  A.pbig = function () { P.bigFamily(); closePanel(); };
  A.ptheme = function (v) { P.st.theme = v; if (v !== 'late') P.st.seenLate = true; P.render(); };
  A.pfresh = function () { P.reset({ route: 'appstore' }); P.st.install = 'get'; P.render('fade'); closePanel(); };
  A.papp = function () { P.reset({ sample: true, route: 'today' }); closePanel(); };
  A.pjoin = function () { if (!P.st.sampled) P.sample(); A.startjoin(); closePanel(); };
  A.ptoggle = function (k) { P.st[k] = !P.st[k]; P.render(); };
  function closePanel() { var p = document.getElementById('panel'); if (p) p.classList.remove('open'); }
  document.getElementById('protoBtn').addEventListener('click', function () { document.getElementById('panel').classList.add('open'); });

  var NAMES = { appstore: 'App Store', welcome: 'Welcome' };
  P.panel = function () {
    var st = P.st, cur = st.route, scr = P.SCR[cur] || {}, th = P.theme();
    var groups = ORDER.map(function (g) {
      var ks = Object.keys(P.SCR).filter(function (k) { return P.SCR[k].group === g; });
      if (!ks.length) return '';
      return '<div class="pn-sec">' + g + '</div>' + ks.map(function (k) { return '<button class="pn-link' + (k === cur ? ' on' : '') + '" data-a="pgo" data-v="' + k + '">' + esc(P.SCR[k].name || NAMES[k] || k) + '</button>'; }).join('');
    }).join('');
    var panel = document.getElementById('panel');
    var sc = panel.scrollTop;
    panel.innerHTML = '<button class="pn-link pn-close" data-a="pclose" aria-label="Close" style="width:44px;justify-content:center">' + ic('close') + '</button>' +
      '<div class="pn-brand">' + window.SoftDawn.appIcon(48) + '<div><b>' + esc(P.brand.appName) + '</b><span>Interactive prototype · v0.3</span></div></div>' +
      '<button class="pn-btn pri" data-a="pfresh">Start from the App Store</button>' +
      '<button class="pn-btn" data-a="papp">Jump into the app (sample data)</button>' +
      '<button class="pn-btn" data-a="pjoin">Join as Jess, the doula</button>' +
      '<button class="pn-btn" data-a="pbig">Big family · 10 children, 2 sets of twins</button>' +
      '<div class="pn-sec">Theme' + (st.auto3 && P.isNightNow() && th === 'late' && st.theme !== 'late' ? ' · 3 AM is on (it’s night)' : '') + '</div><div class="pn-seg">' + [['day', 'Day'], ['night', 'Night'], ['late', '3 AM']].map(function (x) { return '<button class="' + (st.theme === x[0] ? 'on' : '') + '" data-a="ptheme" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<label class="pn-row" data-a="ptoggle" data-v="auto3"><span>3 AM mode at night (auto)</span><span class="ab-switch' + (st.auto3 ? ' on' : '') + '"></span></label>' +
      '<label class="pn-row" data-a="ptoggle" data-v="plus"><span>Plus subscription</span><span class="ab-switch' + (st.plus ? ' on' : '') + '"></span></label>' +
      '<label class="pn-row" data-a="ptoggle" data-v="offline"><span>Offline</span><span class="ab-switch' + (st.offline ? ' on' : '') + '"></span></label>' +
      groups + '<p class="nt-meta">Everything you do here stays in this browser. “Start from the App Store” resets it.</p>';
    panel.scrollTop = sc;
    var l = list(), i = l.indexOf(cur);
    var notes = document.getElementById('notes');
    if (notes) notes.innerHTML = '<div class="nt-card"><span class="tag">' + esc(scr.group || '') + ' · ' + (i + 1) + ' of ' + l.length + '</span><h2>' + esc(scr.name || cur) + '</h2><p>' + esc(scr.note || '') + '</p>' +
      (scr.try && scr.try.length ? '<div class="nt-try"><b>Try</b><ul style="padding-left:18px;margin:0">' + scr.try.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div style="display:flex;gap:var(--space-3);margin-top:var(--space-5)"><button class="pn-btn" style="margin:0" data-a="pnav" data-v="-1">← Previous</button><button class="pn-btn pri" style="margin:0" data-a="pnav" data-v="1">Next screen →</button></div></div>' +
      '<p class="nt-meta">US market: English, USD, oz · lb · in · °F, 12-hour clock, MM/DD/YYYY. Storage is metric; conversion happens only on display.</p>';
  };
  A.pclose = closePanel;
  // notes panel buttons live outside #app and #panel
  document.getElementById('notes').addEventListener('click', function (e) { var el = e.target.closest('[data-a]'); if (el && A[el.getAttribute('data-a')]) A[el.getAttribute('data-a')](el.getAttribute('data-v'), el, e); });
})();
