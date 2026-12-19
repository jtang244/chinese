const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
try{
const live=process.argv[2]
const p=await browser.newPage({viewport:{width:1360,height:920}})
p.setDefaultTimeout(5000)
const errors=[]
p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
await p.goto((live||require('url').pathToFileURL(process.cwd()+'/index.html').href)+'#cantonese')
await p.evaluate(()=>document.fonts.ready)
const click=s=>p.locator(s).first().click()
await p.waitForSelector('.hk')
if(!live)await p.screenshot({path:'cantonese.png'})
await click('.outline')
for(let i=0;i<6;i++){
 await click('dialog .toneGrid button')
 await click('dialog .primary')
}
assert.equal(await p.locator('dialog h2').textContent(),'Score · 1 / 6')
await click('.close')
await p.setViewportSize({width:375,height:820})
if(!live)await p.screenshot({path:'.voice/phone.png'})
await click('.hk .primary')
await click('.pair')
await p.waitForFunction(()=>sound.src.includes('-yue')&&sound.currentTime>0)
await click('.playtools input')
if(!live)await p.screenshot({path:'.voice/card.png'})
await click('#micControls button')
await p.waitForFunction(()=>recorder?.state==='recording')
await p.waitForTimeout(450)
await click('#micControls button')
await click('#micControls button:last-child')
await p.waitForFunction(()=>sound.src.startsWith('blob:')&&sound.currentTime>0)
for(let i=0;i<5;i++)await click('.actions .primary')
assert(await p.evaluate(()=>recordURL===null&&!recorder))
await click('.finish .primary')
for(let i=0;i<5;i++){
 await click('.reveal')
 await click(i?'.actions .primary':'.actions button')
}
await click('.finish button')
await click('.reveal')
await click('.actions .primary')
await click('nav a[href="#cantonese"]')
await p.reload()
await p.waitForSelector('.recall a')
assert.equal(await p.evaluate(()=>practiced().length),5)
for(const width of [320,390,768,950,1200]){
 await p.setViewportSize({width,height:850})
 assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),width)
}
await p.evaluate(async()=>{
 const paths=phrases.flatMap(c=>[c.id+'-yue',c.id+'-mand']).concat(tones.map((_,i)=>'tone'+(i+1)))
 while(paths.length)await Promise.all(paths.splice(0,6).map(src=>new Promise((resolve,reject)=>{
 const a=new Audio('speech/'+src+'.mp3')
 a.onloadedmetadata=()=>a.duration>.25?resolve():reject(src)
 a.onerror=()=>reject(src)
 })))
})
assert.deepEqual(errors,[])
console.log('Cantonese checks passed')
}finally{await browser.close()}
})()
