// Only successful, unrevealed quiz answers contribute to writing mastery.
const recallGoal=3
const recallCount=h=>state.written?.[h]||0
function creditRecall(h){
 state.written??={}
 state.written[h]=Math.min(recallGoal,recallCount(h)+1)
}
function skills(h){
 const total=all.length.toLocaleString('en-US')
 const bar=(name,n,max,label)=>`<label>${name}<span>${n.toLocaleString('en-US')} / ${label}</span><progress value="${n}" max="${max}"></progress></label>`
 return `<div class="skillBars">${h?
  bar('Recognition',Number(known(byHan(h))),1,1)+bar('Writing',recallCount(h),recallGoal,recallGoal):
  bar('Recognition',learned().length,all.length,total)+bar('Writing',all.filter(c=>recallCount(c.han)>=recallGoal).length,all.length,total)}
 <small>${h?'Writing counts correct quiz answers from memory.':'Recognition counts learned characters. Writing counts characters written from memory in three quiz questions.'}</small></div>`
}
function writingQuizLink(){
 return learned().length?`<button class="customLink recallLink" onclick="buildCustom({subject:'characters',types:['writing'],learned:true,count:10})">${icon('pen-line')} Writing quiz ${icon('chevron-right')}</button>`:''
}
function recallPrompt(c,answered){
 return `<div class="recallPrompt"><strong>${c.meaning}</strong><div>${c.py} <button class="sound" aria-label="Play pronunciation">${icon('volume-2')}</button></div></div>
 ${answered?`<div class="recallAnswer" lang="zh-CN">${c.han}</div>${skills(c.han)}`:`<div id="recallPad" aria-label="Write the character here"></div>
 <div id="recallHint" aria-live="polite">Loading…</div>
 <div class="recallTools"><button disabled>Clear pad</button><button>Show answer</button></div>`}`
}
let recallWriter
function stopRecall(){
 recallWriter?.cancelQuiz()
 recallWriter=null
}
async function mountRecall(c,submit){
 const audio=$('.recallPrompt .sound')
 audio.onclick=()=>speak(c.han,'word',audio)
 const pad=$('#recallPad')
 if(!pad)return
 const hint=$('#recallHint'),clear=$('.recallTools button')
 const finish=correct=>{
  if(!pad.isConnected)return
  stopRecall()
  submit(correct)
 }
 $('.recallTools button:last-child').onclick=()=>finish(false)
 try{
  const data=await loadStrokes(c.han)
  if(!pad.isConnected)return
  const size=pad.clientWidth
  const pen=recallWriter=new HanziWriter(pad,{
   width:size,height:size,padding:12,showOutline:false,showCharacter:false,
   strokeColor:'#096f60',drawingColor:'#283d38',strokeFadeDuration:0,charDataLoader:()=>data
  })
  pad.querySelector('svg').setAttribute('viewBox','0 0 '+size+' '+size)
  await pen.setCharacter(c.han)
  if(!pad.isConnected)return
  function begin(){
   pen.cancelQuiz()
   hint.textContent='Write from memory in stroke order.'
   pen.quiz({
    acceptBackwardsStrokes:false,markStrokeCorrectAfterMisses:false,showHintAfterMisses:Infinity,
    highlightOnComplete:false,leniency:0.9,
    onMistake:({isBackwards})=>{hint.textContent=isBackwards?'Reverse direction and retry that stroke.':'Try that stroke again.'},
    onCorrectStroke:()=>{hint.textContent='Keep going.'},
    onComplete:()=>finish(true)
   })
  }
  clear.disabled=false
  clear.onclick=begin
  begin()
 }catch{
  if(!pad.isConnected)return
  hint.textContent='Couldn’t load the pad.'
  clear.textContent='Retry'
  clear.disabled=false
  clear.onclick=()=>{pad.replaceChildren();mountRecall(c,submit)}
 }
}
