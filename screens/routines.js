/* Routines the family creates (V3.5): presets + custom, timer or check-off, hide / reorder / edit,
   and Firsts: the baby's own timeline of first times, with notes, photos and who was there. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, A = P.A, S = P.SCR, SH = P.SH;
  var MIN = P.MIN, DAY = P.DAY;

  /* ---------- Routines ---------- */
  var PRESETS = [
    ['tummy', 'Tummy time', 'sun', 'activity', 'timer'], ['rolling', 'Rolling practice', 'roll', 'activity', 'timer'],
    ['bath', 'Bath', 'bath', 'sleep', 'check'], ['reading', 'Reading', 'book', 'milestone', 'timer'],
    ['play', 'Play', 'ball', 'feeding', 'timer'], ['outside', 'Outside', 'leaf', 'growth', 'timer'],
    ['skin', 'Skin-to-skin', 'heart', 'feeding', 'timer'], ['nails', 'Nail trim', 'scissors', 'note', 'check'],
    ['teeth', 'Teeth brushing', 'tooth', 'brand', 'check'], ['massage', 'Massage', 'hand', 'pumping', 'timer'],
    ['screen', 'Screen time', 'tv', 'note', 'timer']
  ];
  var ICONS = ['sun', 'roll', 'bath', 'book', 'ball', 'leaf', 'heart', 'scissors', 'tooth', 'hand', 'tv', 'music', 'star', 'smile', 'flag', 'moon'];
  var COLORS = ['activity', 'feeding', 'sleep', 'milestone', 'growth', 'pumping', 'brand', 'note'];
  P.routines = function () {
    var st = P.st;
    if (!st.routines) st.routines = PRESETS.map(function (p, i) { return { id: p[0], name: p[1], icon: p[2], color: p[3], mode: p[4], preset: true, hidden: i >= 6, remind: null }; });
    return st.routines;
  };
  function rById(id) { return P.routines().filter(function (r) { return r.id === id; })[0]; }
  function rFor(log) { var d = log.d || {}; return (d.rid && rById(d.rid)) || P.routines().filter(function (r) { return r.name === d.kind; })[0] || null; }
  P.routineOf = rFor;

  SH.activity = function (s) {
    var t = P.st.timers.tummy;
    if (t) { var r = t.rid && rById(t.rid); return K.sheetH(esc(t.name || 'Tummy time'), 'Started ' + F.time(t.start)) + '<div class="bigclock" data-live="tummy" style="margin:var(--space-3) 0 var(--space-3)"></div>' + K.nudge('Started', 'tummy', t.start) + K.btn('Stop & save', 'data-a="tummystop"') + '<div class="center" style="margin-top:var(--space-2)"><button class="linkbtn" data-a="actcancel">Cancel ' + esc((r && r.name || 'timer').toLowerCase()) + '</button></div>'; }
    s = s || {};
    var vis = P.routines().filter(function (r) { return !r.hidden; });
    return K.sheetH('Routines', 'Timer ones start a clock. The others save in one tap.') + K.ago('Started', 'ago', s.ago) +
      '<div class="rgrid">' + vis.map(function (r) { return '<button class="rb" style="--c:var(--' + r.color + ');--cs:var(--' + r.color + '-soft)" data-a="actlog" data-v="' + r.id + '"><span class="ri">' + ic(r.icon) + '</span><b>' + esc(r.name) + '</b><small>' + (r.mode === 'timer' ? 'Timer' : 'Tap to log') + '</small></button>'; }).join('') + '</div>' +
      '<button class="addrow" data-a="rmanage">' + ic('gear') + 'Create or edit routines</button>';
  };
  A.rmanage = function () { P.ui.sheet = null; P.go('routines'); };
  A.actlog = function (v) {
    var s = P.ui.sheet || {}, ago = (+s.ago || 0) * MIN, r = rById(v) || rById('tummy');
    if (r.mode === 'timer') { P.st.timers.tummy = { start: P.now() - ago, rid: r.id, name: r.name, b: P.st.cur }; P.ui.sheet = null; P.toast(r.name + ' started' + (ago ? ' ' + F.durL(ago) + ' ago' : '')); P.render(); return; }
    P.ui.sheet = null; P.addLog('activity', P.now() - ago, { kind: r.name, rid: r.id }, null, { msg: r.name + ' saved' }); P.render();
  };
  A.tummystop = function () { var t = P.st.timers.tummy; P.st.timers.tummy = null; P.ui.sheet = null; P.addLog('activity', t.start, { kind: t.name || 'Tummy time', rid: t.rid || 'tummy', ms: P.now() - t.start }, null, { msg: (t.name || 'Tummy time') + ' saved · ' + F.durL(P.now() - t.start) }); P.render(); };
  A.actcancel = function () { P.st.timers.tummy = null; P.ui.sheet = null; P.toast('Timer cancelled'); P.render(); };

  S.routines = {
    group: 'Everyday', name: 'Routines',
    note: 'Presets like Huckleberry’s activities (tummy time, bath, reading, play, outside, skin-to-skin, nail trim, teeth, massage, screen time) plus routines the family creates: name, icon, colour, timer or tap-to-log, and an optional reminder. Hide what you don’t use; order is the order on the Routines sheet. Free forever.',
    try: ['Tap Create: “Baby yoga”, timer, music icon.', 'Show Nail trim, then move it up.', 'Open + → Routines to see the result.'],
    render: function () {
      var rs = P.routines(), vis = rs.filter(function (r) { return !r.hidden; }), hid = rs.filter(function (r) { return r.hidden; });
      var week = P.logs(P.now() - 7 * DAY, Infinity, 'activity');
      function row(r, i, list) {
        var n = week.filter(function (l) { var x = rFor(l); return x && x.id === r.id; }).length;
        return '<div class="ab-li rrow"><span class="ico" style="background:var(--' + r.color + '-soft);color:var(--' + r.color + ')">' + ic(r.icon) + '</span><button class="t tbtn" data-a="redit" data-v="' + r.id + '"><b>' + esc(r.name) + '</b><span>' + (r.mode === 'timer' ? 'Timer' : 'Tap to log') + (r.remind ? ' · reminder ' + r.remind : '') + (n ? ' · ' + n + '× this week' : '') + '</span></button>' +
          (r.hidden ? '' : '<button class="icb sm" data-a="rmove" data-v="' + r.id + '|-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>' + ic('chevron') + '</button>') +
          K.sw('__rhide.' + r.id, !r.hidden, (r.hidden ? 'Show ' : 'Hide ') + r.name).replace('data-a="toggle" data-v="__rhide.' + r.id + '"', 'data-a="rhide" data-v="' + r.id + '"') + '</div>';
      }
      return '<div class="body">' + K.nav({ title: 'Routines', right: ['Create', 'data-a="redit"'], rightBrand: true }) +
        '<div class="over">On the Routines sheet<span style="font-weight:500;color:var(--ink-tertiary)">' + vis.length + '</span></div>' + K.list(vis.map(row)) +
        (hid.length ? '<div class="over">Hidden</div>' + K.list(hid.map(row)) : '') +
        '<p class="fine">Every routine log can carry a note and photos. Routines are shared by the whole family.</p></div>';
    }
  };
  A.rhide = function (v) { var r = rById(v); if (!r) return; r.hidden = !r.hidden; if (!r.hidden) { var rs = P.routines(), i = rs.indexOf(r); rs.splice(i, 1); var last = 0; rs.forEach(function (x, j) { if (!x.hidden) last = j + 1; }); rs.splice(last, 0, r); } P.render(); };
  A.rmove = function (v) { var p = v.split('|'), rs = P.routines(), r = rById(p[0]), i = rs.indexOf(r), j = i + +p[1]; if (j < 0 || j >= rs.length) return; rs.splice(i, 1); rs.splice(j, 0, r); P.render(); };
  A.redit = function (v) {
    var r = v ? rById(v) : null;
    P.st.__r = { name: r ? r.name : '', rt: '18:30' };
    P.sheet('routine', { rid: v || null, icon: r ? r.icon : 'star', color: r ? r.color : 'activity', mode: r ? r.mode : 'timer', remind: !!(r && r.remind) });
  };
  SH.routine = function (s) {
    var f = P.st.__r || {}, r = s.rid ? rById(s.rid) : null;
    return K.sheetH(r ? 'Edit routine' : 'Create a routine', r && r.preset ? 'A preset — rename it or change how it works.' : 'Anything you do with your baby, your way.') +
      '<div class="rprev" style="--c:var(--' + s.color + ');--cs:var(--' + s.color + '-soft)"><span class="ri">' + ic(s.icon) + '</span><b>' + esc(f.name || 'New routine') + '</b><small>' + (s.mode === 'timer' ? 'Timer' : 'Tap to log') + '</small></div>' +
      '<div class="fld"><label for="rn">Name</label><input id="rn" class="inp" data-in="__r.name" data-rerender placeholder="e.g. Baby yoga" maxlength="24" value="' + esc(f.name || '') + '"></div>' +
      '<div class="fld"><label>How it’s logged</label>' + K.seg('__s.mode', [['timer', 'Start a timer'], ['check', 'One tap, no timer']], s.mode) + '</div>' +
      '<div class="fld"><label>Icon</label><div class="icgrid">' + ICONS.map(function (x) { return '<button class="icp' + (s.icon === x ? ' on' : '') + '" data-a="set" data-v="__s.icon=' + x + '" aria-label="' + x + '" aria-pressed="' + (s.icon === x) + '">' + ic(x) + '</button>'; }).join('') + '</div></div>' +
      '<div class="fld"><label>Color</label><div class="colgrid">' + COLORS.map(function (c) { return '<button class="colp' + (s.color === c ? ' on' : '') + '" style="--c:var(--' + c + ')" data-a="set" data-v="__s.color=' + c + '" aria-label="' + c + '" aria-pressed="' + (s.color === c) + '"></button>'; }).join('') + '</div></div>' +
      '<div class="ab-li" style="padding:0 0 var(--space-5)"><span class="t"><b>Daily reminder</b><span>A gentle nudge, never a rule</span></span>' + (s.remind ? '<input type="time" class="inp tinp" data-in="__r.rt" value="' + esc(f.rt || '18:30') + '" aria-label="Reminder time">' : '') + '<button class="ab-switch' + (s.remind ? ' on' : '') + '" data-a="set" data-v="__s.remind=' + !s.remind + '" role="switch" aria-checked="' + !!s.remind + '" aria-label="Daily reminder"></button></div>' +
      K.btn(r ? 'Save' : 'Create routine', 'data-a="rsave"') + (r && !r.preset ? '<div class="center" style="margin-top:var(--space-2)"><button class="linkbtn danger" data-a="rdel">Delete routine</button></div><p class="fine">Past logs stay in the timeline.</p>' : '');
  };
  function t12(s) { var p = (s || '18:30').split(':'), h = +p[0]; return (h % 12 || 12) + ':' + p[1] + ' ' + (h < 12 ? 'AM' : 'PM'); }
  A.rsave = function () {
    var s = P.ui.sheet, f = P.st.__r || {}, name = (f.name || '').trim(); if (!name) { P.toast('Give it a name'); P.render(); return; }
    var r = s.rid ? rById(s.rid) : { id: 'r' + P.id(), preset: false, hidden: false };
    Object.assign(r, { name: name, icon: s.icon, color: s.color, mode: s.mode, remind: s.remind ? t12(f.rt) : null });
    if (!s.rid) { var rs = P.routines(), last = 0; rs.forEach(function (x, j) { if (!x.hidden) last = j + 1; }); rs.splice(last, 0, r); }
    P.st.__r = {}; P.ui.sheet = null; P.toast(s.rid ? 'Routine saved' : name + ' added to your routines'); P.render();
  };
  A.rdel = function () { var s = P.ui.sheet, rs = P.routines(), r = rById(s.rid); rs.splice(rs.indexOf(r), 1); P.ui.sheet = null; P.toast(r.name + ' deleted · past logs kept'); P.render(); };

  /* ---------- Firsts ---------- */
  var FIRSTS = [
    ['smile', 'First smile'], ['laugh', 'First laugh'], ['roll', 'Rolled over'], ['sit', 'Sat up'], ['crawl', 'Crawled'], ['tooth', 'First tooth'],
    ['food', 'First food'], ['word', 'First word'], ['steps', 'First steps'], ['night', 'Slept through the night'], ['bath', 'First bath'],
    ['haircut', 'First haircut'], ['wave', 'Waved bye-bye'], ['trip', 'First trip'], ['holiday', 'First holiday']
  ];
  function fs() { var st = P.st; if (!st.firsts) st.firsts = []; return st.firsts; }
  function fById(id) { return fs().filter(function (x) { return x.id === id; })[0]; }
  P.photoHosts = P.photoHosts || [];
  P.photoHosts.push(function (id) {
    if (id === 'firstdraft') { var st = P.st; st.__first = st.__first || {}; st.__first.photos = st.__first.photos || []; return { d: st.__first, title: 'New first', back: 'data-a="photoback"' }; }
    if (id.indexOf('first:') === 0) { var f = fById(id.slice(6)); if (f) { f.photos = f.photos || []; return { d: f, title: esc(f.name) + ' · ' + F.date(f.t), back: 'data-a="photoback"' }; } }
    return null;
  });
  function foodFirsts() { return P.logs(0, Infinity, 'solids').filter(function (l) { return l.d.first; }).map(function (l) { return { id: 'food-' + l.id, name: 'First taste of ' + l.d.food.toLowerCase(), t: l.t, food: true, lid: l.id }; }); }

  S.firsts = {
    group: 'Memories', name: 'Firsts',
    note: 'The baby’s own history: first smile, first tooth, first word, first steps — presets and anything the family adds, each with a date, a note, photos and who was there. First foods from Solids land here on their own. A share card goes to family in one tap.',
    try: ['Tap “First steps” under Still to come.', 'Add a custom first: “First time at the beach”.', 'Tap a first, then Share card.'],
    render: function () {
      var b = P.baby(), list = fs().concat(foodFirsts()).sort(function (a, c) { return c.t - a.t; }), have = {};
      fs().forEach(function (f) { if (f.key) have[f.key] = 1; });
      var todo = FIRSTS.filter(function (x) { return !have[x[0]]; });
      return '<div class="body">' + K.nav({ title: 'Firsts', right: ['Add', 'data-a="firstnew"'], rightBrand: true }) +
        '<p class="sub" style="margin:0 0 var(--space-4)">' + esc(b.name) + '’s story, one first at a time.</p>' +
        (list.length ? '<div class="ftl">' + list.map(function (f) {
          var ph = (f.photos || [])[0];
          return '<button class="fti" data-a="' + (f.food ? 'editlog' : 'firstopen') + '" data-v="' + (f.food ? f.lid : f.id) + '"><span class="fdot">' + ic(f.food ? 'spoon' : 'star') + '</span><span class="ftx"><small>' + F.date(f.t) + ' · ' + ageAt(b, f.t) + '</small><b>' + esc(f.name) + '</b>' + (f.note ? '<span>' + esc(f.note.length > 80 ? f.note.slice(0, 78) + '…' : f.note) + '</span>' : '') + (f.who && f.who.length ? '<span class="who">With ' + esc(f.who.join(', ')) + '</span>' : '') + '</span>' + (ph ? '<span class="fph" style="background-image:url(' + P.photo(ph) + ')"></span>' : '') + '</button>';
        }).join('') + '</div>' : '<div class="card empty"><b>No firsts yet</b>Tap one below when it happens — or add your own.</div>') +
        '<div class="over">Still to come</div><div class="ab-pills">' + todo.map(function (x) { return '<button class="ab-pill" data-a="firstnew" data-v="' + x[0] + '">' + ic('plus') + ' ' + x[1] + '</button>'; }).join('') + '</div>' +
        '<p class="fine">Every baby has their own timing. Firsts are memories, not a checklist — milestones by age are in Milestones.</p></div>';
    }
  };
  function ageAt(b, t) { var m = (t - b.birth) / (DAY * 30.4375); if (m < 1) return Math.max(0, Math.round((t - b.birth) / DAY / 7)) + ' wk'; if (m < 24) return Math.floor(m) + ' mo'; return Math.floor(m / 12) + ' yr'; }
  A.firstnew = function (v) {
    var pre = v ? FIRSTS.filter(function (x) { return x[0] === v; })[0] : null;
    P.st.__first = { name: pre ? pre[1] : '', note: '', date: new Date(P.now()).toISOString().slice(0, 10), photos: [] };
    P.sheet('first', { key: pre ? pre[0] : null, who: [P.st.user.name], fid: null });
  };
  A.firstopen = function (v) {
    var f = fById(v); if (!f) return; var d = new Date(f.t);
    P.st.__first = { name: f.name, note: f.note || '', date: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) };
    P.sheet('first', { key: f.key || null, who: (f.who || []).slice(), fid: f.id });
  };
  SH.first = function (s) {
    var st = P.st, f = st.__first || {}, rec = s.fid ? fById(s.fid) : null, people = st.circle.map(function (c) { return c.you ? st.user.name : c.name; });
    (s.who || []).forEach(function (w) { if (people.indexOf(w) < 0) people.push(w); });
    return K.sheetH(rec ? esc(rec.name) : 'A first', rec ? F.date(rec.t) + ' · saved by ' + esc(rec.by) : 'Write it down while it’s fresh.') +
      (s.key && !rec ? '' : '<div class="fld"><label for="fn">What happened</label><input id="fn" class="inp" data-in="__first.name" placeholder="e.g. First time at the beach" value="' + esc(f.name || '') + '"></div>') +
      (s.key && !rec ? '<div class="rprev" style="--c:var(--milestone);--cs:var(--milestone-soft)"><span class="ri">' + ic('star') + '</span><b>' + esc(f.name) + '</b></div>' : '') +
      '<div class="fld"><label for="fd">When</label><input id="fd" type="date" class="inp" data-in="__first.date" value="' + esc(f.date || '') + '" max="' + new Date(P.now()).toISOString().slice(0, 10) + '"></div>' +
      '<div class="fld"><label>Who was there</label><div class="ab-pills">' + people.map(function (n) { var on = (s.who || []).indexOf(n) >= 0; return '<button class="ab-pill' + (on ? ' on' : '') + '" data-a="firstwho" data-v="' + esc(n) + '" aria-pressed="' + on + '">' + esc(n) + '</button>'; }).join('') + '</div></div>' +
      '<div class="fld"><label for="fx">The story <span class="opt">· optional</span></label><textarea id="fx" class="inp" rows="3" data-in="__first.note" placeholder="Three wobbly steps from the couch to Dad…">' + esc(f.note || '') + '</textarea></div>' +
      '<div class="fld"><label>Photos</label>' + K.photos(rec ? { id: 'first:' + rec.id, d: rec } : { id: 'firstdraft', d: st.__first || {} }) + '</div>' +
      K.btn(rec ? 'Save' : 'Save this first', 'data-a="firstsave"') +
      (rec ? '<div style="height:var(--space-3)"></div>' + K.btn(ic('share') + ' Share card', 'data-a="firstshare"', 'ab-btn-secondary') + '<div class="center" style="margin-top:var(--space-2)"><button class="linkbtn danger" data-a="firstdel">Delete</button></div>' : '');
  };
  A.firstwho = function (v) { var w = P.ui.sheet.who = P.ui.sheet.who || [], i = w.indexOf(v); if (i >= 0) w.splice(i, 1); else w.push(v); P.render(); };
  function dateMs(str) { if (!str) return P.now(); var p = str.split('-'), t = new Date(+p[0], +p[1] - 1, +p[2], 12).getTime(); return P.mid(t) === P.mid(P.now()) ? P.now() : Math.min(P.now(), t); }
  A.firstsave = function () {
    var st = P.st, s = P.ui.sheet, f = st.__first || {}, name = (f.name || '').trim(); if (!name) { P.toast('Say what happened'); P.render(); return; }
    var t = dateMs(f.date);
    if (s.fid) { var r = fById(s.fid); Object.assign(r, { name: name, t: t, note: (f.note || '').trim(), who: (s.who || []).slice() }); st.__first = {}; P.ui.sheet = null; P.toast('Saved'); P.render(); return; }
    var rec = { id: P.id(), key: s.key, name: name, t: t, note: (f.note || '').trim(), who: (s.who || []).slice(), photos: (f.photos || []).slice(), by: st.user.name };
    fs().push(rec); st.__first = {};
    P.addLog('milestone', t, { name: name, firstId: rec.id }, null, { msg: name + ' · saved to Firsts', quiet: false });
    P.ui.sheet = null; P.render();
  };
  A.firstdel = function () { var s = P.ui.sheet, list = fs(), r = fById(s.fid); list.splice(list.indexOf(r), 1); (r.photos || []).forEach(P.delPhoto); P.st.logs = P.st.logs.filter(function (l) { return !(l.d && l.d.firstId === r.id); }); P.ui.sheet = null; P.toast('First deleted'); P.render(); };
  A.firstshare = function () { var s = P.ui.sheet; P.sheet('firstcard', { fid: s.fid, keepFor: true, ret: JSON.parse(JSON.stringify(s)) }); };
  SH.firstcard = function (s) {
    var r = fById(s.fid), b = P.baby(), ph = r && (r.photos || [])[0];
    if (!r) return K.sheetH('Not found');
    return K.sheetH('Share card', 'Goes to the share sheet in the app.') +
      '<div class="fcard"' + (ph ? ' style="background-image:linear-gradient(180deg,transparent 40%,rgba(0,0,0,.55)),url(' + P.photo(ph) + ')"' : '') + '><span class="fck">' + ic('star') + ' ' + esc(b.name) + ' · ' + ageAt(b, r.t) + '</span><b>' + esc(r.name) + '</b><small>' + F.long(r.t) + '</small><i>' + esc(P.brand.appName || '') + '</i></div>' +
      K.btn(ic('share') + ' Share', 'data-a="toast" data-v="In the app this opens the share sheet with the card"') + '<div style="height:var(--space-3)"></div>' + K.btn('Back', 'data-a="photoback"', 'ab-btn-secondary');
  };
})();
