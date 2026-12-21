/* Learn (V3.9): short articles by age and topic, saved for later, one pick for the baby's age on
   Today. Import (V3.9): bring logs from another app's CSV. Camera (V3.10): a concept, marked
   "Coming later". Sample content written for the prototype; pediatric review comes before launch. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, U = P.U, A = P.A, S = P.SCR, SH = P.SH, T = P.T;
  var MIN = P.MIN, HR = P.HR, DAY = P.DAY;
  var NAME = (P.brand && P.brand.appName) || '';

  /* ---------- Articles ---------- */
  var TOPICS = [['sleep', 'Sleep', 'moon'], ['feeding', 'Feeding', 'heart'], ['development', 'Development', 'star'], ['health', 'Health', 'health'], ['parent', 'You', 'smile']];
  var ARTS = [
    { id: 'a1', topic: 'sleep', from: 0, to: 12, min: 3, title: 'Wake windows, explained', sum: 'Why the time awake between sleeps matters more than the clock.',
      body: ['A wake window is the stretch your baby is awake between two sleeps. Newborns manage about 45 minutes to an hour; by six months many babies stay awake two to three hours.', 'When a wake window runs long, babies often get overtired and fight sleep. When it is short, they may not be tired enough to fall asleep.', 'Use the window as a guide, then watch your baby: yawning, rubbing eyes, looking away and fussing are the cues that matter most. The nap card on Today counts from when your baby last woke up.'] },
    { id: 'a2', topic: 'sleep', from: 0, to: 12, min: 2, title: 'Safe sleep: the ABCs', sum: 'Alone, on the Back, in a Crib — every sleep, every time.',
      body: ['The American Academy of Pediatrics recommends that babies sleep Alone, on their Back, in a Crib or bassinet with a firm, flat mattress and a fitted sheet.', 'Keep pillows, blankets, bumpers and toys out of the sleep space. Room-sharing without bed-sharing is recommended for at least the first six months.', 'If your baby falls asleep in a car seat, swing or on you, move them to their crib when you can. Questions about your setup? Your pediatrician can help.'] },
    { id: 'a3', topic: 'feeding', from: 0, to: 6, min: 3, title: 'Is my baby eating enough?', sum: 'The signs that say yes — and when to call.',
      body: ['After the first week, most babies have at least six wet diapers a day. Steady weight gain at checkups is the clearest sign that feeding is going well.', 'Babies feed often — eight to twelve times a day in the early weeks is normal. Cluster feeding in the evening is common too.', 'Call your pediatrician if your baby has fewer wet diapers, seems very sleepy and hard to wake for feeds, or if you are worried. A lactation consultant can help with breastfeeding.'] },
    { id: 'a4', topic: 'feeding', from: 4, to: 12, min: 4, title: 'Starting solids', sum: 'Around six months, when your baby shows they are ready.',
      body: ['Most babies are ready for solids around six months. Signs of readiness: sitting with support, good head control, interest in your food, and no longer pushing food out with the tongue.', 'Start with small amounts of single foods. Breast milk or formula is still the main source of nutrition in the first year.', 'Common allergens such as peanut and egg are often introduced early — ask your pediatrician how and when for your baby. Log each first food in Solids; it goes to Firsts.'] },
    { id: 'a5', topic: 'development', from: 0, to: 6, min: 2, title: 'Tummy time without tears', sum: 'A few minutes, a few times a day, adds up.',
      body: ['Tummy time builds the neck, shoulder and arm strength your baby needs to roll, sit and crawl. Start from the first days home with a minute or two at a time.', 'Many babies protest at first. Try it on your chest, across your lap, or with a mirror or your face at their level.', 'Aim for short sessions several times a day, always while awake and watched. The Tummy time routine keeps the minutes for you.'] },
    { id: 'a6', topic: 'health', from: 0, to: 36, min: 3, title: 'Fever in babies: when to call', sum: 'The numbers that matter, by age and by thermometer.',
      body: ['For a baby under 3 months, a temperature of 100.4°F (38°C) or higher taken rectally needs a call to your pediatrician right away, day or night.', 'For older babies, how your child looks and acts matters as much as the number. Call your pediatrician if you are worried, if the fever lasts, or if your child seems unwell.', 'We never suggest medicines or doses. Ask your pediatrician what to give and how much. Emergency: call 911.'] },
    { id: 'a7', topic: 'health', from: 4, to: 24, min: 2, title: 'Teething', sum: 'Drool, chewing, and a few rough nights.',
      body: ['The first tooth often arrives between six and twelve months. Drooling, chewing on everything and fussiness are common.', 'A clean, chilled (not frozen) teething ring or a gentle gum rub with a clean finger can help. Avoid teething gels and necklaces.', 'Teething does not cause high fevers. A fever or a baby who seems sick is a reason to call your pediatrician. Log the first tooth in Firsts.'] },
    { id: 'a8', topic: 'sleep', from: 3, to: 6, min: 3, title: 'The 4-month sleep change', sum: 'Why a good sleeper can start waking again.',
      body: ['Around four months, many babies start sleeping more like adults, with lighter stretches between cycles. Night wakings can come back for a while.', 'A consistent bedtime routine and putting your baby down drowsy but awake can help them link sleep cycles.', 'It usually settles in a few weeks. The Night view shows how the wakings change from one week to the next.'] },
    { id: 'a9', topic: 'parent', from: 0, to: 12, min: 3, title: 'Taking care of you', sum: 'Baby blues, postpartum depression, and where to get help.',
      body: ['Feeling weepy or overwhelmed in the first two weeks after birth is common. If low mood, anxiety or hopelessness lasts longer or feels heavy, it may be postpartum depression — and it is treatable.', 'Talk to your own doctor or midwife. Postpartum Support International: 1-800-944-4773. The National Maternal Mental Health Hotline: 1-833-852-6262, any time.', 'If you are thinking about harming yourself, call or text 988 now. Partners can be affected too.'] },
    { id: 'a10', topic: 'development', from: 0, to: 36, min: 2, title: 'Reading to your baby', sum: 'It is never too early, and it does not need to be long.',
      body: ['Reading aloud builds language long before your baby understands the words. The rhythm of your voice is what matters at first.', 'Board books with faces, high contrast and simple words work well. Let your baby touch, chew and turn the pages.', 'A few minutes as part of bedtime is enough. The Reading routine can remind you.'] },
    { id: 'a11', topic: 'health', from: 0, to: 12, min: 2, title: 'What diaper colors mean', sum: 'Most colors are normal. Three are a reason to call.',
      body: ['Yellow, mustard, green, tan and brown poop are all normal, and they change with feeding. Breastfed babies often have seedy, mustard-yellow poop.', 'Call your pediatrician about red (it may be blood), black after the first few days, or white, gray or very pale poop.', 'Watery poop many times a day, or fewer wet diapers than usual, can mean dehydration. The Diaper sheet shows this guidance next to the color.'] },
    { id: 'a12', topic: 'feeding', from: 12, to: 48, min: 3, title: 'Picky eating in toddlers', sum: 'You decide what and when. They decide how much.',
      body: ['Toddlers often eat a lot one day and very little the next. Over a week, it usually balances out.', 'Offer a new food many times alongside foods they already like. Avoid pressure and bribes.', 'Concerned about growth or very limited foods? Your pediatrician can check the growth chart with you.'] }
  ];
  P.ARTICLES = ARTS;
  function forAge(b) { var m = F.months(b.birth); return ARTS.filter(function (a) { return m >= a.from && m < a.to; }); }
  function artCard(a, sm) {
    var t = TOPICS.filter(function (x) { return x[0] === a.topic; })[0], saved = (P.st.saved || []).indexOf(a.id) >= 0;
    return '<button class="art' + (sm ? ' sm' : '') + '" data-a="artopen" data-v="' + a.id + '"><span class="artk k-' + (a.topic === 'development' ? 'milestone' : a.topic === 'parent' ? 'feeding' : a.topic) + '">' + ic(t[2]) + '</span><span class="t"><small>' + t[1] + ' · ' + a.min + ' min read' + (saved ? ' · saved' : '') + '</small><b>' + esc(a.title) + '</b>' + (sm ? '' : '<span>' + esc(a.sum) + '</span>') + '</span></button>';
  }
  S.learn = {
    group: 'Memories', name: 'Learn',
    note: 'Short articles by age and topic — sleep, feeding, development, health, and the parent. "For Mia" shows what fits her age now; save any article for later. Sample text written for the prototype; every article gets a pediatric review line before launch. Health articles route to the pediatrician and never give doses.',
    try: ['Tap “Saved” after saving an article.', 'Switch to Feeding.'],
    render: function () {
      var st = P.st, b = P.baby(), tp = st.learnT || 'for', list = tp === 'for' ? forAge(b) : tp === 'saved' ? ARTS.filter(function (a) { return (st.saved || []).indexOf(a.id) >= 0; }) : ARTS.filter(function (a) { return a.topic === tp; });
      return '<div class="body">' + K.nav({ title: 'Learn' }) +
        '<div class="pillscroll" data-drag>' + K.pills('learnT', [['for', 'For ' + esc(b.name)]].concat(TOPICS.map(function (t) { return [t[0], t[1]]; }), [['saved', ic('book') + ' Saved']]), tp) + '</div>' +
        (list.length ? list.map(function (a) { return artCard(a); }).join('') : '<div class="card empty"><b>' + (tp === 'saved' ? 'Nothing saved yet' : 'Nothing here yet') + '</b>' + (tp === 'saved' ? 'Tap Save on any article to keep it here.' : '') + '</div>') +
        '<p class="fine">Written for this prototype. Before launch, each article is reviewed by a pediatrician and shows who reviewed it and when. Not medical advice.</p></div>';
    }
  };
  A.artopen = function (v) { P.st.artSel = v; P.go('article'); };
  S.article = {
    group: 'Memories', name: 'Article', hidden: true,
    note: 'One article: plain words, the source it follows, a save button, and a link back to the part of the app it relates to.',
    render: function () {
      var st = P.st, a = ARTS.filter(function (x) { return x.id === st.artSel; })[0] || ARTS[0], t = TOPICS.filter(function (x) { return x[0] === a.topic; })[0], saved = (st.saved || []).indexOf(a.id) >= 0;
      var rel = { sleep: ['night', 'Open the Night view'], feeding: ['history', 'See feeds in History'], development: ['firsts', 'Open Firsts'], health: ['health', 'Open Health'], parent: ['recovery', 'Your recovery check-in'] }[a.topic];
      var more = ARTS.filter(function (x) { return x.topic === a.topic && x.id !== a.id; }).slice(0, 2);
      return '<div class="body">' + K.nav({ title: '', right: [saved ? 'Saved' : 'Save', 'data-a="artsave" data-v="' + a.id + '"'], rightBrand: !saved }) +
        '<span class="sub" style="margin:0">' + t[1] + ' · ' + a.min + ' min read · ages ' + (a.from < 1 ? '0' : a.from) + '–' + a.to + ' months</span><h1 class="t" style="font-size:28px;line-height:34px;margin:var(--space-2) 0 var(--space-4)">' + esc(a.title) + '</h1>' +
        a.body.map(function (p) { return '<p class="artp">' + esc(p) + '</p>'; }).join('') +
        '<div class="card" style="background:var(--surface-2);font:400 12px/17px var(--font-sans);color:var(--ink-secondary)">Follows guidance from the American Academy of Pediatrics and the CDC. Pediatric review: before launch. This is general information — your pediatrician knows your baby.</div>' +
        K.btn(rel[1], 'data-go="' + rel[0] + '"', 'ab-btn-secondary') +
        (more.length ? '<div class="over">More on ' + t[1].toLowerCase() + '</div>' + more.map(function (x) { return artCard(x, true); }).join('') : '') + K.safety() + '</div>';
    }
  };
  A.artsave = function (v) { var s = P.st.saved = P.st.saved || [], i = s.indexOf(v); if (i >= 0) { s.splice(i, 1); P.toast('Removed from Saved'); } else { s.push(v); P.toast('Saved for later'); } P.render(); };
  /* One article for this age on Today (a card the family can turn off in Settings → Today screen) */
  P.learnCard = function () {
    var st = P.st, b = P.baby(); if (P.tracking(b) === 'kid' || (st.prefs && st.prefs.learnHide === P.mid(P.now()))) return '';
    var list = forAge(b).filter(function (a) { return (st.read || []).indexOf(a.id) < 0; }); if (!list.length) return '';
    var a = list[Math.floor(P.mid(P.now()) / DAY) % list.length];
    return '<div class="over">For ' + esc(b.name) + '’s age<button data-go="learn">Learn</button></div>' + artCard(a, true);
  };
  var prevOpen = A.artopen; A.artopen = function (v) { var r = P.st.read = P.st.read || []; if (r.indexOf(v) < 0) r.push(v); prevOpen(v); };

  /* ---------- Import from another app ---------- */
  var SOURCES = [['huckleberry', 'Huckleberry', 'Its CSV export'], ['nara', 'Nara Baby', 'Its CSV export'], ['babytracker', 'Baby Tracker', 'Its CSV export'], ['other', 'Another app or a spreadsheet', 'Any CSV with a date, a type and a time']];
  S.import = {
    group: 'Settings', name: 'Import',
    note: 'Switching apps should not mean starting over. Pick the app, export a CSV there, choose the file here, check the preview, import. In this prototype the CSV is read on the phone for real (simple columns: Type, Start, End, Duration, Amount, Notes); the app maps each app’s own format. Nothing leaves the device until you import.',
    try: ['Tap “Try a sample file” to see the preview.', 'Import, then open History.'],
    render: function () {
      var st = P.st, im = st.__imp || {}, src = im.src || 'huckleberry', s = SOURCES.filter(function (x) { return x[0] === src; })[0];
      var rows = im.rows || null, counts = {};
      (rows || []).forEach(function (r) { counts[r.type] = (counts[r.type] || 0) + 1; });
      return '<div class="body">' + K.nav({ title: 'Import' }) +
        '<p class="sub" style="margin:0 0 var(--space-4)">Bring ' + esc(P.baby().name) + '’s history from another app. Your old logs keep their dates and notes.</p>' +
        '<div class="over" style="margin-top:0">1 · From</div>' + K.list(SOURCES.map(function (x) { return K.opt ? K.opt({ title: x[1], sub: x[2], on: src === x[0], attr: 'data-a="set" data-v="__imp.src=' + x[0] + '"' }) : ''; })) +
        '<div class="over">2 · Choose the file</div><div class="card"><p style="font:400 14px/20px var(--font-sans);margin:0 0 var(--space-3)">' + (src === 'other' ? 'Save your spreadsheet as CSV' : 'In ' + esc(s[1]) + '’s settings, look for <b>Export</b> and choose <b>CSV</b>') + '. Save the file, then pick it here.</p>' +
        '<label class="ab-btn ab-btn-secondary ab-btn-block filebtn">' + ic('download') + ' Choose CSV file<input type="file" accept=".csv,text/csv" data-change="impfile"></label>' +
        '<div class="center" style="margin-top:var(--space-2)"><button class="linkbtn" data-a="impsample">Try a sample file</button></div></div>' +
        (rows ? '<div class="over">3 · Check and import</div><div class="card"><b style="display:block;font:600 16px/22px var(--font-sans)">' + esc(im.name || 'file.csv') + '</b><span class="sub" style="margin:0">' + rows.length + ' logs · ' + (rows.length ? F.date(rows[0].t) + ' – ' + F.date(rows[rows.length - 1].t) : '') + (im.skipped ? ' · ' + im.skipped + ' rows skipped' : '') + '</span>' +
          '<div class="kpis k4" style="margin:var(--space-3) 0 0">' + Object.keys(counts).slice(0, 4).map(function (k) { return '<div><b>' + counts[k] + '</b><span>' + T[k].label.toLowerCase() + '</span></div>'; }).join('') + '</div>' +
          '<div class="tl" style="margin-top:var(--space-3)">' + rows.slice(-3).reverse().map(function (r) { return P.tlItem({ id: 'prev', type: r.type, t: r.t, end: r.end, d: r.d, by: 'Import' }).replace('data-a="editlog"', 'data-a="none"'); }).join('') + '</div></div>' +
          K.btn('Import ' + rows.length + ' logs', 'data-a="impgo"') + '<p class="fine">Duplicates (same kind at the same minute) are skipped. You can undo the import from History.</p>' : '') + '</div>';
    }
  };
  function parseCSV(txt) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < txt.length; i++) { var c = txt[i];
      if (q) { if (c === '"' && txt[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && txt[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c; }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) { return r.join('').trim(); });
  }
  function toLogs(table) {
    var h = table[0].map(function (x) { return x.trim().toLowerCase(); }), col = function (names) { for (var i = 0; i < names.length; i++) { var j = h.indexOf(names[i]); if (j >= 0) return j; } return -1; };
    var cT = col(['type', 'activity', 'kind', 'event']), cS = col(['start', 'start time', 'date', 'time', 'datetime']), cE = col(['end', 'end time']), cD = col(['duration', 'duration (min)', 'minutes']), cA = col(['amount', 'amount (ml)', 'quantity', 'volume']), cN = col(['notes', 'note', 'comment']);
    var out = [], skipped = 0;
    table.slice(1).forEach(function (r) {
      var ty = (r[cT] || '').toLowerCase(), t = Date.parse((r[cS] || '').replace(' ', 'T')) || Date.parse(r[cS] || ''), e = cE >= 0 ? Date.parse((r[cE] || '').replace(' ', 'T')) || Date.parse(r[cE] || '') : NaN, dur = parseFloat(r[cD]) || 0, amt = parseFloat(r[cA]) || 0, note = cN >= 0 ? (r[cN] || '').trim() : '';
      if (!t || isNaN(t)) { skipped++; return; }
      if (!e && dur) e = t + dur * MIN;
      var l = null;
      if (/sleep|nap/.test(ty)) l = { type: 'sleep', d: { where: 'Crib' }, end: e || t + 60 * MIN };
      else if (/breast|nurs/.test(ty)) l = { type: 'breast', d: { L: (dur || 15) * MIN / 2, R: (dur || 15) * MIN / 2 } };
      else if (/bottle|formula/.test(ty)) l = { type: 'bottle', d: { ml: amt || 120, milk: /formula/.test(ty) ? 'formula' : 'breast' } };
      else if (/pump/.test(ty)) l = { type: 'pump', d: { L: (amt || 100) / 2, R: (amt || 100) / 2, side: 'both', min: dur || 15 } };
      else if (/diaper|nappy|pee|poo/.test(ty)) l = { type: 'diaper', d: { kind: /both|mixed/.test(ty) ? 'both' : /dirty|poo/.test(ty) ? 'dirty' : /dry/.test(ty) ? 'dry' : 'wet' } };
      else if (/solid|food|meal/.test(ty)) l = { type: 'solids', d: { food: note || 'Food', amt: 'Some' } };
      else if (/temp/.test(ty)) l = { type: 'temp', d: { c: amt > 50 ? (amt - 32) * 5 / 9 : amt || 37, how: 'Forehead' } };
      else if (/tummy|bath|read|play|activ/.test(ty)) l = { type: 'activity', d: { kind: /tummy/.test(ty) ? 'Tummy time' : /bath/.test(ty) ? 'Bath' : /read/.test(ty) ? 'Reading' : 'Play', ms: dur * MIN || undefined } };
      if (!l) { skipped++; return; }
      if (note && l.type !== 'solids') l.d.note = note;
      l.t = t; if (l.type !== 'sleep') l.end = null;
      out.push(l);
    });
    out.sort(function (a, b) { return a.t - b.t; });
    return { rows: out, skipped: skipped };
  }
  A.impfile = function (val, el) {
    var f = el.files && el.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () { var res = toLogs(parseCSV(String(r.result || ''))); P.st.__imp = Object.assign({}, P.st.__imp || {}, { rows: res.rows, skipped: res.skipped, name: f.name }); if (!res.rows.length) P.toast('No logs found in this file — check the columns'); P.render(); }; r.readAsText(f);
  };
  A.impsample = function () {
    var d0 = P.mid(P.now()) - 40 * DAY, lines = ['Type,Start,End,Duration,Amount,Notes'];
    for (var k = 0; k < 5; k++) { var d = d0 + k * DAY, f = function (h, m) { var x = new Date(P.at(d, h, m)); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2) + ' ' + ('0' + x.getHours()).slice(-2) + ':' + ('0' + x.getMinutes()).slice(-2); };
      lines.push('Sleep,' + f(0, 30) + ',' + f(4, 10) + ',220,,', 'Breastfeeding,' + f(4, 20) + ',,18,,Left first', 'Diaper,' + f(4, 45) + ',,,,Wet', 'Bottle,' + f(9, 5) + ',,,120,', 'Nap,' + f(10, 15) + ',' + f(11, 30) + ',75,,', 'Tummy time,' + f(12, 0) + ',,6,,'); }
    var res = toLogs(parseCSV(lines.join('\n'))); P.st.__imp = Object.assign({}, P.st.__imp || {}, { rows: res.rows, skipped: res.skipped, name: 'sample-export.csv' }); P.render();
  };
  A.impgo = function () {
    var st = P.st, im = st.__imp || {}, have = {}, n = 0, grp = 'imp' + P.id();
    P.logs(0, Infinity).forEach(function (l) { have[l.type + Math.round(l.t / MIN)] = 1; });
    (im.rows || []).forEach(function (r) { if (have[r.type + Math.round(r.t / MIN)]) return; st.logs.push({ id: P.id(), b: st.cur, type: r.type, t: r.t, end: r.end, d: r.d, by: st.user.name, imp: grp }); n++; });
    st.logs.sort(function (a, c) { return a.t - c.t; }); st.__imp = {};
    P.toast(n + ' logs imported', { undo: grp, act: 'impundo' }); P.go('history');
  };
  A.impundo = function (v) { P.st.logs = P.st.logs.filter(function (l) { return l.imp !== v; }); P.ui.toast = null; P.toast('Import undone'); P.render(); };

  /* ---------- Baby camera (concept, V3.10) ---------- */
  S.camera = {
    group: 'Coming later', name: 'Baby camera (concept)',
    note: 'A concept for later, with a camera partner: live view, and moments the camera notices (fell asleep, woke, rolled over, someone came in) shown as suggestions the parent confirms into the log — never logged on its own. Not a medical device. Plus.',
    try: ['Tap “Add to log” on “Fell asleep”.', 'Tap “Not right” on another moment.'],
    render: function () {
      var st = P.st, b = P.baby(), n = P.now(), cm = st.cam = st.cam || {};
      var moments = [['m1', 'sleep', 'moon', 'Fell asleep', n - 52 * MIN, 'Still for 10 minutes, eyes closed'], ['m2', 'milestone', 'roll', 'Rolled onto ' + P.pr(b).p + ' side', n - 31 * MIN, 'Moved from back to side'], ['m3', 'sleep', 'sun', 'Woke up', n - 9 * MIN, 'Moving and making sounds'], ['m4', 'note', 'users', 'Someone came in', n - 7 * MIN, 'An adult at the crib']];
      return '<div class="body">' + K.nav({ title: 'Baby camera' }) +
        '<div class="soon"><span class="plus-tag">' + ic('sparkle').replace('<svg', '<svg style="width:12px;height:12px"') + ' Plus</span><b>Coming later</b><span>A concept to show the idea. No camera is connected.</span></div>' +
        '<div class="camv"><svg viewBox="0 0 340 220" aria-hidden="true"><defs><radialGradient id="cg" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="var(--sleep)" stop-opacity=".55"/><stop offset="1" stop-color="var(--ink)" stop-opacity=".95"/></radialGradient></defs><rect width="340" height="220" fill="url(#cg)"/><rect x="60" y="70" width="220" height="110" rx="14" fill="none" stroke="var(--surface-1)" stroke-opacity=".35" stroke-width="3"/><path d="M60 100h220M60 150h220" stroke="var(--surface-1)" stroke-opacity=".15"/><ellipse cx="170" cy="128" rx="58" ry="24" fill="var(--surface-1)" fill-opacity=".22"/><circle cx="128" cy="124" r="17" fill="var(--surface-1)" fill-opacity=".38"/></svg>' +
        '<span class="live"><i></i>Live</span><span class="camstat">71°F · 45% humidity · quiet</span><div class="snd">' + [3, 5, 2, 6, 4, 2, 3, 1, 2, 4].map(function (h) { return '<i style="height:' + h * 3 + 'px"></i>'; }).join('') + '</div></div>' +
        '<div class="over">Moments the camera noticed<span style="font-weight:500;color:var(--ink-tertiary)">You confirm</span></div>' +
        moments.map(function (m) {
          var s = cm[m[0]];
          return '<div class="card camm"><div class="card-h">' + K.cat(m[1], m[2], true) + '<span class="t"><b>' + m[3] + ' · ' + F.time(m[4]) + '</b><span>' + m[5] + '</span></span></div>' +
            (s === 'ok' ? '<span class="sub" style="margin:var(--space-2) 0 0;color:var(--success)">' + ic('check').replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"') + ' Added to the log</span>' : s === 'no' ? '<span class="sub" style="margin:var(--space-2) 0 0">Dismissed · this helps the camera learn</span>' :
              '<div class="row2"><button class="ab-btn ab-btn-primary sm" data-a="camok" data-v="' + m[0] + '">Add to log</button><button class="ab-btn ab-btn-secondary sm" data-a="camno" data-v="' + m[0] + '">Not right</button></div>') + '</div>';
        }).join('') +
        K.note('<b>Not a medical device.</b> The camera does not monitor breathing or heart rate and cannot prevent SIDS. Follow safe-sleep guidance: alone, on the back, in a crib.', 'health-soft') +
        '<p class="fine">Video stays private to your Care Circle. Nothing is logged without a tap from you.</p></div>';
    }
  };
  A.camok = function (v) {
    var st = P.st, n = P.now(); st.cam = st.cam || {}; st.cam[v] = 'ok';
    if (v === 'm1' || v === 'm3') { if (!st.cam.slept) { st.cam.slept = 1; P.addLog('sleep', n - 52 * MIN, { where: 'Crib', note: 'From the camera' }, n - 9 * MIN, { msg: 'Sleep added · from the camera' }); } else P.toast('Already in the log as one sleep'); }
    else if (v === 'm2') P.addLog('note', n - 31 * MIN, { text: 'Rolled onto ' + P.pr().p + ' side in the crib (camera)' }, null, { msg: 'Added to the log' });
    else P.addLog('note', n - 7 * MIN, { text: 'Someone came in (camera)' }, null, { msg: 'Added to the log' });
    P.render();
  };
  A.camno = function (v) { P.st.cam = P.st.cam || {}; P.st.cam[v] = 'no'; P.render(); };
})();
