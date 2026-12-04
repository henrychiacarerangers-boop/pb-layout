import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve, basename, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const workspace = resolve(process.env.CORPORATE_CSS_ROOT || fileURLToPath(new URL('..', import.meta.url)));
const portal = join(workspace, 'PMO corporate');
const walk = (directory, extension = '.html') => readdirSync(directory, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(directory, e.name), extension) : e.name.endsWith(extension) ? [join(directory, e.name)] : []);
const pages = walk(portal);
const stylesheets = html => [...html.matchAll(/<link\b[^>]*>/g)].map(m => m[0]).filter(t => /rel=["']stylesheet["']/.test(t)).map(t => t.match(/href=["']([^"']+)/)[1]);
const vendors = ['bootstrap.min.css', 'montserrat.css', 'iconoir.css'];

test('every Corporate page uses exactly one of the two business stylesheets', () => {
    assert.ok(pages.length >= 28);
    for (const page of pages) {
        const links = stylesheets(readFileSync(page, 'utf8'));
        assert.deepEqual(links.map(link => basename(link)), [...vendors, 'master-pmb-style.css', /^(?:unit-trust|eop|analytics)[/]/.test(relative(portal, page)) ? 'after-login.css' : 'before-login.css'], relative(portal, page));
        assert.equal(links.length, new Set(links).size);
        for (const link of links) assert.ok(existsSync(resolve(dirname(page), link)), 'Missing CSS: ' + link);
    }
});

test('Master foundations are defined once outside the business layouts', () => {
    for (const name of ['master-pmb-style.css', 'before-login.css', 'after-login.css']) {
        const css = readFileSync(join(portal, 'css', name), 'utf8');
        assert.doesNotMatch(css, /@import\s/);
        if (name === 'master-pmb-style.css') assert.match(css, /--brand-navy\s*:/);
        else assert.doesNotMatch(css, /--brand-navy\s*:/);
        if (name === 'after-login.css') assert.match(css, /\.pmo-button\s*\{/);
        if (name === 'before-login.css') assert.match(css, /\.btn\s*\{/);
    }
});

test('only Master, two business layouts and vendor dependencies remain', () => {
    const expected = [...vendors, 'master-pmb-style.css', 'before-login.css', 'after-login.css'].sort();
    assert.deepEqual(walk(join(portal, 'css'), '.css').map(p => relative(join(portal, 'css'), p)).sort(), expected);
    const sharedCore = readFileSync(join(portal, 'css/after-login.css'), 'utf8');
    assert.match(sharedCore, /\.pmo-data-table\b/);
    assert.doesNotMatch(sharedCore, /@import\s/);
});

test('no production HTML still links to the removed CSS layers', () => {
    for (const page of pages) {
        for (const link of stylesheets(readFileSync(page, 'utf8'))) {
            assert.doesNotMatch(link, /css\/(?:app|auth|shared)\//);
            assert.doesNotMatch(link, /css\/(?:design|core|table-system)\.css$/);
        }
    }
});
