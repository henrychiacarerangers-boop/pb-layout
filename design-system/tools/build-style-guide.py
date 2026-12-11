"""Build static index.html from component examples; standard library only.
Run: python3 design-system/tools/build-style-guide.py
"""
from html.parser import HTMLParser
from html import escape
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
VOID = {'area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'}
class Node:
    def __init__(self, tag='', attrs=(), parent=None):
        self.tag, self.attrs, self.parent, self.children = tag, dict(attrs), parent, []
    def render(self):
        attrs = ''.join(' '+k+(('="'+escape(v, quote=True)+'"') if v is not None else '') for k,v in self.attrs.items())
        inner = ''.join(c.render() if isinstance(c,Node) else c for c in self.children)
        return '<'+self.tag+attrs+'>'+('' if self.tag in VOID else inner+'</'+self.tag+'>')
    def find(self, tag):
        if self.tag == tag: return self
        for c in self.children:
            if isinstance(c,Node):
                result = c.find(tag)
                if result: return result
class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.root=Node('document'); self.current=self.root
    def handle_starttag(self, tag, attrs):
        n=Node(tag,attrs,self.current);self.current.children.append(n)
        if tag not in VOID:self.current=n
    def handle_endtag(self, tag):
        n=self.current
        while n.parent:
            if n.tag==tag:self.current=n.parent;return
            n=n.parent
    def handle_data(self,s):self.current.children.append(s)
    def handle_entityref(self,s):self.handle_data('&'+s+';')
    def handle_charref(self,s):self.handle_data('&#'+s+';')
    def handle_comment(self,s):self.handle_data('<!--'+s+'-->')

def clean_code(node):
    """Exclude documentation-only wrappers; use existing Bootstrap layout utilities."""
    p=Parser();p.feed(node.render());n=p.root.children[0]
    def visit(x):
        classes=x.attrs.get('class','').split()
        if 'preview-grid' in classes:
            classes.remove('preview-grid');classes += ['row','row-cols-1','row-cols-md-2','g-4']
            for child in x.children:
                if isinstance(child,Node):child.attrs['class']=(child.attrs.get('class','')+' col').strip()
        if 'preview-row' in classes:
            classes.remove('preview-row');classes += ['d-flex','flex-wrap','align-items-center','gap-3']
        classes=[c for c in classes if c!='preview-panel']
        if classes:x.attrs['class']=' '.join(classes)
        else:x.attrs.pop('class',None)
        for c in x.children:
            if isinstance(c,Node):visit(c)
    visit(n)
    return n.render()

def pretty(code):
    # Whitespace between tags is intentional formatting, never generated at runtime.
    return re.sub(r'>\s*<','>\n<',code).strip()

sections=[]; sample_index=0
NAMES=[('tokens','01 · Tokens & Density'),('base','02 · Base & Reset'),('layout','03 · Layout & Navigation'),('buttons','04 · Buttons & Tooltip'),('form','05 · Form'),('card','06 · Card'),('table','07 · Table & Empty State'),('badge','08 · Badge'),('alert','09 · Alert & Toast'),('modal','10 · Modal & Drawer'),('dropdown','11 · Dropdown'),('tabs','12 · Tabs & Accordion'),('pagination','13 · Pagination & Loading')]
SOURCES={'buttons':['buttons','tooltip'],'table':['table','empty'],'alert':['alert','toast'],'modal':['modal','drawer','search'],'pagination':['pagination','loading']}

for key,title in NAMES:
    main=Node('main')
    for filename in SOURCES.get(key,[key]):
        parser=Parser();parser.feed((ROOT/'examples/components'/f'{filename}.html').read_text())
        main.children += parser.root.find('main').children
    content=[]
    modal_nodes=[x for x in main.children if isinstance(x,Node) and any(c in x.attrs.get('class','').split() for c in ['modal','offcanvas','toast-container'])]
    search_nodes=[x for x in main.children if isinstance(x,Node) and 'pmb-search-modal' in x.attrs.get('class','').split()]
    for n in main.children:
        if not isinstance(n,Node):continue
        if n.tag in ['nav','h1'] or n in modal_nodes or n in search_nodes:continue
        if n.tag=='p':content.append(n.render());continue
        sample_index+=1
        label=n.find('h2')
        label_text=re.sub('<[^>]+>','',label.render()) if label else title+' example'
        snippet=clean_code(n)
        for target in re.findall(r'data-bs-target="#([^"]+)"',snippet):
            payload=next((x for x in modal_nodes if x.attrs.get('id')==target),None)
            if payload: snippet+='\n'+payload.render()
        if 'data-pmb-search-open' in snippet and search_nodes: snippet+='\n'+search_nodes[0].render()
        for target in re.findall(r'data-pmb-toast-open="([^"]+)"',snippet):
            payload=next((x for x in modal_nodes if target in x.render()),None)
            if payload: snippet+='\n'+payload.render()
        # Bootstrap focus requires dialogs outside details/disclosure elements.
        live=n.render()
        sid=f'pmb-code-{sample_index}'
        dependencies={'layout':'Optional PMB shell. Load css/patterns/navigation-shell.css, Bootstrap JS and the example navigation controller.', 'dropdown':'Requires Bootstrap JS. Use buttons for actions and links for destinations.', 'tabs':'Requires Bootstrap JS for tab and accordion state.', 'alert':'Live Toast requires Bootstrap JS and js/guide-demos.js; static Alert needs CSS only.', 'modal':'Requires vendor/bootstrap.bundle.min.js. Search example also needs js/search-example.js.','pagination':'Interactive demo requires js/pagination-example.js; application data and routing are separate.','search':'Requires js/search-example.js for this static component-search example.','buttons':'Hover, keyboard focus and tap; Tooltip tap/Escape support uses js/style-guide.js.','loading':'Static busy states; your application controls requests and completion.'}.get(key,'Requires Bootstrap CSS and css/design-system.css. Wrap components in .ds-components.')
        if key=='buttons':
            dependencies = 'Requires css/design-system.css. Inspect hover/focus/active directly; busy state is static.'
            if 'pmb-tooltip' in snippet: dependencies = 'Tooltip: CSS supports hover/focus; js/style-guide.js adds tap and Escape behaviour.'
        if key=='pagination' and 'example-pagination' not in snippet:
            dependencies = 'CSS only. The application controls busy flags, requests and completion.'
        if key=='modal' and 'data-pmb-search-open' in snippet:
            dependencies = 'Search demo requires js/search-example.js; result links are static.'
        content.append(f'''<div class="pmb-guide-example" data-pmb-example="{key}">
<div class="pmb-guide-preview">{live}</div>
<div class="pmb-guide-code-tools"><span class="font-caption">{escape(dependencies)}</span><button type="button" class="pmb-button pmb-button--secondary" data-pmb-copy="{sid}" aria-label="Copy {escape(label_text,quote=True)} HTML" hidden>Copy HTML</button></div>
<details class="pmb-guide-code"><summary>View HTML · {escape(label_text)}</summary><pre tabindex="0" aria-label="{escape(label_text,quote=True)} HTML"><code id="{sid}">{escape(pretty(snippet))}</code></pre></details>
</div>''')
    # Emit hidden dialogs once, alongside the corresponding previews.
    content += [x.render() for x in modal_nodes+search_nodes]
    content = [text.replace('../../index.html#', '#').replace('../../images/', 'images/').replace('../../palette.html', 'palette.html').replace('#pmb-guide-loading', '#pmb-guide-pagination').replace('#pmb-guide-tooltip', '#pmb-guide-buttons').replace('#pmb-guide-search', '#pmb-guide-modal').replace('href=\"#footer\"', 'href=\"#pmb-guide-layout\"') for text in content]
    note='Interact with the previews; HTML below remains the original example markup.'
    sections.append(f'<section id="pmb-guide-{key}" class="pmb-guide-section" aria-labelledby="pmb-heading-{key}"><div class="pmb-guide-section-heading"><h2 id="pmb-heading-{key}" class="section-title">{title}</h2><a class="pmb-text-link" href="#pmb-guide-top">Back to top ↑</a></div><p class="font-caption">{note}</p>'+''.join(content)+'</section>')

nav='<a href="palette.html">Colour Palette</a>'+''.join(f'<a href="#pmb-guide-{key}">{title}</a>' for key,title in NAMES)
setup='''<link rel="stylesheet" href="design-system/vendor/bootstrap.min.css">
<link rel="stylesheet" href="design-system/css/design-system.css">
<!-- Wrap component HTML in a container with class="ds-components". -->
<!-- Modal only: load Bootstrap JS once, after your HTML. -->
<script src="design-system/vendor/bootstrap.bundle.min.js"></script>'''
html=f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>PMB Master Style Guide · Public Mutual</title><link rel="stylesheet" href="vendor/bootstrap.min.css"><link rel="stylesheet" href="css/design-system.css"><link rel="stylesheet" href="css/preview.css"><link rel="stylesheet" href="css/style-guide.css"><link rel="stylesheet" href="css/patterns/navigation-shell.css"></head>
<body class="ds-components pmb-guide"><main class="preview-container" id="pmb-guide-top">
<header class="pmb-guide-header"><p class="font-caption">PUBLIC MUTUAL · DESIGN SYSTEM</p><h1 class="section-title">PMB Master Style Guide</h1><p class="section-subtitle">Component states, live examples and copyable HTML.</p><p>Hover, Tab and click to inspect interactive states. Disabled, busy, valid, invalid, long-content and empty states are shown together. HTML is available without JavaScript; copying and interactive demos require JavaScript.</p></header>
<nav class="preview-nav" aria-label="Component index">{nav}</nav>
<section class="preview-panel" aria-labelledby="pmb-setup-heading"><h2 id="pmb-setup-heading" class="type-section font-bold">Developer setup</h2><p>One CSS entry, local assets and general pmb-* component classes. Keep identifiers unique when using more than one copy of a component. Documentation preview classes and demo scripts are not required by your application.</p><div class="pmb-guide-code-tools"><a class="pmb-text-link" href="README.md">Read integration notes →</a><a class="pmb-text-link" href="palette.html">Colour Palette →</a><button type="button" class="pmb-button pmb-button--secondary" data-pmb-copy="pmb-setup-code" hidden>Copy setup HTML</button></div><details class="pmb-guide-code"><summary>View setup HTML</summary><pre tabindex="0"><code id="pmb-setup-code">{escape(setup)}</code></pre></details></section>
{''.join(sections)}
<footer class="pmb-guide-footer"><p class="font-caption">PMB component reference · Source examples remain in examples/components/. Production apps own data, permissions, requests and routing.</p></footer></main>
<div class="pmb-guide-copy-status visually-hidden" id="pmb-copy-status" role="status" aria-live="polite" aria-atomic="true"></div>
<script src="vendor/bootstrap.bundle.min.js"></script><script src="js/pagination-example.js"></script><script src="js/search-example.js"></script><script src="js/guide-demos.js"></script><script src="js/style-guide.js"></script></body></html>'''
(ROOT/'index.html').write_text(html)
print(f'Built static Master Style Guide: {len(NAMES)} groups, {sample_index} copyable examples.')

# Dedicated palette page, generated from actual tokens rather than a second hardcoded palette.
values={}
for filename in ['01-palette.css','02-semantic.css']:
    values.update(re.findall(r'(--[\w-]+)\s*:\s*([^;]+);',(ROOT/'css/tokens'/filename).read_text()))
colours={name for name,value in values.items() if re.match(r'^#[\da-fA-F]{3,8}$',value.strip()) or value.strip().startswith('color-mix(')}
for _ in range(len(values)):
    colours.update(name for name,value in values.items() if re.fullmatch(r'var\((--[\w-]+)\)',value.strip()) and re.fullmatch(r'var\((--[\w-]+)\)',value.strip()).group(1) in colours)
classes='\n'.join(f'.pmb-swatch-{name[2:]} {{ background-color: var({name}); }}' for name in sorted(colours))+'\n'
(ROOT/'css/palette.css').write_text('/* Documentation swatches generated from the public token files. */\n'+classes)
palette_sections=[]
categories=[('Brand',[n for n in colours if n.startswith('--brand-') or n in ['--accent-primary','--light-blue','--highlight-red']]),('Status and emphasis',[n for n in colours if n in ['--success','--warning','--danger','--chart-blue','--highlight-search-bg']]),('Surfaces, borders and text',[n for n in colours if n.startswith(('--surface','--line-','--text-'))])]
used=set()
categories.append(('Semantic mappings',[n for n in colours if not any(n in group for _,group in categories)]))
for category,names in categories:
    cards=[]
    priority={name:i for i,name in enumerate(["--brand-primary","--brand-navy","--brand-primary-hover","--brand-navy-deep","--accent-primary"])}
    for name in sorted(names,key=lambda name:(priority.get(name,99),name)):
        ident='pmb-token-'+name[2:]
        cards.append(f'<article class="col"><div class="preview-panel h-100"><div class="pmb-swatch pmb-swatch-{name[2:]}" role="img" aria-label="{escape(name)} colour sample"></div><h3 class="fs-base font-bold pmb-palette-token">{escape(name)}</h3><span class="pmb-palette-value">{escape(values[name])}</span><code id="{ident}" class="pmb-palette-token">var({name})</code><div class="mt-3"><button type="button" class="pmb-button pmb-button--secondary" data-pmb-copy="{ident}" aria-label="Copy {name} token" hidden>Copy token</button></div></div></article>')
    palette_sections.append(f'<section><h2 class="section-title">{category}</h2><div class="row row-cols-1 row-cols-md-3 g-4">'+''.join(cards)+'</div></section>')
(ROOT/'palette.html').write_text('''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Colour Palette · PMB Design System</title><link rel="stylesheet" href="vendor/bootstrap.min.css"><link rel="stylesheet" href="css/design-system.css"><link rel="stylesheet" href="css/preview.css"><link rel="stylesheet" href="css/style-guide.css"><link rel="stylesheet" href="css/palette.css"></head><body class="ds-components pmb-guide"><main class="preview-container"><nav class="preview-nav" aria-label="Style guide"><a href="index.html">Master Style Guide</a><a href="index.html#pmb-guide-buttons">Button families</a></nav><h1 class="section-title">Colour Palette</h1><p class="section-subtitle">Brand red and navy, semantic status colours, surfaces and text.</p><p>Swatches use the actual CSS variables. Values and aliases below come directly from the shared token files. Copy the variable reference instead of hardcoding its resolved colour.</p>'''+''.join(palette_sections)+'''</main><div id="pmb-copy-status" role="status" aria-live="polite" class="visually-hidden"></div><script src="js/style-guide.js"></script></body></html>''')
index=ROOT/'index.html'
index.write_text(index.read_text().replace('<link rel="stylesheet" href="css/style-guide.css">','<link rel="stylesheet" href="css/style-guide.css"><link rel="stylesheet" href="css/palette.css">'))
print(f'Built dedicated palette: {len(colours)} colour tokens.')

# Complete shared-token inventory, including scoped density declarations.
def token_category(name):
    if name in colours: return 'Colour'
    if name.endswith('-rgb'): return 'Colour channels'
    if name.startswith(('--font-family','--weight-','--line-height-')): return 'Typography foundations'
    if name.startswith(('--fs-','--font-size-','--type-')): return 'Type scale'
    if name.startswith('--space-'): return 'Spacing'
    if name.startswith('--radius-'): return 'Radius'
    if name.startswith(('--shadow-','--focus-')): return 'Shadow and focus'
    if name.startswith(('--container-','--control-height')): return 'Sizing'
    if name.startswith(('--transition-','--duration-','--ease-','--motion-')): return 'Motion'
    if name.startswith('--layer-'): return 'Layering'
    return 'Borders'
token_rows=[(name,value,token_category(name),'Global', 'css/tokens/'+('01-palette.css' if name in dict(re.findall(r'(--[\w-]+)\s*:\s*([^;]+);',(ROOT/'css/tokens/01-palette.css').read_text())) else '02-semantic.css')) for name,value in values.items()]
mode_text=(ROOT/'css/modes/density.css').read_text()
for mode,body in re.findall(r'\[data-pmb-density="(corporate|secure)"\]\s*\{([^}]+)\}',mode_text):
    token_rows += [(name,value,'Density modes',mode,'css/modes/density.css') for name,value in re.findall(r'(--[\w-]+)\s*:\s*([^;]+);',body)]
category_order=['Colour','Colour channels','Typography foundations','Type scale','Spacing','Radius','Shadow and focus','Sizing','Motion','Layering','Borders','Density modes']
blocks=[];count=0
for category in category_order:
    rows=[]
    for name,value,group,scope,source in token_rows:
        if group!=category:continue
        count+=1;ident=f'pmb-token-reference-{count}'
        swatch=f'<span class="pmb-token-swatch pmb-swatch-{name[2:]}" aria-hidden="true"></span>' if name in colours else ''
        search=escape(' '.join([name,value,group,scope,source]),quote=True)
        rows.append(f'<tr data-pmb-token-row data-pmb-token-category="{category}" data-pmb-token-search="{search}"><th scope="row"><span class="pmb-token-name">{escape(name)}</span><span class="pmb-token-source">{scope} · {source}</span></th><td>{swatch}<code class="pmb-token-value">{escape(value)}</code></td><td><code class="pmb-token-name" id="{ident}">var({name})</code></td><td><button type="button" class="pmb-button pmb-button--secondary" data-pmb-copy="{ident}" aria-label="Copy {name} reference ({scope})" hidden>Copy token</button></td></tr>')
    if rows:
        blocks.append(f'<section data-pmb-token-group aria-labelledby="pmb-token-category-{len(blocks)}"><h2 class="section-title" id="pmb-token-category-{len(blocks)}">{category}</h2><div class="pmb-table-frame" tabindex="0" role="region" aria-label="{category} tokens"><table class="pmb-data-table"><thead><tr><th scope="col">Token and source</th><th scope="col">Declared value</th><th scope="col">CSS reference</th><th scope="col">Action</th></tr></thead><tbody>'+''.join(rows)+'</tbody></table></div></section>')
options='<option value="">All categories</option>'+''.join(f'<option>{category}</option>' for category in category_order)
(ROOT/'tokens.html').write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Design Tokens · PMB Design System</title><link rel="stylesheet" href="vendor/bootstrap.min.css"><link rel="stylesheet" href="css/design-system.css"><link rel="stylesheet" href="css/preview.css"><link rel="stylesheet" href="css/style-guide.css"><link rel="stylesheet" href="css/palette.css"></head><body class="ds-components pmb-guide"><main class="preview-container"><nav class="preview-nav" aria-label="Style guide"><a href="index.html">Master Style Guide</a><a href="palette.html">Colour Palette</a></nav><h1 class="section-title">Design Tokens</h1><p class="section-subtitle">The complete shared-token reference: names, declared values, source files and copyable CSS references.</p><p>{len(values)} global tokens and {len(token_rows)-len(values)} scoped density declarations, generated directly from the public token files. Values containing var() are aliases; they resolve in the browser. Density tokens apply only inside their selected mode. Bootstrap internals and component-local variables are outside this shared-token inventory.</p><div class="preview-panel"><div class="preview-grid"><div><label for="pmb-token-search" class="form-label">Search tokens</label><input id="pmb-token-search" type="search" class="form-control" placeholder="Try --space, radius, red or 16px" aria-describedby="pmb-token-count"></div><div><label for="pmb-token-category" class="form-label">Category</label><select id="pmb-token-category" class="form-select">{options}</select></div></div><button type="button" class="pmb-button pmb-button--secondary mt-3" id="pmb-token-reset">Reset filters</button><p class="font-caption mt-3 mb-0" id="pmb-token-count" role="status" aria-live="polite" aria-atomic="true">Showing {len(token_rows)} of {len(token_rows)} declarations.</p></div><p id="pmb-token-empty" class="font-caption" hidden>No tokens match these filters.</p>{''.join(blocks)}</main><div id="pmb-copy-status" role="status" aria-live="polite" class="visually-hidden"></div><script src="js/style-guide.js"></script><script src="js/tokens.js"></script></body></html>''')
for filename in ['index.html','palette.html']:
    path=ROOT/filename
    path.write_text(path.read_text().replace('<nav class="preview-nav"','<nav class="preview-nav"',1).replace('aria-label="Component index">','aria-label="Component index"><a href="tokens.html">All Tokens</a>',1).replace('aria-label="Style guide">','aria-label="Style guide"><a href="tokens.html">All Tokens</a>',1))
print(f'Built token inventory: {len(values)} global tokens and {len(token_rows)-len(values)} scoped declarations.')
