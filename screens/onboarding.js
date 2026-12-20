/* Flow A–E + H: App Store → install → first launch → account → baby → trust → all set. */
(function () {
  var P = window.P, K = P.K, ic = P.icon, esc = P.esc, F = P.F, A = P.A, S = P.SCR, NAME = P.brand.appName;
  var DAY = P.DAY;
  var APPLE = '<svg viewBox="0 0 24 24" style="width:20px;height:20px" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2.1-1.1 2.8-2.3.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.5-3.8zM14.1 5.8c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z"/></svg>';
  P.APPLE = APPLE;

  /* ---------- Photos: picked from the device, shrunk, kept as a small data URL ---------- */
  A.photo = function (path, el) {
    var f = el.files && el.files[0]; if (!f) return;
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () {
      var max = 640, k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      P.setPath(path, c.toDataURL('image/jpeg', .8)); URL.revokeObjectURL(url); P.render();
    };
    img.src = url;
  };

  /* ---------- A1 · App Store ---------- */
  function shot(kind) {
    var inner = {
      today: '<div style="padding:18px 14px;font-family:var(--font-sans)"><div style="font:600 18px/22px var(--font-display)">Good morning</div><div style="font-size:9px;color:var(--ink-secondary);margin-bottom:10px">Mia · 3 months</div><div style="background:var(--sleep-soft);border-radius:12px;padding:10px;font-size:9px;margin-bottom:8px"><b style="font-size:10px;display:block">Nap window 1:20 – 1:50 PM</b>Based on her age</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">' + ['feeding|heart', 'feeding|bottle', 'sleep|moon', 'diaper|diaper'].map(function (x) { x = x.split('|'); return '<div style="background:var(--surface-1);border-radius:10px;height:46px;display:grid;place-items:center"><span class="cat sm k-' + x[0] + '" style="width:22px;height:22px">' + ic(x[1]) + '</span></div>'; }).join('') + '</div><div style="background:var(--surface-1);border-radius:12px;margin-top:8px;padding:8px">' + ['1:05 PM|feeding|Breastfeeding · 18m', '12:20 PM|sleep|Nap · 1h 10m', '11:30 AM|diaper|Diaper · Wet'].map(function (x) { x = x.split('|'); return '<div style="display:flex;gap:6px;align-items:center;font-size:8px;padding:4px 0"><span style="width:34px;color:var(--ink-tertiary)">' + x[0] + '</span><i style="width:12px;height:12px;border-radius:9px;background:var(--' + x[1] + ')"></i><b>' + x[2] + '</b></div>'; }).join('') + '</div></div>',
      circle: '<div style="padding:18px 14px;font-family:var(--font-sans)"><div style="font:600 18px/22px var(--font-display);margin-bottom:10px">Mia’s Care Circle</div>' + [['Sarah', 'Mom', 'feeding-soft'], ['Dan', 'Dad', 'sleep-soft'], ['Grandma Rose', 'Family', 'milestone-soft'], ['Jess', 'Doula', 'diaper-soft']].map(function (x) { return '<div style="display:flex;gap:8px;align-items:center;background:var(--surface-1);border-radius:10px;padding:7px;margin-bottom:5px;font-size:9px"><i style="width:22px;height:22px;border-radius:20px;background:var(--' + x[2] + ');display:grid;place-items:center;font-style:normal;font-weight:700">' + x[0][0] + '</i><b style="flex:1">' + x[0] + '</b><span style="background:var(--brand-soft);color:var(--brand);border-radius:9px;padding:1px 6px;font-size:7px;font-weight:700">' + x[1] + '</span></div>'; }).join('') + '<div style="background:var(--brand);color:#fff;border-radius:20px;text-align:center;font-size:9px;font-weight:600;padding:7px;margin-top:8px">Invite someone</div></div>',
      insights: '<div style="padding:18px 14px;font-family:var(--font-sans)"><div style="font:600 18px/22px var(--font-display);margin-bottom:4px">This week</div><div style="font-size:9px;color:var(--ink-secondary);margin-bottom:10px">Mia slept 25 min more each night</div><div style="background:var(--surface-1);border-radius:12px;padding:10px;display:grid;grid-template-columns:repeat(7,1fr);gap:4px;align-items:end;height:110px">' + [62, 66, 64, 70, 72, 71, 76].map(function (h) { return '<i style="display:block;height:' + h + '%;background:var(--sleep);border-radius:4px"></i>'; }).join('') + '</div></div>'
    }[kind];
    var cap = { today: 'Log in two taps,<br>even at 3 AM', circle: 'Share with the people<br>who help', insights: 'See patterns,<br>not just numbers' }[kind];
    return '<div class="as-shot" style="background:var(--brand-soft)" data-theme="day"><div style="padding:16px 12px 8px;text-align:center;font:600 15px/19px var(--font-display);color:var(--ink)">' + cap + '</div><div style="margin:0 12px;height:310px;border-radius:18px;background:var(--bg);overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,.12)">' + inner + '</div></div>';
  }
  S.appstore = {
    group: 'Install', name: 'App Store page', chrome: true,
    note: 'Where every family starts. The page sells the three promises: two-tap logging, sharing with the people who help, calm insights. The privacy label says it plainly: no tracking.',
    try: ['Tap GET — it installs, then tap OPEN.', 'Swipe or drag the screenshots sideways.'],
    render: function () {
      var s = P.st.install || 'get';
      var btn = s === 'get' ? '<button class="as-get" data-a="get">GET</button>' : s === 'loading' ? '<span style="width:32px;height:32px;display:inline-block"><svg viewBox="0 0 32 32" width="32" height="32"><circle cx="16" cy="16" r="13" fill="none" stroke="#E5E5EA" stroke-width="3"/><circle cx="16" cy="16" r="13" fill="none" stroke="#0A84FF" stroke-width="3" stroke-dasharray="82" stroke-dashoffset="82" transform="rotate(-90 16 16)"><animate attributeName="stroke-dashoffset" from="82" to="0" dur="1.8s" fill="freeze"/></circle><rect x="12" y="12" width="8" height="8" rx="1.5" fill="#0A84FF"/></svg></span>' : '<button class="as-get" data-a="openapp">OPEN</button>';
      return '<div class="body" style="padding:0 20px 30px">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;height:44px"><span class="ios-blue" style="display:flex;align-items:center;gap:2px;font:400 17px -apple-system,sans-serif"><span style="width:22px;height:22px;display:inline-block">' + ic('back') + '</span>Search</span></div>' +
        '<div style="display:flex;gap:16px;margin:6px 0 18px">' + K.appIcon(118) + '<div style="flex:1;min-width:0;display:flex;flex-direction:column"><b style="font:600 22px/27px -apple-system,sans-serif">' + esc(NAME) + ': Baby Tracker</b><span style="font:400 15px/20px -apple-system,sans-serif;color:#6E6E73">Feeds, sleep and sharing</span><span style="flex:1"></span><div style="display:flex;justify-content:space-between;align-items:center">' + btn + '<span style="color:#6E6E73;font-size:12px;line-height:14px;text-align:right">In-app<br>purchases</span></div></div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #E5E5EA;border-bottom:1px solid #E5E5EA;padding:10px 0;text-align:center;color:#6E6E73;font:600 11px/14px -apple-system,sans-serif">' + [['NEW', 'App'], ['AGE', '4+'], ['CATEGORY', 'Health'], ['PRICE', 'Free']].map(function (x, i) { return '<div style="' + (i ? 'border-left:1px solid #E5E5EA' : '') + '">' + x[0] + '<b style="display:block;font:700 18px/24px -apple-system,sans-serif;color:#3C3C43">' + x[1] + '</b></div>'; }).join('') + '</div>' +
        '<div class="as-shots" data-drag style="display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;margin:16px -20px;padding:0 20px;scrollbar-width:none">' + shot('today') + shot('circle') + shot('insights') + '</div>' +
        '<p style="font:400 15px/21px -apple-system,sans-serif;margin:0 0 16px">Track feeds, sleep and diapers in two taps — one-handed, in the dark. Share with your partner, family, nanny or doula, and decide exactly what each person sees. Tracking, sharing and twins are free forever.</p>' +
        '<b style="font:700 20px/25px -apple-system,sans-serif;display:block;margin-bottom:8px">App Privacy</b>' +
        '<div style="background:#F2F2F7;border-radius:12px;padding:16px;font:400 13px/18px -apple-system,sans-serif"><div style="display:flex;gap:10px;align-items:center;margin-bottom:6px"><span style="width:22px;height:22px;color:#0A84FF">' + ic('shield') + '</span><b style="font-size:15px">Data Not Used to Track You</b></div><span style="color:#6E6E73">The developer does not use your data to track you across other companies’ apps and websites. No ads.</span></div>' +
        '</div>';
    }
  };
  A.get = function () { P.st.install = 'loading'; P.render(); setTimeout(function () { if (P.st.install === 'loading') { P.st.install = 'open'; if (/appstore|j-store/.test(P.st.route)) P.render(); } }, 1900); };
  A.openapp = function () { P.go(P.st.onboarded ? 'today' : 'splash', { root: true }); };

  /* ---------- A3 · Home Screen ---------- */
  var HS = [['Phone', '#34C759', 'phone'], ['Messages', '#34C759', 'chat'], ['Camera', '#8E8E93', 'camera'], ['Photos', '#FF9F0A', 'image'], ['Maps', '#30B0C7', 'globe'], ['Clock', '#1C1C1E', 'clock'], ['Mail', '#0A84FF', 'mail'], ['Settings', '#8E8E93', 'gear'], ['Calendar', '#FF3B30', 'calendar'], ['Notes', '#FFCC00', 'note'], ['Health', '#FF2D55', 'heart']];
  S.home = {
    group: 'Phone', name: 'Home Screen', chrome: true, sbLight: true, island: true, bg: 'linear-gradient(180deg,#2B3270 0%,#6B5BB8 50%,#E8A07A 100%)',
    note: 'The dawn icon sits with the others. Once the family is set up, the medium widget shows the two things people check most: last feed and the next nap.',
    try: ['Tap the app icon to open it.', 'Start a sleep timer in the app, then come back: the timer lives in the Dynamic Island.'],
    render: function () {
      var st = P.st, wid = '';
      if (st.onboarded) {
        var lf = P.last('feed'), b = P.baby(), nx = P.napWindow ? P.napWindow() : null;
        wid = '<button data-a="openapp" class="wid" style="margin:8px 24px 0;display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:left;border:0;width:calc(100% - 48px);cursor:pointer;font-family:var(--font-sans)" data-theme="day"><div><span style="display:flex;gap:6px;align-items:center;font:600 12px/16px var(--font-sans);color:var(--feeding)"><span style="width:14px;height:14px">' + ic('heart') + '</span>Last feed</span><b style="display:block;font:700 22px/28px var(--font-sans)" data-live="' + (lf ? 'ago:' + lf.t : '') + '">' + (lf ? F.ago(lf.t) : '—') + '</b><span style="font-size:12px;color:#5B6072">' + esc(b.name) + (P.lastSide() ? ' · ' + (P.lastSide() === 'L' ? 'Right' : 'Left') + ' next' : '') + '</span></div><div><span style="display:flex;gap:6px;align-items:center;font:600 12px/16px var(--font-sans);color:var(--sleep)"><span style="width:14px;height:14px">' + ic('moon') + '</span>' + (st.timers.sleep ? 'Sleeping' : 'Next nap') + '</span><b style="display:block;font:700 22px/28px var(--font-sans)">' + (st.timers.sleep ? '<span data-live="sleep"></span>' : nx ? F.time(nx.from) : '—') + '</b><span style="font-size:12px;color:#5B6072">' + (st.timers.sleep ? 'Tap to open' : 'Window ' + (nx ? F.hm(nx.from) + '–' + F.time(nx.to) : '')) + '</span></div></button>';
      }
      return '<div class="body" style="padding:0">' + wid + '<div class="hs-grid">' + HS.map(function (a) { return '<div class="hs-app"><span class="hs-ic" style="background:' + a[1] + ';color:#fff">' + ic(a[2]) + '</span>' + a[0] + '</div>'; }).join('') +
        '<button class="hs-app" data-a="openapp">' + K.appIcon(64) + esc(NAME) + '</button></div></div>' +
        '<div style="position:absolute;left:20px;right:20px;bottom:28px;height:88px;border-radius:30px;background:rgba(255,255,255,.25);backdrop-filter:blur(20px);display:grid;grid-template-columns:repeat(4,1fr);place-items:center">' + [HS[0], HS[1], HS[6], HS[3]].map(function (a) { return '<span class="hs-ic" style="background:' + a[1] + ';color:#fff;width:60px;height:60px">' + ic(a[2]) + '</span>'; }).join('') + '</div>';
    }
  };

  /* ---------- B1 · Splash ---------- */
  S.splash = {
    group: 'First launch', name: 'Splash', bg: 'var(--brand)',
    note: 'Under a second. The dawn rises on the brand colour while the app opens its local database (offline-first: nothing waits for the network).',
    render: function () { return '<div style="flex:1;display:grid;place-items:center;margin-top:-54px"><div style="animation:pop .6s">' + window.SoftDawn.appIcon(132, true) + '</div></div>'; },
    after: function () { setTimeout(function () { if (P.st.route === 'splash') P.go('welcome', { replace: true, dir: 'fade' }); }, 1400); }
  };

  /* ---------- B2–B4 · Welcome ---------- */
  var SLIDES = [
    { t: 'Every feed, nap and diaper in two taps', s: 'One hand, half asleep, in the dark. It still works.', art: function () { return '<div class="quick" style="width:280px;grid-template-columns:repeat(2,1fr)">' + [['feeding', 'heart', 'Breast'], ['feeding', 'bottle', 'Bottle'], ['sleep', 'moon', 'Sleep'], ['diaper', 'diaper', 'Diaper']].map(function (x) { return '<span class="qb" style="min-height:104px;font-size:15px">' + K.cat(x[0], x[1]) + x[2] + '</span>'; }).join('') + '</div>'; } },
    { t: 'Know what comes next', s: 'Nap windows based on age, then on your baby’s own rhythm.', art: function () { return '<div style="width:220px;height:220px;border-radius:50%;background:var(--sleep-soft);display:grid;place-items:center;position:relative"><svg viewBox="0 0 100 100" style="position:absolute;inset:0"><circle cx="50" cy="50" r="44" fill="none" stroke="var(--surface-1)" stroke-width="6"/><circle cx="50" cy="50" r="44" fill="none" stroke="var(--sleep)" stroke-width="6" stroke-linecap="round" stroke-dasharray="276" stroke-dashoffset="80" transform="rotate(-90 50 50)"/></svg><div class="center"><span style="display:block;width:36px;height:36px;margin:0 auto 6px;color:var(--sleep)">' + ic('moon') + '</span><b style="font:700 26px/30px var(--font-sans)">1:20 PM</b><span style="display:block;font-size:13px;color:var(--ink-secondary)">next nap</span></div></div>'; } },
    { t: 'Care for your baby, together', s: 'Share with your partner, family, nanny or doula. You decide what each person sees.', art: function () { var ppl = [['Dad', 'sleep-soft', 50, 6], ['Grandma', 'milestone-soft', 90, 32], ['Doula', 'diaper-soft', 82, 80], ['Nanny', 'pumping-soft', 18, 80], ['Doctor', 'health-soft', 10, 32]]; return '<div style="width:260px;height:240px;position:relative"><svg viewBox="0 0 100 100" style="position:absolute;inset:0" preserveAspectRatio="none"><circle cx="50" cy="50" r="38" fill="none" stroke="var(--surface-3)" stroke-dasharray="2 3"/></svg><span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:92px;height:92px;border-radius:50%;background:var(--accent);display:grid;place-items:center;color:var(--ink)"><span style="width:44px;height:44px">' + ic('baby') + '</span></span>' + ppl.map(function (p) { return '<span style="position:absolute;left:' + p[2] + '%;top:' + p[3] + '%;transform:translate(-50%,-10%);display:flex;flex-direction:column;align-items:center;gap:4px;font:500 12px/14px var(--font-sans);color:var(--ink-secondary)">' + K.av(p[0], p[1], { size: 42 }) + p[0] + '</span>'; }).join('') + '</div>'; } }
  ];
  S.welcome = {
    group: 'First launch', name: 'Welcome (3 slides)',
    note: 'Three short promises, then two doors: parents start here, and anyone who was invited taps "I have an invite".',
    try: ['Swipe the slides or tap Next.', 'On the last slide, try both doors.'],
    render: function () {
      var i = P.st.wel || 0;
      return '<div class="body flush col"><div class="nav" style="padding:0 var(--space-6);margin-bottom:0"><span></span>' + (i < 2 ? '<button class="txt" data-a="welgo" data-v="2">Skip</button>' : '<span style="height:44px"></span>') + '</div>' +
        '<div id="wel" class="wel"><div class="wel-track" style="transform:translateX(' + (-100 * i) + '%)">' + SLIDES.map(function (s) {
          return '<section class="wel-s"><div style="flex:1;display:grid;place-items:center;min-height:300px">' + s.art() + '</div><h1 class="t center" style="font-size:32px;line-height:38px">' + s.t + '</h1><p class="lead center" style="margin-bottom:var(--space-6)">' + s.s + '</p></section>';
        }).join('') + '</div></div>' +
        '<div class="ab-dots" style="margin:var(--space-2) 0 var(--space-5)">' + [0, 1, 2].map(function (k) { return '<i data-a="welgo" data-v="' + k + '" aria-label="Slide ' + (k + 1) + '"' + (k === i ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
        '<div class="foot" style="padding-top:0">' + (i < 2 ? K.btn('Next', 'data-a="welgo" data-v="' + (i + 1) + '"') + '<button class="linkbtn" style="visibility:hidden">.</button>' : K.btn('Get started', 'data-a="go" data-v="account"') + '<button class="linkbtn" data-a="go" data-v="j-code">I have an invite</button>') + '</div></div>';
    },
    after: function (app) {
      /* Swipe (touch) or drag (mouse) between slides. The track moves with the finger, then settles on a slide. */
      var w = app.querySelector('#wel'); if (!w) return;
      var tr = w.firstChild, x0 = null, dx = 0, id = null;
      w.addEventListener('pointerdown', function (e) { if (e.button) return; x0 = e.clientX; dx = 0; id = e.pointerId; tr.classList.add('drag'); });
      w.addEventListener('pointermove', function (e) {
        if (x0 == null || e.pointerId !== id) return;
        dx = e.clientX - x0; if (Math.abs(dx) > 6 && !w.hasPointerCapture(id)) w.setPointerCapture(id);
        var i = P.st.wel || 0, edge = (i === 0 && dx > 0) || (i === 2 && dx < 0) ? 0.35 : 1;
        tr.style.transform = 'translateX(calc(' + (-100 * i) + '% + ' + (dx * edge) + 'px))';
      });
      function end() {
        if (x0 == null) return; x0 = null; tr.classList.remove('drag');
        var i = P.st.wel || 0, k = Math.abs(dx) > w.clientWidth * 0.18 ? Math.max(0, Math.min(2, i + (dx < 0 ? 1 : -1))) : i;
        if (Math.abs(dx) > 6) { var eat = function (ev) { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', eat, true); setTimeout(function () { document.removeEventListener('click', eat, true); }, 0); }
        A.welgo(k);
      }
      w.addEventListener('pointerup', end); w.addEventListener('pointercancel', end);
    }
  };
  var welT;
  A.welgo = function (v) {
    var k = Math.max(0, Math.min(2, +v || 0)); P.st.wel = k;
    var tr = document.querySelector('#wel .wel-track');
    if (!tr) { P.render(); return; }
    tr.style.transform = 'translateX(' + (-100 * k) + '%)';
    document.querySelectorAll('#app .ab-dots i').forEach(function (d, j) { d.classList.toggle('on', j === k); });
    clearTimeout(welT); welT = setTimeout(function () { if (P.st.route === 'welcome') P.render(); }, 340);
  };

  /* ---------- C1–C3 · Account ---------- */
  S.account = {
    group: 'Account', name: 'Create account',
    note: 'Sign in with Apple first (Apple requires it to be at least as prominent), then Google, then email with a one-time code. No password to forget at 3 AM. An account is what lets every phone in the Care Circle stay in sync.',
    try: ['Tap "Continue with email" to see the code step.'],
    render: function () {
      return '<div class="body col">' + K.nav() + '<div style="margin:var(--space-4) 0 var(--space-6)">' + K.appIcon(72) + '</div><h1 class="t">Create your family’s account</h1><p class="lead">So everything syncs to every phone in your Care Circle — and is safe if you lose yours.</p><div class="grow"></div>' +
        '<div style="display:flex;flex-direction:column;gap:var(--space-3)">' + K.btn(APPLE + ' Sign in with Apple', 'data-a="signin" data-v="Apple"', 'ab-btn-apple') +
        K.btn('<span style="font:700 17px/1 var(--font-sans);color:#4285F4">G</span> Continue with Google', 'data-a="signin" data-v="Google"', 'ab-btn-outline') +
        K.btn(ic('mail') + ' Continue with email', 'data-a="go" data-v="email"', 'ab-btn-outline') + '</div>' +
        '<p class="fine" style="margin-top:var(--space-5)">By continuing you agree to the <u>Terms</u> and <u>Privacy Policy</u>.<br>No ads. Your data is never sold.</p></div>';
    }
  };
  A.signin = function (v) { P.toast('Signed in with ' + v); P.go(P.st.joining ? 'j-landing' : 'who'); };
  S.email = {
    group: 'Account', name: 'Email',
    note: 'One field. We send a 6-digit code instead of asking for a password.',
    render: function () {
      var e = P.st.ob.email == null ? P.st.user.email : P.st.ob.email;
      return '<div class="body col">' + K.nav() + '<h1 class="t">What’s your email?</h1><p class="lead">We’ll send you a code to sign in. No password needed.</p>' +
        '<div class="fld"><label for="em">Email</label><input id="em" class="inp" type="email" autocomplete="email" inputmode="email" data-in="ob.email" value="' + esc(e) + '" placeholder="you@email.com"></div><div class="grow"></div>' + K.btn('Send code', 'data-a="sendcode"') + '</div>';
    }
  };
  A.sendcode = function () { var e = (P.st.ob.email == null ? P.st.user.email : P.st.ob.email).trim(); if (!/.+@.+\..+/.test(e)) { P.toast('Check the email address'); P.render(); return; } P.st.user.email = e; P.st.ob.code = ''; P.st.ob.codeBad = false; P.st.ob.sent = P.now(); P.go('code'); };
  S.code = {
    group: 'Account', name: 'Email code',
    note: 'iOS offers the code from Mail above the keyboard. A wrong or expired code is explained right under the boxes — never a dead end.',
    try: ['Tap "Fill" to use the code from Mail.', 'Type 000000 to see the error state.'],
    render: function () {
      var c = (P.st.ob.code || '').split(''), bad = P.st.ob.codeBad, left = Math.max(0, 30 - Math.floor((P.now() - (P.st.ob.sent || 0)) / 1000));
      return '<div class="body col">' + K.nav() + '<h1 class="t">Check your email</h1><p class="lead">We sent a 6-digit code to <b style="color:var(--ink)">' + esc(P.st.user.email) + '</b>.</p>' +
        '<div class="codebox' + (bad ? ' bad' : '') + '">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<input class="inp num" inputmode="numeric" maxlength="1" aria-label="Digit ' + (i + 1) + '" data-ci="' + i + '" value="' + esc(c[i] || '') + '">'; }).join('') + '</div>' +
        (bad ? '<p class="err">That code didn’t work. Check the newest email, or send a new code.</p>' : '') +
        '<p class="sub" style="margin:0">Didn’t get it? ' + (left ? 'Send a new code in 0:' + (left < 10 ? '0' : '') + left : '<button class="linkbtn" style="min-height:0;padding:0" data-a="resend">Send a new code</button>') + '</p><div class="grow"></div>' +
        '<button data-a="fillcode" style="display:flex;align-items:center;gap:var(--space-4);background:var(--surface-2);border:0;border-radius:var(--radius-md);padding:var(--space-4) var(--space-5);cursor:pointer;width:100%;text-align:left;color:var(--ink)"><span style="width:22px;color:var(--brand)">' + ic('mail') + '</span><span style="flex:1;font:400 13px/18px var(--font-sans)">From Mail<b style="display:block;font:600 17px/22px var(--font-sans)" class="num">482 917</b></span><span style="color:var(--brand);font-weight:600">Fill</span></button></div>';
    },
    after: function (app) {
      var ins = app.querySelectorAll('[data-ci]');
      ins.forEach(function (inp, i) {
        inp.addEventListener('input', function () {
          inp.value = inp.value.replace(/\D/g, '').slice(-1);
          var code = Array.from(ins).map(function (x) { return x.value; }).join('');
          P.st.ob.code = code; P.st.ob.codeBad = false;
          if (inp.value && ins[i + 1]) ins[i + 1].focus();
          if (code.length === 6) verify();
        });
        inp.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
      });
      var first = Array.from(ins).filter(function (x) { return !x.value; })[0]; if (first && !P.st.ob.codeBad) setTimeout(function () { first.focus({ preventScroll: true }); }, 50);
    }
  };
  function verify() { if (P.st.ob.code === '000000') { P.st.ob.codeBad = true; P.st.ob.code = ''; P.render(); return; } P.go(P.st.joining ? 'j-landing' : 'who'); }
  A.fillcode = function () { P.st.ob.code = '482917'; P.render(); setTimeout(verify, 350); };
  A.resend = function () { P.st.ob.sent = P.now(); P.toast('New code sent'); P.render(); };

  S.who = {
    group: 'Account', name: 'Who’s this for?',
    note: 'Three paths from one question: a baby who’s here, a pregnancy, or someone invited to help (they skip baby setup and go straight to the invite).',
    render: function () {
      var w = P.st.ob.who || 'born';
      return '<div class="body col">' + K.nav() + '<h1 class="t">Who’s this for?</h1><p class="lead">We’ll set things up the right way.</p>' +
        K.opt({ on: w === 'born', icon: 'baby', cat: 'feeding', title: 'My baby is here', sub: 'Track feeds, sleep, diapers and more', attr: 'data-a="set" data-v="ob.who=born"' }) +
        K.opt({ on: w === 'expecting', icon: 'calendar', cat: 'milestone', title: 'I’m expecting', sub: 'Get ready before the big day', attr: 'data-a="set" data-v="ob.who=expecting"' }) +
        K.opt({ on: w === 'invited', icon: 'users', cat: 'sleep', title: 'I was invited to help', sub: 'Partner, family, nanny or doula', attr: 'data-a="set" data-v="ob.who=invited"' }) +
        '<div class="grow"></div>' + K.btn('Continue', 'data-a="whonext"') + '</div>';
    }
  };
  A.whonext = function () { var w = P.st.ob.who || 'born'; P.go(w === 'born' ? 'b-name' : w === 'expecting' ? 'due' : 'j-code'); };

  /* ---------- D1–D4 · Baby & you ---------- */
  S['b-name'] = {
    group: 'Baby setup', name: 'Name & photo',
    note: 'One question per screen, with a progress bar. A photo is optional (you can pick a real one from this device). Twins: "Add another baby" adds a second name and repeats the next steps for both.',
    try: ['Type a name — it is used on every screen after this.', 'Tap the camera to pick a photo.'],
    render: function () {
      var o = P.st.ob, n = o.name == null ? '' : o.name;
      return '<div class="body col">' + K.nav({ steps: [1, 4] }) + '<h1 class="t">What’s your baby’s name?</h1><p class="lead">Just the first name is perfect. You can change it anytime.</p>' +
        '<label class="ab-photo" style="width:112px;height:112px;cursor:pointer;' + (o.photo ? 'background:center/cover url(' + o.photo + ')' : '') + '">' + (o.photo ? '<span></span>' : '<span>' + ic('baby') + '</span>') + '<span class="cam">' + ic('camera') + '</span><input type="file" accept="image/*" data-change="photo" data-v="ob.photo" style="display:none" aria-label="Add a photo"></label>' +
        '<div class="fld"><label for="bn">First name</label><input id="bn" class="inp" autocomplete="off" data-in="ob.name" data-rerender value="' + esc(n) + '" placeholder="e.g. Mia"></div>' +
        (o.twins ? '<div class="fld"><label for="bn2">Second baby’s name</label><input id="bn2" class="inp" autocomplete="off" data-in="ob.name2" value="' + esc(o.name2 || '') + '" placeholder="e.g. Leo"></div><button class="linkbtn danger" style="align-self:flex-start;padding:0" data-a="set" data-v="ob.twins=false">Remove second baby</button>' : '<button class="linkbtn" style="align-self:flex-start;padding:0;display:flex;gap:var(--space-2);align-items:center" data-a="set" data-v="ob.twins=true"><span style="width:18px">' + ic('plus') + '</span>Add another baby (twins?)</button>') +
        '<div class="grow"></div>' + K.btn('Continue', 'data-a="go" data-v="b-birth"' + (n.trim() ? '' : ' disabled')) + '</div>';
    }
  };
  A.photo2 = A.photo;
  P.onInput = function (p) { if (p === 'ob.name') { var b = document.querySelector('[data-v="b-birth"]'); if (b) b.disabled = !P.st.ob.name.trim(); } };
  function obName() { return esc((P.st.ob.name || 'your baby').trim() || 'your baby'); }
  function obBirth() { var o = P.st.ob; if (o.birth) { var p = o.birth.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 4, 12).getTime(); } return P.st.babies[0].birth; }
  function iso(t) { var d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate(); }
  S['b-birth'] = {
    group: 'Baby setup', name: 'Birthday',
    note: 'US date format on display. For babies born early, the app uses adjusted age for milestones and growth — said plainly, not hidden in settings.',
    render: function () {
      var o = P.st.ob, b = obBirth(), early = o.early || 0;
      var nm = obName(), pr = { girl: 'she', boy: 'he' }[o.sex] || 'they';
      return '<div class="body col">' + K.nav({ steps: [2, 4] }) + '<h1 class="t">When was ' + nm + ' born?</h1><p class="lead">So we can show age, wake windows and milestones.</p>' +
        '<div class="inrow"><div class="fld"><label for="bd">Birthday</label><input id="bd" class="inp" type="date" max="' + iso(P.now()) + '" value="' + iso(b) + '" data-in="ob.birth" data-rerender></div><div class="fld"><label for="bt">Time (optional)</label><input id="bt" class="inp" type="time" data-in="ob.btime" value="' + esc(o.btime || '') + '"></div></div>' +
        '<div class="fld"><label>Born early?</label>' + K.seg('ob.early', [[0, 'No, on time'], [3, '3+ weeks early']], early) + '</div>' +
        (early ? '<div class="fld"><label for="we">How many weeks early?</label><select id="we" class="inp" data-in="ob.weeks">' + [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (w) { return '<option' + (+(o.weeks || 4) === w ? ' selected' : '') + ' value="' + w + '">' + w + ' weeks</option>'; }).join('') + '</select></div>' : '') +
        '<div class="card" style="background:var(--brand-soft)"><b style="display:block;font:600 15px/20px var(--font-sans)">' + nm + ' is ' + F.age(b).replace(' old', '') + (/old/.test(F.age(b)) ? ' old' : ' old') + '</b><span style="font:400 13px/19px var(--font-sans);color:var(--ink-secondary)">' + (early ? 'We’ll use adjusted age for milestones and growth until age 2.' : 'If ' + pr + ' was born early, we use adjusted age for milestones.') + '</span></div>' +
        '<div class="grow"></div>' + K.btn('Continue', 'data-a="go" data-v="b-feed"') + '</div>';
    }
  };
  S['b-feed'] = {
    group: 'Baby setup', name: 'Growth & feeding',
    note: 'Says why we ask. Sex at birth is only for WHO/CDC growth charts. The feeding answer decides which buttons sit first on Today.',
    render: function () {
      var o = P.st.ob, nm = obName(), f = o.feeding || 'both', pr = { girl: 'she', boy: 'he' }[o.sex] || 'they';
      return '<div class="body col">' + K.nav({ steps: [3, 4] }) + '<h2 class="t2" style="font-size:26px;line-height:32px">Sex at birth</h2><p class="sub" style="margin-bottom:var(--space-4)">Only used for WHO and CDC growth charts.</p>' +
        K.pills('ob.sex', [['girl', 'Girl'], ['boy', 'Boy'], ['', 'Prefer not to say']], o.sex == null ? 'girl' : o.sex) +
        '<h2 class="t2" style="font-size:26px;line-height:32px;margin-top:var(--space-4)">How ' + (pr === 'they' ? 'are they' : 'is ' + pr) + ' fed?</h2><p class="sub" style="margin-bottom:var(--space-4)">We’ll put the right buttons first. Change it anytime.</p>' +
        K.opt({ on: f === 'breast', icon: 'heart', cat: 'feeding', title: 'Breastfeeding', attr: 'data-a="set" data-v="ob.feeding=breast"' }) +
        K.opt({ on: f === 'bottle', icon: 'bottle', cat: 'feeding', title: 'Bottle', sub: 'Breast milk or formula', attr: 'data-a="set" data-v="ob.feeding=bottle"' }) +
        K.opt({ on: f === 'both', icon: 'drop', cat: 'feeding', title: 'Both', sub: 'Breast and bottle', attr: 'data-a="set" data-v="ob.feeding=both"' }) +
        '<div class="grow"></div>' + K.btn('Continue', 'data-a="go" data-v="you"') + '</div>';
    }
  };
  S.you = {
    group: 'Baby setup', name: 'You',
    note: 'So the Care Circle knows who logged what. The preview shows exactly how your logs will read for everyone else.',
    render: function () {
      var o = P.st.ob, nm = o.you == null ? P.st.user.name : o.you, r = o.role || 'Mom';
      return '<div class="body col">' + K.nav({ steps: [4, 4] }) + '<h1 class="t">And you?</h1><p class="lead">So your Care Circle knows who logged what.</p>' +
        '<div class="fld"><label for="yn">Your first name</label><input id="yn" class="inp" data-in="ob.you" data-rerender value="' + esc(nm) + '" autocomplete="given-name"></div>' +
        '<div class="fld"><label>You are ' + obName() + '’s</label>' + K.pills('ob.role', ['Mom', 'Dad', 'Parent', 'Grandparent', 'Other'], r) + '</div>' +
        '<div class="card" style="display:flex;gap:var(--space-4);align-items:center;box-shadow:inset 0 0 0 1px var(--surface-3)"><span class="sub" style="margin:0">Preview</span>' + K.cat('feeding', 'bottle', true) + '<span><b style="display:block;font:600 14px/20px var(--font-sans)">Bottle · 4 oz</b><span class="sub" style="margin:0;font-size:12px">Breast milk · by ' + esc(r) + ' (' + esc(nm || 'you') + ')</span></span></div>' +
        '<div class="grow"></div>' + K.btn('Continue', 'data-a="finishbaby"') + '</div>';
    }
  };
  A.finishbaby = function () {
    var st = P.st, o = st.ob, n = P.now();
    st.user.name = (o.you == null ? st.user.name : o.you).trim() || 'Sarah';
    st.user.role = o.role || 'Mom';
    st.babies = [{ id: 'b1', name: (o.name || 'Mia').trim(), sex: o.sex == null ? 'girl' : o.sex, birth: obBirth(), feeding: o.feeding || 'both', early: o.early ? +(o.weeks || 4) : 0, photo: o.photo || null }];
    if (o.twins && (o.name2 || '').trim()) st.babies.push({ id: 'b2', name: o.name2.trim(), sex: '', birth: obBirth(), feeding: o.feeding || 'both', early: 0, photo: null });
    st.cur = 'b1'; st.logs = []; st.growth = []; st.vax = {}; st.miles = {}; st.memories = []; st.sampled = false;
    st.timers = { sleep: null, feed: null, tummy: null };
    st.circle = [{ id: 'u1', name: st.user.name, role: st.user.role, kind: 'owner', color: 'feeding-soft', you: true, online: true }];
    st.invites = []; st.links = []; st.audit = [];
    P.go('privacy');
  };

  /* ---------- E1–E3 · Trust ---------- */
  S.privacy = {
    group: 'Privacy', name: 'Privacy promises',
    note: 'Four plain promises before we store any health data, then one required consent (US health-data laws such as Washington’s My Health My Data Act ask for it). Analytics are optional and never include health data.',
    try: ['"I agree" stays off until the box is checked.'],
    render: function () {
      var st = P.st, ok = !!st.ob.consent;
      return '<div class="body col">' + K.nav() + '<h1 class="t">Your family’s data stays yours</h1><p class="lead" style="margin-bottom:var(--space-5)">Plain promises, no fine print.</p>' +
        K.list([K.li({ icon: 'eyeoff', cat: 'sleep', title: 'No ads, ever', sub: 'We make money from Plus, not from you' }), K.li({ icon: 'shield', cat: 'diaper', title: 'Never sold or shared', sub: 'Not with advertisers, not with anyone' }), K.li({ icon: 'users', cat: 'feeding', title: 'You decide who sees what', sub: 'Per person, per category' }), K.li({ icon: 'trash', cat: 'health', title: 'Delete anytime', sub: 'Export or erase everything in Settings' })]) +
        '<div class="ab-li" style="padding:0 0 var(--space-4)"><span class="t"><b>Help improve ' + esc(NAME) + '</b><span>Anonymous usage stats. Never health data.</span></span>' + K.sw('user.analytics', st.user.analytics, 'Analytics') + '</div>' +
        '<label style="display:flex;gap:var(--space-4);align-items:flex-start;font:400 14px/20px var(--font-sans);color:var(--ink-secondary);cursor:pointer;margin-bottom:var(--space-5)"><input type="checkbox" data-in="ob.consent" data-rerender ' + (ok ? 'checked' : '') + ' style="width:24px;height:24px;accent-color:var(--brand);flex:none;margin:0"><span>I agree that ' + esc(NAME) + ' stores my family’s health data to provide the service, as described in the <u>Privacy Policy</u>.</span></label>' +
        '<div class="grow"></div>' + K.btn('I agree', 'data-a="go" data-v="notify"' + (ok ? '' : ' disabled')) + '</div>';
    }
  };
  S.notify = {
    group: 'Privacy', name: 'Notifications',
    note: 'We explain the value first, then show Apple’s prompt only when the person chose to. "Not now" never blocks — and a "no" here doesn’t burn the one-time system prompt.',
    try: ['Tap "Turn on notifications" to see the iOS alert.'],
    render: function () {
      var nm = esc(P.baby().name);
      return '<div class="body col">' + K.nav({ right: ['Not now', 'data-a="afternotify"'] }) + '<div style="margin:var(--space-6) 0">' + K.cat('brand', 'bell').replace('class="cat', 'style="width:80px;height:80px;border-radius:24px" class="cat') + '</div><h1 class="t">Stay in the loop, gently</h1><p class="lead">Quiet, useful nudges — never noise. Choose which ones in Settings.</p>' +
        K.list([K.li({ icon: 'moon', cat: 'sleep', title: 'Next nap coming up', sub: 'A heads-up 15 minutes before the window' }), K.li({ icon: 'users', cat: 'feeding', title: 'When someone logs', sub: 'Grandma just fed ' + nm + ' · 4 oz' }), K.li({ icon: 'pill', cat: 'health', title: 'Medicine reminders', sub: 'Only for the medicines you add' })]) +
        '<div class="grow"></div>' + K.btn('Turn on notifications', 'data-a="iosnotify"') + '</div>';
    }
  };
  A.iosnotify = function () {
    P.ui.alert = '<div class="ios-al" role="alertdialog"><div class="bd"><b>“' + esc(NAME) + '” Would Like to Send You Notifications</b><p>Notifications may include alerts, sounds and icon badges. These can be configured in Settings.</p></div><div class="btns"><button data-a="afternotify" data-v="no">Don’t Allow</button><button data-a="afternotify" data-v="yes">Allow</button></div></div>';
    P.render();
  };
  A.afternotify = function () { P.ui.alert = null; P.st.inv = { fromOb: true }; P.go('inv-role'); };

  /* ---------- H1 · All set ---------- */
  S.allset = {
    group: 'First day', name: 'You’re all set',
    note: 'A gentle spring and a light haptic. A recap of what is ready, then straight to Today.',
    render: function () {
      var st = P.st, b = P.baby(), inv = st.invites[0];
      var rows = [b.name + '’s profile · ' + F.age(b.birth).replace(', ', ' ').replace(' months', ' mo').replace(' weeks', ' wk').replace(' week', ' wk').replace(' month', ' mo'), inv ? 'Invite sent to ' + inv.name + ' (' + inv.role + ')' : 'Care Circle ready when you are', 'Gentle notifications on'];
      return '<div class="body col center"><div class="grow"></div><div style="position:relative;width:180px;height:180px;margin:0 auto var(--space-7);animation:pop .6s"><span style="position:absolute;inset:0;border-radius:50%;background:var(--accent);opacity:.25"></span><span style="position:absolute;inset:28px;border-radius:50%;background:var(--accent);display:grid;place-items:center;background-size:cover;background-position:center;' + (b.photo ? 'background-image:url(' + b.photo + ')' : '') + '">' + (b.photo ? '' : '<b style="font:600 30px/1 var(--font-display)">' + esc(b.name) + '</b>') + '</span><i style="position:absolute;right:14px;top:16px;width:14px;height:14px;border-radius:50%;background:var(--brand)"></i><i style="position:absolute;left:6px;bottom:44px;width:8px;height:8px;border-radius:50%;background:var(--diaper)"></i></div>' +
        '<h1 class="t">You’re all set, ' + esc(st.user.name) + '</h1><p class="lead" style="margin-bottom:var(--space-6)">' + esc(b.name) + '’s space is ready.</p>' +
        '<div style="display:inline-flex;flex-direction:column;gap:var(--space-3);text-align:left;margin:0 auto">' + rows.map(function (r) { return '<span style="display:flex;gap:var(--space-3);align-items:center;font:500 15px/20px var(--font-sans)"><span style="width:24px;height:24px;border-radius:50%;background:var(--success);color:#fff;display:grid;place-items:center"><span style="width:14px;height:14px">' + ic('check') + '</span></span>' + esc(r) + '</span>'; }).join('') + '</div>' +
        '<div class="grow"></div>' + K.btn('Go to Today', 'data-a="gotoday"') + '</div>';
    }
  };
  A.gotoday = function () {
    var st = P.st; st.onboarded = true; st.coach = true;
    P.go('today', { root: true });
    var inv = st.invites[0];
    if (inv) setTimeout(function () {
      if (!st.invites.length || st.invites[0].id !== inv.id) return;
      st.invites.shift();
      st.circle.push({ id: 'u' + P.now(), name: inv.name, role: inv.role, kind: inv.kind || 'family', color: 'diaper-soft', online: true, access: inv.access, note: 'joined just now', ends: inv.ends });
      P.banner({ html: '<span class="av" style="background:var(--diaper-soft)">' + esc(inv.name.charAt(0)) + '</span><span class="t"><b>' + esc(inv.name) + ' (' + esc(inv.role) + ') joined ' + esc(P.baby().name) + '’s circle</b><span>' + esc(P.pr().s === 'they' ? 'They' : 'They') + ' can see and log what you allowed.</span></span><span style="color:var(--brand);font:600 14px/20px var(--font-sans)">Review</span>', go: 'circle' });
    }, 20000);
  };

  /* ---------- Pregnancy path ---------- */
  S.due = {
    group: 'Expecting', name: 'Due date',
    note: 'The pregnancy path starts with one date. When the baby arrives, the same account becomes the baby’s profile — no starting over.',
    render: function () {
      var d = P.st.expect.due || iso(P.now() + 56 * DAY);
      return '<div class="body col">' + K.nav() + '<h1 class="t">When is your due date?</h1><p class="lead">We’ll count down with you and help you get ready.</p><div class="fld"><label for="dd">Due date</label><input id="dd" class="inp" type="date" value="' + d + '" data-in="expect.due"></div><div class="grow"></div>' + K.btn('Continue', 'data-a="startexpect"') + '</div>';
    }
  };
  A.startexpect = function () { if (!P.st.expect.due) P.st.expect.due = iso(P.now() + 56 * DAY); P.go('expecting', { root: true }); };
  P.iso = iso;
})();
