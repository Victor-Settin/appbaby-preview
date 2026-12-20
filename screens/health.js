/* Health record: growth (WHO curves), vaccines (CDC schedule), medicines, appointments,
   doctor report, and the parent's own recovery. Never doses, never diagnoses. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, U = P.U, A = P.A, S = P.SCR, SH = P.SH;
  var MIN = P.MIN, HR = P.HR, DAY = P.DAY, MO = DAY * 30.4375;

  /* Growth references [P3, P50, P97] by age in months: WHO 0–24 months, CDC 2–15 years.
     Approximate values for the prototype; the app ships the official LMS tables. */
  var AG = [0, 1, 2, 3, 4, 5, 6, 9, 12, 18, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180];
  var REF = {
    girl: { w: [[2.4, 3.2, 4.2], [3.2, 4.2, 5.4], [4.0, 5.1, 6.5], [4.6, 5.8, 7.4], [5.1, 6.4, 8.1], [5.5, 6.9, 8.7], [5.8, 7.3, 9.2], [6.6, 8.2, 10.2], [7.3, 8.9, 11.1], [8.4, 10.2, 12.7], [9.4, 11.5, 14.4], [11.2, 13.9, 17.6], [12.7, 16.1, 20.9], [14.0, 18.2, 24.0], [15.6, 20.2, 27.5], [17.0, 22.4, 31.5], [18.6, 25.0, 36.5], [20.3, 28.2, 42.0], [22.3, 31.9, 48.0], [24.6, 36.0, 54.0], [27.2, 40.5, 60.0], [30.0, 44.6, 65.0], [32.6, 48.0, 69.0], [34.7, 50.5, 72.0]],
      l: [[45.6, 49.1, 52.7], [50.0, 53.7, 57.4], [53.2, 57.1, 60.9], [55.8, 59.8, 63.8], [58.0, 62.1, 66.2], [59.9, 64.0, 68.2], [61.5, 65.7, 70.0], [66.1, 70.1, 74.1], [69.2, 74.0, 78.9], [74.9, 80.7, 86.5], [80.0, 86.4, 92.9], [87.4, 95.1, 102.7], [94.1, 102.7, 111.3], [99.9, 109.4, 118.9], [106.0, 115.5, 125.0], [111.0, 121.5, 132.0], [116.0, 127.5, 138.5], [121.0, 133.0, 145.0], [126.0, 138.5, 151.0], [131.0, 144.5, 158.0], [137.0, 151.0, 164.0], [143.0, 156.5, 168.5], [147.0, 160.0, 171.0], [149.0, 161.5, 173.0]],
      h: [[31.7, 33.9, 36.1], [34.3, 36.5, 38.8], [36.0, 38.3, 40.5], [37.2, 39.5, 41.9], [38.2, 40.6, 43.0], [39.0, 41.5, 43.9], [39.7, 42.2, 44.6], [41.2, 43.5, 45.8], [42.2, 44.9, 47.4], [43.6, 46.2, 48.8], [44.6, 47.2, 49.8], [45.7, 48.3, 50.9]] },
    boy: { w: [[2.5, 3.3, 4.4], [3.4, 4.5, 5.8], [4.4, 5.6, 7.1], [5.1, 6.4, 8.0], [5.6, 7.0, 8.7], [6.1, 7.5, 9.3], [6.4, 7.9, 9.8], [7.1, 8.9, 11.0], [7.8, 9.6, 11.8], [9.0, 10.9, 13.5], [10.0, 12.2, 15.1], [11.6, 14.3, 17.8], [13.0, 16.3, 20.7], [14.4, 18.3, 23.6], [16.0, 20.7, 27.0], [17.6, 23.0, 31.0], [19.3, 25.6, 35.5], [21.0, 28.6, 40.5], [22.9, 31.9, 46.0], [25.0, 35.6, 52.0], [27.5, 39.9, 58.5], [30.5, 45.3, 65.0], [34.5, 50.8, 71.0], [39.0, 56.0, 77.0]],
      l: [[46.3, 49.9, 53.4], [51.1, 54.7, 58.4], [54.7, 58.4, 62.2], [57.6, 61.4, 65.3], [60.0, 63.9, 67.8], [61.9, 65.9, 69.9], [63.6, 67.6, 71.6], [67.7, 72.0, 76.2], [71.0, 75.7, 80.5], [76.9, 82.3, 87.7], [81.7, 87.8, 93.9], [88.7, 96.1, 103.5], [94.9, 103.3, 111.7], [100.7, 110.0, 119.2], [106.5, 116.0, 126.0], [112.0, 122.0, 132.5], [117.0, 128.0, 139.0], [122.0, 133.5, 145.0], [126.5, 138.5, 150.5], [130.5, 143.5, 156.5], [135.0, 149.0, 163.0], [140.0, 156.0, 171.0], [146.0, 163.5, 178.0], [152.0, 169.5, 183.0]],
      h: [[32.1, 34.5, 36.9], [35.1, 37.3, 39.5], [36.9, 39.1, 41.3], [38.1, 40.5, 42.7], [39.2, 41.6, 43.9], [40.1, 42.6, 44.8], [40.9, 43.3, 45.6], [42.2, 44.5, 46.9], [43.5, 46.1, 48.6], [44.7, 47.4, 50.0], [45.5, 48.3, 51.0], [46.6, 49.5, 52.3]] }
  };
  function refMax(kind) { return AG[REF.girl[kind].length - 1]; }
  function ref(sex, kind, m) {
    var t = REF[sex === 'boy' ? 'boy' : 'girl'][kind], mx = t.length - 1, mm = Math.max(0, Math.min(AG[mx], m)), i = 0;
    while (i < mx - 1 && AG[i + 1] <= mm) i++;
    var f = (mm - AG[i]) / (AG[i + 1] - AG[i]);
    return [0, 1, 2].map(function (k) { return t[i][k] + (t[i + 1][k] - t[i][k]) * f; });
  }
  function pct(sex, kind, m, v) { if (v == null || m > refMax(kind)) return null; var r = ref(sex, kind, m), z = v >= r[1] ? (v - r[1]) / (r[2] - r[1]) * 1.88 : (v - r[1]) / (r[1] - r[0]) * 1.88; var p = 1 / (1 + Math.exp(-1.702 * z)); return Math.max(1, Math.min(99, Math.round(p * 100))); }
  /* A value on a given z-score track (used to make plausible sample children) */
  function atZ(sex, kind, m, z) { var r = ref(sex, kind, m); return z >= 0 ? r[1] + z / 1.88 * (r[2] - r[1]) : r[1] + z / 1.88 * (r[1] - r[0]); }
  function val(g, kind) { return kind === 'w' ? g.g / 1000 : kind === 'l' ? g.cm : g.head; }
  function show(v, kind) { return kind === 'w' ? U.w(v * 1000) : U.len(v); }
  function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  /* Growth age: adjusted for babies born early, until age 2 (as WHO charts are read) */
  function gAge(b, t) { var m = (t - b.birth) / MO; if (b.early && m < 24) m = Math.max(0, m - b.early * 7 * DAY / MO); return m; }
  function ageAt(b, t) { var m = (t - b.birth) / MO; return m < 0.25 ? 'Birth' : m < 24 ? Math.round(m) + ' mo' : (Math.round(m / 6) / 2) + ' yr'; }
  P.growthPct = function (bid) { var b = P.baby(bid), gs = P.kid(b.id).growth, g = gs[gs.length - 1]; return g ? pct(b.sex, 'w', gAge(b, g.t), g.g / 1000) : null; };
  P.G = { age: gAge, ref: ref, pct: pct, atZ: atZ, val: val, show: show, ord: ord, ageAt: ageAt, refMax: refMax, MO: MO };
  P.lenLabel = function (b) { return F.months((b || P.baby()).birth) < 24 ? 'Length' : 'Height'; };

  /* One chart for one child (with the percentile band) or several (one line each, by age) */
  function chart(kind, kids, cap) {
    kids = kids || [P.baby()];
    var multi = kids.length > 1, W = 342, H = 230, pl = 34, pr = multi ? 14 : 34, pt = 10, pb = 24;
    var maxM = Math.max.apply(null, kids.map(function (b) { return F.months(b.birth); }));
    var win = maxM <= 6 ? 6 : maxM <= 12 ? 12 : maxM <= 24 ? 24 : Math.min(180, Math.ceil((maxM + 1) / 12) * 12);
    win = Math.min(win, refMax(kind), cap || 999);
    var sexes = multi ? ['girl', 'boy'] : [kids[0].sex === 'boy' ? 'boy' : 'girl'], samples = AG.filter(function (a) { return a <= win; }).concat([win]);
    var lo = Infinity, hi = -Infinity;
    sexes.forEach(function (sx) { samples.forEach(function (a) { var r = ref(sx, kind, a); lo = Math.min(lo, r[0]); hi = Math.max(hi, r[2]); }); });
    lo *= .97; hi *= 1.01;
    var x = function (m) { return pl + Math.min(m, win) / win * (W - pl - pr); }, y = function (v) { return pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb); };
    var stepM = win / 48, line = function (f) { var p = []; for (var m = 0; m <= win + .001; m += stepM) p.push((p.length ? 'L' : 'M') + x(m).toFixed(1) + ' ' + y(f(m)).toFixed(1)); return p.join(''); };
    var b0 = kids[0], c = function (k) { return function (m) { var r = ref(b0.sex, kind, m); return k === 1 ? r[1] : k === 0 ? r[0] : k === 2 ? r[2] : r[1] + (k === 3 ? -1 : 1) * (r[2] - r[1]) * 1.04 / 1.88; }; };
    var f = kind === 'w' ? (U.us() ? 2.20462 : 1) : (U.us() ? 1 / 2.54 : 1);
    var step = kind === 'w' ? (U.us() ? (win <= 24 ? 4 : win <= 72 ? 10 : 20) : (win <= 24 ? 2 : win <= 72 ? 5 : 10)) : kind === 'l' ? (U.us() ? (win <= 6 ? 2 : win <= 24 ? 4 : 10) : (win <= 6 ? 5 : win <= 24 ? 10 : 20)) : (U.us() ? 1 : 2);
    var yt = []; for (var dv = Math.ceil(lo * f / step) * step; dv <= hi * f; dv += step) yt.push(dv / f);
    var xt = [], xs = win <= 24 ? win / 6 : win <= 96 ? 12 : 24; for (var xm = 0; xm <= win + .001; xm += xs) xt.push(xm);
    var out = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Growth chart">' +
      yt.map(function (v) { return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="var(--surface-3)" stroke-width="1"/><text x="' + (pl - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + Math.round(v * f) + '</text>'; }).join('');
    if (!multi) {
      var band = line(c(2)) + line(c(0)).replace('M', 'L').split('L').filter(Boolean).reverse().map(function (s2) { return 'L' + s2; }).join('') + 'Z';
      out += '<path d="' + band + '" fill="var(--growth-soft)"/>' +
        '<path d="' + line(c(3)) + '" fill="none" stroke="var(--growth)" stroke-opacity=".35" stroke-dasharray="3 3"/><path d="' + line(c(4)) + '" fill="none" stroke="var(--growth)" stroke-opacity=".35" stroke-dasharray="3 3"/>' +
        '<path d="' + line(c(1)) + '" fill="none" stroke="var(--growth)" stroke-opacity=".6" stroke-width="1.5"/>' +
        [[2, '97th'], [4, '85th'], [1, '50th'], [3, '15th'], [0, '3rd']].map(function (q) { return '<text x="' + (W - pr + 4) + '" y="' + (y(c(q[0])(win)) + 4) + '">' + q[1] + '</text>'; }).join('');
    }
    out += xt.map(function (m, i) { var lab = win <= 24 ? Math.round(m) + (i === xt.length - 1 ? ' mo' : '') : Math.round(m / 12) + (i === xt.length - 1 ? ' yr' : ''); return '<text x="' + x(m) + '" y="' + (H - 6) + '" text-anchor="middle">' + lab + '</text>'; }).join('');
    kids.forEach(function (b) {
      var col = multi ? 'var(--' + P.kidColor(b) + ')' : 'var(--growth)';
      var pts = P.kid(b.id).growth.filter(function (g) { return val(g, kind) && gAge(b, g.t) <= win + .01; }).map(function (g) { return [x(gAge(b, g.t)), y(val(g, kind))]; });
      if (!pts.length) return;
      out += '<path d="' + pts.map(function (p2, i) { return (i ? 'L' : 'M') + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1); }).join('') + '" fill="none" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
        pts.map(function (p2) { return '<circle cx="' + p2[0] + '" cy="' + p2[1] + '" r="' + (multi ? 3.5 : 5) + '" fill="var(--surface-1)" stroke="' + col + '" stroke-width="2.5"/>'; }).join('');
    });
    return out + '<text x="' + pl + '" y="' + (pt + 2) + '" style="fill:var(--ink-secondary)">' + (kind === 'w' ? (U.us() ? 'lb' : 'kg') : U.us() ? 'in' : 'cm') + '</text></svg>';
  }
  P.growthChart = chart;

  /* CDC schedule, simplified for the prototype (first 6 months) */
  var VAX = [
    { m: 0, label: 'At birth', list: [['hepb1', 'Hepatitis B', 'Dose 1'], ['rsv', 'RSV protection', 'If recommended for your baby']] },
    { m: 1, label: '1 month', list: [['hepb2', 'Hepatitis B', 'Dose 2 (1–2 months)']] },
    { m: 2, label: '2 months', list: [['dtap1', 'DTaP', 'Diphtheria, tetanus, whooping cough · dose 1'], ['hib1', 'Hib', 'Dose 1'], ['ipv1', 'Polio (IPV)', 'Dose 1'], ['pcv1', 'Pneumococcal (PCV)', 'Dose 1'], ['rv1', 'Rotavirus', 'Dose 1 · by mouth']] },
    { m: 4, label: '4 months', list: [['dtap2', 'DTaP', 'Dose 2'], ['hib2', 'Hib', 'Dose 2'], ['ipv2', 'Polio (IPV)', 'Dose 2'], ['pcv2', 'Pneumococcal (PCV)', 'Dose 2'], ['rv2', 'Rotavirus', 'Dose 2 · by mouth']] },
    { m: 6, label: '6 months', list: [['dtap3', 'DTaP', 'Dose 3'], ['pcv3', 'Pneumococcal (PCV)', 'Dose 3'], ['ipv3', 'Polio (IPV)', 'Dose 3 (6–18 months)'], ['hepb3', 'Hepatitis B', 'Dose 3 (6–18 months)'], ['flu', 'Flu', 'Every year from 6 months']] },
    { m: 12, label: '12 months', list: [['mmr1', 'MMR', 'Measles, mumps, rubella · dose 1'], ['var1', 'Chickenpox', 'Dose 1'], ['hepa1', 'Hepatitis A', 'Dose 1'], ['pcv4', 'Pneumococcal (PCV)', 'Dose 4'], ['hib3', 'Hib', 'Booster']] },
    { m: 15, label: '15–18 months', list: [['dtap4', 'DTaP', 'Dose 4'], ['hepa2', 'Hepatitis A', 'Dose 2 (6 months after dose 1)']] },
    { m: 48, label: '4–6 years', list: [['dtap5', 'DTaP', 'Dose 5'], ['ipv4', 'Polio (IPV)', 'Dose 4'], ['mmr2', 'MMR', 'Dose 2'], ['var2', 'Chickenpox', 'Dose 2']] },
    { m: 132, label: '11–12 years', list: [['tdap', 'Tdap', 'Tetanus, diphtheria, whooping cough booster'], ['hpv1', 'HPV', 'Dose 1'], ['menacwy1', 'Meningococcal (MenACWY)', 'Dose 1']] }
  ];
  P.VAX = VAX;
  function vaxDue(g, bid) { return P.baby(bid).birth + g.m * MO; }
  function nextVax(bid) { var vx = P.kid(bid).vax; for (var i = 0; i < VAX.length; i++) if (VAX[i].list.some(function (v) { return !vx[v[0]]; })) return VAX[i]; return null; }
  var VISITS = [0.03, 1, 2, 4, 6, 9, 12, 15, 18, 24, 30, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180, 192, 204];
  function nextVisit(bid) { var b = P.baby(bid), m = F.months(b.birth); for (var i = 0; i < VISITS.length; i++) if (VISITS[i] > m) { var d = new Date(b.birth + VISITS[i] * MO); d.setHours(9, 30, 0, 0); return { m: VISITS[i], t: d.getTime(), label: VISITS[i] < 1 ? 'Newborn checkup' : VISITS[i] <= 30 ? VISITS[i] + '-month checkup' : (VISITS[i] / 12) + '-year checkup' }; } return null; }
  P.nextVisit = nextVisit; P.nextVax = nextVax; P.vaxDue = vaxDue;
  /* Vaccine status for any child: 'ok' | 'soon' (due within 3 weeks) | 'late' */
  P.vaxStatus = function (bid) { var nv = nextVax(bid); if (!nv) return { s: 'ok', g: null }; var due = vaxDue(nv, bid), n = P.now(); return { s: due < n - 30 * DAY ? 'late' : due - n < 21 * DAY ? 'soon' : 'ok', g: nv, due: due }; };

  S.health = {
    group: 'Health', name: 'Health', tabs: true,
    note: 'A real health record, not just a tracker: growth on WHO curves, the CDC vaccine schedule, medicines with a "last given" guard, visits with questions to ask, and a doctor report. Every health screen routes to the pediatrician or 911 — the app never doses or diagnoses.',
    try: ['Open Growth and add a measurement.', 'Open Vaccines and mark one as given.', 'Open the doctor report.'],
    render: function () {
      var st = P.st;
      if (st.fam && P.kids().length > 1) return P.familyHealth();
      var b = P.baby(), g = st.growth[st.growth.length - 1], nv = nextVax(), vis = nextVisit(), pc = P.growthPct();
      var lastT = P.last('temp'), lastMed = P.last('med');
      function row(go, cat, icn, t, s, right) { return '<button class="card" data-go="' + go + '"><span class="card-h">' + K.cat(cat, icn) + '<span class="t"><b>' + t + '</b><span>' + s + '</span></span>' + (right || '') + '<span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span></button>'; }
      return '<div class="body tabbed"><div class="today-top"><div><h1 class="d">Health</h1><p class="sub">' + esc(b.name) + ' · ' + F.age(b.birth) + '</p></div><button class="avbtn" data-go="' + (P.kids().length > 1 ? 'kid' : 'more') + '" aria-label="' + esc(b.name) + '’s profile" style="' + (b.photo ? 'background-image:url(' + b.photo + ')' : 'background-color:var(--' + P.kidColor(b) + '-soft)') + '">' + (b.photo ? '' : esc(b.name.charAt(0))) + '</button></div>' + K.kidbar() +
        row('growth', 'growth', 'growth', 'Growth', g ? U.w(g.g) + ' · ' + U.len(g.cm) + ' · ' + F.short(g.t) : 'Add the first measurement', pc ? '<span class="badge ok">' + ord(pc) + ' pct</span>' : '') + (P.kids().length > 1 ? row('compare', 'growth', 'chart', 'Compare with siblings', 'Growth by age, side by side') : '') +
        row('vaccines', 'health', 'syringe', 'Vaccines', nv ? (vaxDue(nv) - P.now() < 60 * DAY ? nv.label + ' shots · due ' + F.short(vaxDue(nv)) : 'Up to date · next at ' + nv.label) : 'All caught up', nv && vaxDue(nv) - P.now() < 21 * DAY ? '<span class="badge warn">' + (vaxDue(nv) < P.now() ? 'Due' : 'Due soon') + '</span>' : '') +
        row('meds', 'health', 'pill', 'Medicines', lastMed ? esc(lastMed.d.name) + ' · ' + F.ago(lastMed.t) : st.meds.length + ' saved') +
        row('appt', 'sleep', 'steth', 'Appointments', vis ? vis.label + ' · ' + F.long(vis.t).split(', ').slice(1).join(' ') : 'None scheduled') +
        '<button class="card" data-a="sheet" data-v="temp"><span class="card-h">' + K.cat('health', 'thermo') + '<span class="t"><b>Temperature & symptoms</b><span>' + (lastT ? U.temp(lastT.d.c) + ' · ' + F.ago(lastT.t) : 'Log a temperature') + '</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('plus') + '</span></span></button>' +
        row('report', 'brand', 'note', 'Doctor report', 'One page for the next visit', st.plus ? '' : '<span class="plus-tag">Plus</span>') +
        (P.tracking(b) === 'baby' ? '<div class="over">For you</div>' + row('recovery', 'feeding', 'heart', 'Your recovery', 'Mood check-in and 6-week visit checklist') : '') +
        K.safety() + '</div>' + P.tabbar('health');
    }
  };

  S.growth = {
    group: 'Health', name: 'Growth chart',
    note: 'WHO growth standards for 0–2 years (CDC after 2), shown in pounds and inches. The percentile is explained in plain words; what it means for the baby is the pediatrician’s call.',
    try: ['Switch Weight / Length / Head.', 'Tap "Add measurement".', 'Switch units to Metric in Settings and come back.'],
    render: function () {
      var st = P.st, b = P.baby(), kind = st.gk === 'h' && F.months(P.baby().birth) > 36 ? 'w' : st.gk || 'w', gs = st.growth.slice().reverse();
      var g = st.growth[st.growth.length - 1], p = g ? pct(b.sex, kind, gAge(b, g.t), val(g, kind)) : null;
      return '<div class="body">' + K.nav({ title: 'Growth', right: ['Add', 'data-a="sheet" data-v="growth"'], rightBrand: true }) +
        K.seg('gk', [['w', 'Weight'], ['l', P.lenLabel(b)]].concat(F.months(b.birth) <= 36 ? [['h', 'Head']] : []), kind === 'h' && F.months(b.birth) > 36 ? 'w' : kind) +
        '<div class="card" style="margin-top:var(--space-4)">' + (g ? '<div class="card-h" style="margin-bottom:var(--space-3)"><span class="t"><span>Latest · ' + F.date(g.t) + '</span><b style="font:700 26px/32px var(--font-sans)">' + show(val(g, kind), kind) + '</b></span><span class="badge ok">' + ord(p) + ' percentile</span></div>' : '') + chart(kind) +
        '<p class="fine" style="text-align:left">' + (p ? 'Out of 100 ' + (b.sex === 'boy' ? 'boys' : b.sex === 'girl' ? 'girls' : 'babies') + ' the same age, about ' + p + ' are smaller. ' : '') + (b.early ? 'Plotted at adjusted age (born ' + b.early + ' weeks early) until age 2. ' : '') + 'Following a steady curve matters more than the number. WHO standards to age 2, CDC after · values approximate in this prototype.</p></div>' +
        '<div class="over">Measurements</div>' + K.list(gs.map(function (x) { return K.li({ title: show(val(x, kind) || 0, kind), sub: F.date(x.t), right: '<span class="v">' + ageAt(b, x.t) + '</span>' }); })) + '</div>';
    }
  };
  SH.growth = function (s) {
    var us = U.us();
    return K.sheetH('Add measurement', 'From a checkup or your home scale.') +
      (us ? '<div class="fld"><label>Weight</label><div class="inrow"><input class="inp" inputmode="numeric" data-in="__g.lb" placeholder="lb" value="' + esc((P.st.__g || {}).lb || '') + '"><input class="inp" inputmode="decimal" data-in="__g.oz" placeholder="oz" value="' + esc((P.st.__g || {}).oz || '') + '"></div></div><div class="inrow"><div class="fld"><label>Length (in)</label><input class="inp" inputmode="decimal" data-in="__g.len" placeholder="24.0" value="' + esc((P.st.__g || {}).len || '') + '"></div><div class="fld"><label>Head (in)</label><input class="inp" inputmode="decimal" data-in="__g.head" placeholder="16.0" value="' + esc((P.st.__g || {}).head || '') + '"></div></div>'
        : '<div class="fld"><label>Weight (kg)</label><input class="inp" inputmode="decimal" data-in="__g.kg" placeholder="6.1"></div><div class="inrow"><div class="fld"><label>Length (cm)</label><input class="inp" inputmode="decimal" data-in="__g.len" placeholder="61.0"></div><div class="fld"><label>Head (cm)</label><input class="inp" inputmode="decimal" data-in="__g.head" placeholder="40.5"></div></div>') +
      K.btn('Save', 'data-a="growthsave"');
  };
  A.growthsave = function () {
    var v = P.st.__g || {}, us = U.us(), g = us ? ((+v.lb || 0) * 453.592 + (+v.oz || 0) * 28.3495) : (+v.kg || 0) * 1000;
    if (!g) { P.toast('Add at least the weight'); P.render(); return; }
    var last = P.st.growth[P.st.growth.length - 1] || {};
    var cm = v.len ? (+v.len) * (us ? 2.54 : 1) : last.cm, head = v.head ? (+v.head) * (us ? 2.54 : 1) : last.head;
    P.st.growth.push({ id: P.id(), t: P.now(), g: g, cm: cm, head: head }); P.st.__g = {};
    P.ui.sheet = null; P.toast('Measurement saved · ' + U.w(g)); P.render();
  };

  S.vaccines = {
    group: 'Health', name: 'Vaccines',
    note: 'The CDC schedule is pre-loaded by age. Parents mark what was given (later: photo of the vaccine card). The pediatrician has the final word, and the screen says so.',
    try: ['Tap a vaccine to mark it as given.'],
    render: function () {
      var st = P.st, nv = nextVax();
      var b = P.baby(), am = F.months(b.birth), show2 = VAX.filter(function (g) { return g.m <= Math.max(am + 7, 6) || g === nv; });
      return '<div class="body">' + K.nav({ title: 'Vaccines' }) + show2.map(function (grp) {
        var done = grp.list.filter(function (v) { return st.vax[v[0]]; }).length, all = done === grp.list.length, due = vaxDue(grp);
        return '<div class="over">' + grp.label + '<span style="font-weight:500;color:' + (all ? 'var(--success)' : grp === nv ? 'var(--warning)' : 'var(--ink-tertiary)') + '">' + (all ? 'Done' : grp === nv ? 'Due ' + F.short(due) : F.short(due)) + '</span></div>' +
          K.list(grp.list.map(function (v) { var g = st.vax[v[0]]; return K.li({ title: v[1], sub: g ? 'Given ' + F.date(g) : v[2], attr: 'data-a="vax" data-v="' + v[0] + '"', nochev: true, right: g ? '<span class="badge ok">Given</span>' : '<span class="badge">Mark given</span>' }); }));
      }).join('') + K.note('Based on the CDC schedule (simplified in this prototype). Your pediatrician may adjust it — follow their plan.') + '</div>';
    }
  };
  A.vax = function (v) { var st = P.st; if (st.vax[v]) delete st.vax[v]; else { st.vax[v] = P.now(); P.toast('Marked as given today'); } P.render(); };

  S.meds = {
    group: 'Health', name: 'Medicines',
    note: 'A list of the baby’s medicines with reminders and a "last given" guard so two caregivers don’t double up. We record what was given; we never suggest a dose.',
    render: function () {
      var st = P.st;
      return '<div class="body">' + K.nav({ title: 'Medicines', right: ['Add', 'data-a="sheet" data-v="addmed"'], rightBrand: true }) + st.meds.map(function (m) {
        var last = P.logs(0, Infinity, 'med').filter(function (l) { return l.d.medId === m.id; }).pop();
        return '<div class="card"><div class="card-h">' + K.cat('health', 'pill') + '<span class="t"><b>' + esc(m.name) + '</b><span>' + esc(m.how) + '</span></span></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:var(--space-4);gap:var(--space-3)"><span class="sub" style="margin:0">' + (last ? 'Last given <b style="color:var(--ink)">' + F.ago(last.t) + '</b>' + (last.by !== st.user.name ? ' by ' + esc(last.by) : '') : 'Not given yet') + (m.remind ? '<br>Reminder ' + m.remind : '') + '</span><button class="ab-btn ab-btn-primary sm" data-a="medgive" data-v="' + m.id + '">Given</button></div></div>';
      }).join('') + K.note('We never suggest doses or timing. Give only what your pediatrician recommended. Poison Control: 1-800-222-1222.') + K.safety() + '</div>';
    }
  };
  SH.addmed = function () { return K.sheetH('Add a medicine', 'As your pediatrician prescribed or recommended.') + '<div class="fld"><label>Name</label><input class="inp" data-in="__m.name" placeholder="e.g. Vitamin D drops"></div><div class="fld"><label>How to give it (as instructed)</label><input class="inp" data-in="__m.how" placeholder="What your pediatrician told you"></div><div class="ab-li" style="padding:0 0 var(--space-5)"><span class="t"><b>Daily reminder</b><span>9:00 AM</span></span>' + K.sw('__m.remind', (P.st.__m || {}).remind, 'Daily reminder') + '</div>' + K.btn('Save', 'data-a="medsave"'); };
  A.medsave = function () { var m = P.st.__m || {}; if (!(m.name || '').trim()) { P.toast('Add a name'); P.render(); return; } P.st.meds.push({ id: P.id(), name: m.name.trim(), how: (m.how || '').trim() || 'As your pediatrician said', remind: m.remind ? '9:00 AM' : null }); P.st.__m = {}; P.ui.sheet = null; P.toast('Medicine added'); P.render(); };

  S.appt = {
    group: 'Health', name: 'Appointments',
    note: 'Well-child visits follow the AAP Bright Futures schedule. A running list of questions means nothing is forgotten in the exam room; the doctor report goes with it.',
    try: ['Add a question, tick one off.'],
    render: function () {
      var st = P.st, v = nextVisit(), b = P.baby();
      return '<div class="body">' + K.nav({ title: 'Appointments' }) +
        (v ? '<div class="card" style="background:var(--sleep-soft)"><span style="font:600 13px/18px var(--font-sans);color:var(--sleep)">Next visit</span><h2 class="t2" style="margin:var(--space-2) 0 var(--space-1)">' + v.label + '</h2><p class="sub" style="margin:0 0 var(--space-4)">' + F.long(v.t) + ' · ' + F.time(v.t) + ' · Dr. Patel</p><div style="display:flex;gap:var(--space-3)"><button class="ab-btn ab-btn-primary sm" data-go="report">Doctor report</button><button class="ab-btn ab-btn-secondary sm" data-a="toast" data-v="Added to your calendar">Add to calendar</button></div></div>' : '') +
        '<div class="over">Questions to ask</div><div class="ab-list">' + st.questions.map(function (q, i) { return '<button class="mst' + (q.done ? ' on' : '') + '" data-a="qtoggle" data-v="' + i + '"><span class="ck">' + (q.done ? ic('check') : '') + '</span><span style="' + (q.done ? 'text-decoration:line-through;color:var(--ink-tertiary)' : '') + '">' + esc(q.t) + '</span></button>'; }).join('') +
        '<div style="display:flex;gap:var(--space-3);padding:var(--space-3) var(--space-4)"><input class="inp" style="min-height:44px" data-in="__q" placeholder="Add a question" value="' + esc(st.__q || '') + '"><button class="icb" data-a="qadd" aria-label="Add question" style="background:var(--brand);color:var(--on-brand)">' + ic('plus') + '</button></div></div>' +
        '<div class="over">Past visits</div>' + K.list([K.li({ icon: 'steth', cat: 'sleep', title: '2-month checkup', sub: F.date(b.birth + 63 * DAY) + ' · 5 shots · weight on her curve' }), K.li({ icon: 'steth', cat: 'sleep', title: '1-month checkup', sub: F.date(b.birth + 33 * DAY) + ' · Hep B dose 2' })]) + '</div>';
    }
  };
  A.qtoggle = function (v) { var q = P.st.questions[+v]; q.done = !q.done; P.render(); };
  A.qadd = function () { var t = (P.st.__q || '').trim(); if (!t) return; P.st.questions.push({ t: t, done: false }); P.st.__q = ''; P.render(); };

  S.report = {
    group: 'Health', name: 'Doctor report',
    note: 'One page a pediatrician can read in 30 seconds: averages for the last 2 weeks, growth with percentile, vaccines, medicines, and the parent’s questions. Sharing the PDF is Plus; a read-only expiring link for the clinic is free.',
    render: function () {
      var st = P.st, b = P.baby(), ds = P.weekStats(14).filter(function (d) { return !d.today && d.any; });
      var a = function (f) { return ds.length ? ds.reduce(function (s, d) { return s + f(d); }, 0) / ds.length : 0; };
      var g = st.growth[st.growth.length - 1], pc = P.growthPct();
      var given = Object.keys(st.vax).length, meds = P.logs(P.now() - 14 * DAY, Infinity, 'med').length;
      function r(k, v) { return '<div style="display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--surface-3);font:400 13px/18px var(--font-sans)"><span style="color:var(--ink-secondary)">' + k + '</span><b style="text-align:right">' + v + '</b></div>'; }
      return '<div class="body">' + K.nav({ title: 'Doctor report' }) +
        '<div style="background:#fff;color:#1F2433;border-radius:var(--radius-md);padding:22px 20px;box-shadow:0 8px 30px rgba(0,0,0,.12);margin-bottom:var(--space-5)" data-theme="day"><div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px"><div><b style="font:600 20px/24px var(--font-display);display:block">' + esc(b.name) + '</b><span style="font-size:12px;color:#5B6072">Born ' + F.date(b.birth) + ' · ' + F.age(b.birth) + '</span></div>' + K.appIcon(30) + '</div>' +
        '<div style="font:600 11px/16px var(--font-sans);color:#5B6072;margin:10px 0 2px">Last 14 days · daily averages</div>' + r('Feeds', a(function (d) { return d.feeds; }).toFixed(1) + ' a day') + r('Bottles', U.vol(a(function (d) { return d.ml; })) + ' a day') + r('Sleep', F.dur(a(function (d) { return d.sleep; })) + ' a day') + r('Wet / dirty diapers', a(function (d) { return d.wet; }).toFixed(1) + ' / ' + a(function (d) { return d.dirty; }).toFixed(1)) +
        '<div style="font:600 11px/16px var(--font-sans);color:#5B6072;margin:14px 0 2px">Growth</div>' + (g ? r('Weight', U.w(g.g) + ' · ' + ord(pc) + ' pct') + r('Length', U.len(g.cm)) : r('Weight', '—')) +
        '<div style="font:600 11px/16px var(--font-sans);color:#5B6072;margin:14px 0 2px">Health</div>' + r('Vaccines recorded', given) + r('Medicine doses logged', meds) +
        '<div style="font:600 11px/16px var(--font-sans);color:#5B6072;margin:14px 0 6px">Questions from the family</div>' + st.questions.filter(function (q) { return !q.done; }).map(function (q) { return '<div style="font:400 13px/19px var(--font-sans)">• ' + esc(q.t) + '</div>'; }).join('') +
        '<div style="font-size:10px;color:#868CA3;margin-top:14px">Logged by parents and caregivers. Not a medical record.</div></div>' +
        K.btn(ic('share') + ' Share PDF' + (st.plus ? '' : ' · Plus'), 'data-a="sharepdf"') + '<div style="height:var(--space-3)"></div>' + K.btn(ic('link') + ' Send a read-only link instead', 'data-a="clinlink"', 'ab-btn-secondary') +
        '<p class="fine">The link shows this summary only, expires in 7 days, and you can revoke it anytime.</p></div>';
    }
  };
  A.sharepdf = function () { if (!P.st.plus) { P.go('paywall'); return; } P.toast('In the app this opens the share sheet with the PDF'); P.render(); };
  A.clinlink = function () { P.st.links.unshift({ id: P.id(), who: 'Clinic link', scope: 'Doctor report', exp: P.now() + 7 * DAY }); P.toast('Read-only link created · see Care Circle'); P.render(); };

  S.recovery = {
    group: 'Health', name: 'Your recovery',
    note: 'The parent matters too. A gentle mood check-in — never a diagnosis — with real US resources when someone is struggling, and a checklist for the 6-week postpartum visit.',
    try: ['Pick "Low" or "Struggling" to see the support card.'],
    render: function () {
      var st = P.st, mood = st.mood, low = mood === 'Low' || mood === 'Struggling';
      var CL = ['Bleeding is getting lighter', 'Pain is manageable', 'Ask about birth control options', 'Ask about pelvic floor recovery', 'Talk about how you’re feeling'];
      st.rc = st.rc || {};
      return '<div class="body">' + K.nav({ title: 'Your recovery' }) + '<h1 class="t" style="font-size:26px;line-height:32px">How are you, ' + esc(st.user.name) + '?</h1><p class="sub" style="margin-bottom:var(--space-5)">Just for you. Not shared unless you choose.</p>' +
        K.pills('mood', ['Great', 'Good', 'Okay', 'Low', 'Struggling'], mood) +
        (low ? '<div class="card" style="background:var(--feeding-soft)"><b style="display:block;font:600 16px/22px var(--font-sans);margin-bottom:var(--space-2)">You’re not alone — and it’s not your fault</b><p style="font:400 14px/21px var(--font-sans);margin:0 0 var(--space-3)">Feeling low after a baby is common, and help works. Talk to your doctor or midwife.</p><p style="font:400 14px/21px var(--font-sans);margin:0"><b>National Maternal Mental Health Hotline</b><br>Call or text 1-833-852-6262 (1-833-TLC-MAMA) · free, 24/7<br><br>If you might hurt yourself or your baby: call or text <b>988</b>, or call 911.</p></div>' : mood ? '<div class="card" style="background:var(--diaper-soft)"><b>Thanks for checking in.</b> We’ll ask again in a few days.</div>' : '') +
        '<div class="over">Before your 6-week visit</div><div class="ab-list">' + CL.map(function (c, i) { return '<button class="mst' + (st.rc[i] ? ' on' : '') + '" data-a="toggle" data-v="rc.' + i + '"><span class="ck">' + (st.rc[i] ? ic('check') : '') + '</span>' + c + '</button>'; }).join('') + '</div></div>';
    }
  };
})();
