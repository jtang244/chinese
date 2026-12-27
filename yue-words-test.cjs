const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:320,height:820}})
  p.setDefaultTimeout(7000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  const base=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/index.html').href
  await p.goto(base+'#cantonese')
  await p.click('.yueLink')
  await p.waitForSelector('#yueGrid a')
  assert.equal(await p.locator('#yueGrid a').count(),100)
  assert(await p.evaluate(()=>new Set(yueWords.map(w=>w.yue)).size===100&&yueTopics.every(t=>t.items.length===5)&&yueWords.every(w=>{
   const c=phrases[w.id],i=c.yue.replace(/\p{P}/gu,'').indexOf(w.yue)
   const q=customQuestion(w,'yuewords','listening',yueWords)
   return i>=0&&c.jp.split(' ').slice(i,i+w.yue.length).join(' ')===w.jp&&q.options.filter(x=>c.yue.includes(x)).length===1
  })))
  for(const q of ['奶茶','naai caa','naai5 caa4','milk tea']){
   await p.fill('.yueTools input',q)
   assert.equal(await p.locator('#yueGrid a').count(),1)
  }
  await p.fill('.yueTools input','')
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await p.click('.hk .primary')
  await p.click('.yuePlay button:last-child')
  await p.waitForFunction(()=>sound.currentTime>0&&sound.playbackRate===.72)
  for(let i=0;i<5;i++){
   await p.waitForURL('**#yue-word-'+(i+1))
   await p.click('.actions .primary')
   await require('./trace-helper.cjs')(p)
  }
  await p.click('.finish .primary')
  await p.waitForSelector('.options')
  assert(await p.evaluate(()=>customRound.questions.length===5&&customRound.questions.every(q=>state.yueWords.includes(q.prompt))&&!practiced().length&&!learned().length))
  await p.goto(base+'#words')
  await p.click('.yueLink')
  await p.reload()
  await p.selectOption('.yueTools select','known')
  assert.equal(await p.locator('#yueGrid a').count(),5)
  await p.click('.customLink')
  await p.selectOption('#customScope','learned')
  await p.click('form button')
  await p.waitForSelector('.options')
  assert(await p.evaluate(()=>customRound.questions.every(q=>state.yueWords.includes(q.prompt))))
  await p.goto(base+'#yue-word-100')
  await p.waitForSelector('.yueStudy')
  assert(await p.evaluate(()=>yueWords.every(w=>{
   yueStudy(w)
   return $('.example mark').textContent===w.yue&&document.body.scrollWidth<=innerWidth
  })))
  assert.deepEqual(errors,[])
  console.log('Cantonese vocabulary passed')
 }finally{await b.close()}
})()
