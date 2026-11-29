const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const http=require('node:http');
const {createHash}=require('node:crypto');
const {pathToFileURL}=require('node:url');

const root=__dirname,dir=path.join(root,'assets/fonts');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'sources.json'),'utf8'));
const sample='ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz ÇĞİÖŞÜ çğıöşü 0123456789';
const specs=['400 24px "Caveat Brush"','400 24px "Kaushan Script"','500 24px "Caveat"','600 24px "Fredoka"','700 24px "Fredoka"'];

(async()=>{
 // Pin the distributed binaries and license notices; source URLs are provenance only.
 for(const item of [...manifest.faces,...manifest.licenses]){
  const data=fs.readFileSync(path.join(dir,item.file));
  assert.equal(createHash('sha256').update(data).digest('hex'),item.sha256,item.file);
  if(item.file.endsWith('.woff2'))assert.equal(data.toString('ascii',0,4),'wOF2');
  else assert.match(data.toString(),/SIL OPEN FONT LICENSE Version 1.1/);
 }
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const css=fs.readFileSync(path.join(dir,'fonts.css'),'utf8');
 assert.ok(html.includes('href="assets/fonts/fonts.css"'));
 assert.doesNotMatch(html,/fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net/);
 assert.doesNotMatch(css,/@import|url\(\s*["']?(?:https?:|\/\/|data:)/);

 // A project subpath catches paths that only work at the hosting origin's root.
 const server=http.createServer((req,res)=>{
  const route=new URL(req.url,'http://localhost').pathname;
  const relative=route.startsWith('/Bang-Match/')?route.slice('/Bang-Match/'.length):'';
  const allowed=relative==='index.html'||relative==='assets/fonts/fonts.css'||manifest.faces.some(f=>relative==='assets/fonts/'+f.file);
  if(!allowed){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',relative.endsWith('.woff2')?'font/woff2':relative.endsWith('.css')?'text/css':'text/html; charset=utf-8');
  res.end(fs.readFileSync(path.join(root,relative)));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL||undefined});
  const origin=`http://127.0.0.1:${server.address().port}`;
  const screenshots=fs.mkdtempSync(path.join(os.tmpdir(),'bang-fonts-'));
  const results=[];let referenceGlyphs;
  for(const offline of [false,true]){
   // Independent contexts ensure offline success cannot come from an HTTP cache.
   const context=await browser.newContext({offline,viewport:{width:320,height:568}});
   const external=[],failures=[],errors=[],fontURLs=new Set();
   await context.route(/^https?:/,route=>{
    if(new URL(route.request().url()).origin!==origin){external.push(route.request().url());return route.abort()}
    return route.continue();
   });
   await context.addInitScript(()=>{requestAnimationFrame=()=>0;let seed=42;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
   const page=await context.newPage();
   page.on('pageerror',e=>errors.push(e.message));
   page.on('requestfailed',r=>failures.push(r.url()));
   page.on('request',r=>{if(r.resourceType()==='font')fontURLs.add(r.url())});
   await page.goto(offline?pathToFileURL(path.join(root,'index.html')).href:origin+'/Bang-Match/index.html');
   const faces=await page.evaluate(async({specs,sample})=>{
    for(const spec of specs){const loaded=await document.fonts.load(spec,sample);if(loaded.length!==2||loaded.some(f=>f.status!=='loaded'))throw Error('Font failed: '+spec)}
    await document.fonts.ready;
    return [...document.fonts].map(f=>({family:f.family,weight:f.weight,status:f.status}));
   },{specs,sample});
   assert.equal(faces.length,10);assert.ok(faces.every(f=>f.status==='loaded'));
   assert.equal(fontURLs.size,8,'all eight local subsets must load');
   for(const url of fontURLs)assert.ok(offline?url.startsWith(pathToFileURL(dir+'/').href):url.startsWith(origin+'/Bang-Match/assets/fonts/'));

   // FontFaceSet.check alone can pass on fallback. Inspect actual glyph rendering too.
   await page.evaluate(({specs,sample})=>{
    bangIntroVideo.pause();bangIntroVideo.hidden=true;
    const probe=document.createElement('div');probe.id='font-probes';probe.style.cssText='position:fixed;left:0;top:0;background:white;color:black';
    // Upstream Fredoka lacks ĞİŞğş; it is used for the Latin BANG MATCH logo.
    // Keep its existing fallback rather than substituting or modifying the font.
    specs.forEach((spec,i)=>{const span=document.createElement('span');span.id='font-probe-'+i;span.style.font=spec;span.textContent=spec.includes('Fredoka')?sample.replace(/[ĞİŞğş]/g,''):sample;probe.append(span)});
    document.body.append(probe);
   },{specs,sample});
   await page.screenshot(); // Flush layout/paint before Chromium reports rendered fonts.
   // CSS.enable triggers a DevTools-only file-origin fetch in newer Chromium.
   // Inspect platform fonts over HTTP, then compare exact rasterized glyphs offline.
   const glyphs=await page.evaluate(({specs,sample})=>specs.map(spec=>{const c=document.createElement('canvas');c.width=1800;c.height=64;const g=c.getContext('2d');g.font=spec;g.fillText(sample,0,40);return c.toDataURL()}),{specs,sample});
   if(offline)assert.deepEqual(glyphs,referenceGlyphs,'offline glyphs match verified HTTP fonts');else referenceGlyphs=glyphs;
   if(!offline){
   const cdp=await context.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
   const {root:documentNode}=await cdp.send('DOM.getDocument');
   for(let i=0;i<specs.length;i++){
    const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:documentNode.nodeId,selector:'#font-probe-'+i});
    const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});
    assert.ok(fonts.length>0&&fonts.every(f=>f.isCustomFont&&f.glyphCount>0),`TR/EN fallback: ${specs[i]} ${JSON.stringify(fonts)}`);
   }
   }
   await page.evaluate(()=>document.getElementById('font-probes').remove());
   if(offline){
    for(const [width,height] of [[320,568],[1280,800]])for(const dark of [false,true])for(const lang of ['tr','en']){
     await page.setViewportSize({width,height});
     await page.screenshot(); // Let pending resize clear the canvas before drawing it.
     for(const screen of ['menu','levels','win']){
      await page.evaluate(({dark,lang,screen})=>{
       bangIntroVideo.pause();bangIntroVideo.hidden=true;rs();dk=dark;setGameLanguage(lang);S.snd=0;
       S.progress.colorAccess={highest:100,completed:false};S.starterBoostersGranted=true;S.learn.drag=true;
       newSpiral(1);activeBoosterInfo=null;activeBoosterReward=null;paused=false;
       t=2.8;mt=1;parts=[];flash=0;shake=0;
       if(screen==='menu')st='menu';
       if(screen==='levels'){openLevels();levelScroll=0}
       if(screen==='win'){st='spwin';wt2=.8}
       draw();
      },{dark,lang,screen});
      await page.screenshot({path:path.join(screenshots,`${width}-${dark?'dark':'light'}-${lang}-${screen}.png`)});
     }
    }
   }
   assert.deepEqual(external,[]);assert.deepEqual(failures,[]);assert.deepEqual(errors,[]);
   results.push({mode:offline?'file, offline, cold cache':'HTTP subpath',fontFiles:fontURLs.size,externalRequests:external.length});
   await context.close();
  }
  console.log(JSON.stringify({status:'PASS',results,checks:'binary/license hashes, all faces loaded, TR/EN custom glyphs (upstream Fredoka excludes ĞİŞğş), mobile/desktop light/dark TR/EN captures',screenshots}));
 }finally{
  if(browser)await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(e=>{console.error(e);process.exitCode=1});
