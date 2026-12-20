/* Care Circle: members, per-category access, invites (link · QR · code), audit,
   and the invitee's side (message → App Store → invite → two-step → doula view). */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, A = P.A, S = P.SCR, SH = P.SH;
  var MIN = P.MIN, HR = P.HR, DAY = P.DAY, NAME = P.brand.appName, SLUG = P.brand.slug;

  var CATS = [['feeding', 'Feeding & pumping', 'feeding'], ['sleep', 'Sleep', 'sleep'], ['diaper', 'Diapers', 'diaper'], ['activities', 'Activities', 'activity'], ['health', 'Growth & health', 'health'], ['journal', 'Journal & photos', 'milestone'], ['mother', 'Your recovery', 'pumping']];
  var ROLES = {
    partner: { label: 'Partner', role: 'Parent', kind: 'parent', icon: 'heart', cat: 'feeding', sub: 'Everything, just like you', access: { feeding: 'rw', sleep: 'rw', diaper: 'rw', activities: 'rw', health: 'rw', journal: 'rw', mother: 'r' } },
    family: { label: 'Family & friends', role: 'Family', kind: 'family', icon: 'users', cat: 'milestone', sub: 'Grandparents, aunts, close friends', access: { feeding: 'rw', sleep: 'rw', diaper: 'rw', activities: 'rw', health: 'r', journal: 'r', mother: 'none' } },
    nanny: { label: 'Nanny or sitter', role: 'Nanny', kind: 'caregiver', icon: 'user', cat: 'pumping', sub: 'Logs during their shift', access: { feeding: 'rw', sleep: 'rw', diaper: 'rw', activities: 'rw', health: 'r', journal: 'none', mother: 'none' } },
    doula: { label: 'Doula', role: 'Doula', kind: 'pro', icon: 'star', cat: 'diaper', sub: 'Feeding, sleep and your recovery', access: { feeding: 'rw', sleep: 'rw', diaper: 'rw', activities: 'r', health: 'r', journal: 'none', mother: 'r' } },
    ibclc: { label: 'Lactation consultant', role: 'Lactation consultant', kind: 'pro', icon: 'drop', cat: 'feeding', sub: 'Feeding, pumping and weight', access: { feeding: 'rw', sleep: 'r', diaper: 'r', activities: 'none', health: 'r', journal: 'none', mother: 'r' } },
    doctor: { label: 'Pediatrician', role: 'Pediatrician', kind: 'link', icon: 'steth', cat: 'sleep', sub: 'Read-only summary link, not an account' }
  };
  var LV = [['none', 'Hidden'], ['r', 'View'], ['rw', 'View & log']];
  function lvl(a) { return a === 'rw' ? 'View & log' : a === 'r' ? 'View' : 'Hidden'; }
  function lvlBadge(a) { return '<span class="badge' + (a === 'rw' ? ' brand' : a === 'r' ? ' ok' : '') + '">' + lvl(a) + '</span>'; }
  function code() { var b = P.baby().name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'FAM', c = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', s = ''; for (var i = 0; i < 4; i++) s += c[Math.floor(Math.random() * c.length)]; return b + '-' + s; }
  function linkFor(inv) { return SLUG + '.app/j/' + inv.code.replace('-', '').toLowerCase(); }
  P.ROLES = ROLES;
  /* One row per category; tap cycles Hidden → View → View & log */
  function accList(prefix, acc) {
    return '<div class="ab-list" style="margin-bottom:var(--space-2)">' + CATS.map(function (c) { var a = acc[c[0]] || 'none'; return '<button class="ab-li" data-a="acccycle" data-v="' + prefix + c[0] + '|' + a + '" aria-label="' + c[1] + ': ' + lvl(a) + '. Tap to change"><i class="ab-pip" style="background:var(--' + c[2] + ');width:10px;height:10px;flex:none"></i><span class="t"><b style="font-weight:500!important">' + c[1] + '</b></span>' + lvlBadge(a) + '<span style="width:16px;color:var(--ink-tertiary);flex:none">' + ic('swap') + '</span></button>'; }).join('') + '</div><p class="fine" style="text-align:left;margin:0 0 var(--space-5)">Tap a row to switch between Hidden, View and View & log.</p>';
  }
  A.acccycle = function (v) { var p = v.split('|'), nx = { none: 'r', r: 'rw', rw: 'none' }[p[1]]; A.set(p[0] + '=' + nx); };

  /* ---------- I1 · Care Circle ---------- */
  S.circle = {
    group: 'Care Circle', name: 'Members',
    note: 'Everyone who helps, with their role, who is online, and pending invites with their expiry. Share links (for the pediatrician) live here too, each one revocable.',
    try: ['Tap Jess to change what she can see.', 'Tap "Invite someone".', 'Open Activity to see who saw what.'],
    render: function () {
      var st = P.st, b = P.baby(), many = P.kids().length > 1;
      var members = st.circle.map(function (m) {
        var badge = m.kind === 'owner' ? '<span class="badge warn">Owner</span>' : m.kind === 'parent' ? '<span class="badge brand">Parent</span>' : '<span class="badge">' + esc(m.role) + '</span>';
        return K.li({ av: K.av(m.name, m.color, { online: m.online }), title: esc(m.name) + (m.you ? ' (you)' : ''), sub: esc(m.you ? m.role : m.role + (m.note ? ' · ' + m.note : '')) + (many && m.kids ? '<br><span style="color:var(--ink)">' + esc(P.scopeText(m.kids)) + '</span>' : ''), right: badge, attr: m.you ? null : 'data-a="member" data-v="' + m.id + '"' });
      });
      return '<div class="body">' + K.nav({ right: ['Activity', 'data-go="activity"'], rightBrand: true }) + '<h1 class="t">' + (many ? 'Care Circle' : esc(b.name) + '’s Care Circle') + '</h1><p class="sub" style="margin:0 0 var(--space-4)">' + st.circle.length + ' ' + (st.circle.length === 1 ? 'person' : 'people') + ' help care for ' + (many ? P.kids().length + ' children. Each person sees only the children you choose.' : esc(b.name) + '.') + '</p>' +
        K.list(members) +
        (st.invites.length ? '<div class="over" style="margin-top:var(--space-2)">Pending</div>' + K.list(st.invites.map(function (i) { return K.li({ av: K.av(i.name || '?', 'surface-3'), title: esc(i.name || 'Invite link'), sub: esc(i.role) + ' · expires in ' + Math.max(1, Math.ceil((i.exp - P.now()) / DAY)) + ' days', right: '<button class="linkbtn" style="padding:0 var(--space-2)" data-a="invresend" data-v="' + i.id + '">Resend</button><button class="linkbtn danger" style="padding:0 var(--space-2)" data-a="invrevoke" data-v="' + i.id + '">Revoke</button>' }); })) : '') +
        (st.links.length ? '<div class="over" style="margin-top:var(--space-2)">Share links</div>' + K.list(st.links.map(function (l) { return K.li({ icon: 'link', cat: 'sleep', title: esc(l.who), sub: esc(l.scope) + ' · read-only · ' + Math.max(1, Math.ceil((l.exp - P.now()) / DAY)) + ' days left', right: '<button class="linkbtn danger" style="padding:0" data-a="linkrevoke" data-v="' + l.id + '">Revoke</button>' }); })) : '') +
        '<div style="height:var(--space-3)"></div>' + K.btn(ic('plus') + ' Invite someone', 'data-a="startinvite"') + '<p class="fine">Free forever: unlimited people, roles and permissions.</p></div>';
    }
  };
  A.member = function (v) { P.st.memberId = v; P.go('member'); };
  A.startinvite = function () { P.st.inv = {}; P.go('inv-role'); };
  A.invresend = function () { P.toast('Invite sent again'); P.render(); };
  A.invrevoke = function (v) { var i = P.st.invites.filter(function (x) { return x.id === v; })[0]; P.dialog({ title: 'Revoke this invite?', text: 'The link and code stop working right away. ' + esc(i.name || 'They') + ' will see “This invite is no longer active.”', ok: 'Revoke', danger: true, onOk: function () { P.st.invites = P.st.invites.filter(function (x) { return x.id !== v; }); P.toast('Invite revoked'); } }); };
  A.linkrevoke = function (v) { P.st.links = P.st.links.filter(function (x) { return x.id !== v; }); P.toast('Link revoked — it no longer opens'); P.render(); };

  /* ---------- I2 · Member access ---------- */
  S.member = {
    group: 'Care Circle', name: 'Member access',
    note: 'Change access per category in one tap, set when access ends, see their activity, or remove them instantly. Parents always have full access.',
    try: ['Change Journal & photos from Hidden to View.', 'Tap "Remove access".'],
    render: function () {
      var st = P.st, m = st.circle.filter(function (x) { return x.id === st.memberId; })[0];
      if (!m) return '<div class="body">' + K.nav() + '<div class="empty"><b>Not in the circle anymore</b></div></div>';
      var full = m.kind === 'parent' || m.kind === 'owner';
      return '<div class="body">' + K.nav() + '<div style="display:flex;gap:var(--space-4);align-items:center;margin-bottom:var(--space-6)">' + K.av(m.name, m.color, { size: 56 }) + '<div><h1 class="t" style="margin:0">' + esc(m.name) + '</h1><span class="badge brand">' + esc(m.role) + '</span> <span class="sub" style="display:inline">' + (m.kind === 'pro' ? '· two-step on' : '') + '</span></div></div>' +
        (full ? K.note(esc(m.name) + ' is a parent and can see and log everything, like you.') :
          '<div class="over" style="margin-top:0">Can see and log</div>' + accList('__acc.', m.access || {})) +
        (full ? '' : K.scopeRow('member', m.kids)) +
        (full ? '' : K.list([K.li({ title: 'Access ends', right: '<span class="v">' + (m.ends ? F.date(m.ends) : 'Never') + '</span>', attr: 'data-a="cycleends"' })])) +
        K.list([K.li({ title: 'Activity', sub: 'What ' + esc(m.name) + ' viewed and logged', attr: 'data-go="activity"' })]) +
        K.btn('Remove ' + esc(m.name) + '’s access', 'data-a="removemember"', 'ab-btn-destructive') + '<p class="fine">They lose access on every device right away. Logs they made stay in ' + (P.kids().length > 1 ? 'your family’s' : esc(P.baby().name) + '’s') + ' history.</p></div>';
    }
  };
  var setBase = A.set;
  A.set = function (v, el) {
    if (v.indexOf('__acc.') === 0) { var i = v.indexOf('='), k = v.slice(6, i), m = P.st.circle.filter(function (x) { return x.id === P.st.memberId; })[0]; m.access = m.access || {}; m.access[k] = v.slice(i + 1); P.st.audit.unshift({ t: P.now(), who: P.st.user.name, what: 'changed ' + m.name + '’s ' + CATS.filter(function (c) { return c[0] === k; })[0][1].toLowerCase() + ' to ' + lvl(m.access[k]) }); P.toast('Saved · ' + esc(m.name) + ' sees the change now'); P.render(); return; }
    if (v.indexOf('__inv.') === 0) { var j = v.indexOf('='); P.st.inv.access[v.slice(6, j)] = v.slice(j + 1); P.render(); return; }
    setBase(v, el);
  };
  A.cycleends = function () { var m = P.st.circle.filter(function (x) { return x.id === P.st.memberId; })[0], opts = [null, 30, 90, 180]; var cur = m.ends ? Math.round((m.ends - P.now()) / DAY) : null, idx = opts.indexOf(opts.reduce(function (a, o) { return o !== null && cur !== null && Math.abs(o - cur) < Math.abs((a || 999) - cur) ? o : a; }, null)); var nx = opts[(idx + 1) % opts.length]; m.ends = nx ? P.now() + nx * DAY : null; m.note = m.ends ? 'access until ' + F.short(m.ends) : ''; P.render(); };
  A.removemember = function () { var st = P.st, m = st.circle.filter(function (x) { return x.id === st.memberId; })[0]; P.dialog({ title: 'Remove ' + esc(m.name) + '?', text: esc(m.name) + ' will lose access to ' + esc(P.baby().name) + ' on every device right away. You can invite them again later.', ok: 'Remove', danger: true, onOk: function () { st.circle = st.circle.filter(function (x) { return x.id !== m.id; }); st.audit.unshift({ t: P.now(), who: st.user.name, what: 'removed ' + m.name }); P.toast(esc(m.name) + ' was removed'); P.back(); } }); };

  S.activity = {
    group: 'Care Circle', name: 'Activity (audit)',
    note: 'Who saw and changed what. Professionals’ views are always recorded — part of the trust promise, and required for health data done right.',
    render: function () {
      var st = P.st, items = st.audit.slice();
      P.logs(P.now() - 2 * DAY, Infinity).filter(function (l) { return l.by !== st.user.name; }).slice(-12).forEach(function (l) { items.push({ t: l.t, who: l.by, what: 'logged ' + P.title(l).replace(/<[^>]+>/g, '').toLowerCase() }); });
      st.circle.filter(function (m) { return m.kind === 'pro'; }).forEach(function (m, i) { items.push({ t: P.now() - (2 + i * 5) * HR, who: m.name, what: 'viewed Today and Feeding' }); items.push({ t: P.now() - (26 + i) * HR, who: m.name, what: 'viewed Your recovery' }); });
      items.sort(function (a, c) { return c.t - a.t; });
      return '<div class="body">' + K.nav({ title: 'Activity' }) + (items.length ? K.list(items.slice(0, 30).map(function (x) { var m = st.circle.filter(function (c) { return c.name === x.who; })[0]; return K.li({ av: K.av(x.who, m ? m.color : 'surface-3', { size: 32 }), title: esc(x.who) + ' <span style="font-weight:400">' + esc(x.what) + '</span>', sub: F.day(x.t) + ' · ' + F.time(x.t) }); })) : '<div class="empty"><b>No activity yet</b>When people view or log, it shows up here.</div>') + '</div>';
    }
  };

  /* ---------- F1–F4 · Invite ---------- */
  S['inv-role'] = {
    group: 'Care Circle', name: 'Invite · choose a role',
    note: 'Every role starts with sensible access you can change on the next screen. The pediatrician gets a read-only, expiring summary link — not an account.',
    render: function () {
      var st = P.st, b = P.baby(), ob = st.inv && st.inv.fromOb;
      return '<div class="body">' + K.nav(ob ? { right: ['Skip for now', 'data-a="invskip"'] } : {}) + '<h1 class="t">Who helps care for ' + esc(b.name) + '?</h1><p class="lead" style="margin-bottom:var(--space-5)">Invite them now or anytime from Care Circle.</p>' +
        Object.keys(ROLES).map(function (k) { var r = ROLES[k]; return K.opt({ icon: r.icon, cat: r.cat, title: r.label, sub: r.sub, chev: true, attr: 'data-a="invrole" data-v="' + k + '"' }); }).join('') + '</div>';
    }
  };
  A.invskip = function () { P.go('allset'); };
  A.invrole = function (k) {
    var st = P.st, r = ROLES[k];
    st.inv = Object.assign({}, st.inv, { role: k, name: st.inv && st.inv.role === k ? st.inv.name : '', access: Object.assign({}, r.access || {}), ends: r.kind === 'pro' ? 90 : 0 });
    if (k === 'doctor') { P.go('inv-doctor'); return; }
    P.go('inv-access');
  };
  S['inv-access'] = {
    group: 'Care Circle', name: 'Invite · what they can see',
    note: 'Three levels per category: Hidden, View, View & log. Access can end on a date — perfect for a doula’s postpartum package. Professionals must turn on two-step sign-in.',
    render: function () {
      var st = P.st, iv = st.inv || {}, r = ROLES[iv.role || 'doula'], nm = (iv.name || '').trim();
      var ends = [[0, 'Never'], [30, '1 month'], [90, '3 months']];
      return '<div class="body">' + K.nav() + '<h1 class="t" style="font-size:26px;line-height:32px">Invite ' + (/^[aeiou]/i.test(r.label) ? 'an ' : 'a ') + r.label.toLowerCase().replace('family & friends', 'family member or friend') + '</h1>' +
        '<div class="fld"><label for="ivn">Their name (optional)</label><input id="ivn" class="inp" data-in="inv.name" value="' + esc(iv.name || '') + '" placeholder="' + (iv.role === 'doula' ? 'Jess' : 'Name') + '"></div>' +
        '<div class="over" style="margin-top:0">What ' + (nm ? esc(nm) : 'they') + ' can see and log</div>' +
        accList('__inv.', iv.access) + K.scopeRow('inv', iv.kids) +
        '<div class="fld" style="margin-top:var(--space-5)"><label>Access ends</label>' + K.seg('inv.ends', ends, iv.ends || 0) + '</div>' +
        (r.kind === 'pro' ? K.note('Professionals must set up two-step sign-in before they can see anything, and every view is recorded in Activity.', 'brand-soft') : '') +
        K.btn(ic('link') + ' Create invite link', 'data-a="invcreate"') + '</div>';
    }
  };
  A.invcreate = function () {
    var st = P.st, iv = st.inv, r = ROLES[iv.role];
    var inv = { id: P.id(), name: (iv.name || '').trim() || (iv.role === 'doula' ? 'Jess' : ''), role: r.role, kind: r.kind, access: iv.access, kids: iv.kids || null, ends: iv.ends ? P.now() + iv.ends * DAY : null, exp: P.now() + 7 * DAY, code: code() };
    st.invites.unshift(inv); st.inv.id = inv.id;
    P.go('inv-link');
    setTimeout(function () { A.openshare(); }, 450);
  };
  function curInv() { var st = P.st; return st.invites.filter(function (i) { return i.id === (st.inv || {}).id; })[0] || st.invites[0]; }
  S['inv-link'] = {
    group: 'Care Circle', name: 'Invite · share the link',
    note: 'One link that works for anyone: it opens the invite in the app, or goes to the App Store first and then straight to the invite after install (deferred deep link, DEC-010). Copy works for real here.',
    try: ['Tap "Copy link" — it really copies.', 'Tap "Show QR code" for in-person invites.'],
    render: function () {
      var inv = curInv(), b = P.baby(), ob = P.st.inv && P.st.inv.fromOb;
      if (!inv) return '<div class="body">' + K.nav() + '</div>';
      return '<div class="body col">' + K.nav({ close: true, closeA: 'invdone' }) + '<h1 class="t">Invite ready</h1><p class="lead">Send it the way ' + esc(inv.name || 'they') + ' like' + (inv.name ? 's' : '') + ' to chat. It works once and expires in 7 days.</p>' +
        '<div class="card" style="display:flex;gap:var(--space-4);align-items:center">' + K.appIcon(48) + '<span style="flex:1;min-width:0"><b style="display:block;font:600 15px/20px var(--font-sans)">Join ' + esc(b.name) + '’s Care Circle</b><span class="sub" style="margin:0;word-break:break-all">' + esc(linkFor(inv)) + '</span></span></div>' +
        '<div style="display:flex;flex-direction:column;gap:var(--space-3);margin-top:var(--space-3)">' + K.btn(ic('share') + ' Share', 'data-a="openshare"') + K.btn(ic('copy') + ' Copy link', 'data-a="copylink"', 'ab-btn-secondary') + K.btn(ic('qr') + ' Show QR code', 'data-go="inv-qr"', 'ab-btn-secondary') + '</div>' +
        '<div class="grow"></div>' + K.btn(ob ? 'Continue' : 'Done', 'data-a="invdone"', 'ab-btn-outline') + '</div>';
    }
  };
  A.invdone = function () { if (P.st.inv && P.st.inv.fromOb) P.go('allset'); else P.go('circle', { root: false }); };
  A.copylink = function () { var inv = curInv(), url = 'https://' + linkFor(inv); try { navigator.clipboard.writeText(url).then(function () { P.toast('Link copied'); P.render(); }, function () { P.toast('Copy isn’t allowed here — the link is ' + url); P.render(); }); } catch (e) { P.toast('Link: ' + url); P.render(); } };
  A.openshare = function () { P.ui.share = { inv: curInv() }; P.render(); };
  SH.__share = function (s) {
    var inv = s.inv || curInv(), b = P.baby();
    var apps = [['Messages', '#34C759', 'chat'], ['WhatsApp', '#25D366', 'phone'], ['Mail', '#0A84FF', 'mail'], ['Notes', '#FFCC00', 'note']];
    return '<div class="ios-share" role="dialog"><div style="display:flex;gap:12px;align-items:center;background:#fff;border-radius:12px;padding:12px">' + K.appIcon(44) + '<div style="flex:1;min-width:0"><b style="display:block;font:600 15px/20px -apple-system,sans-serif">Join ' + esc(b.name) + '’s Care Circle on ' + esc(NAME) + '</b><span style="font-size:13px;color:#6E6E73">' + esc(P.st.user.name) + ' invited you as ' + esc(b.name) + '’s ' + esc((inv.role || '').toLowerCase()) + ' · link expires in 7 days</span></div><button data-a="closeshare" aria-label="Close" style="width:30px;height:30px;border-radius:50%;border:0;background:#E5E5EA;cursor:pointer;display:grid;place-items:center"><span style="width:14px;height:14px;color:#6E6E73">' + ic('close') + '</span></button></div>' +
      '<div class="apps">' + apps.map(function (a) { return '<button data-a="shareto" data-v="' + a[0] + '"><i style="background:' + a[1] + '">' + ic(a[2]) + '</i>' + a[0] + '</button>'; }).join('') + '</div>' +
      '<div class="acts"><button data-a="copylink">Copy link' + ic('copy') + '</button><button data-a="qrfromshare">Show QR code' + ic('qr') + '</button></div></div>';
  };
  A.shareto = function (v) { P.ui.share = null; P.toast('Prototype: ' + v + ' would open with the invite'); P.render(); };
  A.qrfromshare = function () { P.ui.share = null; P.go('inv-qr'); };
  function qr(seed) {
    var n = 25, cells = '', r = seed.split('').reduce(function (a, c) { return a * 31 + c.charCodeAt(0) >>> 0; }, 7);
    function rnd() { r ^= r << 13; r ^= r >>> 17; r ^= r << 5; return (r >>> 0) / 4294967296; }
    function finder(x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#1F2433"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#1F2433"/>'; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var inF = (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16); if (!inF && rnd() > .52) cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>'; }
    return '<svg viewBox="-1 -1 27 27" width="100%" height="100%" shape-rendering="crispEdges" aria-label="QR code"><rect x="-1" y="-1" width="27" height="27" fill="#fff"/><g fill="#1F2433">' + cells + '</g>' + finder(0, 0) + finder(18, 0) + finder(0, 18) + '<rect x="10" y="10" width="5" height="5" rx="1" fill="#4C5BD4"/></svg>';
  }
  S['inv-qr'] = {
    group: 'Care Circle', name: 'Invite · QR & code',
    note: 'For in person — at the hospital or a doula visit. Scan the QR, or type the 8-character code on the welcome screen ("I have an invite"). Expires in 7 days, works once, revocable.',
    render: function () {
      var inv = curInv(), b = P.baby();
      if (!inv) return '<div class="body">' + K.nav() + '</div>';
      return '<div class="body col center">' + K.nav({ close: true }) + '<h1 class="t">Scan to join ' + esc(b.name) + '’s circle</h1><p class="lead" style="margin-bottom:var(--space-6)">Point the camera here. Works for one person.</p>' +
        '<div style="width:220px;height:220px;margin:0 auto var(--space-6);background:#fff;border-radius:var(--radius-lg);padding:var(--space-5);box-shadow:var(--shadow-float);box-sizing:border-box">' + qr(inv.code) + '</div>' +
        '<span class="sub">Or enter this code</span><div class="num" style="font:700 34px/40px var(--font-sans);letter-spacing:6px;margin:var(--space-2) 0">' + esc(inv.code) + '</div><p class="sub" style="margin:0">' + esc(inv.role) + ' · expires ' + F.short(inv.exp) + ' · works once</p>' +
        '<div class="grow"></div><div style="display:flex;flex-direction:column;gap:var(--space-3)">' + K.btn(ic('share') + ' Share link instead', 'data-a="openshare"', 'ab-btn-secondary') + K.btn('Revoke invite', 'data-a="invrevoke" data-v="' + inv.id + '"', 'ab-btn-destructive') + '</div></div>';
    }
  };
  S['inv-doctor'] = {
    group: 'Care Circle', name: 'Pediatrician link',
    note: 'Clinics don’t need another account. They get a read-only summary on the web — growth, feeding, vaccines — that expires and can be revoked. A real clinic portal comes later (needs HIPAA readiness).',
    render: function () {
      var st = P.st, sc = st.dsc || { growth: true, feeding: true, vax: true, sleep: false };
      st.dsc = sc;
      var items = [['growth', 'Growth & percentiles'], ['feeding', 'Feeding, last 7 days'], ['vax', 'Vaccines'], ['sleep', 'Sleep, last 7 days']];
      return '<div class="body col">' + K.nav() + '<h1 class="t">Share with the pediatrician</h1><p class="lead">A read-only page they can open on any computer. No account needed.</p>' +
        K.list(items.map(function (x) { return '<div class="ab-li"><span class="t"><b>' + x[1] + '</b></span>' + K.sw('dsc.' + x[0], sc[x[0]], x[1]) + '</div>'; })) +
        '<div class="fld"><label>Link expires</label>' + K.seg('dexp', [[1, '1 day'], [7, '7 days'], [30, '30 days']], st.dexp || 7) + '</div><div class="grow"></div>' + K.btn(ic('link') + ' Create link', 'data-a="doclink"') + '</div>';
    }
  };
  A.doclink = function () { var st = P.st, sc = st.dsc, names = { growth: 'Growth', feeding: 'feeding', vax: 'vaccines', sleep: 'sleep' }; st.links.unshift({ id: P.id(), who: 'Dr. Patel (pediatrician)', scope: Object.keys(sc).filter(function (k) { return sc[k]; }).map(function (k) { return names[k]; }).join(', ').replace(/^./, function (c) { return c.toUpperCase(); }), exp: P.now() + (st.dexp || 7) * DAY }); P.toast('Read-only link created'); if (st.inv && st.inv.fromOb) P.go('allset'); else P.go('circle'); };

  /* ---------- G1–G4 · The invitee's side ---------- */
  A.startjoin = function () { var st = P.st; st.joining = true; st.install = 'get'; st.join = {}; P.go('j-msg', { root: true }); };
  S['j-msg'] = {
    group: 'Invitee (doula)', name: 'The invite arrives', chrome: true,
    note: 'What Jess, the doula, sees: a normal text from Sarah with a rich link preview — who is inviting, which baby, which role.',
    try: ['Tap the link preview.'],
    render: function () {
      var b = P.baby(), owner = P.st.user.name;
      return '<div style="display:flex;flex-direction:column;align-items:center;padding:4px 0 10px;border-bottom:1px solid #E5E5EA"><span style="width:44px;height:44px;border-radius:50%;background:#A3A8B8;color:#fff;display:grid;place-items:center;font:600 18px/1 -apple-system,sans-serif">' + esc(owner.charAt(0)) + '</span><span style="font:400 12px/16px -apple-system,sans-serif;margin-top:4px">' + esc(owner) + ' (' + esc(b.name) + '’s mom) ›</span></div>' +
        '<div class="body" style="padding:12px 14px"><div style="text-align:center;font:500 11px/14px -apple-system,sans-serif;color:#8E8E93;margin:6px 0 10px">Today ' + F.time(P.now() - 4 * MIN) + '</div>' +
        '<div class="bubble">Hi Jess! Here’s the link so you can see how ' + esc(b.name) + '’s feeding is going before Thursday!</div>' +
        '<button class="lp" data-a="jopen"><div class="im">' + window.SoftDawn.appIcon(72, true) + '</div><div class="tx"><b>Join ' + esc(b.name) + '’s Care Circle</b><span>' + esc(owner) + ' invited you as ' + esc(b.name) + '’s doula · ' + esc(SLUG) + '.app</span></div></button></div>' +
        '<div style="padding:8px 14px 30px;display:flex;gap:8px;align-items:center"><span style="width:34px;height:34px;border-radius:50%;background:#F2F2F7;display:grid;place-items:center;color:#8E8E93"><span style="width:18px">' + ic('plus') + '</span></span><span style="flex:1;border:1px solid #E5E5EA;border-radius:18px;padding:7px 14px;color:#8E8E93;font:400 16px -apple-system,sans-serif">iMessage</span></div>';
    }
  };
  A.jopen = function () { P.st.install = 'get'; P.go('j-store'); };
  S['j-store'] = Object.assign({}, S.appstore, { group: 'Invitee (doula)', name: 'App Store (from the link)', note: 'Jess doesn’t have the app yet, so the link opens the App Store. After installing, the app remembers the invite — she lands right on it, no code to type.', try: ['Tap GET, then OPEN.'] });
  var origOpen = A.openapp;
  A.openapp = function () { if (P.st.joining) { P.go('j-landing', { root: true }); return; } origOpen(); };

  S['j-code'] = {
    group: 'Invitee (doula)', name: 'Enter an invite code',
    note: 'The fallback for in-person invites: the 8-character code from the QR screen. Any code that isn’t active shows the expired state.',
    try: ['Type MIA-7K4Q to join.', 'Type anything else to see the expired state.'],
    render: function () {
      return '<div class="body col">' + K.nav() + '<h1 class="t">Enter your invite code</h1><p class="lead">It’s on the invite screen of the person who invited you.</p><div class="fld"><label for="jc">Invite code</label><input id="jc" class="inp num" style="text-transform:uppercase;letter-spacing:3px;font-weight:700" autocomplete="off" data-in="join.code" value="' + esc(P.st.join.code || '') + '" placeholder="MIA-7K4Q"></div><div class="grow"></div>' + K.btn('Join', 'data-a="jcode"') + '</div>';
    }
  };
  A.jcode = function () {
    var c = (P.st.join.code || '').trim().toUpperCase().replace(/\s/g, ''), ok = c === 'MIA-7K4Q' || c === 'MIA7K4Q' || P.st.invites.some(function (i) { return i.code.replace('-', '') === c.replace('-', ''); });
    P.st.joining = true;
    P.go(ok ? 'j-landing' : 'j-expired');
  };
  S['j-expired'] = {
    group: 'Invitee (doula)', name: 'Expired invite',
    note: 'Error states explain and offer the next step. Invites expire after 7 days or one use, so an old screenshot can’t be misused.',
    render: function () {
      var owner = P.st.user.name;
      return '<div class="body col center"><div class="grow"></div><div style="width:84px;height:84px;margin:0 auto var(--space-6)">' + K.cat('feeding', 'clock').replace('class="cat', 'style="width:84px;height:84px;border-radius:28px" class="cat') + '</div><h1 class="t">This invite isn’t active anymore</h1><p class="lead">Invites last 7 days and work once, to keep families safe. Ask ' + esc(owner) + ' to send a new one — it takes them a few seconds.</p><div class="grow"></div>' + K.btn('Try a different code', 'data-a="back"', 'ab-btn-secondary') + '<div style="height:var(--space-3)"></div>' + K.btn('Back to start', 'data-a="jexit"', 'ab-btn-outline') + '</div>';
    }
  };
  A.jexit = function () { P.st.joining = false; P.go(P.st.onboarded ? 'today' : 'welcome', { root: true }); };

  function joinInv() { var st = P.st; return st.invites.filter(function (i) { return i.kind === 'pro'; })[0] || { name: 'Jess', role: 'Doula', kind: 'pro', access: ROLES.doula.access, ends: P.now() + 90 * DAY }; }
  S['j-landing'] = {
    group: 'Invitee (doula)', name: 'The invite',
    note: 'Exactly what she’ll see and log — and what stays private — before accepting. No surprises on either side.',
    render: function () {
      var st = P.st, b = P.baby(), inv = joinInv(), a = inv.access || ROLES.doula.access;
      var see = CATS.filter(function (c) { return a[c[0]] && a[c[0]] !== 'none'; }), hidden = CATS.filter(function (c) { return !a[c[0]] || a[c[0]] === 'none'; });
      return '<div class="body col">' + K.nav({ close: true, closeA: 'jexit' }) + '<div style="display:flex;margin-bottom:var(--space-5)">' + K.babyAv(b, 64) + '<span style="margin-left:-14px">' + K.av(st.user.name, 'feeding-soft', { size: 40 }) + '</span></div>' +
        '<h1 class="t">' + esc(st.user.name) + ' invited you to help care for ' + esc(b.name) + '</h1><p class="lead" style="margin-bottom:var(--space-5)">You’ll join as <b style="color:var(--ink)">' + esc(b.name) + '’s ' + esc(inv.role.toLowerCase()) + '</b>' + (inv.ends ? ' until ' + F.short(inv.ends) : '') + '.</p>' +
        '<div class="card"><div class="over" style="margin-top:0">You’ll see and log</div>' + see.map(function (c) { return '<div style="display:flex;gap:var(--space-3);align-items:center;font:400 15px/22px var(--font-sans);margin-bottom:var(--space-2)"><span style="width:18px;color:var(--success)">' + ic('check') + '</span>' + c[1] + (a[c[0]] === 'r' ? ' <span class="sub" style="margin:0">(view only)</span>' : '') + '</div>'; }).join('') +
        (hidden.length ? '<div class="over">Stays private</div>' + hidden.map(function (c) { return '<div style="display:flex;gap:var(--space-3);align-items:center;font:400 15px/22px var(--font-sans);color:var(--ink-secondary);margin-bottom:var(--space-2)"><span style="width:18px">' + ic('eyeoff') + '</span>' + c[1] + '</div>'; }).join('') : '') + '</div>' +
        '<div class="grow"></div>' + K.btn('Accept invite', 'data-go="j-signin"') + '<div class="center"><button class="linkbtn" data-a="jdecline">Decline</button></div></div>';
    }
  };
  A.jdecline = function () { P.toast(esc(P.st.user.name) + ' will see that you declined'); A.jexit(); };
  S['j-signin'] = {
    group: 'Invitee (doula)', name: 'Create an account to join',
    note: 'Same one-tap sign-in as parents. One account can belong to many families — useful for doulas and nannies.',
    render: function () {
      return '<div class="body col">' + K.nav() + '<h1 class="t">Create your account</h1><p class="lead">One account works for every family who invites you.</p><div class="grow"></div><div style="display:flex;flex-direction:column;gap:var(--space-3)">' +
        K.btn(P.APPLE + ' Sign in with Apple', 'data-a="jsign" data-v="Apple"', 'ab-btn-apple') + K.btn('<span style="font:700 17px/1 var(--font-sans);color:#4285F4">G</span> Continue with Google', 'data-a="jsign" data-v="Google"', 'ab-btn-outline') + K.btn(ic('mail') + ' Continue with email', 'data-a="jsign" data-v="email"', 'ab-btn-outline') + '</div><p class="fine" style="margin-top:var(--space-5)">By continuing you agree to the <u>Terms</u> and <u>Privacy Policy</u>.</p></div>';
    }
  };
  A.jsign = function (v) { P.toast('Signed in with ' + v); P.go(joinInv().kind === 'pro' ? 'j-2fa' : 'j-home'); };
  S['j-2fa'] = {
    group: 'Invitee (doula)', name: 'Two-step for professionals',
    note: 'Doulas and lactation consultants see more than one family’s data, so a second sign-in step is required (DEC-011). Authenticator app recommended; text message as a fallback.',
    render: function () {
      var m = P.st.join.mfa || 'app';
      return '<div class="body col">' + K.nav() + '<div style="margin:var(--space-3) 0 var(--space-5)">' + K.cat('diaper', 'shield').replace('class="cat', 'style="width:64px;height:64px;border-radius:20px" class="cat') + '</div><h1 class="t">Protect the families you work with</h1><p class="lead">Professionals add a second step at sign-in, because you’ll see more than one family’s data.</p>' +
        K.opt({ on: m === 'app', icon: 'lock', cat: 'sleep', title: 'Authenticator app', sub: 'Recommended', attr: 'data-a="set" data-v="join.mfa=app"' }) + K.opt({ on: m === 'sms', icon: 'chat', cat: 'note', title: 'Text message', sub: 'A code to your phone', attr: 'data-a="set" data-v="join.mfa=sms"' }) +
        '<div class="grow"></div>' + K.btn('Set up', 'data-go="j-2fa-code"') + '</div>';
    }
  };
  S['j-2fa-code'] = {
    group: 'Invitee (doula)', name: 'Two-step code',
    note: 'Confirms the second step works before any family data is shown.',
    render: function () {
      var sms = P.st.join.mfa === 'sms';
      return '<div class="body col">' + K.nav() + '<h1 class="t">Enter the 6-digit code</h1><p class="lead">' + (sms ? 'We texted a code to your phone ending in 0142.' : 'Open your authenticator app and type the code for ' + esc(NAME) + '.') + '</p>' +
        '<div class="codebox">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<input class="inp num" inputmode="numeric" maxlength="1" aria-label="Digit ' + (i + 1) + '" data-ji="' + i + '">'; }).join('') + '</div><div class="grow"></div>' +
        K.btn('Fill with 731 204 (prototype)', 'data-a="jfill"', 'ab-btn-secondary') + '</div>';
    },
    after: function (app) {
      var ins = app.querySelectorAll('[data-ji]');
      ins.forEach(function (inp, i) { inp.addEventListener('input', function () { inp.value = inp.value.replace(/\D/g, '').slice(-1); if (inp.value && ins[i + 1]) ins[i + 1].focus(); if (Array.from(ins).every(function (x) { return x.value; })) jdone(); }); });
      if (ins[0]) setTimeout(function () { ins[0].focus({ preventScroll: true }); }, 50);
    }
  };
  function jdone() { P.toast('Two-step is on'); P.go('j-home', { root: true }); }
  A.jfill = function () { document.querySelectorAll('[data-ji]').forEach(function (x, i) { x.value = '731204'[i]; }); setTimeout(jdone, 300); };

  var FAMS = [['Mia', 'Sarah’s family', 'accent'], ['Leo & Ava', 'The Parks · twins', 'sleep-soft'], ['Noah', 'Kim family', 'diaper-soft']];
  S['j-home'] = {
    group: 'Invitee (doula)', name: 'Doula view',
    note: 'A professional sees only what each family allowed, with a switcher across families. Journal and photos stay private. Logging works where she has "View & log" — and the parents see it instantly.',
    try: ['Open the family switcher.', 'Log a diaper as Jess, then exit and see it on the parent’s Today.'],
    render: function () {
      var st = P.st, f = st.join.fam || 0, open = st.join.open, b = P.baby(), inv = joinInv(), a = inv.access || ROLES.doula.access;
      var fam = FAMS[f], isMia = f === 0, nm = isMia ? b.name : fam[0], d0 = P.mid(P.now());
      var ds = isMia ? P.weekStats(1)[0] : { feeds: 7, ml: 590, sleep: 9.5 * HR, wet: 6, dirty: 2 };
      var lf = isMia ? P.last('feed') : null;
      var tl = isMia ? P.logs(d0, Infinity).filter(function (l) { var p = P.T[l.type].perm; return a[p] && a[p] !== 'none'; }).slice(-6).reverse() : [];
      return '<div class="body">' + '<div style="display:flex;justify-content:space-between;align-items:center;margin:var(--space-3) 0 var(--space-5);position:relative">' +
        '<button data-a="toggle" data-v="join.open" style="display:flex;gap:var(--space-3);align-items:center;border:0;background:var(--surface-1);border-radius:var(--radius-pill);padding:var(--space-2) var(--space-4) var(--space-2) var(--space-2);cursor:pointer;color:var(--ink);font:600 15px/20px var(--font-sans);box-shadow:inset 0 0 0 1px var(--surface-3)">' + (isMia ? K.babyAv(b, 32) : K.av(fam[0], fam[2], { size: 32 })) + esc(nm) + ' · ' + esc(isMia ? st.user.name + '’s family' : fam[1]) + '<span style="width:16px;transform:rotate(90deg)">' + ic('chevron') + '</span></button>' + K.av('Jess', 'diaper-soft', { size: 40 }) +
        (open ? '<div style="position:absolute;top:52px;left:0;z-index:4;background:var(--surface-1);border-radius:var(--radius-md);box-shadow:var(--shadow-float);padding:var(--space-2);width:260px">' + FAMS.map(function (x, i) { return '<button data-a="jfam" data-v="' + i + '" style="display:flex;gap:var(--space-3);align-items:center;width:100%;border:0;background:' + (i === f ? 'var(--brand-soft)' : 'none') + ';border-radius:var(--radius-sm);padding:var(--space-3);cursor:pointer;color:var(--ink);text-align:left">' + (i === 0 ? K.babyAv(b, 32) : K.av(x[0], x[2], { size: 32 })) + '<span><b style="display:block;font:600 14px/18px var(--font-sans)">' + esc(i === 0 ? b.name : x[0]) + '</b><span style="font:400 12px/16px var(--font-sans);color:var(--ink-secondary)">' + esc(i === 0 ? st.user.name + '’s family' : x[1]) + '</span></span></button>'; }).join('') + '</div>' : '') + '</div>' +
        '<div class="offline" style="background:var(--diaper-soft);color:var(--ink)">' + ic('shield') + 'You’re viewing as ' + esc(nm) + '’s doula</div>' +
        '<div class="since"><div><span class="l">Last feed</span><div class="v">' + (lf ? F.dur(P.now() - lf.t) : '1h 40m') + '</div><div class="m">ago</div></div><div><span class="l">Wet today</span><div class="v">' + ds.wet + '</div><div class="m">diapers</div></div><div><span class="l">Sleep</span><div class="v">' + F.dur(ds.sleep) + '</div><div class="m">today</div></div></div>' +
        '<div class="over">Feeding today</div><div class="kpis"><div><b>' + ds.feeds + '</b><span>feeds</span></div><div><b>' + P.U.vol(ds.ml) + '</b><span>from bottles</span></div></div>' +
        (isMia ? '<div class="over">Log for the family</div><div class="quick" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + [['diaper', 'diaper', 'Wet diaper'], ['feeding', 'bottle', 'Bottle 3 oz'], ['note', 'note', 'Visit note']].map(function (x, i) { return '<button class="qb" data-a="jlog" data-v="' + i + '">' + K.cat(x[0], x[1]) + x[2] + '</button>'; }).join('') + '</div>' +
          '<div class="over">Recent</div>' + (tl.length ? '<div class="tl">' + tl.map(function (l) { return P.tlItem(l).replace('data-a="editlog"', 'data-a="noop"'); }).join('') + '</div>' : '<div class="card empty">Nothing logged yet today</div>') : '') +
        '<div class="card" style="display:flex;gap:var(--space-3);align-items:center;margin-top:var(--space-5)"><span style="width:20px;color:var(--ink-tertiary)">' + ic('lock') + '</span><span class="sub" style="margin:0">Journal & photos are private to the family.</span></div>' +
        K.btn('Exit doula view (prototype)', 'data-a="jexitview"', 'ab-btn-outline') + '</div>';
    }
  };
  A.noop = function () {};
  A.jfam = function (v) { P.st.join.fam = +v; P.st.join.open = false; P.render(); };
  A.jlog = function (v) {
    var x = [['diaper', { kind: 'wet' }, 'Wet diaper logged · ' + esc(P.st.user.name) + ' sees it now'], ['bottle', { ml: P.U.ozToMl(3), milk: 'breast' }, 'Bottle logged · ' + esc(P.st.user.name) + ' sees it now'], ['note', { text: 'Latch looked great today. Try the football hold on the left.' }, 'Visit note shared with the family']][+v];
    var l = P.addLog(x[0], P.now(), x[1], null, { msg: x[2] }); l.by = 'Jess'; P.render();
  };
  A.jexitview = function () { P.st.joining = false; if (!P.st.onboarded) { P.st.onboarded = true; } P.go('today', { root: true }); };
})();
