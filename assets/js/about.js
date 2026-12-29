/* About page: reveal on scroll, count-up facts, timeline progress */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) return;
  root.classList.add('about-motion');

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      (function (el) {
        var d = parseInt(getComputedStyle(el).getPropertyValue('--d'), 10) || 0;
        setTimeout(function () { el.removeAttribute('data-reveal'); el.classList.remove('is-in'); }, 800 + d);
      })(e.target);
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      io.unobserve(e.target);
    });
  }, { threshold: 0.18 });
  document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });

  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(end) || end > 1900) return;
    var start = end > 1900 ? end - 14 : 0;
    var t0 = null, dur = 1100;
    function step(ts) {
      if (!t0) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(start + (end - start) * eased);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var tl = document.querySelector('[data-timeline]');
  var bar = tl && tl.querySelector('.about-timeline__track span');
  if (tl && bar) {
    var onScroll = function () {
      var r = tl.getBoundingClientRect(), vh = window.innerHeight;
      var k = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      bar.style.transform = 'scaleX(' + k.toFixed(3) + ')';
      bar.parentNode.style.setProperty('--progress', k.toFixed(3));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }
})();

/* Then/now comparison slider (works without motion too) */
(function () {
  document.querySelectorAll('[data-compare]').forEach(function (box) {
    var range = box.querySelector('input[type=range]');
    if (!range) return;
    var set = function () { box.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', set); set();
  });
})();

/* Quotes carousel */
(function () {
  var stage = document.querySelector('[data-carousel]');
  if (!stage) return;
  var slides = stage.querySelectorAll('[data-slide]'), dots = stage.querySelectorAll('[data-dot]'), i = 0, timer = null;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
    dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); d.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
  }
  function start() { if (!reduce) { stop(); timer = setInterval(function () { show(i + 1); }, 6500); } }
  function stop() { if (timer) clearInterval(timer); }
  dots.forEach(function (d) { d.addEventListener('click', function () { show(+d.getAttribute('data-dot')); start(); }); });
  stage.addEventListener('mouseenter', stop); stage.addEventListener('mouseleave', start);
  stage.addEventListener('focusin', stop);
  start();
})();

/* Journey strip: arrows, drag, progress */
(function () {
  var track = document.querySelector('[data-journey]');
  if (!track) return;
  var bar = document.querySelector('[data-journey-bar]');
  var step = function () { var c = track.querySelector('.ab-chapter'); return c ? c.getBoundingClientRect().width + 24 : 360; };
  var prev = document.querySelector('[data-journey-prev]'), next = document.querySelector('[data-journey-next]');
  if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
  if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
  var update = function () {
    var max = track.scrollWidth - track.clientWidth, k = max > 0 ? track.scrollLeft / max : 1;
    if (bar) bar.style.width = (18 + k * 82) + '%';
    if (prev) prev.disabled = track.scrollLeft < 4;
    if (next) next.disabled = track.scrollLeft > max - 4;
  };
  track.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); update();
  var down = false, x0 = 0, s0 = 0, moved = false;
  track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = track.scrollLeft; track.classList.add('is-dragging'); });
  window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - x0; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = s0 - dx; });
  window.addEventListener('pointerup', function () { down = false; track.classList.remove('is-dragging'); });
  track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: step(), behavior: 'smooth' }); } if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -step(), behavior: 'smooth' }); } });
})();

/* Team profiles: open a dialog with the full bio */
(function () {
  var dlg = document.querySelector('.tm-modal');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  var box = dlg.querySelector('.tm-modal__content'), last = null;
  document.querySelectorAll('[data-member]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tpl = document.getElementById('tm-member-' + btn.getAttribute('data-member'));
      if (!tpl) return;
      last = btn;
      box.replaceChildren(tpl.content.cloneNode(true));
      dlg.showModal();
      dlg.scrollTop = 0;
    });
  });
  dlg.querySelector('[data-close]').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (last) last.focus(); });
})();

/* Founder journey arrows */
(function () {
  var list = document.querySelector('[data-tj]'); if (!list) return;
  var step = function () { var li = list.querySelector('li'); return li ? li.getBoundingClientRect().width + 16 : 240; };
  var p = document.querySelector('[data-tj-prev]'), n = document.querySelector('[data-tj-next]');
  var upd = function () { var max = list.scrollWidth - list.clientWidth; if (p) p.disabled = list.scrollLeft < 4; if (n) n.disabled = list.scrollLeft > max - 4; };
  if (p) p.addEventListener('click', function () { list.scrollBy({ left: -step() * 2, behavior: 'smooth' }); });
  if (n) n.addEventListener('click', function () { list.scrollBy({ left: step() * 2, behavior: 'smooth' }); });
  list.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
})();
