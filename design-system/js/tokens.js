/* Filter existing static token rows; never render the inventory at runtime. */
(() => {
  const search = document.getElementById('pmb-token-search');
  const category = document.getElementById('pmb-token-category');
  if (!search || !category) return;
  const rows = [...document.querySelectorAll('[data-pmb-token-row]')];
  const groups = [...document.querySelectorAll('[data-pmb-token-group]')];
  function filter() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const row of rows) {
      row.hidden = !(row.dataset.pmbTokenSearch.toLowerCase().includes(query) && (!category.value || row.dataset.pmbTokenCategory === category.value));
      if (!row.hidden) visible++;
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-pmb-token-row]:not([hidden])');
    document.getElementById('pmb-token-count').textContent = `Showing ${visible} of ${rows.length} declarations.`;
    document.getElementById('pmb-token-empty').hidden = visible !== 0;
  }
  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  document.getElementById('pmb-token-reset').addEventListener('click', () => {
    search.value = '';
    category.value = '';
    filter();
    search.focus();
  });
})();
