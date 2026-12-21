/* Journal: memories (real photos from this device), monthly card, CDC milestones. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, A = P.A, S = P.SCR, SH = P.SH;
  var DAY = P.DAY, MO = DAY * 30.4375;

  /* Illustrations stand in for photos in the sample data (no stock photos of real babies). */
  function art(n, label) {
    var a = {
      1: '<rect width="400" height="300" fill="var(--brand-soft)"/><circle cx="200" cy="170" r="92" fill="var(--accent)"/><text x="200" y="196" text-anchor="middle" style="font:600 84px var(--font-display);fill:var(--ink)">' + (label || 3) + '</text><text x="200" y="98" text-anchor="middle" style="font:600 18px var(--font-sans);fill:var(--brand)">months</text><circle cx="88" cy="70" r="10" fill="var(--brand)"/><circle cx="320" cy="236" r="7" fill="var(--diaper)"/><rect x="300" y="60" width="40" height="10" rx="5" fill="var(--milestone)"/>',
      2: '<rect width="400" height="300" fill="var(--milestone-soft)"/><circle cx="200" cy="300" r="150" fill="var(--accent)" opacity=".55"/><circle cx="200" cy="150" r="64" fill="var(--feeding-soft)" stroke="var(--feeding)" stroke-width="4"/><path d="M168 160a34 34 0 0 0 64 0" fill="none" stroke="var(--ink)" stroke-width="6" stroke-linecap="round"/><circle cx="178" cy="136" r="6" fill="var(--ink)"/><circle cx="222" cy="136" r="6" fill="var(--ink)"/><path d="M110 80l12 10M290 80l-12 10M200 56v-16" stroke="var(--milestone)" stroke-width="6" stroke-linecap="round"/>',
      3: '<rect width="400" height="300" fill="var(--sleep-soft)"/><path d="M80 210a120 120 0 0 1 240 0z" fill="var(--accent)"/><rect x="50" y="222" width="300" height="16" rx="8" fill="var(--brand-soft)"/><rect x="110" y="250" width="180" height="12" rx="6" fill="var(--brand-soft)" opacity=".6"/>'
    }[n] || '';
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + a + '</svg>';
  }
  function mem(m, kb) {
    var liked = (m.likes || []).length;
    return '<div class="mem"><div class="ph"' + (m.photo ? ' style="background-image:url(' + m.photo + ')"' : '') + '>' + (m.photo ? '' : art(m.art, m.month)) + (kb && kb.b ? '<span class="mem-kid">' + K.kidAv(kb.b, 22) + esc(kb.b.name) + '</span>' : '') + '</div><div class="cap"><b>' + esc(m.title) + '</b><span>' + F.date(m.t) + ' · by ' + esc(m.by) + (m.text ? ' · ' + esc(m.text) : '') + '</span>' +
      '<div style="display:flex;gap:var(--space-4);margin-top:var(--space-3);align-items:center"><button class="linkbtn" style="padding:0;min-height:32px;display:flex;gap:var(--space-2);align-items:center;color:' + ((m.likes || []).indexOf(P.st.user.name) > -1 ? 'var(--feeding)' : 'var(--ink-secondary)') + '" data-a="like" data-v="' + m.id + '"><span style="width:18px">' + ic('heart') + '</span>' + (liked ? liked : 'Love') + '</button>' + (liked ? '<span class="sub" style="margin:0;font-size:12px">' + esc(m.likes.join(', ')) + '</span>' : '') + '</div></div></div>';
  }
  A.like = function (v) { var m = null; P.st.babies.forEach(function (b) { P.kid(b.id).memories.forEach(function (x) { if (x.id === v) m = x; }); }); m.likes = m.likes || []; var i = m.likes.indexOf(P.st.user.name); if (i > -1) m.likes.splice(i, 1); else m.likes.push(P.st.user.name); P.render(); };

  var MS = {
    2: [['m1', 'Smiles when you talk to or smile at {o}', 'Social'], ['m2', 'Looks at your face', 'Social'], ['m3', 'Makes sounds other than crying', 'Language'], ['m4', 'Reacts to loud sounds', 'Language'], ['m5', 'Watches you as you move', 'Thinking'], ['m6', 'Holds head up when on tummy', 'Movement'], ['m7', 'Moves both arms and both legs', 'Movement']],
    4: [['m8', 'Smiles on {p} own to get your attention', 'Social'], ['m9', 'Chuckles when you try to make {o} laugh', 'Social'], ['m10', 'Makes cooing sounds like “oooo” and “aahh”', 'Language'], ['m11', 'Turns head toward the sound of your voice', 'Language'], ['m12', 'Looks at {p} hands with interest', 'Thinking'], ['m13', 'Holds head steady without support', 'Movement'], ['m14', 'Holds a toy when you put it in {p} hand', 'Movement'], ['m15', 'Pushes up onto elbows on tummy', 'Movement']],
    6: [['m16', 'Knows familiar people', 'Social'], ['m17', 'Laughs', 'Social'], ['m18', 'Takes turns making sounds with you', 'Language'], ['m19', 'Blows “raspberries”', 'Language'], ['m20', 'Reaches to grab a toy', 'Thinking'], ['m21', 'Rolls from tummy to back', 'Movement'], ['m22', 'Leans on hands when sitting', 'Movement']]
  };
  // sample ids from app.js: m1 m3 m4 m6 m9 map onto this list
  function ageGroup(b) { var m = F.months(b.birth) - (b.early ? b.early / 4.35 : 0); return m < 3 ? 2 : m < 5 ? 4 : 6; }
  function msText(t, b) { var pr = P.pr(b); return t.replace('{p}', pr.p).replace('{o}', pr.o); }

  S.journal = {
    group: 'Memories', name: 'Journal', tabs: true,
    note: 'Memories and milestones in one calm feed the whole Care Circle can love. Photos you add here are real (picked from this device). Milestones use the CDC “Learn the Signs. Act Early.” checklists.',
    try: ['Tap "Add a memory" and pick a photo.', 'Tap the heart on a memory.', 'Open Firsts: the baby’s own timeline.', 'Open Milestones and tick one.'],
    render: function () {
      var st = P.st;
      if (st.fam && P.kids().length > 1) {
        var allm = []; P.kids().forEach(function (k) { P.kid(k.id).memories.forEach(function (m) { allm.push({ m: m, b: k }); }); });
        allm.sort(function (a, c) { return c.m.t - a.m.t; });
        return '<div class="body tabbed"><div class="today-top"><div><h1 class="d">Journal</h1><p class="sub">Everyone · ' + allm.length + ' memories</p></div></div>' + K.kidbar() +
          (allm.length ? allm.map(function (x) { return mem(x.m, x); }).join('') : '<div class="card empty"><b>No memories yet</b>Pick a child at the top to add one.</div>') + '<p class="fine">Pick a child to add a memory or tick milestones.</p></div>' + P.tabbar('journal');
      }
      var b = P.baby(), g = ageGroup(b), list = MS[g], done = list.filter(function (x) { return st.miles[x[0]]; }).length;
      var month = Math.floor(F.months(b.birth)), adj = F.months(b.birth) - (b.early ? b.early / 4.35 : 0);
      return '<div class="body tabbed"><div class="today-top"><div><h1 class="d">Journal</h1><p class="sub">' + esc(b.name) + ' · ' + F.age(b.birth) + '</p></div><button class="avbtn" data-a="sheet" data-v="memory" aria-label="Add a memory" style="background:var(--brand);color:var(--on-brand);display:grid;place-items:center"><span style="width:22px;height:22px">' + ic('plus') + '</span></button></div>' + K.kidbar() +
        (adj < 8 ? '<button class="card" data-go="milestones"><span class="card-h">' + K.cat('milestone', 'star') + '<span class="t"><b>' + g + '-month milestones</b><span>' + done + ' of ' + list.length + ' noticed</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span><div class="prog" style="margin-top:var(--space-4)"><i style="width:' + Math.round(done / list.length * 100) + '%"></i></div></button>' : '') +
        (function () { var fl = st.firsts || [], lf = fl.slice().sort(function (a, c) { return c.t - a.t; })[0]; return '<button class="card" data-go="firsts"><span class="card-h">' + K.cat('milestone', 'star') + '<span class="t"><b>Firsts</b><span>' + (lf ? fl.length + ' so far · latest: ' + esc(lf.name) : 'First smile, first tooth, first steps…') + '</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span></button>'; })() +
        '<button class="card" data-go="learn"><span class="card-h">' + K.cat('brand', 'book') + '<span class="t"><b>Learn</b><span>Sleep, feeding, development — for ' + esc(b.name) + '’s age</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></span></button>' +
        (month >= 1 && month < 24 && !st.memories.some(function (m) { return m.month === month; }) ? '<button class="card" data-a="sheet" data-v="memory" style="background:var(--brand-soft)"><span class="card-h">' + K.cat('brand', 'camera') + '<span class="t"><b>Month ' + month + ' photo</b><span>' + esc(b.name) + ' turned ' + month + ' months. Add this month’s picture.</span></span></span></button>' : '') +
        '<div class="over">Memories</div>' + (st.memories.length ? st.memories.slice().sort(function (a, c) { return c.t - a.t; }).map(mem).join('') : '<div class="card empty"><b>Your first memory</b>A photo, a first, a funny moment. Only your Care Circle sees it.<div style="height:var(--space-4)"></div>' + K.btn('Add a memory', 'data-a="sheet" data-v="memory"', 'ab-btn-secondary') + '</div>') +
        '</div>' + P.tabbar('journal');
    }
  };
  SH.memory = function () {
    var d = P.st.__mem || {};
    return K.sheetH('Add a memory', 'Only your Care Circle can see it.') +
      '<label style="display:grid;place-items:center;aspect-ratio:4/3;border-radius:var(--radius-lg);background:var(--surface-2) center/cover;cursor:pointer;margin-bottom:var(--space-5);color:var(--ink-secondary);font:500 14px/20px var(--font-sans);' + (d.photo ? 'background-image:url(' + d.photo + ')' : '') + '">' + (d.photo ? '' : '<span class="center"><span style="display:block;width:36px;height:36px;margin:0 auto var(--space-2);color:var(--brand)">' + ic('image') + '</span>Choose a photo</span>') + '<input type="file" accept="image/*" data-change="photo" data-v="__mem.photo" style="display:none"></label>' +
      '<div class="fld"><label for="mt">Title</label><input id="mt" class="inp" data-in="__mem.title" value="' + esc(d.title || '') + '" placeholder="First bath with Dad"></div><div class="fld"><label for="mx">A few words (optional)</label><input id="mx" class="inp" data-in="__mem.text" value="' + esc(d.text || '') + '"></div>' +
      K.btn('Save memory', 'data-a="memsave"');
  };
  A.memsave = function () {
    var d = P.st.__mem || {}; if (!(d.title || '').trim() && !d.photo) { P.toast('Add a photo or a title'); P.render(); return; }
    var month = Math.floor(F.months(P.baby().birth));
    P.st.memories.push({ id: P.id(), t: P.now(), title: (d.title || '').trim() || 'Month ' + month, text: (d.text || '').trim(), by: P.st.user.name, photo: d.photo || null, art: 1, month: d.photo ? null : month, likes: [] });
    P.st.__mem = {}; P.ui.sheet = null; P.toast('Memory saved · your Care Circle can see it'); P.render();
  };

  S.milestones = {
    group: 'Memories', name: 'Milestones',
    note: 'CDC checklists by age (adjusted age for babies born early). Ticking one adds it to the journal. The tone is a guide, not a test, and a concern always routes to the pediatrician.',
    try: ['Switch age groups and tick a milestone.'],
    render: function () {
      var st = P.st, b = P.baby(), g = st.msg || ageGroup(b), list = MS[g];
      return '<div class="body">' + K.nav({ title: 'Milestones' }) + K.seg('msg', [[2, '2 months'], [4, '4 months'], [6, '6 months']], g) +
        '<p class="sub" style="margin:var(--space-5) 0 var(--space-3)">Most babies do these by ' + g + ' months. Tap what you’ve noticed.</p>' +
        ['Social', 'Language', 'Thinking', 'Movement'].map(function (sec) {
          var items = list.filter(function (x) { return x[2] === sec; }); if (!items.length) return '';
          return '<div class="over" style="margin-top:var(--space-4)">' + sec + '</div><div class="ab-list">' + items.map(function (x) { var d = st.miles[x[0]]; return '<button class="mst' + (d ? ' on' : '') + '" data-a="mile" data-v="' + x[0] + '"><span class="ck">' + (d ? ic('check') : '') + '</span><span>' + esc(msText(x[1], b)) + (d ? '<small>Noticed ' + F.date(d) + '</small>' : '') + '</span></button>'; }).join('') + '</div>';
        }).join('') +
        K.note('Every baby grows at their own pace. If ' + esc(b.name) + ' isn’t doing some of these, or you have a concern, talk to your pediatrician — don’t wait. Source: CDC “Learn the Signs. Act Early.”') + '</div>';
    }
  };
  A.mile = function (v) {
    var st = P.st;
    if (st.miles[v]) { delete st.miles[v]; P.render(); return; }
    st.miles[v] = P.now();
    var all = MS[2].concat(MS[4], MS[6]), x = all.filter(function (m) { return m[0] === v; })[0];
    P.addLog('milestone', P.now(), { name: msText(x[1], P.baby()) }, null, { msg: 'Milestone saved to the journal' });
    P.render();
  };
})();
