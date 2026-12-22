/* @ds-bundle: {"format":4,"namespace":"SoftDawn","components":[]} */
(function () {
  var I = {
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    bottle: '<path d="M9 2.5h6M10 2.5v3L8 9v10.5A2 2 0 0 0 10 21.5h4a2 2 0 0 0 2-2V9l-2-3.5v-3"/><path d="M8 13h8"/>',
    diaper: '<path d="M3 7h18v2.5a9 9 0 0 1-18 0z"/><path d="M8 7v3M16 7v3"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    growth: '<path d="M4 18l5-5 4 3 7-8"/><path d="M15 8h5v5"/>',
    health: '<path d="M12 5v14M5 12h14"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6l-5.4 2.9 1.2-6-4.5-4.2 6.1-.7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    note: '<path d="M6 3.5h12v17H6z"/><path d="M9 8.5h6M9 12.5h6M9 16.5h3"/>',
    spoon: '<path d="M12 21V11"/><ellipse cx="12" cy="6.5" rx="3.5" ry="4.5"/>',
    thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    book: '<path d="M5 4.5h9a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3z"/><path d="M5 16.5a3 3 0 0 1 3-3h9"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    shield: '<path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z"/><path d="M9 12l2 2 4-4"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9.5" r="2.5"/><path d="M16.5 14.5a5 5 0 0 1 5 5"/>',
    user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L11.5 6.8"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    camera: '<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3.5v4M15 3.5v4"/>',
    baby: '<circle cx="12" cy="9" r="5"/><path d="M10 8.5h.01M14 8.5h.01M10.5 11a2 2 0 0 0 3 0"/><path d="M6.5 21a5.5 5.5 0 0 1 11 0"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M4 4l16 16"/><path d="M9.9 5.8A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.4M6.3 7.3A16 16 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 3.7-.8"/>',
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/>',
    star5: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6l-5.4 2.9 1.2-6-4.5-4.2 6.1-.7z" fill="currentColor"/>',
    share: '<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
  };
  function icon(n) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (I[n] || '') + '</svg>';
  }
  function paint(root) {
    (root || document).querySelectorAll('[data-i]').forEach(function (e) { e.innerHTML = icon(e.getAttribute('data-i')); });
  }
  /* App icon: brand squircle, the dawn half-disc rising over two horizon pills */
  function appIcon(size, mark) {
    var s = size || 64;
    var bg = mark ? '' : '<rect width="100" height="100" rx="22.5" style="fill:var(--brand)"/>';
    return '<svg class="ab-appicon" width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-hidden="true">' + bg +
      '<path d="M24 62 A26 26 0 0 1 76 62 Z" style="fill:var(--accent)"/>' +
      '<rect x="18" y="68" width="64" height="8" rx="4" style="fill:var(--brand-soft)"/>' +
      '<rect x="32" y="81" width="36" height="6" rx="3" style="fill:var(--brand-soft);opacity:.6"/></svg>';
  }
  function status(o) {
    return '<div class="ab-status"' + (o.statusStyle ? ' style="' + o.statusStyle + '"' : '') + '><span>' + (o.time || '9:41') + '</span><span class="ab-island"></span><span>100%</span></div>';
  }
  /* phone({theme, label, time, body, overlay, screenStyle, statusStyle}) */
  function phone(o) {
    return '<div class="ab-phone-wrap"><div class="ab-phone-label">' + (o.label || '') + '</div>' +
      '<div class="ab-phone" data-theme="' + (o.theme || 'day') + '"' + (o.screenStyle ? ' style="' + o.screenStyle + '"' : '') + '>' +
      status(o) + (o.body || '') + (o.overlay || '') + '</div>' +
      (o.note ? '<div class="ab-phone-note">' + o.note + '</div>' : '') + '</div>';
  }
  function mount(id, html) {
    var el = document.getElementById(id);
    el.innerHTML = html;
    paint(el);
  }
  /* The app name: the rename script keeps this in step with .product/brand.json */
  var brand = { appName: 'Warm Baby' };
  window.SoftDawn = { brand: brand, icons: I, icon: icon, paint: paint, appIcon: appIcon, phone: phone, mount: mount };
})();
