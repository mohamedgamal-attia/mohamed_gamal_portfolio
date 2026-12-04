/* redesign.js — layout classes + purposeful motion for the Paper & Ink redesign.
   Progressive: the page reads correctly without it. */
(function () {
  'use strict';
  var P = window.Portfolio || (window.Portfolio = {});

  /* Scroll-entrance for headings and blocks: reuse the existing IntersectionObserver
     by tagging them with .reveal, then ask it to pick them up. */
  var more = document.getElementById('rd-more');
  if (more) more.addEventListener('click', function () {
    var l = document.querySelector('.rd-ledger'); l.classList.add('is-open');
    more.hidden = true; more.setAttribute('aria-expanded', 'true');
    l.querySelectorAll('.xdt-item').forEach(function (e) { e.classList.add('visible'); });
  });
  function tagReveals() {
    document.querySelectorAll('.rd-rise').forEach(function (el) { el.classList.add('reveal'); });
    document.querySelectorAll('.rd-ledger .xdt-item').forEach(function (el, i) {
      el.classList.add('reveal'); el.style.setProperty('--rd-i', String(i % 8));
    });
    document.querySelectorAll('.rd-build .rd-svc').forEach(function (el, i) {
      el.style.setProperty('--rd-i', String(i % 3));
    });
    if (P.observeFadeUps) P.observeFadeUps();
  }

  /* Visible project cards: first three become big editorial features (alternating),
     the rest become an index of rows. Re-runs on filter change. */
  var grid = document.getElementById('projects-grid');
  var mq = window.matchMedia('(max-width: 899px)');
  function FEATS() { return 2; }
  if (mq.addEventListener) mq.addEventListener('change', function () { layoutProjects(); });
  var busy = false;
  function layoutProjects() {
    if (!grid || busy) return;
    busy = true;
    var vis = Array.prototype.filter.call(grid.querySelectorAll('.project-card'), function (c) {
      return !c.classList.contains('hidden');
    });
    vis.forEach(function (c, i) {
      var feat = i < FEATS();
      c.classList.toggle('is-feature', feat);
      c.classList.toggle('is-row', !feat);
      c.classList.toggle('flip', feat && i % 2 === 1);
      c.style.setProperty('--rd-i', feat ? '0' : String(Math.min(i - FEATS(), 4)));
    });
    busy = false;
  }
  if (grid && window.MutationObserver) {
    new MutationObserver(function (muts) {
      if (busy) return;
      layoutProjects();
    }).observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  layoutProjects();

  /* Stagger the company chips */
  var co = document.getElementById('companies-grid');
  if (co && window.MutationObserver) {
    new MutationObserver(function () {
      Array.prototype.forEach.call(co.children, function (c, i) { c.style.setProperty('--rd-i', String(i)); });
    }).observe(co, { childList: true });
  }

  /* Header tucks away when reading down, returns on the way up. One rAF-throttled
     class toggle: no layout reads beyond scrollY. */
  var nav = document.getElementById('navbar');
  var menu = document.getElementById('mobile-menu');
  var last = window.scrollY, ticking = false;
  if (nav) {
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        var open = menu && menu.classList.contains('open');
        if (!open) {
          if (y > last + 6 && y > 320) nav.classList.add('nav-hide');
          else if (y < last - 6 || y < 120) nav.classList.remove('nav-hide');
        }
        last = y; ticking = false;
      });
    }, { passive: true });
  }

  /* Lock page scroll while the full-screen menu is open */
  var burger = document.getElementById('hamburger');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      requestAnimationFrame(function () {
        document.documentElement.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
      });
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) document.documentElement.style.overflow = '';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tagReveals);
  else tagReveals();
})();
