/* Views (V3.6): Summary (day / week / month vs the period before), History with filters and
   ranges, and the Night view (how was the night). Free forever; works for one child or many. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, U = P.U, A = P.A, S = P.SCR, T = P.T;
  var MIN = P.MIN, HR = P.HR, DAY = P.DAY;

  /* ---------- Preferences used here (Settings writes them, V3.8) ---------- */
  P.pref = function (k, dflt) { var p = P.st.prefs || {}; return p[k] == null ? dflt : p[k]; };
  function weekStart(t) { var d = new Date(P.mid(t)), ws = P.pref('weekStart', 'sun') === 'mon' ? 1 : 0, back = (d.getDay() - ws + 7) % 7; return P.mid(d.getTime() - back * DAY + 2 * HR); }
  function hm(s) { var p = String(s).split(':'); return [+p[0], +(p[1] || 0)]; }

  /* ---------- Ranges ---------- */
  var RANGES = [['today', 'Today'], ['yesterday', 'Yesterday'], ['thisweek', 'This week'], ['lastweek', 'Last week'], ['d7', 'Last 7 days'], ['d14', 'Last 14 days'], ['d30', 'Last 30 days'], ['custom', 'Custom']];
  P.range = function (key, cf, ct) {
    var n = P.now(), d0 = P.mid(n), ws = weekStart(n), r;
    switch (key) {
      case 'today': r = { from: d0, to: n, len: DAY }; break;
      case 'yesterday': r = { from: d0 - DAY, to: d0, len: DAY }; break;
      case 'thisweek': r = { from: ws, to: n, len: 7 * DAY }; break;
      case 'lastweek': r = { from: P.mid(ws - 6 * DAY), to: ws, len: 7 * DAY }; break;
      case 'd14': r = { from: d0 - 13 * DAY, to: n, len: 14 * DAY }; break;
      case 'd30': r = { from: d0 - 29 * DAY, to: n, len: 30 * DAY }; break;
      case 'all': r = { from: 0, to: n, len: 365 * DAY }; break;
      case 'custom': var a = cf ? dms(cf) : d0 - 6 * DAY, b = ct ? dms(ct) + DAY : n; r = { from: Math.min(a, b - DAY), to: Math.min(n, b), len: Math.max(DAY, b - a) }; break;
      default: r = { from: d0 - 6 * DAY, to: n, len: 7 * DAY };
    }
    r.key = key; r.label = (RANGES.filter(function (x) { return x[0] === key; })[0] || [0, 'Last 7 days'])[1];
    return r;
  };
  function dms(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getTime(); }
  function iso(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ---------- Stats for any span ---------- */
  function stats(from, to, bid) {
    var ls = P.logs(from, to, null, bid), o = { feeds: 0, breastMs: 0, bottleMl: 0, bottles: 0, solids: 0, tube: 0, sleep: 0, night: 0, naps: 0, wet: 0, dirty: 0, pumpMl: 0, pumps: 0, routines: {}, routineN: 0, temps: 0, fever: 0, meds: 0, notes: 0, photos: 0, firsts: 0, any: ls.length };
    ls.forEach(function (l) {
      var d = l.d || {};
      if (l.type === 'breast') { o.feeds++; o.breastMs += (d.L || 0) + (d.R || 0); }
      if (l.type === 'bottle' && !d.topup) { o.feeds++; o.bottles++; }
      if (l.type === 'bottle') o.bottleMl += d.ml || 0;
      if (l.type === 'tube') { o.feeds++; o.tube++; o.bottleMl += d.ml || 0; }
      if (l.type === 'solids') o.solids++;
      if (l.type === 'diaper') { if (d.kind === 'wet' || d.kind === 'both') o.wet++; if (d.kind === 'dirty' || d.kind === 'both') o.dirty++; }
      if (l.type === 'pump') { o.pumps++; o.pumpMl += (d.L || 0) + (d.R || 0); }
      if (l.type === 'activity') { o.routineN++; var nm = d.kind || 'Routine'; o.routines[nm] = o.routines[nm] || { n: 0, ms: 0 }; o.routines[nm].n++; o.routines[nm].ms += d.ms || 0; }
      if (l.type === 'temp') { o.temps++; if (P.isFever && P.isFever(d)) o.fever++; }
      if (l.type === 'med') o.meds++;
      if (l.type === 'milestone') o.firsts++;
      if (d.note || l.type === 'note') o.notes++;
      if (d.photos && d.photos.length) o.photos += d.photos.length;
    });
    var sl = P.logs(from - DAY, to, 'sleep', bid);
    sl.forEach(function (l) { var ms = Math.max(0, Math.min(l.end, to) - Math.max(l.t, from)); o.sleep += ms; if (P.isNight(l)) o.night += ms; else o.naps += ms; });
    o.days = Math.max(1, Math.round((Math.min(to, P.now()) - from) / DAY * 10) / 10);
    return o;
  }
  P.spanStats = stats;

  /* ---------- Summary ---------- */
  function sumSpan(unit, back) {
    var n = P.now(), d0 = P.mid(n), from, to;
    if (unit === 'day') { from = d0 - back * DAY; to = Math.min(n, from + DAY); }
    else if (unit === 'week') { from = P.mid(weekStart(n) - back * 7 * DAY + 2 * HR); to = Math.min(n, P.mid(from + 7 * DAY + 2 * HR)); }
    else { var d = new Date(n); d.setDate(1); d.setHours(0, 0, 0, 0); d.setMonth(d.getMonth() - back); from = d.getTime(); var e = new Date(from); e.setMonth(e.getMonth() + 1); to = Math.min(n, e.getTime()); }
    return { from: from, to: to };
  }
  function spanLabel(unit, sp, back) {
    if (unit === 'day') return back === 0 ? 'Today' : back === 1 ? 'Yesterday' : F.day(sp.from);
    if (unit === 'week') return back === 0 ? 'This week' : back === 1 ? 'Last week' : 'Week of ' + F.short(sp.from);
    var d = new Date(sp.from); return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + (back === 0 ? ' so far' : '');
  }
  function delta(a, b, fmt, unit) {
    if (!b) return '';
    var d = a - b; if (Math.abs(d) < (unit === 'ms' ? 10 * MIN : unit === 'ml' ? 15 : 0.5)) return '<span class="dl eq">same as before</span>';
    return '<span class="dl ' + (d > 0 ? 'up' : 'dn') + '">' + (d > 0 ? '▲ ' : '▼ ') + fmt(Math.abs(d)) + '</span>';
  }
  S.summary = {
    group: 'Everyday', name: 'Summary',
    note: 'Day, week or month at a glance, per kind, compared with the period before (per day, so a short week still compares fairly). One child, or everyone side by side. Free forever.',
    try: ['Switch Day / Week / Month.', 'Tap ‹ to go back one period.', 'With many children, tap Everyone.'],
    render: function () {
      var st = P.st, unit = st.sumU || 'week', back = st.sumB || 0, sp = sumSpan(unit, back), pv = sumSpan(unit, back + 1);
      var many = st.fam && P.kids().length > 1;
      var head = '<div class="body">' + K.nav({ title: 'Summary' }) + K.seg('sumU', [['day', 'Day'], ['week', 'Week'], ['month', 'Month']], unit) +
        '<div class="pernav"><button class="icb" data-a="sumback" data-v="1" aria-label="Earlier">' + ic('back') + '</button><b>' + spanLabel(unit, sp, back) + '<small>' + F.short(sp.from) + (unit === 'day' ? '' : ' – ' + F.short(sp.to - 1)) + '</small></b><button class="icb" data-a="sumback" data-v="-1" aria-label="Later"' + (back === 0 ? ' disabled' : '') + '>' + ic('chevron') + '</button></div>' + K.kidbar();
      if (many) {
        return head + P.kids().map(function (b) {
          var o = stats(sp.from, sp.to, b.id), per = function (v) { return Math.round(v / o.days * 10) / 10; };
          return '<div class="card"><div class="card-h" style="margin-bottom:var(--space-3)">' + K.kidAv(b, 36) + '<span class="t"><b>' + esc(b.name) + '</b><span>' + F.age(b.birth) + '</span></span></div><div class="kpis k4">' +
            '<div><b>' + per(o.feeds) + '</b><span>feeds / day</span></div><div><b>' + F.dur(o.sleep / o.days) + '</b><span>sleep / day</span></div><div><b>' + per(o.wet + o.dirty) + '</b><span>diapers / day</span></div><div><b>' + o.meds + '</b><span>doses</span></div></div></div>';
        }).join('') + '</div>';
      }
      var b = P.baby(), o = stats(sp.from, sp.to), p = stats(pv.from, pv.to), dd = o.days, pd = p.days;
      function pd2(v, dv) { return v / dv; }
      function card(cat, icn, title, big, rows) { return '<div class="card sumc"><div class="card-h">' + K.cat(cat, icn, true) + '<span class="t"><b>' + title + '</b></span><span class="big">' + big + '</span></div><div class="sumrows">' + rows.join('') + '</div></div>'; }
      function r(label, val, dl) { return '<div><span>' + label + '</span><b>' + val + '</b>' + (dl || '') + '</div>'; }
      var perDay = unit !== 'day', pdTxt = perDay ? ' / day' : '';
      var out = head;
      if (!o.any && !o.sleep) return out + '<div class="card empty"><b>Nothing logged ' + (unit === 'day' ? 'this day' : 'in this ' + unit) + '</b>Logs show up here as you add them.</div></div>';
      out += card('feeding', 'heart', 'Feeding', (perDay ? Math.round(o.feeds / dd * 10) / 10 : o.feeds) + '<small>' + (perDay ? ' / day' : ' feeds') + '</small>', [
        r('Breastfeeding', F.dur(o.breastMs / (perDay ? dd : 1)) + pdTxt, delta(o.breastMs / dd, pd2(p.breastMs, pd), F.dur, 'ms')),
        r('Bottles & tube', U.vol(o.bottleMl / (perDay ? dd : 1)) + pdTxt, delta(o.bottleMl / dd, pd2(p.bottleMl, pd), U.vol, 'ml')),
        o.solids ? r('Solid meals', o.solids, '') : ''
      ]);
      out += card('sleep', 'moon', 'Sleep', F.dur(o.sleep / (perDay ? dd : 1)) + '<small>' + pdTxt + '</small>', [
        r('Night', F.dur(o.night / (perDay ? dd : 1)) + pdTxt, delta(o.night / dd, pd2(p.night, pd), F.dur, 'ms')),
        r('Naps', F.dur(o.naps / (perDay ? dd : 1)) + pdTxt, delta(o.naps / dd, pd2(p.naps, pd), F.dur, 'ms'))
      ]);
      if (P.tracking(b) !== 'kid' && !b.potty) out += card('diaper', 'diaper', 'Diapers', Math.round((o.wet + o.dirty) / (perDay ? dd : 1) * 10) / 10 + '<small>' + pdTxt + '</small>', [
        r('Wet', Math.round(o.wet / (perDay ? dd : 1) * 10) / 10 + pdTxt, delta(o.wet / dd, pd2(p.wet, pd), function (x) { return Math.round(x * 10) / 10; })),
        r('Dirty', Math.round(o.dirty / (perDay ? dd : 1) * 10) / 10 + pdTxt, delta(o.dirty / dd, pd2(p.dirty, pd), function (x) { return Math.round(x * 10) / 10; }))
      ]);
      if (o.pumps) out += card('pumping', 'pump', 'Pumping', U.vol(o.pumpMl), [r('Sessions', o.pumps, '')]);
      var rk = Object.keys(o.routines);
      if (rk.length) out += card('activity', 'sun', 'Routines', o.routineN + '<small> logged</small>', rk.map(function (k) { var x = o.routines[k]; return r(esc(k), x.n + '×' + (x.ms ? ' · ' + F.dur(x.ms) : ''), ''); }));
      if (o.temps || o.meds) out += card('health', 'pill', 'Health', (o.temps + o.meds) + '<small> logs</small>', [o.temps ? r('Temperatures', o.temps + (o.fever ? ' · ' + o.fever + ' in fever range' : ''), '') : '', o.meds ? r('Doses given', o.meds, '') : '']);
      if (o.firsts || o.notes || o.photos) out += card('milestone', 'star', 'Memories', o.firsts + o.notes + o.photos + '', [o.firsts ? r('Firsts & milestones', o.firsts, '') : '', o.notes ? r('Notes', o.notes, '') : '', o.photos ? r('Photos', o.photos, '') : '']);
      return out + '<p class="fine">Compared per day with the ' + (unit === 'month' ? 'month' : unit) + ' before. ' + (P.st.plus ? '' : 'Plus adds long-range trends and a weekly report.') + '</p></div>';
    }
  };
  A.sumback = function (v) { var st = P.st; st.sumB = Math.max(0, (st.sumB || 0) + +v); P.render(); };
  var prevSet = A.set;
  A.set = function (v, el) { if (v.indexOf('sumU=') === 0) P.st.sumB = 0; prevSet(v, el); };

  /* ---------- History with filters ---------- */
  var KINDS = [['feeding', 'Feeding'], ['sleep', 'Sleep'], ['diaper', 'Diapers'], ['pumping', 'Pumping'], ['health', 'Health'], ['activity', 'Routines'], ['note', 'Notes'], ['milestone', 'Firsts'], ['growth', 'Growth']];
  function hf() { var st = P.st; st.hf = st.hf || { range: 'd7', kinds: [], by: '', photo: false, note: false, kid: '' }; return st.hf; }
  S.history = {
    group: 'Everyday', name: 'History',
    note: 'Every log, newest first, with the day’s totals. Filter by range (today, yesterday, this week, last week, 7 / 14 / 30 days, custom), by kind, by who logged it, by child, and by notes or photos — and search the notes. Week start follows Settings.',
    try: ['Pick “Last week”, then Feeding only.', 'Tap “Has photo”.', 'Search the notes for “green”.'],
    render: function () {
      var st = P.st, f = hf(), rg = P.range(f.range, f.cf, f.ct), many = P.kids().length > 1, q = (st.__hq || '').trim().toLowerCase();
      var kids = many && st.fam ? (f.kid ? [f.kid] : P.kids().map(function (b) { return b.id; })) : [st.cur];
      var all = []; kids.forEach(function (bid) { all = all.concat(P.logs(rg.from, rg.to, null, bid)); });
      var people = {}; all.forEach(function (l) { people[l.by] = 1; });
      var ls = all.filter(function (l) {
        var d = l.d || {};
        if (f.kinds.length && f.kinds.indexOf(T[l.type].cat === 'pumping' ? 'pumping' : T[l.type].cat) < 0) return false;
        if (f.by && l.by !== f.by) return false;
        if (f.photo && !(d.photos && d.photos.length)) return false;
        if (f.note && !(d.note || l.type === 'note')) return false;
        if (q && (P.title(l) + ' ' + P.detail(l) + ' ' + (d.note || '') + ' ' + (d.text || '')).replace(/<[^>]+>/g, '').toLowerCase().indexOf(q) < 0) return false;
        return true;
      }).sort(function (a, c) { return c.t - a.t; });
      var nf = f.kinds.length + (f.by ? 1 : 0) + (f.photo ? 1 : 0) + (f.note ? 1 : 0) + (f.kid ? 1 : 0);
      var out = '', byDay = {}, order = [];
      ls.slice(0, 400).forEach(function (l) { var d = P.mid(l.t); if (!byDay[d]) { byDay[d] = []; order.push(d); } byDay[d].push(l); });
      order.forEach(function (d) {
        var dl = byDay[d], feeds = dl.filter(function (l) { return (l.type === 'breast' || l.type === 'bottle' || l.type === 'tube') && !l.d.topup; }).length, di = dl.filter(function (l) { return l.type === 'diaper'; }).length;
        out += '<div class="over" style="display:block">' + F.day(d) + ' <span style="font-weight:400">· ' + dl.length + ' logs' + (feeds ? ' · ' + feeds + ' feeds' : '') + (di ? ' · ' + di + ' diapers' : '') + (nf || q ? '' : ' · ' + F.dur(P.sleepMs(d, Math.min(d + DAY, P.now()), kids.length === 1 ? kids[0] : null)) + ' sleep') + '</span></div><div class="tl">' + dl.map(function (l) { return many && st.fam && !f.kid ? P.tlItem(l).replace('<b>', '<b><i class="kidtag">' + esc(P.baby(l.b).name) + '</i>') : P.tlItem(l); }).join('') + '</div>';
      });
      return '<div class="body">' + K.nav({ title: 'History' }) +
        '<div class="hsearch">' + ic('search') + '<input class="inp" data-in="__hq" data-rerender placeholder="Search notes, foods, medicines…" value="' + esc(st.__hq || '') + '" aria-label="Search"></div>' +
        '<div class="pillscroll" data-drag>' + K.pills('hf.range', RANGES, f.range) + '</div>' +
        (f.range === 'custom' ? '<div class="inrow" style="margin-bottom:var(--space-3)"><input type="date" class="inp" data-in="hf.cf" data-rerender value="' + esc(f.cf || iso(P.now() - 6 * DAY)) + '" aria-label="From"><input type="date" class="inp" data-in="hf.ct" data-rerender value="' + esc(f.ct || iso(P.now())) + '" aria-label="To"></div>' : '') +
        '<div class="pillscroll fchips" data-drag><div class="ab-pills">' +
        KINDS.map(function (k) { var on = f.kinds.indexOf(k[0]) >= 0; return '<button class="ab-pill' + (on ? ' on' : '') + '" data-a="hfkind" data-v="' + k[0] + '">' + k[1] + '</button>'; }).join('') +
        '<button class="ab-pill' + (f.photo ? ' on' : '') + '" data-a="toggle" data-v="hf.photo">' + ic('camera') + ' Has photo</button><button class="ab-pill' + (f.note ? ' on' : '') + '" data-a="toggle" data-v="hf.note">' + ic('note') + ' Has note</button></div></div>' +
        '<div class="pillscroll fchips" data-drag><div class="ab-pills">' + '<span class="fl">Logged by</span>' + ['', st.user.name].concat(Object.keys(people).filter(function (p) { return p !== st.user.name; })).map(function (p) { return '<button class="ab-pill' + (f.by === p ? ' on' : '') + '" data-a="set" data-v="hf.by=' + esc(p) + '">' + (p === '' ? 'Anyone' : p === st.user.name ? 'You' : esc(p)) + '</button>'; }).join('') + '</div></div>' +
        (many && st.fam ? '<div class="pillscroll fchips" data-drag><div class="ab-pills"><span class="fl">Child</span><button class="ab-pill' + (!f.kid ? ' on' : '') + '" data-a="set" data-v="hf.kid=">Everyone</button>' + P.kids().map(function (b) { return '<button class="ab-pill' + (f.kid === b.id ? ' on' : '') + '" data-a="set" data-v="hf.kid=' + b.id + '">' + esc(b.name) + '</button>'; }).join('') + '</div></div>' : '') +
        '<div class="hcount"><span>' + ls.length + ' log' + (ls.length === 1 ? '' : 's') + ' · ' + rg.label.toLowerCase() + (many && !st.fam ? ' · ' + esc(P.baby().name) : '') + '</span>' + (nf || q ? '<button class="linkbtn" data-a="hfclear">Clear filters</button>' : '') + '</div>' +
        (out || '<div class="empty"><b>Nothing matches</b>Try a longer range or fewer filters.</div>') + (ls.length > 400 ? '<p class="fine">Showing the newest 400. Narrow the range to see more.</p>' : '') + '</div>';
    }
  };
  A.hfkind = function (v) { var f = hf(), i = f.kinds.indexOf(v); if (i >= 0) f.kinds.splice(i, 1); else f.kinds.push(v); P.render(); };
  A.hfclear = function () { var f = hf(); f.kinds = []; f.by = ''; f.photo = false; f.note = false; f.kid = ''; P.st.__hq = ''; P.render(); };

  /* ---------- Night view ---------- */
  function nightWin(back) {
    var s = hm(P.pref('nightStart', '19:00')), e = hm(P.pref('nightEnd', '07:00')), n = P.now(), d0 = P.mid(n);
    var endToday = P.at(d0, e[0], e[1]), lastEnd = n >= endToday ? endToday : endToday - DAY;
    var end = lastEnd - back * DAY, start = P.at(P.mid(end - DAY + 2 * HR), s[0], s[1]);
    if (start >= end) start -= DAY;
    return { from: start, to: end, live: back === 0 && n < end };
  }
  function nightStats(w, bid) {
    var to = Math.min(w.to, P.now()), segs = P.logs(w.from - DAY, to, 'sleep', bid).filter(function (l) { return l.end > w.from && l.t < to; }).map(function (l) { return { a: Math.max(l.t, w.from), b: Math.min(l.end, to) }; }).sort(function (x, y) { return x.a - y.a; });
    var run = P.st.timers.sleep && (!bid || P.st.timers.sleep.b === bid) ? P.st.timers.sleep : null;
    if (run && run.start < to) segs.push({ a: Math.max(run.start, w.from), b: to, live: true });
    var total = 0, longest = 0, wakings = 0;
    segs.forEach(function (s, i) { total += s.b - s.a; longest = Math.max(longest, s.b - s.a); if (i > 0 && s.a - segs[i - 1].b > 5 * MIN) wakings++; });
    var feeds = P.logs(w.from, to, 'feed', bid), dia = P.logs(w.from, to, 'diaper', bid);
    return { segs: segs, total: total, longest: longest, wakings: wakings, feeds: feeds, diapers: dia, bed: segs.length ? segs[0].a : null, up: segs.length && !segs[segs.length - 1].live ? segs[segs.length - 1].b : null };
  }
  P.nightStats = function (back, bid) { return nightStats(nightWin(back || 0), bid); };
  function band(w, ns) {
    var span = w.to - w.from, pc = function (t) { return Math.max(0, Math.min(100, (t - w.from) / span * 100)); };
    var hrs = []; for (var t = w.from; t <= w.to + 1; t += 2 * HR) hrs.push('<span style="left:' + pc(t) + '%">' + F.hm(t).replace(':00', '') + '</span>');
    return '<div class="nband"><div class="ntrack">' + ns.segs.map(function (s) { return '<i class="nsl' + (s.live ? ' live' : '') + '" style="left:' + pc(s.a) + '%;width:' + Math.max(.8, pc(s.b) - pc(s.a)) + '%"></i>'; }).join('') +
      ns.feeds.map(function (l) { return '<b class="nmk nf" style="left:' + pc(l.t) + '%" title="Feed ' + F.time(l.t) + '"></b>'; }).join('') +
      ns.diapers.map(function (l) { return '<b class="nmk nd2" style="left:' + pc(l.t) + '%" title="Diaper ' + F.time(l.t) + '"></b>'; }).join('') + '</div><div class="nhrs">' + hrs.join('') + '</div></div>';
  }
  S.night = {
    group: 'Everyday', name: 'Night',
    note: 'How was the night: the night window (7 PM – 7 AM by default, set in Settings) as one band — sleep, wakings, night feeds and diapers — with the longest stretch and the last 7 nights. Each morning Today shows a one-line night summary that opens this view.',
    try: ['Tap ‹ to see the night before.', 'Change the night window in Settings → Time & date.'],
    render: function () {
      var st = P.st, back = st.nightB || 0, w = nightWin(back), ns = nightStats(w), b = P.baby();
      var seven = []; for (var k = 6; k >= 0; k--) { var wk = nightWin(k), sk = nightStats(wk); seven.push({ w: wk, s: sk, k: k }); }
      var maxL = Math.max.apply(null, seven.map(function (x) { return x.s.total; }).concat([8 * HR]));
      return '<div class="body">' + K.nav({ title: 'Night' }) + K.kidbar() +
        '<div class="pernav"><button class="icb" data-a="nightback" data-v="1" aria-label="Night before">' + ic('back') + '</button><b>' + (back === 0 ? (w.live ? 'Tonight so far' : 'Last night') : 'Night of ' + F.wd(w.from) + ' ' + F.short(w.from)) + '<small>' + F.time(w.from) + ' – ' + F.time(w.to) + '</small></b><button class="icb" data-a="nightback" data-v="-1" aria-label="Next night"' + (back === 0 ? ' disabled' : '') + '>' + ic('chevron') + '</button></div>' +
        '<div class="card nightc">' + band(w, ns) + '<div class="legend"><span><i style="background:var(--sleep)"></i>Asleep</span><span><i style="background:var(--feeding)"></i>Feed</span><span><i style="background:var(--diaper)"></i>Diaper</span></div></div>' +
        '<div class="kpis k4"><div><b>' + F.dur(ns.total) + '</b><span>asleep</span></div><div><b>' + F.dur(ns.longest) + '</b><span>longest stretch</span></div><div><b>' + ns.wakings + '</b><span>waking' + (ns.wakings === 1 ? '' : 's') + '</span></div><div><b>' + ns.feeds.length + '</b><span>night feed' + (ns.feeds.length === 1 ? '' : 's') + '</span></div></div>' +
        (ns.bed || ns.up ? '<div class="card" style="display:flex;justify-content:space-around;text-align:center"><div><span class="sub" style="margin:0">Asleep</span><b style="display:block;font:600 18px/24px var(--font-sans)">' + (ns.bed ? F.time(ns.bed) : '—') + '</b></div><div><span class="sub" style="margin:0">Up for the day</span><b style="display:block;font:600 18px/24px var(--font-sans)">' + (ns.up ? F.time(ns.up) : '—') + '</b></div></div>' : '') +
        '<div class="over">Last 7 nights</div><div class="card"><div class="n7">' + seven.map(function (x) { return '<button data-a="nightgo" data-v="' + x.k + '" class="' + (x.k === back ? 'on' : '') + '" aria-label="' + F.short(x.w.from) + '"><span class="n7b"><i style="height:' + Math.max(2, x.s.total / maxL * 100) + '%"></i><em style="height:' + Math.max(0, x.s.longest / maxL * 100) + '%"></em></span><small>' + F.wd(x.w.from).slice(0, 2) + '</small></button>'; }).join('') + '</div><div class="legend"><span><i style="background:color-mix(in srgb, var(--sleep) 40%, var(--surface-1))"></i>Asleep</span><span><i style="background:var(--sleep)"></i>Longest stretch</span></div></div>' +
        '<p class="fine">Night wakings are gaps of more than 5 minutes between sleeps. Every baby wakes at night — it’s normal, especially in the first months.</p></div>';
    }
  };
  A.nightback = function (v) { P.st.nightB = Math.max(0, Math.min(13, (P.st.nightB || 0) + +v)); P.render(); };
  A.nightgo = function (v) { P.st.nightB = +v; P.render(); };
  /* "How was the night" on Today, mornings only */
  P.morningCard = function () {
    var h = new Date(P.now()).getHours(), b = P.baby(); if (h < 5 || h >= 12 || P.tracking(b) === 'kid') return '';
    var ns = P.nightStats(0, b.id); if (!ns.total) return '';
    return '<button class="card hide-late nightsum" data-go="night"><span class="card-h">' + K.cat('sleep', 'moon') + '<span class="t"><b>Last night · ' + F.dur(ns.total) + ' asleep</b><span>Longest stretch ' + F.dur(ns.longest) + ' · ' + ns.wakings + ' waking' + (ns.wakings === 1 ? '' : 's') + ' · ' + ns.feeds.length + ' feed' + (ns.feeds.length === 1 ? '' : 's') + '</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span></button>';
  };

  /* ---------- Export (V3.7): CSV for spreadsheets, PDF for the pediatrician ---------- */
  function csvCell(v) { v = String(v == null ? '' : v).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"'); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function ex() { var st = P.st; st.ex = st.ex || { range: 'd30', what: 'logs', fmt: 'csv', kid: st.cur }; return st.ex; }
  function exportRows(e) {
    var b = P.baby(e.kid), rows;
    if (e.what === 'growth') {
      rows = [['Date', 'Age', 'Weight', P.lenLabel(b), 'Head', 'Weight percentile', 'Where']];
      P.kid(b.id).growth.forEach(function (g) { var pc = P.G.pct(b.sex, 'w', P.G.age(b, g.t), g.g / 1000); rows.push([F.date(g.t), P.G.ageAt(b, g.t), U.w(g.g), g.cm ? U.len(g.cm) : '', g.head ? U.len(g.head) : '', pc ? P.G.ord(pc) : '', g.where || '']); });
      return rows;
    }
    if (e.what === 'health') {
      rows = [['Date', 'Time', 'Kind', 'Item', 'Details', 'Note', 'Logged by']];
      var vx = P.kid(b.id).vax || {}, vd = P.kid(b.id).vaxd || {};
      (P.VAX || []).forEach(function (g) { g.list.forEach(function (v) { if (vx[v[0]]) rows.push([F.date(vx[v[0]]), '', 'Vaccine', v[1], [vd[v[0]] && vd[v[0]].clinic, vd[v[0]] && vd[v[0]].lot ? 'lot ' + vd[v[0]].lot : '', vd[v[0]] && vd[v[0]].react && vd[v[0]].react !== 'None' ? vd[v[0]].react : ''].filter(Boolean).join(' · '), '', '']); }); });
      (P.kid(b.id).visits || []).filter(function (v) { return v.status === 'done'; }).sort(function (a, c) { return a.t - c.t; }).forEach(function (v) { rows.push([F.date(v.t), F.time(v.t), 'Doctor visit', P.visitTitle(v), [v.doctor, v.clinic, v.who && v.who.length ? 'with ' + v.who.join(' & ') : ''].filter(Boolean).join(' · '), v.said || '', v.by || '']); });
      P.logs(0, Infinity, null, b.id).filter(function (l) { return l.type === 'med' || l.type === 'temp'; }).forEach(function (l) { rows.push([F.date(l.t), F.time(l.t), l.type === 'med' ? 'Dose given' : 'Temperature', P.title(l), P.detail(l), (l.d && l.d.note) || '', l.by]); });
      return rows;
    }
    var rg = P.range(e.range, e.cf, e.ct);
    rows = [['Date', 'Time', 'End', 'Child', 'Kind', 'Summary', 'Details', 'Note', 'Logged by', 'Photos']];
    P.logs(rg.from, rg.to, null, b.id).forEach(function (l) { rows.push([F.date(l.t), F.time(l.t), l.end ? F.time(l.end) : '', b.name, P.T[l.type].label, P.title(l), P.detail(l), (l.d && l.d.note) || (l.type === 'note' ? l.d.text : ''), l.by, (l.d && l.d.photos || []).length || '']); });
    return rows;
  }
  S.export = {
    group: 'Settings', name: 'Export',
    note: 'Your data is yours: every log, growth and health record as a CSV for a spreadsheet (a real file in this prototype), or a PDF to hand the pediatrician. Units follow Settings. Free forever.',
    try: ['Pick Growth, then Download CSV.', 'Switch to PDF.'],
    render: function () {
      var st = P.st, e = ex(), b = P.baby(e.kid), rows = exportRows(e);
      return '<div class="body">' + K.nav({ title: 'Export' }) +
        (P.kids().length > 1 ? '<div class="fld"><label>Child</label><div class="pillscroll" data-drag>' + K.pills('ex.kid', P.kids().map(function (k) { return [k.id, esc(k.name)]; }), e.kid) + '</div></div>' : '') +
        '<div class="fld"><label>What</label>' + K.seg('ex.what', [['logs', 'Daily logs'], ['growth', 'Growth'], ['health', 'Health']], e.what) + '</div>' +
        (e.what === 'logs' ? '<div class="fld"><label>Range</label><div class="pillscroll" data-drag>' + K.pills('ex.range', RANGES.filter(function (r) { return r[0] !== 'today'; }).concat([['all', 'Everything']]), e.range) + '</div></div>' + (e.range === 'custom' ? '<div class="inrow" style="margin-bottom:var(--space-4)"><input type="date" class="inp" data-in="ex.cf" data-rerender value="' + esc(e.cf || iso(P.now() - 29 * DAY)) + '" aria-label="From"><input type="date" class="inp" data-in="ex.ct" data-rerender value="' + esc(e.ct || iso(P.now())) + '" aria-label="To"></div>' : '') : '') +
        '<div class="fld"><label>Format</label>' + K.seg('ex.fmt', [['csv', 'CSV · spreadsheet'], ['pdf', 'PDF · for the doctor']], e.fmt) + '</div>' +
        '<div class="over">Preview<span style="font-weight:500;color:var(--ink-tertiary)">' + (rows.length - 1) + ' row' + (rows.length === 2 ? '' : 's') + '</span></div>' +
        (e.fmt === 'csv' ? '<pre class="csvp">' + esc(rows.slice(0, 7).map(function (r) { return r.map(csvCell).join(','); }).join('\n')) + (rows.length > 7 ? '\n…' : '') + '</pre>' :
          '<div class="pdfp"><b>' + esc(b.name) + ' · ' + { logs: 'Daily logs', growth: 'Growth', health: 'Health record' }[e.what] + '</b><small>' + F.date(P.now()) + ' · ' + (U.us() ? 'US units' : 'Metric') + '</small><table>' + rows.slice(0, 6).map(function (r, i) { return '<tr>' + r.slice(0, 4).map(function (c) { return (i ? '<td>' : '<th>') + esc(String(c).replace(/<[^>]+>/g, '')) + (i ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table><i>Logged by parents and caregivers. Not a medical record.</i></div>') +
        K.btn(ic('download') + (e.fmt === 'csv' ? ' Download CSV' : ' Share PDF'), 'data-a="exportgo"') +
        '<p class="fine">Photos stay in the app. Exports never include your Care Circle’s contact details.</p></div>';
    }
  };
  A.exportgo = function () {
    var e = ex(), b = P.baby(e.kid), rows = exportRows(e);
    if (e.range === 'all' && e.what === 'logs') { var keep = e.range; e.range = 'custom'; e.cf = iso(b.birth); e.ct = iso(P.now()); rows = exportRows(e); e.range = keep; }
    if (e.fmt === 'pdf') { P.toast('In the app this makes a PDF and opens the share sheet'); P.render(); return; }
    var csv = rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n'), name = (b.name + '-' + e.what + '-' + iso(P.now()) + '.csv').toLowerCase().replace(/\s+/g, '-');
    try { var url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); P.toast('Saved ' + name + ' · ' + (rows.length - 1) + ' rows'); }
    catch (err) { P.toast('This browser blocked the download'); }
    P.render();
  };

  /* Entry points on Insights */
  P.viewLinks = function () { return '<div class="vlinks"><button data-go="night">' + ic('moon') + 'Night</button><button data-go="summary">' + ic('chart') + 'Summary</button><button data-go="history">' + ic('calendar') + 'History</button></div>'; };
})();
