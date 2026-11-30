/* Audit every live button, including the isolated Clear preview and the native file button.
 * Run: PLAYWRIGHT_MODULE=/path/to/playwright node tests/styleguide-button-coverage.cjs
 */
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const guide = resolve(__dirname, '../public-mutual-visual-style-guide copy.html');
const expectedKinds = ['primary', 'loading', 'disabled', 'clear', 'red', 'outline', 'delete', 'security', 'large', 'standard', 'compact', 'password', 'upload'];

(async () => {
    const browser = await chromium.launch({ channel: 'chrome' });
    let controls = 0, styleChecks = 0;
    const errors = [];
    try {
        const page = await browser.newPage();
        page.on('pageerror', error => errors.push(error.message));
        for (const width of [1440, 768, 390]) {
            await page.setViewportSize({ width, height: 1000 });
            await page.goto(pathToFileURL(guide).href);
            await page.frameLocator('#guide-clear-example iframe').locator('button').waitFor();
            for (const frame of page.frames()) await frame.evaluate(() => document.fonts.ready);
            const docs = await page.locator('[data-button-css]').evaluateAll(nodes => Object.fromEntries(nodes.map(n => [n.dataset.buttonCss, { text: n.textContent, parent: n.dataset.buttonParent || null }])));
            assert.deepEqual(Object.keys(docs).sort(), [...expectedKinds].sort(), 'Each button type needs one CSS explanation');
            const examples = await page.locator('[data-button-example]').evaluateAll(nodes => nodes.map(n => n.dataset.buttonExample));
            const seen = new Set();
            for (const frame of page.frames()) {
                const candidates = frame.locator('button, [role="button"], a.pmo-button, input:is([type="button"],[type="submit"],[type="reset"],[type="file"])');
                for (const el of await candidates.all()) {
                    const info = await el.evaluate(e => {
                        const c = [...e.classList].sort().join(' ');
                        let kind;
                        if (e.matches('input[type="file"]')) kind = 'upload';
                        else if (c === 'pmo-button pmo-button--primary') kind = e.disabled ? (e.getAttribute('aria-busy') === 'true' ? 'loading' : 'disabled') : e.closest('.guide-button-size-grid') ? 'standard' : 'primary';
                        else kind = ({
                            'guide-button-size--large pmo-button pmo-button--primary': 'large',
                            'pmo-button pmo-button--compact pmo-button--primary': 'compact',
                            'pmo-button pmo-button--secondary-red': 'red',
                            'pmo-button pmo-button--compact pmo-button--secondary': 'outline',
                            'pmo-button pmo-button--danger': 'delete',
                            'pmo-button pmo-button--danger-outline': 'security',
                            'btn btn-outline-secondary': 'password',
                            'btn btn-clear-inline': 'clear'
                        })[c];
                        return { kind, classes: c, text: e.textContent.trim(), marked: e.dataset.buttonExample, disabled: e.disabled };
                    });
                    assert.ok(info.kind, `Uncatalogued button: ${JSON.stringify(info)}`);
                    assert.equal(info.marked, info.kind, `Wrong example annotation: ${info.text}`);
                    assert.ok(docs[info.kind], `Missing CSS: ${info.kind}`);
                    seen.add(info.kind);
                    assert.ok(examples.includes(info.kind) || info.kind === 'clear', `Missing live example: ${info.kind}`);
                    controls++;
                    for (const state of info.disabled ? ['default'] : ['default', 'hover', 'focus']) {
                        await page.mouse.move(0, 0);
                        await el.evaluate(e => { e.blur(); e.style.setProperty('transition', 'none', 'important'); });
                        if (state === 'hover') {
                            await el.hover(info.kind === 'upload' ? { position: { x: 30, y: 18 } } : undefined);
                        }
                        if (state === 'focus') { await page.keyboard.press('Tab'); await el.focus(); }
                        if (info.kind === 'upload') await page.waitForTimeout(250);
                        const failures = await el.evaluate((e, { docs, kind, state }) => {
                            const chain = [];
                            function inherit(k) { if (docs[k].parent) inherit(docs[k].parent); chain.push(docs[k]); }
                            inherit(kind);
                            const sections = text => {
                                const result = { default: '' }; let current = 'default';
                                for (const part of text.split(/(\/\*\s*(?:Hover|Focus)\s*\*\/)/)) {
                                    const marker = part.match(/\/\*\s*(Hover|Focus)\s*\*\//);
                                    if (marker) current = marker[1].toLowerCase(); else result[current] = (result[current] || '') + part;
                                }
                                return result;
                            };
                            const probe = document.createElement('span');
                            for (const doc of chain) {
                                const parts = sections(doc.text);
                                const css = parts.default + (state === 'default' ? '' : (parts[state] || ''));
                                const style = document.createElement('span').style; style.cssText = css;
                                for (const prop of style) probe.style.setProperty(prop, style.getPropertyValue(prop));
                            }
                            const propertyGroups = {
                                font: ['font-family', 'font-size', 'font-weight', 'line-height'],
                                padding: ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'],
                                border: ['border-top-width', 'border-top-style', 'border-top-color', 'border-right-width', 'border-right-style', 'border-right-color', 'border-bottom-width', 'border-bottom-style', 'border-bottom-color', 'border-left-width', 'border-left-style', 'border-left-color'],
                                'border-color': ['border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color'],
                                'border-radius': ['border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius'],
                                background: ['background-color']
                            };
                            const properties = new Set();
                            for (const doc of chain) {
                                const parts = sections(doc.text), style = document.createElement('span').style;
                                style.cssText = parts.default + (state === 'default' ? '' : (parts[state] || ''));
                                for (const prop of style) for (const name of (propertyGroups[prop] || [prop])) properties.add(name);
                            }
                            // A neutral probe resolves shorthand values; it never inherits the button's component classes.
                            probe.style.position = 'absolute'; probe.style.visibility = 'hidden'; document.body.append(probe);
                            const expected = getComputedStyle(probe), actual = getComputedStyle(e, kind === 'upload' ? '::file-selector-button' : null);
                            const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1; const ctx = canvas.getContext('2d');
                            const colour = value => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = value; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data].join(','); };
                            const failures = [];
                            for (const prop of properties) {
                                let a = actual.getPropertyValue(prop), b = expected.getPropertyValue(prop);
                                if (prop === 'font-family') { a = a.split(',')[0].replaceAll('"', '').trim(); b = b.split(',')[0].replaceAll('"', '').trim(); }
                                if (/color$/.test(prop)) {
                                    const side = prop.match(/^border-(top|right|bottom|left)-color$/)?.[1];
                                    if (side && actual.getPropertyValue(`border-${side}-width`) === '0px') continue;
                                    a = colour(a); b = colour(b);
                                }
                                if (a !== b) failures.push({ property: prop, actual: a, expected: b });
                            }
                            probe.remove(); return failures;
                        }, { docs, kind: info.kind, state });
                        assert.deepEqual(failures, [], `${width}px ${info.kind} ${state}: documented CSS differs`);
                        if (state === 'focus') {
                            assert.ok(await el.evaluate(e => getComputedStyle(e).boxShadow !== 'none' || getComputedStyle(e).outlineStyle !== 'none'), `${info.kind} needs visible focus`);
                        }
                        styleChecks++;
                    }
                }
            }
            assert.deepEqual([...seen].sort(), [...expectedKinds].sort());
            const spinner = await page.locator('.guide-button-spinner').evaluate(e => ({ name: getComputedStyle(e).animationName, duration: getComputedStyle(e).animationDuration, frames: [...document.styleSheets].flatMap(s => [...s.cssRules]).find(r => r.name === 'guide-button-spin')?.cssRules.length }));
            assert.deepEqual(spinner, { name: 'guide-button-spin', duration: '1s', frames: 1 }, 'Loading spinner must actually rotate');
            await page.locator('#toggle').click();
            assert.equal(await page.locator('#password').getAttribute('type'), 'text');
            assert.equal(await page.locator('#toggle').textContent(), 'Hide');
            await page.locator('#toggle').click();
            assert.equal(await page.locator('#password').getAttribute('type'), 'password');
            assert.equal(await page.locator('#toggle').textContent(), 'Show');
            const fileInput = page.locator('#file');
            await fileInput.setInputFiles({ name: 'sample.txt', mimeType: 'text/plain', buffer: Buffer.from('guide') });
            assert.equal(await fileInput.evaluate(e => e.files[0].name), 'sample.txt');
            assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow at ${width}px`);
        }
        assert.deepEqual(errors, []);
        console.log(JSON.stringify({ types: expectedKinds.length, widths: [1440, 768, 390], controls, styleChecks, passed: true }));
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
