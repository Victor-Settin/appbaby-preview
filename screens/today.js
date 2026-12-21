/* Today, history, and every log sheet (live timers included). */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, U = P.U, A = P.A, S = P.SCR, SH = P.SH, T = P.T;
  var MIN = P.MIN, HR = P.HR, DAY = P.DAY;

  /* ---------- Next nap window (free, age-based; Plus narrows it with the baby's own data) ---------- */
  P.wakeWindow = function (b) {
    var m = F.months(b.birth) - (b.early ? b.early / 4.35 : 0);
    return m < 1 ? [35, 60] : m < 3 ? [60, 90] : m < 4 ? [75, 120] : m < 6 ? [105, 150] : m < 9 ? [120, 180] : m < 12 ? [150, 240] : m < 18 ? [180, 300] : m < 30 ? [300, 360] : [330, 420];
  };
  P.napWindow = function () {
    var st = P.st, b = P.baby(), n = P.now();
    if (st.timers.sleep) return null;
    var ls = P.last('sleep'), ww = P.wakeWindow(b);
    var wake = ls ? ls.end : null;
    if (!wake || n - wake > 6 * HR) return { from: n + 15 * MIN, to: n + 45 * MIN, wake: null, kind: 'nap', ww: ww };
    var from = wake + ww[0] * MIN, to = Math.min(wake + ww[1] * MIN, from + 30 * MIN);
    if (st.plus) { from += 10 * MIN; to = from + 20 * MIN; }
    var hf = new Date(from).getHours() + new Date(from).getMinutes() / 60;
    if (hf >= 18.25) { var d = P.mid(n); return { from: P.at(d, 19, 15), to: P.at(d, 19, 45), wake: wake, kind: 'bed', ww: ww }; }
    return { from: from, to: to, wake: wake, kind: 'nap', ww: ww };
  };

  function greet() { var h = new Date().getHours(); return h < 5 ? 'Hi' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; }
  function quickTypes(b) { var tr = P.tracking(b); if (tr === 'kid') return ['temp', 'med', 'growth', 'note']; if (tr === 'toddler') return b.potty ? ['solids', 'sleep', 'note', 'temp'] : ['solids', 'sleep', 'diaper', 'bottle']; return b.feeding === 'breast' ? ['breast', 'sleep', 'diaper', 'pump'] : b.feeding === 'bottle' ? ['bottle', 'sleep', 'diaper', 'activity'] : ['breast', 'bottle', 'sleep', 'diaper']; }
  var QL = { breast: 'Breast', bottle: 'Bottle', sleep: 'Sleep', diaper: 'Diaper', pump: 'Pump', activity: 'Tummy', solids: 'Meal', temp: 'Temp', med: 'Medicine', growth: 'Growth', note: 'Note' };

  function nowCard() {
    var st = P.st, t = st.timers, b = P.baby(), pr = P.pr(b);
    if (t.feed && t.feed.b === b.id) { var f = t.feed; return '<button class="now feed" data-a="sheet" data-v="breast">' + K.cat('feeding', 'heart') + '<span class="t"><b>Feeding · ' + (f.side ? (f.side === 'L' ? 'Left' : 'Right') : 'paused') + '</b><span>Started ' + F.time(f.start) + ' · tap to switch or finish</span></span><span class="clock" data-live="feed"></span></button>'; }
    if (t.sleep && t.sleep.b === b.id) return '<button class="now sleep" data-a="sheet" data-v="sleep">' + K.cat('sleep', 'moon').replace('k-sleep', 'k-sleep" style="background:var(--surface-1)') + '<span class="t"><b>' + esc(b.name) + ' is sleeping</b><span>Since ' + F.time(t.sleep.start) + ' · tap when ' + pr.s + ' wakes</span></span><span class="clock" data-live="sleep"></span></button>';
    if (t.tummy) return '<button class="now act" data-a="sheet" data-v="activity">' + K.cat('activity', 'sun') + '<span class="t"><b>Tummy time</b><span>Tap to stop and save</span></span><span class="clock" data-live="tummy"></span></button>';
    if (P.tracking(b) === 'kid') return '';
    var nw = P.napWindow(), n = P.now();
    if (!nw) return '';
    var span = nw.to - (nw.wake || n - 60 * MIN), done = Math.max(0, Math.min(1, (n - (nw.wake || n - 30 * MIN)) / span));
    var ring = '<svg class="ring" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="none" stroke="var(--surface-1)" stroke-width="5"/><circle cx="26" cy="26" r="22" fill="none" stroke="var(--sleep)" stroke-width="5" stroke-linecap="round" stroke-dasharray="138" stroke-dashoffset="' + Math.round(138 * (1 - done)) + '" transform="rotate(-90 26 26)"/><g transform="translate(16 16)" style="color:var(--sleep)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg></g></svg>';
    var head = nw.kind === 'bed' ? 'Bedtime around ' + F.time(nw.from) : n >= nw.from && n <= nw.to ? 'Nap window is now' : n > nw.to ? 'Past the nap window' : 'Nap window ' + F.hm(nw.from) + ' – ' + F.time(nw.to);
    var subl = (nw.wake ? 'Awake <span data-live="for:' + nw.wake + '">' + F.dur(n - nw.wake) + '</span> · ' : '') + (st.plus ? 'From ' + esc(b.name) + '’s last 14 days' : 'Based on ' + pr.p + ' age');
    return '<button class="now sleep" data-a="sheet" data-v="napinfo">' + ring + '<span class="t"><b>' + head + '</b><span>' + subl + '</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></button>';
  }
  function quickRow(b) {
    var t = P.st.timers;
    return '<div class="quick">' + quickTypes(b).map(function (k) {
      var live = (k === 'sleep' && t.sleep && t.sleep.b === b.id) ? '<small data-live="sleep"></small>' : (k === 'breast' && t.feed && t.feed.b === b.id) ? '<small data-live="feed"></small>' : '';
      var lbl = live ? (k === 'sleep' ? 'Wake up' : 'Feeding') : QL[k];
      return '<button class="qb' + (live ? ' live' + (k === 'breast' ? ' f' : '') : '') + '" data-a="quick" data-v="' + k + '">' + K.cat(T[k].cat, T[k].icon) + lbl + live + '</button>';
    }).join('') + '</div>';
  }
  function since(b) {
    var tr = P.tracking(b);
    if (tr === 'kid') {
      var gs = P.st.growth, g = gs[gs.length - 1], pc = P.growthPct(), nv = P.nextVisit(), vs = P.vaxStatus();
      var bx = function (cat, label, val, meta) { return '<div><span class="l"><i class="ab-pip" style="background:var(--' + cat + ')"></i>' + label + '</span><div class="v" style="font-size:19px">' + val + '</div><div class="m">' + meta + '</div></div>'; };
      return '<div class="since hide-late">' + bx('growth', 'Weight', g ? U.w(g.g).replace(/ 0 oz$/, '') : '—', pc ? P.G.ord(pc) + ' percentile' : g ? F.short(g.t) : 'Add one') + bx('sleep', 'Checkup', nv ? F.short(nv.t) : '—', nv ? nv.label.replace(' checkup', '') : 'None') + bx('health', 'Vaccines', vs.s === 'ok' ? 'Up to date' : 'Due', vs.s === 'ok' ? 'CDC schedule' : vs.g.label) + '</div>';
    }
    if (tr === 'toddler') {
      var n2 = P.now(), lm = P.last('solids'), ls2 = P.last('sleep'), ld2 = P.last('diaper'), z = P.st.timers.sleep && P.st.timers.sleep.b === b.id ? P.st.timers.sleep : null;
      var bx2 = function (cat, label, val, meta) { return '<div><span class="l"><i class="ab-pip" style="background:var(--' + cat + ')"></i>' + label + '</span><div class="v">' + val + '</div><div class="m">' + meta + '</div></div>'; };
      return '<div class="since hide-late">' + bx2('feeding', 'Last meal', lm ? '<span data-live="for:' + lm.t + '">' + F.dur(n2 - lm.t) + '</span>' : '—', lm ? 'ago · ' + esc(lm.d.meal || 'Meal') : 'Nothing yet') +
        bx2('sleep', z ? 'Asleep for' : 'Awake for', z ? '<span data-live="for:' + z.start + '">' + F.dur(n2 - z.start) + '</span>' : ls2 ? '<span data-live="for:' + ls2.end + '">' + F.dur(n2 - ls2.end) + '</span>' : '—', z ? 'since ' + F.time(z.start) : ls2 ? 'woke ' + F.time(ls2.end) : 'Nothing yet') +
        (b.potty ? bx2('note', 'Potty', 'Trained', 'No diapers') : bx2('diaper', 'Last diaper', ld2 ? '<span data-live="for:' + ld2.t + '">' + F.dur(n2 - ld2.t) + '</span>' : '—', ld2 ? 'ago · ' + { wet: 'Wet', dirty: 'Dirty', both: 'Wet + dirty', dry: 'Dry' }[ld2.d.kind] : 'Nothing yet')) + '</div>';
    }
    var n = P.now(), lf = P.last('feed'), ld = P.last('diaper'), ls = P.last('sleep'), t = P.st.timers, side = P.lastSide();
    var sleeping = t.sleep && t.sleep.b === b.id;
    function box(cat, icn, label, val, meta) { return '<div><span class="l"><i class="ab-pip" style="background:var(--' + cat + ')"></i>' + label + '</span><div class="v">' + val + '</div><div class="m">' + meta + '</div></div>'; }
    return '<div class="since hide-late">' +
      box('feeding', 'heart', 'Last feed', lf ? '<span data-live="for:' + lf.t + '">' + F.dur(n - lf.t) + '</span>' : '—', lf ? 'ago · ' + (lf.type === 'breast' && side ? (side === 'L' ? 'Right' : 'Left') + ' next' : U.vol(lf.d.ml || 0) + ' bottle') : 'Nothing yet') +
      box('sleep', 'moon', sleeping ? 'Asleep for' : 'Awake for', sleeping ? '<span data-live="for:' + t.sleep.start + '">' + F.dur(n - t.sleep.start) + '</span>' : ls ? '<span data-live="for:' + ls.end + '">' + F.dur(n - ls.end) + '</span>' : '—', sleeping ? 'since ' + F.time(t.sleep.start) : ls ? 'woke ' + F.time(ls.end) : 'Nothing yet') +
      box('diaper', 'diaper', 'Last diaper', ld ? '<span data-live="for:' + ld.t + '">' + F.dur(n - ld.t) + '</span>' : '—', ld ? 'ago · ' + { wet: 'Wet', dirty: 'Dirty', both: 'Wet + dirty', dry: 'Dry' }[ld.d.kind] : 'Nothing yet') + '</div>';
  }
  P.tlItem = function (l) {
    var cat = T[l.type].cat;
    return '<button class="tli" data-a="editlog" data-v="' + l.id + '"><span class="tm">' + F.time(l.t) + '</span><span class="nd n-' + cat + '">' + ic(T[l.type].icon) + '</span><span><b>' + P.title(l) + '</b><span>' + P.detail(l) + '</span>' + P.extras(l) + '</span></button>';
  };
  /* A note line and a photo count under any timeline row that has them */
  P.extras = function (l) {
    var n = l.d && l.d.note, ps = (l.d && l.d.photos) || [];
    if (!n && !ps.length) return '';
    return '<span class="tlx">' + (ps.length ? '<i>' + ic('camera') + (ps.length > 1 ? ps.length : '') + '</i>' : '') + (n ? '<q>' + esc(n.length > 60 ? n.slice(0, 58) + '…' : n) + '</q>' : '') + '</span>';
  };

  S.today = {
    group: 'Everyday', name: 'Today', tabs: true, island: false,
    note: 'The home of the app. What is happening now (a running timer or the next nap window), four quick-log buttons ordered by how the baby is fed, "since last" numbers, and one timeline the whole Care Circle shares in real time.',
    try: ['Tap Sleep: the timer starts in one tap. Tap again to wake.', 'Forgot to start? Open Log → Sleep, pick “30” under Fell asleep, then Start.', 'After any save, tap Details on the message to add a note or a photo.', 'Breast: tap Start Right, then Switch to the left; add a top-up bottle before saving.', 'Log → Bottle → Breast milk + formula; Log → Tube for tube feeding.', 'Tap Diaper, then Wet — two taps, saved.', 'Tap Breast and tap a side to start the L/R timer.', 'Tap any timeline row to edit or delete it.', 'Switch to 3 AM in the left panel: bigger buttons, no glare.'],
    render: function () {
      var st = P.st;
      if (st.fam && P.kids().length > 1) return P.SCR.family.render();
      var b = P.baby(), d0 = P.mid(P.now());
      var logs = P.logs(d0, Infinity).slice().reverse();
      var others = logs.filter(function (l) { return l.by && l.by !== st.user.name; });
      var tabsB = K.kidbar();
      var coach = st.coach && !logs.length ? '<button class="coach" style="position:relative;display:block;margin:var(--space-4) 0 0;width:100%" data-a="set" data-v="coach=false"><b>Log your first ' + (quickTypes(b)[0] === 'breast' ? 'feed' : 'thing') + '</b>One tap on ' + QL[quickTypes(b)[0]] + ' to start. Or tap + for everything else.</button>' : '';
      var handoff = others.length ? '<button class="card hide-late" data-a="sheet" data-v="handoff" style="margin-top:var(--space-4)"><span class="card-h">' + K.av(others[0].by, others[0].by === 'Dan' ? 'sleep-soft' : 'milestone-soft') + '<span class="t"><b>Catch up</b><span>' + esc(others[0].by) + ' logged ' + others.filter(function (l) { return l.by === others[0].by; }).length + ' things today</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span></button>' : '';
      return '<div class="body tabbed">' +
        (st.offline ? '<div class="offline">' + ic('cloudoff') + 'Offline · saved on this phone, syncs later</div>' : '') +
        '<div class="today-top"><div><h1 class="d">' + greet() + (new Date().getHours() < 5 ? ', ' + esc(st.user.name) : '') + '</h1><p class="sub">' + esc(b.name) + ' · ' + F.age(b.birth) + '</p></div>' + (P.kids().length > 1 ? '<button class="avbtn" data-go="more" aria-label="Family and settings" style="background:var(--feeding-soft)">' + esc(st.user.name.charAt(0)) + '</button>' : '<button class="avbtn" data-go="more" aria-label="Family and settings" style="' + (b.photo ? 'background-image:url(' + b.photo + ')' : 'background-color:var(--' + P.kidColor(b) + '-soft)') + '">' + (b.photo ? '' : esc(b.name.charAt(0))) + '</button>') + '</div>' +
        tabsB + nowCard() + quickRow(b) + coach + '<div style="height:var(--space-4)"></div>' + since(b) + handoff +
        '<div class="over">Today<button data-go="history">See all days</button></div>' +
        (logs.length ? '<div class="tl">' + logs.map(P.tlItem).join('') + '</div>' : '<div class="tl"><div class="empty"><b>Nothing logged yet today</b>Everything you log shows up here, for everyone in ' + esc(b.name) + '’s Care Circle.</div></div>') +
        '</div>' + P.tabbar('today');
    }
  };

  S.history = {
    group: 'Everyday', name: 'All days',
    note: 'Every day, newest first, with the day’s totals on top. Free keeps everything; Plus adds long-range insights.',
    render: function () {
      var d0 = P.mid(P.now()), out = '';
      for (var k = 0; k < 8; k++) {
        var from = d0 - k * DAY, to = from + DAY, ls = P.logs(from, to).slice().reverse();
        if (!ls.length) continue;
        var feeds = ls.filter(function (l) { return (l.type === 'breast' || l.type === 'bottle' || l.type === 'tube') && !l.d.topup; }).length, di = ls.filter(function (l) { return l.type === 'diaper'; }).length;
        out += '<div class="over" style="display:block">' + F.day(from) + ' <span style="font-weight:400">· ' + feeds + ' feeds · ' + F.dur(P.sleepMs(from, Math.min(to, P.now()))) + ' sleep · ' + di + ' diapers</span></div><div class="tl">' + ls.map(P.tlItem).join('') + '</div>';
      }
      return '<div class="body">' + K.nav({ title: 'All days' }) + (out || '<div class="empty"><b>No logs yet</b>Your history builds up here.</div>') + '</div>';
    }
  };

  /* ---------- Quick actions ---------- */
  A.quick = function (k) {
    var st = P.st, t = st.timers, b = P.baby();
    if (k === 'sleep') {
      if (t.sleep) { P.sheet('sleep'); return; }
      t.sleep = { b: b.id, start: P.now() }; st.coach = false;
      P.toast('Sleep started. Tap again when ' + P.pr(b).s + ' wakes.', { undo: '1', act: 'cancelsleep' });
      P.render(); return;
    }
    if (k === 'activity') { P.sheet('activity'); return; }
    if (k === 'growth') { P.sheet('growth'); return; }
    P.sheet(k);
  };
  A.cancelsleep = function () { P.st.timers.sleep = null; P.ui.toast = null; P.render(); };

  /* ---------- Log sheet (all categories) ---------- */
  var GRID = [['breast', 'Breast'], ['bottle', 'Bottle'], ['pump', 'Pump'], ['solids', 'Solids'], ['tube', 'Tube'], ['sleep', 'Sleep'], ['diaper', 'Diaper'], ['activity', 'Activity'], ['note', 'Note'], ['growth', 'Growth'], ['temp', 'Temp'], ['med', 'Medicine'], ['milestone', 'Milestone']];
  SH.log = function () {
    var b = P.baby();
    return K.sheetH(P.kids().length > 1 ? 'Log something' : 'Log for ' + esc(b.name), 'Everything saves on this phone first, then syncs.') + '<div class="lgrid">' + GRID.map(function (g) { return '<button class="lt" data-a="pick" data-v="' + g[0] + '">' + K.cat(T[g[0]].cat, T[g[0]].icon) + g[1] + '</button>'; }).join('') + '</div>' +
      '<button class="card" data-a="voice" style="margin:var(--space-7) 0 0;background:var(--surface-2)"><span class="card-h">' + K.cat('brand', 'sparkle', true) + '<span class="t"><b style="font-size:15px">Type it like a text</b><span>“fed 4 oz at 3:10” — coming in a later version</span></span></span></button>';
  };
  A.pick = function (v) { if (v === 'milestone') { P.go('milestones'); return; } if (v === 'growth') { P.sheet('growth'); return; } P.sheet(v === 'sleep' && !P.st.timers.sleep ? 'sleep' : v); };
  A.voice = function () { P.toast('Natural-language logging is planned for a later phase'); P.render(); };

  /* ---------- Breastfeeding: dual L/R timer, top-up bottle ---------- */
  var MILK = [['breast', 'Breast milk'], ['formula', 'Formula'], ['mixed', 'Breast milk + formula'], ['donor', 'Donor milk'], ['fortified', 'Fortified breast milk'], ['whole', 'Cow’s milk'], ['goat', 'Goat’s milk'], ['soy', 'Soy milk'], ['oat', 'Oat milk'], ['almond', 'Almond milk'], ['other', 'Other']];
  var MILK_NAME = {}; MILK.forEach(function (m) { MILK_NAME[m[0]] = m[1]; });
  P.MILK_NAME = MILK_NAME;
  var NOT_INFANT = { whole: 1, goat: 1, soy: 1, oat: 1, almond: 1 };
  function milkList(b) { var m = F.months(b.birth); return m >= 12 ? MILK.slice(5, 10).concat(MILK.slice(0, 5), [MILK[10]]) : MILK; }
  function volStep() { return U.us() ? U.ozToMl(.5) : 10; }
  function stepperV(path, ml, act, lbl) { return '<div class="stepper"><button data-a="' + act + '" data-v="' + path + '|-1" aria-label="Less ' + lbl + '">−</button><div class="v">' + U.vol(ml).split(' ')[0] + '<small>' + (U.us() ? 'fl oz' : 'ml') + (lbl ? ' · ' + lbl : '') + '</small></div><button data-a="' + act + '" data-v="' + path + '|1" aria-label="More ' + lbl + '">+</button></div>'; }
  A.vstep = function (v) { var p = v.split('|'), s = P.ui.sheet, k = p[0], st = volStep(); s[k] = Math.max(0, Math.min(U.ozToMl(16), (s[k] || 0) + +p[1] * st)); P.render(); };
  function topupBlock(s) {
    if (!s.topup) return '<button class="addrow" data-a="set" data-v="__s.topup=true">' + ic('plus') + 'Add a top-up bottle</button>';
    if (s.tuMl == null) s.tuMl = U.ozToMl(1);
    return '<div class="subcard"><div class="subcard-h"><b>Top-up bottle</b><button class="linkbtn" data-a="set" data-v="__s.topup=false">Remove</button></div>' +
      K.pills('__s.tuMilk', [['breast', 'Breast milk'], ['formula', 'Formula'], ['donor', 'Donor milk']], s.tuMilk || 'breast') + stepperV('tuMl', s.tuMl, 'vstep', '') + '</div>';
  }
  function saveTopup(s, t) { if (!s.topup || !s.tuMl) return null; return P.addLog('bottle', t, { ml: s.tuMl, milk: s.tuMilk || 'breast', topup: true }, null, { quiet: true }); }
  SH.breast = function (s) {
    var f = P.st.timers.feed, side = P.lastSide(), e = P.feedElapsed(), next = side === 'L' ? 'R' : side === 'R' ? 'L' : null;
    if (s.manual) {
      return K.sheetH('Breastfeeding', 'Add a feed that already happened') + K.timeAdj('Started', 'at', s.at || P.now()) +
        '<div class="inrow">' + ['L', 'R'].map(function (k) { var v = s['m' + k] == null ? 8 : s['m' + k]; return '<div><div class="center sub">' + (k === 'L' ? 'Left' : 'Right') + '</div><div class="stepper" style="margin-top:var(--space-2)"><button data-a="mstep" data-v="m' + k + '|-1" aria-label="Less">−</button><div class="v">' + v + '<small>min</small></div><button data-a="mstep" data-v="m' + k + '|1" aria-label="More">+</button></div></div>'; }).join('') + '</div>' +
        topupBlock(s) + K.btn('Save feed', 'data-a="feedmanual"') + '<div class="center"><button class="linkbtn" data-a="set" data-v="__s.manual=false">Use the timer instead</button></div>';
    }
    var sub = f ? (f.side ? 'Feeding on the ' + (f.side === 'L' ? 'left' : 'right') : 'Paused · tap a side to go on') : next ? 'Last feed ended on the ' + (side === 'L' ? 'left' : 'right') + '. Start on the ' + (next === 'L' ? 'left' : 'right') + '?' : 'Tap a side to start';
    return K.sheetH('Breastfeeding', sub) +
      '<div class="bigclock" data-live="feed">' + F.clock(e.all) + '</div>' +
      (f ? (f.side ? K.nudge('Started', 'feed', f.start) : '') : K.ago('Started', 'ago', s.ago)) +
      '<div class="sides">' + ['L', 'R'].map(function (k) {
        var on = f && f.side === k, sugg = !f && next === k, nm = k === 'L' ? 'Left' : 'Right';
        var act = on ? 'Pause' : f ? (f.side ? 'Switch' : 'Resume') : 'Start';
        return '<button class="side' + (on ? ' on' : '') + (sugg ? ' sugg' : '') + '" data-a="side" data-v="' + k + '" aria-pressed="' + !!on + '" aria-label="' + act + ' ' + nm + '">' + (sugg ? '<i class="nexttag">Next</i>' : '') + '<small class="act">' + act + '</small><b>' + nm + '</b><span data-live="feed' + k + '">' + F.clock(e[k]) + '</span></button>';
      }).join('') + '</div>' +
      (f ? topupBlock(s) + K.btn('Finish & save', 'data-a="feedsave"') + '<div class="center"><button class="linkbtn danger" data-a="feeddiscard">Discard</button></div>' : '<div class="center"><button class="linkbtn" data-a="set" data-v="__s.manual=true">Add a past feed</button></div>') +
      '<p class="fine">The timer keeps running if you close this or lock your phone.</p>';
  };
  A.side = function (k) {
    var st = P.st, f = st.timers.feed, n = P.now();
    if (!f) { var ago = ((P.ui.sheet && +P.ui.sheet.ago) || 0) * MIN; st.timers.feed = { b: st.cur, start: n - ago, side: k, since: n - ago, L: 0, R: 0 }; st.coach = false; }
    else if (f.side === k) { f[k] += n - f.since; f.side = null; f.since = null; }
    else { if (f.side) f[f.side] += n - f.since; f.side = k; f.since = n; }
    P.render();
  };
  A.feedsave = function () {
    var st = P.st, f = st.timers.feed, e = P.feedElapsed(), s = P.ui.sheet || {};
    var last = f.side || (e.R >= e.L ? 'R' : 'L');
    st.timers.feed = null; P.ui.sheet = null;
    var tu = saveTopup(s, P.now());
    P.addLog('breast', f.start, { L: Math.max(e.L, e.L ? MIN : 0), R: Math.max(e.R, e.R ? MIN : 0), lastSide: last, topupMl: tu ? tu.d.ml : 0 }, null, { msg: 'Feed saved · ' + F.dur(e.all) + (tu ? ' + ' + U.vol(tu.d.ml) + ' top-up' : '') });
    P.render();
  };
  A.feeddiscard = function () { P.st.timers.feed = null; P.ui.sheet = null; P.toast('Feed discarded'); P.render(); };
  A.mstep = function (v) { var p = v.split('|'), s = P.ui.sheet; s[p[0]] = Math.max(0, Math.min(60, (s[p[0]] == null ? 8 : s[p[0]]) + +p[1])); P.render(); };
  A.feedmanual = function () {
    var s = P.ui.sheet, t = s.at || P.now(), L = (s.mL == null ? 8 : s.mL) * MIN, R = (s.mR == null ? 8 : s.mR) * MIN; P.ui.sheet = null;
    var tu = saveTopup(s, t + L + R);
    P.addLog('breast', t, { L: L, R: R, lastSide: R >= L ? 'R' : 'L', topupMl: tu ? tu.d.ml : 0 }); P.render();
  };
  // "__s." paths write into the open sheet's own state
  var origSet = A.set;
  A.set = function (v, el) { if (v.indexOf('__s.') === 0) { var i = v.indexOf('='), val = v.slice(i + 1); P.ui.sheet[v.slice(4, i)] = val === 'true' ? true : val === 'false' ? false : /^-?\d+(\.\d+)?$/.test(val) ? +val : val; P.render(); return; } origSet(v, el); };

  /* ---------- Bottle: every milk type, mixed split, leftover ---------- */
  function lastBottle() { return P.logs(0, Infinity, 'bottle').filter(function (l) { return !l.d.topup; }).pop(); }
  SH.bottle = function (s) {
    var b = P.baby(), lb = lastBottle();
    if (s.milk == null) s.milk = lb ? lb.d.milk : 'breast';
    if (s.ml == null) s.ml = lb ? lb.d.ml : U.ozToMl(4);
    if (s.mix == null) s.mix = lb && lb.d.mix ? Object.assign({}, lb.d.mix) : { bm: Math.round(s.ml / 2), f: s.ml - Math.round(s.ml / 2) };
    if (s.brand == null) s.brand = (P.logs(0, Infinity, 'bottle').filter(function (l) { return l.d.brand; }).pop() || { d: {} }).d.brand || '';
    var young = F.months(b.birth) < 12, mixed = s.milk === 'mixed';
    var total = mixed ? (s.mix.bm || 0) + (s.mix.f || 0) : s.ml;
    return K.sheetH('Bottle', lb ? 'Same as last time? Just tap Save.' : 'Pick the milk and the amount.') +
      '<div class="fld"><label>Milk</label><div class="pillscroll">' + K.pills('__s.milk', milkList(b), s.milk) + '</div></div>' +
      (young && NOT_INFANT[s.milk] ? K.note('Most pediatricians suggest breast milk or formula until 12 months. Ask ' + esc(b.name) + '’s pediatrician before switching.', 'health-soft') : '') +
      (mixed ? '<div class="inrow">' + [['bm', 'Breast milk'], ['f', 'Formula']].map(function (x) { return '<div><div class="center sub">' + x[1] + '</div><div class="stepper" style="margin-top:var(--space-2);padding:var(--space-2)"><button style="width:44px;height:44px" data-a="mixstep" data-v="' + x[0] + '|-1" aria-label="Less ' + x[1] + '">−</button><div class="v" style="font-size:26px">' + U.vol(s.mix[x[0]] || 0).split(' ')[0] + '<small>' + (U.us() ? 'oz' : 'ml') + '</small></div><button style="width:44px;height:44px" data-a="mixstep" data-v="' + x[0] + '|1" aria-label="More ' + x[1] + '">+</button></div></div>'; }).join('') + '</div><p class="sub center" style="margin:var(--space-2) 0 var(--space-4)">Total ' + U.vol(total) + '</p>'
        : stepperV('ml', s.ml, 'vstep', '')) +
      (/formula|mixed/.test(s.milk) ? '<div class="fld"><label for="fb">Formula brand <span class="opt">optional</span></label><input id="fb" class="inp" data-in="__fbrand" value="' + esc(s.brand) + '" placeholder="e.g. the one on the can"></div>' : '') +
      (s.left == null ? '<button class="addrow" data-a="set" data-v="__s.left=' + volStep() + '">' + ic('plus') + 'Didn’t finish it? Add what was left</button>'
        : '<div class="subcard"><div class="subcard-h"><b>Left in the bottle</b><button class="linkbtn" data-a="clearleft">Remove</button></div>' + stepperV('left', s.left, 'vstep', '') + '<p class="sub center" style="margin:0">Drank ' + U.vol(Math.max(0, total - s.left)) + '</p></div>') +
      K.timeAdj('Time', 'at', s.at || P.now()) + K.btn('Save · ' + U.vol(Math.max(0, total - (s.left || 0))), 'data-a="bottlesave"');
  };
  A.mixstep = function (v) { var p = v.split('|'), s = P.ui.sheet; s.mix[p[0]] = Math.max(0, Math.min(U.ozToMl(12), (s.mix[p[0]] || 0) + +p[1] * volStep())); P.render(); };
  A.clearleft = function () { P.ui.sheet.left = null; P.render(); };
  A.mlstep = function (v) { A.vstep('ml|' + v); };
  A.bottlesave = function () {
    var s = P.ui.sheet, mixed = s.milk === 'mixed', total = mixed ? (s.mix.bm || 0) + (s.mix.f || 0) : s.ml;
    if (!total) { P.toast('Add an amount first'); P.render(); return; }
    var d = { ml: Math.max(0, total - (s.left || 0)), offered: total, milk: s.milk || 'breast' };
    if (mixed) d.mix = { bm: s.mix.bm, f: s.mix.f };
    if (s.left) d.left = s.left;
    var br = (P.st.__fbrand != null ? P.st.__fbrand : s.brand || '').trim(); if (br && /formula|mixed/.test(d.milk)) d.brand = br; delete P.st.__fbrand;
    P.ui.sheet = null; P.addLog('bottle', s.at || P.now(), d, null, { msg: 'Bottle saved · ' + U.vol(d.ml) + ' ' + MILK_NAME[d.milk].toLowerCase().replace('breast milk + formula', 'mixed') }); P.render();
  };

  /* ---------- Tube feeding: record what was given, never set a rate ---------- */
  var ROUTE = [['ng', 'NG tube'], ['g', 'G-tube'], ['gj', 'GJ-tube'], ['other', 'Other']], HOW = [['pump', 'Pump'], ['gravity', 'Gravity'], ['bolus', 'Syringe']];
  P.TUBE_ROUTE = { ng: 'NG tube', g: 'G-tube', gj: 'GJ-tube', other: 'Tube' }; P.TUBE_HOW = { pump: 'Pump', gravity: 'Gravity', bolus: 'Syringe' };
  function lastTube() { return P.last('tube'); }
  SH.tube = function (s) {
    var t = P.st.timers.tube, lt = lastTube(), d0 = lt ? lt.d : {};
    if (s.route == null) s.route = d0.route || 'g'; if (s.what == null) s.what = d0.what || 'formula'; if (s.how == null) s.how = d0.how || 'pump';
    if (s.ml == null) s.ml = d0.ml || U.ozToMl(4); if (s.rate == null) s.rate = d0.rate || 60; if (s.min == null) s.min = d0.min || 30;
    var fields = '<div class="fld"><label>Tube</label>' + K.seg('__s.route', ROUTE, s.route, 'sm') + '</div>' +
      '<div class="fld"><label>What was given</label><div class="pillscroll">' + K.pills('__s.what', [['formula', 'Formula'], ['breast', 'Breast milk'], ['fortified', 'Fortified breast milk'], ['donor', 'Donor milk'], ['blend', 'Blended diet'], ['water', 'Water only'], ['other', 'Other']], s.what) + '</div></div>' +
      '<div class="fld"><label>How</label>' + K.seg('__s.how', HOW, s.how, 'sm') + '</div>' +
      stepperV('ml', s.ml, 'vstep', 'total') +
      (s.how === 'pump' ? '<div class="stepper"><button data-a="tstep2" data-v="rate|-5" aria-label="Lower rate">−</button><div class="v">' + s.rate + '<small>ml per hour · from the care plan</small></div><button data-a="tstep2" data-v="rate|5" aria-label="Higher rate">+</button></div>' : '') +
      (s.flush == null ? '<button class="addrow" data-a="set" data-v="__s.flush=' + U.ozToMl(.5) + '">' + ic('plus') + 'Add a water flush</button>' : '<div class="subcard"><div class="subcard-h"><b>Water flush</b><button class="linkbtn" data-a="clearflush">Remove</button></div>' + stepperV('flush', s.flush, 'vstep', '') + '</div>');
    var rule = K.note('Follow the plan from ' + esc(P.baby().name) + '’s care team. We record what was given; we never set volumes or rates.');
    if (t) return K.sheetH('Tube feeding', 'Running since ' + F.time(t.start)) + '<div class="bigclock" data-live="tube" style="margin:var(--space-3) 0 var(--space-3)"></div>' + K.nudge('Started', 'tube', t.start) + fields + K.btn('Stop & save', 'data-a="tubestop"') + '<div class="center"><button class="linkbtn danger" data-a="tubecancel">Cancel this timer</button></div>';
    if (s.past) return K.sheetH('Tube feeding', 'Add a feed that already happened') + K.timeAdj('Started', 'at', s.at || P.now()) + fields +
      '<div class="stepper"><button data-a="tstep2" data-v="min|-5" aria-label="Shorter">−</button><div class="v">' + s.min + '<small>minutes</small></div><button data-a="tstep2" data-v="min|5" aria-label="Longer">+</button></div>' + rule + K.btn('Save', 'data-a="tubepast"') + '<div class="center"><button class="linkbtn" data-a="set" data-v="__s.past=false">Use the timer instead</button></div>';
    return K.sheetH('Tube feeding', lt ? 'Same as last time? Check and tap Start.' : 'Set it up once; next time it is pre-filled.') + K.ago('Started', 'ago', s.ago) +
      K.btn(ic('play') + ' Start feed', 'data-a="tubestart"', 'ab-btn-primary startb') + fields + rule + '<div class="center"><button class="linkbtn" data-a="set" data-v="__s.past=true">Add a past feed</button></div>';
  };
  A.tstep2 = function (v) { var p = v.split('|'), s = P.ui.sheet; s[p[0]] = Math.max(p[0] === 'rate' ? 5 : 5, Math.min(p[0] === 'rate' ? 300 : 600, (s[p[0]] || 0) + +p[1])); P.render(); };
  A.clearflush = function () { P.ui.sheet.flush = null; P.render(); };
  function tubeData(s) { var d = { route: s.route, what: s.what, how: s.how, ml: s.ml }; if (s.how === 'pump') d.rate = s.rate; if (s.flush) d.flush = s.flush; return d; }
  A.tubestart = function () { var s = P.ui.sheet, ago = (+s.ago || 0) * MIN; P.st.timers.tube = { b: P.st.cur, start: P.now() - ago }; P.ui.sheet = Object.assign({}, s, { type: 'tube', ago: 0 }); P.toast('Tube feed started' + (ago ? ' ' + F.durL(ago) + ' ago' : '')); P.render(); };
  A.tubestop = function () { var t = P.st.timers.tube, s = P.ui.sheet; P.st.timers.tube = null; P.ui.sheet = null; var d = tubeData(s); d.min = Math.max(1, Math.round((P.now() - t.start) / MIN)); var l = P.addLog('tube', t.start, d, Math.max(P.now(), t.start + MIN), { msg: 'Tube feed saved · ' + U.vol(d.ml) }); l.b = t.b; P.render(); };
  A.tubecancel = function () { P.st.timers.tube = null; P.ui.sheet = null; P.toast('Tube timer cancelled'); P.render(); };
  A.tubepast = function () { var s = P.ui.sheet, t = s.at || P.now(), d = tubeData(s); d.min = s.min; P.ui.sheet = null; P.addLog('tube', t, d, t + s.min * MIN, { msg: 'Tube feed saved · ' + U.vol(d.ml) }); P.render(); };

  /* ---------- Sleep ---------- */
  var WHERE = ['Crib', 'Bassinet', 'Stroller', 'Arms', 'Car'];
  SH.sleep = function (s) {
    var t = P.st.timers.sleep, b = P.baby();
    if (t) return K.sheetH(esc(b.name) + ' is sleeping', 'Since ' + F.time(t.start)) + '<div class="bigclock" data-live="sleep" style="margin:var(--space-3) 0 var(--space-3)"></div>' + K.nudge('Fell asleep', 'sleep', t.start) +
      '<div class="fld"><label>Where</label>' + K.pills('__s.where', WHERE, s.where || 'Crib') + '</div>' + K.btn('Wake up & save', 'data-a="sleepstop"') +
      '<div class="center"><button class="linkbtn danger" data-a="sleepcancel">Cancel this timer</button></div>';
    var from = s.from || (P.now() - 60 * MIN), to = s.to || P.now();
    var ago = +s.ago || 0;
    return K.sheetH('Sleep', 'Start a timer, or add a sleep that already happened.') + K.ago('Fell asleep', 'ago', ago) + K.btn(ic('play') + (ago ? ' Start · asleep since ' + F.time(P.now() - ago * MIN) : ' Start sleep timer'), 'data-a="sleepstart"', 'ab-btn-primary startb') +
      '<div class="over">Add a past sleep</div><div class="inrow"><div class="fld"><label for="sf">Fell asleep</label><input id="sf" class="inp" type="time" value="' + hhmm(from) + '" data-change="sleeptime" data-v="from"></div><div class="fld"><label for="stt">Woke up</label><input id="stt" class="inp" type="time" value="' + hhmm(to) + '" data-change="sleeptime" data-v="to"></div></div>' +
      '<div class="fld"><label>Where</label>' + K.pills('__s.where', WHERE, s.where || 'Crib') + '</div>' + K.btn('Save · ' + F.dur(Math.max(0, to - from)), 'data-a="sleeppast"', 'ab-btn-secondary');
  };
  function hhmm(t) { var d = new Date(t); return (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes(); }
  A.sleeptime = function (val, el) { var p = val.split(':'), d = new Date(); d.setHours(+p[0], +p[1], 0, 0); var t = d.getTime(); if (t > P.now()) t -= DAY; P.ui.sheet[el.getAttribute('data-v')] = t; P.render(); };
  A.sleepstart = function () {
    var ago = ((P.ui.sheet && +P.ui.sheet.ago) || 0) * MIN; P.ui.sheet = null; A.quick('sleep');
    var t = P.st.timers.sleep; if (t && ago) { t.start = P.now() - ago; P.toast('Sleep started ' + F.durL(ago) + ' ago, at ' + F.time(t.start), { undo: '1', act: 'cancelsleep' }); P.render(); }
  };
  /* Move a running timer's start (forgot to tap Start). Never into the future. */
  A.nudge = function (v) {
    var p = v.split('|'), d = +p[1] * MIN, n = P.now(), t = p[0] === 'sleep' ? P.st.timers.sleep : p[0] === 'tummy' ? P.st.timers.tummy : p[0] === 'tube' ? P.st.timers.tube : P.st.timers.feed;
    if (!t) return;
    var ns = Math.min(n - MIN, t.start + d); d = ns - t.start; t.start = ns;
    if (p[0] === 'feed' && t.since) t.since = Math.min(n, t.since + d);
    P.render();
  };
  A.sleepstop = function () { var st = P.st, t = st.timers.sleep, w = (P.ui.sheet && P.ui.sheet.where) || 'Crib'; st.timers.sleep = null; P.ui.sheet = null; var l = P.addLog('sleep', t.start, { where: w }, Math.max(P.now(), t.start + MIN), { msg: 'Sleep saved · ' + F.dur(P.now() - t.start) }); l.b = t.b; P.render(); };
  A.sleepcancel = function () { P.st.timers.sleep = null; P.ui.sheet = null; P.toast('Sleep timer cancelled'); P.render(); };
  A.sleeppast = function () { var s = P.ui.sheet, from = s.from || (P.now() - 60 * MIN), to = s.to || P.now(); if (to <= from) { P.toast('Wake-up time must be after falling asleep'); P.render(); return; } P.ui.sheet = null; P.addLog('sleep', from, { where: s.where || 'Crib' }, to); P.render(); };

  /* ---------- Diaper: two taps ---------- */
  SH.diaper = function (s) {
    return K.sheetH('Diaper', 'One tap saves it.') + '<div class="big4">' + [['wet', 'Wet', 'drop'], ['dirty', 'Dirty', 'diaper'], ['both', 'Both', 'diaper'], ['dry', 'Dry', 'sun']].map(function (x) { return '<button class="bigb" data-a="diapersave" data-v="' + x[0] + '">' + ic(x[2]) + x[1] + '</button>'; }).join('') + '</div>' +
      K.timeAdj('Time', 'at', s.at || P.now()) + '<p class="fine">Color and texture can be added after saving — it helps your pediatrician.</p>';
  };
  A.diapersave = function (v) { var s = P.ui.sheet; P.ui.sheet = null; P.addLog('diaper', s.at || P.now(), { kind: v }, null, { msg: 'Diaper saved · ' + { wet: 'Wet', dirty: 'Dirty', both: 'Wet + dirty', dry: 'Dry' }[v] }); P.render(); };

  /* ---------- Pump: left, right or both, amount per side ---------- */
  SH.pump = function (s) {
    if (s.L == null) s.L = U.ozToMl(2); if (s.R == null) s.R = U.ozToMl(2); if (s.min == null) s.min = 15;
    var side = s.side || 'both', ks = side === 'both' ? ['L', 'R'] : [side], tot = ks.reduce(function (a, k) { return a + s[k]; }, 0);
    return K.sheetH('Pumping', 'Total ' + U.vol(tot)) + K.seg('__s.side', [['both', 'Both sides'], ['L', 'Left'], ['R', 'Right']], side) +
      '<div class="' + (ks.length > 1 ? 'inrow' : '') + '">' + ks.map(function (k) { return '<div><div class="center sub">' + (k === 'L' ? 'Left' : 'Right') + '</div><div class="stepper" style="margin-top:var(--space-2);padding:var(--space-2)"><button style="width:44px;height:44px" data-a="pstep" data-v="' + k + '|-1" aria-label="Less">−</button><div class="v" style="font-size:26px">' + U.vol(s[k]).split(' ')[0] + '<small>' + (U.us() ? 'oz' : 'ml') + '</small></div><button style="width:44px;height:44px" data-a="pstep" data-v="' + k + '|1" aria-label="More">+</button></div></div>'; }).join('') + '</div>' +
      '<div class="fld"><label>How long</label>' + K.pills('__s.min', [[10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min'], [45, '45 min']], s.min) + '</div>' +
      K.timeAdj('Time', 'at', s.at || P.now()) +
      '<div class="ab-li" style="padding:var(--space-3) 0"><span class="t"><b>Add to milk stash</b><span>Fridge · use by ' + F.short(P.now() + 4 * DAY) + ' (CDC storage guide)</span></span>' + '<button class="ab-switch' + (s.stash !== false ? ' on' : '') + '" data-a="set" data-v="__s.stash=' + (s.stash === false) + '" role="switch" aria-checked="' + (s.stash !== false) + '"></button></div>' +
      K.btn('Save', 'data-a="pumpsave"');
  };
  A.pstep = function (v) { var p = v.split('|'), s = P.ui.sheet; s[p[0]] = Math.max(0, s[p[0]] + +p[1] * volStep()); P.render(); };
  A.pumpsave = function () {
    var s = P.ui.sheet, side = s.side || 'both', d = { L: side === 'R' ? 0 : s.L, R: side === 'L' ? 0 : s.R, side: side, min: s.min }; P.ui.sheet = null;
    P.addLog('pump', s.at || P.now(), d, null, { msg: 'Pumped ' + U.vol(d.L + d.R) + (s.stash !== false ? ' · added to stash' : '') }); P.render();
  };

  /* ---------- Solids: food, amount, first time, reaction ---------- */
  var FOODS = ['Banana', 'Sweet potato', 'Avocado', 'Oatmeal', 'Apple', 'Pear', 'Carrot', 'Peas', 'Yogurt', 'Rice cereal', 'Chicken', 'Peanut', 'Egg', 'Fish', 'Wheat'];
  var ALLERGEN = { Peanut: 1, Egg: 1, Fish: 1, Wheat: 1, Yogurt: 1 };
  SH.solids = function (s) {
    var b = P.baby(), young = F.months(b.birth) < 6, tried = {}; P.logs(0, Infinity, 'solids').forEach(function (l) { tried[l.d.food] = 1; });
    var food = s.food || 'Sweet potato', custom = s.food === '__custom', first = custom ? true : !tried[food];
    var hr = new Date(s.at || P.now()).getHours(), meal = s.meal || (hr < 10 ? 'Breakfast' : hr < 14 ? 'Lunch' : hr < 17 ? 'Snack' : 'Dinner');
    return K.sheetH('Solids', 'Track new foods and how they went.') + (young ? K.note('Most babies start solids around 6 months. Ask your pediatrician when ' + esc(b.name) + ' is ready.', 'feeding-soft') : '') +
      '<div class="fld"><label>Meal</label>' + K.seg('__s.meal', ['Breakfast', 'Lunch', 'Dinner', 'Snack'], meal, 'sm') + '</div>' +
      '<div class="fld"><label>Food</label><div class="pillscroll">' + K.pills('__s.food', FOODS.map(function (f) { return [f, f + (tried[f] ? '' : ' <i class="newdot" title="New">new</i>')]; }).concat([['__custom', ic('plus') + ' Other']]), s.food || 'Sweet potato') + '</div></div>' +
      (custom ? '<div class="fld"><label for="cf">Food name</label><input id="cf" class="inp" data-in="__food" placeholder="e.g. mango" value="' + esc(P.st.__food || '') + '"></div>' : '') +
      '<div class="fld"><label>How much</label>' + K.seg('__s.amt', ['A taste', 'Some', 'Most', 'All of it'], s.amt || 'Some', 'sm') + '</div>' +
      '<div class="fld"><label>How did it go?</label>' + K.seg('__s.reaction', ['Loved it', 'Okay', 'Not a fan'], s.reaction || 'Loved it') + '</div>' +
      (first ? '<p class="sub" style="margin:0 0 var(--space-3)">' + ic('star').replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px;color:var(--milestone)"') + ' First time with this food — it goes to the Firsts list.</p>' : '') +
      (ALLERGEN[food] && first ? K.note('First time with a common allergen? Watch for a reaction for 2 hours. Hives, swelling or trouble breathing: call 911.', 'health-soft') : '') +
      K.timeAdj('Time', 'at', s.at || P.now()) + K.btn('Save', 'data-a="solidsave"');
  };
  A.solidsave = function () {
    var s = P.ui.sheet, food = s.food === '__custom' ? (P.st.__food || '').trim() : (s.food || 'Sweet potato');
    if (!food) { P.toast('Type the food first'); P.render(); return; }
    var tried = P.logs(0, Infinity, 'solids').some(function (l) { return l.d.food === food; }), t = s.at || P.now(), hr = new Date(t).getHours();
    var meal = s.meal || (hr < 10 ? 'Breakfast' : hr < 14 ? 'Lunch' : hr < 17 ? 'Snack' : 'Dinner');
    delete P.st.__food; P.ui.sheet = null;
    P.addLog('solids', t, { food: food, meal: meal, amt: s.amt || 'Some', reaction: s.reaction || 'Loved it', first: !tried }, null, { msg: esc(food) + ' saved' + (!tried ? ' · a first!' : '') }); P.render();
  };

  /* ---------- Temperature ---------- */
  SH.temp = function (s) {
    if (s.c == null) s.c = 37.0;
    var f = s.c * 9 / 5 + 32, b = P.baby(), m = F.months(b.birth), pr = P.pr(b);
    var guide = f >= 100.4 ? (m < 3 ? K.note('<b>Call your pediatrician now.</b> A fever of 100.4°F or higher in a baby under 3 months always needs a doctor. Emergency: 911.', 'health-soft') : K.note('That counts as a fever. Call your pediatrician if you’re worried, if ' + pr.s + ' seems unwell, or if it lasts. Emergency: 911.', 'health-soft')) : '';
    return K.sheetH('Temperature', 'We record it. Your pediatrician decides what it means.') +
      '<div class="stepper"><button data-a="tstep" data-v="-1" aria-label="Lower">−</button><div class="v">' + U.temp(s.c).replace(/°.*/, '') + '<small>' + (U.us() ? '°F' : '°C') + '</small></div><button data-a="tstep" data-v="1" aria-label="Higher">+</button></div>' +
      '<div class="fld"><label>Taken</label>' + K.seg('__s.how', ['Forehead', 'Ear', 'Armpit', 'Rectal'], s.how || 'Forehead', 'sm') + '</div>' + guide + K.btn('Save', 'data-a="tempsave"');
  };
  A.tstep = function (v) { var s = P.ui.sheet; s.c = Math.round((s.c + +v * (U.us() ? 1 / 18 : .1)) * 1000) / 1000; P.render(); };
  A.tempsave = function () { var s = P.ui.sheet; P.ui.sheet = null; P.addLog('temp', P.now(), { c: s.c, how: s.how || 'Forehead' }); P.render(); };

  /* ---------- Medicine: log what was given, never suggest a dose ---------- */
  SH.med = function () {
    return K.sheetH('Medicine', 'Log a dose that was given.') + P.st.meds.map(function (m) {
      var last = P.logs(0, Infinity, 'med').filter(function (l) { return l.d.medId === m.id; }).pop();
      return '<div class="card" style="background:var(--surface-2)"><div class="card-h">' + K.cat('health', 'pill', true) + '<span class="t"><b>' + esc(m.name) + '</b><span>' + (last ? 'Last given ' + F.ago(last.t) + (last.by !== P.st.user.name ? ' by ' + esc(last.by) : '') : 'Not given yet') + '</span></span><button class="ab-btn ab-btn-primary sm" data-a="medgive" data-v="' + m.id + '">Given</button></div></div>';
    }).join('') + K.note('We never suggest doses. Give only what your pediatrician recommended, as they told you.') + '<div class="center"><button class="linkbtn" data-go="meds">Manage medicines</button></div>';
  };
  A.medgive = function (v) { var m = P.st.meds.filter(function (x) { return x.id === v; })[0]; P.ui.sheet = null; P.addLog('med', P.now(), { name: m.name, medId: m.id }, null, { msg: esc(m.name) + ' logged as given' }); P.render(); };

  /* ---------- Activity (tummy time timer, bath, outside) ---------- */
  SH.activity = function () {
    var t = P.st.timers.tummy;
    if (t) return K.sheetH('Tummy time', 'Started ' + F.time(t.start)) + '<div class="bigclock" data-live="tummy" style="margin:var(--space-3) 0 var(--space-3)"></div>' + K.nudge('Started', 'tummy', t.start) + K.btn('Stop & save', 'data-a="tummystop"');
    var s = P.ui.sheet || {};
    return K.sheetH('Activity', 'Tap one to log it.') + K.ago('Started', 'ago', s.ago) + '<div class="big4">' + [['tummy', 'Tummy time', 'sun', 'Starts a timer'], ['Bath', 'Bath', 'bath', ''], ['Outside', 'Outside', 'globe', ''], ['Reading', 'Reading', 'book', '']].map(function (x) { return '<button class="bigb" style="background:var(--activity-soft)" data-a="actlog" data-v="' + x[0] + '">' + ic(x[2]) + x[1] + (x[3] ? '<small style="font:500 12px/16px var(--font-sans);color:var(--ink-secondary)">' + x[3] + '</small>' : '') + '</button>'; }).join('') + '</div>';
  };
  A.actlog = function (v) { var ago = ((P.ui.sheet && +P.ui.sheet.ago) || 0) * MIN; if (v === 'tummy') { P.st.timers.tummy = { start: P.now() - ago }; P.ui.sheet = null; P.toast('Tummy time started' + (ago ? ' ' + F.durL(ago) + ' ago' : '')); P.render(); return; } P.ui.sheet = null; P.addLog('activity', P.now() - ago, { kind: v }); P.render(); };
  A.tummystop = function () { var t = P.st.timers.tummy; P.st.timers.tummy = null; P.ui.sheet = null; P.addLog('activity', t.start, { kind: 'Tummy time', ms: P.now() - t.start }); P.render(); };

  /* ---------- Note ---------- */
  SH.note = function (s) { return K.sheetH('Note', 'Anything worth remembering or telling the pediatrician.') + '<textarea class="inp" id="nt" data-in="__note" placeholder="She loved the bath today…">' + esc(P.st.__note || '') + '</textarea><div style="height:var(--space-4)"></div>' + K.btn('Save note', 'data-a="notesave"'); };
  A.notesave = function () { var t = (P.st.__note || '').trim(); if (!t) { P.toast('Write something first'); P.render(); return; } P.st.__note = ''; P.ui.sheet = null; P.addLog('note', P.now(), { text: t }); P.render(); };

  /* ---------- Edit a timeline entry ---------- */
  A.editlog = function (v) { P.sheet('edit', { lid: v }); };
  SH.edit = function (s) {
    var l = P.st.logs.filter(function (x) { return x.id === s.lid; })[0];
    if (!l) return K.sheetH('Not found');
    var who = l.by === P.st.user.name ? 'You' : esc(l.by);
    return K.sheetH('Details', F.day(l.t) + ' at ' + F.time(l.t) + ' · logged by ' + who) +
      '<div class="card" style="background:var(--surface-2)"><div class="card-h">' + K.cat(T[l.type].cat, T[l.type].icon) + '<span class="t"><b>' + P.title(l) + '</b><span>' + (P.detail(l) || '—') + '</span></span></div></div>' +
      '<div class="fld"><label for="lnote">Note</label><textarea class="inp" id="lnote" rows="3" data-in="__lognote" data-lid="' + l.id + '" placeholder="' + (NOTE_HINT[l.type] || 'Anything worth remembering or telling the pediatrician') + '">' + esc((l.d && l.d.note) || '') + '</textarea></div>' +
      '<div class="fld"><label>Photos</label>' + K.photos(l) + '</div>' +
      '<div class="timeadj"><span>Move time</span><div><button data-a="shift" data-v="' + l.id + '|-5">−5 min</button><button data-a="shift" data-v="' + l.id + '|5">+5 min</button></div></div>' +
      K.btn('Done', 'data-a="closesheet"', 'ab-btn-secondary') + '<div class="center" style="margin-top:var(--space-2)"><button class="linkbtn danger" data-a="dellog" data-v="' + l.id + '">Delete</button></div>' +
      '<p class="fine">Everyone in the Care Circle sees changes right away. Edits are kept in the activity log.</p>';
  };
  var NOTE_HINT = { breast: 'Latched well, fussy on the left…', bottle: 'Took it slowly, burped twice…', tube: 'Tolerated well, vented once…', sleep: 'Fell asleep on her own…', diaper: 'Looked a bit green, some redness…', pump: 'Lower than usual this morning…', solids: 'First time, made a face…', temp: 'After the vaccines…', med: 'Given with a feed…', activity: 'Lifted her head for 10 seconds…' };
  var prevInput = P.onInput;
  P.onInput = function (p, v, el) {
    if (p === '__lognote') { var l = P.st.logs.filter(function (x) { return x.id === el.getAttribute('data-lid'); })[0]; if (l) { l.d.note = v; delete P.st.__lognote; P.save(); } return; }
    if (prevInput) prevInput(p, v, el);
  };
  A.logphoto = function (val, el) {
    var lid = el.getAttribute('data-v'), f = el.files && el.files[0], l = P.st.logs.filter(function (x) { return x.id === lid; })[0]; if (!f || !l) return;
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () {
      var max = 720, k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      var pid = P.addPhoto(c.toDataURL('image/jpeg', .72));
      if (!pid) { P.toast('Photo storage on this phone is full for the prototype'); P.render(); return; }
      (l.d.photos = l.d.photos || []).push(pid); P.toast('Photo added'); P.render();
    };
    img.src = url;
  };
  A.photoview = function (v) { var p = v.split('|'); P.sheet('photo', { lid: p[0], i: +p[1], keepFor: true }); };
  SH.photo = function (s) {
    var l = P.st.logs.filter(function (x) { return x.id === s.lid; })[0]; if (!l) return K.sheetH('Not found');
    var pid = (l.d.photos || [])[s.i];
    return K.sheetH('Photo', P.title(l) + ' · ' + F.day(l.t) + ' at ' + F.time(l.t)) + '<img class="phbig" src="' + P.photo(pid) + '" alt="Photo on this log">' +
      K.btn('Back to details', 'data-a="editlog" data-v="' + l.id + '"', 'ab-btn-secondary') + '<div class="center" style="margin-top:var(--space-2)"><button class="linkbtn danger" data-a="photodel" data-v="' + l.id + '|' + s.i + '">Remove photo</button></div>';
  };
  A.photodel = function (v) { var p = v.split('|'), l = P.st.logs.filter(function (x) { return x.id === p[0]; })[0]; var pid = l.d.photos.splice(+p[1], 1)[0]; P.delPhoto(pid); P.toast('Photo removed'); A.editlog(l.id); };
  A.shift = function (v) { var p = v.split('|'), l = P.st.logs.filter(function (x) { return x.id === p[0]; })[0]; var d = +p[1] * MIN; if (l.t + d > P.now()) return; l.t += d; if (l.end) l.end += d; P.render(); };
  A.dellog = function (v) { var l = P.st.logs.filter(function (x) { return x.id === v; })[0]; P.ui.deleted = l; P.delLog(v); P.ui.sheet = null; P.toast('Deleted', { undo: v, act: 'restore' }); P.render(); };
  A.restore = function () { var l = P.ui.deleted; if (l) { P.st.logs.push(l); P.st.logs.sort(function (a, c) { return a.t - c.t; }); } P.ui.toast = null; P.render(); };

  /* ---------- Catch up (handoff) ---------- */
  SH.handoff = function () {
    var st = P.st, d0 = P.mid(P.now()), ls = P.logs(d0, Infinity).filter(function (l) { return l.by !== st.user.name; }), b = P.baby(), nw = P.napWindow();
    var by = {}; ls.forEach(function (l) { (by[l.by] = by[l.by] || []).push(l); });
    return K.sheetH('Catch up', 'What others logged for ' + esc(b.name) + ' today') + Object.keys(by).map(function (n) {
      return '<div class="over" style="margin-top:var(--space-2)">' + esc(n) + '</div><div class="tl">' + by[n].slice().reverse().map(P.tlItem).join('') + '</div>';
    }).join('') + (nw ? '<div class="card" style="background:var(--sleep-soft);margin-top:var(--space-5)"><b>Next: ' + (nw.kind === 'bed' ? 'bedtime around ' + F.time(nw.from) : 'nap window ' + F.hm(nw.from) + ' – ' + F.time(nw.to)) + '</b></div>' : '');
  };

  /* ---------- Nap window explained ---------- */
  SH.napinfo = function () {
    var b = P.baby(), ww = P.wakeWindow(b), pr = P.pr(b);
    return K.sheetH('How we estimate naps', esc(b.name) + ' is ' + F.age(b.birth)) +
      '<p style="font:400 15px/23px var(--font-sans);margin:0 0 var(--space-5)">Babies ' + pr.p.replace('her', 'her').replace('his', 'his') + ' age usually stay awake about <b>' + ww[0] + '–' + ww[1] + ' minutes</b> between sleeps. We count from when ' + pr.s + ' last woke up.</p>' +
      (P.st.plus ? K.note('Plus is on: the window now comes from ' + esc(b.name) + '’s own last 14 days, so it is narrower and moves with ' + pr.p + ' rhythm.', 'brand-soft') :
        '<div class="card" style="background:var(--brand-soft)"><span class="plus-tag">' + ic('sparkle').replace('<svg', '<svg style="width:12px;height:12px"') + ' Plus</span><b style="display:block;margin:var(--space-3) 0 var(--space-1);font:600 16px/22px var(--font-sans)">Smart forecast</b><span style="font:400 14px/20px var(--font-sans);color:var(--ink-secondary)">Learns ' + esc(b.name) + '’s own rhythm for naps and bedtime.</span><div style="height:var(--space-4)"></div>' + K.btn('See Plus', 'data-go="paywall"') + '</div>') +
      '<p class="fine">Every baby is different. Sleep cues (yawning, rubbing eyes) matter more than the clock.</p>';
  };
})();
