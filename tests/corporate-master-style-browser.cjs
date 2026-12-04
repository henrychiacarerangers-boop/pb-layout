// PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-master-style-browser.cjs [output-directory]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const portal = path.join(root, 'PMO corporate');
const output = path.resolve(process.argv[2] || '/tmp/corporate-master-style/final');
const walk = folder => fs.readdirSync(folder, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(folder, e.name)) : e.name.endsWith('.html') ? [path.join(folder, e.name)] : []);
const cases = {
    'text-brand-primary': 'color', 'text-brand-navy': 'color', 'text-primary': 'color',
    'text-secondary': 'color', 'text-muted': 'color', 'text-danger': 'color', 'text-success': 'color',
    'bg-surface': 'background-color', 'bg-surface-subtle': 'background-color',
    'bg-success': 'background-color', 'bg-danger': 'background-color',
    'font-semibold': 'font-weight', 'fs-xs': 'font-size', 'fs-sm': 'font-size', 'fs-base': 'font-size',
    'radius-md': 'border-top-left-radius', 'radius-lg': 'border-top-left-radius',
    'p-4': 'padding-top', 'p-5': 'padding-top', 'gap-4': 'gap', 'gap-5': 'gap'
};
async function probe(page) {
    return page.evaluate(cases => {
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;visibility:hidden;left:0;bottom:0';
        document.body.append(host);
        const result = {};
        for (const [name, property] of Object.entries(cases)) {
            const element = document.createElement('div');
            element.className = name;
            host.append(element);
            result[name] = getComputedStyle(element).getPropertyValue(property);
            element.remove();
        }
        host.remove();
        return result;
    }, cases);
}
async function noOverflow(page, label) {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, label);
}
async function auditTables(page) {
    return page.evaluate(() => [...document.querySelectorAll('table')].map((table, index) => {
        const issues = [];
        if (!table.classList.contains('pmo-data-table')) issues.push('missing table contract');
        if (!table.parentElement.classList.contains('pmo-table-frame')) issues.push('missing frame contract');
        const details = table.classList.contains('pmo-data-table--details');
        for (const cell of table.querySelectorAll('th,td')) {
            const style = getComputedStyle(cell);
            const header = !!cell.closest('thead');
            const empty = cell.classList.contains('pmo-table-empty');
            const rowHeader = details && cell.matches('th[scope="row"]');
            if (header && !cell.hasAttribute('scope')) issues.push('missing column scope');
            const expectedSize = header || rowHeader ? '12px' : '14px';
            if (style.fontSize !== expectedSize) issues.push('font ' + style.fontSize + ' expected ' + expectedSize);
            if (!empty && (style.paddingLeft !== '16px' || style.paddingRight !== '16px' || style.paddingTop !== '12px' || style.paddingBottom !== '12px')) issues.push('inconsistent cell padding: ' + style.padding);
            const role = [...cell.classList].find(c => /^pmo-table-(text|number|date|center|status|actions|value|empty)$/.test(c));
            if (!role) issues.push('missing semantic column role');
            const alignment = /(?:number|value)$/.test(role) ? 'right' : /(?:center|status|actions|empty)$/.test(role) ? 'center' : 'left';
            if (style.textAlign !== alignment) issues.push(role + ': ' + style.textAlign + ' expected ' + alignment);
            if (header && style.backgroundColor !== 'rgb(41, 60, 79)') issues.push('non-Master table header');
        }
        return { index, details, cells: table.querySelectorAll('th,td').length, issues: [...new Set(issues)] };
    }));
}
(async () => {
    fs.mkdirSync(output, { recursive: true });
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    const pages = [], workflows = [], errors = [];
    try {
        for (const width of [1440, 390]) {
            const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 1000 }, reducedMotion: 'reduce' });
            page.on('pageerror', error => errors.push(error.message));
            await page.goto(pathToFileURL(path.join(root, 'Master style/master-style-guide.html')).href);
            const expected = await probe(page);
            for (const file of walk(portal)) {
                const name = path.relative(portal, file);
                await page.goto(pathToFileURL(file).href);
                await page.evaluate(() => document.fonts.ready);
                assert.deepEqual(await probe(page), expected, name + ' Master utilities at ' + width);
                await noOverflow(page, name + ' at ' + width);
                await page.screenshot({ path: path.join(output, width + '--' + name.replaceAll('/', '_') + '.png'), fullPage: true, animations: 'disabled' });
                const tables = await auditTables(page);
                assert.deepEqual(tables.filter(table => table.issues.length), [], name + ' table contract at ' + width);
                pages.push({ width, page: name, masterUtilities: Object.keys(cases).length, overflow: false, tables });
            }
            const visit = name => page.goto(pathToFileURL(path.join(portal, name)).href);
            const capture = async name => {
                await noOverflow(page, name + ' at ' + width);
                await page.screenshot({ path: path.join(output, width + '--' + name + '.png'), fullPage: true, animations: 'disabled' });
                workflows.push({ width, state: name });
            };
            for (const action of ['approve', 'reject']) {
                await page.goto(pathToFileURL(path.join(portal, 'eop/authorise_detail.html')).href + '?focus=' + action);
                await page.locator('#eopAuthDetailBtnConfirm').click();
                await page.locator('#eopAuthDoneSection').waitFor({ state: 'visible' });
                assert.match(await page.locator('#eopAuthDoneTitle').textContent(), action === 'approve' ? /Approved/ : /Rejected/);
                await capture('eop-authorise-' + action);
            }
            await visit('eop/payment_detail.html');
            await page.locator('#eopPayTermsCheck').check();
            await page.locator('#eopPayBtnToPayment').click();
            await capture('eop-payment-method');
            await page.locator('#eopPayBankSelect').selectOption('Ambank');
            await page.locator('#eopPayBtnConfirmPay').click();
            await page.locator('#eopPayStep3').waitFor({ state: 'visible' });
            assert.equal(await page.locator('#eopPayOkBank').textContent(), 'Ambank');
            await capture('eop-payment-complete');
            await visit('eop/abort_payment.html');
            await page.locator('#eopCancelBtnSubmit').click();
            await page.locator('#eopCancelStep2').waitFor({ state: 'visible' });
            await capture('eop-cancel-complete');
            await visit('eop/transaction_detail.html');
            await page.locator('#eopTxnViewReceipt').click();
            await page.locator('#eopTxnComplete').waitFor({ state: 'visible' });
            await capture('eop-transaction-receipt');
            await visit('eop/upload.html');
            await page.locator('#eopUploadSubmitBtn').click();
            await page.locator('#eopUploadReviewCard').waitFor({ state: 'visible' });
            await capture('eop-upload-review');
            await page.locator('#eopUploadProceedBtn').click();
            await page.locator('#eopUploadResultCard').waitFor({ state: 'visible' });
            await capture('eop-upload-complete');
            await visit('eop/contribution.html');
            await page.locator('#eopMakeTabEmployer').click();
            await page.locator('#eopMakePanelEmployer').waitFor({ state: 'visible' });
            await capture('eop-employer-contribution');
            for (const flow of ['top_up', 'redemption']) {
                await visit('unit-trust/' + flow + '.html');
                await page.locator('button[onclick="goToStep2()"]').click();
                await capture('unit-trust-' + flow + '-review');
                await page.locator('#btn-request-pac').click();
                await page.locator(flow === 'top_up' ? '#btn-confirm-topup' : '#btn-confirm-redemption').click();
                await page.locator('#step3Form').waitFor({ state: 'visible' });
                await capture('unit-trust-' + flow + '-complete');
            }
            for (const action of ['approve', 'reject']) {
                await page.goto(pathToFileURL(path.join(portal, 'unit-trust/authorise_redemption.html')).href + '?action=' + action);
                await page.locator('#btn-confirm-action').click();
                await page.locator('#authoriseDoneSection').waitFor({ state: 'visible' });
                assert.match(await page.locator('#statusMainTitle').textContent(), action === 'approve' ? /Approved/ : /Rejected/);
                await capture('unit-trust-authorise-' + action);
            }
            await page.close();
        }
        assert.deepEqual(errors, []);
        const report = { pages, workflows, runtimeErrors: errors };
        fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
        console.log(JSON.stringify({ pages: pages.length, widths: [1440, 390], masterUtilityComparisons: pages.length * Object.keys(cases).length, tables: pages.reduce((n, page) => n + page.tables.length, 0), workflowStates: workflows.length, runtimeErrors: errors.length, output }, null, 2));
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
