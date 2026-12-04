/* restyle.js — motion polish only. Progressive: the page is complete without it. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Stagger siblings inside grids so they cascade instead of landing together */
  function stagger() {
    ['#projects-grid', '.build-grid', '.flow', '.xd-timeline', '.companies-row'].forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (g) {
        Array.prototype.forEach.call(g.children, function (c, i) {
          if (c.classList.contains('rs-stagger')) return;
          c.classList.add('rs-stagger');
          c.style.setProperty('--rs-i', String(i % 6));
        });
      });
    });
  }
  stagger();
  /* Project cards are injected by data-loader after load */
  var grid = document.getElementById('projects-grid');
  if (grid && window.MutationObserver) {
    var mo = new MutationObserver(function () { stagger(); });
    mo.observe(grid, { childList: true });
  }

  if (reduce) return;

  /* Cursor spotlight on cards (desktop pointers only) */
  if (fine) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.project-card, .build-item');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* Gentle hero parallax: one rAF-throttled transform write, desktop width only */
  var vis = document.querySelector('.hero-visual');
  if (vis && window.matchMedia('(min-width: 1081px)').matches) {
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 900);
        vis.style.transform = 'translate3d(0,' + (y * 0.08).toFixed(1) + 'px,0)';
        tick = false;
      });
    }, { passive: true });
  }
})();
