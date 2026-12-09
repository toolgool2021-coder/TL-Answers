import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
const root=process.cwd();

const fakeFirebase='export const initializeApp=()=>({}),getAuth=()=>({}),getDatabase=()=>({}),ref=(db,path="")=>path,query=x=>x,orderByChild=()=>null,endBefore=()=>null,limitToLast=()=>null,limitToFirst=()=>null,serverTimestamp=()=>Date.now(),onAuthStateChanged=()=>()=>{},onDisconnect=()=>({set:async()=>{},remove:async()=>{}}),onValue=(p,cb)=>{let alive=true;queueMicrotask(()=>{if(alive&&Object.hasOwn(window.__tlMockData||{},p)){const v=window.__tlMockData[p];cb({val:()=>v,exists:()=>v!=null})}});return()=>{alive=false}},set=async(p,v)=>{if(v?.chatClear&&window.__tlDenyClear){const err=new Error("PERMISSION_DENIED");err.code="PERMISSION_DENIED";throw err}(window.__tlWrites??=[]).push({p,v})},push=set,update=set,remove=async()=>{},get=async p=>({val:()=>window.__tlMockData?.[p],exists:()=>true}),createUserWithEmailAndPassword=async()=>{},signInWithEmailAndPassword=async()=>{},signOut=async()=>{},sendPasswordResetEmail=async()=>{};';
const realHtml=readFileSync(resolve(root,'index.html'),'utf8').replace(/https:\/\/www\.gstatic\.com\/firebasejs\/[^'"]+/g,'/mock-firebase.js').replace(/(<script type="module">[\s\S]*?)(<\/script>)/,(_,a,b)=>a+'\nwindow.__tlTest={enter(isOwner){const uid=isOwner===true?OWNER:isOwner==="mod"?"mod-test":"vip-test";state.user={uid,email:"test@example.test"};state.profile={name:isOwner===true?"Toolgool":isOwner==="mod"?"Mod":"VIP",status:"approved"};state.badges={"vip-test":"vip","mod-test":"moderator"};state.connected=true;const now=Date.now();window.__tlMockData={chat:{[now-5000]:{[OWNER]:{uid:OWNER,name:"Toolgool",text:"Привет :tl_crown:",time:now-5000}},[now]:{"vip-test":{uid:"vip-test",name:"VIP",text:"Не мой эмодзи :tl_crown:",time:now}}},chatReactions:{},staffDirectory:{"vip-test":{name:"VIP"},"quiet-test":{name:"Quiet"},"mod-test":{name:"Mod"}},moderationMutes:{},botModeration:{seed:{kind:"mute",actor:"Toolgool",targetName:"VIP",minutes:15,until:now+900000,reason:"Спам",time:now-1000}},directRooms:{"vip-test":{name:"VIP"}},["directRooms/"+uid]:{name:"VIP"}, "directMessages/vip-test":{one:{uid:OWNER,text:"ЛС :tl_heart:",time:now}}};setView("app");openTab("chat");window.tlBootFinish?.()},dm(){openTab("direct")},openDm(){openDirect("vip-test")},encodeImage: imageToJpeg,receiveOwner(){const ts=String(Date.now()+1);receivePublicChat({...state.chat,[ts]:{[OWNER]:{uid:OWNER,name:"Toolgool",text:"Новый золотой импульс",time:Number(ts)}}})},redrawChat(){renderChat()},seedGroups(){state.chat={};botCommands={};botModeration={};localBotReplies=[];chatClear={};chatPageEnd=null;const now=Date.now()-300000;for(const [n,uid,delta] of [[0,OWNER,0],[1,OWNER,5000],[2,OWNER,10000],[3,"vip-test",15000],[4,OWNER,20000],[5,OWNER,180000]]){const ts=String(now+delta);state.chat[ts]={[uid]:{uid,name:uid===OWNER?"Toolgool":"VIP",text:"Group "+n,time:Number(ts)}}}renderChat()},seedClosed(value){state.settings.chatEnabled=!value;renderChat()},seedHistory(n){state.chat={};botCommands={};botModeration={};localBotReplies=[];chatClear={};chatPageEnd=null;const now=Date.now()-600000;for(let i=0;i<n;i++){const ts=String(now+i*1000);state.chat[ts]={[OWNER]:{uid:OWNER,name:"Toolgool",text:"History "+i+" :tl_crown:",time:Number(ts)}}}renderChat()},seedTyping(n){typingRemote={};for(let i=0;i<n;i++){const uid=i===0?OWNER:"typing-"+i;typingRemote[uid]={session:{name:i===0?"Toolgool":i===1?"Nexora":"User"+i,time:Date.now()}}}renderChatTyping()},seedQuiet(){state.chat={};botCommands={};botModeration={};renderChat()},seedMute(until){myChatMute=until;renderChat()},seedClear(){chatClear={actorUid:OWNER,actor:"Toolgool",time:Date.now()+1};renderChat()},seedBot(){const ts=String(Date.now());botCommands[ts]={"vip-test":{kind:"stat_chat",actor:"VIP",time:Number(ts),count:42,people:7}};renderChat()},seedMod(){const ts=String(Date.now()+1000);state.chat[ts]={"mod-test":{uid:"mod-test",name:"Mod",text:"Сообщение модератора",time:Number(ts)}};renderChat()},seedReplies(){const keys=Object.keys(state.chat),first=keys.find(k=>state.chat[k][OWNER]);if(!first)throw Error("fixture missing owner");const ts=String(Date.now()+1000);state.chat[ts]={"vip-test":{uid:"vip-test",name:"VIP",text:"Ответ участника",time:Number(ts),replyTo:first+"_"+OWNER,replyText:":tl_crown: Привет"},[OWNER]:{uid:OWNER,name:"Toolgool",text:"Ответ владельца",time:Number(ts)+1,replyTo:first+"_"+OWNER,replyText:":tl_crown: Привет"}};state.chat[String(Number(ts)+2)]={"vip-test":{uid:"vip-test",name:"VIP",text:"Старый ответ",time:Number(ts)+2,replyTo:"1_missing",replyText:":tl_crown: старый текст"}};renderChat()},seedPosts(){state.posts={owner:{createdBy:OWNER,title:"Owner post",body:"Protected",subject:"Test",category:"Другое",time:1},mod:{createdBy:"mod-test",authorName:"Mod",title:"Mod post",body:"Own post",subject:"Test",category:"Другое",time:2}};renderPosts()}};\n'+b);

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

for(const role of ["member","mod","owner"]){
 const page=await browser.newPage({viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(role=>window.__tlTest.enter(role==="owner"?true:role==="mod"?"mod":false),role);await page.locator('#tlBoot').waitFor({state:'detached'});
 await page.locator('.tl-bot-moderation').waitFor();assert.match(await page.locator('.tl-bot-moderation').innerText(),/Toolgool.*VIP.*15 мин/s);assert.match(await page.locator('.tl-bot-moderation').innerText(),/Спам/);const input=role==="owner"?page.locator('#chatForm .tl-rich-input'):page.locator('#chatInput');
 await input.fill('/');const panel=page.locator('#chatCommandSuggestions');await panel.waitFor();
 assert.equal(await panel.getByRole('button').count(),role==="owner"?12:role==="mod"?10:6);
 assert.equal(await panel.getByRole('button').filter({hasText:'/maintenance'}).count(),role==="owner"?1:0);
 await input.fill('/stat ');await panel.waitFor();await panel.getByRole('button').filter({hasText:'Мои сообщения'}).click();assert.equal(await page.locator('#chatInput').inputValue(),'/stat me ');
 await page.locator('#chatForm button[type=submit]').click();await page.waitForFunction(()=>window.__tlWrites?.some(x=>x.p.startsWith('botCommands/')&&x.v.kind==='stat_me'));assert.equal(await page.evaluate(()=>window.__tlWrites.filter(x=>x.p.startsWith('chat/')).length),0);
 if(role==="mod"){await input.fill('/mute ');await panel.waitFor();assert.equal(await panel.getByRole('button').filter({hasText:'Toolgool'}).count(),0);await panel.getByRole('button').filter({hasText:'VIP'}).click();assert.match(await page.locator('#chatInput').inputValue(),/^\/mute @VIP /);await panel.getByRole('button').filter({hasText:'15 минут'}).click();assert.match(await page.locator('#chatInput').inputValue(),/15m /);await page.locator('#chatForm button[type=submit]').click();await page.locator('dialog.tl-mod-dialog').waitFor();assert.equal(await page.locator('dialog.tl-mod-dialog select').inputValue(),'15');await page.locator('dialog.tl-mod-dialog').getByRole('button',{name:'Отмена'}).click();
 await page.locator('#mobileNav').getByRole('button',{name:'MOD',exact:true}).tap();assert.equal(await page.locator('#adminNav [data-admin="settings"]').isVisible(),false);assert.equal(await page.locator('#adminNav [data-admin="users"]').isVisible(),false);
 }
 await page.locator('#mobileNav').getByRole('button',{name:'Материалы',exact:true}).tap();await page.waitForTimeout(250);await page.evaluate(()=>window.__tlTest.seedPosts());await page.locator('#feedItems .post.tl-owner-message').waitFor();await page.locator('#feedItems .post.tl-mod-message').waitFor();
 assert.equal(await page.locator('#feedItems .post.tl-owner-message').count(),1);assert.equal(await page.locator('#feedItems .post.tl-mod-message').count(),1);
 if(role==="mod"){assert.equal(await page.locator('#feedItems .tl-owner-message').getByRole('button',{name:'Удалить',exact:true}).count(),0);assert.equal(await page.locator('#feedItems .tl-mod-message').getByRole('button',{name:'Удалить',exact:true}).count(),1)}
 assert.deepEqual(errors,[]);await page.close();console.log('Role and commands passed',role);
}


for(const width of [320,360,390,430]){
 const page=await browser.newPage({viewport:{width,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(()=>window.__tlTest.enter(true));await page.locator('#tlBoot').waitFor({state:'detached'});
 await page.locator('#chatItems .tl-owner-message').first().waitFor();await page.evaluate(()=>window.__tlTest.seedReplies());
 const owner=page.locator('#chatItems .tl-owner-message').filter({hasText:'Ответ владельца'}),vip=page.locator('#chatItems .tl-vip-message').filter({hasText:'Ответ участника'}),old=page.locator('#chatItems .message').filter({hasText:'Старый ответ'});
 assert.equal(await owner.locator('.tl-chat-quote .tl-vector-emoji').count(),1);assert.equal(await vip.locator('.tl-chat-quote .tl-vector-emoji').count(),1);assert.equal(await old.locator('.tl-chat-quote .tl-vector-emoji').count(),0);
 assert.match(await owner.locator('.tl-quote-author').innerText(),/Toolgool/);assert.ok(!(await old.locator('.tl-quote-text').innerText()).includes(':tl_'));
 assert.ok(await owner.evaluate(el=>el.querySelector('.tl-chat-quote').compareDocumentPosition(el.querySelector('p')) & Node.DOCUMENT_POSITION_FOLLOWING));
 await owner.locator('.tl-quote-jump').click();await page.locator('#chatItems .tl-quote-target').waitFor();
 const original=page.locator('#chatItems .tl-owner-message').first();await original.locator('summary').click();await original.getByRole('button',{name:'Ответить',exact:true}).click();
 await page.locator('#replyRow').waitFor();assert.equal(await page.locator('#replyRow .tl-vector-emoji').count(),1);
 await page.locator('#chatForm .tl-rich-input').fill('Новый ответ');await page.screenshot({path:'test-artifacts/reply-'+width+'.png'});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.locator('#chatForm button[type=submit]').click();await page.waitForFunction(()=>window.__tlWrites?.some(x=>x.v?.text==='Новый ответ'&&x.v.replyTo&&x.v.replyText));
 assert.equal(await page.locator('#replyRow').isVisible(),false);
 assert.deepEqual(errors,[]);await page.close();console.log('Reply previews passed',width);
}


for(const width of [320,360,390,430]){
 const page=await browser.newPage({viewport:{width,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(()=>window.__tlTest.enter("mod"));await page.locator('#tlBoot').waitFor({state:'detached'});
 await page.locator('#chatItems .tl-owner-message').first().waitFor();await page.evaluate(()=>window.__tlTest.seedMod());
 const msg=page.locator('#chatItems .tl-mod-message').filter({hasText:'Сообщение модератора'});await msg.scrollIntoViewIfNeeded();await msg.waitFor();await page.waitForFunction(()=>document.querySelector('#chatItems .tl-mod-message')?.classList.contains('tl-in-view'));
 assert.equal(await msg.locator('.tl-mod-badge').count(),1);assert.equal(await msg.locator('.tl-mod-circuit em').count(),3);assert.equal(await msg.locator(':scope > .tl-mod-contour i').evaluate(e=>getComputedStyle(e).animationPlayState),'running');
 assert.equal(await msg.locator('.tl-mod-nick').evaluate(e=>getComputedStyle(e).animationName),'tlModNickFlow');assert.equal(await msg.locator('.tl-mod-nick').evaluate(e=>getComputedStyle(e).animationPlayState),'running');
 await page.screenshot({path:'test-artifacts/mod-chat-'+width+'.png'});
 await msg.locator('.tl-mod-link').click();const dialog=page.locator('.tl-mod-profile-dialog');await dialog.waitFor();assert.equal(await dialog.locator('.tl-mod-identity').count(),1);await page.waitForFunction(()=>document.querySelector('.tl-mod-profile-dialog .tl-mod-identity')?.classList.contains('tl-in-view'));assert.equal(await dialog.locator('.tl-mod-profile-particles i').count(),6);assert.equal(await dialog.locator('.tl-mod-profile-orbits i').first().evaluate(e=>getComputedStyle(e).animationPlayState),'running');await page.waitForTimeout(900);await page.screenshot({path:'test-artifacts/mod-profile-'+width+'.png'});await dialog.getByRole('button',{name:'Закрыть профиль'}).click();
 await page.locator('#mobileNav').getByRole('button',{name:'MOD',exact:true}).tap();await page.locator('#modIdentity .tl-mod-identity').waitFor();assert.equal(await page.locator('#adminModeration').isVisible(),true);assert.equal(await page.locator('#adminNav [data-admin="settings"]').isVisible(),false);assert.equal(await page.locator('#moderationSummary .tl-mod-stat').count(),4);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:'test-artifacts/mod-panel-'+width+'.png'});
 await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('#modIdentity .tl-mod-nick').evaluate(e=>getComputedStyle(e).animationName),'none');
 assert.deepEqual(errors,[]);await page.close();console.log('Moderator visual role passed',width);
}


for(const width of [320,360,390,430]){
 const page=await browser.newPage({viewport:{width,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(()=>window.__tlTest.enter(true));await page.locator('.tl-bot-moderation').waitFor();
 await page.evaluate(()=>window.__tlTest.seedBot());const card=page.locator('.tl-bot-message[data-bot-tone="command"]');await card.waitFor();
 assert.match(await card.locator('.tl-bot-caller').innerText(),/VIP/);assert.equal(await card.locator('.tl-bot-command').innerText(),'/stat chat');assert.equal(await card.locator('.tl-bot-tile').count(),2);assert.equal(await card.locator('.tl-bot-mark .tl-bot-body').evaluate(e=>getComputedStyle(e).animationName),'tlRobotFloat');assert.equal(await card.evaluate(e=>getComputedStyle(e).animationName),'tlBotAssemble');
 assert.equal(await page.locator('.tl-bot-moderation .tl-bot-call').count(),0);await card.scrollIntoViewIfNeeded();await page.waitForTimeout(1150);await page.screenshot({path:'test-artifacts/bot-'+width+'.png'});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await card.locator('.tl-bot-fx i').evaluate(e=>getComputedStyle(e).animationName),'none');assert.deepEqual(errors,[]);await page.close();console.log('Bot identity passed',width);
}


for(const role of ["owner","mod","member"]){
 const page=await browser.newPage({viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});await page.route('https://**/*',r=>r.abort());
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(role=>window.__tlTest.enter(role==="owner"?true:role==="mod"?"mod":false),role);await page.locator('#chatItems .tl-owner-message').waitFor();
 const input=role==="owner"?page.locator('#chatForm .tl-rich-input'):page.locator('#chatInput');
 await input.fill('/');assert.equal(await page.locator('#chatCommandSuggestions button').filter({hasText:'/clear'}).count(),role==="owner"?1:0);
 await input.fill('/clear');await page.locator('#chatForm button[type=submit]').click();
 if(role==="owner"){const d=page.locator('.tl-clear-dialog');await d.waitFor();assert.equal(await page.evaluate(()=>window.__tlWrites?.length||0),0);await page.evaluate(()=>window.__tlDenyClear=true);await d.getByRole('button',{name:'Очистить чат',exact:true}).click();await d.locator('.tl-clear-status[data-state="error"]').waitFor();assert.match(await d.locator('.tl-clear-status').innerText(),/database.rules.json/);assert.equal(await page.evaluate(()=>window.__tlWrites?.length||0),0);await page.evaluate(()=>window.__tlDenyClear=false);await d.getByRole('button',{name:'Очистить чат',exact:true}).click();await page.waitForFunction(()=>window.__tlWrites?.some(x=>x.v?.chatClear&&x.v.chat===null&&x.v.chatReactions===null&&x.v.botCommands===null));await page.evaluate(()=>window.__tlTest.seedClear());assert.equal(await page.locator('#chatItems .tl-owner-message').count(),0);assert.match(await page.locator('#chatItems .tl-bot-message').innerText(),/Чат очищен/)}else{await page.locator('.tl-command-result').waitFor();assert.equal(await page.evaluate(()=>window.__tlWrites?.length||0),0)}
 await page.close();
}


for(const role of ["member","mod","owner"]){
 const page=await browser.newPage({viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(role=>window.__tlTest.enter(role==="owner"?true:role==="mod"?"mod":false),role);await page.locator('#chatItems .tl-owner-message').waitFor();
 const input=role==="owner"?page.locator('#chatForm .tl-rich-input'):page.locator('#chatInput');
 if(role==="member"){await page.evaluate(()=>window.__tlTest.seedMute(Date.now()+30000));assert.equal(await page.locator('#chatForm').isVisible(),false);assert.equal(await page.locator('#chatMuteLock').isVisible(),true);await page.evaluate(()=>window.__tlTest.seedMute(0));assert.equal(await page.locator('#chatForm').isVisible(),true)}
 else{await page.evaluate(()=>window.__tlTest.seedQuiet());await input.fill('/mute ');await page.locator('#chatCommandSuggestions button').filter({hasText:'Quiet'}).waitFor();await input.fill('/stat staff');await page.locator('#chatForm button[type=submit]').click();await page.locator('#chatItems .tl-bot-local').filter({hasText:'Статистика модерации'}).waitFor();assert.equal(await page.locator('#chatView').isVisible(),true);await input.fill('/mutes all');await page.locator('#chatForm button[type=submit]').click();await page.locator('#chatItems .tl-bot-local').filter({hasText:'Активные муты'}).waitFor();assert.equal(await page.locator('#chatView').isVisible(),true)}
 assert.deepEqual(errors,[]);await page.close();
}

{
 const page=await browser.newPage({viewport:{width:320,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(()=>window.__tlTest.enter(false));await page.locator('#chatItems .tl-owner-message').waitFor();
 await page.evaluate(()=>window.__tlTest.seedTyping(1));assert.equal(await page.locator('#chatTypingText').innerText(),'Toolgool печатает…');
 await page.evaluate(()=>window.__tlTest.seedTyping(2));assert.equal(await page.locator('#chatTypingText').innerText(),'Toolgool, Nexora печатают…');
 await page.evaluate(()=>window.__tlTest.seedTyping(7));assert.equal(await page.locator('#chatTypingText').innerText(),'Toolgool и ещё 6 участников печатают…');
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.evaluate(()=>window.__tlTest.seedTyping(0));assert.equal(await page.locator('#chatTyping').isVisible(),false);
 await page.locator('#chatInput').fill('Тест набора');await page.waitForFunction(()=>window.__tlWrites?.some(x=>x.p.startsWith('chatTyping/')&&x.v.name==='VIP'));assert.ok(await page.evaluate(()=>window.__tlWrites.filter(x=>x.p.startsWith('chatTyping/')).every(x=>Object.keys(x.v).sort().join(',')==='name,time')));
 await page.close();console.log('Typing presence passed');
}

for(const role of ["member","mod","owner"]){
 const page=await browser.newPage({viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(role=>window.__tlTest.enter(role==="owner"?true:role==="mod"?"mod":false),role);await page.locator('#chatItems .tl-owner-message').waitFor();
 await page.evaluate(()=>window.__tlTest.seedClosed(true));assert.equal(await page.locator('#chatForm').isVisible(),role!=="member");assert.equal(await page.locator('#chatMuteLock').isVisible(),role==="member");
 if(role==="member")assert.equal(await page.locator('#chatLockTitle').innerText(),'Общий чат закрыт');
 await page.evaluate(()=>window.__tlTest.seedClosed(false));assert.equal(await page.locator('#chatForm').isVisible(),true);
 if(role==="owner"){
 await page.evaluate(()=>window.__tlTest.seedHistory(300));const root=page.locator('#chatItems');assert.equal(await root.locator('.message').count(),24);assert.match(await root.locator('.message').last().innerText(),/History 299/);
 await root.getByRole('button',{name:'↑ Более ранние сообщения'}).click();assert.equal(await root.locator('.message').count(),24);assert.match(await root.locator('.message').last().innerText(),/History 275/);
 await root.getByRole('button',{name:'К последним сообщениям'}).click();assert.match(await root.locator('.message').last().innerText(),/History 299/);
 await page.waitForTimeout(250);const paused=await root.locator('.message:not(.tl-in-view) .tl-signature-letter').first().evaluate(el=>getComputedStyle(el).animationPlayState);assert.ok(paused.split(',').every(v=>v.trim()==='paused'));
 await page.screenshot({path:'test-artifacts/history-window.png'});
 }
 assert.deepEqual(errors,[]);await page.close();
}


{
 const page=await browser.newPage({viewport:{width:320,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await page.route('https://**/*',r=>r.abort());const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(()=>window.__tlTest.enter(true));await page.locator('#chatItems .tl-owner-message').waitFor();
 await page.evaluate(()=>window.__tlTest.seedGroups());const rows=page.locator('#chatItems .message');assert.equal(await rows.count(),6);assert.equal(await rows.nth(0).locator('.meta').isVisible(),true);assert.equal(await rows.nth(1).locator('.meta').isVisible(),false);assert.equal(await rows.nth(2).locator('.meta').isVisible(),false);assert.equal(await rows.nth(4).locator('.meta').isVisible(),true);assert.equal(await rows.nth(5).locator('.meta').isVisible(),true);assert.equal(await rows.nth(1).locator('.tl-group-time').count(),1);assert.equal(await rows.nth(1).locator('summary').count(),1);assert.match(await rows.nth(1).locator('.tl-group-time').innerText(),/^\d{2}:\d{2}$/);assert.ok((await rows.nth(1).boundingBox()).height<=48,"Short grouped message must stay compact");assert.ok((await rows.nth(1).boundingBox()).height<(await rows.nth(0).boundingBox()).height);await rows.nth(1).locator('summary').click();await rows.nth(1).getByRole('button',{name:'Ответить',exact:true}).waitFor();await rows.nth(1).locator('summary').click();
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:'test-artifacts/grouped-chat.png'});
 const results=await page.evaluate(async()=>{const canvas=document.createElement('canvas');canvas.width=1600;canvas.height=1200;const ctx=canvas.getContext('2d');const image=ctx.createImageData(1600,1200);let seed=17;for(let i=0;i<image.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;image.data[i]=seed&255;image.data[i+1]=(seed>>>8)&255;image.data[i+2]=(seed>>>16)&255;image.data[i+3]=255}ctx.putImageData(image,0,0);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));const file=new File([blob],'large.png',{type:'image/png'});const native=await window.__tlTest.encodeImage(file,{avatar:true});const bitmap=window.createImageBitmap;window.createImageBitmap=async()=>{throw new Error('The source image could not be decoded')};let fallback,broken;try{fallback=await window.__tlTest.encodeImage(file,{avatar:true});try{await window.__tlTest.encodeImage(new File(['invalid'],'broken.jpg',{type:'image/jpeg'}),{avatar:true})}catch(e){broken=e.message}}finally{window.createImageBitmap=bitmap}return{size:file.size,native:native.length,fallback:fallback.length,valid:native.startsWith('data:image/jpeg;base64,')&&fallback.startsWith('data:image/jpeg;base64,'),broken}});
 assert.ok(results.size>2e6);assert.ok(results.native<=120000&&results.fallback<=120000&&results.valid);assert.match(results.broken,/Не удалось открыть изображение/);assert.deepEqual(errors,[]);await page.close();console.log('Grouping and image compression passed',results);
}


for(const role of ["member","mod","owner"]){
 const page=await browser.newPage({viewport:{width:360,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});await page.route('https://**/*',r=>r.abort());
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(role=>window.__tlTest.enter(role==="owner"?true:role==="mod"?"mod":false),role);await page.locator('#chatItems .tl-owner-message').waitFor();
 assert.equal(await page.locator('.tl-owner-received').count(),0);
 await page.evaluate(()=>{const root=document.querySelector('#chatItems');root.scrollTop=root.scrollHeight;window.__tlTest.receiveOwner()});
 const msg=page.locator('#chatItems .message').filter({hasText:'Новый золотой импульс'});assert.equal(await msg.count(),1);
 if(role!=="owner"){assert.equal(await msg.locator('.tl-owner-receive-fx').count(),1);assert.match(await msg.evaluate(e=>getComputedStyle(e).animationName),/^tlReceive/);await page.waitForTimeout(160);await page.evaluate(()=>window.__tlTest.redrawChat());assert.ok(await msg.evaluate(e=>parseFloat(e.style.getPropertyValue('--tl-arrival-elapsed'))>=100));await page.screenshot({path:'test-artifacts/owner-receive-'+role+'.png'});await page.waitForTimeout(1550);assert.equal(await msg.locator('.tl-owner-receive-fx').count(),0);await page.evaluate(()=>window.__tlTest.redrawChat());assert.equal(await page.locator('.tl-owner-received').count(),0)}
 else assert.equal(await page.locator('.tl-owner-received').count(),0);
 assert.deepEqual(errors,[]);await page.close();
}


for(const width of [320,360,390,430]){
 const page=await browser.newPage({viewport:{width,height:760},isMobile:true,hasTouch:true,deviceScaleFactor:1});await page.route('https://**/*',r=>r.abort());
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:'+port+'/index.html?fixture=1');await page.waitForFunction(()=>!!window.__tlTest);await page.evaluate(()=>window.__tlTest.enter(false));await page.locator('#chatItems .tl-owner-message').first().waitFor();
 const msg=page.locator('#chatItems .tl-owner-message').first();await msg.scrollIntoViewIfNeeded();assert.equal(await msg.locator(':scope > .tl-sovereign-contour').count(),1);
 await msg.locator('.tl-owner-link').click();const profile=page.locator('.tl-sovereign-dialog');await profile.waitFor();await profile.locator('.tl-sovereign-identity').waitFor();assert.equal(await profile.locator('.tl-sovereign-avatar-crest svg').count(),1);assert.equal(await profile.locator('.tl-sovereign-ribbons').count(),1);assert.equal(await profile.locator('.tl-sovereign-contour').count(),1);assert.equal(await profile.locator('.tl-crown-center').count(),1);await page.waitForTimeout(1000);
 assert.ok(await profile.evaluate(el=>el.scrollWidth<=el.clientWidth+2));await page.screenshot({path:'test-artifacts/owner-sovereign-'+width+'.png'});
 await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await profile.locator('.tl-sovereign-avatar-ring i').evaluate(e=>getComputedStyle(e,'::before').animationName),'none');await profile.getByRole('button',{name:'Закрыть профиль'}).click();assert.deepEqual(errors,[]);await page.close();
}

}finally{await browser.close();server.close()}
