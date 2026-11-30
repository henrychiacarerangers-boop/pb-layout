// Run: PLAYWRIGHT_MODULE=/path/to/playwright node tests/inert-file-actions.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
let browser;
(async () => {
    browser = await chromium.launch({channel:'chrome',headless:true});
    const page = await browser.newPage();
    const events = [];
    page.on('dialog', async dialog => { events.push('dialog: '+dialog.message()); await dialog.dismiss(); });
    page.on('download', () => events.push('download'));
    page.on('filechooser', () => events.push('file chooser'));
    page.on('pageerror', error => events.push(error.message));
    await page.addInitScript(() => { window.print = () => { throw new Error('Print action was invoked'); }; });
    let pages = 0;
    let actions = 0;
    for (const section of ['eop','unit-trust']) {
        const folder = path.resolve(__dirname, '../PMO corporate', section);
        for (const file of fs.readdirSync(folder).filter(name => name.endsWith('.html'))) {
            await page.goto(pathToFileURL(path.join(folder,file)).href);
            const initialUrl = page.url();
            actions += await page.evaluate(() => {
                const controls = [...document.querySelectorAll('[data-inert-file-action]')];
                for (const control of controls) {
                    if (control.tagName !== 'A' || control.hasAttribute('href') || control.hasAttribute('onclick')) throw new Error('File action is not an inert link');
                    const before = document.body.textContent;
                    control.click();
                    if (document.body.textContent !== before) throw new Error('File action changed page content');
                }
                return controls.length;
            });
            assert.equal(page.url(), initialUrl);
            pages++;
        }
    }
    assert.ok(actions > 50);
    assert.deepEqual(events, []);
    console.log(`PASS: ${actions} inactive file links across ${pages} pages; no alerts, downloads, uploads, printing or navigation`);
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(async () => { await browser?.close(); });
