/* Small UI kit: builders for the design-system primitives used across screens.
   One place per pattern (the "primitive first" law, applied to the prototype). */
(function () {
  var P = window.P, ic = P.icon, esc = P.esc;
  var K = P.K = {};

  K.nav = function (o) {
    o = o || {};
    var left = o.close ? '<button class="ic" data-a="' + (o.closeA || 'back') + '" aria-label="Close">' + ic('close') + '</button>'
      : o.noback ? '<span style="width:44px"></span>' : '<button class="ic" data-a="back" aria-label="Back">' + ic('back') + '</button>';
    var mid = o.steps ? '<div class="steps">' + Array.from({ length: o.steps[1] }, function (_, i) { return '<i' + (i < o.steps[0] ? ' class="on"' : '') + '></i>'; }).join('') + '</div><span class="stepn">' + o.steps[0] + '/' + o.steps[1] + '</span>'
      : '<span class="ttl">' + (o.title || '') + '</span>';
    var right = o.right ? '<button class="txt' + (o.rightBrand ? ' brand' : '') + '" ' + o.right[1] + '>' + o.right[0] + '</button>' : (o.steps ? '' : '<span style="width:44px"></span>');
    return '<div class="nav">' + left + mid + right + '</div>';
  };
  K.cat = function (k, i, sm) { return '<span class="cat k-' + k + (sm ? ' sm' : '') + '">' + ic(i) + '</span>'; };
  K.opt = function (o) {
    return '<button class="ab-opt' + (o.on ? ' on' : '') + '" ' + (o.attr || '') + '>' + (o.icon ? '<span class="ab-dot c-' + (o.cat || 'note') + '" style="background:var(--' + (o.cat || 'note') + '-soft);color:var(--' + (o.cat || 'note') + ')">' + ic(o.icon) + '</span>' : '') +
      '<span class="t"><b>' + o.title + '</b>' + (o.sub ? '<span>' + o.sub + '</span>' : '') + '</span>' +
      (o.chev ? '<span class="chev">' + ic('chevron') + '</span>' : '<span class="ab-radio">' + (o.on ? ic('check') : '') + '</span>') + '</button>';
  };
  K.pills = function (path, list, cur) {
    return '<div class="ab-pills">' + list.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<button class="ab-pill' + (cur === v ? ' on' : '') + '" data-a="set" data-v="' + path + '=' + esc(v) + '">' + l + '</button>'; }).join('') + '</div>';
  };
  K.seg = function (path, list, cur, cls) {
    return '<div class="seg ' + (cls || '') + '" role="tablist">' + list.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<button class="' + (cur === v ? 'on' : '') + '" data-a="set" data-v="' + path + '=' + esc(v) + '" role="tab" aria-selected="' + (cur === v) + '">' + l + '</button>'; }).join('') + '</div>';
  };
  K.sw = function (path, on, label) { return '<button class="ab-switch' + (on ? ' on' : '') + '" data-a="toggle" data-v="' + path + '" role="switch" aria-checked="' + !!on + '" aria-label="' + esc(label || '') + '"></button>'; };
  K.li = function (o) {
    var tag = o.attr ? 'button' : 'div';
    return '<' + tag + ' class="ab-li" ' + (o.attr || '') + '>' + (o.icon ? '<span class="ico k-' + (o.cat || 'brand') + '">' + ic(o.icon) + '</span>' : '') + (o.av || '') +
      '<span class="t"><b>' + o.title + '</b>' + (o.sub ? '<span>' + o.sub + '</span>' : '') + '</span>' + (o.right || '') + (o.attr && !o.nochev ? '<span class="chev">' + ic('chevron') + '</span>' : '') + '</' + tag + '>';
  };
  K.list = function (items) { return '<div class="ab-list">' + items.join('') + '</div>'; };
  K.btn = function (label, attr, kind) { return '<button class="ab-btn ab-btn-block ' + (kind || 'ab-btn-primary') + '" ' + (attr || '') + '>' + label + '</button>'; };
  K.av = function (name, color, opts) {
    opts = opts || {};
    var s = opts.size ? 'width:' + opts.size + 'px;height:' + opts.size + 'px;font-size:' + Math.round(opts.size * .38) + 'px;' : '';
    var img = opts.photo ? 'background-image:url(' + opts.photo + ');' : '';
    return '<span class="av" style="' + s + 'background-color:var(--' + (color || 'accent') + ');' + img + '">' + (opts.photo ? '' : esc((name || '?').charAt(0))) + (opts.online ? '<i class="on"></i>' : '') + '</span>';
  };
  K.babyAv = function (b, size) { b = b || P.baby(); return K.av(b.name, 'accent', { size: size || 40, photo: b.photo }); };
  K.sheetH = function (t, sub) { return '<div class="sh-h"><div><h3>' + t + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div><button class="icb" data-a="closesheet" aria-label="Close">' + ic('close') + '</button></div>'; };
  K.timeAdj = function (label, path, t) {
    return '<div class="timeadj"><span>' + label + ' <b class="num">' + P.F.time(t) + '</b></span><div><button data-a="timeadj" data-v="' + path + '|-15">−15</button><button data-a="timeadj" data-v="' + path + '|-5">−5</button><button data-a="timeadj" data-v="' + path + '|0">Now</button></div></div>';
  };
  P.A.timeadj = function (v) {
    var p = v.split('|'), s = P.ui.sheet, d = +p[1];
    s[p[0]] = d === 0 ? P.now() : Math.min(P.now(), (s[p[0]] || P.now()) + d * P.MIN);
    P.render();
  };
  K.note = function (txt, kind) { return '<div class="card" style="display:flex;gap:var(--space-3);background:var(--' + (kind || 'surface-2') + ');font:400 13px/19px var(--font-sans);color:var(--ink-secondary)"><span style="width:18px;flex:none;color:var(--ink-tertiary)">' + ic('info') + '</span><span>' + txt + '</span></div>'; };
  K.appIcon = function (s) { return window.SoftDawn.appIcon(s); };
  K.safety = function () { return '<div class="card" style="display:flex;gap:var(--space-4);align-items:center;background:var(--health-soft)"><span class="cat sm k-health" style="background:var(--surface-1)">' + ic('phone') + '</span><span style="font:400 13px/19px var(--font-sans)"><b style="display:block;font-size:14px">Worried right now?</b>Call your pediatrician. In an emergency, call 911.</span></div>'; };
})();
