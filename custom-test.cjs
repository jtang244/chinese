const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:320,height:840}})
  p.setDefaultTimeout(7000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const base=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/index.html').href
  await p.goto(base)
  await p.click('.customLink')
  await p.selectOption('#customScope','learned')
  assert(await p.isDisabled('form button'))
  await p.selectOption('#customScope','all')
  for(const n of ['0','101','1.5','']){
   await p.fill('#quantity',n)
   assert(await p.isDisabled('form button'))
  }
  await p.fill('#quantity','3')
  for(const t of ['meaning','listening','pinyin'])await p.uncheck('input[value='+t+']')
  assert(await p.isDisabled('form button'))
  await p.check('input[value=pinyin]')
  await p.click('form button')
  await p.waitForSelector('.options')
  assert(await p.evaluate(()=>customRound.questions.length===3&&customRound.questions.every(q=>q.type==='pinyin')))
  for(let i=0;i<3;i++){
   await p.evaluate(i=>{
    const q=customRound.questions[i]
    chooseCustom(q.options.findIndex(v=>(v===q.answer)===(i!==0)))
   },i)
   await p.click('.panel>.primary')
  }
  assert.match(await p.innerText('h1'),/2 \/ 3/)
  await p.click('button:has-text("Retry missed")')
  assert.equal(await p.evaluate(()=>customRound.questions.length),1)
  await p.click('.heading a')
  await p.reload()
  assert.equal(await p.inputValue('#quantity'),'3')
  assert.equal(await p.locator('input:checked').count(),1)
  await p.evaluate(()=>{
   state.known[all[0].han]={last:0,box:0}
   state.words={[wordList[0].term]:{last:0,box:0}}
   state.spoken=[0]
   save()
  })
  for(const subject of ['words','radicals','cantonese','characters']){
   await p.goto(base+'#'+(subject==='characters'?'learn':subject))
   await p.click('.customLink')
   assert.equal(await p.inputValue('#subject'),subject==='characters'?'cantonese':subject)
   await p.selectOption('#subject',subject)
   await p.fill('#quantity','100')
   if(subject!=='radicals')await p.selectOption('#customScope','learned')
   for(const t of await p.locator('input[type=checkbox]').all())await t.check()
   await p.click('form button')
   await p.waitForSelector('.custom .question, .recallPrompt')
   assert(await p.evaluate(()=>{
    const {questions,settings}=customRound
    return questions.length===100&&new Set(questions.map(q=>q.type)).size===(settings.subject==='characters'?4:3)&&
     questions.every(q=>q.answer&&new Set(q.options).size===(settings.learned?1:4)&&q.options.includes(q.answer))&&
     (!settings.learned||new Set(questions.map(q=>q.prompt)).size===1)&&document.body.scrollWidth<=innerWidth
   }),subject)
   if(subject!=='radicals'){
    await p.evaluate(()=>{customRound.index=customRound.questions.findIndex(q=>q.type==='listening');showCustom()})
    await p.waitForFunction(()=>sound.currentTime>0)
    await p.getByText('Reveal answer',{exact:true}).click()
    await p.getByText('Missed it',{exact:true}).click()
    assert(await p.evaluate(()=>customRound.questions[customRound.index].pick===null))
   }
  }
  assert(await p.evaluate(()=>!state.quiz&&!state.wordReview&&!state.yueDaily))
  for(const size of [2,3,6]){
   for(const subject of ['characters','words','yuewords','cantonese']){
    assert(await p.evaluate(({size,subject})=>{
     state.known=Object.fromEntries(all.slice(0,size).map(c=>[c.han,{last:0,box:0}]))
     state.words=Object.fromEntries(wordList.slice(0,size).map(w=>[w.term,{last:0,box:0}]))
     state.yueWords=yueWords.slice(0,size).map(w=>w.yue)
     state.spoken=phrases.slice(0,size).map(c=>c.id)
     buildCustom({subject,count:30,learned:true,types:modesFor(subject)})
     const allowed=customItems(subject,true)
     return customRound.questions.every(q=>{
      const cards=allowed.map(item=>customCard(item,subject,q.type))
      return cards.some(c=>c.prompt===q.prompt)&&q.options.includes(q.answer)&&
       q.options.every(v=>cards.some(c=>c.answer===v))&&
       (q.type!=='meaning'||q.options.length===Math.min(4,size))
     })
    },{size,subject}),subject+' '+size)
   }
  }
  assert.deepEqual(errors,[])
  console.log('Custom quiz passed')
 }finally{await b.close()}
})()
