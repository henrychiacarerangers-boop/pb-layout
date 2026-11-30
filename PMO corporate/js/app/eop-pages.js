/** EOP demo interactions. All sample records and receipts live in the HTML. */
document.addEventListener('DOMContentLoaded', () => {
    const el = id => document.getElementById(id);

    function wireTabs(ids) {
        ids.forEach(([tabId, paneId]) => {
            el(tabId)?.addEventListener('click', event => {
                event.preventDefault();
                ids.forEach(([otherTab, otherPane]) => {
                    const active = tabId === otherTab;
                    el(otherTab)?.classList.toggle('active', active);
                    el(otherTab)?.setAttribute('aria-selected', String(active));
                    el(otherPane)?.classList.toggle('show', active);
                    el(otherPane)?.classList.toggle('active', active);
                });
            });
        });
    }
    wireTabs([['eopMakeTabSalary', 'eopMakePanelSalary'], ['eopMakeTabEmployer', 'eopMakePanelEmployer']]);
    wireTabs([['eopPayTabSalary', 'eopPayPaneSalary'], ['eopPayTabEmployer', 'eopPayPaneEmployer']]);
    wireTabs([['eopAuthTabSalary', 'eopAuthPaneSalary'], ['eopAuthTabEmployer', 'eopAuthPaneEmployer']]);

    // Sort existing HTML rows without rebuilding the sample data.
    document.querySelectorAll('#eopMakeTableSalary, #eopMakeTableEmployer').forEach(table => {
        table.querySelectorAll('.sortable-header').forEach(header => {
            header.addEventListener('click', () => {
                const ascending = header.getAttribute('aria-sort') !== 'ascending';
                const column = header.cellIndex;
                const rows = [...table.tBodies[0].rows];
                rows.sort((a, b) => {
                    const left = a.cells[column].textContent.trim();
                    const right = b.cells[column].textContent.trim();
                    const result = header.dataset.column === 'amount'
                        ? Number(left.replace(/[^\d.]/g, '')) - Number(right.replace(/[^\d.]/g, ''))
                        : left.localeCompare(right);
                    return ascending ? result : -result;
                });
                table.tBodies[0].append(...rows);
                table.querySelectorAll('.sortable-header').forEach(item => {
                    item.removeAttribute('aria-sort');
                    item.querySelector('.sort-icon')?.classList.add('d-none');
                });
                header.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
                const icon = header.querySelector('.sort-icon');
                icon?.classList.remove('d-none');
                icon?.classList.toggle('iconoir-nav-arrow-up', ascending);
                icon?.classList.toggle('iconoir-nav-arrow-down', !ascending);
            });
        });
    });

    (function initEopPaymentDetailWizard() {
        const steps = ['eopPayStep1', 'eopPayStep2', 'eopPayStep3'].map(el);
        if (!steps[0]) return;
        function showStep(index) {
            steps.forEach((step, i) => step?.classList.toggle('d-none', i !== index));
            el('eopPayDetailHeader')?.classList.toggle('d-none', index !== 0);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        function syncSelection() {
            const method = el('eopPayMethodSelect');
            const bank = el('eopPayBankSelect');
            if (el('eopPaySideMethod') && method) el('eopPaySideMethod').textContent = method.options[method.selectedIndex].textContent;
            if (el('eopPaySideBank') && bank) el('eopPaySideBank').textContent = bank.value;
            if (el('eopPayOkBank') && bank) el('eopPayOkBank').textContent = bank.value;
        }
        el('eopPayBtnToPayment')?.addEventListener('click', () => {
            const terms = el('eopPayTermsCheck') || el('eopPayDeclareRead');
            if (terms && !terms.checked) {
                window.alert('Please confirm the declaration to continue.');
                terms.focus();
                return;
            }
            showStep(1);
        });
        el('eopPayBtnBackToStep1')?.addEventListener('click', () => showStep(0));
        el('eopPayBtnBackStep2')?.addEventListener('click', () => showStep(0));
        el('eopPayBankSelect')?.addEventListener('change', syncSelection);
        el('eopPayMethodSelect')?.addEventListener('change', syncSelection);
        el('eopPayBtnConfirmPay')?.addEventListener('click', () => showStep(2));
    })();

    el('eopPayPendingBannerAction')?.addEventListener('click', event => {
        event.preventDefault();
        el('eopPayTabCard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(target => {
        if (window.bootstrap?.Tooltip) bootstrap.Tooltip.getOrCreateInstance(target);
    });
});
