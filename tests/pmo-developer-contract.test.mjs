import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const developerStylesheet = readFileSync(new URL('../pmo-developer.css', import.meta.url), 'utf8');
const guide = readFileSync(new URL('../public-mutual-design-brief.html', import.meta.url), 'utf8');
const visualGuide = readFileSync(new URL('../public-mutual-visual-style-guide.html', import.meta.url), 'utf8');
const visualPreviews = readFileSync(new URL('../public-mutual-component-previews.html', import.meta.url), 'utf8');
const platformStylesheets = [
    'PMO/css/styles.css',
    'PMO corporate/css/core.css',
    'UTC/css/styles.css',
    'pmo plus/css/styles.css',
    'Corporate Website/css/styles.css'
].map((path) => [path, readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')]);
const platformEntries = [
    ['PMO/index.html', 'pmo'],
    ['PMO corporate/index.html', 'corporate'],
    ['UTC/index.html', 'utc'],
    ['pmo plus/index.html', 'plus'],
    ['Corporate Website/landing.html', 'website']
].map(([path, platform]) => [path, platform, readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')]);

test('developer stylesheet is a single entry point for the shared Corporate PMO base', () => {
    assert.match(developerStylesheet, /@import url\("PMO corporate\/css\/table-system\.css"\)/);
    assert.match(developerStylesheet, /Bootstrap retains JavaScript ownership/);
});

test('developer stylesheet exposes the complete documented extended component families', () => {
    for (const selector of [
        '.pmo-developer-shell', '.pmo-portal-switcher', '.pmo-view-switcher',
        '.pmo-detail-list', '.pmo-download-badge', '.pmo-wizard-stepper',
        '.pmo-empty-state', '.pmo-support-widget', '.pmo-user-dropdown',
        '.pmo-offcanvas', '.pmo-modal', '.pmo-accordion', '.pmo-analytics-grid',
        '.pmo-promo-rail__viewport', '.pm-platform-marker'
    ]) {
        assert.ok(developerStylesheet.includes(selector), `missing ${selector}`);
    }
});

test('developer guide loads the documented entry point and every component family', () => {
    assert.match(guide, /href="pmo-developer\.css"/);
    assert.match(guide, /bootstrap\.bundle\.min\.js/);

    for (const section of [
        'platforms', 'foundations', 'install', 'navigation', 'actions', 'feedback', 'data',
        'forms', 'tables', 'workflow', 'utilities', 'marketing'
    ]) {
        assert.match(guide, new RegExp(`id="${section}"`), `missing guide section ${section}`);
    }

    for (const contract of [
        'pmo-primary-nav', 'pmo-button--primary', 'pmo-alert--info',
        'pmo-status--success', 'pmo-card', 'pmo-field--error',
        'pmo-data-table', 'pmo-wizard-stepper', 'pmo-offcanvas',
        'pmo-analytics-grid', 'pmo-promo-rail'
    ]) {
        assert.ok(guide.includes(contract), `guide does not demonstrate ${contract}`);
    }
});

test('every Public Mutual platform imports the shared developer stylesheet', () => {
    for (const [path, stylesheet] of platformStylesheets) {
        if (path.startsWith('PMO corporate/')) {
            assert.match(stylesheet, /\.pm-platform-marker\b/, 'Corporate bundle must contain the developer contracts');
        } else {
            assert.match(stylesheet, /@import url\("\.\.\/\.\.\/pmo-developer\.css"\)/, path);
        }
    }

    for (const platform of ['PMO', 'Corporate PMO', 'UTC Connect', 'PMO Plus', 'Corporate Website']) {
        assert.ok(guide.includes(platform), `guide does not document ${platform}`);
    }

    for (const [path, platform, markup] of platformEntries) {
        assert.match(markup, new RegExp(`data-pm-platform="${platform}"`), `${path} has no platform modifier`);
    }
});

test('guide keeps the PAC error contract and Bootstrap overlay semantics accessible', () => {
    assert.match(guide, /aria-describedby="guide-pac-error"/);
    assert.match(guide, /id="guide-pac-error" aria-live="polite"/);
    assert.match(guide, /data-bs-toggle="modal"/);
    assert.match(guide, /data-bs-toggle="offcanvas"/);
    assert.match(guide, /data-bs-toggle="collapse"/);
});

test('visual style guide stays separate from the developer component reference', () => {
    assert.match(visualGuide, /Public Mutual Style Guide/);
    assert.match(visualGuide, /PMO%20corporate\/css\/montserrat\.css/);
    assert.match(visualGuide, /id="stack-title"/);
    assert.match(visualGuide, /Bootstrap 5\.3/);
    assert.match(visualGuide, /Iconoir/);
    assert.doesNotMatch(visualGuide, /pmo-developer\.css/);
    assert.doesNotMatch(visualGuide, /design-tokens\.css/);
    assert.match(visualGuide, /id="typography-title"/);
    assert.match(visualGuide, /id="colour-title"/);
    assert.match(visualGuide, /id="buttons-title"/);
    assert.match(visualPreviews, /pmo-button--primary/);
    assert.match(visualGuide, /id="forms-title"/);
    for (const section of ['feedback-title', 'navigation-title', 'data-title', 'workflow-title', 'overlay-title']) {
        assert.match(visualGuide, new RegExp(`id="${section}"`), `missing visual guide section ${section}`);
    }
    assert.match(visualGuide, /#D3112B/);
    assert.match(visualPreviews, /aria-invalid="true"/);
    assert.match(visualPreviews, /aria-current="page"/);
    assert.doesNotMatch(visualGuide, /href="pmo-developer\.css"/);
    assert.doesNotMatch(visualGuide, /guide-code/);
    assert.doesNotMatch(visualGuide, /bootstrap\.min\.css/);
    assert.doesNotMatch(visualGuide, /ui-monospace/);
    assert.match(guide, /href="public-mutual-visual-style-guide\.html"/);
});

test('visual previews use the Top-Up production stylesheet order without component overrides', () => {
    const topUp = readFileSync(new URL('../PMO corporate/unit-trust/top_up.html', import.meta.url), 'utf8');
    const cssFiles = html => [...html.matchAll(/href="([^"]+\.css)"/g)].map(match => match[1].split('/').pop());
    assert.deepEqual(cssFiles(visualPreviews), cssFiles(topUp));
    const localStyles = visualPreviews.match(/<style>([\s\S]*?)<\/style>/)[1];
    assert.doesNotMatch(localStyles, /\.pmo-(?!app-shell)|\.form-control|\.btn|\.step/);
    assert.match(visualPreviews, /<body class="pmo-app-shell" data-pmo-shell="true"/);
    assert.match(visualPreviews, /class="modal pmo-modal[^"]*"[^>]*>[\s]*<div class="modal-dialog m-0"><div class="modal-content">/);
    for (const family of ['buttons', 'forms', 'feedback', 'cards', 'tables', 'workflow', 'navigation', 'overlay']) {
        assert.ok(visualGuide.includes('public-mutual-component-previews.html#' + family));
        assert.ok(visualPreviews.includes('id="' + family + '"'));
    }
    assert.match(visualPreviews, /pmo-wizard-step active/);
    assert.match(visualPreviews, /Investment Details/);
    assert.match(visualPreviews, /aria-current="step"/);
});
