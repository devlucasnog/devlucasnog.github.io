/* Portfolio interactions and animations (GSAP + ScrollTrigger).
   Content is visible by default: if GSAP fails to load, nothing stays hidden. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var motion = !!(window.gsap && window.ScrollTrigger) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motion) { gsap.registerPlugin(ScrollTrigger); gsap.config({ nullTargetWarn: false }); }

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.menu-btn'), menu = $('#mobile-menu');
  function setMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------- Roblox numbers (data/stats.json, refreshed daily by GitHub Actions) ---------- */
  function short(n) {
    if (n >= 1e9) return (Math.floor(n / 1e8) / 10) + 'B+';
    if (n >= 1e6) return (Math.floor(n / 1e5) / 10) + 'M+';
    if (n >= 1e3) return Math.floor(n / 1e3) + 'K+';
    return String(n);
  }
  /* games where the work was a single event: shown on their own, left out of the hero total */
  var EVENT_GAMES = ['erlc', 'catalog'];
  fetch('./data/stats.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (data) {
    if (!data || !data.games) return;
    var total = 0;
    Object.keys(data.games).forEach(function (id) {
      var g = data.games[id];
      if (EVENT_GAMES.indexOf(id) < 0) total += g.visits;
      $$('[data-stat="' + id + '.visits"]').forEach(function (el) { el.textContent = short(g.visits); });
      $$('[data-stat="' + id + '.rating"]').forEach(function (el) { el.textContent = g.rating + '%'; });
    });
    var t = $('[data-stat="total"]');
    t.dataset.final = Math.floor(total / 1e6) + 'M+';
    if (!t.dataset.counting) t.textContent = t.dataset.final;
  }).catch(function () { /* keep the numbers written in the HTML */ });

  /* ---------- featured windows: image or clip per tab ---------- */
  var onScreen = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); } else e.target.pause();
    });
  }, { threshold: .35 }) : null;
  function showMedia(gallery, btn) {
    var box = $('.window__media', gallery), old = box.firstElementChild, el;
    if (old && old.tagName === 'VIDEO' && onScreen) onScreen.unobserve(old);
    if (btn.dataset.video) {
      el = document.createElement('video');
      el.muted = el.loop = el.playsInline = true;
      el.preload = 'metadata';
      el.poster = btn.dataset.img;
      el.src = btn.dataset.video;
      el.setAttribute('aria-label', btn.dataset.alt);
      if (motion && onScreen) onScreen.observe(el); else el.controls = true;
    } else {
      el = new Image();
      el.src = btn.dataset.img;
      el.alt = btn.dataset.alt;
    }
    box.replaceChildren(el);
    $$('button', gallery).forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
    return el;
  }
  $$('[data-gallery]').forEach(function (gallery) {
    var buttons = $$('.window__tabs button', gallery);
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var el = showMedia(gallery, b);
        if (motion) gsap.from(el, { opacity: 0, scale: 1.05, duration: .4, ease: 'power2.out' });
      });
    });
    if (buttons[0].dataset.video) showMedia(gallery, buttons[0]);
  });

  /* ---------- more projects tabs ---------- */
  var tabs = $$('.lv');
  function selectTab(btn, focus) {
    tabs.forEach(function (t) {
      var on = t === btn;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) btn.focus({ preventScroll: true });
    var strip = btn.parentElement;
    strip.scrollTo({ left: btn.offsetLeft - strip.offsetLeft - 20, behavior: motion ? 'smooth' : 'auto' });
    if (motion) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      gsap.fromTo($$('.lvp__img, .lvp__body > *', panel), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .35, stagger: .04, ease: 'power2.out', overwrite: true });
      ScrollTrigger.refresh();
    }
  }
  tabs.forEach(function (t, i) {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      selectTab(tabs[(n + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- copy Discord ---------- */
  var copyBtn = $('#copy-discord'), copyLabel = copyBtn.textContent, copyTimer;
  copyBtn.addEventListener('click', function () {
    var done = function (msg) {
      copyBtn.textContent = msg;
      $('#copy-status').textContent = msg;
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { copyBtn.textContent = copyLabel; }, 2200);
    };
    var fail = function () { done('Discord: ' + copyBtn.dataset.copy); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(copyBtn.dataset.copy).then(function () { done('Copied to clipboard'); }, fail);
  });

  if (!motion) return;

  /* ---------- hero intro ---------- */
  $$('.hero__title .line').forEach(function (l) { l.innerHTML = '<span>' + l.innerHTML + '</span>'; });

  gsap.timeline({ defaults: { ease: 'power3.out' } })
    .from('.tag', { y: 16, opacity: 0, duration: .5 })
    .from('.hero__title .line > span', { yPercent: 115, duration: .8, stagger: .1 }, '-=.3')
    .from('.hero__title mark', { scale: .6, rotate: -8, duration: .6, ease: 'back.out(3)' }, '-=.4')
    .from('.hero__lead, .hero__ctas', { y: 20, opacity: 0, duration: .6, stagger: .08 }, '-=.5')
    .from('.hero-noob', { y: -520, opacity: 0, duration: 1, ease: 'bounce.out' }, '-=.9')
    .from('.stats li', { y: 24, opacity: 0, duration: .5, stagger: .07 }, '-=.6')
    .to('.hero-noob', { y: -10, rotate: 1.5, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  $$('.brick').forEach(function (b, i) {
    gsap.from(b, { scale: 0, duration: .8, ease: 'back.out(2)', delay: .6 + i * .15 });
    gsap.to(b, { y: -14 - i * 4, duration: 2.2 + i * .4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to(b, { yPercent: -120 * (i + 1), ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  /* ---------- counters ---------- */
  $$('[data-count]').forEach(function (el) {
    el.dataset.final = el.dataset.final || el.textContent;
    var obj = { p: 0 };
    el.dataset.counting = '1';
    gsap.to(obj, {
      p: 1, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 95%', once: true },
      onUpdate: function () {
        var m = el.dataset.final.match(/^([\d.]+)(.*)$/), dec = (m[1].split('.')[1] || '').length;
        el.textContent = (m[1] * obj.p).toFixed(dec) + m[2];
      },
      onComplete: function () { el.textContent = el.dataset.final; delete el.dataset.counting; }
    });
  });

  /* ---------- scroll reveals ---------- */
  $$('.reveal-words').forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', words.join(' '));
    h.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true"><span>' + w + '</span></span>'; }).join(' ');
    gsap.from($$('.w > span', h), { yPercent: 115, duration: .7, ease: 'power3.out', stagger: .05, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });

  var reveal = '.section .lead, .facts, .feature__role, .feature__title, .feature__body .btn, .systems li, .lv, .levels__stage, .event, .ex-row, .studios li, .card';
  gsap.set(reveal, { y: 28, opacity: 0 });
  ScrollTrigger.batch(reveal, {
    start: 'top 92%', once: true,
    /* clearProps gives hover transforms back to the CSS */
    onEnter: function (els) { gsap.to(els, { y: 0, opacity: 1, duration: .6, ease: 'power2.out', stagger: .06, overwrite: true, clearProps: 'transform,opacity' }); }
  });

  $$('.feature .window').forEach(function (w) {
    gsap.from(w, { y: 60, scale: .94, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: w, start: 'top 88%', once: true } });
  });

  gsap.timeline({ scrollTrigger: { trigger: '.viewport', start: 'top 78%', once: true } })
    .from('.select-box img', { y: -320, duration: .8, ease: 'bounce.out' })
    .from('.select-box', { outlineColor: 'rgba(0,162,255,0)', duration: .2 }, '-=.1')
    .from('.select-box .h, .select-box__label', { scale: 0, duration: .3, stagger: .05, ease: 'back.out(3)' }, '<');

  gsap.from('.final__in', { y: 60, opacity: 0, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.final', start: 'top 85%', once: true } });
  gsap.to('.final__noob', { rotate: -5, duration: .7, ease: 'sine.inOut', yoyo: true, repeat: -1, scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' } });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
