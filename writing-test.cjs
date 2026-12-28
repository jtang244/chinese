const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:360,height:740},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.setDefaultTimeout(6000)
 const base=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/index.html').href
 await p.goto(base+'#lesson-2')
 await p.click('.actions .primary')
 await p.waitForSelector('#writePad path',{state:'attached'})
 await p.waitForFunction(()=>document.querySelector('#writeStatus').textContent.includes('Trace stroke'))
 const draw=async backwards=>{
  const {x,y,width}=await p.locator('#writePad svg').boundingBox()
  const points=await p.evaluate(()=>strokeData['一'].medians[0])
  if(backwards)points.reverse()
  const scale=(width-24)/1024
  for(const [i,[a,h]] of points.entries()){
   await p.mouse.move(x+12+a*scale,y+12+(900-h)*scale,{steps:i?3:1})
   if(!i)await p.mouse.down()
  }
  await p.mouse.up()
 }
 await draw(true)
 assert.match(await p.innerText('#writeStatus'),/Try that stroke again/)
 assert.equal(await p.innerText('#writeCount'),'0 / 5 correct')
 assert.equal(await p.evaluate(()=>document.querySelector('#writeProgress').max),5)
 for(let n=1;n<=5;n++){
  if(n>1){
   await p.click('#writeAction')
   await p.waitForFunction(()=>document.querySelector('#writeStatus').textContent.includes('Trace stroke'))
  }
  await draw(false)
  assert.equal(await p.innerText('#writeCount'),n+' / 5 correct')
  assert.equal(await p.innerText('#writeAction'),n===5?'Finish':'Write again')
  assert.equal(await p.evaluate(()=>learned().length),0)
  if(n===1){
   await p.click('#writing .close')
   await p.reload()
   await p.click('.actions .primary')
   await p.waitForFunction(()=>document.querySelector('#writeAction').textContent==='Start writing')
  }
 }
 await p.click('#writeAction')
 assert.equal(await p.evaluate(()=>learned().length),1)
 await p.click('.steps button:first-child')
 await p.getByText('Practice writing',{exact:true}).click()
 await p.waitForSelector('#writing[open]')
 await p.click('#writing .close')
 assert.equal(await p.evaluate(()=>learned().length),1)
 await p.evaluate(()=>detail('想'))
 await p.waitForSelector('dialog part-map svg')
 if(process.env.CAPTURE)await p.screenshot({path:'/tmp/xiang.png'})
 await p.getByText('Mark as learned',{exact:true}).click()
 assert(await p.evaluate(()=>known(byHan('想'))&&!padDialog.open))
 await p.evaluate(()=>wordDetail(wordList[1].term))
 await p.getByText('Mark as learned',{exact:true}).click()
 assert(await p.evaluate(()=>wordKnown(wordList[1])&&!padDialog.open))
 await p.goto(base+'#word-1')
 await p.click('.actions .primary')
 await p.waitForFunction(()=>document.querySelector('#writeStatus').textContent.includes('Watch'))
 if(process.env.CAPTURE)await p.screenshot({path:'/tmp/write.png'})
 assert(await p.evaluate(()=>!wordKnown(wordList[0])))
 await p.goto(base+'#yue-word-3')
 await p.click('.actions .primary')
 await p.waitForFunction(()=>document.querySelector('#writeStatus').textContent.includes('Watch'))
 assert(await p.evaluate(()=>!yueKnown(yueWords[2])&&strokeData['佢'].strokes.length===6))
 await require('./trace-helper.cjs')(p)
 await p.waitForURL(/#yue-word-4$/)
 assert(await p.evaluate(()=>yueKnown(yueWords[2])))
 await p.evaluate(()=>{state.copies['yue:我哋']=4})
 await p.click('.actions .primary')
 assert.equal(await p.innerText('#writeCount'),'3 / 5 correct')
 assert.deepEqual(await p.evaluate(()=>writing.counts),[3,1])
 await require('./trace-helper.cjs')(p)
 await p.waitForURL(/#yue-word-5$/)
 await p.evaluate(async()=>{
  const chars=new Set(all.map(c=>c.han).join('')+wordList.map(w=>w.term).join('')+yueWords.map(w=>w.yue).join(''))
  await Promise.all([...chars].map(loadStrokes))
  for(const h of chars){
   const d=strokeData[h]
   if(!d.strokes.length||d.strokes.length!==d.medians.length||d.medians.some(m=>m.length<2))throw Error(h)
  }
  const area=document.createElement('div')
  document.body.append(area)
  area.innerHTML=all.map(radicalNote).join('')
  await new Promise(resolve=>requestAnimationFrame(resolve))
  const diagrams=area.querySelectorAll('part-map svg')
  if(diagrams.length!==168||[...diagrams].some(s=>s.innerHTML.includes('NaN')))throw Error('Invalid parts')
 })
 assert.deepEqual(errors,[])
 console.log('Stroke validation, retries, resume and entry points passed')
 }finally{await b.close()}
})()
