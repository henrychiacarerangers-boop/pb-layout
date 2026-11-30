import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../PMO corporate/unit-trust/statements.html', import.meta.url), 'utf8');
const fundReportsPanel = html.match(/<div class="tab-pane fade" id="fundreports"[\s\S]*?(?=<!-- PRS Tab -->)/)?.[0] ?? '';

test('Fund Reports has an interactive fund selector and visible language PDF download buttons', () => {
    assert.match(fundReportsPanel, /id="utFundReportSelect"/);
    assert.match(fundReportsPanel, /data-keep-download-column/);
    assert.match(fundReportsPanel, />\s*English\s*<\/th>/);
    assert.match(fundReportsPanel, />\s*Bahasa\s+Malaysia\s*<\/th>/);
    assert.match(fundReportsPanel, />\s*Mandarin\s*<\/th>/);
    assert.match(fundReportsPanel, /iconoir-download/);
});
