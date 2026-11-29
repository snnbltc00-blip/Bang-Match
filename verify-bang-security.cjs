const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const playwright=require('playwright');
const engine=process.env.BROWSER_ENGINE||'chromium';
const root=__dirname;
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=pathname==='/'?'index.html':pathname.slice(1);
 if(file!=='index.html'&&!/^assets\/fonts\/[a-z0-9.-]+$/.test(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css':'font/woff2');
 res.end(fs.readFileSync(path.join(root,file)));
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin=`http://127.0.0.1:${server.address().port}`,errors=[],external=[];
 const shots=fs.mkdtempSync(path.join(os.tmpdir(),'bang-security-'));
 let browser;
 try{
  browser=await playwright[engine].launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
  async function open(save,{legacy=false,failure=null,video=null}={}){
   const context=await browser.newContext({viewport:{width:320,height:568}});
   await context.route('**/*',route=>{if(new URL(route.request().url()).origin!==origin){external.push(route.request().url());return route.abort()}return route.continue()});
   await context.addInitScript(({save,legacy,failure,video})=>{
    requestAnimationFrame=()=>0;
    if(sessionStorage.getItem('audit-recovered'))failure=null;
    if(save!==null&&!sessionStorage.getItem('audit-seeded')){localStorage.setItem(legacy?'istop_s':'bang_match_s',save);sessionStorage.setItem('audit-seeded','1')}
    window.storageGet=Storage.prototype.getItem;window.storageSet=Storage.prototype.setItem;window.auditWrites=0;
    if(failure==='read')Storage.prototype.getItem=function(key){if(key===(legacy?'istop_s':'bang_match_s'))throw new DOMException('blocked','SecurityError');return storageGet.call(this,key)};
    Storage.prototype.setItem=function(...args){auditWrites++;if(failure==='write')throw new DOMException('full','QuotaExceededError');return storageSet.apply(this,args)};
    if(video==='reject')HTMLMediaElement.prototype.play=()=>Promise.reject(new DOMException('blocked','NotAllowedError'));
    if(video==='throw')HTMLMediaElement.prototype.play=()=>{throw new Error('media unavailable')};
    if(video==='pending')HTMLMediaElement.prototype.play=()=>new Promise(()=>{});
   },{save,legacy,failure,video});
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin);await page.evaluate(()=>document.fonts.ready);
   return {page,context};
  }
  const valid={name:'Oyuncu',snd:0,b2:8123,bestClassic:67,progress:{color:{level:37,score:4321,completed:false},colorAccess:{highest:40,completed:false}},boosters:{volcano:2,ice:3,electric:4},starterBoostersGranted:true,boosterSeen:{volcano:true,ice:true,electric:true},learn:{drag:true,rainbow:true,electric:true},winChain:{count:2,lastLevel:36},iceProgress:4,electricProgress:9};
  for(const legacy of [false,true]){
   const {page,context}=await open(JSON.stringify(valid),{legacy});
   assert.deepEqual(await page.evaluate(()=>({name:S.name,snd:S.snd,b2:S.b2,bestClassic:S.bestClassic,progress:S.progress,boosters:S.boosters,starterBoostersGranted:S.starterBoostersGranted,boosterSeen:S.boosterSeen,learn:S.learn,winChain:S.winChain,iceProgress:S.iceProgress,electricProgress:S.electricProgress})),valid,'valid save preserved');
   const saved=await page.evaluate(()=>localStorage.getItem('bang_match_s'));assert.equal(JSON.parse(saved).progress.colorAccess.highest,40);
   await context.close();
  }
  const fixtures=['{broken','null','[]','"bad"','{"__proto__":{"auditMarker":true,"progress":{"colorAccess":{"highest":100}}}}','{"learn":"bad","boosterSeen":[],"winChain":[]}','{"learn":[],"unknown":"drop","constructor":{"prototype":{"auditMarker":true}}}','{"boosters":{"ice":1e309},"b2":-10,"snd":"yes"}','{"progress":{"color":{"level":37,"score":123},"colorAccess":{"highest":"100"}}}'];
  for(const raw of fixtures){
   const {page,context}=await open(raw);
   assert.deepEqual(await page.evaluate(()=>({plain:Object.getPrototypeOf(S)===Object.prototype,globalPolluted:({}).auditMarker!==undefined,highest:S.progress.colorAccess.highest,unknown:Object.hasOwn(S,'unknown'),marker:S.auditMarker===true})),{plain:true,globalPolluted:false,highest:1,unknown:false,marker:false});
   await page.evaluate(()=>{S.learn.drag=true;S.boosterSeen.ice=true;sv2()});
   const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('bang_match_s')));
   assert.equal(stored.learn.drag,true);assert.equal(stored.boosterSeen.ice,true);assert.equal(Array.isArray(stored.learn),false);
   assert.equal(Object.hasOwn(stored,'__proto__'),false);assert.equal(Object.hasOwn(stored,'constructor'),false);
   await page.reload();assert.deepEqual(await page.evaluate(()=>[S.learn.drag,S.boosterSeen.ice]),[true,true],'flags survive reload');
   await context.close();
  }
  for(const legacy of [false,true]){
   const raw=JSON.stringify(valid),{page,context}=await open(raw,{legacy,failure:'read'});
   await page.evaluate(()=>{bangStartGame();activeBoosterInfo=null;score=99;saveProgress()});
   assert.equal(await page.evaluate(()=>storageGet.call(localStorage,storageReadFailures.has('istop_s')?'istop_s':'bang_match_s')),raw,'unread save not overwritten');
   assert.equal(await page.evaluate(()=>auditWrites),0);assert.equal(await page.locator('#bang-storage-notice').isVisible(),true);
   await page.evaluate(()=>sessionStorage.setItem('audit-recovered','1'));
   await Promise.all([page.waitForEvent('load'),page.locator('#bang-storage-retry').click()]);
   assert.deepEqual(await page.evaluate(()=>[S.b2,S.progress.colorAccess.highest]),[8123,40],'read recovery reloads original progress');
   assert.equal(await page.locator('#bang-storage-notice').isVisible(),false);
   await context.close();
  }
  {
   const {page,context}=await open(null,{failure:'write'});
   await page.evaluate(()=>{bangIntroVideo.pause();st='menu';draw()});
   assert.equal(await page.locator('#bang-storage-notice').isVisible(),true);
   assert.match(await page.locator('#bang-storage-message').textContent(),/kaydedilemedi/);
   for(const [width,height] of [[320,568],[1280,800]])for(const dark of [false,true])for(const lang of ['tr','en']){
    await page.setViewportSize({width,height});await page.screenshot();
    await page.evaluate(({dark,lang})=>{dk=dark;setGameLanguage(lang);rs();draw()},{dark,lang});
    const box=await page.locator('#bang-storage-notice').boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height);
    await page.screenshot({path:path.join(shots,`${width}-${dark}-${lang}.png`)});
   }
   assert.match(await page.locator('#bang-storage-message').textContent(),/could not be saved/);
   await page.evaluate(()=>{bangStartGame();activeBoosterInfo=null;score=456;Storage.prototype.setItem=storageSet});
   await page.locator('#bang-storage-retry').click();
   assert.equal(await page.locator('#bang-storage-notice').isVisible(),false);
   assert.deepEqual(await page.evaluate(()=>[JSON.parse(localStorage.getItem('bang_match_s')).b2,localStorage.getItem('bang_match_lang')]),[456,'en']);
   await context.close();
  }
  for(const video of ['reject','throw','pending']){
   const {page,context}=await open(null,{video});
   if(video==='pending'){
    assert.equal(await page.evaluate(()=>{finishBangIntro();return st}),'intro','normal unfinished video cannot be skipped');
    await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});bangIntroVideo.dispatchEvent(new Event('error'))});
    assert.equal(await page.evaluate(()=>st),'intro','background pause is not a playback failure');
    await page.evaluate(()=>{delete document.hidden;bangIntroVideo.dispatchEvent(new Event('error'))});
   }
   await page.waitForFunction(()=>st==='menu');
   assert.deepEqual(await page.evaluate(()=>[bangIntroFailed,bangIntroVideo.hidden]),[true,true]);
   await context.close();
  }
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({status:'PASS',engine,checks:'valid/current/legacy saves, malformed and prototype inputs, persistent tutorial flags, denied reads preserve saves, write recovery/latest preferences, video rejection/throw/error and no normal skip, zero external requests',screenshots:shots}));
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
})().catch(e=>{console.error(e);process.exitCode=1});
