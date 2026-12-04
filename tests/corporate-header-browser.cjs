// PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-header-browser.cjs [output-directory]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const portal = path.join(root, 'PMO corporate');
const output = path.resolve(process.argv[2] || '/tmp/corporate-header-replication/final');
const pages = ['unit-trust', 'eop'].flatMap(folder => fs.readdirSync(path.join(portal, folder)).filter(n => n.endsWith('.html')).map(n => folder + '/' + n));
const properties = 'display align-items min-height padding-top padding-right padding-bottom padding-left border-bottom-width font-size font-weight line-height letter-spacing color gap'.split(' ');
async function snapshot(page) {
    return page.evaluate(properties => {
        const style = element => Object.fromEntries(properties.map(p => [p, getComputedStyle(element).getPropertyValue(p)]));
        const header = document.querySelector('header.dashboard-header');
        const links = [...header.querySelectorAll('a.nav-link')];
        return {
            headerDisplay: getComputedStyle(header).display,
            background: getComputedStyle(header).backgroundColor,
            links: links.map(a => ({ href: a.getAttribute('href'), active: a.classList.contains('active'), current: a.getAttribute('aria-current'), style: style(a), icons: [...a.querySelectorAll('img')].map(img => ({ src: img.getAttribute('src'), loaded: img.complete && img.naturalWidth > 0, width: img.getAttribute('width') })) })),
            pageOverflow: document.documentElement.scrollWidth > innerWidth
        };
    }, properties);
}
(async () => {
    fs.mkdirSync(output, { recursive: true });
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    const results = [], errors = [];
    try {
        for (const width of [1440, 1024, 390]) {
            const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
            page.on('pageerror', e => errors.push(e.message));
            await page.goto(pathToFileURL(path.join(portal, 'unit-trust/dashboard.html')).href);
            const reference = await snapshot(page);
            for (const name of pages) {
                await page.goto(pathToFileURL(path.join(portal, name)).href);
                await page.evaluate(() => document.fonts.ready);
                const data = await snapshot(page);
                assert.equal(data.links.length, name.startsWith('eop/') ? 7 : 5, name);
                assert.equal(data.pageOverflow, false, name + ' page overflow at ' + width);
                assert.equal(data.headerDisplay, reference.headerDisplay, name + ' responsive header');
                assert.equal(data.background, reference.background, name + ' header background');
                for (const link of data.links) {
                    assert.equal(link.icons.length, 1, name + ' one icon beside ' + link.href);
                    assert.equal(link.icons[0].loaded, true, name + ' icon loaded');
                    assert.equal(link.icons[0].width, '20', name + ' reference icon size');
                    assert.equal(link.current === 'page', link.active, name + ' active accessibility state');
                    if (width >= 992) assert.deepEqual(link.style, reference.links.find(a => a.active === link.active).style, name + ' reference link styles');
                }
                if (width < 992) {
                    const trigger = page.locator('#pmoShellTopNavMount [data-bs-toggle="offcanvas"]');
                    await trigger.click();
                    const target = await trigger.getAttribute('data-bs-target');
                    await page.locator(target + '.show').waitFor({ state: 'visible' });
                    assert.ok(await page.locator(target + ' img[src*="images/icon/"]').count(), name + ' mobile icon menu');
                }
                await page.screenshot({ path: path.join(output, width + '--' + name.replaceAll('/', '_') + '.png'), animations: 'disabled' });
                results.push({ width, page: name, links: data.links.length, headerVisible: data.headerDisplay !== 'none', overflow: false });
            }
            await page.close();
        }
        assert.deepEqual(errors, []);
        fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify({ results, errors }, null, 2));
        console.log(JSON.stringify({ pages: pages.length, widths: [1440, 1024, 390], checks: results.length, errors: errors.length, output }, null, 2));
    } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
