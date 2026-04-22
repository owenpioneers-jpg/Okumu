/* =====================================================
   projects.js — Projects page logic
   Handles: filter tabs · live count · empty state ·
            card reveal on scroll · filter reset
   ===================================================== */

'use strict';

/* ─────────────────────────────────────────
   ELEMENTS
───────────────────────────────────────── */
const filterBtns   = document.querySelectorAll('.filter-btn');
const cards        = document.querySelectorAll('.proj-card');
const filterCount  = document.getElementById('filterCount');
const emptyState   = document.getElementById('projectsEmpty');
const filterReset  = document.getElementById('filterReset');

/* ─────────────────────────────────────────
   FILTER LOGIC
───────────────────────────────────────── */
function applyFilter(filter) {
  let visible = 0;

  cards.forEach(card => {
    const cat   = card.dataset.category;
    const match = filter === 'all' || cat === filter;

    if (match) {
      card.classList.remove('is-hidden');
      card.classList.add('is-filtering');
      // Remove animation class after it runs so it can retrigger
      card.addEventListener('animationend', () => {
        card.classList.remove('is-filtering');
      }, { once: true });
      visible++;
    } else {
      card.classList.add('is-hidden');
      card.classList.remove('is-filtering');
    }
  });

  // Update count label
  if (filterCount) {
    filterCount.textContent = visible === 1
      ? '1 project'
      : `${visible} projects`;
  }

  // Toggle empty state
  if (emptyState) {
    emptyState.classList.toggle('show', visible === 0);
  }
}

/* ─────────────────────────────────────────
   FILTER BUTTON CLICKS
───────────────────────────────────────── */
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    applyFilter(btn.dataset.filter);
  });
});

/* ─────────────────────────────────────────
   RESET BUTTON (inside empty state)
───────────────────────────────────────── */
if (filterReset) {
  filterReset.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    const allBtn = document.querySelector('.filter-btn[data-filter="all"]');
    if (allBtn) allBtn.classList.add('active');
    applyFilter('all');
  });
}

/* ─────────────────────────────────────────
   SCROLL REVEAL — stagger per card
───────────────────────────────────────── */
const cardRevealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const delay = parseInt(entry.target.dataset.delay || 0);
    setTimeout(() => entry.target.classList.add('visible'), delay);
    cardRevealObserver.unobserve(entry.target);
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

cards.forEach(card => cardRevealObserver.observe(card));

/* ─────────────────────────────────────────
   URL HASH — jump to project on load
   e.g. projects.html#rabweb scrolls to that card
───────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  const hash = window.location.hash;
  if (hash) {
    const target = document.querySelector(hash);
    if (target) {
      setTimeout(() => {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 600);
    }
  }
});