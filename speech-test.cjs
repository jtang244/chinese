const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
try{
const live=process.argv[2]
const p=await browser.newPage({viewport:{width:1360,height:920}})
p.setDefaultTimeout(12000)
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
assert.equal(await p.locator('dialog[open] h2').textContent(),'Score · 1 / 6')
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
assert(await p.evaluate(()=>phrases.length===1000&&new Set(phrases.map(c=>c.yue.replace(/\p{P}/gu,''))).size===1000&&phrases.every((c,i)=>c.id===i&&c.jp&&c.pinyin&&c.en&&scenes[lessonFor(i)].items.includes(c))&&scenes.length===104))
await p.fill('#phraseFind','neighbor')
await click('#sceneList a')
await click('.roles button:nth-child(3)')
await click('#playTalk')
await p.waitForSelector('#turn1.active')
assert(await p.evaluate(()=>!autoPlay&&turn===1&&document.querySelector('#turn1 .model').hidden))
await click('#turn1 .checkLine')
await p.waitForFunction(()=>sound.src.includes('41-yue')&&sound.currentTime>0)
if(!live)await p.screenshot({path:'.voice/conversation.png'})
await click('.dialogue .heading a')
await p.fill('#phraseFind','')
await p.selectOption('#topicSelect select','12')
await p.locator('#sceneList a').last().click()
await click('.dialogue .playtools a')
await click('.pair')
await p.waitForFunction(()=>sound.src.includes('990-yue')&&sound.currentTime>0)
await click('.oral .heading a')
await click('.recall a')
await click('.reveal')
await click('.actions button')
await p.waitForSelector('.listenChoice')
await p.reload()
await p.waitForSelector('.listenChoice')
assert(await p.evaluate(()=>drill.pos===1&&drill.miss.length===1))
for(let i=1;i<5;i++){
 if(i%2){
  await p.locator('.listenChoice button:nth-child(2)').nth(await p.evaluate(()=>drill.choices[drill.pos].indexOf(drill.list[drill.pos]))).click()
  await click('.oral .primary')
 }else{
  await click('.reveal')
  await click('.actions .primary')
 }
}
await p.reload()
await p.waitForSelector('.reviewLine')
assert(await p.evaluate(()=>drill.finished&&drill.miss.length===1&&!state.quiz))
await p.evaluate(()=>{const now=Date.now();window.Date=class extends Date{constructor(...args){super(...(args.length?args:[now+86400000]))}};const missed=drill.miss[0];render();if(drill.list[0]!==missed||drill.pos!==0)throw Error('review rollover')})
if(!live)await p.evaluate(async()=>{
 const paths=phrases.flatMap(c=>[c.id+'-yue',c.id+'-mand']).concat(tones.map((_,i)=>'tone'+(i+1)))
 const players=Array.from({length:10},()=>new Audio())
 while(paths.length)await Promise.all(paths.splice(0,10).map((src,i)=>new Promise((resolve,reject)=>{
 const a=players[i]
 a.onloadedmetadata=()=>a.duration>.25?resolve():reject(src)
 a.onerror=()=>reject(src)
 a.src='speech/'+src+'.mp3'
 })))
})
assert.deepEqual(errors,[])
console.log('Cantonese checks passed')
}finally{await browser.close()}
})()
