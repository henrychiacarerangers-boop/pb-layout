/* Example-only state controller. Does not render HTML or fetch data. */
(() => {
  const list = document.getElementById('example-pagination');
  const summary = document.getElementById('page-summary');
  if (!list || !summary) return;
  let page = 1;
  list.addEventListener('click', event => {
    const target = event.target.closest('button[data-page]');
    if (!target || !list.contains(target) || target.disabled) return;
    const value = target.dataset.page;
    page = Math.max(1, Math.min(3, value === 'next' ? page + 1 : value === 'previous' ? page - 1 : Number(value)));
    for (const button of list.querySelectorAll('button[data-page]')) {
      const current = button.dataset.page === String(page);
      button.parentElement.classList.toggle('active', current);
      if (current) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
      button.disabled = button.dataset.page === 'previous' ? page === 1 : button.dataset.page === 'next' ? page === 3 : false;
      button.parentElement.classList.toggle('disabled', button.disabled);
    }
    summary.textContent = `Page ${page} of 3 · Showing items ${(page - 1) * 10 + 1}–${page * 10} of 30 (example)`;
    // A boundary navigation button may become disabled; keep keyboard focus on the current page.
    if (target.disabled) list.querySelector('[aria-current="page"]').focus();
  });
})();
