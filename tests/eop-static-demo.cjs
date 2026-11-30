// Run: PLAYWRIGHT_MODULE=/path/to/playwright node tests/eop-static-demo.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const folder = path.resolve(__dirname, '../PMO corporate/eop');
const url = name => pathToFileURL(path.join(folder, name)).href;

(async () => {
    const browser = await chromium.launch({channel: 'chrome', headless: true});
    const files = fs.readdirSync(folder).filter(name => name.endsWith('.html'));
    const errors = [];
    for (const javaScriptEnabled of [false, true]) {
        const context = await browser.newContext({javaScriptEnabled});
        const page = await context.newPage();
        page.on('pageerror', error => errors.push(error.message));
        for (const name of files) {
            await page.goto(url(name));
            const empty = await page.evaluate(() => [...document.querySelectorAll('[id]')]
                .filter(e => /^(eopAuth(Detail|Summary|Done)|eopPay(Detail|Sum|Side|Ok)|eopTxn(Detail|Summary|Receipt)|eopCancel(Detail|Sum|Ok)|eopUploadResult)/.test(e.id))
                .filter(e => e.textContent.trim() === '—').map(e => e.id));
            assert.deepEqual(empty, [], `${name} contains unfilled sample fields (JS=${javaScriptEnabled})`);
            if (name === 'contribution.html') {
                assert.equal(await page.locator('#eopMakeSalaryTbody tr').count(), 6);
                assert.equal(await page.locator('#eopMakeEmployerTbody tr').count(), 4);
            }
        }
        await context.close();
    }
    const page = await browser.newPage();
    page.on('pageerror', error => errors.push(error.message));
    let downloads = 0;
    page.on('download', () => downloads++);
    const dialogs = [];
    page.on('dialog', async dialog => { dialogs.push(dialog.message()); await dialog.accept(); });
    for (const action of ['approve', 'reject']) {
        await page.goto(url('authorise_detail.html') + '?focus=' + action);
        await page.locator('#eopAuthDetailBtnConfirm').click();
        await page.locator('#eopAuthDoneSection').waitFor({state:'visible'});
        assert.equal(await page.locator('#eopAuthDoneTitle').textContent(), action === 'approve' ? 'Contribution Approved' : 'Contribution Rejected');
    }
    await page.goto(url('payment_detail.html'));
    await page.locator('#eopPayTermsCheck').check();
    await page.locator('#eopPayBtnToPayment').click();
    await page.locator('#eopPayBankSelect').selectOption('Ambank');
    await page.locator('#eopPayBtnConfirmPay').click();
    await page.locator('#eopPayStep3').waitFor({state:'visible'});
    assert.equal(await page.locator('#eopPayOkBank').textContent(), 'Ambank');
    await page.goto(url('abort_payment.html'));
    await page.locator('#eopCancelBtnSubmit').click();
    await page.locator('#eopCancelStep2').waitFor({state:'visible'});
    await page.goto(url('upload.html'));
    await page.locator('#eopUploadSubmitBtn').click();
    assert.equal(await page.locator('#eopUploadResultCard').isVisible(), false);
    await page.locator('#eopUploadReviewCard').waitFor({state: 'visible'});
    assert.equal(await page.locator('#eopUploadReviewCard tbody').last().locator('tr').count(), 3);
    await page.locator('#eopUploadBackBtn').click();
    await page.locator('#eopUploadFormCard').waitFor({state: 'visible'});
    await page.locator('#eopUploadSubmitBtn').click();
    await page.locator('#eopUploadProceedBtn').click();
    await page.locator('#eopUploadResultCard').waitFor({state: 'visible'});
    assert.match(await page.locator('#eopUploadSuccessTitle').textContent(), /Successful/);
    await page.locator('#eopUploadAnotherBtn').click();
    await page.locator('#eopUploadFormCard').waitFor({state: 'visible'});
    await page.setViewportSize({width: 390, height: 844});
    await page.locator('#eopUploadSubmitBtn').click();
    await page.locator('#eopUploadProceedBtn').click();
    await page.locator('#eopUploadResultCard').waitFor({state: 'visible'});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.setViewportSize({width: 1280, height: 720});
    assert.equal(await page.locator('input[type=file]').count(), 0);
    await page.goto(url('contribution.html'));
    await page.locator('[data-inert-file-action]').first().click();
    await page.locator('#eopMakeTabEmployer').click();
    await page.locator('#eopMakePanelEmployer').waitFor({state:'visible'});
    await page.goto(url('statements.html'));
    await page.locator('.statement-row-downloadable tbody tr').first().click();
    assert.equal(downloads, 0);
    assert.equal(dialogs.length, 0);
    assert.deepEqual(errors, []);
    await browser.close();
    console.log(`PASS: ${files.length} pages with/without JS; approval, rejection, payment, cancellation, upload, tabs and demo downloads`);
})().catch(error => { console.error(error); process.exitCode = 1; });
