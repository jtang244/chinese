const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog')
const icon=name=>'<i data-lucide="'+name+'"></i>',icons=()=>lucide.createIcons()
const pad=n=>String(n).padStart(2,'0')
const byHan=h=>all.find(c=>c.han===h)
const day=()=>{let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const key='hanzi-path-v1'
let state={known:{},days:[],speed:1,active:0}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
const known=c=>Object.hasOwn(state.known,c.han)
const count=l=>l.items.filter(known).length
const learned=()=>all.filter(known)
const next=()=>[course[state.active],...course].find(l=>count(l)<5)||course[0]
let timer,filter='All lessons',session,sound,query='',scope='All',today=day()
function notify(s){
 $('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3200)
}
function save(activity=false){
 if(activity&&!state.days.includes(day()))state.days.push(day())
 try{localStorage.setItem(key,JSON.stringify(state))}catch{notify('Progress can’t be saved in this browser.')}
}
function stop(){if(sound){sound.onended=null;sound.pause()}document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))}
function speak(h,kind,btn){
 stop()
 const ext=kind==='word'&&!'们么'.includes(h)?'.mp3':'.wav'
 sound=new Audio('audio/'+h+'-'+kind+ext)
 sound.playbackRate=state.speed
 btn.classList.add('playing')
 sound.onended=()=>btn.classList.remove('playing')
 sound.play().catch(e=>{if(e.name!=='AbortError')notify('Audio unavailable. Check the audio folder.');btn.classList.remove('playing')})
}
const listen=(h,k='word')=>`<button class="sound" aria-label="Play ${h} ${k}" onclick="speak('${h}','${k}',this)">${icon('volume-2')}</button>`
function streak(){
 let d=day(),n=0
 if(!state.days.includes(d))d--
 while(state.days.includes(d--))n++
 $('#streak').innerHTML=icon('flame')+n+' day'+(n===1?'':'s')
}
function hero(l){
 return `<section class="hero"><div class="eyebrow">${icon('book-open')} Lesson ${pad(l.id+1)} <span>•</span> 5 characters</div>
 <h1>${l.title}</h1><div class="tiles" lang="zh-CN">${l.items.map(c=>`<button title="${c.py} · ${c.meaning}" onclick="detail('${c.han}')">${c.han}</button>`).join('')}</div>
 <button class="primary" onclick="location.hash='lesson-${l.id+1}'">${['Start lesson','Continue lesson','Review lesson'][count(l)===0?0:count(l)<5?1:2]}${icon('arrow-right')}</button></section>`
}
function rows(){
 return course.filter(l=>filter==='All lessons'||(filter==='Completed'?count(l)===5:count(l)<5)).map(l=>
 `<a class="row ${next()===l&&count(l)<5?'current':''}" href="#lesson-${l.id+1}">
 <span class="badge b${l.id%5}">${icon(l.icon)}</span>
 <div><small>Lesson ${pad(l.id+1)}</small><h3>${l.title}</h3></div>
 <span lang="zh-CN" class="sample">${l.items.map(c=>c.han).join(' ')}</span>
 <span class="end">${count(l)===5?icon('circle-check'):count(l)?count(l)+'/5':icon('chevron-right')}</span></a>`).join('')||'<p>No lessons in this group yet.</p>'
}
function dashboard(){
 let n=learned().length,done=state.quiz?.date===day()&&state.quiz.finished
 main.innerHTML=hero(next())+`<div class="columns"><section><div class="heading"><h2>Lesson path</h2>
 <label class="select"><select aria-label="Filter lessons" onchange="filter=this.value;$('#rows').innerHTML=rows();icons()">${['All lessons','Unfinished','Completed'].map(f=>`<option ${f===filter?'selected':''}>${f}</option>`).join('')}</select>${icon('chevron-down')}</label></div>
 <div id="rows">${rows()}</div></section>
 <aside><section class="daily"><div class="cards" aria-hidden="true"><b>文</b><b>字</b><em>✦</em><em>✦</em></div>
 <h2>Daily quiz</h2><p>${done?'You’ve finished today’s review.':n?'Review what you’ve learned with a quick quiz.':'Learn your first character to unlock daily reviews.'}</p>
 <a class="primary" href="#quiz">${done?'View results':state.quiz?.date===day()?'Resume quiz':'Start quiz'} ${icon('arrow-right')}</a></section>
 <section class="panel progress"><h2>Your progress</h2>
 <div class="stats"><div class="ring" style="--percent:${n}%"><strong>${n}%</strong></div>
 <div><h2>${n} <small>/ 100</small></h2>Characters learned</div></div>
 <div class="line">${icon('book-open')} Lessons completed <b>${course.filter(l=>count(l)===5).length} / 20</b></div>
 <div class="line">${icon('calendar-days')} Study days <b>${state.days.length}</b></div></section></aside></div>`
}
function library(){
 main.innerHTML=`<div class="heading"><h1>Characters</h1><span>${learned().length} / 100 learned</span></div>
 <div class="search">${icon('search')}<input type="search" placeholder="Search characters, pinyin or English" aria-label="Search characters" oninput="query=this.value;results()">
 <select aria-label="Filter characters" onchange="scope=this.value;results()"><option>All</option><option>Learned</option><option>New</option></select></div><div id="grid"></div>`
 $('input').value=query;$('select').value=scope;results()
}
function results(){
 const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 let q=plain(query.trim())
 $('#grid').innerHTML=all.filter(c=>(scope==='All'||known(c)===(scope==='Learned'))&&plain([c.han,c.py,c.meaning,syllable(c.py)].join(' ')).includes(q)).map(c=>
 `<article class="panel mini"><button onclick="detail('${c.han}')"><span class="glyph" lang="zh-CN">${c.han}</span><b>${c.py}</b>${c.meaning}</button>${listen(c.han)}${known(c)?icon('circle-check'):''}</article>`).join('')||'<p>No matching characters.</p>'
 icons()
}
function entry(c){
 return `<div class="entry"><div class="glyph" lang="zh-CN">${c.han}</div><h2>${c.py} ${listen(c.han)}</h2><p>${c.meaning}</p>
 <div class="example">${listen(c.han,'example')}<small>Example</small><h3 lang="zh-CN">${c.example}</h3><b>${c.reading}</b><p>${c.translation}</p></div></div>`
}
function show(html){
 modal.innerHTML=`<button class="close" aria-label="Close" onclick="modal.close()">${icon('x')}</button>`+html
 icons();modal.showModal()
}
modal.onclose=stop
function detail(h){
 const c=byHan(h)
 show(`<small>Lesson ${pad(c.id+1)}</small>${entry(c)}<button class="primary" onclick="toggle('${h}')">${known(c)?'Mark as new':'Mark as learned'}${icon(known(c)?'undo':'check')}</button>`)
}
function toggle(h){
 if(known(byHan(h))){delete state.known[h];delete state.quiz;session=null}
 else state.known[h]={last:0,box:0}
 save(known(byHan(h)));modal.close();render(false)
}
function settings(){
 clearMic()
 show(`<h2>Settings</h2><p>Playback speed</p><select aria-label="Playback speed" onchange="state.speed=Number(this.value);save()">${[.65,.8,1,1.2].map(v=>`<option ${v===state.speed?'selected':''} value="${v}">${v}×</option>`).join('')}</select> ${listen('你','example')}<p>Progress is stored in this browser on this device.</p>`)
}
function frame(label,title,content){
 main.innerHTML=`<div class="study"><div class="heading"><a href="#learn">${icon('arrow-left')} Learn</a><small>${label}</small></div><h1>${title}</h1><section class="panel">${content}</section></div>`
 streak();icons()
}
function lesson(id,i){
 stop()
 let l=course[id]
 if(i==null)i=Math.max(0,l.items.findIndex(c=>!known(c)))
 state.active=id;save()
 let c=l.items[i]
 frame('Lesson '+pad(id+1),l.title,`<div class="steps">${l.items.map((item,j)=>`<button class="${i===j?'active':''} ${known(item)?'done':''}" onclick="lesson(${id},${j})">${item.han}</button>`).join('')}</div>
 ${entry(c)}<div class="actions"><button ${!i?'disabled':''} onclick="lesson(${id},${i-1})">${icon('chevron-left')} Back</button>
 <button class="primary" onclick="advance(${id},${i})">${known(c)?'Continue':'Got it'}${icon('arrow-right')}</button></div>`)
}
function advance(id,i){
 stop()
 let l=course[id],c=l.items[i]
 state.known[c.han]??={last:0,box:0};save(true)
 if(i<4)return lesson(id,i+1)
 if(count(l)<5)return lesson(id)
 frame('Lesson '+pad(id+1), 'Lesson complete!',`<div class="finish">${icon('circle-check')}<p>All five characters learned. Ready to test yourself?</p><a class="primary" href="#quiz">Daily quiz ${icon('arrow-right')}</a><button onclick="practiceLesson(${id})">Quiz me on this lesson</button><a href="#learn">Back to lessons</a></div>`)
}
function shuffle(list){
 let a=[...list]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function practiceLesson(id){
 location.hash='quiz'
 startQuiz(true,id)
}
function startQuiz(practice=false,lessonId){
 const priority=c=>{const s=state.known[c.han];return s.last+2**s.box}
 let pool=lessonId==null?shuffle(learned()).sort((a,b)=>priority(a)-priority(b)).slice(0,10):shuffle(course[lessonId].items)
 if(!pool.length)return quiz()
 session={date:day(),practice,lessonId,index:0,questions:pool.map((c,i)=>({
 h:c.han,type:(i+(pool.length<3?day():0))%3,options:shuffle([c,...shuffle(all.filter(x=>x.py!==c.py)).slice(0,3)]).map(x=>x.han)
 }))}
 if(!practice){state.quiz=session;save()}
 quiz()
}
function quiz(){
 stop()
 if(session?.date!==day())session=null
 if(!session&&state.quiz?.date===day())session=state.quiz
 const n=Math.min(10,learned().length)
 if(!session)return frame('Review','Daily quiz',`<div class="finish">${icon('brain')}<h2>${n?n+' character'+(n===1?'':'s')+' to review':'Your first review'}</h2><p>${n?'Practice meanings, pinyin and listening. Characters you missed come back sooner.':'Mark a character as learned to add it to your daily quiz.'}</p>${n?'<button class="primary" onclick="startQuiz()">Start quiz →</button>':'<a class="primary" href="#lesson-1">Start first lesson →</a>'}</div>`)
 const {questions,index,finished,practice}=session,q=questions[index]
 if(finished){
 const score=questions.filter(x=>x.answer===x.h).length
 return frame(practice?'Practice':'Daily quiz','Review complete',`<div class="finish"><h2>${score} / ${questions.length} correct</h2><p>Tap any character to review its example.</p>
 <div class="steps">${questions.map(x=>`<button class="${x.h===x.answer?'done':'wrong'}" onclick="detail('${x.h}')">${x.h}</button>`).join('')}</div><button class="primary" onclick="startQuiz(true,session.lessonId)">Practice again</button><a href="#learn">Back to lessons</a></div>`)
 }
 const c=byHan(q.h)
 frame((practice?'Practice':'Daily quiz')+' · '+(index+1)+' / '+questions.length,['What does this mean?','Which pinyin is correct?','Which character do you hear?'][q.type],
 `<div class="question">${q.type===2?listen(q.h):'<div class="glyph">'+q.h+'</div>'}</div>
 <div class="options">${q.options.map(h=>`<button ${q.answer?'disabled':''} class="${!q.answer?'':h===q.h?'done':h===q.answer?'wrong':''}" onclick="answer('${h}')">${[byHan(h).meaning,byHan(h).py,h][q.type]}</button>`).join('')}</div>
 ${q.answer?`<p role="status">${q.answer===q.h?'Correct!':'Answer'} · ${q.h} ${c.py} — ${c.meaning} ${listen(q.h)}</p><button class="primary" onclick="forward()">${index===questions.length-1?'See results':'Next question'} →</button>`:''}`)
}
function answer(h){
 const q=session.questions[session.index]
 if(q.answer)return
 q.answer=h
 if(!session.practice){
 let s=state.known[q.h]
 s.last=day();s.box=h===q.h?Math.min(6,s.box+1):0
 }
 save(true);quiz()
}
function forward(){
 if(++session.index===session.questions.length)session.finished=true
 save();quiz()
}
function render(scroll=true){
 stop()
 clearMic()
 if(modal.open)modal.close()
 let page=location.hash.slice(1),id=Number(page.split('-')[1])-1
 if(page!=='recall')drill=null
 if(page!=='quiz')session=null
 const speaking=page==='cantonese'||/^speak-[1-8]$/.test(page)||page==='recall'
 if(speaking)cantonese(page)
 else if(page==='characters')library()
 else if(page==='quiz')quiz()
 else if(page.startsWith('lesson-')&&course[id])lesson(id)
 else dashboard()
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('selected',a.hash==='#'+(speaking?'cantonese':['quiz','characters'].includes(page)?page:'learn')))
 streak();icons()
 if(scroll)window.scrollTo(0,0)
}
window.onhashchange=()=>render()
setInterval(()=>{if(today!==day()){today=day();if(!location.hash.startsWith('#lesson-'))render(false);else {streak();icons()}}},15000)
render()
