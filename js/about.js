/* =====================================================
   about.js — About page logic
   Handles: skill bar animation on scroll ·
            left/right reveal observers
   ===================================================== */

'use strict';

/* ─────────────────────────────────────────
   SKILL BAR ANIMATION
   Triggered when each .skill-group enters view
───────────────────────────────────────── */
const skillObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    entry.target.querySelectorAll('.sb-fill').forEach(fill => {
      const target = fill.dataset.width + '%';
      /* slight stagger per bar */
      const idx = Array.from(
        fill.closest('.skill-bars').querySelectorAll('.sb-fill')
      ).indexOf(fill);
      setTimeout(() => {
        fill.style.width = target;
      }, idx * 120);
    });

    skillObserver.unobserve(entry.target);
  });
}, { threshold: 0.25 });

document.querySelectorAll('.skill-group').forEach(g => skillObserver.observe(g));

/* ─────────────────────────────────────────
   LEFT / RIGHT REVEAL OBSERVERS
───────────────────────────────────────── */
const sideObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const delay = parseInt(entry.target.dataset.delay || 0);
    setTimeout(() => entry.target.classList.add('visible'), delay);
    sideObserver.unobserve(entry.target);
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal-left, .reveal-right').forEach(el => {
  sideObserver.observe(el);
});

/* ─────────────────────────────────────────
   TIMELINE ITEM — highlight dot on scroll
───────────────────────────────────────── */
const tlObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('tl-item--visible');
    }
  });
}, { threshold: 0.4 });

document.querySelectorAll('.tl-item').forEach(item => tlObserver.observe(item));