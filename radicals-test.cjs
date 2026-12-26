const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:320,height:800}})
  p.setDefaultTimeout(10000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(process.argv[2]||require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await p.click('.hero .primary')
  await p.click('.steps button:has-text("好")')
  assert.match(await p.innerText('.entry .radNote'),/Memory aid.*女.*woman.*子.*child/s)
  for(const [han,glyph,label] of [['想','心','heart'],['忘','心','heart'],['忠','心','heart'],['情','忄','heart'],['爸','父','father']]){
   await p.evaluate(h=>detail(h),han)
   assert.equal(await p.textContent('dialog .partList b'),glyph)
   assert((await p.textContent('dialog .partList span')).includes(label))
   await p.click('dialog .close')
  }
  await p.evaluate(()=>detail('妈'))
  assert.match(await p.innerText('dialog .radNote'),/女.*马.*horse.*mā/s)
  await p.click('dialog .close')
  assert(await p.evaluate(()=>{
   const cards=all.filter(c=>radicalNote(c))
   return cards.length>=168&&cards.every(c=>{
    lesson(c.id,course[c.id].items.indexOf(c))
    const expected=extraClues[c.han]?.[0]
    if(expected&&$('.partList b').textContent!==expected)return false
    return !$('.radNote').textContent.includes('undefined')&&document.body.scrollWidth<=innerWidth
   })
  }))
  await p.click('nav a[href="#learn"]')
  await p.click('.radLink')
  await p.waitForSelector('.radRow')
  assert.equal(await p.locator('.radHead').count(),30)
  assert(await p.evaluate(()=>radicals.every(r=>r.examples.every(e=>radicalNote(byHan(e.han)).includes(e.sound)))))
  for(const width of [320,390,768,1280]){
   await p.setViewportSize({width,height:800})
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),width)
  }
  await p.click('.radGuide p button')
  assert.equal(await p.locator('.radRow').count(),6)
  for(const q of ['qing','qīng','水','water','氵','清']){
   await p.fill('.radGuide input',q)
   assert(await p.locator('.radRow').first().isVisible(),q)
  }
  await p.click('.radRow .sound')
  await p.waitForFunction(()=>sound.currentTime>0)
  await p.click('.radRow button:first-child')
  assert.match(await p.innerText('dialog .radNote'),/氵.*青.*qīng.*blue-green/s)
  await p.click('dialog .lessonLink')
  await p.waitForSelector('.steps')
  await p.click('nav a[href="#characters"]')
  await p.click('.radLink')
  await p.waitForSelector('.radRow')
  assert.deepEqual(errors,[])
  console.log('Radical guide passed')
 }finally{await b.close()}
})()
