const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:320,height:740},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.setDefaultTimeout(6000)
  const base=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/index.html').href
  await p.goto(base+'#learn')
  await p.evaluate(()=>toggle('一'))
  const bars=()=>p.locator('.skillBars progress').evaluateAll(list=>list.map(el=>el.value))
  assert.deepEqual(await bars(),[1,0])
  await p.click('.recallLink')
  const ready=()=>p.waitForSelector('.recallTools button:first-child:enabled')
  await ready()
  assert.equal(await p.evaluate(()=>customRound.questions.every(q=>q.prompt==='一'&&q.type==='writing')),true)
  await p.click('.recallTools button:last-child')
  assert.deepEqual(await bars(),[1,0])
  await p.goto(base+'#custom-characters')
  for(const t of ['meaning','pinyin','listening'])await p.uncheck('input[value='+t+']')
  await p.check('input[value=writing]')
  await p.selectOption('#customScope','learned')
  await p.fill('#quantity','3')
  await p.click('form button')
  const draw=async reverse=>{
   const {x,y,width}=await p.locator('#recallPad svg').boundingBox()
   const points=await p.evaluate(()=>strokeData['一'].medians[0])
   if(reverse)points.reverse()
   const scale=(width-24)/1024
   for(const [i,[a,h]] of points.entries()){
    await p.mouse.move(x+12+a*scale,y+12+(900-h)*scale,{steps:i?3:1})
    if(!i)await p.mouse.down()
   }
   await p.mouse.up()
  }
  for(let n=1;n<=3;n++){
   await ready()
   assert.match(await p.innerText('.recallPrompt'),/one\s+yī/)
   assert(!((await p.innerText('main')).includes('一')))
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
   if(n===1){
    if(process.env.CAPTURE)await p.screenshot({path:'/tmp/recall-mobile.png'})
    await draw(true)
    assert.match(await p.innerText('#recallHint'),/retry|again/)
    assert.equal(await p.evaluate(()=>recallCount('一')),0)
   }
   await draw(false)
   await p.waitForSelector('.skillBars')
   await p.evaluate(()=>chooseCustom(0))
   assert.deepEqual(await bars(),[1,n])
   assert.equal(await p.evaluate(()=>all.filter(c=>recallCount(c.han)===recallGoal).length),Number(n===3))
   await p.click('.panel>.primary')
  }
  assert.match(await p.innerText('h1'),/3 \/ 3/)
  await p.goto(base+'#learn')
  await p.reload()
  assert.deepEqual(await bars(),[1,1])
  await p.click('.tools button')
  const download=p.waitForEvent('download')
  await p.click('dialog .playtools button')
  const file=await (await download).path()
  assert.equal(JSON.parse(require('fs').readFileSync(file,'utf8')).written['一'],3)
  await p.evaluate(()=>{state.written={};save()})
  await p.setInputFiles('#restore',file)
  await p.click('#importNotice button')
  assert.deepEqual(await bars(),[1,1])
  await p.evaluate(()=>{
   for(const c of all.slice(0,4))state.known[c.han]={last:0,box:0}
   save()
  })
  await p.goto(base+'#quiz')
  await p.click('.finish .primary')
  await p.evaluate(()=>{
   while(session.questions[session.index].type!==3){answer(session.questions[session.index].h);forward()}
  })
  await ready()
  await p.reload()
  await ready()
  await p.click('.recallTools button:last-child')
  assert(await p.evaluate(()=>session.questions[session.index].answer==='miss'&&!pendingMisses().length))
  assert.deepEqual(errors,[])
  console.log('Writing recall, three-answer threshold, daily resume and separate progress passed')
 }finally{await browser.close()}
})()
