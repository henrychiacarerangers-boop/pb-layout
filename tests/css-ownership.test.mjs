import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const require = createRequire(import.meta.url);
const { audit } = require('../tools/css-audit.cjs');
const results = audit(fileURLToPath(new URL('..', import.meta.url)));

for (const { portal, ownership, redundant } of results) {
    test(`${portal}: CSS responsibilities are separated and provably redundant declarations stay removed`, () => {
        assert.equal(ownership.length, 0, 'Incorrect CSS ownership: ' + JSON.stringify(ownership.slice(0, 5)));
        assert.equal(redundant.length, 0, 'Provably redundant CSS declarations: ' + JSON.stringify(redundant.slice(0, 5)));
    });
}
