// Read-only AST audit. Install developer dependencies with: npm --prefix tools ci --ignore-scripts
// CSS_TREE_MODULE can optionally select a different installed css-tree module.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const css = require(process.env.CSS_TREE_MODULE || 'css-tree');
const portals = ['PMO corporate', 'PMO', 'UTC', 'pmo plus', 'Corporate Website'];
const gen=n=>css.generate(n);
const parse=s=>css.parse(s,{positions:true,parseValue:false,parseCustomProperty:false,onParseError:e=>{throw e}});
const array=list=>list.toArray();
const foundationNames=/^(?:text-|bg-|border(?:-|$)|rounded(?:-|$)|shadow(?:-|$)|icon-size-|cursor-pointer$|hover-text-|fs-|fw-|lh-|font-|small$|form-text$|subtitle$|card-subtitle-text$|pac-info-text$)/;
const componentNames=/(?:^|-)btn(?:-|$)|(?:^|-)card(?:-|$)|(?:^|-)footer(?:-|$)|^(?:form-|input-group|pac-|badge(?:-|$)|alert(?:-|$)|status(?:-|$)|terms-box$|completed-note|step(?:per|-|$)|table(?:-|$)|mini-table$|custom-table|gateway-|view-tab|top-tab|top-link-item|top-social|top-nav$|header-utility|language-dropdown|dropdown-menu-lang|link-item$|inline-link-item|copyright-text$|bottom-links$|store-download-btn$|app-store-badge|pmo-(?:button|field|alert|status|table|data-table|row|promo-rail|analytics|security|modal|offcanvas|accordion|wizard|detail-list|download-badge|subnav)|whats-new|filter-section-title$|accordion-|vanguard-disclosures$)/;
function simpleClass(selector){const nodes=array(selector.children);return nodes.length===1&&nodes[0].type==='ClassSelector'?nodes[0].name:null}
function foundationSelector(selector){
 const nodes=array(selector.children);
 if(nodes.length===1&&nodes[0].type==='PseudoClassSelector'&&nodes[0].name==='root')return true;
 if(nodes[0]?.type==='TypeSelector'&&/^(?:html|body|h[1-6]|p|li|small)$/.test(nodes[0].name)&&nodes.slice(1).every(n=>n.type==='PseudoClassSelector'&&n.name==='where'))return true;
 if(nodes[0]?.type==='TypeSelector'&&['body','html'].includes(nodes[0].name)&&nodes.every(n=>['TypeSelector','ClassSelector'].includes(n.type)))return true;
 return nodes[0]?.type==='ClassSelector'&&foundationNames.test(nodes[0].name)&&nodes.every(n=>['ClassSelector','PseudoClassSelector','PseudoElementSelector'].includes(n.type));
}
function isFoundation(rule){return rule.type==='Rule'&&array(rule.prelude.children).every(foundationSelector)}
function isComponent(rule){let found=false;css.walk(rule.prelude,n=>{if(n.type==='ClassSelector'&&componentNames.test(n.name)||n.type==='IdSelector'&&n.name==='scroll-container-merged')found=true});return found}
function safeLater(declaration){
 const property=declaration.property;
 if(property.startsWith('--'))return true;
 if(['display','position','all'].includes(property))return false;
 try{
  if(!css.lexer.getProperty(property))return false;
  const value=css.parse(gen(declaration.value),{context:'value'});
  let variable=false,portable=true;
  css.walk(value,n=>{if(n.type==='Function'){if(n.name.toLowerCase()==='var')variable=true;else if(!['rgb','rgba','hsl','hsla'].includes(n.name.toLowerCase()))portable=false}if(n.type==='Identifier'&&['revert','revert-layer'].includes(n.name))portable=false});
  // A valid var() declaration is parsed before substitution. Invalid computed values
  // do not fall back to an earlier declaration, so the earlier value cannot win.
  return variable||portable&&!!css.lexer.matchProperty(property,value).matched;
 }catch{return false}
}

function selectorDomain(rule) {
    const copy = css.clone(rule.prelude);
    let domain = '';
    copy.children.forEach(selector => selector.children.forEach((node, item) => {
        if (node.type !== 'PseudoClassSelector' || node.name !== 'where') return;
        const text = gen(node);
        if (text === ':where(.pmo-auth-shell,.pmo-auth-shell *)') { domain = 'auth'; selector.children.remove(item); }
        if (text === ':where([data-pmo-shell],[data-pmo-shell] *)') { domain = 'app'; selector.children.remove(item); }
    }));
    return { selector: gen(copy), domain };
}
function redundantDeclarations(chain) {
    const seen = new Map();
    const duplicates = [];
    function inspect(node, filename, context = []) {
        const list = node.type === 'StyleSheet' ? node.children : node.block?.children;
        if (!list) return;
        for (const child of array(list).reverse()) {
            if (child.type === 'Atrule' && child.block && !/keyframes$/i.test(child.name)) {
                inspect(child, filename, [...context, '@' + child.name + ' ' + (child.prelude ? gen(child.prelude) : '')]);
            } else if (child.type === 'Rule') {
                const { selector, domain } = selectorDomain(child);
                const key = JSON.stringify([context, selector]);
                const domains = seen.get(key) || new Map();
                const properties = domains.get(domain) || new Map();
                for (const declaration of array(child.block.children).reverse()) {
                    if (declaration.type !== 'Declaration') continue;
                    const property = declaration.property + '|' + !!declaration.important;
                    const value = gen(declaration.value);
                    const later = [properties, domains.get('')].filter(Boolean);
                    if (later.some(map => map.get(property)?.values.has(value) || map.get(property)?.safe)) {
                        duplicates.push({ file: filename, line: declaration.loc?.start.line, selector: gen(child.prelude), property: declaration.property, value, context });
                    } else {
                        if (!properties.has(property)) properties.set(property, { values: new Set(), safe: false });
                        properties.get(property).values.add(value);
                        properties.get(property).safe ||= safeLater(declaration);
                    }
                }
                domains.set(domain, properties); seen.set(key, domains);
            }
        }
    }
    for (const { ast, name } of [...chain].reverse()) inspect(ast, name);
    return duplicates;
}
function selfTest() {
    const check = source => redundantDeclarations([{ name: 'fixture.css', ast: parse(source) }]);
    assert.equal(check('.x{color:red}.x{color:red}').length, 1);
    assert.equal(check('.x{font-size:12px}.x{font-size:14px}').length, 1);
    assert.equal(check('.x{color:red}.x{color:var(--missing)}').length, 1);
    assert.equal(check('.x{display:block;display:grid}').length, 0, 'Keep capability fallbacks');
    assert.equal(check('.x{color:red;color:color(display-p3 1 0 0)}').length, 0, 'Keep newer color syntax fallbacks');
    assert.equal(check('.x{margin:10px;margin-left:4px}').length, 0, 'Do not collapse shorthand/longhand relationships');
    assert.equal(check('.x{color:red}@media(max-width:600px){.x{color:blue}}').length, 0, 'Keep independent conditions');
    assert.equal(check('.x{color:red!important;color:blue}').length, 0, 'Preserve importance levels');
    assert.equal(check('.x:where(.pmo-auth-shell,.pmo-auth-shell *){color:red}.x{color:blue}').length, 1);
    assert.equal(check('.x{color:red}.x:where(.pmo-auth-shell,.pmo-auth-shell *){color:blue}').length, 0, 'A restricted later rule cannot replace a global earlier rule');
    console.log('10 CSS parser/cascade safety checks passed.');
}
function audit(root, selectedPortals = portals) {
    const results = [];
    for (const portal of selectedPortals) {
        const directory = path.join(root, portal, 'css');
        if (portal === 'PMO corporate') {
            const master = parse(fs.readFileSync(path.join(directory, 'master-pmb-style.css'), 'utf8'));
            const masterTokens = new Set();
            css.walk(master, { visit: 'Declaration', enter(node) {
                if (node.property.startsWith('--')) masterTokens.add(node.property);
            } });
            const ownership = [], redundant = [];
            for (const name of ['before-login.css', 'after-login.css']) {
                const ast = parse(fs.readFileSync(path.join(directory, name), 'utf8'));
                css.walk(ast, { visit: 'Declaration', enter(node) {
                    if (masterTokens.has(node.property)) ownership.push({ file: name, line: node.loc.start.line, reason: 'Master foundation token redefined: ' + node.property });
                } });
                redundant.push(...redundantDeclarations([{ name, ast }]).map(issue => ({ ...issue, entry: name })));
            }
            results.push({ portal, ownership, redundant });
            continue;
        }
        const sheets = Object.fromEntries(['design.css', 'before-login.css', 'after-login.css', 'core.css']
            .filter(name => fs.existsSync(path.join(directory, name)))
            .map(name => [name, { name, ast: parse(fs.readFileSync(path.join(directory, name), 'utf8')) }]));
        const ownership = [];
        css.walk(sheets['design.css'].ast, { visit: 'Rule', enter(rule) {
            if (!isFoundation(rule)) ownership.push({ file: 'design.css', line: rule.loc.start.line, selector: gen(rule.prelude), reason: 'Component definition in foundation' });
        } });
        for (const name of ['before-login.css', 'after-login.css']) {
            if (!sheets[name]) continue;
            css.walk(sheets[name].ast, { visit: 'Rule', enter(rule) {
                if (rule.prelude.type === 'SelectorList' && isComponent(rule)) ownership.push({ file: name, line: rule.loc.start.line, selector: gen(rule.prelude), reason: 'Component definition in page layout' });
            } });
        }
        const redundant = [];
        for (const layout of ['before-login.css', 'after-login.css'].filter(name => sheets[name])) {
            redundant.push(...redundantDeclarations([sheets['design.css'], sheets[layout], sheets['core.css']]).map(issue => ({ ...issue, entry: layout })));
        }
        results.push({ portal, ownership, redundant });
    }
    return results;
}
if (require.main === module) {
    if (process.argv.includes('--self-test')) selfTest();
    else {
        const arg = process.argv.indexOf('--root');
        const root = arg < 0 ? path.resolve(__dirname, '..') : path.resolve(process.argv[arg + 1]);
        const portalArg = process.argv.indexOf('--portal');
        const selected = portalArg < 0 ? portals : [process.argv[portalArg + 1]];
        const results = audit(root, selected);
        console.log(JSON.stringify(results.map(({ portal, ownership, redundant }) => ({ portal, ownershipIssues: ownership.length, redundantDeclarations: redundant.length, examples: [...ownership, ...redundant].slice(0, 8) })), null, 2));
        process.exitCode = results.some(result => result.ownership.length || result.redundant.length) ? 1 : 0;
    }
}
module.exports = { audit, redundantDeclarations, safeLater, isFoundation };
