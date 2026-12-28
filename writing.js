const strokeData={},strokeLoads=new Map()
async function loadStrokes(h){
 const bucket=h.codePointAt(0)%64
 if(!strokeLoads.has(bucket)){
  strokeLoads.set(bucket,new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='strokes/'+bucket+'.js'
   script.onload=()=>resolve()
   script.onerror=()=>{strokeLoads.delete(bucket);reject(Error('Stroke data unavailable'))}
   document.head.append(script)
  }))
 }
 await strokeLoads.get(bucket)
 if(!strokeData[h])throw Error('Missing strokes for '+h)
 return strokeData[h]
}

const copies=5
document.querySelector('#writeProgress').max=copies
const padDialog=document.querySelector('#writing')
const padStatus=document.querySelector('#writeStatus')
const writeAction=document.querySelector('#writeAction')
let writer,writing,runId=0
function endWriting(){
 runId++
 writer?.cancelQuiz()
 writing=null
 padDialog.close()
}
padDialog.addEventListener('cancel',e=>{e.preventDefault();endWriting()})
// Keep passed copies across visits. Credit is scoped to this item and course.
function requireWriting(courseName,term,finish){
 const key=courseName+':'+term
 state.copies??={}
 // Older saves counted three copies per character in a single running total.
 const saved=state.copies[key]||0
 const counts=Array.isArray(saved)?saved:[...term].map((_,i)=>Math.max(0,Math.min(3,saved-3*i)))
 if(counts.every(n=>n>=copies)){
  delete state.copies[key]
  return false
 }
 stop()
 writing={key,term,counts,finish}
 padDialog.showModal()
 prepareCopy(true)
 return true
}
function writingReview(term){
 return `<button class="lessonLink" onclick="reviewWriting('${term}')">${icon('pen-line')} Practice writing</button>`
}
function reviewWriting(term){
 stop()
 writing={term,counts:[...term].map(()=>0),finish:()=>{}}
 padDialog.showModal()
 prepareCopy(true)
}
function writeButton(label,action){
 writeAction.textContent=label
 writeAction.onclick=action
}
async function prepareCopy(demo){
 const token=++runId
 writer?.cancelQuiz()
 const {term,counts}=writing
 const chars=[...term],index=counts.findIndex(n=>n<copies),h=chars[index]
 const passed=counts[index]
 $('#writeTitle').textContent=term
 $('#writePosition').textContent='Character '+(index+1)+' of '+chars.length+' · '+h
 $('#writeCount').textContent=passed+' / '+copies+' correct'
 $('#writeProgress').value=passed
 $('#writeReplay').disabled=true
 writeAction.disabled=true
 padStatus.textContent='Loading strokes…'
 try{
  const data=await loadStrokes(h)
  if(token!==runId)return
  const size=Math.floor($('#writePad').clientWidth)
  if(!writer)writer=new HanziWriter('writePad',{
   width:size,height:size,padding:12,showCharacter:false,showOutline:true,
   strokeColor:'#096f60',outlineColor:'#dbe6e1',drawingColor:'#283d38',highlightColor:'#ba5b25',
   strokeAnimationSpeed:1.4,delayBetweenStrokes:180,strokeFadeDuration:90,
   charDataLoader:char=>strokeData[char]
  })
  else writer.updateDimensions({width:size,height:size})
  $('#writePad svg').setAttribute('viewBox','0 0 '+size+' '+size)
  await writer.setCharacter(h)
  if(token!==runId)return
  writeAction.disabled=false
  $('#writeReplay').disabled=false
  if(demo){
   padStatus.textContent='Watch the stroke order, then trace the outline.'
   writeButton('Start writing',()=>prepareCopy(false))
   await writer.animateCharacter()
   if(token!==runId)return
  }
  writeButton('Start over',()=>prepareCopy(false))
  const instruction=n=>'Trace stroke '+n+' of '+data.strokes.length+' in order.'
  padStatus.textContent=instruction(1)
  await writer.quiz({
   acceptBackwardsStrokes:false,markStrokeCorrectAfterMisses:false,leniency:0.9,showHintAfterMisses:1,highlightOnComplete:false,
   onCorrectStroke:({strokeNum})=>{
    if(token===runId&&strokeNum+1<data.strokes.length)padStatus.textContent=instruction(strokeNum+2)
   },
   onMistake:({isBackwards})=>{
    if(token!==runId)return
    padStatus.textContent=(isBackwards?'Wrong direction. ':'Stroke missed. ')+'Try that stroke again.'
   },
   onComplete:()=>{
    if(token!==runId)return
    counts[index]++
    if(writing.key){
     state.copies[writing.key]=counts
     save()
    }
    $('#writeCount').textContent=(passed+1)+' / '+copies+' correct'
    $('#writeProgress').value=passed+1
    $('#writeReplay').disabled=true
    const done=counts.every(n=>n>=copies)
    padStatus.textContent=done?'Writing complete!':h+' correct. Keep going!'
    writeButton(done?'Finish':passed+1===copies?'Next character':'Write again',()=>{
     if(!done)return prepareCopy(passed+1===copies)
     const finish=writing.finish
     endWriting()
     finish()
    })
   }
  })
 }catch(error){
  if(token!==runId)return
  padStatus.textContent='Couldn’t load the writing guide. Check the site files and retry.'
  writeAction.disabled=false
  writeButton('Retry',()=>prepareCopy(true))
 }
}

// Stroke ranges for visual memory aids whose first part isn't the dictionary radical.
const visualCuts={字:[3],森:[4,8],众:[2,4],晶:[4,8],品:[3,6],看:[4],分:[2],坐:[2,4],采:[4],
 思:[5],意:[9],学:[3,5],爱:[4,6],茶:[3,5],灭:[1],天:[1]}
class PartMap extends HTMLElement{
 async connectedCallback(){
  const h=this.dataset.han
  let data
  try{data=await loadStrokes(h)}catch{return}
  if(!this.isConnected)return
  const labels=[...this.parentElement.querySelectorAll('.partList b')].map(b=>b.textContent)
  const cuts=visualCuts[h]
  const groups=labels.map(()=>[])
  const colors=['#097768','#7050b1','#ad502a']
  const strokes=data.strokes.map((d,i)=>{
   const part=cuts?cuts.filter(n=>i>=n).length:data.radStrokes.includes(i)?0:1
   groups[part].push(...data.medians[i].map(([x,y])=>[81+x*.135,5+(900-y)*.135]))
   return `<path d="${d}" fill="${colors[part]}"/>`
  }).join('')
  // Put each label on the nearer side. Anchor its arrow to a real stroke.
  const centers=groups.map(points=>points.reduce((a,[x])=>a+x,0)/points.length)
  const left=centers.indexOf(Math.min(...centers))
  const pointers=groups.map((points,i)=>{
   const side=i===left?1:-1
   const x=side===1?26:274
   const y=groups.length===2?70:i===left?70:i===groups.findIndex((_,k)=>k!==left)?35:104
   const distance=([px,py])=>Math.hypot(px-x,py-y)
   const [tx,ty]=points.reduce((a,b)=>distance(a)<distance(b)?a:b)
   const start=x+side*22
   const angle=Math.atan2(ty-y,tx-start)*180/Math.PI
   const length=Math.hypot(ty-y,tx-start)-3
   const role=this.dataset.sound?(i?'Sound':'Meaning'):''
   return `<g fill="${colors[i]}"><text x="${x}" y="${y+5}" text-anchor="middle" font-size="29">${labels[i]}</text>
   <text x="${x}" y="${y+23}" text-anchor="middle" font-size="11">${role}</text>
   <g transform="translate(${start} ${y}) rotate(${angle})"><path d="M0 0H${length-5}" stroke="${colors[i]}" stroke-width="2"/>
   <path d="M${length} 0l-9 -5v10Z"/></g></g>`
  }).join('')
  this.innerHTML=`<svg aria-hidden="true" viewBox="0 0 300 145"><g transform="translate(81 126.5) scale(.135 -.135)">${strokes}</g>${pointers}</svg>`
 }
}
customElements.define('part-map',PartMap)
function wordBreakdowns(term){
 const notes=[...new Set(term)].map(h=>{
  const note=radicalNote({han:h,py:byHan(h)?.py})
  return note?`<details class="wordParts"><summary>${h} · Character parts</summary>${note}</details>`:''
 })
 return notes.join('')
}
