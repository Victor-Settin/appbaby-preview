/* Insights: 7-day trends computed from the logs, patterns, and what Plus adds. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, U = P.U, A = P.A, S = P.SCR;
  var MIN = P.MIN, HR = P.HR, DAY = P.DAY;

  function days(n, offset, bid) {
    var d0 = P.mid(P.now()), out = [];
    for (var k = n - 1 + (offset || 0); k >= (offset || 0); k--) {
      var from = d0 - k * DAY, to = Math.min(from + DAY, P.now());
      var ls = P.logs(from, from + DAY, null, bid);
      var naps = P.logs(from - DAY, to, 'sleep', bid).filter(function (l) { return !P.isNight(l); }).reduce(function (s, l) { return s + Math.max(0, Math.min(l.end, to) - Math.max(l.t, from)); }, 0);
      var all = P.sleepMs(from, to, bid);
      out.push({
        from: from, today: k === 0, sleep: all, naps: naps, night: all - naps,
        feeds: ls.filter(function (l) { return (l.type === 'breast' || l.type === 'bottle' || l.type === 'solids' || l.type === 'tube') && !l.d.topup; }).length,
        ml: ls.filter(function (l) { return l.type === 'bottle' || l.type === 'tube'; }).reduce(function (s, l) { return s + (l.d.ml || 0); }, 0),
        wet: ls.filter(function (l) { return l.type === 'diaper' && (l.d.kind === 'wet' || l.d.kind === 'both'); }).length,
        dirty: ls.filter(function (l) { return l.type === 'diaper' && (l.d.kind === 'dirty' || l.d.kind === 'both'); }).length,
        any: ls.length
      });
    }
    return out;
  }
  P.weekStats = days;
  function avg(a, f) { var x = a.filter(function (d) { return !d.today && d.any; }); return x.length ? x.reduce(function (s, d) { return s + f(d); }, 0) / x.length : 0; }

  function bars(ds, segs, max, labelFn) {
    var sel = P.st.insDay == null ? ds.length - 1 : P.st.insDay;
    return '<div class="bars">' + ds.map(function (d, i) {
      return '<button class="bar" data-a="insday" data-v="' + i + '" aria-label="' + F.day(d.from) + '" style="border:0;background:none;padding:0;cursor:pointer;opacity:' + (i === sel ? 1 : .55) + '">' + (labelFn ? '<span style="font:600 11px/14px var(--font-sans);color:var(--ink-secondary);text-align:center;margin-bottom:2px">' + labelFn(d) + '</span>' : '') +
        segs.map(function (s) { return '<i style="height:' + Math.max(1.5, s.v(d) / max * 100) + '%;background:' + s.c + '"></i>'; }).join('') + '</button>';
    }).join('') + '</div><div class="barl">' + ds.map(function (d, i) { return '<span class="' + (i === sel ? 'on' : '') + '">' + F.wd(d.from) + '</span>'; }).join('') + '</div>';
  }
  A.insday = function (v) { P.st.insDay = +v; P.render(); };

  S.insights = {
    group: 'Everyday', name: 'Insights', tabs: true,
    note: 'Calm trends instead of raw numbers. The headline is a finding in one sentence. Tap any bar to see that day. Seven days are free forever; Plus adds the smart forecast, weekly report and all history.',
    try: ['Tap the bars to inspect a day.', 'Tap a locked card to see Plus.'],
    render: function () {
      var st = P.st;
      if (st.fam && P.kids().length > 1) return P.familyInsights();
      var b = P.baby(), pr = P.pr(b);
      if (P.tracking(b) === 'kid') return '<div class="body tabbed"><div class="today-top"><div><h1 class="d">Insights</h1><p class="sub">' + esc(b.name) + ' · ' + F.age(b.birth) + '</p></div></div>' + K.kidbar() + (P.viewLinks ? P.viewLinks() : '') + '<div class="card center" style="padding:var(--space-7) var(--space-6)"><div style="width:64px;height:64px;margin:0 auto var(--space-4)">' + K.cat('growth', 'growth').replace('class="cat', 'style="width:64px;height:64px;border-radius:22px" class="cat') + '</div><b style="display:block;font:600 18px/24px var(--font-sans);margin-bottom:var(--space-2)">' + esc(b.name) + ' tracks health only</b><span class="sub">Growth, vaccines, medicines and checkups. Daily trends appear for children whose sleep and meals you log.</span></div>' + K.list([K.li({ icon: 'growth', cat: 'growth', title: 'Growth chart', sub: 'Weight and height by age', attr: 'data-go="growth"' }), K.li({ icon: 'chart', cat: 'brand', title: 'Compare with siblings', sub: 'Growth at the same age', attr: 'data-a="comparewith" data-v="' + b.id + '"' }), K.li({ icon: 'users', cat: 'feeding', title: 'Change what you track', sub: 'In ' + esc(b.name) + '’s profile', attr: 'data-go="kid"' })]) + '</div>' + P.tabbar('insights');
      var ds = days(7), prev = days(7, 7), with3 = ds.filter(function (d) { return d.any; }).length;
      if (with3 < 3) return '<div class="body tabbed"><div class="today-top"><div><h1 class="d">Insights</h1><p class="sub">' + esc(b.name) + ' · last 7 days</p></div></div>' + K.kidbar() + (P.viewLinks ? P.viewLinks() : '') + '<div class="card center" style="padding:var(--space-8) var(--space-6)"><div style="width:72px;height:72px;margin:0 auto var(--space-5)">' + K.cat('sleep', 'chart').replace('class="cat', 'style="width:72px;height:72px;border-radius:24px" class="cat') + '</div><b style="display:block;font:600 18px/24px var(--font-sans);margin-bottom:var(--space-2)">Patterns show up after 3 days</b><p class="sub" style="margin-bottom:var(--space-6)">Keep logging feeds, sleep and diapers. Trends for ' + esc(b.name) + ' will appear here.</p>' + K.btn('Show it with sample data', 'data-a="sampledata"', 'ab-btn-secondary') + '<p class="fine">Prototype only: fills two weeks of example logs.</p></div></div>' + P.tabbar('insights');
      var sel = ds[st.insDay == null ? ds.length - 1 : Math.min(st.insDay, 6)];
      var nNow = avg(ds, function (d) { return d.night; }), nPrev = avg(prev, function (d) { return d.night; }), diff = Math.round((nNow - nPrev) / MIN);
      var head = Math.abs(diff) >= 5 ? esc(b.name) + ' slept ' + Math.abs(diff) + ' min ' + (diff > 0 ? 'more' : 'less') + ' each night than last week' : esc(b.name) + '’s nights were steady this week';
      var nights = P.logs(P.mid(P.now()) - 7 * DAY, P.now(), 'sleep').filter(P.isNight);
      var bed = nights.filter(function (l) { return new Date(l.t).getHours() >= 18; });
      var bedAvg = bed.length ? bed.reduce(function (s, l) { var d = new Date(l.t); return s + d.getHours() * 60 + d.getMinutes(); }, 0) / bed.length : 0;
      var longest = nights.reduce(function (m, l) { return Math.max(m, l.end - l.t); }, 0);
      var bedT = new Date(); bedT.setHours(Math.floor(bedAvg / 60), Math.round(bedAvg % 60), 0, 0);
      var lock = function (title, sub, inner) { return st.plus ? inner : '<button class="card locked" data-go="paywall" style="padding:var(--space-5)"><div class="blur">' + inner + '</div><div class="lk"><span class="plus-tag">' + ic('sparkle').replace('<svg', '<svg style="width:12px;height:12px"') + ' Plus</span><b>' + title + '</b><span>' + sub + '</span></div></button>'; };
      return '<div class="body tabbed"><div class="today-top"><div><h1 class="d">Insights</h1><p class="sub">' + esc(b.name) + ' · last 7 days</p></div><button class="avbtn" data-go="ask" aria-label="Ask" style="background:var(--brand-soft);color:var(--brand);display:grid;place-items:center"><span style="width:22px;height:22px">' + ic('sparkle') + '</span></button></div>' + K.kidbar() + (P.viewLinks ? P.viewLinks() : '') +
        '<div class="card" style="background:var(--sleep-soft)"><span style="font:600 13px/18px var(--font-sans);color:var(--sleep)">This week</span><h2 class="t2" style="margin:var(--space-2) 0 0;font-size:24px;line-height:30px">' + head + '</h2></div>' +
        '<div class="card"><div class="card-h"><span class="t"><b>Sleep</b><span>' + F.day(sel.from) + (sel.today ? ' so far' : '') + '</span></span><span class="big">' + F.dur(sel.sleep) + '</span></div>' +
        bars(ds, [{ v: function (d) { return d.naps; }, c: 'color-mix(in srgb, var(--sleep) 45%, var(--surface-1))' }, { v: function (d) { return d.night; }, c: 'var(--sleep)' }], 16 * HR) +
        '<div class="legend"><span><i style="background:var(--sleep)"></i>Night ' + F.dur(sel.night) + '</span><span><i style="background:color-mix(in srgb, var(--sleep) 45%, var(--surface-1))"></i>Naps ' + F.dur(sel.naps) + '</span></div></div>' +
        '<div class="card"><div class="card-h"><span class="t"><b>Feeds</b><span>' + F.day(sel.from) + ' · ' + U.vol(sel.ml) + ' from bottles</span></span><span class="big">' + sel.feeds + '</span></div>' +
        bars(ds, [{ v: function (d) { return d.feeds; }, c: 'var(--feeding)' }], 10, function (d) { return d.feeds || ''; }) + '</div>' +
        '<div class="card"><div class="card-h"><span class="t"><b>Diapers</b><span>' + F.day(sel.from) + ' · ' + sel.wet + ' wet, ' + sel.dirty + ' dirty</span></span><span class="big">' + (sel.wet + sel.dirty) + '</span></div>' +
        bars(ds, [{ v: function (d) { return d.dirty; }, c: 'color-mix(in srgb, var(--diaper) 50%, var(--surface-1))' }, { v: function (d) { return d.wet; }, c: 'var(--diaper)' }], 12) + '</div>' +
        '<div class="over">Patterns</div><div class="kpis"><div><b>' + (bedAvg ? F.time(bedT.getTime()) : '—') + '</b><span>Usual bedtime</span></div><div><b>' + F.dur(longest) + '</b><span>Longest stretch</span></div><div><b>' + avg(ds, function (d) { return d.feeds; }).toFixed(1) + '</b><span>Feeds a day</span></div><div><b>' + F.dur(avg(ds, function (d) { return d.sleep; })) + '</b><span>Sleep a day</span></div></div>' +
        '<div class="over">More with Plus</div>' +
        lock('Smart forecast', 'Naps and bedtime from ' + esc(b.name) + '’s own rhythm, not just ' + pr.p + ' age.', '<div class="card-h">' + K.cat('sleep', 'sparkle') + '<span class="t"><b>Tomorrow’s forecast</b><span>Naps around 8:20, 11:15, 2:35 · bedtime 7:25 PM</span></span></div>') +
        lock('Weekly report', 'One paragraph every Sunday, shared with your Care Circle.', '<div><b style="display:block;font:600 16px/22px var(--font-sans);margin-bottom:var(--space-2)">Week in a sentence</b><span style="font:400 14px/21px var(--font-sans);color:var(--ink-secondary)">' + esc(b.name) + ' found a rhythm: four naps a day, a longer first stretch at night, and steady feeds. Grandma Rose covered 6 afternoons.</span></div>') +
        '<button class="card" data-go="ask"><span class="card-h">' + K.cat('brand', 'chat') + '<span class="t"><b>Ask about ' + esc(b.name) + '</b><span>Answers from ' + pr.p + ' logs and trusted sources' + (st.plus ? '' : ' · Plus') + '</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span></button>' +
        '</div>' + P.tabbar('insights');
    }
  };
  A.sampledata = function () { P.sample(); P.toast('Sample data added: two weeks of logs'); P.render(); };
})();
