/* Verify visible CSS notes against the live guide rather than source declarations. */
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const guide = resolve(__dirname, '../public-mutual-visual-style-guide copy.html');
const schemas = [
    ['tables', 'Header', '#tables .pmo-data-table thead th:nth-child(2)', ['default']],
    ['tables', 'Row', '#tables .pmo-data-table tbody tr:first-child td:nth-child(2)', ['default', 'hover']],
    ['tables', 'Frame', '#tables .pmo-table-frame', ['default']],
    ['form-controls', 'Label', '#form-controls .form-label', ['default']],
    ['form-controls', 'Input', '#name', ['default']],
    ['form-controls', 'Focus', '#name', ['focus']],
    ['form-controls', 'Checkbox', '#check0', ['default', 'checked', 'focus', 'disabled']],
    ['form-controls', 'Radio', '#yearly', ['default', 'checked', 'focus', 'disabled']],
    ['form-controls', 'Switch', '#notify', ['default', 'checked', 'focus', 'disabled']],
    ['feedback', 'Alert', '#feedback .pmo-alert--info', ['default']],
    ['feedback', 'Success', '#feedback .pmo-alert--success', ['default']],
    ['feedback', 'Warning', '#feedback .pmo-alert--warning', ['default']],
    ['feedback', 'Error', '#feedback .pmo-alert--attention', ['default']],
    ['feedback', 'Info', '#feedback .pmo-alert--info', ['default']],
    ['feedback', 'Status', '#feedback .pmo-status', ['default']],
    ['shadows', 'Small', '.elevation-sample--sm', ['default']],
    ['shadows', 'Medium', '.elevation-sample--md', ['default']],
    ['shadows', 'Card', '.elevation-sample--card', ['default']]
];
(async () => {
    const browser = await chromium.launch({ channel: 'chrome' });
    const errors = []; let comparisons = 0;
    try {
        const page = await browser.newPage();
        page.on('pageerror', error => errors.push(error.message));
        for (const width of [1440, 901, 900, 768, 767, 390]) {
            await page.setViewportSize({ width, height: 1000 });
            await page.goto(pathToFileURL(guide).href);
            await page.evaluate(() => document.fonts.ready);
            const notes = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.guide-doc-topic .elevation-sample')].map(card => {
                const label = card.querySelector('strong'), code = card.querySelector('pre code');
                return label && code ? [card.closest('.guide-doc-topic').id + '|' + label.textContent.trim(), code.textContent] : null;
            }).filter(Boolean)));
            for (const [section, title, selector, states] of schemas) {
                const css = notes[section + '|' + title]; assert.ok(css, `Missing CSS note: ${section}/${title}`);
                const el = page.locator(selector).first(); assert.equal(await el.count(), 1, `Missing example: ${selector}`);
                const original = await el.evaluate(e => ({ checked: e.checked, disabled: e.disabled }));
                for (const state of states) {
                    await page.mouse.move(0, 0);
                    await el.evaluate((e, state) => {
                        e.style.setProperty('transition', 'none', 'important'); e.blur();
                        if ('disabled' in e) e.disabled = state === 'disabled';
                        if (e.matches('input[type=checkbox],input[type=radio]')) e.checked = state === 'checked';
                    }, state);
                    if (state === 'hover') await el.hover();
                    if (state === 'focus') { await page.keyboard.press('Tab'); await el.focus(); }
                    const differences = await el.evaluate((e, { css, state, mobile }) => {
                        const parts = { default: '' }; let active = 'default';
                        for (const text of css.split(/(\/\*\s*(?:Hover|Focus|Checked|Disabled|Mobile[^*]*)\s*\*\/)/)) {
                            const marker = text.match(/\/\*\s*(Hover|Focus|Checked|Disabled|Mobile[^*]*)\s*\*\//);
                            if (marker) active = marker[1].toLowerCase().startsWith('mobile') ? 'mobile' : marker[1].toLowerCase();
                            else parts[active] = (parts[active] || '') + text;
                        }
                        const probe = document.createElement('span');
                        probe.style.cssText = parts.default + (state === 'default' ? '' : (parts[state] || '')) + (mobile ? (parts.mobile || '') : '');
                        const names = new Set();
                        const groups = {
                            padding: ['padding-top', 'padding-right', 'padding-bottom', 'padding-left'],
                            border: ['border-top-width', 'border-top-style', 'border-top-color', 'border-right-width', 'border-right-style', 'border-right-color', 'border-bottom-width', 'border-bottom-style', 'border-bottom-color', 'border-left-width', 'border-left-style', 'border-left-color'],
                            'border-radius': ['border-top-left-radius', 'border-top-right-radius', 'border-bottom-right-radius', 'border-bottom-left-radius'],
                            background: ['background-color']
                        };
                        for (const name of probe.style) if (!name.startsWith('--')) for (const property of (groups[name] || [name])) names.add(property);
                        probe.style.position = 'absolute'; probe.style.visibility = 'hidden'; document.body.append(probe);
                        const actual = getComputedStyle(e), expected = getComputedStyle(probe);
                        const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1; const ctx = canvas.getContext('2d');
                        const colour = value => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = value; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data].join(','); };
                        const differences = [];
                        for (const property of names) {
                            let a = actual.getPropertyValue(property), b = expected.getPropertyValue(property);
                            // Table height is a base size: the table algorithm expands cells for wrapped content.
                            if (property === 'height' && e.matches('td,th,tr')) {
                                a = e.computedStyleMap().get('height').toString();
                                b = probe.computedStyleMap().get('height').toString();
                            }
                            if (/color$/.test(property)) { a = colour(a); b = colour(b); }
                            if (property === 'box-shadow') {
                                const normalize = value => value.replace(/color\([^)]*\)|rgba?\([^)]*\)/g, colour);
                                a = normalize(a); b = normalize(b);
                            }
                            if (a !== b) differences.push({ property, actual: a, expected: b });
                        }
                        probe.remove(); return differences;
                    }, { css, state, mobile: width < 768 });
                    assert.deepEqual(differences, [], `${width}px ${section}/${title} ${state}`); comparisons++;
                }
                await el.evaluate((e, original) => { if ('checked' in e && original.checked !== undefined) e.checked = original.checked; if ('disabled' in e && original.disabled !== undefined) e.disabled = original.disabled; e.blur(); }, original);
            }
            await page.evaluate(() => {
                const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1; const c = canvas.getContext('2d');
                const colour = value => { c.clearRect(0, 0, 1, 1); c.fillStyle = value; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].join(','); };
                for (const row of document.querySelectorAll('#typography .py-2')) {
                    const [size, weight, hex] = row.querySelector('.sample-note').textContent.split('·').map(s => s.trim());
                    const style = getComputedStyle(row.querySelector('p'));
                    const bounds = size.replace('px', '').split('–').map(Number), actual = parseFloat(style.fontSize);
                    if (actual < bounds[0] || actual > bounds.at(-1) || style.fontWeight !== weight || colour(style.color) !== colour(hex) || !style.fontFamily.includes('Montserrat')) throw Error('Typography note differs: ' + row.textContent);
                }
                for (const card of document.querySelectorAll('.color-card')) {
                    if (colour(getComputedStyle(card.querySelector('.color-swatch')).backgroundColor) !== colour(card.querySelector('.color-code').textContent.trim())) throw Error('Colour swatch differs');
                }
            });
            const layout = await page.evaluate(() => {
                const column = document.querySelector('#name').closest('.col-md-6'), row = column.parentElement;
                return { formRatio: column.getBoundingClientRect().width / row.getBoundingClientRect().width, cards: getComputedStyle(document.querySelector('.guide-button-grid')).gridTemplateColumns.split(' ').length, sizes: getComputedStyle(document.querySelector('.guide-button-size-grid')).gridTemplateColumns.split(' ').length };
            });
            assert.ok(Math.abs(layout.formRatio - (width < 768 ? 1 : .5)) < .01, 'Form breakpoint differs');
            assert.equal(layout.cards, width < 768 ? 1 : 2, 'Component card breakpoint differs');
            assert.equal(layout.sizes, width <= 900 ? 1 : 3, 'Sizing example breakpoint differs');
            const outerPadding = await page.evaluate(() => { const table = document.querySelector('#tables .pmo-data-table'); return [getComputedStyle(table.querySelector('thead th:first-child')).paddingLeft, getComputedStyle(table.querySelector('thead th:last-child')).paddingRight, getComputedStyle(table.querySelector('tbody td:first-child')).paddingLeft, getComputedStyle(table.querySelector('tbody tr:first-child td:last-child')).paddingRight]; });
            assert.deepEqual(outerPadding, ['20px', '20px', '20px', '20px'], 'Table outer padding note differs');
            const structure = await page.evaluate(() => {
                const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
                return { categories: [...document.querySelectorAll('.guide-doc-group > h2')].map(e => e.textContent), duplicateIds: ids.filter((id, i) => ids.indexOf(id) !== i), menu: !!document.querySelector('nav,.guide-doc-nav'), htmlCode: !!document.querySelector('[data-guide-copy="html"]'), states: document.querySelectorAll('[data-guide-table-states] .pmo-table-frame').length, overflow: document.documentElement.scrollWidth > innerWidth };
            });
            assert.deepEqual(structure.categories, ['Overview', 'Layout', 'Content', 'Forms', 'Components']);
            assert.deepEqual(structure.duplicateIds, []); assert.equal(structure.menu, false); assert.equal(structure.htmlCode, false); assert.equal(structure.overflow, false);
        }
        assert.deepEqual(errors, []);
        console.log(JSON.stringify({ notes: schemas.length, widths: [1440, 901, 900, 768, 767, 390], comparisons, passed: true }));
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
