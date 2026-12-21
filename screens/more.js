/* Family hub, settings, Plus paywall, Ask (AI with guardrails), Lock Screen, pregnancy. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, U = P.U, A = P.A, S = P.SCR, SH = P.SH;
  var MIN = P.MIN, HR = P.HR, DAY = P.DAY, NAME = P.brand.appName;

  /* ---------- Family hub (top-right avatar) ---------- */
  S.more = {
    group: 'Family & settings', name: 'Family hub',
    note: 'Behind the avatar on every tab: every child (tap one for their profile), compare children, add a twin or sibling, the Care Circle, Plus, and settings. Tracking every child is free, however many there are.',
    try: ['Tap "Add a child" to try twins — Today gets a child switcher.', 'Tap a child to open their profile.'],
    render: function () {
      var st = P.st, ks = P.kids(), arch = st.babies.filter(function (b) { return b.archived; });
      var TR = { baby: 'Everything', toddler: 'Meals & sleep', kid: 'Health only' };
      return '<div class="body">' + K.nav({ title: 'Family' }) +
        '<div class="over" style="margin-top:0">' + (ks.length > 1 ? ks.length + ' children' : 'Your baby') + '</div>' +
        K.list(ks.map(function (b) { var tw = P.twinOf(b); return K.li({ av: K.kidAv(b, 48), title: esc(b.name) + (tw.length ? ' <span class="tw">Twin</span>' : ''), sub: F.age(b.birth) + ' · ' + TR[P.tracking(b)], attr: 'data-a="kidprofile" data-v="' + b.id + '"' }); }).concat([K.li({ icon: 'plus', cat: 'brand', title: 'Add a child', sub: 'Twins, a sibling — free, however many', attr: 'data-a="sheet" data-v="addbaby"' })])) +
        (ks.length > 1 ? K.list([K.li({ icon: 'chart', cat: 'growth', title: 'Compare children', sub: 'Sleep, feeds, diapers, growth by age', attr: 'data-go="compare"' })]) : '') +
        (arch.length ? '<div class="over">Archived</div>' + K.list(arch.map(function (b) { return K.li({ av: K.kidAv(b, 40, 'opacity:.6'), title: esc(b.name), sub: 'Records kept', right: '<button class="linkbtn" style="padding:0" data-a="unarchive" data-v="' + b.id + '">Restore</button>' }); })) : '') +
        K.list([K.li({ icon: 'users', cat: 'feeding', title: 'Care Circle', sub: st.circle.length + ' people · ' + st.invites.length + ' pending', attr: 'data-go="circle"' }), K.li({ icon: 'sparkle', cat: 'brand', title: NAME + ' Plus', sub: st.plus ? 'Active · thank you' : 'Smart forecast, reports, Ask', attr: 'data-go="paywall"' }), K.li({ icon: 'chat', cat: 'sleep', title: 'Ask', sub: 'Questions about ' + (ks.length > 1 ? 'your children' : esc(P.baby().name)) + '’s logs', attr: 'data-go="ask"' })]) +
        K.list([K.li({ icon: 'book', cat: 'milestone', title: 'Learn', sub: 'Short articles for ' + esc(P.baby().name) + '’s age', attr: 'data-go="learn"' }), K.li({ icon: 'camera', cat: 'sleep', title: 'Baby camera', sub: 'Coming later · see the idea', attr: 'data-go="camera"' })]) + K.list([K.li({ icon: 'gear', cat: 'note', title: 'Settings', attr: 'data-go="settings"' }), K.li({ icon: 'info', cat: 'note', title: 'Help & feedback', attr: 'data-a="toast" data-v="Help center opens here"' })]) +
        '<p class="fine">Signed in as ' + esc(st.user.name) + ' · ' + esc(st.user.email) + '</p></div>';
    }
  };
  SH.addbaby = function () {
    var st = P.st, d = st.__nb || {}, ks = P.kids(), tw = d.twin == null ? '' : d.twin;
    return K.sheetH('Add a child', 'Tracking for every child is free.') +
      '<div class="fld"><label for="nbn">First name</label><input id="nbn" class="inp" data-in="__nb.name" value="' + esc(d.name || '') + '" placeholder="e.g. Leo"></div>' +
      '<div class="fld"><label>Twin or multiple of</label><div class="ab-pills" style="flex-wrap:nowrap;overflow-x:auto;margin:0">' + [['', 'No one']].concat(ks.map(function (b) { return [b.id, esc(b.name)]; })).map(function (x) { return '<button class="ab-pill' + (tw === x[0] ? ' on' : '') + '" style="flex:none" data-a="set" data-v="__nb.twin=' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      (tw ? '' : '<div class="fld"><label for="nbd">Birthday</label><input id="nbd" class="inp" type="date" data-in="__nb.birth" value="' + esc(d.birth || '') + '"></div>') +
      '<div class="fld"><label>Sex (for growth charts)</label>' + K.seg('__nb.sex', [['girl', 'Girl'], ['boy', 'Boy'], ['', 'Skip']], d.sex == null ? '' : d.sex) + '</div>' +
      K.btn('Add', 'data-a="babysave"');
  };
  A.babysave = function () {
    var st = P.st, d = st.__nb || {};
    if (!(d.name || '').trim()) { P.toast('Add a name'); P.render(); return; }
    var twin = d.twin ? P.baby(d.twin) : null, birth = twin ? twin.birth : d.birth ? (function () { var p = d.birth.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 9, 0).getTime(); })() : P.now() - 400 * DAY;
    var m = (P.now() - birth) / (DAY * 30.4375), used = st.babies.map(function (b) { return b.color || 1; }), color = 1;
    while (used.indexOf(color) > -1 && color < 10) color++;
    if (twin && !twin.twin) twin.twin = 't' + P.now();
    var nb = { id: 'b' + P.now(), name: d.name.trim(), sex: d.sex || '', birth: birth, feeding: twin ? twin.feeding : 'both', early: twin ? twin.early : 0, photo: null, color: color, twin: twin ? twin.twin : null, tracking: m < 12 ? 'baby' : m < 48 ? 'toddler' : 'kid' };
    st.babies.push(nb); st.__nb = {}; P.ui.sheet = null;
    P.switchKid(nb.id); st.fam = false;
    P.toast(esc(nb.name) + ' added · switch children at the top of Today');
    P.go('today', { root: true });
  };

  /* ---------- Settings ---------- */
  S.settings = {
    group: 'Family & settings', name: 'Settings',
    note: 'Everything a parent expects, nothing more. Units switch live (storage is metric, display is US by default). 3 AM mode can turn on by itself at night. Export and delete are one tap away, as promised.',
    try: ['Switch Units to Metric, then open Today or Growth.', 'Turn "3 AM mode at night" off or pick 3 AM now.'],
    render: function () {
      var st = P.st, n = st.notif;
      function row(t, s, right) { return '<div class="ab-li"><span class="t"><b>' + t + '</b>' + (s ? '<span>' + s + '</span>' : '') + '</span>' + right + '</div>'; }
      return '<div class="body">' + K.nav({ title: 'Settings' }) +
        '<div class="over" style="margin-top:0">Account</div>' + K.list([K.li({ av: K.av(st.user.name, 'feeding-soft'), title: esc(st.user.name), sub: esc(st.user.email) + ' · Sign in with Apple' }), row('Two-step sign-in', 'Required for professionals, optional for you', K.sw('user.twoStep', st.user.twoStep, 'Two-step')), row('Face ID lock', 'Ask for Face ID when the app opens', K.sw('user.faceId', st.user.faceId, 'Face ID'))]) +
        '<div class="over">Display</div><div class="card"><div class="fld" style="margin-bottom:var(--space-4)"><label>Appearance</label>' + K.seg('theme', [['day', 'Day'], ['night', 'Night'], ['late', '3 AM']], st.theme) + '</div>' + '<div class="ab-li" style="padding:0"><span class="t"><b>3 AM mode at night</b><span>Pure black, warm amber, bigger buttons · 10 PM – 6 AM</span></span>' + K.sw('auto3', st.auto3, '3 AM mode at night') + '</div></div>' +
        '<div class="card"><div class="fld" style="margin:0"><label>Units</label>' + K.seg('units', [['us', 'US (oz, lb, °F)'], ['metric', 'Metric (ml, kg, °C)']], st.units) + '</div></div>' +
        '<div class="over">Notifications</div>' + K.list([row('Nap window', '15 minutes before', K.sw('notif.nap', n.nap)), row('When someone logs', 'From your Care Circle', K.sw('notif.logs', n.logs)), row('Medicine reminders', 'For medicines you added', K.sw('notif.meds', n.meds)), row('Weekly report', 'Sundays · Plus', K.sw('notif.weekly', n.weekly))]) +
        '<div class="over">Privacy & data</div>' + K.list([row('Share anonymous usage stats', 'Never health data', K.sw('user.analytics', st.user.analytics)), K.li({ title: 'Export all data', sub: 'A ZIP with every log, photo and note', attr: 'data-a="export"' }), K.li({ title: 'Privacy policy', attr: 'data-a="toast" data-v="Opens the privacy policy"' })]) +
        '<div class="over">Prototype</div>' + K.list([row('Simulate offline', 'Logs still save — they sync later', K.sw('offline', st.offline))]) +
        '<div class="over">Plan</div>' + K.list([K.li({ title: st.plus ? NAME + ' Plus' : 'Free', sub: st.plus ? 'Renews yearly · manage in the App Store' : 'Tracking, sharing and twins — free forever', attr: 'data-go="paywall"' })]) +
        K.btn('Delete account', 'data-a="delacct"', 'ab-btn-destructive') + '<p class="fine">Version 0.1 · prototype</p></div>';
    }
  };
  A.export = function () { P.go('export'); };
  A.delacct = function () { P.dialog({ title: 'Delete your account?', text: 'This erases ' + esc(P.baby().name) + '’s logs, photos and your Care Circle for everyone, after 30 days. You can export first. This can’t be undone after 30 days.', ok: 'Delete', danger: true, onOk: function () { P.toast('Prototype: nothing was deleted'); } }); };

  /* ---------- Paywall ---------- */
  S.paywall = {
    group: 'Family & settings', name: 'Plus',
    note: 'Paid means intelligence, never the basics: tracking, sharing and twins stay free forever, and the screen says so first. One subscription covers the whole Care Circle. Prices are the current draft.',
    try: ['Pick a plan and start the trial — Plus unlocks (no charge).'],
    render: function () {
      var st = P.st, plan = st.plan || 'year';
      var feats = [['sparkle', 'Smart forecast', 'Naps and bedtime from your baby’s own rhythm'], ['chart', 'All history', 'Trends beyond 7 days, month by month'], ['note', 'Doctor report PDF', 'One page for every checkup'], ['chat', 'Ask', 'Questions answered from your logs, with safe limits'], ['image', 'Unlimited memories', 'Photos, videos and monthly recaps']];
      if (st.plus) return '<div class="body col center">' + K.nav({ close: true }) + '<div class="grow"></div><div style="margin:0 auto var(--space-6)">' + K.appIcon(96) + '</div><h1 class="t">Plus is on</h1><p class="lead">Thank you. Everyone in your Care Circle gets it too.</p><div class="grow"></div>' + K.btn('Done', 'data-a="back"') + '<div class="center"><button class="linkbtn" data-a="unplus">Turn Plus off (prototype)</button></div></div>';
      return '<div class="body col">' + K.nav({ close: true, right: ['Restore', 'data-a="toast" data-v="Nothing to restore"'] }) +
        '<div style="display:flex;gap:var(--space-4);align-items:center;margin-bottom:var(--space-5)">' + K.appIcon(56) + '<div><h1 class="t" style="margin:0">' + esc(NAME) + ' Plus</h1><span class="sub" style="margin:0">For the whole Care Circle</span></div></div>' +
        '<div class="card" style="background:var(--diaper-soft);display:flex;gap:var(--space-3);align-items:center;padding:var(--space-4)"><span style="width:20px;color:var(--success)">' + ic('check') + '</span><span style="font:500 14px/20px var(--font-sans)">Tracking, timers, sharing and twins are free forever.</span></div>' +
        feats.map(function (f) { return '<div style="display:flex;gap:var(--space-4);align-items:center;margin-bottom:var(--space-4)">' + K.cat('brand', f[0], true) + '<span><b style="display:block;font:600 15px/20px var(--font-sans)">' + f[1] + '</b><span class="sub" style="margin:0;font-size:13px">' + f[2] + '</span></span></div>'; }).join('') +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3);margin:var(--space-3) 0 var(--space-5)">' + [['year', 'Yearly', '$49.99', '$4.17 a month', 'Save 48%'], ['month', 'Monthly', '$7.99', 'per month', '']].map(function (p) { return '<button data-a="set" data-v="plan=' + p[0] + '" style="position:relative;border:0;border-radius:var(--radius-lg);padding:var(--space-5) var(--space-4);text-align:left;cursor:pointer;color:var(--ink);background:' + (plan === p[0] ? 'var(--brand-soft)' : 'var(--surface-1)') + ';box-shadow:inset 0 0 0 ' + (plan === p[0] ? '2px var(--brand)' : '1px var(--surface-3)') + '">' + (p[4] ? '<span class="badge brand" style="position:absolute;top:-10px;right:10px;background:var(--brand);color:var(--on-brand)">' + p[4] + '</span>' : '') + '<span class="sub" style="margin:0">' + p[1] + '</span><b style="display:block;font:700 24px/30px var(--font-sans)">' + p[2] + '</b><span class="sub" style="margin:0;font-size:12px">' + p[3] + '</span></button>'; }).join('') + '</div>' +
        '<div class="grow"></div>' + K.btn('Try free for 7 days', 'data-a="buyplus"') + '<p class="fine">Then ' + (plan === 'year' ? '$49.99 a year' : '$7.99 a month') + '. Cancel anytime in the App Store. Draft pricing.</p></div>';
    }
  };
  A.buyplus = function () { P.st.plus = true; P.toast('Plus is on (prototype — no charge)'); P.render(); };
  A.unplus = function () { P.st.plus = false; P.render(); };

  /* ---------- Ask (AI) ---------- */
  function answer(q) {
    var b = P.baby(), pr = P.pr(b), ds = P.weekStats(7).filter(function (d) { return d.any; }), last = ds[ds.length - 2] || ds[ds.length - 1] || { sleep: 0, feeds: 0, wet: 0 };
    var a = function (f) { var x = ds.filter(function (d) { return !d.today; }); return x.length ? x.reduce(function (s, d) { return s + f(d); }, 0) / x.length : 0; };
    var nw = P.napWindow(), pc = P.growthPct(); q = q.toLowerCase();
    if (/tylenol|acetaminophen|ibuprofen|motrin|dose|medicine|medication|how much .*give/.test(q)) return { t: 'I can’t help with medicine or doses — that has to come from your pediatrician, who knows ' + esc(b.name) + '’s weight and health. Call their office (most have a 24/7 nurse line). Poison Control: 1-800-222-1222. In an emergency, call 911.', src: 'Safety rule: never dose' };
    if (/fever|temperature|sick|rash|breath|vomit|blood/.test(q)) return { t: 'I can’t tell what’s wrong or how serious it is. If you’re worried, call your pediatrician now. Call 911 for trouble breathing, blue lips, or if ' + pr.s + ' is hard to wake. A fever of 100.4°F or higher in a baby under 3 months always needs a doctor.', src: 'AAP guidance · never diagnose' };
    if (/sleep|night|nap/.test(q)) return { t: 'Over the last week ' + esc(b.name) + ' slept about <b>' + F.dur(a(function (d) { return d.sleep; })) + '</b> a day, with nights averaging ' + F.dur(a(function (d) { return d.night; })) + '. ' + (nw ? 'The next ' + (nw.kind === 'bed' ? 'bedtime' : 'nap window') + ' is around <b>' + F.time(nw.from) + '</b>. ' : '') + 'Babies ' + pr.p + ' age usually sleep 12–16 hours in 24, naps included — ' + pr.s + ' is right in that range.', src: 'From ' + esc(b.name) + '’s logs · AAP sleep ranges' };
    if (/eat|feed|enough|milk|hungry/.test(q)) return { t: 'In the last full day: <b>' + last.feeds + ' feeds</b> and <b>' + last.wet + ' wet diapers</b>. Six or more wet diapers a day is one good sign a baby is getting enough. ' + (pc ? 'Weight is on the ' + pc + 'th percentile and following ' + pr.p + ' curve. ' : '') + 'Your pediatrician checks this at every visit — bring the doctor report.', src: 'From ' + esc(b.name) + '’s logs · AAP' };
    if (/nap|when|next/.test(q)) return { t: nw ? 'Next ' + (nw.kind === 'bed' ? 'bedtime' : 'nap window') + ': <b>' + F.time(nw.from) + ' – ' + F.time(nw.to) + '</b>.' : esc(b.name) + ' is asleep now.', src: 'From ' + esc(b.name) + '’s logs' };
    return { t: 'In the app I answer from ' + esc(b.name) + '’s own logs and trusted sources like the AAP and CDC. In this prototype, try one of the suggestions below.', src: 'Prototype' };
  }
  S.ask = {
    group: 'Family & settings', name: 'Ask (AI)',
    note: 'An assistant grounded in the baby’s own logs, with hard guardrails: it never doses, never diagnoses, and routes health worries to the pediatrician, Poison Control or 911. Plus feature (planned for Phase 9).',
    try: ['If it is locked: tap "Unlock with Plus" and start the trial (nothing is charged in the prototype).', 'Ask "How did she sleep this week?"', 'Ask "Can I give her Tylenol?" to see the guardrail.'],
    render: function () {
      var st = P.st, b = P.baby(), pr = P.pr(b);
      if (!st.plus) return '<div class="body col center">' + K.nav({ title: 'Ask' }) + '<div class="grow"></div><div style="margin:0 auto var(--space-5)">' + K.cat('brand', 'chat').replace('class="cat', 'style="width:80px;height:80px;border-radius:26px" class="cat') + '</div><h1 class="t">Ask about ' + esc(b.name) + '</h1><p class="lead">Answers from ' + pr.p + ' own logs and trusted sources. Never doses, never diagnoses.</p><div class="grow"></div>' + K.btn('Unlock with Plus', 'data-go="paywall"') + '</div>';
      var sug = ['How did ' + pr.s + ' sleep this week?', 'Is ' + pr.s + ' eating enough?', 'When is the next nap?', 'Can I give ' + pr.o + ' Tylenol?'];
      return '<div class="body" id="chat">' + K.nav({ title: 'Ask' }) + '<div class="msg ai">Hi ' + esc(st.user.name) + '. Ask me anything about ' + esc(b.name) + '’s feeds, sleep and diapers. For health worries I’ll point you to your pediatrician.</div>' +
        st.ai.map(function (m) { return m.me ? '<div class="msg me">' + esc(m.t) + '</div>' : '<div class="msg ai">' + m.t + '<small>' + m.src + '</small></div>'; }).join('') + '</div>' +
        '<div style="padding:0 var(--space-5)"><div class="chips">' + sug.map(function (q) { return '<button data-a="askq" data-v="' + esc(q) + '">' + esc(q) + '</button>'; }).join('') + '</div></div>' +
        '<form class="composer" data-form="ask"><input class="inp" id="askin" placeholder="Ask about ' + esc(b.name) + '…" autocomplete="off"><button class="icb" style="background:var(--brand);color:var(--on-brand);width:48px;height:48px" aria-label="Send">' + ic('send') + '</button></form>';
    },
    after: function (app) {
      var c = app.querySelector('#chat'); if (c) c.scrollTop = c.scrollHeight;
      var f = app.querySelector('[data-form="ask"]'); if (f) f.addEventListener('submit', function (e) { e.preventDefault(); var v = app.querySelector('#askin').value.trim(); if (v) A.askq(v); });
    }
  };
  A.askq = function (q) { var a = answer(q); P.st.ai.push({ me: true, t: q }); P.st.ai.push({ t: a.t, src: a.src }); if (P.st.ai.length > 20) P.st.ai = P.st.ai.slice(-20); P.render(); };

  /* ---------- Lock Screen: Live Activity + widgets ---------- */
  S.lock = {
    group: 'Phone', name: 'Lock Screen & Live Activity', chrome: true, sbLight: true, bg: 'linear-gradient(180deg,#1E2350 0%,#4B3F8F 55%,#C98466 100%)',
    note: 'Timers keep running when the phone is locked: a Live Activity shows the sleep or feed timer with a one-tap stop, and Lock Screen widgets show the last feed and next nap. Android gets an ongoing notification.',
    try: ['Start a sleep timer on Today, then open this screen.', 'Tap "Wake up" right here on the Lock Screen.'],
    render: function () {
      var st = P.st, t = st.timers, b = P.baby(), lf = P.last('feed'), nw = P.napWindow(), d = new Date();
      var la = t.sleep ? '<div class="la" style="margin:0 12px 10px"><div style="display:flex;gap:12px;align-items:center"><span style="width:40px;height:40px;border-radius:12px;background:var(--sleep);display:grid;place-items:center" data-theme="night"><span style="width:20px;height:20px;color:#fff">' + ic('moon') + '</span></span><span style="flex:1"><b style="display:block;font:600 15px/20px var(--font-sans)">' + esc(b.name) + ' is sleeping</b><span style="font-size:13px;opacity:.75">Since ' + F.time(t.sleep.start) + '</span></span><b style="font:700 26px/30px var(--font-sans);font-variant-numeric:tabular-nums" data-live="sleep"></b></div><button data-a="lockwake" style="margin-top:12px;width:100%;height:44px;border:0;border-radius:22px;background:rgba(255,255,255,.18);color:#fff;font:600 15px var(--font-sans);cursor:pointer">Wake up</button></div>'
        : t.feed ? '<div class="la" style="margin:0 12px 10px"><div style="display:flex;gap:12px;align-items:center"><span style="width:40px;height:40px;border-radius:12px;background:#E0874F;display:grid;place-items:center"><span style="width:20px;height:20px;color:#fff">' + ic('heart') + '</span></span><span style="flex:1"><b style="display:block;font:600 15px/20px var(--font-sans)">Feeding · ' + (t.feed.side === 'L' ? 'Left' : t.feed.side === 'R' ? 'Right' : 'Paused') + '</b><span style="font-size:13px;opacity:.75">L <span data-live="feedL"></span> · R <span data-live="feedR"></span></span></span><b style="font:700 26px/30px var(--font-sans);font-variant-numeric:tabular-nums" data-live="feed"></b></div><button data-a="lockfeed" style="margin-top:12px;width:100%;height:44px;border:0;border-radius:22px;background:rgba(255,255,255,.18);color:#fff;font:600 15px var(--font-sans);cursor:pointer">Finish & save</button></div>' : '';
      return '<div class="body" style="padding:0;color:#fff;text-align:center"><div style="font:600 17px/22px -apple-system,sans-serif;margin-top:8px;opacity:.9">' + F.long(d.getTime()) + '</div><div style="font:700 92px/96px -apple-system,sans-serif;letter-spacing:-2px" data-live="sbclock">' + F.hm(d.getTime()) + '</div>' +
        '<div style="display:flex;gap:10px;justify-content:center;margin:8px 0 18px"><div style="background:rgba(255,255,255,.18);border-radius:18px;padding:8px 14px;text-align:left;backdrop-filter:blur(12px)"><span style="font-size:11px;opacity:.8;display:flex;gap:4px;align-items:center"><span style="width:12px">' + ic('heart') + '</span>Last feed</span><b style="font:600 16px/20px var(--font-sans)">' + (lf ? F.dur(P.now() - lf.t) + ' ago' : '—') + '</b></div><div style="background:rgba(255,255,255,.18);border-radius:18px;padding:8px 14px;text-align:left;backdrop-filter:blur(12px)"><span style="font-size:11px;opacity:.8;display:flex;gap:4px;align-items:center"><span style="width:12px">' + ic('moon') + '</span>' + (t.sleep ? 'Asleep' : 'Next nap') + '</span><b style="font:600 16px/20px var(--font-sans)">' + (t.sleep ? F.dur(P.now() - t.sleep.start) : nw ? F.time(nw.from) : '—') + '</b></div></div>' +
        '<div style="position:absolute;left:0;right:0;bottom:110px;text-align:left">' + la +
        '<div class="la" style="margin:0 12px;display:flex;gap:12px;align-items:center;padding:14px"><span style="width:38px;height:38px;flex:none">' + K.appIcon(38) + '</span><span style="flex:1;min-width:0"><b style="display:block;font:600 14px/18px -apple-system,sans-serif">' + esc(NAME) + '</b><span style="font-size:13px;opacity:.85">Grandma Rose fed ' + esc(b.name) + ' · 4 oz bottle</span></span><span style="font-size:12px;opacity:.6;align-self:flex-start">12m ago</span></div></div>' +
        (!t.sleep && !t.feed ? '<div style="position:absolute;left:24px;right:24px;top:300px;font:400 13px/18px var(--font-sans);opacity:.7">Start a sleep or feed timer on Today to see the Live Activity here.</div>' : '') +
        '<button data-a="openapp" style="position:absolute;left:50%;transform:translateX(-50%);bottom:30px;border:0;background:rgba(255,255,255,.2);color:#fff;border-radius:22px;padding:10px 22px;font:600 14px -apple-system,sans-serif;cursor:pointer">Open ' + esc(NAME) + '</button></div>';
    }
  };
  A.lockwake = function () { var t = P.st.timers.sleep; P.st.timers.sleep = null; var l = P.addLog('sleep', t.start, { where: 'Crib' }, Math.max(P.now(), t.start + MIN), { msg: 'Sleep saved from the Lock Screen' }); l.b = t.b; P.render(); };
  A.lockfeed = function () { A.feedsave(); };

  /* ---------- Pregnancy ---------- */
  S.expecting = {
    group: 'Expecting', name: 'Pregnancy home',
    note: 'Expecting parents get a countdown, a checklist, a kick counter and a contraction timer — and can invite their doula now. When the baby arrives, "Baby’s here" turns this into the newborn setup, keeping everything.',
    try: ['Tap the kick counter.', 'Start and stop a contraction.', 'Tap "Baby’s here".'],
    render: function () {
      var st = P.st, ex = st.expect, p = (ex.due || P.iso(P.now() + 56 * DAY)).split('-'), due = new Date(+p[0], +p[1] - 1, +p[2]).getTime();
      var left = Math.max(0, Math.round((due - P.now()) / DAY)), week = Math.max(4, Math.min(42, 40 - Math.floor(left / 7)));
      ex.check = ex.check || {};
      var CL = ['Pick a pediatrician', 'Install the car seat', 'Pack the hospital bag', 'Invite your doula to the Care Circle', 'Write a birth plan'];
      var cs = ex.contractions || [], last = cs.slice(-3).reverse();
      return '<div class="body"><div class="today-top"><div><h1 class="d">Week ' + week + '</h1><p class="sub">' + left + ' days to go · due ' + F.date(due) + '</p></div><button class="avbtn" data-go="settings" aria-label="Settings" style="display:grid;place-items:center;background:var(--milestone-soft);color:var(--milestone)"><span style="width:22px">' + ic('gear') + '</span></button></div>' +
        '<div class="card" style="background:var(--milestone-soft)"><div class="prog" style="background:var(--surface-1)"><i style="width:' + Math.round(week / 40 * 100) + '%"></i></div><p class="sub" style="margin:var(--space-3) 0 0">Third trimester. Your doula and partner can follow along in the Care Circle.</p></div>' +
        '<div class="kpis"><button class="card" data-a="kick" style="margin:0;text-align:center"><b class="big" style="display:block">' + (ex.kicks || 0) + '</b><span class="sub">Kicks today · tap to count</span></button><button class="card" data-a="contraction" style="margin:0;text-align:center;background:' + (ex.cur ? 'var(--feeding-soft)' : 'var(--surface-1)') + '"><b class="big" style="display:block" data-live="contraction">' + (ex.cur ? '' : '0:00') + '</b><span class="sub">' + (ex.cur ? 'Tap when it ends' : 'Contraction timer') + '</span></button></div>' +
        (last.length ? '<div class="card" style="margin-top:var(--space-3)">' + last.map(function (c) { return '<div style="display:flex;justify-content:space-between;font:400 14px/24px var(--font-sans)"><span>' + F.time(c.s) + '</span><span class="num">' + F.clock(c.e - c.s) + ' long</span></div>'; }).join('') + '<p class="fine" style="text-align:left">Follow what your doctor or midwife told you about when to go in.</p></div>' : '') +
        '<div class="over">Getting ready</div><div class="ab-list">' + CL.map(function (c, i) { return '<button class="mst' + (ex.check[i] ? ' on' : '') + '" data-a="toggle" data-v="expect.check.' + i + '"><span class="ck">' + (ex.check[i] ? ic('check') : '') + '</span>' + c + '</button>'; }).join('') + '</div>' +
        K.btn(ic('users') + ' Invite your doula', 'data-a="startinvite"', 'ab-btn-secondary') + '<div style="height:var(--space-3)"></div>' + K.btn('Baby’s here!', 'data-a="babyhere"') + '</div>';
    }
  };
  A.kick = function () { P.st.expect.kicks = (P.st.expect.kicks || 0) + 1; P.render(); };
  A.contraction = function () { var ex = P.st.expect; if (ex.cur) { ex.contractions = (ex.contractions || []).concat([{ s: ex.cur, e: P.now() }]); ex.cur = null; } else ex.cur = P.now(); P.render(); };
  A.babyhere = function () { P.st.ob = { who: 'born', birth: P.iso(P.now()) }; P.go('b-name', { root: true }); };
})();
