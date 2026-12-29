const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:390,height:840}})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const base=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/index.html').href
 const click=s=>p.locator(s).first().click()
 const page=async (hash,selector)=>{await p.goto(base+'#'+hash);await p.waitForSelector(selector)}
 await page('missed','.missed')
 assert.equal(await p.locator('.missedRow').count(),0)
 await page('characters','.mini')
 await click('.mini button')
 await click('.pinWord')
 await p.waitForSelector('.missedRow')
 assert.equal(await p.evaluate(()=>state.misses['我'].count),0)
 await p.evaluate(()=>{
  localStorage.setItem(key,JSON.stringify({known:{'你':{last:day(),box:0},'我':{last:0,box:0}},words:{},days:[],speed:1,active:0}))
 })
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>pendingMisses()),['你'])
 await page('quiz','.finish button')
 await click('.finish button')
 await p.waitForSelector('.options, .recallTools')
 await p.evaluate(()=>{
  if(session.questions[0].h!=='你')session.questions.reverse()
  session.questions[0].type=0
  answer(session.questions[0].options.find(h=>h!=='你'))
 })
 const daily=await p.evaluate(()=>JSON.stringify(state.quiz))
 await page('word-test-1','.wordPrompt')
 await p.evaluate(()=>answerWord(''))
 await page('missed','.missedRow')
 assert.equal(await p.locator('.missedRow').count(),2)
 assert.equal(await p.evaluate(()=>pendingMisses()[0].length),1)
 await click('.roles button:nth-child(3)')
 assert.equal(await p.locator('.missedRow').count(),1)
 await click('.roles button:first-child')
 for(let round=0;round<2;round++){
  await click('.missed .panel .primary')
  await p.waitForSelector('.missed .options')
  for(let i=0;i<2;i++){
   await p.locator('.options button').nth(await p.evaluate(()=>{const q=state.retry.questions[state.retry.index];return q.options.indexOf(q.t)})).click()
   if(!i){await p.reload();await p.waitForSelector('.missed [role=status]')}
   await click('.missed .panel .primary')
  }
  await click('.finish .primary')
  await p.waitForSelector('.roles')
  assert.equal(await p.locator('.missedRow').count(),round?0:2)
 }
 assert.equal(await p.evaluate(()=>JSON.stringify(state.quiz)),daily)
 assert.deepEqual(errors,[])
 console.log('Commonly missed tests passed')
 }finally{await b.close()}
})()
