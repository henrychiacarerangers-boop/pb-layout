/* Example controllers only. Existing Bootstrap owns dropdown, tabs, accordion and offcanvas. */
(() => {
  document.querySelectorAll('[data-pmb-toast-open]').forEach(button => button.addEventListener('click', () => {
    const toast = document.getElementById(button.dataset.pmbToastOpen);
    if (toast && window.bootstrap) bootstrap.Toast.getOrCreateInstance(toast).show();
  }));
  document.querySelectorAll('.pmb-sidebar-link').forEach(link => link.addEventListener('click', () => {
    const sidebar = link.closest('.offcanvas');
    if (sidebar && window.bootstrap) bootstrap.Offcanvas.getInstance(sidebar)?.hide();
  }));
  const mobile = document.querySelector('.pmb-mobile-menu-toggle');
  mobile?.addEventListener('click', event => {
    event.preventDefault();
    const nav = document.getElementById(mobile.getAttribute('aria-controls'));
    const expanded = mobile.getAttribute('aria-expanded') !== 'true';
    mobile.setAttribute('aria-expanded', String(expanded));
    nav?.classList.toggle('active', expanded);
  });
  const mega = document.getElementById('mega-toggle');
  mega?.addEventListener('click', event => {
    event.preventDefault();
    const expanded = mega.getAttribute('aria-expanded') !== 'true';
    mega.setAttribute('aria-expanded', String(expanded));
    mega.closest('.pmb-nav-item')?.classList.toggle('pmb-mobile-open', expanded);
  });
  const login = document.getElementById('login-toggle');
  login?.addEventListener('click', () => {
    const expanded = login.getAttribute('aria-expanded') !== 'true';
    login.setAttribute('aria-expanded', String(expanded));
    login.parentElement.classList.toggle('pmb-login-open', expanded);
  });
})();
