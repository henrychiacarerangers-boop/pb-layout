// Run: PLAYWRIGHT_MODULE=/path/to/playwright node tests/portal-button-states.cjs [report.json]
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');const {resolve}=require('node:path');const {pathToFileURL}=require('node:url');const fs=require('node:fs');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});const results=[];
for(const width of [1440,768,390]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});let baseline;
 for(const portal of ['PMO corporate','PMO','UTC','pmo plus','Corporate Website']){
  await page.goto(pathToFileURL(resolve(__dirname,'..',portal,portal==='Corporate Website'?'landing.html':'index.html')).href);
  await page.evaluate(()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{transition:none!important;animation:none!important}';document.head.append(s);const h=document.createElement('div');h.id='audit-button-host';h.style.cssText='position:fixed;right:0;top:0;width:280px;z-index:2147483647;padding:10px;background:white';const b=document.createElement('button');b.id='audit-button';b.style.setProperty('transition','none','important');b.style.setProperty('animation','none','important');b.textContent='Sample';h.append(b);document.body.append(h)});
  const styles={};const button=page.locator('#audit-button');
  for(const cls of ['btn btn-primary','btn btn-log-in','btn btn-clear','btn btn-log-in-inline','btn btn-clear-inline','header-cta-btn','pmo-button pmo-button--primary']){
   await button.evaluate((e,c)=>{e.className=c;e.disabled=false},cls);
   for(const state of ['default','hover','focus','disabled']){
    await button.evaluate(e=>{e.disabled=false;e.blur()});await page.mouse.move(0,890);
    if(state==='hover')await button.hover({force:true});
    if(state==='focus'){await page.keyboard.press('Tab');await button.focus()}
    if(state==='disabled')await button.evaluate(e=>e.disabled=true);
    styles[cls+' '+state]=await button.evaluate(e=>{const c=getComputedStyle(e);return Object.fromEntries('font-family font-size font-weight line-height color background-color border-radius border-color outline box-shadow opacity transform'.split(' ').map(p=>[p,c.getPropertyValue(p)]))});
   }
  }
  if(!baseline)baseline=styles;
  const diffs=Object.entries(styles).flatMap(([key,value])=>{const changes=Object.fromEntries(Object.keys(value).filter(p=>value[p]!==baseline[key][p]).map(p=>[p,[baseline[key][p],value[p]]]));return Object.keys(changes).length?[{key,changes}]:[]});results.push({width,portal,diffs});
 }
 await page.close();
}await browser.close();const failures=results.filter(r=>r.diffs.length);if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(results,null,2));console.log(JSON.stringify({websites:5,widths:[1440,768,390],states:4,buttonVariants:7,checks:420,failures},null,2));process.exitCode=failures.length?1:0;})().catch(e=>{console.error(e);process.exitCode=1});
