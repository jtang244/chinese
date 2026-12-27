const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:320,height:800}})
  p.setDefaultTimeout(12000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const base=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/index.html').href
  await p.goto(base)
  await p.getByText('Daily lesson',{exact:true}).click()
  for(let i=0;i<5;i++){await p.click('.actions .primary');await require('./trace-helper.cjs')(p)}
  assert.equal(await p.getAttribute('.nextLesson','href'),'#lesson-2')
  await p.goto(base+'#learn')
  await p.getByText('Next lesson',{exact:true}).click()
  await p.waitForURL(/#lesson-2$/)
  await p.evaluate(()=>{
   state.words=Object.fromEntries(wordList.slice(0,5).map(w=>[w.term,{last:0,box:0}]))
   save()
  })
  const snapshot=()=>p.evaluate(()=>JSON.stringify([state.quiz,state.wordReview,state.yueDaily,state.known,state.words,state.yueHistory]))
  for(const [home,route] of [['learn','quiz'],['words','word-quiz'],['cantonese','cantonese-quiz']]){
   await p.goto(base+'#'+route)
   if(route==='quiz')await p.click('.finish .primary')
   const finish=()=>p.evaluate(route=>{
    for(let i=0;i<5;i++){
     if(route==='quiz'){answer(session.questions[i].h);forward()}
     else if(route==='word-quiz'){answerWord(wordRound.list[i].term);forwardWord()}
     else scoreDaily(true)
    }
   },route)
   await p.waitForSelector('.study .panel:not(.finish)')
   await finish()
   const before=await snapshot()
   for(let round=0;round<2;round++){
    await p.getByText('New quiz',{exact:true}).click()
    await finish()
    assert.equal(await snapshot(),before)
   }
   await p.goto(base+'#'+home)
   await p.waitForSelector('.dailyScore')
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),home)
   await p.getByText('New quiz',{exact:true}).click()
   await p.waitForSelector('.study .panel:not(.finish)')
   await finish()
   assert.equal(await snapshot(),before)
  }
  assert.deepEqual(errors,[])
  console.log('Lesson navigation and unlimited quizzes passed')
 }finally{await browser.close()}
})()
