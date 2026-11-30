import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html = readFileSync(new URL('../PMO corporate/eop/authorise_detail.html', import.meta.url), 'utf8');
const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(x => x[1].includes('const DEMO_PAC'))[1];

function setup(action) {
    const elements = new Map();
    for (const [, id] of html.matchAll(/id="([^"]+)"/g)) {
        const classes = new Set(id === 'eopAuthDoneSection' ? ['d-none'] : []);
        const content = html.match(new RegExp('<[^>]+id="' + id + '"[^>]*>([^<]*)'))?.[1]?.trim() || '';
        elements.set(id, { textContent: content, value: '', checked: false, style: {}, focus() {},
            classList: { add: x => classes.add(x), remove: x => classes.delete(x), contains: x => classes.has(x) },
            addEventListener(event, fn) { this[event] = fn; } });
    }
    vm.runInNewContext(script, { URLSearchParams,
        document: { getElementById: id => elements.get(id) ?? null, querySelectorAll: () => [],
            addEventListener: (event, fn) => fn() },
        window: { location: { search: `?ref=RC00000000000124&ch=salary&focus=${action}` }, scrollTo() {} } });
    return elements;
}

test('Authorise detail populates request and summary after header fields are removed', () => {
    const elements = setup('approve');
    assert.equal(elements.get('eopAuthDetailRef').textContent, 'RC00000000000124');
    assert.equal(elements.get('eopAuthDetailAmount').textContent, 'MYR 42,500.00');
});

test('Confirm completes approval and rejection', () => {
    for (const [action, title] of [['approve', 'Contribution Approved'], ['reject', 'Contribution Rejected']]) {
        const elements = setup(action);
        elements.get('eopAuthDetailBtnConfirm').click();
        assert.equal(elements.get('eopAuthDoneSection').classList.contains('d-none'), false);
        assert.equal(elements.get('eopAuthDoneTitle').textContent, title);
    }
});

test('Approval still requires valid PAC and agreed terms', () => {
    const elements = setup('approve');
    const confirm = elements.get('eopAuthDetailBtnConfirm');
    elements.get('eopAuthPacInput').value = 'wrong';
    confirm.click();
    assert.equal(elements.get('eopAuthDoneSection').classList.contains('d-none'), true);
    elements.get('eopAuthBtnRequestPac').click();
    elements.get('eopAuthTermsCheckbox').checked = false;
    confirm.click();
    assert.equal(elements.get('eopAuthDoneSection').classList.contains('d-none'), true);
});
