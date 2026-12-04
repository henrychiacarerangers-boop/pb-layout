import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('..', import.meta.url));
const portals = ['PMO corporate', 'PMO', 'UTC', 'pmo plus', 'Corporate Website'];
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : []);
const local = (portal, name) => resolve(root, portal, 'css', name);

for (const portal of portals) {
    test(`${portal}: explicit CSS layers use only the website's own CSS directory`, () => {
        for (const page of walk(join(root, portal))) {
            const links = [...readFileSync(page, 'utf8').matchAll(/<link\b[^>]*>/g)]
                .map(m => m[0]).filter(t => /rel=["']stylesheet["']/.test(t))
                .map(t => resolve(dirname(page), decodeURI(t.match(/href=["']([^"']+)/)[1].split('?')[0])));
            const pageName = relative(join(root, portal), page);
            const layout = portal === 'PMO corporate' ? (/^(?:unit-trust|eop|analytics)[/]/.test(pageName) ? 'after-login.css' : 'before-login.css') : (pageName.includes('/') ? 'after-login.css' : 'before-login.css');
            if (portal === 'PMO corporate') {
                assert.deepEqual(links.map(p => basename(p)), ['bootstrap.min.css', 'montserrat.css', 'iconoir.css', 'master-pmb-style.css', layout], page);
                for (const css of links) assert.ok(existsSync(css), `Missing CSS: ${css}`);
                assert.equal(links[3], local(portal, 'master-pmb-style.css'));
                assert.equal(links[4], local(portal, layout));
                continue;
            }
            assert.deepEqual(links.map(p => basename(p)), ['bootstrap.min.css', 'montserrat.css', 'iconoir.css', 'design.css', layout, 'core.css'], page);
            assert.equal(links[3], local(portal, 'design.css'), page);
            assert.equal(links[5], local(portal, 'core.css'), page);
            assert.equal(links[4], resolve(root, portal, 'css', layout), page);
            for (const css of links) {
                assert.ok(existsSync(css), `Missing CSS: ${css}`);
                if (!/bootstrap|montserrat|iconoir/.test(basename(css))) {
                    assert.doesNotMatch(readFileSync(css, 'utf8'), /@import\s/, `Nested dependency: ${css}`);
                }
            }
            assert.doesNotMatch(readFileSync(links[4], 'utf8'), /--(?:brand-navy|brand-primary|font-family-base|radius-control)\s*:/, `Shared token fork: ${page}`);
            assert.doesNotMatch(readFileSync(links[4], 'utf8'), /^\.(?:btn|pmo-button|form-control)\s*\{/m, `Shared component fork: ${page}`);
        }
        for (const name of portal === 'PMO corporate' ? ['master-pmb-style.css'] : ['design.css', 'core.css']) {
            assert.ok(existsSync(local(portal, name)), `Missing local source: ${portal}/${name}`);
        }
    });
}
