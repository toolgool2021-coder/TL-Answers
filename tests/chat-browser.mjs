import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFileSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
const root=process.cwd();
const server=createServer((req,res)=>{try{const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(!path.startsWith(root+'/'))throw Error('invalid path');res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[extname(path)]||'text/plain');res.end(readFileSync(path))}catch{res.writeHead(404);res.end()}});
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
 await page.screenshot({path:'test-artifacts/picker-'+width+'.png'});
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
}finally{await browser.close();server.close()}
