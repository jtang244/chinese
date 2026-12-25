// Practice and daily tests share this history, while their scores remain independent.
function initMisses(){
 if(state.misses)return
 state.misses={}
 // Legacy progress records the latest daily failure, not the lifetime count.
 for(const [term,r] of Object.entries({...state.known,...state.words})){
  if(r.last>0&&r.box===0&&(byHan(term)||wordMap.has(term)))state.misses[term]={count:1,run:0,time:r.last*86400000}
 }
 save()
}
function noteAnswer(term,correct){
 const prior=state.misses[term]
 if(correct&&!prior)return
 const count=(prior?.count||0)+(correct?0:1)
 const run=correct?Math.min(2,prior.run+1):0
 state.misses[term]={count,run,time:Date.now()}
}
function pendingMisses(scope='All'){
 return Object.keys(state.misses).filter(t=>state.misses[t].run<2&&(scope==='All'||(scope==='Characters')===(t.length===1)))
 .sort((a,b)=>state.misses[b].count-state.misses[a].count||state.misses[a].run-state.misses[b].run||state.misses[b].time-state.misses[a].time)
}
function missedLink(){
 const count=pendingMisses().length
 return `<a class="missLink" href="#missed">${icon('rotate-ccw')} Commonly missed <span>${count||'Review'}</span>${icon('chevron-right')}</a>`
}
function pinButton(t){
 const active=state.misses[t]?.run<2
 return `<button class="pinWord" onclick="pinReview('${t}')">${icon(active?'list-checks':'bookmark-plus')}${active?'Open commonly missed':'Add to extra review'}</button>`
}
function pinReview(t){
 if(!(state.misses[t]?.run<2))state.misses[t]={count:state.misses[t]?.count||0,run:0,time:Date.now()}
 save();modal.close();missScope='All'
 if(location.hash==='#missed')missHome()
 else location.hash='missed'
}
let missScope='All'
function missHome(){
 stop()
 const terms=pendingMisses(missScope)
 const saved=state.retry
 const ongoing=saved&&saved.index<saved.questions.length
 const n=Math.min(10,terms.length)
 main.innerHTML=`<section class="study missed">
 <div class="heading"><a href="#quiz">${icon('arrow-left')} Daily quiz</a><small>Extra practice</small></div>
 <h1>Commonly missed</h1>
 <div class="roles">${['All','Characters','Words'].map(s=>`<button onclick="missScope='${s}';missHome()" aria-pressed="${s===missScope}">${s} · ${pendingMisses(s).length}</button>`).join('')}</div>
 <div class="panel">
 ${n?`<p>Most missed first. Get each item right twice in a row to clear it. Daily scores stay the same.</p>
 <button class="primary" onclick="beginMissed()">Start quiz · ${n} ${icon('arrow-right')}</button>`:`<h2>${Object.keys(state.misses).length?'All caught up':'Build your review list'}</h2>
 <p>Missed answers from character and word quizzes appear here. You can also open a card and select <b>Add to extra review</b>.</p>
 <a class="primary" href="${missScope==='Words'?'#words':'#characters'}">Browse ${missScope==='Words'?'words':'characters'} ${icon('arrow-right')}</a>`}
 ${ongoing?`<a href="#missed-run" class="resumeMiss">Resume previous quiz · ${saved.index+1} / ${saved.questions.length}</a>`:''}
 </div>
 ${terms.length?`<div class="heading"><h2>Review list</h2><small>${terms.length} remaining</small></div><div id="missRows"></div>`:''}
 </section>`
 if(terms.length)missRows(0)
 icons();window.scrollTo(0,0)
}
function missRows(start){
 const terms=pendingMisses(missScope)
 $('#missRows').innerHTML=terms.slice(start,start+20).map(t=>{
 const r=state.misses[t],item=byHan(t)||wordMap.get(t)
 return `<div class="row missedRow"><button onclick="${t.length===1?'detail':'wordDetail'}('${t}')"><strong lang="zh-CN">${t}</strong><div>${item.py}<small>${item.meaning}</small></div></button>
 <div><b>${r.count?r.count+(r.count===1?' miss':' misses'):'Saved'}</b><small>${r.run}/2 correct</small></div>
 ${t.length===1?listen(t):hearWord(item)}</div>`
 }).join('')+`<div class="playtools">${start?`<button onclick="missRows(${start-20})">Previous</button>`:''}${start+20<terms.length?`<button onclick="missRows(${start+20})">More</button>`:''}</div>`
 icons()
}
function beginMissed(){
 const terms=pendingMisses(missScope).slice(0,10)
 if(!terms.length)return missHome()
 const questions=terms.map((t,i)=>{
  const item=byHan(t)||wordMap.get(t)
  const pool=t.length===1?units[Math.floor(item.id/20)].flatMap(l=>l.items):wordLessons[item.lesson].items
  const picks=[item]
  for(const v of shuffle(pool)){
   if(picks.every(w=>w.py!==v.py&&w.meaning!==v.meaning))picks.push(v)
   if(picks.length===4)break
  }
  const type=(i+state.misses[t].run)%3
  return {t,type,options:shuffle(picks.map(v=>v.han||v.term))}
 })
 state.retry={questions,index:0};save()
 location.hash='missed-run'
}
function missedQuiz(){
 stop()
 if(!state.retry){location.hash='missed';return}
 const {index,questions}=state.retry
 const q=questions[index]
 const head=`<div class="heading"><a href="#missed">${icon('arrow-left')} Commonly missed</a><small>${Math.min(index+1,questions.length)} / ${questions.length}</small></div>`
 if(!q){
  const score=questions.filter(x=>x.t===x.answer).length
  const left=questions.filter(x=>state.misses[x.t]?.run<2).length
  main.innerHTML=`<section class="study missed">${head}<h1>${score} / ${questions.length} correct</h1><div class="panel finish"><p>${left?`${left} still need practice in this set.`:'This set is clear.'}</p>
   <a class="primary" href="#missed">Return to review list</a>
   ${questions.map(x=>`<button class="reviewLine" onclick="${x.t.length===1?'detail':'wordDetail'}('${x.t}')">${icon(x.answer===x.t?'check':'rotate-ccw')} ${x.t} <small>${state.misses[x.t]?.run===2?'Cleared':(state.misses[x.t]?.run||0)+'/2 correct'}</small></button>`).join('')}</div></section>`
 }else{
  const {t,type,answer,options}=q,item=byHan(t)||wordMap.get(t)
  const audio=t.length===1?listen(t):hearWord(item)
  main.innerHTML=`<section class="study missed">${head}<h1>${['What does this mean?','Which pinyin is correct?','What do you hear?'][type]}</h1>
  <div class="panel"><div class="question">${type===2?audio:`<div class="glyph" lang="zh-CN">${t}</div>`}</div>
  <div class="options">${options.map(x=>{
   const v=byHan(x)||wordMap.get(x)
   return `<button class="${!answer?'':x===t?'done':x===answer?'wrong':''}" ${answer?'disabled':''} onclick="scoreMiss('${x}')">${[v.meaning,v.py,x][type]}</button>`
  }).join('')}</div>
  ${answer?`<p role="status"><b>${answer===t?'Correct!':'Answer'} · ${t} ${item.py}</b> ${audio}<br>${item.meaning}<br>${state.misses[t]?.run===2?'Cleared from review':(state.misses[t]?.run||0)+' / 2 correct in a row'}</p>
  <button class="primary" onclick="state.retry.index++;save();missedQuiz()">${index+1===questions.length?'Results':'Next question'} →</button>`:''}</div></section>`
 }
 icons();window.scrollTo(0,0)
}
function scoreMiss(t){
 const q=state.retry.questions[state.retry.index]
 if(!q||q.answer)return
 q.answer=t;noteAnswer(q.t,t===q.t)
 save(true);streak();missedQuiz();revealAnswer()
}
