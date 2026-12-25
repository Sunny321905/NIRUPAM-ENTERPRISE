(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  $('year').textContent = new Date().getFullYear();

  // Mobile menu
  var btn = document.querySelector('.menu-btn'), nav = $('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Close' : 'Menu';
  }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
  });

  // Scroll reveal
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Loom: weave the gamosa band thread by thread
  var canvas = $('loom'), ctx = canvas.getContext('2d'), again = $('reweave');
  var CELL = 6, cols = 0, rows = 0, row = 0, col = 0, raf = 0, W = 0, H = 0;

  // Returns true where the weft thread is red
  function isRed(x, y) {
    var mid = (rows - 1) / 2, dy = Math.abs(y - mid), h = Math.floor(mid);
    if (dy > h - 2) return true;                              // outer selvedge
    if (dy > h - 4) return false;
    if (dy > h - 7) return Math.abs((x % 8) - 4) <= h - 4 - dy; // teeth
    if (dy > h - 9) return false;
    var p = 26, dx = Math.abs((x % p) - p / 2), r = Math.min(p / 2 - 2, h - 10), d = dx + dy;
    if (d <= r) return d > r - 2 || (d < r - 4 && (d < 3 || (dx % 3 !== 0 && Math.floor(dy) % 3 !== 0)));
    var sx = p / 2 - dx;                                      // small flower between diamonds
    return sx + dy < 5 && (sx === 0 || dy < 1 || sx === Math.floor(dy));
  }
  function setup() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * ratio; canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    CELL = W < 600 ? 5 : 6;
    cols = Math.ceil(W / CELL); rows = Math.floor(H / CELL);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#e6dfd1';                                 // bare warp threads
    for (var x = 0; x < cols; x++) ctx.fillRect(x * CELL + 2, 0, 1, H);
  }
  function weaveRow(y, from, to) {
    var top = y * CELL + (H - rows * CELL) / 2;
    for (var x = from; x < to; x++) {
      ctx.fillStyle = isRed(x, y) ? ((x + y) % 2 ? '#c3272b' : '#b52126') : ((x + y) % 2 ? '#fff' : '#f4efe6');
      ctx.fillRect(x * CELL, top, CELL, CELL - 0.6);
    }
  }
  function all() { for (var y = 0; y < rows; y++) weaveRow(y, 0, cols); }
  function step() {
    var budget = Math.ceil(cols * rows / 260);
    while (budget > 0 && row < rows) {
      var n = Math.min(budget, cols - col);
      var back = row % 2 === 1;                               // shuttle goes to and fro
      weaveRow(row, back ? cols - col - n : col, back ? cols - col : col + n);
      col += n; budget -= n;
      if (col >= cols) { col = 0; row++; }
    }
    if (row < rows) raf = requestAnimationFrame(step);
  }
  function start(animate) {
    cancelAnimationFrame(raf);
    setup(); row = 0; col = 0;
    if (animate && !reduce) raf = requestAnimationFrame(step); else { all(); row = rows; }
  }
  if (ctx) {
    start(true);
    if (!reduce) { again.hidden = false; again.addEventListener('click', function () { start(true); }); }
    var timer;
    window.addEventListener('resize', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { if (canvas.clientWidth !== W) start(false); }, 200);
    });
  } else {
    document.documentElement.classList.remove('js');
  }

  // Enquiry form
  var form = $('enquiry'), fName = $('f-name'), fPhone = $('f-phone'), fMsg = $('f-msg');
  form.noValidate = true;
  function cleanPhone() { return fPhone.value.replace(/[\s-]/g, '').replace(/^(\+91|91(?=\d{10}$)|0)/, ''); }
  function check(field, errId, ok, text) {
    field.setAttribute('aria-invalid', String(!ok));
    $(errId).textContent = ok ? '' : text;
    return ok;
  }
  var rules = [
    [fName, 'e-name', function () { return fName.value.trim().length >= 2; }, 'Please enter your name.'],
    [fPhone, 'e-phone', function () { return /^[6-9]\d{9}$/.test(cleanPhone()); }, 'Enter a valid 10-digit Indian mobile number.'],
    [fMsg, 'e-msg', function () { return fMsg.value.trim().length >= 5; }, 'Please write a short message.']
  ];
  rules.forEach(function (r) {
    r[0].addEventListener('input', function () {
      if (r[0].getAttribute('aria-invalid') === 'true') check(r[0], r[1], r[2](), r[3]);
    });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = rules.filter(function (r) { return !check(r[0], r[1], r[2](), r[3]); });
    if (bad.length) { bad[0][0].focus(); return; }
    var text = 'Hello NIRUPAM ENTERPRISE,\nName: ' + fName.value.trim() + '\nMobile: ' + cleanPhone() + '\nMessage: ' + fMsg.value.trim();
    var url = 'https://wa.me/918822474829?text=' + encodeURIComponent(text);
    window.open(url, '_blank', 'noopener');
    var link = document.createElement('a');
    link.href = url; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'open it here';
    $('status').replaceChildren('WhatsApp should open now. If not, ', link, '.');
  });
  document.querySelectorAll('[data-topic]').forEach(function (a) {
    a.addEventListener('click', function () {
      fMsg.value = 'I would like to ask about: ' + a.dataset.topic;
    });
  });
})();
