// Run: PLAYWRIGHT_MODULE=/path/to/playwright node tests/portal-style-consistency.cjs [report.json]
// Compare rendered typography, standard controls and footer roles with Corporate.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs=require('node:fs');const path=require('node:path');const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');const portals=['PMO corporate','PMO','UTC','pmo plus','Corporate Website'];
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):e.name.endsWith('.html')?[path.join(d,e.name)]:[]);
const properties='font-family font-size font-weight line-height letter-spacing text-transform color background-color border-radius border-top-width border-top-color padding-top padding-bottom padding-left padding-right min-height box-shadow'.split(' ');
const cases=['text-meta','text-caption','text-table','text-body','text-lead','text-section','text-title','text-display','btn','btn btn-primary','btn btn-secondary','btn btn-outline-primary','btn btn-dark','btn btn-danger','btn btn-sm','btn btn-lg','btn btn-log-in','btn btn-clear','btn btn-navy','btn btn-outline-navy','header-cta-btn','pmo-button pmo-button--primary','pmo-button pmo-button--secondary','form-control','form-label','input-group-text'];
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});const records=[];let referenceFooter;
 for(const width of [1440,768,390]){
  const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});
  const baselines={};
  for(const portal of portals)for(const file of walk(path.join(root,portal))){
   await page.goto(pathToFileURL(file).href,{waitUntil:'load'});
   await page.evaluate(()=>document.fonts.ready);
   if(!referenceFooter)referenceFooter=await page.locator('.bottom-footer').first().evaluate(e=>e.outerHTML);
   const data=await page.evaluate(({cases,properties,referenceFooter})=>{
    const host=document.createElement('div');host.id='style-audit';host.style.cssText='position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;width:800px';
    cases.forEach((c,i)=>{const e=document.createElement(c.includes('btn')||c.includes('button')?'button':'div');e.className=c;e.dataset.audit=String(i);e.textContent='Sample text';host.append(e)});
    const footer=document.createElement('div');footer.innerHTML=referenceFooter;host.append(footer);document.body.append(host);
    const style=e=>Object.fromEntries(properties.map(p=>[p,getComputedStyle(e).getPropertyValue(p)]));
    const result=Object.fromEntries([...host.querySelectorAll('[data-audit]')].map(e=>[cases[+e.dataset.audit],style(e)]));
    result.footer=[...footer.querySelectorAll('*')].map(e=>({tag:e.tagName,cls:e.className,style:style(e)}));
    const actual=[...document.querySelectorAll('body > .bottom-footer p, body > .bottom-footer li')].map(e=>({text:e.textContent.trim().slice(0,35),font:getComputedStyle(e).fontSize,padding:getComputedStyle(e).padding}));
    const siteFooter=document.querySelector('body > footer');
    const roleSelectors={intro:'p', heading:'.footer-col-title, .footer-section-title', nav:'.bottom-links a, .footer-legal-links-list a, .corp-site-footer .footer-nav-links a', copyright:'.copyright-text, .footer-copyright-statement', social:'.footer-social-label'};
    const footerRoles=siteFooter?Object.fromEntries(Object.entries(roleSelectors).map(([role,selector])=>{const e=siteFooter.querySelector(selector);return [role,e?{size:getComputedStyle(e).fontSize,family:getComputedStyle(e).fontFamily}:null]})):{};
    host.remove();return {probe:result,actual,footerRoles};
   },{cases,properties,referenceFooter});
   const category=path.relative(path.join(root,portal),file).includes(path.sep)?'app':'auth';
   if(portal==='PMO corporate'&&!baselines[category])baselines[category]=data;
   const base=baselines[category];const differences=[];
   for(const c of cases){const changes=Object.fromEntries(properties.filter(p=>base.probe[c][p]!==data.probe[c][p]).map(p=>[p,[base.probe[c][p],data.probe[c][p]]]));if(Object.keys(changes).length)differences.push({case:c,changes})}
   const footerChanges=[];
   data.probe.footer.forEach((e,i)=>{const b=base.probe.footer[i];const changes=Object.fromEntries(properties.filter(p=>b.style[p]!==e.style[p]).map(p=>[p,[b.style[p],e.style[p]]]));if(Object.keys(changes).length)footerChanges.push({tag:e.tag,cls:e.cls,changes})});
   const homepage=['index.html','landing.html'].includes(path.relative(path.join(root,portal),file));
   const actualFooterChanges=homepage?Object.entries(data.footerRoles).flatMap(([role,style])=>style&&base.footerRoles[role]&&JSON.stringify(style)!==JSON.stringify(base.footerRoles[role])?[{role,expected:base.footerRoles[role],actual:style}]:[]):[];
   records.push({width,page:path.relative(root,file),differences,footerChanges,actualFooterChanges});
  }
  await page.close();
 }
 await browser.close();
 const failures=records.filter(r=>r.differences.length||r.footerChanges.length||r.actualFooterChanges.length);
 if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(records,null,2));
 console.log(JSON.stringify({pages:records.length/3,widths:[1440,768,390],checks:records.length,failures},null,2));
 process.exitCode=failures.length?1:0;
})().catch(error=>{console.error(error);process.exitCode=1});
