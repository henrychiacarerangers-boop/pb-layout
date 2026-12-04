import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import test from 'node:test';

const root = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(new URL('../tools/package.json', import.meta.url));
const css = require('css-tree');
const read = name => readFileSync(join(root, name), 'utf8');
const master = read('Master style/css/master-pmb-style.css');
const foundation = read('PMO corporate/css/master-pmb-style.css');
const layouts = ['before-login.css', 'after-login.css'].map(name => read('PMO corporate/css/' + name));
const tokens = source => new Map([...source.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+)/g)].map(m => [m[1], m[2].trim()]));
const walk = directory => readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? walk(join(directory, entry.name)) : [join(directory, entry.name)]);
const projectFiles = walk(join(root, 'PMO corporate')).filter(p => /\.(css|html|js)$/.test(p) && !/(?:bootstrap(?:\.bundle)?\.min|iconoir|montserrat)\.(?:css|js)$/.test(p));

test('Corporate foundations retain every authoritative Master token and value', () => {
    const digest = createHash('sha256').update(readFileSync(join(root, 'Master style/css/master-pmb-style.css'))).digest('hex');
    assert.equal(digest, 'a46c22106162db1ea650f54a094dcfcf439e993fbf71b0e891de30f71db9e574', 'Portal customisation must not modify Master CSS');
    assert.equal(foundation, master, 'The local foundation must be an exact copy of Master');
    const actual = tokens(foundation);
    for (const [name, value] of tokens(master)) assert.equal(actual.get(name), value, name);
});

test('custom table components stay in the two exclusive login entries and share one contract', () => {
    assert.doesNotMatch(master, /[.]pmo-data-table/);
    const blocks = layouts.map(source => source.slice(source.indexOf('/* --------------------------------------------------------------------------\n   PORTAL TABLE COMPONENT')));
    assert.ok(blocks[0].includes('.pmo-data-table'), 'Missing local table component');
    const normalized = blocks.map(block => css.generate(css.parse(block)));
    assert.equal(normalized[0], normalized[1], 'Before/after login table components must agree');
});

test('business layouts do not redefine Master utility presets or foundation tokens', () => {
    const utilities = source => {
        const result = new Map();
        const ast = css.parse(source, { parseValue: false, parseCustomProperty: false });
        css.walk(ast, { visit: 'Rule', enter(rule) {
            const selector = css.generate(rule.prelude);
            if (!/^\.[\w-]+$/.test(selector)) return;
            result.set(selector, rule.block.children.toArray().filter(n => n.type === 'Declaration').map(n => [n.property, css.generate(n.value)]));
        } });
        return result;
    };
    const expected = utilities(master.slice(master.indexOf('/* 9.1 Colour utilities */')));
    for (const layout of layouts) {
        const ast = css.parse(layout, { parseValue: false, parseCustomProperty: false });
        css.walk(ast, { visit: 'Declaration', enter(declaration) {
            assert.ok(!tokens(master).has(declaration.property), 'Duplicate Master token: ' + declaration.property);
        } });
        for (const rule of ast.children.toArray().filter(n => n.type === 'Rule')) {
            for (const selector of rule.prelude.children.toArray()) {
                const name = css.generate(selector);
                assert.ok(!expected.has(name), 'Duplicate Master utility: ' + name);
            }
        }
    }
});

test('Corporate styles parse, and obsolete palette literals cannot return in static or generated states', () => {
    for (const file of projectFiles) {
        const source = readFileSync(file, 'utf8');
        assert.doesNotMatch(source, /#(?:d3112b|58595b|5f6f86|12a833|15803d|198754)\b|rgba?\(\s*211\s*,\s*17\s*,\s*43\b/i, file);
        if (file.endsWith('.css')) css.parse(source, { parseValue: false, parseCustomProperty: false, onParseError(error) { throw new Error(file + ': ' + error.message); } });
    }
});

test('HTML and generated markup use Master typography and shape classes', () => {
    for (const file of projectFiles.filter(p => /\.(?:html|js)$/.test(p))) {
        const source = readFileSync(file, 'utf8');
        assert.doesNotMatch(source, /\b(?:fs-(?:[1-9]|10)|fw-(?:normal|medium|semibold|bold)|rounded-(?:3|4|pill)|pmo-color-d3112b(?:-variant)?)\b/, file);
    }
});

test('every Corporate page uses the shared Master tooltip controller', () => {
    let hints = 0;
    for (const file of projectFiles.filter(p => p.endsWith('.html'))) {
        const source = readFileSync(file, 'utf8');
        assert.match(source, /js[/]pmo-tooltips[.]js["'] defer/);
        assert.doesNotMatch(source, /data-bs-toggle=["'](?:tooltip|popover)["']|\stitle\s*=/);
        hints += [...source.matchAll(/\bdata-pmo-tooltip=/g)].length;
    }
    assert.equal(hints, 182, 'All existing native, tooltip and popover hints remain represented');
});
