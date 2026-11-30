// Run: PLAYWRIGHT_MODULE=/path/to/playwright node tests/unit-trust-static-demo.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const folder = path.resolve(__dirname, '../PMO corporate/unit-trust');
const url = name => pathToFileURL(path.join(folder, name)).href;

(async () => {
    const browser = await chromium.launch({channel:'chrome',headless:true});
    const files = fs.readdirSync(folder).filter(name => name.endsWith('.html'));
    const records = {
        'view_account_detail.html': ['#detailAcctNo', '#detailFundName', '#detailMarketValue', '#txTableBody', '#distTableBody'],
        'authorise_topup.html': ['#refNoDisplay', '#investmentAmountDisplay'],
        'authorise_redemption.html': ['#accountDisplay', '#doneRefNo', '#doneFundName', '#doneRedeemUnits', '#doneDateTime'],
        'top_up.html': ['#previewAccountNo', '#previewLastPrice', '#step2AccountNo', '#step2InvestAmount', '#doneFundName', '#doneInvestAmount', '#doneDateTime'],
        'redemption.html': ['#previewAccountNo', '#previewLastPrice', '#step2AccountNo', '#step2RedeemUnits', '#doneFundName', '#doneRedeemUnits', '#doneDateTime']
    };
    const errors = [];
    for (const javaScriptEnabled of [false, true]) {
        const context = await browser.newContext({javaScriptEnabled});
        const page = await context.newPage();
        page.on('pageerror', error => errors.push(error.message));
        for (const name of files) {
            await page.goto(url(name));
            for (const selector of records[name] || []) {
                const content = await page.locator(selector).textContent();
                assert.ok(content.trim() && !['—', '-'].includes(content.trim()), `${name}: ${selector} missing with JS=${javaScriptEnabled}`);
            }
            assert.equal(await page.locator('input[type=file]').count(), 0, name);
            if (name === 'view_account_detail.html') {
                assert.equal(await page.locator('#txTableBody tr').count(), 2);
                assert.equal(await page.locator('#distTableBody tr').count(), 1);
            }
        }
        await context.close();
    }
    const page = await browser.newPage();
    page.on('pageerror', error => errors.push(error.message));
    let downloads = 0;
    let pickers = 0;
    let demos = 0;
    page.on('download', () => downloads++);
    page.on('filechooser', () => pickers++);
    page.on('dialog', async dialog => { demos++; await dialog.accept(); });
    for (const name of ['top_up.html', 'redemption.html']) {
        await page.goto(url(name));
        assert.equal(await page.locator('#selectAccount option').count(), 1);
        await page.locator('button[onclick="goToStep2()"]').click();
        await page.locator('#btn-request-pac').click();
        await page.locator(name === 'top_up.html' ? '#btn-confirm-topup' : '#btn-confirm-redemption').click();
        await page.locator('#step3Form').waitFor({state:'visible'});
        assert.equal(await page.locator('#doneAccount').textContent(), '094766567');
    }
    for (const action of ['approve', 'reject']) {
        await page.goto(url('authorise_redemption.html') + '?action=' + action);
        await page.locator('#btn-confirm-action').click();
        await page.locator('#authoriseDoneSection').waitFor({state:'visible'});
        assert.match(await page.locator('#statusMainTitle').textContent(), action === 'approve' ? /Approved/ : /Rejected/);
    }
    await page.goto(url('view_account_detail.html') + '?account=anything');
    assert.equal(await page.locator('#detailAcctNo').textContent(), '094766567');
    await page.goto(url('statements.html'));
    await page.locator('.statement-row-downloadable tbody tr').first().click();
    await page.locator('#fundreports-tab').count().then(async count => {
        if (count) await page.locator('#fundreports-tab').click();
    });
    // Exercise each kind of PDF action even when its tab is collapsed.
    await page.locator('.tax-voucher-download').first().evaluate(el => el.click());
    await page.locator('#fundreports a:has(.iconoir-download)').first().evaluate(el => el.click());
    await page.goto(url('settings.html'));
    await page.locator('#supportingDoc').evaluate(el => el.click());
    assert.equal(await page.locator('#docUploadSuccess').evaluate(el => el.classList.contains('d-none')), true);
    assert.equal(downloads, 0);
    assert.equal(pickers, 0);
    assert.equal(demos, 0);
    assert.deepEqual(errors, []);
    await browser.close();
    console.log(`PASS: ${files.length} Unit Trust pages with/without JS; fixed samples, top-up, redemption, authorisation and simulated files`);
})().catch(error => { console.error(error); process.exitCode = 1; });
