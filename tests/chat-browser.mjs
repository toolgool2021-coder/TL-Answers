import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
const root=process.cwd();

const fakeFirebase='export const initializeApp=()=>({}),getAuth=()=>({}),getDatabase=()=>({}),ref=(db,path="")=>path,query=x=>x,orderByChild=()=>null,endBefore=()=>null,limitToLast=()=>null,limitToFirst=()=>null,serverTimestamp=()=>Date.now(),onAuthStateChanged=()=>()=>{},onDisconnect=()=>({set:async()=>{},remove:async()=>{}}),onValue=(p,cb)=>{let alive=true;queueMicrotask(()=>{if(alive&&Object.hasOwn(window.__tlMockData||{},p)){const v=window.__tlMockData[p];cb({val:()=>v,exists:()=>v!=null})}});return()=>{alive=false}},set=async(p,v)=>{(window.__tlWrites??=[]).push({p,v})},push=set,update=set,remove=async()=>{},get=async p=>({val:()=>window.__tlMockData?.[p],exists:()=>true}),createUserWithEmailAndPassword=async()=>{},signInWithEmailAndPassword=async()=>{},signOut=async()=>{},sendPasswordResetEmail=async()=>{};';
const realHtml=readFileSync(resolve(root,'index.html'),'utf8').replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[^'"]+/g,'/mock-firebase.js').replace(/(<script type="module">[\s\S]*?)(<\/script>)/,(_,a,b)=>a+'\nwindow.__tlTest={enter(isOwner){const uid=isOwner?OWNER:"vip-test";state.user={uid,email:"test@example.test"};state.profile={name:isOwner?"Toolgool":"VIP",status:"approved"};state.badges={"vip-test":"vip"};state.connected=true;const now=Date.now();window.__tlMockData={chat:{[now-5000]:{[OWNER]:{uid:OWNER,name:"Toolgool",text:"Привет :tl_crown:",time:now-5000}},[now]:{"vip-test":{uid:"vip-test",name:"VIP",text:"Не мой эмодзи :tl_crown:",time:now}}},chatReactions:{},directRooms:{"vip-test":{name:"VIP"}},["directRooms/"+uid]:{name:"VIP"}, "directMessages/vip-test":{one:{uid:OWNER,text:"ЛС :tl_heart:",time:now}}};setView("app");openTab("chat");window.tlBootFinish?.()},dm(){openTab("direct")},openDm(){openDirect("vip-test")}};\n'+b);

const server=createServer((req,res)=>{try{const url=new URL(req.url,'http://localhost');if(url.pathname==='/mock-firebase.js'){res.setHeader('Content-Type','text/javascript');res.end(fakeFirebase);return}if(url.pathname==='/index.html'&&url.searchParams.has('fixture')){res.setHeader('Content-Type','text/html; charset=utf-8');res.end(realHtml);return}const path=resolve(root,'.'+url.pathname);if(!path.startsWith(root+'/'))throw Error('invalid path');res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[extname(path)]||'text/plain');res.end(readFileSync(path))}catch{res.writeHead(404);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const browser=await chromium.launch({headless:true});mkdirSync('test-artifacts',{recursive:true});
try{
for(const width of [320,360,390,430]){
 const page=await browser.newPage({viewport:{width,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/chat-preview.html');await page.locator('.tl-rich-input').first().waitFor();
 const fits=()=>page.evaluate(()=>{const root=document.querySelector('#chatView:not([hidden]),#directView:not([hidden])');const form=root.querySelector('form'),nav=document.querySelector('.mobilebar'),head=document.querySelector('.top'),r=root.getBoundingClientRect(),f=form.getBoundingClientRect(),n=nav.getBoundingClientRect();return {fit:r.top>=head.getBoundingClientRect().bottom-.5&&f.bottom<=n.top+.5&&r.left>=0&&r.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth+1,scroll:root.querySelector('.chatbox').clientHeight>0}});
 assert.deepEqual(await fits(),{fit:true,scroll:true},'chat layout '+width);
 await page.screenshot({path:'test-artifacts/chat-'+width+'.png'});
 await page.locator('#chatForm .tl-emoji-trigger').click();
 const dialog=page.locator('.tl-emoji-dialog');await dialog.waitFor();assert.equal(await dialog.locator('.tl-emoji-grid button').count(),24);
 await page.waitForTimeout(300);await page.screenshot({path:'test-artifacts/picker-'+width+'.png'});
 await dialog.getByRole('button',{name:'Корона',exact:true}).click();assert.equal(await page.locator('#chatInput').inputValue(),':tl_crown:');
 assert.equal(await page.locator('#chatForm .tl-rich-input .tl-vector-emoji').count(),1);
 assert.ok(!(await page.locator('#chatForm .tl-rich-input').innerText()).includes(':tl_'));
 await page.locator('#chatForm button[type=submit]').click();assert.equal(await page.locator('#chatInput').inputValue(),'');
 assert.equal(await page.locator('#chatItems .message').last().locator('.tl-vector-emoji').count(),1);
 await page.locator('#chatForm .tl-emoji-trigger').click();await dialog.getByRole('button',{name:'Недавние',exact:true}).click();assert.equal(await dialog.locator('.tl-emoji-grid button').first().getAttribute('aria-label'),'Корона');
 await dialog.getByRole('button',{name:'Закрыть',exact:true}).click();
 await page.locator('#showDM').click();assert.deepEqual(await fits(),{fit:true,scroll:true},'DM layout '+width);
 await page.setViewportSize({width,height:440});await page.waitForTimeout(150);assert.deepEqual(await fits(),{fit:true,scroll:true},'short viewport '+width);
 await page.setViewportSize({width,height:760});await page.locator('#showGallery').click();
 assert.equal(await page.locator('.lab-collection .tl-vector-emoji').count(),24);
 const art=await page.locator('.lab-collection svg').evaluateAll(svgs=>svgs.map(s=>({count:s.querySelectorAll('animate,animateMotion,animateTransform').length,box:s.viewBox.baseVal.width})));
 assert.ok(art.every(x=>x.count>=2&&x.box===48));
 await page.waitForTimeout(200);
 const running=await page.locator('.lab-collection svg').evaluateAll(svgs=>svgs.filter(s=>!s.animationsPaused()).length);assert.ok(running>0&&running<=16);
 await page.screenshot({path:'test-artifacts/gallery-'+width+'.png',fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
 assert.equal(await page.locator('.lab-collection svg').evaluateAll(svgs=>svgs.filter(s=>!s.animationsPaused()).length),0);
 assert.deepEqual(errors,[]);await page.close();console.log('Passed',width);
}

for(const width of [320,360,390,430]){
 const page=await browser.newPage({viewport:{width,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(()=>window.__tlTest.enter(true));await page.locator('#tlBoot').waitFor({state:'detached'});await page.locator('#chatItems .tl-owner-message').waitFor();
 const fit=()=>page.evaluate(()=>{const view=document.querySelector('#chatView:not([hidden]),#directView:not([hidden])'),form=view.querySelector('form'),nav=document.querySelector('.mobilebar'),head=document.querySelector('.top');const f=form.getBoundingClientRect();return f.bottom<=nav.getBoundingClientRect().top+1&&view.getBoundingClientRect().top>=head.getBoundingClientRect().bottom-1&&document.documentElement.scrollWidth<=innerWidth+1});
 assert.ok(await fit(),'production chat layout '+width);assert.equal(await page.locator('#chatItems .tl-owner-message .tl-vector-emoji').count(),1);assert.equal(await page.locator('#chatItems .tl-vip-message .tl-vector-emoji').count(),0);assert.equal(await page.locator('#chatItems .tl-owner-message .tl-owner-nick').count(),1);
 await page.screenshot({path:'test-artifacts/production-'+width+'.png'});
 const target=page.locator('#chatItems .tl-owner-message p');await target.click();assert.equal(await page.locator('.tl-reaction-dialog[open]').count(),0);
 const box=await target.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(540);await page.mouse.up();
 const reactions=page.locator('.tl-reaction-dialog[open]');await reactions.waitFor();assert.equal(await reactions.locator('.tl-reaction-grid button').count(),17);
 await page.screenshot({path:'test-artifacts/reactions-'+width+'.png'});
 await reactions.getByRole('button',{name:'Салют 🫡',exact:true}).click();
 await page.waitForFunction(()=>window.__tlWrites?.some(x=>x.p.startsWith('chatReactions/')&&x.v==='🫡'));
 assert.equal(await page.locator('.tl-reaction-burst').count(),1);

 await page.locator('#chatForm .tl-emoji-trigger').click();await page.waitForTimeout(300);await page.locator('.tl-emoji-dialog').getByRole('button',{name:'Сердце',exact:true}).click();assert.equal(await page.locator('#chatInput').inputValue(),':tl_heart:');await page.locator('#chatForm button[type=submit]').click();await page.waitForFunction(()=>window.__tlWrites?.some(x=>x.v?.text===':tl_heart:'));assert.equal(await page.evaluate(()=>window.__tlWrites.at(-1).v.text),':tl_heart:');
 await page.evaluate(()=>window.__tlTest.dm());await page.locator('#dmRooms button').first().waitFor();await page.evaluate(()=>window.__tlTest.openDm());await page.locator('#dmMessages .tl-vector-emoji').waitFor();assert.ok(await fit(),'production DM layout '+width);
 await page.setViewportSize({width,height:440});await page.waitForTimeout(200);assert.ok(await fit(),'production short viewport '+width);
 await page.evaluate(()=>window.__tlTest.enter(false));await page.locator('#chatItems .tl-owner-message').waitFor();assert.equal(await page.locator('#chatForm .tl-emoji-trigger').count(),0);assert.equal(await page.locator('#chatForm .tl-rich-input').count(),0);assert.equal(await page.locator('#chatItems .tl-owner-message .tl-vector-emoji').count(),1);
 assert.deepEqual(errors,[]);await page.close();console.log('Production fixture passed',width);
}

for(const mode of ["fresh","stale","missing"]){
 const page=await browser.newPage({viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());
 if(mode==="stale")await page.route('**/chat-studio.js*',async route=>{const response=await route.fetch();const body=await response.text();await route.fulfill({response,body:body+'\nfor(const k of ["closeReactions","reactions","bindReactions","burstReaction"])delete window.TLChatStudio[k];'});});
 if(mode==="missing")await page.route('**/chat-studio.js*',route=>route.abort());
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);
 await page.evaluate(()=>window.__tlTest.enter(true));await page.locator('#tlBoot').waitFor({state:'detached'});
 for(const [label,id] of [["Материалы","feed"],["Общий чат","chat"],["ЛС","direct"],["Вопросы","questions"],["Профиль","profile"],["OWNER","admin"],["Материалы","feed"]]){
  await page.locator('#mobileNav').getByRole('button',{name:label,exact:true}).tap();
  assert.equal(await page.locator('#'+id+'View').isVisible(),true,mode+' '+label);
  assert.equal(await page.locator('#viewTitle').textContent(),label);
 }
 assert.deepEqual(errors,[]);await page.close();console.log('Navigation passed',mode);
}
}finally{await browser.close();server.close()}
