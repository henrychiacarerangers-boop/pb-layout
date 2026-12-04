(function () {
    'use strict';

    const selector = '[data-pmo-tooltip]';
    const instances = new WeakMap();
    let activeTarget;
    const escape = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

    function content(target) {
        const title = target.getAttribute('data-pmo-tooltip-text') || '';
        const detail = target.getAttribute('data-pmo-tooltip-content') || '';
        const html = target.getAttribute('data-pmo-tooltip-html') === 'true';
        if (!detail) return html ? title : escape(title);
        return (title ? '<strong>' + escape(title) + '</strong><br>' : '') + (html ? detail : escape(detail));
    }

    function alignArrow(target) {
        const id = target?.getAttribute('aria-describedby');
        const tip = id && document.getElementById(id);
        if (!tip) return;
        const trigger = target.getBoundingClientRect();
        const box = tip.getBoundingClientRect();
        const left = Math.max(12, Math.min(box.width - 12, trigger.left + trigger.width / 2 - box.left));
        tip.style.setProperty('--pmo-tooltip-arrow-left', left + 'px');
    }

    function initialize(root = document) {
        if (!window.bootstrap?.Tooltip) return;
        const targets = [...root.querySelectorAll(selector)];
        if (root.matches?.(selector)) targets.unshift(root);
        targets.forEach(target => {
            if (instances.has(target) || !content(target)) return;
            const instance = new bootstrap.Tooltip(target, {
                title: () => content(target),
                html: true,
                sanitize: true,
                trigger: 'hover focus',
                animation: false,
                placement: 'top',
                fallbackPlacements: ['bottom'],
                offset: [0, 10],
                container: document.body,
                template: '<div class="tooltip info-tooltip-box pmo-master-tooltip" role="tooltip"><div class="tooltip-inner"></div></div>',
                popperConfig: config => ({
                    ...config,
                    strategy: 'fixed',
                    modifiers: [...config.modifiers,
                        { name: 'preventOverflow', options: { padding: 12, altAxis: true } },
                        { name: 'flip', options: { padding: 12, fallbackPlacements: ['bottom'] } }
                    ]
                })
            });
            instances.set(target, instance);
            target.addEventListener('show.bs.tooltip', () => {
                if (activeTarget && activeTarget !== target) instances.get(activeTarget)?.hide();
                activeTarget = target;
            });
            target.addEventListener('shown.bs.tooltip', () => requestAnimationFrame(() => alignArrow(target)));
            target.addEventListener('hidden.bs.tooltip', () => { if (activeTarget === target) activeTarget = undefined; });
            target.addEventListener('keydown', event => {
                if (event.key === 'Escape') instance.hide();
                if (['Enter', ' '].includes(event.key) && !target.matches('a,button,input,select,textarea')) {
                    event.preventDefault();
                    instance.toggle();
                }
            });
            let touchWasOpen = false;
            target.addEventListener('pointerdown', event => {
                if (event.pointerType !== 'mouse') touchWasOpen = !!target.getAttribute('aria-describedby');
            });
            target.addEventListener('pointerup', event => {
                if (event.pointerType !== 'mouse' && !target.matches('a,button,input,select,textarea')) {
                    if (touchWasOpen) instance.hide();
                    else instance.show();
                }
            });
        });
    }

    function start() {
        initialize();
        new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
            if (node.nodeType === Node.ELEMENT_NODE && !node.matches('.pmo-master-tooltip')) initialize(node);
        }))).observe(document.body, { childList: true, subtree: true });
    }

    document.addEventListener('keydown', event => { if (event.key === 'Escape') instances.get(activeTarget)?.hide(); });
    document.addEventListener('scroll', () => { if (activeTarget) requestAnimationFrame(() => alignArrow(activeTarget)); }, true);
    window.addEventListener('resize', () => { if (activeTarget) requestAnimationFrame(() => alignArrow(activeTarget)); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})();
