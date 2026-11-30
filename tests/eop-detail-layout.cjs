// PLAYWRIGHT_MODULE=/path/to/playwright node tests/eop-detail-layout.cjs
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const url = name => pathToFileURL(path.resolve(__dirname, '../PMO corporate/eop', name + '.html')).href;
const properties = ['display', 'padding', 'margin', 'gap', 'border', 'borderRadius', 'backgroundColor', 'color', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'textAlign', 'boxShadow'];
async function styles(page, selector) {
    return page.locator(selector).evaluateAll((elements, properties) => elements.map(element => {
        const style = getComputedStyle(element);
        return Object.fromEntries(properties.map(key => [key, style[key]]));
    }), properties);
}
async function receiptShape(page, selector) {
    return page.locator(selector).evaluate(element => {
        function walk(node) {
            return [node.tagName, node.className, ...(node.tagName === 'TBODY' ? [] : [...node.children].map(walk))];
        }
        return walk(element);
    });
}
(async () => {
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    try {
        const reference = await browser.newPage();
        const page = await browser.newPage();
        const errors = [];
        for (const tab of [reference, page]) {
            tab.setDefaultTimeout(5000);
            tab.on('pageerror', error => errors.push(error.message));
        }
        for (const width of [1440, 390]) {
            for (const tab of [reference, page]) await tab.setViewportSize({ width, height: 1000 });
            for (const [file, prefix, outcome] of [
                ['payment_detail', 'eopPay', 'eopPayStep3'],
                ['transaction_detail', 'eopTxn', 'eopTxnComplete'],
                ['abort_payment', 'eopCancel', 'eopCancelStep2'],
            ]) {
                await reference.goto(url('authorise_detail'));
                await page.goto(url(file));
                const ids = await page.locator('[id]').evaluateAll(elements => elements.map(e => e.id));
                assert.equal(new Set(ids).size, ids.length, file + ' unique IDs');
                assert.equal(await page.locator('aside').count(), 0, file + ' no summary sidebar');
                assert.equal(await page.locator('main').count(), 1);
                assert.equal(await page.locator('#eopMainTabs .nav-link.active').count(), 1);
                assert.equal(await page.locator('#eopMainTabs .nav-link.active').getAttribute('href'), prefix === 'eopTxn' ? 'transactions.html' : 'payment.html');
                for (const [ref, actual] of [
                    ['main', 'main'], ['main > .container', 'main > .container'],
                    ['#eopAuthDetailHeader', '#' + prefix + 'DetailHeader'],
                    ['#eopAuthDetailBackList', '#' + prefix + 'DetailBackList'],
                    ['#eopAuthDetailSection > .col-lg-12 > .card', '#' + prefix + 'Step1 > .col-lg-12 > .card'],
                    ['#eopAuthDetailSection .card-body', '#' + prefix + 'Step1 .card-body'],
                    ['#eopAuthDetailSection .pmo-action-bar button', '#' + prefix + 'Step1 .pmo-action-bar button'],
                    ['.print-header', '.print-header'], ['footer', 'footer'],
                ]) assert.deepEqual(await styles(page, actual), await styles(reference, ref), file + ' ' + width + ' ' + actual);
                assert.equal(await page.locator('#' + prefix + 'Step1 table').count(), prefix === 'eopTxn' ? 4 : 2);
                if (prefix !== 'eopTxn') {
                    assert.equal(await page.locator('#' + prefix + 'DetailTbody, #' + prefix + 'DetailEmpBadge').count(), 0);
                    assert.doesNotMatch(await page.content(), /Employee Contributions List|Ahmad bin Ridzuan|860512-14-5531/);
                } else assert.equal(await page.locator('#' + prefix + 'DetailTbody tr').count(), await reference.locator('#eopAuthDetailTbody tr').count());
                await page.screenshot({ path: '/tmp/' + file + '-detail-' + width + '.png', fullPage: true });
                await page.locator('#' + prefix + 'DetailBackList').click();
                await page.waitForURL(url(prefix === 'eopTxn' ? 'transactions' : 'payment'));
                await page.goto(url(file));
                await page.locator('#' + prefix + 'BackToListBtn').click();
                await page.waitForURL(url(prefix === 'eopTxn' ? 'transactions' : 'payment'));
                await page.goto(url(file));
                if (prefix === 'eopPay') {
                    let blocked = false;
                    page.once('dialog', async dialog => { blocked = true; await dialog.accept(); });
                    await page.locator('#eopPayBtnToPayment').click();
                    assert.equal(blocked, true, 'unchecked terms block payment');
                    await page.locator('#eopPayTermsCheck').check();
                    await page.locator('#eopPayBtnToPayment').click();
                    await page.locator('#eopPayBtnBackToStep1').click();
                    await page.locator('#eopPayBtnToPayment').click();
                    await page.locator('#eopPayBtnBackStep2').click();
                    await page.locator('#eopPayBtnToPayment').click();
                    assert.deepEqual(await styles(page, '#eopPayStep2 .card'), await styles(reference, '#eopAuthDetailSection > .col-lg-12 > .card'), 'payment method card');
                    assert.deepEqual(await styles(page, '#eopPayStep2 .card-body'), await styles(reference, '#eopAuthDetailSection .card-body'), 'payment method padding');
                    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
                    await page.screenshot({ path: '/tmp/payment-method-' + width + '.png', fullPage: true });
                    await page.locator('#eopPayBankSelect').selectOption('Ambank');
                    await page.locator('#eopPayBtnConfirmPay').click();
                    assert.equal(await page.locator('#eopPayOkBank').textContent(), 'Ambank');
                } else await page.locator(prefix === 'eopTxn' ? '#eopTxnViewReceipt' : '#eopCancelBtnSubmit').click();
                await page.locator('#' + outcome).waitFor({ state: 'visible' });
                await reference.locator('#eopAuthDetailBtnConfirm').click();
                await reference.mouse.move(0, 0);
                await page.mouse.move(0, 0);
                await reference.waitForTimeout(350);
                assert.equal(await page.locator('#' + prefix + 'DetailHeader').isVisible(), false);
                assert.deepEqual(await receiptShape(page, '#' + outcome), await receiptShape(reference, '#eopAuthDoneSection'), file + ' complete structure');
                for (const suffix of ['', ' > div', ' .card', ' .card-body', ' .pmo-outcome-header', ' .pmo-outcome-icon', ' .pmo-outcome-icon i', ' .pmo-outcome-title', ' .pmo-outcome-copy', ' .pmo-table-frame', ' .pmo-action-bar', ' .pmo-action-bar > *']) {
                    assert.deepEqual(await styles(page, '#' + outcome + suffix), await styles(reference, '#eopAuthDoneSection' + suffix), file + ' ' + width + ' complete ' + suffix);
                }
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
                await page.screenshot({ path: '/tmp/' + file + '-complete-' + width + '.png', fullPage: true });
                await page.locator('#' + outcome + ' .pmo-action-bar button').first().click();
                await page.waitForURL(url('dashboard'));
                await page.goBack();
                if (prefix === 'eopPay') {
                    await page.locator('#eopPayTermsCheck').check();
                    await page.locator('#eopPayBtnToPayment').click();
                    await page.locator('#eopPayBtnConfirmPay').click();
                } else await page.locator(prefix === 'eopTxn' ? '#eopTxnViewReceipt' : '#eopCancelBtnSubmit').click();
                await page.locator('#' + outcome + ' .pmo-action-bar button').last().click();
                await page.waitForURL(url(prefix === 'eopTxn' ? 'transactions' : 'payment'));
                console.log('PASS', width, file, 'detail, completion, styles, business flow, dashboard navigation');
            }
        }
        assert.deepEqual(errors, []);
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
