import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';

const origin=new URL(process.env.SHIPSITE_URL).origin;
const engine=process.env.SHIPSITE_BROWSER;
const browser=await ({chromium,webkit})[engine].launch();
const report={controls:[],overflow:[],consoleErrors:[],failedRequests:[]};
const record=(name,detail)=>report.controls.push({name,ok:true,detail});
async function run(mobile){
  const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile});
  page.setDefaultTimeout(12000);
  if(mobile)await page.addInitScript(()=>{delete Navigator.prototype.gpu});
  page.on('pageerror',e=>report.consoleErrors.push(e.message));
  page.on('console',msg=>{if(msg.type()==='error'&&!/\[Report Only\]|delivered in report-only mode/i.test(msg.text()))report.consoleErrors.push(msg.text())});
  page.on('requestfailed',req=>{if(req.url().startsWith(origin+'/'))report.failedRequests.push([req.url(),req.failure()?.errorText])});
  page.on('response',res=>{if(res.url().startsWith(origin+'/')&&res.status()>=400)report.failedRequests.push([res.url(),res.status()])});
  async function visit(route){
    const r=await page.goto(origin+route,{waitUntil:'networkidle'});
    assert.equal(r.status(),200);
    await page.locator('h1').first().waitFor();
    await checkWidth();
  }
  async function checkWidth(){
    const width=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    if(width>0)report.overflow.push([page.url(),width]);
  }
  await visit('/');
  const btn=page.locator('[data-tool-primary]');
  const white=page.locator('[data-white][data-tool-output]');
  const press=locator=>mobile?locator.tap():locator.click();
  async function checkButton(){
    assert(await btn.evaluate(el=>{const rect=el.getBoundingClientRect();return rect.height>=44&&rect.top>=0&&rect.bottom<=innerHeight&&rect.right<=innerWidth}),'start not in view');
  }
  async function surface(){
    await white.waitFor();
    const mode=await white.getAttribute('data-mode');
    assert(['fullscreen','visible-page'].includes(mode));
    assert(await white.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return getComputedStyle(el).backgroundColor==='rgb(255, 255, 255)'&&r.x===0&&r.y===0&&Math.abs(r.width-innerWidth)<=1&&Math.abs(r.height-innerHeight)<=1&&document.elementFromPoint(1,1)===el&&(el.dataset.mode!=='fullscreen'||document.fullscreenElement===el);
    }),'expected edge-to-edge pure white');
    await checkWidth();
    return mode;
  }
  async function restored(y){
    await white.waitFor({state:'detached'});
    await page.waitForFunction(y=>document.activeElement?.matches('[data-tool-primary]')&&Math.abs(scrollY-y)<2,y);
    await checkButton();
  }
  await checkButton();
  await press(btn);
  const mode=await surface();
  await press(white);
  await restored(0);
  record(mobile?'Touch display':'Show white screen',mode+' filled viewport; surface exit restored focus');
  for(const item of await page.locator('main details summary').all()){
    await press(item);assert(await item.evaluate(e=>e.parentElement.open));await checkWidth();await press(item);
    assert(await item.evaluate(e=>!e.parentElement.open));
  }
  const back=page.locator('main a[href="#tool"]');
  await press(back);
  await page.waitForTimeout(900);
  await checkButton();
  const y=await page.evaluate(()=>scrollY);
  assert(y>0);
  await page.evaluate(()=>Object.defineProperty(Element.prototype,'requestFullscreen',{value:undefined,configurable:true}));
  await btn.focus();await page.keyboard.press('Enter');
  assert.equal(await surface(),'visible-page');
  assert.match(await white.innerText(),/Visible page only/);
  await page.keyboard.press('Escape');await restored(y);
  record('Return link and keyboard','Enter opened labeled page-only view, Escape restored scroll');
  for(const path of ['/privacy/','/terms/','/cookies/'])await visit(path);
  await visit('/contact/');
  const email=page.locator('input[name=email]'),message=page.locator('textarea[name=message]');
  await email.fill('invalid');await message.fill('Display test: the white view closed correctly on Escape. Automated form delivery check, no reply needed.');
  await press(page.locator('form button[type=submit]'));
  assert(await email.evaluate(e=>!e.validity.valid));
  await email.fill('display-check@example.com');
  if(!mobile){
    const response=page.waitForResponse(r=>r.url()===origin+'/api/_site/contact');
    await press(page.locator('form button[type=submit]'));
    const result=await response;assert.equal((await result.json()).ok,true);
    await page.locator('[data-shipsite-status]').filter({hasText:'Your message has been sent.'}).waitFor();
    assert.equal(await message.inputValue(),'');assert.equal(await email.inputValue(),'');
    record('Contact','Email validated, message accepted and form reset');
  }
  await checkWidth();await page.close();
}
try{await run(false);if(engine==='chromium')await run(true)}catch(e){report.controls.push({name:'browser journey',ok:false,detail:e.message.slice(0,240)});console.error(e);process.exitCode=1}finally{await browser.close()}
if(report.overflow.length||report.consoleErrors.length||report.failedRequests.length)process.exitCode=1;
console.log('VERIFY_LIVE '+JSON.stringify(report));
