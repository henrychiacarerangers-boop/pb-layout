import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../PMO corporate/eop/payment_detail.html', import.meta.url), 'utf8');
const source = readFileSync(new URL('../PMO corporate/js/app/eop-pages.js', import.meta.url), 'utf8');

test('Payment sample and receipt are populated without executing JavaScript', () => {
    for (const id of ['eopPayDetailRef', 'eopPayOkBatches']) {
        assert.match(html, new RegExp('id="' + id + '"[^>]*>\\s*RC00000000000124'));
    }
    for (const id of ['eopPayDetailAmount', 'eopPayOkAmount']) {
        assert.match(html, new RegExp('id="' + id + '"[^>]*>\\s*MYR 42,500.00'));
    }
    assert.doesNotMatch(source, /FileReader|fetch\(|XMLHttpRequest|URLSearchParams|const BATCH|EMPLOYEE_DATA|DEFAULT_SALARY|createObjectURL/);
});

test('Account Type and bank controls have unique IDs and bank names as values', () => {
    const ids = [...html.matchAll(/id="([^"]+)"/g)].map(x => x[1]);
    assert.equal(new Set(ids).size, ids.length);
    const bank = html.match(/<select[^>]+id="eopPayBankSelect"[^>]*>([\s\S]*?)<\/select>/)?.[1];
    assert.ok(bank);
    for (const [, value, label] of bank.matchAll(/<option value="([^"]+)"[^>]*>([^<]+)<\/option>/g)) assert.equal(value, label.trim());
});
