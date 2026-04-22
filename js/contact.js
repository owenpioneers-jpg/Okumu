/* =====================================================
   contact.js — Contact page logic
   Handles: service chip selection · form validation ·
            character counter · submit animation ·
            success / reset state · reveal observers
   ===================================================== */

'use strict';

/* ─────────────────────────────────────────
   SERVICE CHIP SELECTION
───────────────────────────────────────── */
const chips           = document.querySelectorAll('.chip');
const selectedService = document.getElementById('selectedService');

chips.forEach(chip => {
  chip.addEventListener('click', () => {
    // deselect all, select clicked
    chips.forEach(c => c.classList.remove('selected'));
    chip.classList.add('selected');
    selectedService.value = chip.dataset.value;

    // clear error if shown
    hideError('serviceError');
  });
});

/* ─────────────────────────────────────────
   CHARACTER COUNTER
───────────────────────────────────────── */
const messageField = document.getElementById('message');
const charCount    = document.getElementById('charCount');
const MAX_CHARS    = 1000;

if (messageField && charCount) {
  messageField.setAttribute('maxlength', MAX_CHARS);

  messageField.addEventListener('input', () => {
    const len = messageField.value.length;
    charCount.textContent = `${len} / ${MAX_CHARS}`;
    charCount.style.color = len > MAX_CHARS * 0.9
      ? 'var(--accent)'
      : 'var(--gray-2)';
  });
}

/* ─────────────────────────────────────────
   REVEAL OBSERVERS (left + right variants)
───────────────────────────────────────── */
const sideRevealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      sideRevealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll('.reveal-left, .reveal-right').forEach(el => {
  sideRevealObserver.observe(el);
});

/* ─────────────────────────────────────────
   HELPERS
───────────────────────────────────────── */
function showError(id, inputEl) {
  const err = document.getElementById(id);
  if (err) err.classList.add('show');
  if (inputEl) inputEl.classList.add('is-error');
}

function hideError(id, inputEl) {
  const err = document.getElementById(id);
  if (err) err.classList.remove('show');
  if (inputEl) inputEl && inputEl.classList.remove('is-error');
}

/* Clear error on input/change */
['name', 'email', 'message'].forEach(fieldId => {
  const el  = document.getElementById(fieldId);
  const errId = fieldId + 'Error';
  if (el) {
    el.addEventListener('input', () => hideError(errId, el));
  }
});

const budgetEl = document.getElementById('budget');
const budgetWrap = budgetEl ? budgetEl.closest('.select-wrap') : null;
if (budgetEl) {
  budgetEl.addEventListener('change', () => hideError('budgetError', budgetWrap));
}

/* ─────────────────────────────────────────
   FORM VALIDATION
───────────────────────────────────────── */
function validateForm() {
  let valid = true;

  const name    = document.getElementById('name');
  const email   = document.getElementById('email');
  const budget  = document.getElementById('budget');
  const message = document.getElementById('message');
  const service = document.getElementById('selectedService');

  // Name
  if (!name.value.trim()) {
    showError('nameError', name); valid = false;
  } else {
    hideError('nameError', name);
  }

  // Email
  const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRx.test(email.value.trim())) {
    showError('emailError', email); valid = false;
  } else {
    hideError('emailError', email);
  }

  // Budget
  if (!budget.value) {
    showError('budgetError', budgetWrap); valid = false;
  } else {
    hideError('budgetError', budgetWrap);
  }

  // Service chip
  if (!service.value) {
    showError('serviceError'); valid = false;
  } else {
    hideError('serviceError');
  }

  // Message
  if (message.value.trim().length < 10) {
    showError('messageError', message); valid = false;
  } else {
    hideError('messageError', message);
  }

  return valid;
}

/* ─────────────────────────────────────────
   FORM SUBMIT
───────────────────────────────────────── */
const form       = document.getElementById('contactForm');
const submitBtn  = document.getElementById('submitBtn');
const formSuccess = document.getElementById('formSuccess');

if (form) {
  form.addEventListener('submit', async e => {
    e.preventDefault();

    if (!validateForm()) return;

    // loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
      const response = await fetch('https://formspree.io/f/mvzdwkob', {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        form.style.display = 'none';
        formSuccess.classList.add('show');
      } else {
        const data = await response.json();
        const msg = data?.errors?.map(e => e.message).join(', ') || 'Something went wrong. Please try again.';
        alert(msg);
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
      }
    } catch (err) {
      alert('Network error — please check your connection and try again.');
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    }
  });
}

/* ─────────────────────────────────────────
   RESET — "Send another message" button
───────────────────────────────────────── */
const resetBtn = document.getElementById('resetBtn');

if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    // reset form fields
    form.reset();
    chips.forEach(c => c.classList.remove('selected'));
    if (selectedService) selectedService.value = '';
    if (charCount) charCount.textContent = '0 / 1000';

    // reset submit button
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;

    // swap views
    formSuccess.classList.remove('show');
    form.style.display = '';

    // scroll to form top
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}