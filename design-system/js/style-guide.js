/* Documentation enhancement only. Preview HTML and code are static in index.html. */
(() => {
  const status = document.getElementById('pmb-copy-status');
  const announce = message => { if (status) status.textContent = message; };
  for (const button of document.querySelectorAll('[data-pmb-copy]')) {
    button.hidden = false;
    let timer;
    const copyLabel = button.textContent;
    button.addEventListener('click', async () => {
      const code = document.getElementById(button.dataset.pmbCopy);
      if (!code) return;
      const text = code.textContent;
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch { /* Local-file or permission-restricted browser: try the copy fallback. */ }
      if (!copied) {
        const field = document.createElement('textarea');
        field.value = text;
        field.setAttribute('aria-label', 'HTML to copy');
        field.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.append(field);
        field.select();
        try { copied = document.execCommand('copy'); } catch { copied = false; }
        field.remove();
        button.focus({ preventScroll: true });
      }
      clearTimeout(timer);
      if (copied) {
        button.textContent = 'Copied';
        announce('HTML copied to clipboard.');
      } else {
        const details = code.closest('details');
        if (details) details.open = true;
        code.closest('pre')?.focus();
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        button.textContent = 'HTML selected';
        announce('Clipboard unavailable. HTML selected; use your browser copy command.');
      }
      timer = setTimeout(() => { button.textContent = copyLabel; }, 2200);
    });
  }
  // Same Master hover treatment, extended to focus/tap without rendering new HTML.
  for (const tooltip of document.querySelectorAll('.pmb-tooltip')) {
    const trigger = tooltip.querySelector('button');
    if (!trigger) continue;
    trigger.addEventListener('click', () => {
      if (tooltip.hasAttribute('data-pmb-open')) {
        tooltip.removeAttribute('data-pmb-open');
        tooltip.setAttribute('data-pmb-dismissed', '');
      } else {
        tooltip.removeAttribute('data-pmb-dismissed');
        tooltip.setAttribute('data-pmb-open', '');
      }
    });
    trigger.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        tooltip.removeAttribute('data-pmb-open');
        tooltip.setAttribute('data-pmb-dismissed', '');
      }
    });
    tooltip.addEventListener('focusout', () => { tooltip.removeAttribute('data-pmb-open'); tooltip.removeAttribute('data-pmb-dismissed'); });
    tooltip.addEventListener('pointerleave', () => { tooltip.removeAttribute('data-pmb-open'); tooltip.removeAttribute('data-pmb-dismissed'); });
  }
})();
