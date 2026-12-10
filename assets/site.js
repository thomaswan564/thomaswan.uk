/* 全站共用行为：深色模式、进场动画、年份、回到顶端 */
(function () {
  'use strict';

  /* ---- 深色模式（沿用 localStorage.darkMode） ---- */
  var stored = null;
  try { stored = localStorage.getItem('darkMode'); } catch (e) {}
  if (stored === 'true') document.body.classList.add('dark');

  window.toggleDarkMode = function () {
    document.body.classList.toggle('dark');
    try {
      localStorage.setItem('darkMode', document.body.classList.contains('dark') ? 'true' : 'false');
    } catch (e) {}
  };

  /* ---- 年份 ---- */
  function setYear() {
    var el = document.getElementById('currentYear');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---- 进场动画：IntersectionObserver 触发，支援 staggered delay ---- */
  function initReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;

    /* 需要静态画面（截图、列印）时可用 ?noanim=1 直接显示 */
    if (location.search.indexOf('noanim') !== -1) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    items.forEach(function (el, i) {
      if (!el.style.getPropertyValue('--delay')) {
        el.style.setProperty('--delay', Math.min(i % 6, 5) * 60 + 'ms');
      }
      io.observe(el);
    });

    /* 保险：若观察器因任何原因没触发，1.5 秒后直接显示，避免内容一直隐形 */
    setTimeout(function () {
      items.forEach(function (el) {
        if (!el.classList.contains('is-visible')) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 1.2) el.classList.add('is-visible');
        }
      });
    }, 1500);
  }

  /* ---- 进度条：进入视窗后才跑 ---- */
  function initSkillBars() {
    var bars = document.querySelectorAll('.skill-bar-fill[data-percentage]');
    if (!bars.length) return;

    function run(bar) {
      var target = Math.max(0, Math.min(100, Number(bar.getAttribute('data-percentage')) || 0));
      bar.style.width = target + '%';
      var label = bar.closest('.skill') && bar.closest('.skill').querySelector('.pct');
      if (label) label.textContent = target + '%';
    }

    if (!('IntersectionObserver' in window)) {
      bars.forEach(run);
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          run(entry.target);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    bars.forEach(function (bar) {
      bar.style.width = '0%';
      var label = bar.closest('.skill') && bar.closest('.skill').querySelector('.pct');
      if (label) label.textContent = '0%';
      io.observe(bar);
    });
  }

  /* ---- 回到顶端 ---- */
  function initBackToTop() {
    var btn = document.querySelector('.back-to-top');
    if (!btn) return;
    function onScroll() {
      btn.classList.toggle('show', window.scrollY > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setYear();
    initReveal();
    initSkillBars();
    initBackToTop();
  });
})();
