// PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-tooltips-browser.cjs [output-directory]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const portal = path.join(root, 'PMO corporate');
const output = path.resolve(process.argv[2] || '/tmp/corporate-master-style/tooltips-final');
const files = directory => fs.readdirSync(directory, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(path.join(directory, e.name)) : e.name.endsWith('.html') ? [path.join(directory, e.name)] : []);
const properties = 'width background-color color font-family font-size font-weight line-height padding-top padding-right padding-bottom padding-left border-top-left-radius box-shadow text-align'.split(' ');
(async () => {
    fs.mkdirSync(output, { recursive: true });
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    const records = [], errors = [];
    try {
        for (const width of [1440, 390]) {
            const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 1000 }, hasTouch: width === 390 });
            page.on('pageerror', error => errors.push(error.message));
            await page.goto(pathToFileURL(path.join(root, 'Master style/master-style-guide.html')).href);
            const expected = await page.evaluate(properties => {
                const probe = document.createElement('div');
                probe.className = 'info-tooltip-box';
                document.body.append(probe);
                const style = getComputedStyle(probe);
                const result = Object.fromEntries(properties.map(property => [property, style.getPropertyValue(property)]));
                probe.remove();
                return result;
            }, properties);
            for (const file of files(portal)) {
                const name = path.relative(portal, file);
                await page.goto(pathToFileURL(file).href);
                const targets = page.locator('[data-pmo-tooltip]');
                const count = await targets.count();
                let first = true;
                for (let index = 0; index < count; index++) {
                    const target = targets.nth(index);
                    await target.evaluate(element => {
                        window.pmoHintTestRestore = [];
                        for (let parent = element; parent && parent !== document.body; parent = parent.parentElement) {
                            if (getComputedStyle(parent).display === 'none') {
                                window.pmoHintTestRestore.push([parent, parent.getAttribute('style')]);
                                parent.style.setProperty('display', 'block', 'important');
                            }
                        }
                        element.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
                        const instance = bootstrap.Tooltip.getInstance(element);
                        if (!instance) throw new Error('Missing shared tooltip controller');
                        instance.show();
                    });
                    await page.waitForTimeout(350);
                    const data = await target.evaluate((element, properties) => {
                        const tip = document.getElementById(element.getAttribute('aria-describedby'));
                        if (!tip) return { missing: true };
                        const style = getComputedStyle(tip), box = tip.getBoundingClientRect();
                        const raw = (element.getAttribute('data-pmo-tooltip-text') || '') + ' ' + (element.getAttribute('data-pmo-tooltip-content') || '');
                        const parser = document.createElement('div');
                        if (element.getAttribute('data-pmo-tooltip-html') === 'true') parser.innerHTML = raw;
                        else parser.textContent = raw;
                        tip.style.pointerEvents = 'auto';
                        const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
                        const unobscured = tip === top || tip.contains(top);
                        tip.style.removeProperty('pointer-events');
                        return {
                            style: Object.fromEntries(properties.map(property => [property, style.getPropertyValue(property)])),
                            actualText: tip.textContent.replace(/\s+/g, ' ').trim(),
                            expectedText: parser.textContent.replace(/\s+/g, ' ').trim(),
                            visible: style.visibility === 'visible' && +style.opacity > 0.99,
                            inViewport: box.left >= 0 && box.right <= innerWidth + 1 && box.top >= 0 && box.bottom <= innerHeight + 1,
                            role: tip.getAttribute('role'), unobscured
                        };
                    }, properties);
                    assert.equal(data.missing, undefined, name + ' hint ' + index);
                    assert.deepEqual(data.style, expected, name + ' Master style for hint ' + index);
                    assert.equal(data.actualText, data.expectedText, name + ' preserves hint content ' + index);
                    assert.equal(data.visible, true, name + ' visible hint ' + index);
                    assert.equal(data.inViewport, true, name + ' unclipped hint ' + index);
                    assert.equal(data.role, 'tooltip');
                    assert.equal(data.unobscured, true, name + ' hint remains above headers and overlays ' + index);
                    if (first) {
                        await page.screenshot({ path: path.join(output, width + '--' + name.replaceAll('/', '_') + '.png'), animations: 'disabled' });
                        first = false;
                    }
                    await page.keyboard.press('Escape');
                    assert.equal(await page.locator('.pmo-master-tooltip.show').count(), 0, name + ' Escape dismisses hint');
                    await page.evaluate(() => window.pmoHintTestRestore.forEach(([element, style]) => style === null ? element.removeAttribute('style') : element.setAttribute('style', style)));
                }
                if (name === 'unit-trust/dashboard.html') {
                    const info = page.locator('.info-tooltip-wrapper[data-pmo-tooltip]').first();
                    await info.hover();
                    await page.locator('.pmo-master-tooltip.show').waitFor({ state: 'visible' });
                    assert.equal(await page.locator('.pmo-master-tooltip.show').count(), 1, 'Mouse hover shows the Master hint');
                    await page.keyboard.press('Escape');
                    await info.focus();
                    await page.locator('.pmo-master-tooltip.show').waitFor({ state: 'visible' });
                    assert.equal(await page.locator('.pmo-master-tooltip.show').count(), 1, 'Keyboard focus shows the Master hint');
                    await page.keyboard.press('Escape');
                    await info.evaluate(element => element.blur());
                    if (width === 390) {
                        await info.tap();
                        assert.equal(await page.locator('.pmo-master-tooltip.show').count(), 1, 'First touch opens the hint');
                        await info.tap();
                        assert.equal(await page.locator('.pmo-master-tooltip.show').count(), 0, 'Second touch closes the hint');
                    }
                }
                records.push({ width, page: name, hints: count });
                console.log(width + ' ' + name + ' (' + count + ' hints)');
            }
            await page.close();
        }
        assert.deepEqual(errors, []);
        const report = { pages: records.length, hints: records.reduce((n, item) => n + item.hints, 0), widths: [1440, 390], runtimeErrors: errors, records };
        fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(report, null, 2));
        console.log(JSON.stringify({ pages: report.pages, hints: report.hints, widths: report.widths, runtimeErrors: errors.length, output }, null, 2));
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
