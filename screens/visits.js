/* Doctor visits: checkups, sick visits, specialists, urgent care, ER, video visits, dentist, therapy.
   Each visit keeps the reason, date and time, doctor and clinic, who took the child, what was measured
   (→ Growth), vaccines given (→ Vaccines), medicines prescribed (→ Medicines & vitamins), what the
   doctor said in the family's words, questions asked and answered, photos, and a follow-up.
   Upcoming visits get a reminder and "who's taking them". We record; we never interpret. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, U = P.U, A = P.A, S = P.SCR, SH = P.SH;
  var MIN = P.MIN, HR = P.HR, DAY = P.DAY;

  var TYPES = [['checkup', 'Checkup', 'steth'], ['sick', 'Sick visit', 'thermo'], ['specialist', 'Specialist', 'user'], ['urgent', 'Urgent care', 'clock'], ['er', 'Emergency room', 'health'], ['tele', 'Video visit', 'phone'], ['dentist', 'Dentist', 'tooth'], ['therapy', 'Therapy', 'hand']];
  var REASONS = [['fever', 'Fever'], ['cold', 'Cold or stuffy nose'], ['cough', 'Cough'], ['ear', 'Ear'], ['eyes', 'Eyes'], ['skin', 'Skin or rash'], ['tummy', 'Vomiting or tummy'], ['poop', 'Poop or diarrhea'], ['feeding', 'Feeding'], ['sleep', 'Sleep'], ['breathing', 'Breathing'], ['injury', 'Fall or injury'], ['follow', 'Follow-up'], ['other', 'Something else']];
  var FOLLOW = [['', 'None'], ['7', 'In 1 week'], ['14', 'In 2 weeks'], ['30', 'In 1 month'], ['90', 'In 3 months']];
  function typ(k) { return TYPES.filter(function (t) { return t[0] === k; })[0] || TYPES[0]; }
  function reasonName(k) { var r = REASONS.filter(function (x) { return x[0] === k; })[0]; return r ? r[1] : k; }

  function list() { var st = P.st; st.visits = st.visits || []; return st.visits; }
  function byId(id) { return list().filter(function (v) { return v.id === id; })[0] || null; }
  function past() { return list().filter(function (v) { return v.status === 'done'; }).sort(function (a, b) { return b.t - a.t; }); }
  function planned(bid) { var vs = (bid && bid !== P.st.cur ? P.kid(bid).visits : list()) || []; return vs.filter(function (v) { return v.status === 'planned' && v.t > P.now() - 3 * HR; }).sort(function (a, b) { return a.t - b.t; }); }

  /* Title and detail used by the timeline, History, search and export */
  function vTitle(v) {
    if (v.type === 'checkup') return esc(v.reason || 'Checkup');
    var rs = (v.reasons || []).filter(function (r) { return r !== 'other'; }).slice(0, 2).map(reasonName);
    return typ(v.type)[1] + (rs.length ? ' · ' + rs.map(function (r, i) { return i ? r.toLowerCase() : r; }).join(', ') : v.reason ? ' · ' + esc(v.reason) : '');
  }
  P.visitTitle = vTitle;
  P.visitDetail = function (d) { return [d.doctor ? esc(d.doctor) : '', d.who && d.who.length ? 'with ' + names(d.who) : ''].filter(Boolean).join(' · '); };
  function names(a) { return a.length < 3 ? a.map(esc).join(' & ') : a.slice(0, -1).map(esc).join(', ') + ' & ' + esc(a[a.length - 1]); }
  function whenText(t) { return F.long(t) + ' · ' + F.time(t); }
  function inDays(t) { var d = Math.round((P.mid(t) - P.mid(P.now())) / DAY); return d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : 'In ' + d + ' days'; }

  /* The next visit anywhere in the app: a scheduled one first, else the next well-child checkup by age */
  var ageVisit = P.nextVisit;
  P.nextVisit = function (bid) {
    var p = planned(bid)[0], a = ageVisit(bid);
    if (p) return { m: a ? a.m : null, t: p.t, label: vTitle(p), planned: p };
    return a;
  };

  /* ---------- Doctor visits (list) ---------- */
  S.appt = {
    group: 'Health', name: 'Doctor visits',
    note: 'Every visit in one place: checkups, sick visits, specialists, urgent care, ER, video visits, dentist and therapy. Upcoming visits show who is taking the child and remind the day before. The questions list goes with the next visit. Free forever — it is the health record.',
    try: ['Tap the sick visit: reason, who took her, what the doctor said.', 'Tap Add: an ear visit at urgent care, taken by Dan, follow-up in 2 weeks.', 'On the 4-month checkup tap “It happened”.'],
    render: function () {
      var st = P.st, b = P.baby(), up = planned(), ps = past(), a = ageVisit(), hasCheck = up.some(function (v) { return v.type === 'checkup'; });
      var upHtml = up.map(function (v) {
        return '<div class="card vcard up"><button class="card-h medname" data-a="visitopen" data-v="' + v.id + '">' + K.cat('sleep', typ(v.type)[2]) + '<span class="t"><small>' + inDays(v.t) + ' · ' + F.short(v.t) + ' at ' + F.time(v.t) + '</small><b>' + vTitle(v) + '</b><span>' + [v.doctor, v.clinic].filter(Boolean).map(esc).join(' · ') + '</span></span><span style="width:18px;color:var(--ink-tertiary)">' + ic('chevron') + '</span></button>' +
          '<div class="vwho">' + (v.who && v.who.length ? ic('users') + names(v.who) + ' ' + (v.who.length > 1 ? 'are' : 'is') + ' taking ' + P.pr(b).o : ic('users') + '<span style="color:var(--warning)">Who is taking ' + P.pr(b).o + '?</span>') + (v.remind ? '<span class="vrem">' + ic('bell') + ' Reminder on</span>' : '') + '</div>' +
          (v.t < P.now() + 6 * HR ? '<div style="margin-top:var(--space-3)">' + K.btn('It happened — add notes', 'data-a="visitdone" data-v="' + v.id + '"') + '</div>' : '') + '</div>';
      }).join('');
      var sugg = !hasCheck && a ? '<div class="card vcard sugg"><div class="card-h">' + K.cat('sleep', 'calendar') + '<span class="t"><b>' + a.label + '</b><span>Due around ' + F.long(a.t).split(', ').slice(1).join(', ') + ' · AAP schedule</span></span></div><div style="margin-top:var(--space-3)">' + K.btn('Schedule it', 'data-a="visitnew" data-v="suggest"', 'ab-btn-secondary') + '</div></div>' : '';
      return '<div class="body">' + K.nav({ title: 'Doctor visits', right: ['Add', 'data-a="visitnew"'], rightBrand: true }) +
        '<div class="over" style="margin-top:0">Coming up</div>' + (upHtml + sugg || '<div class="empty"><b>Nothing scheduled</b>Add the next appointment so everyone knows who is taking ' + P.pr(b).o + '.</div>') +
        '<div class="over">Questions for the next visit<span style="font-weight:500;color:var(--ink-tertiary)">' + st.questions.filter(function (q) { return !q.done; }).length + ' open</span></div><div class="ab-list">' + st.questions.filter(function (q) { return !q.done; }).map(function (q) { var i = st.questions.indexOf(q); return '<button class="mst" data-a="qtoggle" data-v="' + i + '"><span class="ck"></span><span>' + esc(q.t) + '</span></button>'; }).join('') +
        '<div style="display:flex;gap:var(--space-3);padding:var(--space-3) var(--space-4)"><input class="inp" style="min-height:48px" data-in="__q" placeholder="Add a question" value="' + esc(st.__q || '') + '" aria-label="Add a question"><button class="icb" data-a="qadd" aria-label="Add question" style="background:var(--brand);color:var(--on-brand)">' + ic('plus') + '</button></div></div>' +
        '<div class="over">Past visits<span style="font-weight:500;color:var(--ink-tertiary)">' + ps.length + '</span></div>' +
        (ps.length ? K.list(ps.map(function (v) {
          var bits = [];
          if (v.vax && v.vax.length) bits.push(v.vax.length + (v.vax.length === 1 ? ' vaccine' : ' vaccines'));
          var g = v.growthId && st.growth.filter(function (x) { return x.id === v.growthId; })[0]; if (g) bits.push(U.w(g.g));
          var nm = st.meds.filter(function (m) { return m.visitId === v.id; }).length; if (nm) bits.push(nm + (nm === 1 ? ' medicine' : ' medicines'));
          return K.li({ icon: typ(v.type)[2], cat: v.type === 'checkup' ? 'sleep' : 'health', title: vTitle(v), sub: F.date(v.t) + (v.doctor ? ' · ' + esc(v.doctor) : '') + (v.who && v.who.length ? ' · with ' + names(v.who) : '') + (bits.length ? '<br>' + bits.join(' · ') : ''), attr: 'data-a="visitopen" data-v="' + v.id + '"' });
        })) : '<div class="empty"><b>No visits yet</b>Log a visit after it happens: what the doctor said stays with ' + esc(b.name) + '’s record.</div>') +
        '<div style="display:flex;gap:var(--space-3);margin-top:var(--space-4)">' + K.btn(ic('pen') + ' Log a visit', 'data-a="visitnew" data-v="past"', 'ab-btn-secondary') + K.btn(ic('calendar') + ' Schedule', 'data-a="visitnew" data-v="plan"', 'ab-btn-secondary') + '</div>' +
        '<p class="fine">Your family’s record of each visit, in your words. Questions about what the doctor said? Call the office.</p></div>';
    }
  };
  A.qtoggle = function (v) { var q = P.st.questions[+v]; if (!q) return; q.done = !q.done; P.render(); };

  /* ---------- One visit ---------- */
  A.visitopen = function (v) { P.st.visitSel = v; P.ui.sheet = null; P.go('visit'); };
  S.visit = {
    group: 'Health', name: 'Visit', hidden: true,
    note: 'One visit: reason, when, doctor, who took the child; what was measured, vaccines given, medicines prescribed (each opens its own record), what the doctor said, questions and answers, photos of papers, and the follow-up.',
    render: function () {
      var st = P.st, v = byId(st.visitSel) || past()[0] || list()[0], b = P.baby();
      if (!v) return '<div class="body">' + K.nav({ title: 'Visit' }) + '<div class="empty"><b>No visit</b></div></div>';
      var idx = list().indexOf(v), done = v.status === 'done', t = typ(v.type);
      var g = v.growthId && st.growth.filter(function (x) { return x.id === v.growthId; })[0];
      var meds = st.meds.filter(function (m) { return m.visitId === v.id; }), fu = v.followId && byId(v.followId), from = v.fromId && byId(v.fromId);
      var rows = [];
      if (v.type !== 'checkup' && ((v.reasons || []).length || v.reason)) rows.push(K.li({ title: 'Reason', sub: [(v.reasons || []).map(function (r, i) { var n = reasonName(r); return i ? n.toLowerCase() : n; }).join(', '), v.reason ? '“' + esc(v.reason) + '”' : ''].filter(Boolean).join(' · ') }));
      rows.push(K.li({ title: 'Doctor', right: '<span class="v">' + (v.doctor ? esc(v.doctor) : '—') + '</span>' }));
      if (v.clinic) rows.push(K.li({ title: 'Where', right: '<span class="v">' + esc(v.clinic) + '</span>' }));
      rows.push(K.li({ title: done ? 'Who took ' + P.pr(b).o : 'Who’s taking ' + P.pr(b).o, right: '<span class="v">' + (v.who && v.who.length ? names(v.who) : '—') + '</span>' }));
      if (!done) rows.push(K.li({ title: 'Reminder', sub: 'The day before and 1 hour before, to ' + (v.who && v.who.length ? names(v.who) : 'you'), right: K.sw('visits.' + idx + '.remind', !!v.remind, 'Reminder') }));
      if (from) rows.push(K.li({ title: 'Follow-up of', sub: vTitle(from) + ' · ' + F.date(from.t), attr: 'data-a="visitopen" data-v="' + from.id + '"' }));
      var out = '<div class="body">' + K.nav({ title: '', right: ['Edit', 'data-a="visitedit" data-v="' + v.id + '"'], rightBrand: true }) +
        '<div class="vhead">' + K.cat(v.type === 'checkup' ? 'sleep' : 'health', t[2], true) + '<span class="sub" style="margin:0">' + t[1] + (done ? '' : ' · ' + inDays(v.t)) + '</span></div>' +
        '<h1 class="t" style="font-size:28px;line-height:34px;margin:var(--space-2) 0 var(--space-1)">' + vTitle(v) + '</h1><p class="sub" style="margin:0 0 var(--space-4)">' + whenText(v.t) + '</p>' +
        (done ? '' : K.btn('It happened — add notes', 'data-a="visitdone" data-v="' + v.id + '"') + '<div style="height:var(--space-4)"></div>') +
        K.list(rows);
      if (done) {
        out += '<div class="over">Measured at the visit' + (g ? '<button data-go="growth">Growth chart</button>' : '') + '</div>' +
          (g ? '<div class="kpis k3 vk"><div><b>' + U.w(g.g) + '</b><span>weight</span></div><div><b>' + (g.cm ? U.len(g.cm) : '—') + '</b><span>' + P.lenLabel(b).toLowerCase() + '</span></div><div><b>' + (g.head ? U.len(g.head) : '—') + '</b><span>head</span></div></div>' : '<button class="card vadd" data-a="visitedit" data-v="' + v.id + '">' + ic('plus') + ' Add weight, length and head</button>') +
          '<div class="over">Vaccines given' + (v.vax && v.vax.length ? '<button data-go="vaccines">Vaccines</button>' : '') + '</div>' +
          (v.vax && v.vax.length ? K.list(v.vax.map(function (k) { return K.li({ icon: 'syringe', cat: 'health', title: vaxName(k), sub: vaxSub(k) }); })) : '<button class="card vadd" data-a="visitedit" data-v="' + v.id + '">' + ic('plus') + ' Mark vaccines given</button>') +
          '<div class="over">Medicines prescribed</div>' +
          (meds.length ? K.list(meds.map(function (m) { return K.li({ icon: m.kind === 'vitamin' || m.kind === 'probiotic' ? 'drop' : 'pill', cat: 'health', title: esc(m.name), sub: [P.medAmt(m.amt, m.unit), P.medSched(m)].filter(Boolean).join(' · ') + (m.stopped ? ' · stopped' : ''), attr: 'data-a="medinfo" data-v="' + m.id + '"' }); })) : '') +
          '<button class="card vadd" data-a="visitmed" data-v="' + v.id + '">' + ic('plus') + ' Add a medicine from this visit</button>' +
          '<div class="over">What the doctor said</div>' +
          (v.said ? '<div class="card vsaid">' + esc(v.said).replace(/\n/g, '<br>') + '</div>' : '<button class="card vadd" data-a="visitedit" data-v="' + v.id + '">' + ic('pen') + ' Write it down in your words</button>') +
          ((v.qa || []).length ? '<div class="over">Questions you asked</div>' + (v.qa || []).map(function (q, j) { return '<div class="card vqa"><b>' + esc(q.t) + '</b><textarea class="inp" rows="2" data-in="visits.' + idx + '.qa.' + j + '.a" placeholder="What the doctor answered" aria-label="Answer">' + esc(q.a || '') + '</textarea></div>'; }).join('') : '') +
          '<div class="over">Photos</div>' + K.photos({ id: 'visit:' + v.id, d: v }) + '<p class="hint">Prescriptions, school notes, the after-visit summary.</p>' +
          '<div class="over">Follow-up</div>' + (fu ? K.list([K.li({ icon: 'calendar', cat: 'sleep', title: vTitle(fu), sub: whenText(fu.t) + (fu.status === 'done' ? ' · done' : ''), attr: 'data-a="visitopen" data-v="' + fu.id + '"' })]) : '<button class="card vadd" data-a="visitfollow" data-v="' + v.id + '">' + ic('calendar') + ' Schedule a follow-up</button>') +
          (v.type === 'checkup' ? '' : K.safety());
      } else {
        var oq = st.questions.filter(function (q) { return !q.done; });
        out += '<div class="over">Questions to bring<button data-go="appt">Edit</button></div>' + (oq.length ? '<div class="card">' + oq.map(function (q) { return '<div class="vq">• ' + esc(q.t) + '</div>'; }).join('') + '</div>' : '<div class="empty"><b>No questions yet</b>Add them on Doctor visits as they come up.</div>') +
          '<div class="over">Bring</div><div class="card vq">' + ['Insurance card', 'Vaccine card', P.st.meds.some(function (m) { return !m.stopped; }) ? 'The list of medicines and vitamins' : '', 'A spare diaper and a change of clothes'].filter(Boolean).map(function (x) { return '<div>• ' + x + '</div>'; }).join('') + '</div>';
      }
      out += '<p class="fine">Logged by ' + esc(v.by || P.st.user.name) + '. This is your family’s record, not a medical record.</p>' +
        '<div class="center"><button class="linkbtn danger" data-a="visitdelask" data-v="' + v.id + '">Delete this visit</button></div></div>';
      return out;
    }
  };
  function vaxName(k) { var n = k; (P.VAX || []).forEach(function (g) { g.list.forEach(function (x) { if (x[0] === k) n = x[1] + ' · ' + x[2].split(' · ')[0]; }); }); return n; }
  function vaxSub(k) { var r = (P.st.vaxd || {})[k] || {}; return [r.lot ? 'Lot ' + esc(r.lot) : '', r.react && r.react !== 'None' ? esc(r.react) : ''].filter(Boolean).join(' · ') || 'Given at this visit'; }

  P.photoHosts = P.photoHosts || [];
  P.photoHosts.push(function (id) { if (id.indexOf('visit:') !== 0) return null; var v = byId(id.slice(6)); if (!v) return null; v.photos = v.photos || []; return { d: v, title: vTitle(v) + ' · ' + F.date(v.t), back: 'data-a="photoback"' }; });

  /* ---------- Add / edit sheet ---------- */
  function ymd(t) { var d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function hm(t) { var d = new Date(t); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function draftFrom(v) {
    var st = P.st, g = v && v.growthId && st.growth.filter(function (x) { return x.id === v.growthId; })[0], dr = {};
    if (g) { if (U.isLb()) { var oz = g.g / 28.3495; dr.lb = String(Math.floor(oz / 16)); dr.oz = String(Math.round((oz - Math.floor(oz / 16) * 16) * 10) / 10); } else dr.kg = (g.g / 1000).toFixed(2); if (g.cm) dr.len = (U.isIn() ? g.cm / 2.54 : g.cm).toFixed(1); if (g.head) dr.head = (U.isIn() ? g.head / 2.54 : g.head).toFixed(1); }
    return Object.assign(dr, { status: v.status, type: v.type, reasons: (v.reasons || []).slice(), reason: v.reason || '', date: ymd(v.t), time: hm(v.t), doctor: v.doctor || '', clinic: v.clinic || '', who: (v.who || []).slice(), vax: (v.vax || []).slice(), said: v.said || '', ask: [], follow: '', remind: v.remind !== false });
  }
  A.visitnew = function (mode) {
    var st = P.st, n = P.now(), last = past()[0], a = ageVisit(), me = st.user.name;
    var d = { status: 'done', type: 'sick', reasons: [], reason: '', date: ymd(n), time: hm(n - (n % (15 * MIN))), doctor: last ? last.doctor : '', clinic: last ? last.clinic : '', who: [me], vax: [], said: '', ask: [], follow: '', remind: true };
    if (mode === 'plan' || mode === 'suggest') { var lc = past().filter(function (x) { return x.type === 'checkup'; })[0] || last; d.status = 'planned'; d.type = 'checkup'; d.date = ymd(n + 7 * DAY); d.time = '09:30'; d.reason = ''; d.doctor = lc ? lc.doctor : ''; d.clinic = lc ? lc.clinic : ''; }
    if (mode === 'suggest' && a) { d.date = ymd(a.t); d.reason = a.label; }
    st.__v = d; P.sheet('visit', { vid: null });
  };
  A.visitedit = function (id) { var v = byId(id); if (!v) return; P.st.__v = draftFrom(v); P.sheet('visit', { vid: id }); };
  A.visitdone = function (id) {
    var v = byId(id); if (!v) return; var d = draftFrom(v); d.status = 'done';
    if (v.t > P.now()) { d.date = ymd(P.now()); d.time = hm(Math.min(P.now(), v.t)); }
    d.ask = P.st.questions.map(function (q, i) { return q.done ? -1 : i; }).filter(function (i) { return i >= 0; });
    P.st.__v = d; P.sheet('visit', { vid: id });
  };
  A.visitfollow = function (id) {
    var v = byId(id); if (!v) return; var d = draftFrom(v);
    Object.assign(d, { status: 'planned', reasons: ['follow'], reason: v.type === 'checkup' ? 'Follow-up' : '', date: ymd(v.t + 14 * DAY), vax: [], said: '', lb: '', oz: '', kg: '', len: '', head: '', fromId: v.id });
    P.st.__v = d; P.sheet('visit', { vid: null });
  };
  A.vtog = function (val) {
    var p = val.split('|'), d = P.st.__v, arr = d[p[0]] = d[p[0]] || [], x = p[0] === 'ask' ? +p[1] : p[1], i = arr.indexOf(x);
    if (i >= 0) arr.splice(i, 1); else arr.push(x);
    P.render();
  };
  function multi(field, items, cur) { return '<div class="ab-pills">' + items.map(function (x) { var on = (cur || []).indexOf(x[0]) >= 0; return '<button class="ab-pill' + (on ? ' on' : '') + '" data-a="vtog" data-v="' + field + '|' + x[0] + '" aria-pressed="' + on + '">' + (on ? ic('check') + ' ' : '') + x[1] + '</button>'; }).join('') + '</div>'; }
  function known(key) { var seen = {}, out = []; past().concat(planned()).forEach(function (v) { var k = (v[key] || '').trim(); if (k && !seen[k]) { seen[k] = 1; out.push(k); } }); return out.slice(0, 4); }
  function dueVax(v) {
    var st = P.st, b = P.baby(), m = F.months(b.birth) + 1, out = [], mine = v ? v.vax || [] : [];
    (P.VAX || []).forEach(function (g) { if (g.m > m) return; g.list.forEach(function (x) { if (!st.vax[x[0]] || mine.indexOf(x[0]) >= 0) out.push([x[0], x[1] + ' ' + (x[2].match(/(Dose \d|Booster)/) || [''])[0].toLowerCase()]); }); });
    return out;
  }
  SH.visit = function (s) {
    var st = P.st, d = st.__v || {}, b = P.baby(), done = d.status === 'done', v = s.vid && byId(s.vid), lb = U.isLb(), inch = U.isIn(), lu = inch ? 'in' : 'cm';
    var today = ymd(P.now()), docs = known('doctor'), clinics = known('clinic'), oq = st.questions.map(function (q, i) { return [i, q]; }).filter(function (x) { return !x[1].done; });
    var h = K.sheetH(v ? (done && v.status === 'planned' ? 'How did it go?' : 'Edit visit') : done ? 'Log a visit' : 'Schedule a visit', done ? 'Write it down while it’s fresh. Everything is optional except the date.' : 'So everyone knows when, where, and who is taking ' + P.pr(b).o + '.') +
      (v && v.status === 'done' ? '' : '<div class="fld">' + K.seg('__v.status', [['done', 'Already happened'], ['planned', 'Upcoming']], d.status) + '</div>') +
      '<div class="fld"><label>Kind of visit</label>' + K.pills('__v.type', TYPES.map(function (t) { return [t[0], t[1]]; }), d.type) + '</div>' +
      (d.type === 'checkup' ? '<div class="fld"><label for="vr">Which checkup <span class="opt">· optional</span></label><input id="vr" class="inp" data-in="__v.reason" placeholder="' + esc((ageVisit() || {}).label || 'Well-child checkup') + '" value="' + esc(d.reason || '') + '"></div>'
        : '<div class="fld"><label>Why ' + (done ? 'you went' : 'you’re going') + '</label>' + multi('reasons', REASONS, d.reasons) + '<input class="inp" style="margin-top:var(--space-3)" data-in="__v.reason" placeholder="In your words — “pulling at her ear since last night”" value="' + esc(d.reason || '') + '" aria-label="Reason in your words"></div>') +
      '<div class="inrow"><div class="fld"><label for="vdt">Date</label><input id="vdt" type="date" class="inp" data-in="__v.date" data-rerender value="' + esc(d.date || today) + '"' + (done ? ' max="' + today + '"' : ' min="' + today + '"') + '></div><div class="fld"><label for="vtm">Time</label><input id="vtm" type="time" class="inp" data-in="__v.time" value="' + esc(d.time || '09:30') + '"></div></div>' +
      '<div class="fld"><label for="vdoc">Doctor or provider</label><input id="vdoc" class="inp" data-in="__v.doctor" data-rerender placeholder="e.g. Dr. Patel" value="' + esc(d.doctor || '') + '">' + (docs.length ? '<div class="ab-pills" style="margin-top:var(--space-2)">' + docs.map(function (x) { return '<button class="ab-pill' + (d.doctor === x ? ' on' : '') + '" data-a="set" data-v="__v.doctor=' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="fld"><label for="vcl">Clinic, hospital or pharmacy <span class="opt">· optional</span></label><input id="vcl" class="inp" data-in="__v.clinic" data-rerender placeholder="e.g. Sunny Kids Pediatrics" value="' + esc(d.clinic || '') + '">' + (clinics.length ? '<div class="ab-pills" style="margin-top:var(--space-2)">' + clinics.map(function (x) { return '<button class="ab-pill' + (d.clinic === x ? ' on' : '') + '" data-a="set" data-v="__v.clinic=' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="fld"><label>' + (done ? 'Who took ' : 'Who’s taking ') + esc(b.name) + '</label>' + multi('who', st.circle.filter(function (c) { return !c.ends || c.ends > P.now(); }).map(function (c) { return [c.name, esc(c.name) + (c.you ? ' (you)' : '')]; }), d.who) + '</div>';
    if (done) {
      var vx = dueVax(v);
      h += '<div class="vsec"><div class="over" style="margin-top:0">At the visit<span style="font-weight:500;color:var(--ink-tertiary)">optional</span></div>' +
        '<div class="fld"><label>Measured</label>' + (lb ? '<div class="inrow"><input class="inp" inputmode="numeric" data-in="__v.lb" placeholder="lb" aria-label="Weight, pounds" value="' + esc(d.lb || '') + '"><input class="inp" inputmode="decimal" data-in="__v.oz" placeholder="oz" aria-label="Weight, ounces" value="' + esc(d.oz || '') + '"></div>' : '<input class="inp" inputmode="decimal" data-in="__v.kg" placeholder="Weight (kg)" aria-label="Weight, kg" value="' + esc(d.kg || '') + '">') +
        '<div class="inrow" style="margin-top:var(--space-2)"><input class="inp" inputmode="decimal" data-in="__v.len" placeholder="' + P.lenLabel(b) + ' (' + lu + ')" aria-label="' + P.lenLabel(b) + '" value="' + esc(d.len || '') + '"><input class="inp" inputmode="decimal" data-in="__v.head" placeholder="Head (' + lu + ')" aria-label="Head" value="' + esc(d.head || '') + '"></div><p class="hint">Goes to the growth chart.</p></div>' +
        (vx.length ? '<div class="fld"><label>Vaccines given</label>' + multi('vax', vx, d.vax) + '<p class="hint">Marked on the vaccine record with this date and clinic.</p></div>' : '') +
        '<div class="fld"><label for="vsd">What the doctor said</label><textarea id="vsd" class="inp" rows="4" data-in="__v.said" placeholder="In your words: what they found, what to do at home, when to call back.">' + esc(d.said || '') + '</textarea></div>' +
        (oq.length ? '<div class="fld"><label>Questions you asked</label>' + multi('ask', oq.map(function (x) { return [x[0], esc(x[1].t)]; }), d.ask) + '<p class="hint">Write the answers on the visit after saving.</p></div>' : '') +
        '<div class="fld"><label>Follow-up</label>' + K.pills('__v.follow', FOLLOW, d.follow || '') + '</div>' +
        '<p class="hint" style="margin-top:0">Prescribed something? Save, then “Add a medicine from this visit” — it goes to Medicines & vitamins exactly as written.</p></div>';
    } else {
      h += '<div class="ab-li" style="padding:var(--space-2) 0 var(--space-5)"><span class="t"><b>Remind ' + (d.who && d.who.length ? names(d.who) : 'me') + '</b><span>The day before and 1 hour before</span></span>' + K.sw('__v.remind', d.remind !== false, 'Reminder') + '</div>';
    }
    return h + K.btn(v ? 'Save' : done ? 'Save visit' : 'Schedule', 'data-a="visitsave"');
  };

  function grams(d) { return U.isLb() ? ((+d.lb || 0) * 453.592 + (+d.oz || 0) * 28.3495) : (+d.kg || 0) * 1000; }
  A.visitsave = function () {
    var st = P.st, s = P.ui.sheet, d = st.__v || {}, me = st.user.name, done = d.status === 'done';
    var dp = (d.date || ymd(P.now())).split('-'), tp = (d.time || '09:30').split(':'), t = new Date(+dp[0], +dp[1] - 1, +dp[2], +tp[0], +tp[1]).getTime();
    if (done && t > P.now() + 5 * MIN) { P.toast('That time hasn’t happened yet — choose Upcoming'); P.render(); return; }
    if (!done && t < P.now() - HR) { P.toast('That time has passed — choose Already happened'); P.render(); return; }
    var v = s.vid ? byId(s.vid) : null, isNew = !v, wasPlanned = v && v.status === 'planned';
    if (!v) { v = { id: P.id(), photos: [], by: me, qa: [] }; list().push(v); }
    var oldVax = (v.vax || []).slice();
    Object.assign(v, { status: d.status, type: d.type || 'checkup', reasons: d.type === 'checkup' ? [] : (d.reasons || []).slice(), reason: (d.reason || '').trim(), t: t, doctor: (d.doctor || '').trim(), clinic: (d.clinic || '').trim(), who: (d.who || []).slice(), remind: done ? false : d.remind !== false });
    if (d.fromId) { v.fromId = d.fromId; var src = byId(d.fromId); if (src) src.followId = v.id; }
    if (done) {
      v.said = (d.said || '').trim(); v.vax = (d.vax || []).slice(); v.qa = v.qa || [];
      /* measured → growth */
      var g = grams(d), us = U.isIn(), ge = v.growthId && st.growth.filter(function (x) { return x.id === v.growthId; })[0];
      if (g || d.len || d.head) {
        var last = st.growth[st.growth.length - 1] || {};
        if (!ge) { ge = { id: P.id(), where: 'Checkup', visitId: v.id }; st.growth.push(ge); v.growthId = ge.id; }
        Object.assign(ge, { t: t, g: g || ge.g || last.g, cm: d.len ? +d.len * (us ? 2.54 : 1) : ge.cm || last.cm, head: d.head ? +d.head * (us ? 2.54 : 1) : ge.head || last.head, where: 'Checkup' });
        st.growth.sort(function (a, c) { return a.t - c.t; });
      }
      /* vaccines → vaccine record */
      st.vaxd = st.vaxd || {};
      v.vax.forEach(function (k) { st.vax[k] = t; st.vaxd[k] = Object.assign({ lot: '', react: 'None' }, st.vaxd[k] || {}, { clinic: v.clinic || (st.vaxd[k] || {}).clinic || '' }); });
      oldVax.forEach(function (k) { if (v.vax.indexOf(k) < 0) { delete st.vax[k]; delete st.vaxd[k]; } });
      /* questions asked → kept with the visit */
      (d.ask || []).slice().sort(function (a, c) { return a - c; }).forEach(function (i) { var q = st.questions[i]; if (q && !q.done) { q.done = true; q.visit = v.id; v.qa.push({ t: q.t, a: '' }); } });
      /* follow-up → an upcoming visit */
      if (d.follow && !v.followId) {
        var f = { id: P.id(), status: 'planned', type: v.type === 'er' || v.type === 'urgent' ? 'sick' : v.type, reasons: ['follow'], reason: v.type === 'checkup' ? 'Follow-up' : '', t: P.at(P.mid(t) + (+d.follow) * DAY, new Date(t).getHours(), new Date(t).getMinutes()), doctor: v.doctor, clinic: v.clinic, who: v.who.slice(), remind: true, photos: [], qa: [], by: me, fromId: v.id };
        list().push(f); v.followId = f.id;
      }
      /* the timeline row */
      var ld = { visitId: v.id, type: v.type, reason: v.reason, reasons: v.reasons, doctor: v.doctor, who: v.who }, lg = st.logs.filter(function (l) { return l.d && l.d.visitId === v.id; })[0];
      if (lg) { lg.t = t; lg.d = Object.assign(lg.d, ld); st.logs.sort(function (a, c) { return a.t - c.t; }); }
      else P.addLog('visit', t, ld, null, { quiet: true });
    } else {
      st.logs = st.logs.filter(function (l) { return !(l.d && l.d.visitId === v.id); });
    }
    st.__v = {}; P.ui.sheet = null; st.visitSel = v.id;
    var msg = done ? (wasPlanned ? 'Visit notes saved' : isNew ? 'Visit saved' : 'Saved') + (v.followId && d.follow ? ' · follow-up ' + F.short(byId(v.followId).t) : '') : (isNew ? 'Scheduled · ' : 'Saved · ') + F.short(t) + ' at ' + F.time(t) + (v.remind ? ' · reminder on' : '');
    if (P.st.route !== 'visit') P.go('visit'); P.toast(msg); P.render();
  };
  A.visitdelask = function (id) {
    var v = byId(id); if (!v) return;
    P.ui.dialog = { title: 'Delete this visit?', text: 'Measurements, vaccines and medicines saved from it stay in their own records.', ok: 'Delete', cancel: 'Keep', danger: true, onOk: function () { A.visitdel(id); } };
    P.render();
  };
  A.visitdel = function (id) {
    var st = P.st, v = byId(id); if (!v) return;
    list().splice(list().indexOf(v), 1); (v.photos || []).forEach(P.delPhoto);
    st.logs = st.logs.filter(function (l) { return !(l.d && l.d.visitId === id); });
    list().forEach(function (x) { if (x.followId === id) delete x.followId; if (x.fromId === id) delete x.fromId; });
    P.ui.dialog = null; P.go('appt'); P.toast('Visit deleted'); P.render();
  };

  /* Medicines from a visit: reuse the medicine sheet, then link it */
  A.visitmed = function (id) {
    var v = byId(id); A.medadd();
    P.st.__m.how = v && v.doctor ? 'As prescribed by ' + v.doctor : 'As prescribed';
    P.ui.sheet.kind = 'medicine'; P.ui.sheet.visitId = id; P.render();
  };
  var medsave = A.medsave;
  A.medsave = function () {
    var st = P.st, s = P.ui.sheet || {}, vid = s.visitId, n = st.meds.length;
    medsave();
    if (vid && st.meds.length > n) { st.meds[st.meds.length - 1].visitId = vid; P.render(); }
  };

  /* Timeline rows open the visit; the + sheet can log one */
  var editlog = A.editlog;
  A.editlog = function (v) { var l = P.st.logs.filter(function (x) { return x.id === v; })[0]; if (l && l.type === 'visit' && byId(l.d.visitId)) { P.ui.toast = null; A.visitopen(l.d.visitId); return; } editlog(v); };
  var pick = A.pick;
  A.pick = function (v) { if (v === 'visit') { P.ui.sheet = null; A.visitnew('past'); return; } pick(v); };
})();
