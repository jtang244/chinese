// Drive the real stroke matcher with pointer paths, without changing progress directly.
module.exports=async function completeWriting(page){
 await page.waitForSelector('#writing[open]')
 await page.evaluate(async()=>{
  const waitFor=async predicate=>{
   const start=Date.now()
   while(!predicate()){
    if(Date.now()-start>6000)throw Error('Writing stalled: '+padStatus.textContent)
    await new Promise(r=>setTimeout(r,15))
   }
  }
  while(padDialog.open){
   await waitFor(()=>!writeAction.disabled)
   if(writeAction.textContent==='Start writing')writeAction.click()
   await waitFor(()=>padStatus.textContent.startsWith('Trace stroke'))
   const svg=document.querySelector('#writePad svg')
   const rect=svg.getBoundingClientRect()
   const scale=(rect.width-24)/1024
   const h=[...writing.term][writing.counts.findIndex(n=>n<copies)]
   for(const [i,points] of strokeData[h].medians.entries()){
    for(const [j,[x,y]] of points.entries()){
     svg.dispatchEvent(new MouseEvent(j?'mousemove':'mousedown',{bubbles:true,clientX:rect.left+12+x*scale,clientY:rect.top+12+(900-y)*scale}))
    }
    svg.dispatchEvent(new MouseEvent('mouseup',{bubbles:true}))
    if(padStatus.textContent.includes('Try that stroke again'))throw Error(h+' stroke '+i+' rejected')
   }
   if(!['Write again','Next character','Finish'].includes(writeAction.textContent))throw Error(h+' '+padStatus.textContent)
   writeAction.click()
  }
 })
}
