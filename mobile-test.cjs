const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const base=process.argv[2]||require('url').pathToFileURL(process.cwd()+'/index.html').href
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(8000)
  await p.goto(base)
  await p.evaluate(()=>document.fonts.ready)
  for(const [width,height] of [[390,844],[320,568],[430,932],[667,375],[768,1024]]){
   await p.setViewportSize({width,height})
   for(const route of ['learn','characters','lesson-1','lesson-400','words','word-1','word-400','quiz','custom','radicals','cantonese','yue-words','yue-word-2','speak-1','talk-9','missed']){
    await p.goto(base+'#'+route)
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const overflow=await p.evaluate(()=>[...document.querySelectorAll('main *,header *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1&&el.offsetWidth).map(el=>el.className+' '+el.tagName).slice(0,6))
    if(overflow.length){console.log(width,route,overflow);errors.push([width,route,overflow])}
    if(process.env.CAPTURE&&[320,390].includes(width))await p.screenshot({path:'/tmp/'+route+width+'.png'})
   }
  }
  await p.setViewportSize({width:390,height:844})
  await p.tap('nav a[href="#learn"]')
  await p.tap('.hero .primary')
  await p.tap('.steps button:nth-child(2)')
  await p.tap('.actions .primary')
  await require('./trace-helper.cjs')(p)
  await p.waitForSelector('.steps button:nth-child(3).active')
  await p.tap('nav a[href="#characters"]')
  await p.tap('.mini button:first-child')
  await p.tap('dialog .close')
  await p.tap('nav a[href="#words"]')
  await p.tap('.yueLink')
  await p.tap('.yueTools .customLink')
  assert.equal(await p.inputValue('#subject'),'yuewords')
  await p.setViewportSize({width:320,height:568})
  await p.tap('form .primary')
  await p.tap('.options button:first-child')
  assert(await p.evaluate(()=>$('.panel>.primary').getBoundingClientRect().bottom<=$('nav').getBoundingClientRect().top))
  await p.tap('.panel>.primary')
  assert.equal(await p.evaluate(()=>customRound.index),1)
  assert.deepEqual(errors,[])
  console.log('Mobile navigation and layout passed')
 }finally{await b.close()}
})()
