/** Unit Trust demo: records and receipts are fixed HTML samples. */
document.addEventListener('DOMContentLoaded', () => {
    const el = id => document.getElementById(id);
    const topUp = Boolean(el('topUpStep1'));
    const redemption = Boolean(el('redemptionStep1'));

    function showStep(index) {
        const prefix = topUp ? 'topUp' : 'redemption';
        [el(prefix + 'Step1'), el(prefix + 'Step2'), el('step3Form')].forEach((step, i) => {
            step?.classList.toggle('d-none', i !== index);
        });
        el(prefix + 'HeaderBar')?.classList.toggle('d-none', index === 2);
        for (let i = 1; i <= 3; i++) {
            el('stepIndicator' + i)?.classList.toggle('active', i === index + 1);
            el('stepIndicator' + i)?.classList.toggle('completed', i < index + 1);
            el('stepLine' + i)?.classList.toggle('active', i <= index);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function validateChecks(ids, errorId) {
        let valid = true;
        let first;
        ids.forEach(id => {
            const input = el(id);
            if (!input) return;
            input.classList.toggle('is-invalid', !input.checked);
            if (!input.checked) {
                valid = false;
                first ||= input;
            }
        });
        el(errorId)?.classList.toggle('d-none', valid);
        first?.focus();
        return valid;
    }

    if (topUp || redemption) {
        window.goToStep2 = () => {
            if (!validateChecks(['checkExecutionOnly'], 'executionOnlyError')) return false;
            showStep(1);
            return true;
        };
        window.goToStep1 = () => showStep(0);
        window.requestPac = () => {
            const input = el('pacInput');
            if (input) {
                input.value = '12345678';
                input.classList.remove('is-invalid');
            }
            el('pac-error')?.classList.add('d-none');
        };
        const confirm = () => {
            const validTerms = validateChecks(['checkPHS', 'checkProspectus', 'checkTerms'], topUp ? 'topUpDeclarationError' : 'redemptionDeclarationError');
            const pac = el('pacInput');
            const validPac = !pac || pac.value.trim() === '12345678';
            pac?.classList.toggle('is-invalid', !validPac);
            el('pac-error')?.classList.toggle('d-none', validPac);
            if (!validTerms || !validPac) {
                if (validTerms) pac?.focus();
                return false;
            }
            showStep(2);
            return true;
        };
        window.confirmTopUp = confirm;
        window.confirmRedemption = confirm;
        el('btn-request-pac')?.addEventListener('click', window.requestPac);
    }

    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(target => {
        if (window.bootstrap?.Tooltip) bootstrap.Tooltip.getOrCreateInstance(target);
    });
});
