// PLAYWRIGHT_MODULE=/path/to/playwright node tests/corporate-css-visual.mjs capture <directory> [--portal <name>] [--breakpoints]
// node tests/corporate-css-visual.mjs compare <before> <after> [--portal <name>]
import { createRequire } from 'node:module';
import { readdirSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join, relative, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { parseArgs } from 'node:util';

const require = createRequire(import.meta.url);
const root = resolve(process.env.CORPORATE_CSS_ROOT || fileURLToPath(new URL('..', import.meta.url)));
const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    portal: { type: 'string' }, widths: { type: 'string', default: '1440,768,390' },
    breakpoints: { type: 'boolean', default: false }, states: { type: 'string' }, 'css-root': { type: 'string' }, reference: { type: 'string' }, pages: { type: 'string' }
} });
const [mode, directory, comparison] = positionals;
const portals = ['PMO corporate', 'PMO', 'UTC', 'pmo plus', 'Corporate Website'];
if (values.portal && !portals.includes(values.portal)) throw new Error('Unknown portal: ' + values.portal);
const walk = (path, extension) => readdirSync(path, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(path, e.name), extension) : e.name.endsWith(extension) ? [join(path, e.name)] : []);
const selected = portals.filter(p => !values.portal || p === values.portal);
const baseWidths = values.widths.split(',').map(Number);
const properties = ('display position top right bottom left width height min-width max-width min-height max-height box-sizing margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left gap row-gap column-gap flex flex-direction flex-wrap flex-grow flex-shrink flex-basis align-items align-self justify-content grid-template-columns grid-template-rows font-family font-size font-weight font-style font-variant line-height letter-spacing word-spacing white-space text-align text-transform text-decoration text-overflow vertical-align color background-color background-image background-size background-position background-repeat border-top-width border-right-width border-bottom-width border-left-width border-top-color border-right-color border-bottom-color border-left-color border-top-style border-right-style border-bottom-style border-left-style border-top-left-radius border-top-right-radius border-bottom-left-radius border-bottom-right-radius box-shadow opacity visibility overflow overflow-x overflow-y transform transform-origin z-index outline-width outline-style outline-color outline-offset cursor pointer-events content appearance object-fit object-position list-style-type list-style-position').split(' ');
const motionProperties = 'transition-property transition-duration transition-delay transition-timing-function animation-name animation-duration animation-delay animation-timing-function animation-iteration-count animation-direction animation-fill-mode animation-play-state'.split(' ');
const digest = data => createHash('sha256').update(data).digest('hex');
const snapshot = (dir, name) => JSON.parse(gunzipSync(readFileSync(join(dir, name + '.json.gz'))));

if (mode === 'compare') {
    const before = JSON.parse(readFileSync(join(directory, 'manifest.json')));
    const after = new Set(JSON.parse(readFileSync(join(comparison, 'manifest.json'))).map(entry => entry.name));
    const failures = [];
    const renderingNoise = [];
    const toolRequire = createRequire(new URL('../tools/package.json', import.meta.url));
    const { PNG } = toolRequire('pngjs');
    const { default: pixelmatch } = await import(pathToFileURL(toolRequire.resolve('pixelmatch')).href);
    let checked = 0;
    for (const entry of before.filter(e => selected.includes(e.portal) && (!process.argv.includes('--widths') || baseWidths.includes(e.width)) && (!values.states || values.states.split(',').includes(e.state)))) {
        if (!after.has(entry.name)) {
            failures.push({ name: entry.name, missing: true }); continue;
        }
        checked++;
        const a = snapshot(directory, entry.name), b = snapshot(comparison, entry.name);
        const changes = [];
        for (let i = 0; i < Math.max(a.elements.length, b.elements.length); i++) {
            const x = a.elements[i], y = b.elements[i];
            if (JSON.stringify(x) !== JSON.stringify(y)) {
                if (!x || !y || x.selector !== y.selector) changes.push({ element: i, before: x?.selector, after: y?.selector });
                else changes.push({ element: i, selector: x.selector, changed: Object.keys(x).filter(k => JSON.stringify(x[k]) !== JSON.stringify(y[k])), style: Object.keys(x.style).filter(k => x.style[k] !== y.style[k]).map(k => [k, x.style[k], y.style[k]]) });
            }
        }
        const newFailures = b.failedResources.filter(url => !a.failedResources.includes(url));
        const beforePng = readFileSync(join(directory, entry.name + '.png'));
        const afterPng = readFileSync(join(comparison, entry.name + '.png'));
        let screenshotChanged = false;
        let changedPixels = 0;
        if (digest(beforePng) !== digest(afterPng)) {
            const x = PNG.sync.read(beforePng), y = PNG.sync.read(afterPng);
            if (x.width !== y.width || x.height !== y.height) screenshotChanged = true;
            else {
                changedPixels = pixelmatch(x.data, y.data, null, x.width, x.height, { threshold: 0.1, includeAA: false });
                // Original CSS repeat captures exhibit subpixel PNG-logo resampling noise.
                // This allowance never relaxes element styles, geometry, pseudo-elements or motion.
                screenshotChanged = changedPixels > Math.floor(x.width * x.height * 0.0001);
                if (!screenshotChanged && changedPixels) renderingNoise.push({ name: entry.name, changedPixels });
            }
        }
        if (changes.length || newFailures.length || screenshotChanged) failures.push({ name: entry.name, changedElements: changes.length, screenshotChanged, changedPixels, newFailures, examples: changes.slice(0, 8) });
    }
    writeFileSync(join(comparison, 'differences.json'), JSON.stringify(failures, null, 2));
    writeFileSync(join(comparison, 'rendering-noise.json'), JSON.stringify(renderingNoise, null, 2));
    console.log(JSON.stringify({ checked, changed: failures.length, renderingNoise: renderingNoise.length, examples: failures.slice(0, 3) }, null, 2));
    process.exitCode = failures.length ? 1 : 0;
} else if (mode === 'capture') {
    mkdirSync(directory, { recursive: true });
    const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
    const browser = await chromium.launch({ channel: 'chrome', headless: true });
    const entries = [];
    try {
        for (const portal of selected) {
            const files = walk(join(root, portal), '.html').sort().filter(path => !values.pages || values.pages.split(',').includes(relative(join(root, portal), path)));
            const extraWidths = new Set();
            if (values.breakpoints) {
                for (const name of ['design.css', 'core.css', 'before-login.css', 'after-login.css']) {
                    const path = join(root, portal, 'css', name);
                    if (!existsSync(path)) continue;
                    const mediaQueries = [...readFileSync(path, 'utf8').matchAll(/^\s*@media\s+([^{}]+)\{/gm)].map(m => m[1]).join('\n');
                    for (const m of mediaQueries.matchAll(/(?:min|max)-width\s*:\s*([\d.]+)px/g)) {
                        const n = +m[1];
                        // Breakpoint boundaries only; normal declarations must not add artificial viewports.
                        if (n < 320 || n > 1600) continue;
                        for (const w of [Math.floor(n) - (Number.isInteger(n) ? 1 : 0), Math.ceil(n), Math.ceil(n) + (Number.isInteger(n) ? 1 : 0)]) if (w >= 320 && !baseWidths.includes(w)) extraWidths.add(w);
                    }
                }
            }
            if (values.reference) {
                for (const entry of JSON.parse(readFileSync(join(values.reference, 'manifest.json')))) {
                    if (entry.portal === portal && !baseWidths.includes(entry.width)) extraWidths.add(entry.width);
                }
            }
            const representatives = files.filter(p => ['index.html', 'landing.html', 'unit-trust/dashboard.html'].includes(relative(join(root, portal), p)));
            for (const width of [...baseWidths, ...[...extraWidths].sort((a, b) => a - b)]) {
                const context = await browser.newContext({ viewport: { width, height: width < 576 ? 844 : 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-US', timezoneId: 'Asia/Kuala_Lumpur' });
                await context.addInitScript(() => {
                    const OriginalDate = Date;
                    window.Date = class extends OriginalDate { constructor(...args) { super(...(args.length ? args : ['2026-11-02T04:00:00Z'])); } static now() { return new OriginalDate('2026-11-02T04:00:00Z').getTime(); } };
                    Math.random = () => 0.25;
                });
                if (values['css-root']) {
                    await context.route('**/*.css', async route => {
                        const url = new URL(route.request().url());
                        if (url.protocol !== 'file:') return route.continue();
                        const local = relative(root, fileURLToPath(url));
                        const preview = join(resolve(values['css-root']), local);
                        if (local.startsWith('..') || !existsSync(preview)) return route.continue();
                        return route.fulfill({ contentType: 'text/css', body: readFileSync(preview, 'utf8') });
                    });
                }
                const page = await context.newPage();
                let failedResources = [];
                page.on('requestfailed', request => failedResources.push(request.url()));
                for (const path of baseWidths.includes(width) ? files : representatives) {
                    const html = readFileSync(path, 'utf8');
                    const variants = ['default'];
                    if (/id=["']step-[123]-card/.test(html)) variants.push('step2', 'step3', 'error', 'pac-invalid');
                    if (html.includes('securityTipsTrigger')) variants.push('security');
                    if (html.includes('chatbotContainer')) variants.push('chatbot');
                    if (/class=["'][^"']*dropdown-toggle/.test(html)) variants.push('dropdown');
                    if (/class=["'][^"']*accordion-collapse/.test(html)) variants.push('collapse');
                    if (/class=["'][^"']*\bmodal\b/.test(html)) variants.push('modal');
                    if (/class=["'][^"']*\boffcanvas\b/.test(html)) variants.push('offcanvas');
                    if (/data-bs-toggle=["']tab/.test(html)) variants.push('tab');
                    if (/class=["'][^"']*(?:\bbtn\b|pmo-button)/.test(html)) variants.push('button-hover', 'button-focus', 'button-disabled');
                    const requested = values.states?.split(',');
                    const states = !baseWidths.includes(width) ? ['default'] : variants.filter(s => !requested || requested.includes(s));
                    for (const state of states) {
                        failedResources = [];
                        await page.mouse.move(0, 0);
                        await page.goto(pathToFileURL(path).href, { waitUntil: 'load' });
                        await page.evaluate(async () => {
                            await document.fonts.ready;
                            await Promise.all([...document.images].filter(i => i.complete && i.naturalWidth).map(i => i.decode().catch(() => {})));
                            document.querySelectorAll('.carousel').forEach(e => window.bootstrap?.Carousel.getInstance(e)?.pause());
                        });
                        await page.evaluate(state => {
                            if (['step2', 'step3', 'error', 'pac-invalid'].includes(state)) {
                                const step = state === 'step2' ? 2 : ['step3', 'pac-invalid'].includes(state) ? 3 : 1;
                                document.querySelectorAll('[id^="step-"][id$="-card"]').forEach(e => e.classList.toggle('d-none', e.id !== `step-${step}-card`));
                                if (state === 'error') document.querySelector('#step1Alert')?.classList.remove('d-none');
                                if (state === 'pac-invalid') document.querySelectorAll('.pac-input, .pac-group input, [id*="pac" i]').forEach(e => { if (e.matches('input')) { e.classList.add('is-invalid'); e.value = '0'; } });
                            }
                            if (state === 'security') document.querySelector('#securityTipsTrigger')?.click();
                            if (state === 'chatbot') window.openChat?.();
                            if (state === 'dropdown') {
                                const e = [...document.querySelectorAll('.dropdown-toggle')].find(e => e.getClientRects().length);
                                if (e) window.bootstrap?.Dropdown.getOrCreateInstance(e).show();
                            }
                            if (state === 'collapse') {
                                const e = document.querySelector('.accordion-collapse:not(.show)') || document.querySelector('.accordion-collapse');
                                if (e) window.bootstrap?.Collapse.getOrCreateInstance(e, { toggle: false }).show();
                            }
                            if (state === 'modal') { const e = document.querySelector('.modal'); if (e) window.bootstrap?.Modal.getOrCreateInstance(e).show(); }
                            if (state === 'offcanvas') { const e = document.querySelector('.offcanvas'); if (e) window.bootstrap?.Offcanvas.getOrCreateInstance(e).show(); }
                            if (state === 'tab') { const e = document.querySelectorAll('[data-bs-toggle="tab"]')[1]; if (e) window.bootstrap?.Tab.getOrCreateInstance(e).show(); }
                        }, state);
                        if (state.startsWith('button-')) {
                            const candidates = page.locator('button.btn:not(.btn-close), a.btn, button.pmo-button, a.pmo-button');
                            for (let i = 0; i < await candidates.count(); i++) {
                                const candidate = candidates.nth(i);
                                if (!await candidate.isVisible()) continue;
                                if (state === 'button-hover') await candidate.hover({ force: true });
                                if (state === 'button-focus') { await page.keyboard.press('Tab'); await candidate.focus(); }
                                if (state === 'button-disabled') await candidate.evaluate(e => { if (e.tagName === 'BUTTON') e.disabled = true; else e.setAttribute('aria-disabled', 'true'); });
                                break;
                            }
                        }
                        // Allow Bootstrap's own transition completion callbacks to settle before freezing.
                        await page.waitForTimeout(400);
                        const data = await page.evaluate(async ({ properties, motionProperties }) => {
                            // Initial widget auto-scroll can precede local font loading; normalize
                            // only the local chatbot scroll, including its explicit open-state capture.
                            const chatBody = document.getElementById('chatBody');
                            if (chatBody) chatBody.scrollTop = 0;
                            const elements = [...document.body.querySelectorAll('*')].filter(e => !['SCRIPT', 'STYLE'].includes(e.tagName));
                            const motions = elements.map(e => Object.fromEntries(motionProperties.map(p => [p, getComputedStyle(e).getPropertyValue(p)])));
                            elements.forEach(e => { e.style.setProperty('transition', 'none', 'important'); e.style.setProperty('animation', 'none', 'important'); });
                            const freeze = document.createElement('style'); freeze.textContent = '*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}'; document.head.append(freeze);
                            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
                            const style = (e, pseudo) => { const c = getComputedStyle(e, pseudo); return Object.fromEntries(properties.map(p => [p, c.getPropertyValue(p)])); };
                            return elements.map((e, i) => {
                                const r = e.getBoundingClientRect();
                                return { selector: e.tagName + (e.id ? '#' + e.id : '') + '.' + String(e.className?.baseVal ?? e.className).replace(/\s+/g, '.'), style: style(e), before: style(e, '::before'), after: style(e, '::after'), backdrop: e.tagName === 'DIALOG' ? style(e, '::backdrop') : undefined, motion: motions[i], rect: [r.x, r.y, r.width, r.height].map(n => Math.round(n * 100) / 100) };
                            });
                        }, { properties, motionProperties });
                        const name = [portal.replaceAll(' ', '-'), width, relative(join(root, portal), path).replaceAll('/', '_').replace('.html', ''), state].join('--');
                        const payload = JSON.stringify({ elements: data, failedResources: [...new Set(failedResources)].sort() }).replaceAll(pathToFileURL(root).href, '<workspace>');
                        writeFileSync(join(directory, name + '.json.gz'), gzipSync(payload));
                        // Prime Chromium's scaled-image raster cache; otherwise the first PNG
                        // may use a different resampling pass even with unchanged CSS.
                        await page.screenshot({ fullPage: true, animations: 'disabled' });
                        await page.screenshot({ path: join(directory, name + '.png'), fullPage: true, animations: 'disabled' });
                        entries.push({ name, portal, width, page: relative(root, path), state });
                    }
                    console.log(width + ' ' + relative(root, path) + ' (' + states.length + ' states)');
                }
                await context.close();
            }
        }
    } finally { await browser.close(); }
    writeFileSync(join(directory, 'manifest.json'), JSON.stringify(entries, null, 2));
    console.log('Captured ' + entries.length + ' snapshots.');
} else throw new Error('Use capture <directory> or compare <before> <after>');
