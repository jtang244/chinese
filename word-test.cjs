const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1360,height:960}})
  const base=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/index.html').href
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(10000)
  const click=s=>p.locator(s).first().click()
  await p.goto(base+'#words')
  await p.waitForSelector('.wordHero')
  await p.evaluate(()=>document.fonts.ready)
  assert(await p.evaluate(()=>wordMap.size===2000&&wordLessons.length===400&&wordLessons.every(l=>l.items.length===5)&&wordList.every(w=>w.term.length>=2&&w.py.split(' ').length===w.term.length&&(!w.example||w.example.includes(w.term)))))
  if(!process.argv[2])await p.screenshot({path:'.voice/words.png'})
  await p.fill('#wordFind','dian4nao3')
  await click('.resultWord button')
  assert.equal(await p.textContent('dialog .glyph'),'电脑')
  await click('.lessonLink')
  await p.waitForSelector('.wordSteps')
  await click('.wordEntry .sound')
  await p.waitForFunction(()=>sound.currentTime>0)
  await click('.wordEntry .example .sound')
  await p.waitForFunction(()=>sound.src.includes('-example')&&sound.currentTime>0)
  await p.evaluate(()=>stop())
  await p.mouse.move(0,0)
  await p.waitForTimeout(250)
  if(!process.argv[2])await p.screenshot({path:'words.png'})
  for(let i=0;i<5;i++){await click('.actions .primary');await require('./trace-helper.cjs')(p)}
  await click('.finish .primary')
  await p.waitForSelector('.wordPrompt')
  for(let i=0;i<5;i++){
   const q=await p.evaluate(()=>wordRound.list[wordRound.pos])
   if(q.type===2){
    for(const h of q.term)await p.locator('.assembly .steps button:enabled').filter({hasText:h}).first().click()
    await click('.assembly .primary')
   }else await p.locator('.options button').nth(q.options.indexOf(q.term)).click()
   await click('.panel>.primary')
  }
  assert(await p.evaluate(()=>wordRound.score===5&&learned().length===0&&practiced().length===0))
  await p.goto(base+'#word-quiz')
  await p.waitForFunction(()=>wordRound.daily)
  await p.reload()
  assert(await p.evaluate(()=>wordRound.list.length===5&&wordRound.daily))
  for(const width of [320,390,768,950,1280]){
   await p.setViewportSize({width,height:820})
   for(const page of ['words','word-238','word-400']){
    await p.goto(base+'#'+page)
    await p.waitForSelector(page==='words'?'.wordHero':'.wordSteps')
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),width+' '+page)
   }
  }
  await click('.wordEntry .sound')
  await p.waitForFunction(()=>sound.currentTime>0&&sound.src.includes('sounds/'))
  if(!process.argv[2])await p.evaluate(async()=>{
   const players=Array.from({length:8},()=>new Audio())
   const paths=wordList.flatMap(w=>w.example?[wordAudio(w),wordAudio(w,true)]:[wordAudio(w)])
   while(paths.length)await Promise.all(paths.splice(0,8).map((src,i)=>new Promise((resolve,reject)=>{
    const a=players[i];a.onloadedmetadata=()=>a.duration>.2?resolve():reject(src);a.onerror=()=>reject(src);a.src=src
   })))
  })
  assert.deepEqual(errors,[])
  console.log('Word course passed')
 }finally{await b.close()}
})()
