/* Example-only controller for the existing Master search overlay. No HTML injection. */
(() => {
  const dialog = document.getElementById('pmb-search-dialog');
  if (!dialog) return;
  const input = dialog.querySelector('input');
  const results = [...dialog.querySelectorAll('[data-pmb-search-result]')];
  const empty = dialog.querySelector('.search-no-results');
  let opener, previousOverflow;
  function close() {
    dialog.classList.remove('active');
    dialog.hidden = true;
    document.body.style.overflow = previousOverflow;
    opener?.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-pmb-search-open]').forEach(button => button.addEventListener('click', event => {
    event.preventDefault();
    opener = button;
    previousOverflow = document.body.style.overflow;
    dialog.hidden = false;
    dialog.classList.add('active');
    document.body.style.overflow = 'hidden';
    input.value = '';
    results.forEach(link => { link.hidden = false; });
    empty.hidden = true;
    input.focus();
  }));
  dialog.querySelector('[data-pmb-search-close]').addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog || event.target.closest('[data-pmb-search-result]')) close(); });
  input.addEventListener('input', () => {
    const term = input.value.trim().toLowerCase();
    results.forEach(link => { link.hidden = !link.textContent.toLowerCase().includes(term); });
    empty.hidden = results.some(link => !link.hidden);
  });
  document.addEventListener('keydown', event => {
    if (dialog.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    if (event.key === 'Tab') {
      const items = [...dialog.querySelectorAll('input,button,a[href]')].filter(el => !el.hidden && el.getClientRects().length);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('focusin', event => { if (!dialog.hidden && !dialog.contains(event.target)) input.focus(); });
})();
