/* Families with more than one child — from twins to ten children.
   Child switcher, "log for several", the family board, per-child profile, comparisons,
   family views of Insights and Health, per-child Care Circle scope, and a sample family. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, U = P.U, A = P.A, S = P.SCR, SH = P.SH, T = P.T;
  var MIN = P.MIN, HR = P.HR, DAY = P.DAY, MO = DAY * 30.4375;

  function kids() { return P.st.babies.filter(function (b) { return !b.archived; }); }
  function tracked() { return kids().filter(function (b) { return P.tracking(b) !== 'kid'; }); }
  function twinOf(b) { return b.twin ? kids().filter(function (x) { return x.twin === b.twin && x.id !== b.id; }) : []; }
  P.kids = kids; P.trackedKids = tracked; P.twinOf = twinOf;
  function sleeping(b) { var t = P.kid(b.id).timers; return t && t.sleep ? t.sleep : null; }

  /* Avatars in the child's own colour (photo wins) */
  K.kidAv = function (b, size, extra) {
    b = b || P.baby(); size = size || 40;
    var c = P.kidColor(b), img = b.photo ? 'background-image:url(' + b.photo + ');' : '';
    return '<span class="av" style="width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * .4) + 'px;background-color:var(--' + c + '-soft);color:var(--ink);' + img + (extra || '') + '">' + (b.photo ? '' : esc(b.name.charAt(0))) + '</span>';
  };
  K.babyAv = function (b, size) { return K.kidAv(b, size); };

  /* ---------- Child switcher: one row that scales from 2 to 10+ children ---------- */
  K.kidbar = function () {
    var st = P.st, ks = kids();
    if (ks.length < 2) return '';
    var all = '<button class="kb' + (st.fam ? ' on' : '') + '" data-a="kid" data-v="all" role="tab" aria-selected="' + !!st.fam + '"><span class="kb-all">' + ks.slice(0, 3).map(function (b, i) { return K.kidAv(b, 26, 'position:absolute;left:' + [2, 20, 11][i] + 'px;top:' + [6, 6, 22][i] + 'px;box-shadow:0 0 0 2px var(--bg)'); }).join('') + '</span><span class="kb-n">Everyone</span></button>';
    return '<div class="kidbar" role="tablist" aria-label="Children">' + all + ks.map(function (b) {
      var on = !st.fam && b.id === st.cur, z = sleeping(b);
      return '<button class="kb' + (on ? ' on' : '') + '" data-a="kid" data-v="' + b.id + '" role="tab" aria-selected="' + on + '" aria-label="' + esc(b.name) + (z ? ', asleep' : '') + '"><span class="kb-av" style="--ring:var(--' + P.kidColor(b) + ')">' + K.kidAv(b, 48) + (z ? '<i class="kb-z">' + ic('moon') + '</i>' : '') + '</span><span class="kb-n">' + esc(b.name) + '</span></button>';
    }).join('') + '</div>';
  };
  A.kid = function (v) {
    var st = P.st;
    if (v === 'all') st.fam = true; else { st.fam = false; P.switchKid(v); }
    st.insDay = null;
    var body = document.querySelector('#app .body'); if (body) body.scrollTop = 0;
    P.render();
  };

  /* ---------- "For" chips on log sheets: log the same thing for several children ---------- */
  function canLog(b, type) { if (P.tracking(b) === 'kid') return false; if (type === 'diaper' && b.potty) return false; if (type === 'bottle' && F.months(b.birth) > 30) return false; return true; }
  K.forKids = function () {
    var st = P.st, u = P.ui.sheet, type = u && u.type, ks = kids().filter(function (b) { return canLog(b, type) || b.id === st.cur; });
    if (ks.length < 2) return '';
    var sel = st.logFor && st.logFor.length ? st.logFor : [st.cur];
    return '<div class="forkids"><span class="fk-l">For</span><div class="fk-row">' + ks.map(function (b) {
      var on = sel.indexOf(b.id) > -1;
      return '<button class="fk' + (on ? ' on' : '') + '" style="--kc:var(--' + P.kidColor(b) + ');--kcs:var(--' + P.kidColor(b) + '-soft)" data-a="forkid" data-v="' + b.id + '" aria-pressed="' + on + '">' + K.kidAv(b, 26) + esc(b.name) + (on ? '<span class="fk-c">' + ic('check') + '</span>' : '') + '</button>';
    }).join('') + '</div></div>';
  };
  A.forkid = function (bid) {
    var st = P.st, sel = (st.logFor && st.logFor.length ? st.logFor : [st.cur]).slice(), i = sel.indexOf(bid);
    if (i > -1) { if (sel.length > 1) sel.splice(i, 1); } else sel.push(bid);
    st.logFor = sel; P.render();
  };

  /* ---------- Family board: Today when "Everyone" is selected ---------- */
  function needs() {
    var n = P.now(), d0 = P.mid(n), out = [];
    kids().forEach(function (b) {
      var kd = P.kid(b.id);
      if (P.tracking(b) === 'baby' && !sleeping(b)) {
        var lf = P.last('feed', b.id), gap = lf ? n - lf.t : null;
        if (gap && gap > 3 * HR) out.push({ b: b, cat: 'feeding', icon: 'heart', t: 'Last fed ' + F.dur(gap) + ' ago', s: 'Usually every 2–3 hours at ' + F.ageShort(b.birth), act: ['Log feed', 'data-a="kidlog" data-v="' + b.id + '|' + (b.feeding === 'breast' ? 'breast' : 'bottle') + '"'], w: 2 });
      }
      (kd.meds || []).forEach(function (m) {
        if (!m.daily || !m.remind) return;
        var p = m.remind.match(/(\d+):(\d+) (AM|PM)/), h = +p[1] % 12 + (p[3] === 'PM' ? 12 : 0), due = P.at(d0, h, +p[2]);
        var given = P.logs(d0, Infinity, 'med', b.id).some(function (l) { return l.d.medId === m.id; });
        if (!given && n > due - 30 * MIN) out.push({ b: b, cat: 'health', icon: 'pill', t: esc(m.name) + ' not given yet today', s: 'Reminder ' + m.remind + ' · as prescribed', act: ['Given', 'data-a="medfor" data-v="' + b.id + '|' + m.id + '"'], w: 3 });
      });
      var vs = P.vaxStatus(b.id);
      if (vs.s !== 'ok') out.push({ b: b, cat: 'health', icon: 'syringe', t: vs.g.label + ' shots ' + (vs.due < n ? 'are due' : 'due ' + F.short(vs.due)), s: vs.g.list.length + ' vaccines · ask at the next visit', go: b.id + '|vaccines', w: 1 });
      var nv = P.nextVisit(b.id);
      if (nv && nv.t - n < 10 * DAY && nv.t > n) out.push({ b: b, cat: 'sleep', icon: 'steth', t: nv.label + ' · ' + F.day(nv.t), s: 'Questions to ask are in Appointments', go: b.id + '|appt', w: 1 });
    });
    return out.sort(function (a, c) { return c.w - a.w; });
  }
  P.familyNeeds = needs;

  function tileStatus(b) {
    var n = P.now(), z = sleeping(b), ls = P.last('sleep', b.id);
    if (z) return '<span class="kt-st z">' + ic('moon') + 'Asleep <span data-live="for:' + z.start + '">' + F.dur(n - z.start) + '</span></span>';
    return '<span class="kt-st">' + ic('sun') + 'Awake ' + (ls ? '<span data-live="for:' + ls.end + '">' + F.dur(n - ls.end) + '</span>' : '') + '</span>';
  }
  function quickFor(b) {
    var tr = P.tracking(b), feed = tr === 'toddler' ? 'solids' : b.feeding === 'breast' ? 'breast' : 'bottle';
    var list = [[feed, tr === 'toddler' ? 'Meal' : 'Feed'], ['sleep', sleeping(b) ? 'Wake' : 'Sleep']];
    list.push(b.potty ? ['note', 'Note'] : ['diaper', 'Diaper']);
    return '<div class="kt-q">' + list.map(function (q) { return '<button data-a="kidlog" data-v="' + b.id + '|' + q[0] + '" aria-label="' + q[1] + ' for ' + esc(b.name) + '"><span class="cat sm k-' + T[q[0]].cat + '">' + ic(T[q[0]].icon) + '</span>' + q[1] + '</button>'; }).join('') + '</div>';
  }
  function tile(b) {
    var n = P.now(), tr = P.tracking(b), lf = P.last(tr === 'toddler' ? 'solids' : 'feed', b.id), ld = P.last('diaper', b.id), tw = twinOf(b);
    var meta = (lf ? (tr === 'toddler' ? 'Ate ' : 'Fed ') + '<span data-live="ago:' + lf.t + '">' + F.ago(lf.t) + '</span>' : 'No feeds yet') + (ld && !b.potty ? ' · Diaper <span data-live="ago:' + ld.t + '">' + F.ago(ld.t) + '</span>' : '');
    return '<div class="ktile" style="--kc:var(--' + P.kidColor(b) + ')"><button class="kt-h" data-a="kidopen" data-v="' + b.id + '">' + K.kidAv(b, 40) + '<span class="t"><b>' + esc(b.name) + (tw.length ? '<span class="tw">Twin</span>' : '') + '</b><span>' + F.ageShort(b.birth) + '</span></span></button>' + tileStatus(b) + '<span class="kt-m">' + meta + '</span>' + quickFor(b) + '</div>';
  }
  function healthRow(b) {
    var vs = P.vaxStatus(b.id), nv = P.nextVisit(b.id), pc = P.growthPct(b.id);
    var badge = vs.s === 'ok' ? '<span class="badge ok">Up to date</span>' : '<span class="badge warn">Shots due</span>';
    return K.li({ av: K.kidAv(b, 40), title: esc(b.name), sub: F.ageShort(b.birth) + (nv ? ' · ' + nv.label.replace(' checkup', '') + ' visit ' + F.short(nv.t) : ''), right: badge, attr: 'data-a="kidopen" data-v="' + b.id + '"' });
  }
  S.family = {
    group: 'Big family', name: 'Family board', tabs: true,
    note: 'With more than one child, Today opens on "Everyone": what needs you first (a late feed, a medicine not given, shots due), a live tile per baby or toddler with one-tap logging, and the older children as a calm health list. Tap a child at the top to see only their day.',
    try: ['Tap a child in the row at the top, then "Everyone" to come back.', 'Tap Diaper on a tile — it logs for that child only.', 'Tap "Log for several" and pick Leo and Ava.', 'Tap "Given" on a medicine reminder.'],
    render: function () {
      var st = P.st, ks = kids(), tr = ks.filter(function (b) { return P.tracking(b) !== 'kid'; }), rest = ks.filter(function (b) { return P.tracking(b) === 'kid'; });
      var asleep = ks.filter(sleeping), nd = needs(), d0 = P.mid(P.now());
      var todays = st.logs.filter(function (l) { return l.t >= d0; });
      var cnt = function (f) { return todays.filter(f).length; };
      var h = new Date().getHours(), greet = h < 5 ? 'Hi' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
      return '<div class="body tabbed">' + (st.offline ? '<div class="offline">' + ic('cloudoff') + 'Offline · saved on this phone, syncs later</div>' : '') +
        '<div class="today-top"><div><h1 class="d">' + greet + '</h1><p class="sub">' + ks.length + ' children' + (asleep.length ? ' · ' + P.kidsNames(asleep.map(function (b) { return b.id; })) + ' asleep' : '') + '</p></div><button class="avbtn" data-go="more" aria-label="Family and settings" style="background:var(--feeding-soft)">' + esc(st.user.name.charAt(0)) + '</button></div>' +
        K.kidbar() +
        (nd.length ? '<div class="over" style="margin-top:0">Needs you <span style="font-weight:500;color:var(--ink-tertiary)">' + nd.length + '</span></div><div class="ab-list needs">' + nd.slice(0, 4).map(function (x) {
          return '<div class="ab-li"><span class="nd-av">' + K.kidAv(x.b, 36) + '<span class="cat sm k-' + x.cat + '">' + ic(x.icon) + '</span></span><span class="t"><b>' + esc(x.b.name) + ' · ' + x.t + '</b><span>' + x.s + '</span></span>' + (x.act ? '<button class="ab-btn ab-btn-secondary sm" ' + x.act[1] + '>' + x.act[0] + '</button>' : '<button class="icb" data-a="kidgo" data-v="' + x.go + '" aria-label="Open">' + ic('chevron') + '</button>') + '</div>';
        }).join('') + '</div>' : '<div class="card hide-late" style="background:var(--diaper-soft);display:flex;gap:var(--space-3);align-items:center"><span style="width:20px;color:var(--success)">' + ic('check') + '</span><span style="font:500 14px/20px var(--font-sans)">All caught up. Nothing needs you right now.</span></div>') +
        (tr.length ? '<div class="over">Right now<button data-a="logmany">Log for several</button></div><div class="ktiles">' + tr.map(tile).join('') + '</div>' : '') +
        '<div class="card hide-late" style="margin-top:var(--space-4)"><div class="card-h"><span class="t"><b>Today, everyone</b><span>Logged by the whole Care Circle</span></span></div><div class="kpis" style="margin-top:var(--space-3)"><div><b>' + cnt(function (l) { return l.type === 'breast' || l.type === 'bottle'; }) + '</b><span>Feeds</span></div><div><b>' + cnt(function (l) { return l.type === 'solids'; }) + '</b><span>Meals</span></div><div><b>' + cnt(function (l) { return l.type === 'diaper'; }) + '</b><span>Diapers</span></div><div><b>' + cnt(function (l) { return l.type === 'sleep' && !P.isNight(l); }) + '</b><span>Naps</span></div></div></div>' +
        (rest.length ? '<div class="over">Older children<span style="font-weight:500;color:var(--ink-tertiary)">Health only</span></div>' + K.list(rest.map(healthRow)) : '') +
        '<button class="card" data-go="compare" style="margin-top:var(--space-4)"><span class="card-h">' + K.cat('growth', 'chart') + '<span class="t"><b>Compare children</b><span>Sleep, feeds, diapers, weight, height — side by side</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span></button>' +
        '</div>' + P.tabbar('today');
    }
  };
  A.kidopen = function (bid) { P.st.fam = false; P.switchKid(bid); P.go('today', { root: true }); };
  A.kidgo = function (v) { var p = v.split('|'); P.switchKid(p[0]); P.st.fam = false; P.go(p[1]); };
  A.kidlog = function (v) {
    var p = v.split('|'); P.switchKid(p[0]);
    if (p[1] === 'sleep') { A.quick('sleep'); return; }
    P.ui.sheet = null; P.st.logFor = [p[0]]; P.ui.sheet = { type: p[1] }; P.render();
  };
  A.logmany = function () {
    var st = P.st, tw = twinOf(P.baby()), base = tracked().filter(function (b) { return P.tracking(b) === 'baby'; });
    if (!base.length) base = tracked();
    P.switchKid(base[0].id);
    P.ui.sheet = null; P.st.logFor = (tw.length && P.tracking(P.baby()) === 'baby' ? [P.baby()].concat(tw) : base.slice(0, 2)).map(function (b) { return b.id; });
    P.sheet('diaper', { keepFor: true });
  };
  /* The log grid shows the "For" chips too; a timer or one-child log goes to the first child picked */
  var pickOld = A.pick;
  A.pick = function (v) {
    var st = P.st, sel = st.logFor && st.logFor.length ? st.logFor : [st.cur];
    if (!P.MULTI[v] || v === 'activity') { if (sel[0] !== st.cur) P.switchKid(sel[0]); st.logFor = [sel[0]]; }
    else if (sel.indexOf(st.cur) < 0) P.switchKid(sel[0]);
    pickOld(v);
  };
  A.medfor = function (v) {
    var p = v.split('|'); P.switchKid(p[0]);
    var m = P.st.meds.filter(function (x) { return x.id === p[1]; })[0];
    P.st.logFor = [p[0]];
    P.addLog('med', P.now(), { name: m.name, medId: m.id }, null, { msg: esc(m.name) + ' given to ' + esc(P.baby().name) });
    P.render();
  };

  /* ---------- Child profile ---------- */
  var TRACK = [['baby', 'Everything'], ['toddler', 'Meals & sleep'], ['kid', 'Health only']];
  S.kid = {
    group: 'Big family', name: 'Child profile',
    note: 'Each child has a page of their own: age (adjusted for babies born early), twin, colour, what you track for them, a 7-day summary, growth with percentiles, vaccines, medicines, the next checkup, and who in the Care Circle can see them.',
    try: ['Change what you track for this child.', 'Pick a different colour — it follows the child everywhere.', 'Tap "Compare with…".'],
    render: function () {
      var st = P.st, b = P.baby(), kd = P.kid(b.id), tw = twinOf(b), tr = P.tracking(b), pr = P.pr(b);
      var g = kd.growth[kd.growth.length - 1], m = g ? P.G.age(b, g.t) : 0, G = P.G;
      var ds = P.weekStats(7, 0, b.id).filter(function (d) { return !d.today && d.any; });
      var av = function (f) { return ds.length ? ds.reduce(function (s, d) { return s + f(d); }, 0) / ds.length : 0; };
      var vs = P.vaxStatus(b.id), nv = P.nextVisit(b.id);
      var seers = st.circle.filter(function (x) { return !x.kids || x.kids.indexOf(b.id) > -1; });
      function gstat(kind, label) { if (!g || !G.val(g, kind)) return ''; var p = G.pct(b.sex, kind, m, G.val(g, kind)); return '<div><b>' + G.show(G.val(g, kind), kind) + '</b><span>' + label + (p ? ' · ' + G.ord(p) + ' pct' : '') + '</span></div>'; }
      return '<div class="body">' + K.nav({ title: '', right: ['See day', 'data-a="kidopen" data-v="' + b.id + '"'], rightBrand: true }) +
        '<div class="kid-hero" style="--kc:var(--' + P.kidColor(b) + ')">' + K.kidAv(b, 76) + '<div><h1 class="t" style="margin:0">' + esc(b.name) + '</h1><p class="sub" style="margin:var(--space-1) 0 0">' + F.age(b.birth) + ' · born ' + F.date(b.birth) + '</p>' +
        (tw.length ? '<span class="badge" style="margin-top:var(--space-2)">Twin of ' + esc(P.kidsNames(tw.map(function (x) { return x.id; }))) + '</span>' : '') + '</div></div>' +
        (b.early ? K.note('Born ' + b.early + ' weeks early. Milestones and growth use adjusted age: <b>' + F.age(b.birth + b.early * 7 * DAY) + '</b>.') : '') +
        '<div class="over">What you track for ' + pr.o + '</div>' + K.seg('__kid.tracking', TRACK, tr) +
        (tr !== 'kid' ? '<div class="over">Last 7 days</div><div class="kpis"><div><b>' + F.dur(av(function (d) { return d.sleep; })) + '</b><span>Sleep a day</span></div><div><b>' + av(function (d) { return d.feeds; }).toFixed(1) + '</b><span>' + (tr === 'toddler' ? 'Meals & milk a day' : 'Feeds a day') + '</span></div>' + (b.potty ? '' : '<div><b>' + av(function (d) { return d.wet + d.dirty; }).toFixed(1) + '</b><span>Diapers a day</span></div>') + '<div><b>' + F.dur(av(function (d) { return d.naps; })) + '</b><span>Naps a day</span></div></div>' : '') +
        '<div class="over">Growth' + (g ? '<span style="font-weight:500;color:var(--ink-tertiary)">' + F.date(g.t) + '</span>' : '') + '</div>' +
        (g ? '<div class="kpis">' + gstat('w', 'Weight') + gstat('l', P.lenLabel(b)) + (m <= 36 ? gstat('h', 'Head') : '') + '</div>' : '<div class="card sub">No measurements yet</div>') +
        '<button class="card" data-a="kidgo" data-v="' + b.id + '|growth" style="margin-top:var(--space-3)"><span class="card-h">' + K.cat('growth', 'growth') + '<span class="t"><b>Growth chart</b><span>Every measurement since birth</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span></button>' +
        '<div class="over">Health</div>' + K.list([
          K.li({ icon: 'syringe', cat: 'health', title: 'Vaccines', sub: vs.s === 'ok' ? 'Up to date' : vs.g.label + ' shots due ' + F.short(vs.due), right: vs.s === 'ok' ? '<span class="badge ok">Up to date</span>' : '<span class="badge warn">Due</span>', attr: 'data-a="kidgo" data-v="' + b.id + '|vaccines"' }),
          K.li({ icon: 'pill', cat: 'health', title: 'Medicines', sub: kd.meds.length ? kd.meds.map(function (x) { return esc(x.name); }).join(', ') : 'None saved', attr: 'data-a="kidgo" data-v="' + b.id + '|meds"' }),
          K.li({ icon: 'steth', cat: 'sleep', title: 'Next checkup', sub: nv ? nv.label + ' · ' + F.date(nv.t) : 'None scheduled', attr: 'data-a="kidgo" data-v="' + b.id + '|appt"' })]) +
        '<div class="over">Who can see ' + esc(b.name) + '<button data-go="circle">Manage</button></div><div class="card" style="display:flex;align-items:center;gap:var(--space-3)"><span class="avs">' + seers.slice(0, 6).map(function (x) { return K.av(x.name, x.color, { size: 34 }); }).join('') + '</span><span class="sub" style="margin:0">' + seers.length + ' of ' + st.circle.length + ' people in the Care Circle</span></div>' +
        '<div class="over">Colour</div><div class="swatches">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (c) { return '<button class="sw' + ((b.color || 1) === c ? ' on' : '') + '" style="background:var(--kid-' + c + ')" data-a="kidcolor" data-v="' + c + '" aria-label="Colour ' + c + '"></button>'; }).join('') + '</div>' +
        '<div style="display:flex;flex-direction:column;gap:var(--space-3);margin-top:var(--space-6)">' + (kids().length > 1 ? K.btn('Compare ' + esc(b.name) + ' with…', 'data-a="comparewith" data-v="' + b.id + '"', 'ab-btn-secondary') : '') +
        '<button class="linkbtn" data-a="kidarchive">Archive ' + esc(b.name) + '’s profile</button></div><p class="fine">Archiving hides a child from the switcher and keeps every record. Nothing is deleted.</p></div>';
    }
  };
  A.kidcolor = function (v) { P.baby().color = +v; P.render(); };
  var setOld = A.set;
  A.set = function (v, el) {
    if (v.indexOf('__kid.') === 0) { var i = v.indexOf('='); P.baby()[v.slice(6, i)] = v.slice(i + 1); P.render(); return; }
    setOld(v, el);
  };
  A.kidprofile = function (bid) { P.switchKid(bid); P.go('kid'); };
  A.kidarchive = function () {
    var b = P.baby();
    if (kids().length < 2) { P.toast('Add another child before archiving this one'); P.render(); return; }
    P.dialog({ title: 'Archive ' + esc(b.name) + '’s profile?', text: 'It leaves the switcher and the family board. Every log, photo and health record is kept, and you can bring it back from Family.', ok: 'Archive', onOk: function () { b.archived = true; var nx = kids()[0]; P.switchKid(nx.id); P.st.fam = kids().length > 1; P.go('more', { root: true }); P.toast(esc(b.name) + ' archived · records kept'); } });
  };
  A.unarchive = function (bid) { P.baby(bid).archived = false; P.toast(esc(P.baby(bid).name) + ' is back'); P.render(); };

  /* ---------- Compare ---------- */
  var METRICS = [['sleep', 'Sleep'], ['feeds', 'Feeds'], ['diapers', 'Diapers'], ['w', 'Weight'], ['l', 'Height'], ['h', 'Head']];
  function defaultPick() {
    var b = P.baby(), tw = twinOf(b);
    if (tw.length) return [b.id].concat(tw.map(function (x) { return x.id; }));
    var ks = kids().slice().sort(function (a, c) { return Math.abs(a.birth - b.birth) - Math.abs(c.birth - b.birth); });
    return ks.slice(0, 2).map(function (x) { return x.id; });
  }
  A.comparewith = function (bid) { P.switchKid(bid); P.st.cmp = { kids: defaultPick(), m: P.st.cmp && P.st.cmp.m || 'sleep', r: 7 }; P.go('compare'); };
  A.cmpkid = function (bid) {
    var c = P.st.cmp, i = c.kids.indexOf(bid);
    if (i > -1) { if (c.kids.length > 1) c.kids.splice(i, 1); }
    else { if (c.kids.length >= 4) { P.toast('Compare up to 4 children at a time'); P.render(); return; } c.kids.push(bid); }
    P.render();
  };
  A.cmpm = function (v) { P.st.cmp.m = v; P.render(); };
  A.cmpr = function (v) { if (+v === 30 && !P.st.plus) { P.go('paywall'); return; } P.st.cmp.r = +v; P.render(); };

  function lineChart(series, labels, maxV, fmt, minV) {
    minV = minV || 0;
    var W = 342, H = 190, pl = 36, pr = 10, pt = 12, pb = 22, n = labels.length;
    var x = function (i) { return pl + (n < 2 ? 0 : i / (n - 1)) * (W - pl - pr); }, y = function (v) { return pt + (1 - (v - minV) / (maxV - minV)) * (H - pt - pb); };
    var grid = [0, .25, .5, .75, 1].map(function (f) { var v = minV + (maxV - minV) * f; return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--surface-3)"/><text x="' + (pl - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + fmt(v) + '</text>'; }).join('');
    var step = n > 10 ? Math.ceil(n / 6) : 1;
    var xl = labels.map(function (l, i) { return i % step && i !== n - 1 ? '' : '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + l + '</text>'; }).join('');
    var lines = series.map(function (s) {
      var d = '', pts = '';
      s.vals.forEach(function (v, i) { if (v == null) return; d += (d ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pts += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3" fill="var(--surface-1)" stroke="' + s.c + '" stroke-width="2"/>'; });
      return '<path d="' + d + '" fill="none" stroke="' + s.c + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + (n <= 14 ? pts : '');
    }).join('');
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Comparison chart">' + grid + xl + lines + '</svg>';
  }
  function legend(ks) { return '<div class="legend" style="flex-wrap:wrap">' + ks.map(function (b) { return '<span><i style="background:var(--' + P.kidColor(b) + ')"></i>' + esc(b.name) + '</span>'; }).join('') + '</div>'; }
  function valueAtAge(b, kind, m) {
    var gs = P.kid(b.id).growth.filter(function (g) { return P.G.val(g, kind); }).map(function (g) { return [P.G.age(b, g.t), P.G.val(g, kind)]; });
    if (!gs.length || m > gs[gs.length - 1][0] + .5 || m < gs[0][0]) return null;
    for (var i = 0; i < gs.length - 1; i++) if (m <= gs[i + 1][0]) { var f = (m - gs[i][0]) / (gs[i + 1][0] - gs[i][0]); return gs[i][1] + (gs[i + 1][1] - gs[i][1]) * f; }
    return gs[gs.length - 1][1];
  }

  S.compare = {
    group: 'Big family', name: 'Compare children',
    note: 'Pick up to four children and one measure. Daily measures (sleep, feeds, diapers) line up by date — right for twins. Growth lines up by age, so siblings born years apart can be compared at the same months ("Noah at 4 months"). Seven days are free; 30 days come with Plus.',
    try: ['Pick Leo and Ava, then switch between Sleep, Feeds and Diapers.', 'Pick Weight and add Noah: see him at the twins’ age.', 'Tap "30 days" to see the Plus rule.'],
    render: function () {
      var st = P.st;
      if (!st.cmp || !st.cmp.kids || !st.cmp.kids.every(function (id) { return st.babies.some(function (b) { return b.id === id; }); })) st.cmp = { kids: defaultPick(), m: 'sleep', r: 7 };
      var c = st.cmp, sel = c.kids.map(function (id) { return P.baby(id); }), all = kids(), growth = ['w', 'l', 'h'].indexOf(c.m) > -1;
      var chips = '<div class="cmpkids">' + all.map(function (b) { var on = c.kids.indexOf(b.id) > -1; return '<button class="fk' + (on ? ' on' : '') + '" style="--kc:var(--' + P.kidColor(b) + ');--kcs:var(--' + P.kidColor(b) + '-soft)" data-a="cmpkid" data-v="' + b.id + '" aria-pressed="' + on + '">' + K.kidAv(b, 26) + esc(b.name) + '</button>'; }).join('') + '</div>';
      var mets = '<div class="cmpm">' + METRICS.map(function (m) { return '<button class="ab-pill' + (c.m === m[0] ? ' on' : '') + '" data-a="cmpm" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>';
      var body = '';
      if (!growth) {
        var n = c.r || 7, key = c.m;
        var per = sel.map(function (b) { var tr = P.tracking(b), off = tr === 'kid' || (key === 'diapers' && b.potty); return { b: b, off: off, ds: off ? [] : P.weekStats(n, 0, b.id) }; });
        var get = function (d) { return key === 'sleep' ? d.sleep : key === 'feeds' ? d.feeds : d.wet + d.dirty; };
        var fmt = key === 'sleep' ? function (v) { return Math.round(v / HR) + 'h'; } : function (v) { return Math.round(v); };
        var maxV = 0, minV = Infinity;
        per.forEach(function (p) { if (p.off) return; p.ds.forEach(function (d) { if (!d.today && d.any) { maxV = Math.max(maxV, get(d)); minV = Math.min(minV, get(d)); } }); });
        if (key === 'sleep') { minV = minV === Infinity ? 0 : Math.max(0, Math.floor((minV - HR) / (2 * HR)) * 2 * HR); maxV = Math.max(minV + 4 * HR, Math.ceil((maxV + HR) / (2 * HR)) * 2 * HR); } else { minV = 0; maxV = Math.max(4, Math.ceil(maxV * 1.15)); }
        var labels = (per.filter(function (p) { return !p.off; })[0] || { ds: P.weekStats(n, 0) }).ds.map(function (d) { return n <= 7 ? F.wd(d.from) : F.short(d.from).split(' ')[1]; });
        var series = per.filter(function (p) { return !p.off; }).map(function (p) { return { c: 'var(--' + P.kidColor(p.b) + ')', vals: p.ds.map(function (d) { return d.any && !d.today ? get(d) : null; }) }; });
        var avg = function (p) { var x = p.ds.filter(function (d) { return d.any && !d.today; }); return x.length ? x.reduce(function (s, d) { return s + get(d); }, 0) / x.length : null; };
        var show = function (v) { return v == null ? '—' : key === 'sleep' ? F.dur(v) : v.toFixed(1); };
        var on = per.filter(function (p) { return !p.off && avg(p) != null; }).sort(function (a, b2) { return avg(b2) - avg(a); });
        var unit = key === 'sleep' ? '' : key === 'feeds' ? ' feeds' : ' diapers';
        var head = on.length >= 2 ? (key === 'sleep' ? esc(on[0].b.name) + ' sleeps ' + F.dur(avg(on[0]) - avg(on[on.length - 1])) + ' more a day than ' + esc(on[on.length - 1].b.name) : esc(on[0].b.name) + ' has ' + (avg(on[0]) - avg(on[on.length - 1])).toFixed(1) + unit + ' more a day than ' + esc(on[on.length - 1].b.name)) : on.length === 1 ? 'Only ' + esc(on[0].b.name) + ' has ' + (key === 'sleep' ? 'sleep' : key) + ' logged' : 'Nothing logged for these children';
        body = '<div class="card" style="background:var(--' + (key === 'sleep' ? 'sleep' : key === 'feeds' ? 'feeding' : 'diaper') + '-soft)"><span style="font:600 13px/18px var(--font-sans);color:var(--ink-secondary)">Daily average · last ' + n + ' days</span><h2 class="t2" style="margin:var(--space-2) 0 0;font-size:22px;line-height:28px">' + head + '</h2></div>' +
          K.seg('__cmpr', [[7, '7 days'], [30, '30 days' + (st.plus ? '' : ' · Plus')]], n) +
          '<div class="card" style="margin-top:var(--space-4)">' + (series.length ? lineChart(series, labels, maxV, fmt, minV) + legend(per.filter(function (p) { return !p.off; }).map(function (p) { return p.b; })) : '<p class="sub">No daily logs for these children.</p>') + '</div>' +
          '<div class="cmp-t">' + '<div class="cmp-r h"><span>Child</span><span>A day</span><span>Today</span></div>' + per.map(function (p) {
            var td = p.ds.length ? p.ds[p.ds.length - 1] : null;
            return '<div class="cmp-r">' + '<span>' + K.kidAv(p.b, 28) + esc(p.b.name) + '</span>' + (p.off ? '<span class="muted" style="grid-column:span 2">Not tracked</span>' : '<span><b>' + show(avg(p)) + '</b></span><span>' + (td && td.any ? show(get(td)) : '—') + '</span>') + '</div>';
          }).join('') + '</div>';
      } else {
        var kind = c.m, youngest = sel.slice().sort(function (a, b2) { return b2.birth - a.birth; })[0], ym = P.G.age(youngest, P.now());
        if (kind === 'h') sel = sel.filter(function (b) { return F.months(b.birth) <= 36 || P.kid(b.id).growth.some(function (g) { return g.head; }); });
        var oldest = Math.max.apply(null, sel.map(function (b) { return F.months(b.birth); }).concat([0])), canZoom = kind !== 'h' && oldest > 24 && ym <= 24, zoom = canZoom && c.zoom !== 'all';
        body = '<div class="card"><div class="card-h" style="margin-bottom:var(--space-3)"><span class="t"><b>' + (kind === 'w' ? 'Weight' : kind === 'l' ? 'Length / height' : 'Head') + ' by age</b><span>Lines up every child at the same months</span></span></div>' + (canZoom ? K.seg('__cmpz', [['2y', 'First 2 years'], ['all', 'All ages']], zoom ? '2y' : 'all', 'sm') + '<div style="height:var(--space-3)"></div>' : '') + P.growthChart(kind, sel.length ? sel : [P.baby()], zoom ? 24 : null) + legend(sel) + '</div>' +
          '<div class="cmp-t"><div class="cmp-r h"><span>Child</span><span>Latest</span><span>At ' + (ym < 24 ? Math.floor(ym) + ' mo' : Math.floor(ym / 12) + ' yr') + '</span></div>' + sel.map(function (b) {
            var gs = P.kid(b.id).growth.filter(function (g) { return P.G.val(g, kind); }), g = gs[gs.length - 1], p = g ? P.G.pct(b.sex, kind, P.G.age(b, g.t), P.G.val(g, kind)) : null, sa = valueAtAge(b, kind, ym);
            return '<div class="cmp-r"><span>' + K.kidAv(b, 28) + esc(b.name) + '</span><span><b>' + (g ? P.G.show(P.G.val(g, kind), kind) : '—') + '</b>' + (p ? '<small>' + P.G.ord(p) + ' pct</small>' : '') + '</span><span>' + (sa ? P.G.show(sa, kind) : '—') + '</span></div>';
          }).join('') + '</div>' +
          K.note('Children grow at their own pace — a steady curve matters more than how siblings compare. Percentiles use WHO standards to age 2 and CDC after; ask your pediatrician about any concern.');
      }
      return '<div class="body">' + K.nav({ title: 'Compare' }) + '<div class="over" style="margin-top:0">Children <span style="font-weight:500;color:var(--ink-tertiary)">up to 4</span></div>' + chips + mets + body + '</div>';
    }
  };
  var setOld2 = A.set;
  A.set = function (v, el) { if (v.indexOf('__cmpr=') === 0) { A.cmpr(v.slice(7)); return; } if (v.indexOf('__cmpz=') === 0) { P.st.cmp.zoom = v.slice(7); P.render(); return; } setOld2(v, el); };

  /* ---------- Family views of Insights, Health and Journal ("Everyone" selected) ---------- */
  function hbars(ks, f, fmt, color) {
    var vals = ks.map(f), mx = Math.max.apply(null, vals.concat([1]));
    return '<div class="hbars">' + ks.map(function (b, i) { return '<div class="hb">' + K.kidAv(b, 28) + '<span class="hb-n">' + esc(b.name) + '</span><span class="hb-t"><i style="width:' + Math.max(2, vals[i] / mx * 100) + '%;background:var(--' + (color || P.kidColor(b)) + ')"></i></span><b>' + fmt(vals[i]) + '</b></div>'; }).join('') + '</div>';
  }
  P.familyInsights = function () {
    var ks = tracked(), d0 = P.mid(P.now()), n = P.now();
    var today = function (b) { return P.weekStats(1, 0, b.id)[0]; };
    var yday = function (b) { return P.weekStats(1, 1, b.id)[0]; };
    var t = ks.map(function (b) { return { b: b, d: yday(b) }; }), most = t.slice().sort(function (a, c) { return c.d.sleep - a.d.sleep; })[0];
    return '<div class="body tabbed"><div class="today-top"><div><h1 class="d">Insights</h1><p class="sub">Everyone · yesterday</p></div></div>' + K.kidbar() + (P.viewLinks ? P.viewLinks() : '') +
      (most ? '<div class="card" style="background:var(--sleep-soft)"><span style="font:600 13px/18px var(--font-sans);color:var(--sleep)">Yesterday</span><h2 class="t2" style="margin:var(--space-2) 0 0;font-size:22px;line-height:28px">' + esc(most.b.name) + ' slept the most: ' + F.dur(most.d.sleep) + '</h2></div>' : '') +
      '<div class="card"><div class="card-h"><span class="t"><b>Sleep</b><span>Yesterday, night + naps</span></span></div>' + hbars(ks, function (b) { return yday(b).sleep; }, F.dur) + '</div>' +
      '<div class="card"><div class="card-h"><span class="t"><b>Feeds & meals</b><span>Yesterday</span></span></div>' + hbars(ks, function (b) { return yday(b).feeds; }, function (v) { return v; }) + '</div>' +
      '<div class="card"><div class="card-h"><span class="t"><b>Diapers</b><span>Yesterday</span></span></div>' + hbars(ks.filter(function (b) { return !b.potty; }), function (b) { var d = yday(b); return d.wet + d.dirty; }, function (v) { return v; }) + '</div>' +
      '<button class="card" data-go="compare"><span class="card-h">' + K.cat('growth', 'chart') + '<span class="t"><b>Compare in detail</b><span>Pick children and a measure · growth by age</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span></button>' +
      '<p class="fine">Older children who track health only are left out of daily trends.</p></div>' + P.tabbar('insights');
  };
  P.familyHealth = function () {
    var ks = kids(), n = P.now(), up = [];
    ks.forEach(function (b) {
      var nv = P.nextVisit(b.id), vs = P.vaxStatus(b.id);
      if (nv && nv.t - n < 75 * DAY) up.push({ t: nv.t, b: b, txt: nv.label, cat: 'sleep', icon: 'steth', go: 'appt' });
      if (vs.s !== 'ok') up.push({ t: Math.max(vs.due, n), b: b, txt: vs.g.label + ' shots', cat: 'health', icon: 'syringe', go: 'vaccines' });
    });
    up.sort(function (a, c) { return a.t - c.t; });
    var medsToday = [];
    ks.forEach(function (b) { (P.kid(b.id).meds || []).filter(function (m) { return m.daily; }).forEach(function (m) { var given = P.logs(P.mid(n), Infinity, 'med', b.id).some(function (l) { return l.d.medId === m.id; }); medsToday.push({ b: b, m: m, given: given }); }); });
    return '<div class="body tabbed"><div class="today-top"><div><h1 class="d">Health</h1><p class="sub">' + ks.length + ' children</p></div></div>' + K.kidbar() +
      (up.length ? '<div class="over" style="margin-top:0">Coming up</div>' + K.list(up.slice(0, 6).map(function (x) { return K.li({ av: '<span class="nd-av">' + K.kidAv(x.b, 36) + '<span class="cat sm k-' + x.cat + '">' + ic(x.icon) + '</span></span>', title: esc(x.b.name) + ' · ' + x.txt, sub: x.t <= n + DAY ? 'Due now' : F.long(x.t), attr: 'data-a="kidgo" data-v="' + x.b.id + '|' + x.go + '"' }); })) : '') +
      (medsToday.length ? '<div class="over">Daily medicines today</div>' + K.list(medsToday.map(function (x) { return K.li({ av: K.kidAv(x.b, 36), title: esc(x.m.name), sub: esc(x.b.name) + (x.m.remind ? ' · reminder ' + x.m.remind : ''), right: x.given ? '<span class="badge ok">Given</span>' : '<button class="ab-btn ab-btn-secondary sm" data-a="medfor" data-v="' + x.b.id + '|' + x.m.id + '">Given</button>' }); })) : '') +
      '<div class="over">Every child</div><div class="cmp-t"><div class="cmp-r h" style="grid-template-columns:1.4fr 1fr 1fr 1fr"><span>Child</span><span>Weight</span><span>Height</span><span>Shots</span></div>' + ks.map(function (b) {
        var gs = P.kid(b.id).growth, g = gs[gs.length - 1], m = g ? P.G.age(b, g.t) : 0, vs = P.vaxStatus(b.id);
        var pw = g ? P.G.pct(b.sex, 'w', m, g.g / 1000) : null, pl = g && g.cm ? P.G.pct(b.sex, 'l', m, g.cm) : null;
        return '<button class="cmp-r" style="grid-template-columns:1.4fr 1fr 1fr 1fr" data-a="kidprofile" data-v="' + b.id + '"><span>' + K.kidAv(b, 28) + esc(b.name) + '</span><span>' + (pw ? P.G.ord(pw) : '—') + '</span><span>' + (pl ? P.G.ord(pl) : '—') + '</span><span>' + (vs.s === 'ok' ? '<i class="okdot"></i>' : '<i class="okdot warn"></i>') + '</span></button>';
      }).join('') + '</div><p class="fine" style="text-align:left">Percentiles by age and sex · WHO to age 2, CDC after.</p>' +
      K.safety() + '</div>' + P.tabbar('health');
  };

  /* ---------- Care Circle: which children a person can see ---------- */
  P.scopeText = function (ids) { return !ids ? 'All children' : P.kidsNames(ids.filter(function (id) { return P.st.babies.some(function (b) { return b.id === id; }); })); };
  SH.kidscope = function (s) {
    var cur = s.kids === undefined ? null : s.kids, all = !cur;
    return K.sheetH('Which children?', (s.who && s.who !== 'They' ? esc(s.who) + ' sees' : 'They see') + ' only the children you pick.') +
      '<button class="ab-li" data-a="scopeall" style="width:100%;border:0;background:none;padding:var(--space-3) 0"><span class="t"><b>All children</b><span>Including any you add later</span></span><span class="ab-switch' + (all ? ' on' : '') + '"></span></button>' +
      '<div class="ab-list" style="margin-top:var(--space-3)">' + kids().map(function (b) { var on = all || cur.indexOf(b.id) > -1; return '<button class="ab-li" data-a="scopekid" data-v="' + b.id + '"' + (all ? ' style="opacity:.5"' : '') + '>' + K.kidAv(b, 36) + '<span class="t"><b>' + esc(b.name) + '</b><span>' + F.ageShort(b.birth) + '</span></span><span class="ab-check' + (on ? ' on' : '') + '">' + (on ? ic('check') : '') + '</span></button>'; }).join('') + '</div>' +
      K.btn('Done', 'data-a="scopedone"');
  };
  A.openscope = function (v) {
    var st = P.st, tgt = v === 'inv' ? st.inv : st.circle.filter(function (x) { return x.id === st.memberId; })[0];
    if (!tgt) return;
    P.sheet('kidscope', { target: v, kids: tgt.kids ? tgt.kids.slice() : undefined, who: tgt.name || 'They' });
  };
  A.scopeall = function () { var s = P.ui.sheet; s.kids = s.kids === undefined ? kids().map(function (b) { return b.id; }) : undefined; P.render(); };
  A.scopekid = function (bid) { var s = P.ui.sheet; if (s.kids === undefined) return; var i = s.kids.indexOf(bid); if (i > -1) { if (s.kids.length > 1) s.kids.splice(i, 1); } else s.kids.push(bid); P.render(); };
  A.scopedone = function () {
    var st = P.st, s = P.ui.sheet, tgt = s.target === 'inv' ? st.inv : st.circle.filter(function (x) { return x.id === st.memberId; })[0];
    tgt.kids = s.kids === undefined ? null : s.kids.slice();
    if (s.target !== 'inv') st.audit.unshift({ t: P.now(), who: st.user.name, what: 'set ' + tgt.name + '’s children to ' + P.scopeText(tgt.kids) });
    P.ui.sheet = null; P.toast(esc(tgt.name || 'Invite') + ' · ' + P.scopeText(tgt.kids)); P.render();
  };
  K.scopeRow = function (target, ids, name) {
    if (kids().length < 2) return '';
    return '<div class="over">Children</div>' + K.list([K.li({ icon: 'users', cat: 'brand', title: P.scopeText(ids), sub: ids ? 'Only these children' : 'Including any you add later', attr: 'data-a="openscope" data-v="' + target + '"' })]);
  };

  /* ---------- Sample: a family with ten children (two sets of twins) ---------- */
  var FOODS = ['Oatmeal & berries', 'Scrambled eggs', 'Yogurt & banana', 'Pasta & peas', 'Chicken & rice', 'Apple slices', 'Cheese & crackers', 'Veggie quesadilla', 'Toast & avocado', 'Fish & sweet potato'];
  function genBig(b, kind, seed) {
    var r = P.rng(seed), n = P.now(), d0 = P.mid(n), logs = [], running = null, at = P.at;
    function j(m) { return Math.round((r() - .5) * 2 * m) * MIN; }
    function who(t) { var d = new Date(t), wd = d.getDay(), h = d.getHours(); return wd > 0 && wd < 6 && h >= 8 && h < 18 ? 'Ana' : r() < .5 ? 'Sarah' : 'Dan'; }
    function add(type, t, d, end) { if (t > n) return; if (end && end > n) { if (type === 'sleep') running = { b: b, start: t }; return; } logs.push({ id: P.id(), b: b, type: type, t: t, end: end, d: d || {}, by: who(t) }); }
    function meal(t, name) { add('solids', t, { food: FOODS[Math.floor(r() * FOODS.length)], meal: name }); }
    for (var k = 14; k >= 0; k--) {
      var day = d0 - k * DAY;
      if (kind === 'toddler') {
        add('sleep', at(day - DAY, 19, 45) + j(10), { where: 'Crib' }, at(day, 6, 45) + j(15));
        add('bottle', at(day, 7, 0) + j(8), { ml: U.ozToMl(6), milk: 'whole' });
        add('diaper', at(day, 7, 5) + j(5), { kind: 'wet' });
        meal(at(day, 7, 25) + j(8), 'Breakfast'); meal(at(day, 9, 45) + j(10), 'Snack');
        add('diaper', at(day, 10, 0) + j(10), { kind: 'wet' });
        meal(at(day, 12, 0) + j(10), 'Lunch');
        add('diaper', at(day, 12, 35) + j(8), { kind: 'dirty' });
        var ns = at(day, 12, 45) + j(10); add('sleep', ns, { where: 'Crib' }, ns + (95 + Math.round(r() * 30)) * MIN);
        add('diaper', at(day, 14, 40) + j(8), { kind: 'wet' });
        meal(at(day, 15, 15) + j(10), 'Snack'); meal(at(day, 17, 45) + j(10), 'Dinner');
        add('diaper', at(day, 17, 10) + j(8), { kind: 'wet' });
        add('bottle', at(day, 19, 15) + j(6), { ml: U.ozToMl(6), milk: 'whole' });
        add('diaper', at(day, 19, 30) + j(5), { kind: 'wet' });
      } else {
        add('sleep', at(day - DAY, 20, 0) + j(10), { where: 'Bed' }, at(day, 6, 50) + j(15));
        meal(at(day, 7, 15) + j(8), 'Breakfast'); meal(at(day, 12, 0) + j(10), 'Lunch');
        if (k % 2 === 0) { var ps = at(day, 13, 0) + j(10); add('sleep', ps, { where: 'Bed' }, ps + (60 + Math.round(r() * 25)) * MIN); }
        meal(at(day, 15, 30) + j(10), 'Snack'); meal(at(day, 17, 50) + j(10), 'Dinner');
      }
    }
    add('sleep', at(d0, kind === 'toddler' ? 19 : 20, kind === 'toddler' ? 45 : 0) + j(8), { where: kind === 'toddler' ? 'Crib' : 'Bed' }, at(d0 + DAY, 6, 45));
    return { logs: logs, running: running };
  }
  function growthFor(b, z0, z1) {
    var G = P.G, ageM = F.months(b.birth), out = [], r = P.rng(b.color * 97);
    var AGES = [0, 1, 2, 4, 6, 9, 12, 15, 18, 24, 30, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168];
    AGES.filter(function (m) { return m <= ageM - .15; }).forEach(function (m, i) {
      var z = z0 + (z1 - z0) * Math.min(1, m / 24), jit = function () { return 1 + (r() - .5) * .012; };
      out.push({ id: 'g' + b.id + i, t: b.birth + m * MO + (m ? Math.round(r() * 5) * DAY : 0), g: Math.round(G.atZ(b.sex, 'w', m, z) * 1000 * jit()), cm: +(G.atZ(b.sex, 'l', m, z) * jit()).toFixed(1), head: m <= 36 ? +(G.atZ(b.sex, 'h', m, z) * jit()).toFixed(1) : null });
    });
    return out;
  }
  function vaxFor(b, skip) {
    var ageM = F.months(b.birth), out = {};
    P.VAX.forEach(function (g) { if (g.m > ageM - .3 || skip.indexOf(g.m) > -1) return; g.list.forEach(function (v) { out[v[0]] = b.birth + g.m * MO + (v[0] === 'rsv' ? DAY : 4 * DAY); }); });
    return out;
  }
  P.bigFamily = function () {
    var keep = { theme: P.st.theme, units: P.st.units, plus: P.st.plus, auto3: P.st.auto3, offline: P.st.offline };
    P.reset({ route: 'today' });
    var st = P.st, n = P.now(), d0 = P.mid(n);
    Object.assign(st, keep);
    var D = [
      ['leo', 'Leo', 'boy', 128, 'baby', 1, { early: 4, twin: 't1', feeding: 'both' }, [-1.6, -.4], [4]],
      ['ava', 'Ava', 'girl', 128, 'baby', 2, { early: 4, twin: 't1', feeding: 'both' }, [-1.3, -.6], [4]],
      ['noah', 'Noah', 'boy', 669, 'toddler', 3, { feeding: 'bottle' }, [.4, .7], []],
      ['lily', 'Lily', 'girl', 1218, 'toddler', 4, { twin: 't2', potty: true }, [.1, .2], []],
      ['ivy', 'Ivy', 'girl', 1218, 'toddler', 5, { twin: 't2', potty: true }, [-.5, -.3], []],
      ['sam', 'Sam', 'boy', 1887, 'kid', 6, {}, [1.0, 1.0], []],
      ['emma', 'Emma', 'girl', 2588, 'kid', 7, {}, [0, 0], []],
      ['jack', 'Jack', 'boy', 3380, 'kid', 8, {}, [-.6, -.6], []],
      ['zoe', 'Zoe', 'girl', 4080, 'kid', 9, {}, [.7, .7], [132]],
      ['ben', 'Ben', 'boy', 4990, 'kid', 10, {}, [1.1, 1.1], []]
    ];
    st.babies = D.map(function (x) { return Object.assign({ id: x[0], name: x[1], sex: x[2], birth: P.at(d0 - x[3] * DAY, 3 + x[3] % 9, 10), tracking: x[4], color: x[5], feeding: 'both', early: 0, photo: null }, x[6]); });
    var logs = [], per = {}, timers = {};
    var gl = P.genInfant('leo', { seed: 11 }), ga = P.genInfant('ava', { seed: 23, shift: 9, awake: true });
    gl.logs.concat(ga.logs).forEach(function (l) { if (l.type === 'med') l.d.medId = l.b + '-d'; });
    logs = logs.concat(gl.logs, ga.logs); timers.leo = gl.running; timers.ava = ga.running;
    [['noah', 'toddler', 31], ['lily', 'pre', 41], ['ivy', 'pre', 53]].forEach(function (x) { var g = genBig(x[0], x[1], x[2]); logs = logs.concat(g.logs); timers[x[0]] = g.running; });
    // Sam: an ear infection this week, antibiotic as prescribed
    for (var k = 5; k >= 1; k--) logs.push({ id: P.id(), b: 'sam', type: 'med', t: P.at(d0 - k * DAY, 18, 5), d: { name: 'Amoxicillin', medId: 'sam-amox' }, by: k % 2 ? 'Dan' : 'Sarah' });
    logs.push({ id: P.id(), b: 'sam', type: 'temp', t: P.at(d0 - 5 * DAY, 19, 20), d: { c: 38.6 }, by: 'Dan' });
    logs.push({ id: P.id(), b: 'jack', type: 'note', t: P.at(d0 - 2 * DAY, 16, 30), d: { text: 'Used the inhaler after soccer, per his asthma plan.' }, by: 'Sarah' });
    logs.sort(function (a, c) { return a.t - c.t; });
    st.logs = logs;
    var MEDS = { leo: [{ id: 'leo-d', name: 'Vitamin D drops', how: 'Once a day, as the pediatrician said', remind: '9:00 AM', daily: true }], ava: [{ id: 'ava-d', name: 'Vitamin D drops', how: 'Once a day, as the pediatrician said', remind: '9:00 AM', daily: true }], sam: [{ id: 'sam-amox', name: 'Amoxicillin', how: 'As prescribed for an ear infection — finish the full course', remind: '6:00 PM', daily: true }], jack: [{ id: 'jack-inh', name: 'Albuterol inhaler', how: 'Only as his asthma plan says', remind: null, daily: false }] };
    var MEM = {
      leo: [{ id: 'ml1', t: n - 9 * DAY, title: 'Holding hands', text: 'Leo and Ava fell asleep holding hands.', by: 'Sarah', art: 3, likes: ['Dan', 'Grandma Rose'] }],
      ava: [{ id: 'ma1', t: n - 12 * DAY, title: 'First giggle', text: 'Ava laughed first — Leo looked shocked.', by: 'Dan', art: 2, likes: ['Sarah'] }],
      noah: [{ id: 'mn1', t: n - 120 * DAY, title: 'First steps', text: 'Five steps to the couch, then a big grin.', by: 'Sarah', art: 1, likes: ['Dan', 'Ana'] }],
      sam: [{ id: 'ms1', t: n - 105 * DAY, title: 'First day of kindergarten', text: 'Backpack bigger than him. Didn’t look back once.', by: 'Dan', art: 2, likes: ['Sarah', 'Grandma Rose'] }]
    };
    D.forEach(function (x) {
      var b = st.babies.filter(function (y) { return y.id === x[0]; })[0];
      var kd = P.blankKid();
      kd.growth = growthFor(b, x[7][0], x[7][1]);
      kd.vax = vaxFor(b, x[8]);
      kd.miles = x[0] === 'leo' || x[0] === 'ava' ? { m1: b.birth + 50 * DAY, m3: b.birth + 80 * DAY } : {};
      kd.memories = MEM[x[0]] || [];
      kd.meds = MEDS[x[0]] || [];
      kd.timers = { sleep: timers[x[0]] || null, feed: null, tummy: null };
      per[x[0]] = kd;
    });
    st.per = per; st.cur = 'ava';
    P.PER.forEach(function (k2) { st[k2] = per.ava[k2]; }); delete st.per.ava;
    st.circle = [
      { id: 'u1', name: 'Sarah', role: 'Mom', kind: 'owner', color: 'feeding-soft', you: true, online: true, kids: null },
      { id: 'u2', name: 'Dan', role: 'Dad', kind: 'parent', color: 'sleep-soft', online: true, note: 'logged 20m ago', kids: null },
      { id: 'u3', name: 'Grandma Rose', role: 'Family', kind: 'family', color: 'milestone-soft', note: 'logged 3 feeds today', kids: null, access: { feeding: 'rw', sleep: 'rw', diaper: 'rw', activities: 'rw', health: 'r', journal: 'r', mother: 'none' } },
      { id: 'u5', name: 'Ana', role: 'Nanny', kind: 'nanny', color: 'activity-soft', note: 'weekdays 8 AM – 6 PM', kids: ['noah', 'lily', 'ivy'], access: { feeding: 'rw', sleep: 'rw', diaper: 'rw', activities: 'rw', health: 'r', journal: 'none', mother: 'none' } },
      { id: 'u4', name: 'Jess', role: 'Doula', kind: 'pro', color: 'diaper-soft', ends: n + 60 * DAY, note: 'access until ' + F.short(n + 60 * DAY), kids: ['leo', 'ava'], access: { feeding: 'rw', sleep: 'rw', diaper: 'rw', activities: 'r', health: 'r', journal: 'none', mother: 'r' } }
    ];
    st.invites = []; st.links = [{ id: 'l1', who: 'Dr. Patel (pediatrician)', scope: 'Growth, feeding, vaccines · Leo & Ava', exp: n + 6 * DAY }];
    st.fam = true; st.big = true; st.onboarded = true; st.sampled = true; st.route = 'today';
    P.render('fade');
  };
})();
