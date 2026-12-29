const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog')
const icon=name=>'<i data-lucide="'+name+'"></i>',icons=()=>lucide.createIcons()
const pad=n=>String(n).padStart(2,'0')
const dictionary=new Map(all.map(c=>[c.han,c]))
const byHan=h=>dictionary.get(h)
const day=()=>{let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const key='hanzi-path-v1'
let state={known:{},days:[],speed:1,active:0}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
const known=c=>Object.hasOwn(state.known,c.han)
const count=l=>l.items.filter(known).length
const learned=()=>all.filter(known)
const next=()=>[...course.slice(state.active),...course.slice(0,state.active)].find(l=>count(l)<5)||course[0]
let unit=Math.floor(next().id/20),libraryPage=0
function featuredLesson(){
 const current=next()
 return units[unit].includes(current)?current:units[unit].find(l=>count(l)<5)||units[unit][0]
}
const pageSize=50
let timer,filter='All lessons',session,sound,query='',scope='All',today=day()
function notify(s){
 $('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3200)
}
function save(activity=false){
 if(activity&&!state.days.includes(day()))state.days.push(day())
 try{localStorage.setItem(key,JSON.stringify(state))}catch{notify('Progress can’t be saved in this browser.')}
}
function stop(){if(sound){sound.onended=null;sound.pause()}document.querySelectorAll('.playing').forEach(b=>b.classList.remove('playing'))}
function audioPath(h,kind){
 const card=byHan(h)
 if(card.code)return 'sounds/'+(kind==='word'?card.code:card.example)+'.mp3'
 const ext=kind==='word'&&!'们么'.includes(h)?'.mp3':'.wav'
 return 'audio/'+h+'-'+kind+ext
}
function speak(h,kind,btn){
 stop()
 sound=new Audio(audioPath(h,kind))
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
 const label=count(l)===5?'Review lesson':count(l)?'Continue lesson':state.lessonDay===day()?'Next lesson':'Daily lesson'
 return `<section class="hero"><div class="eyebrow">${icon('book-open')} Lesson ${pad(l.id+1)} <span>•</span> 5 characters</div>
 <h1>${l.title}</h1><div class="tiles" lang="zh-CN">${l.items.map(c=>`<button title="${c.py} · ${c.meaning}" onclick="detail('${c.han}')">${c.han}</button>`).join('')}</div>
 <button class="primary" onclick="location.hash='lesson-${l.id+1}'">${label}${icon('arrow-right')}</button></section>`
}
function unitNav(){
 return `<div class="unitNav"><button aria-label="Previous unit" ${unit?'':'disabled'} onclick="pickUnit(${unit-1})">${icon('chevron-left')}</button>
 <select aria-label="Choose a unit" onchange="pickUnit(Number(this.value))">${units.map((group,i)=>`<option value="${i}" ${unit===i?'selected':''}>Unit ${pad(i+1)} · ${i*100+1}–${i*100+100}${group.every(l=>count(l)===5)?' ✓':''}</option>`).join('')}</select>
 <small>${units[unit].reduce((n,l)=>n+count(l),0)} / 100</small>
 <button aria-label="Next unit" ${unit===units.length-1?'disabled':''} onclick="pickUnit(${unit+1})">${icon('chevron-right')}</button></div>`
}
function pickUnit(i){
 unit=i
 $('.hero').outerHTML=hero(featuredLesson())
 $('#unit').innerHTML=unitNav();$('#rows').innerHTML=rows();icons()
}
function rows(){
 const current=featuredLesson()
 return units[unit].filter(l=>filter==='All lessons'||(filter==='Completed'?count(l)===5:count(l)<5)).map(l=>
 `<a class="row ${current===l&&count(l)<5?'current':''}" href="#lesson-${l.id+1}">
 <span class="badge b${l.id%5}">${icon(l.icon)}</span>
 <div><small>Lesson ${pad(l.id+1)}</small><h3>${l.title}</h3></div>
 <span lang="zh-CN" class="sample">${l.items.map(c=>c.han).join(' ')}</span>
 <span class="end">${count(l)===5?icon('circle-check'):count(l)?count(l)+'/5':icon('chevron-right')}</span></a>`).join('')||'<p>No matching lessons in this unit.</p>'
}
function radicalLink(){
 return `<a class="radLink" href="#radicals">${icon('blocks')} Common radicals ${icon('chevron-right')}</a>`
}
function dashboard(){
 let n=learned().length,done=state.quiz?.date===day()&&state.quiz.finished
 main.innerHTML=hero(featuredLesson())+`<div class="columns"><section><div class="heading"><h2>Lesson path</h2>
 <label class="select"><select aria-label="Filter lessons" onchange="filter=this.value;$('#rows').innerHTML=rows();icons()">${['All lessons','Unfinished','Completed'].map(f=>`<option ${f===filter?'selected':''}>${f}</option>`).join('')}</select>${icon('chevron-down')}</label></div>
 <div id="unit">${unitNav()}</div>
 <div id="rows">${rows()}</div></section>
 <aside><section class="daily"><div class="cards" aria-hidden="true"><b>文</b><b>字</b><em>✦</em><em>✦</em></div>
 <h2>Daily quiz</h2><p>${done?'Daily quiz complete. Keep practicing with unlimited quizzes.':n?'Review what you’ve learned with a quick quiz.':'Learn your first character to unlock daily reviews.'}</p>
 <a class="primary" href="${done?'#practice':'#quiz'}">${done?'New quiz':state.quiz?.date===day()?'Resume quiz':'Start quiz'} ${icon('arrow-right')}</a>${done?'<a class="dailyScore" href="#quiz">Daily results</a>':''}</section>
 ${customLink()}
 ${writingQuizLink()}
 ${radicalLink()}
 ${missedLink()}
 <section class="panel progress"><h2>Your progress</h2>
 <div class="stats"><div class="ring" style="--percent:${100*n/all.length}%"><strong>${n===1?'<1':Math.floor(1000*n/all.length)/10}%</strong></div>
 <div><h2>${n} <small>/ 2,000</small></h2>Characters learned</div></div>
 ${skills()}
 <div class="line">${icon('book-open')} Lessons completed <b>${course.filter(l=>count(l)===5).length} / ${course.length}</b></div>
 <div class="line">${icon('calendar-days')} Study days <b>${state.days.length}</b></div></section></aside></div>`
}
function library(){
 main.innerHTML=`<div class="heading"><h1>Characters</h1><span>${learned().length} / 2,000 learned</span></div>${radicalLink()}
 <div class="search">${icon('search')}<input type="search" placeholder="好, hao, good" aria-label="Search characters" oninput="query=this.value;results()">
 <select aria-label="Filter characters" onchange="scope=this.value;results()"><option>All</option><option>Learned</option><option>New</option></select></div><div id="pages"></div><div id="grid"></div><div id="more"></div>`
 $('input').value=query;$('select').value=scope;results(libraryPage)
}
function results(page=0){
 const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 let q=plain(query.trim())
 const matches=all.filter(c=>{
  if(scope!=='All'&&known(c)!==(scope==='Learned'))return false
  const numeric=syllable(c.py)
  return plain([c.han,c.py,c.meaning,numeric,numeric.replace('v','u')].join(' ')).includes(q)||numeric.slice(0,-1)===q
 })
 if(q)matches.sort((a,b)=>Number(plain(b.py)===q)-Number(plain(a.py)===q))
 const pages=Math.ceil(matches.length/pageSize)
 libraryPage=Math.max(0,Math.min(page,pages-1))
 const first=libraryPage*pageSize
 const controls=matches.length?`<div class="pagination"><small>${first+1}–${Math.min(first+pageSize,matches.length)} of ${matches.length.toLocaleString('en-US')}</small><button aria-label="Previous page" onclick="turnPage(${libraryPage-1})" ${libraryPage?'':'disabled'}>${icon('chevron-left')}</button>
 <select aria-label="Character page" onchange="turnPage(Number(this.value))">${Array.from({length:pages},(_,i)=>`<option value="${i}" ${libraryPage===i?'selected':''}>Page ${i+1}</option>`).join('')}</select>
 <button aria-label="Next page" onclick="turnPage(${libraryPage+1})" ${libraryPage+1>=pages?'disabled':''}>${icon('chevron-right')}</button></div>`:''
 $('#pages').innerHTML=controls
 $('#more').innerHTML=pages>1?controls:''
 $('#grid').innerHTML=matches.slice(first,first+pageSize).map(c=>
 `<article class="panel mini"><button onclick="detail('${c.han}')"><span class="glyph" lang="zh-CN">${c.han}</span><b>${c.py}</b>${c.meaning}</button>${listen(c.han)}${known(c)?icon('circle-check'):''}</article>`).join('')||'<p>No matching characters.</p>'
 icons()
}
function turnPage(n){results(n);window.scrollTo(0,0)}
function entry(c){
 return `<div class="entry"><div class="glyph" lang="zh-CN">${c.han}</div><h2>${c.py} ${listen(c.han)}</h2><p>${c.meaning}</p>
 ${known(c)?writingReview(c.han):''}
 ${radicalNote(c)}
 <div class="example">${listen(c.han,'example')}<small>Example</small><h3 lang="zh-CN">${c.example}</h3><b>${c.reading}</b><p>${c.translation}</p></div>
 ${wordList.some(w=>w.term.includes(c.han))?`<button class="lessonLink" onclick="findWord('${c.han}')">Explore words with ${c.han} ${icon('arrow-right')}</button>`:''}</div>`
}
function show(html){
 modal.innerHTML=`<button class="close" aria-label="Close" onclick="modal.close()">${icon('x')}</button>`+html
 icons();modal.showModal()
}
modal.onclose=stop
function detail(h){
 const c=byHan(h)
 show(`<a class="lessonLink" href="#lesson-${c.id+1}" onclick="modal.close()">Lesson ${pad(c.id+1)} ${icon('arrow-up-right')}</a>${entry(c)}${skills(h)}<button class="primary" onclick="toggle('${h}')">${known(c)?'Mark as new':'Mark as learned'}${icon(known(c)?'undo':'check')}</button>${pinButton(h)}`)
}
function toggle(h){
 if(state.copies)delete state.copies['han:'+h]
 if(known(byHan(h))){delete state.known[h];delete state.quiz;session=null}
 else state.known[h]={last:0,box:0}
 save(known(byHan(h)));modal.close();render(false)
}
function settings(){
 if(autoPlay)stopTalk()
 stop()
 clearMic()
 show(`<h2>Settings</h2><p>Playback speed</p><select aria-label="Playback speed" onchange="state.speed=Number(this.value);save()">${[.65,.8,1,1.2].map(v=>`<option ${v===state.speed?'selected':''} value="${v}">${v}×</option>`).join('')}</select> ${listen('你','example')}
 <p>Progress is saved in this browser. Take your learned characters and words, practiced phrases and study days to another device with a backup.</p>
 <div class="playtools"><button onclick="backup()">${icon('download')}Save backup</button><button onclick="$('#restore').click()">${icon('upload')}Import</button></div>
 <input id="restore" type="file" accept=".json" hidden onchange="importProgress(this.files[0])"><small id="importNotice" role="status"></small>`)
}
function backup(){
 const data={format:'HanziPath-1',written:state.written||{},known:state.known,words:state.words||{},misses:state.misses,spoken:practiced(),yueWords:state.yueWords||[],days:state.days}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 a.download='HanziPath-'+new Date().toISOString().slice(0,10)+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
async function importProgress(file){
 if(!file)return
 const note=$('#importNotice')
 const validDay=d=>Number.isInteger(d)&&d>=0&&d<=day()+1
 try{
  if(file.size>1500000)throw Error()
  const data=JSON.parse(await file.text())
  const items=Object.entries(data.known),savedWords=Object.entries(data.words||{})
  const savedYue=data.yueWords??[]
  if(!Array.isArray(savedYue)||!savedYue.every(term=>yueWords.some(w=>w.yue===term)))throw Error()
  const written=Object.entries(data.written||{})
  if(!written.every(([h,n])=>byHan(h)&&Number.isInteger(n)&&n>=0&&n<=recallGoal))throw Error()
  const misses=Object.entries(data.misses||{})
  if(!misses.every(([t,m])=>(byHan(t)||wordMap.has(t))&&Number.isSafeInteger(m.count)&&m.count>=0&&[0,1,2].includes(m.run)&&Number.isSafeInteger(m.time)&&m.time>=0&&m.time<Date.now()+86400000))throw Error()
  if(!savedWords.every(([term,s])=>wordMap.has(term)&&validDay(s.last)&&Number.isInteger(s.box)&&s.box>=0&&s.box<=6))throw Error()
  if(data.format!=='HanziPath-1'||!data.days.every(validDay)||!data.spoken.every(id=>Number.isInteger(id)&&phrases[id])||
    !items.every(([h,s])=>byHan(h)&&validDay(s.last)&&Number.isInteger(s.box)&&s.box>=0&&s.box<=6))throw Error()
  if(!note.isConnected||!modal.open)return
  note.textContent='Merge '+items.length+' characters, '+savedWords.length+' Mandarin words, '+savedYue.length+' Cantonese words, '+data.spoken.length+' phrases and their review history?'
  const button=document.createElement('button')
  button.className='primary';button.textContent='Merge progress'
  button.onclick=()=>{
   for(const [h,{last,box}] of items){
    if(!state.known[h]||last>state.known[h].last)state.known[h]={last,box}
   }
   state.written??={}
   for(const [h,n] of written)state.written[h]=Math.max(n,recallCount(h))
   state.yueWords=[...new Set([...(state.yueWords||[]),...savedYue])]
   state.words??={}
   for(const [term,{count,run,time}] of misses){
    const old=state.misses[term]
    if(!old||time>old.time)state.misses[term]={count:Math.max(count,old?.count||0),run,time}
   }
   for(const [term,{last,box}] of savedWords)if(!state.words[term]||last>state.words[term].last)state.words[term]={last,box}
   state.days=[...new Set([...state.days,...data.days])]
   state.spoken=[...new Set([...practiced(),...data.spoken])]
   save();unit=Math.floor(next().id/20);modal.close();render(false)
  }
  note.append(button)
 }catch{note.textContent='Select a valid HanziPath backup file.'}
}
function frame(label,title,content){
 main.innerHTML=`<div class="study"><div class="heading"><a href="#learn">${icon('arrow-left')} Learn</a><small>${label}</small></div><h1>${title}</h1><section class="panel">${content}</section>${['#quiz','#practice'].includes(location.hash)?customLink()+writingQuizLink()+missedLink():''}</div>`
 streak();icons()
}
function lesson(id,i){
 stop()
 if(i!=null&&matchMedia('(max-width:760px)').matches)window.scrollTo(0,0)
 let l=course[id]
 if(i==null)i=Math.max(0,l.items.findIndex(c=>!known(c)))
 state.active=id;save()
 unit=Math.floor(id/20)
 let c=l.items[i]
 frame('Lesson '+pad(id+1),l.title,`<div class="steps">${l.items.map((item,j)=>`<button class="${i===j?'active':''} ${known(item)?'done':''}" onclick="lesson(${id},${j})">${item.han}</button>`).join('')}</div>
 ${entry(c)}<div class="actions"><button ${!i?'disabled':''} onclick="lesson(${id},${i-1})">${icon('chevron-left')} Back</button>
 <button class="primary" onclick="advance(${id},${i})">${known(c)?'Continue':'Write'}${icon('arrow-right')}</button></div>`)
}
function advance(id,i){
 stop()
 let l=course[id],c=l.items[i]
 if(!known(c)&&requireWriting('han',c.han,()=>advance(id,i)))return
 state.known[c.han]??={last:0,box:0};save(true)
 if(i<4)return lesson(id,i+1)
 if(count(l)<5)return lesson(id)
 state.lessonDay=day();save()
 const upcoming=next()
 unit=Math.floor(next().id/20)
 frame('Lesson '+pad(id+1), 'Lesson complete!',`<div class="finish">${icon('circle-check')}<p>All five characters learned.</p><a class="primary" href="${state.quiz?.date===day()&&state.quiz.finished?'#practice':'#quiz'}">Take a quiz ${icon('arrow-right')}</a><button onclick="practiceLesson(${id})">Quiz me on this lesson</button>${count(upcoming)<5?`<a class="nextLesson" href="#lesson-${upcoming.id+1}">Next lesson ${icon('arrow-right')}</a>`:''}<a href="#learn">Back to lessons</a></div>`)
}
function shuffle(list){
 let a=[...list]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function reviewSample(items,limit,priority,practice){
 const pool=shuffle(items)
 if(!practice)pool.sort((a,b)=>priority(a)-priority(b))
 return pool.slice(0,limit)
}
function practiceLesson(id){
 location.hash='quiz'
 startQuiz(true,id)
}
function startQuiz(practice=false,lessonId){
 const priority=c=>{const s=state.known[c.han];return s.last+2**s.box}
 const pool=lessonId==null?reviewSample(learned(),10,priority,practice):shuffle(course[lessonId].items)
 const offset=practice?((session?.questions[0].type??day())+1)%4:pool.length<4?day():0
 if(!pool.length)return quiz()
 session={date:day(),practice,lessonId,index:0,questions:pool.map((c,i)=>({
 h:c.han,type:(i+offset)%4,options:quizOptions(c)
 }))}
 if(!practice){state.quiz=session;save()}
 quiz()
}
function quizOptions(c){
 const picks=[c]
 for(const x of shuffle(units[Math.floor(c.id/20)].flatMap(l=>l.items))){
  if(picks.every(p=>p.py!==x.py&&p.meaning!==x.meaning))picks.push(x)
  if(picks.length===4)break
 }
 return shuffle(picks).map(x=>x.han)
}
function quiz(){
 stopRecall()
 stop()
 if(session?.date!==day())session=null
 if(!session&&state.quiz?.date===day())session=state.quiz
 const n=Math.min(10,learned().length)
 if(!session)return frame('Review','Daily quiz',`<div class="finish">${icon('brain')}<h2>${n?n+' character'+(n===1?'':'s')+' to review':'Your first review'}</h2><p>${n?'Practice meanings, pinyin, listening and writing. Characters you missed come back sooner.':'Mark a character as learned to add it to your daily quiz.'}</p>${n?'<button class="primary" onclick="startQuiz()">Start quiz →</button>':'<a class="primary" href="#lesson-1">Start first lesson →</a>'}</div>`)
 const {questions,index,finished,practice}=session,q=questions[index]
 if(finished){
 const score=questions.filter(x=>x.answer===x.h).length
 return frame(practice?'Practice':'Daily quiz','Review complete',`<div class="finish"><h2>${score} / ${questions.length} correct</h2><p>Tap any character to review its example.</p>
 <div class="steps">${questions.map(x=>`<button class="${x.h===x.answer?'done':'wrong'}" onclick="detail('${x.h}')">${x.h}</button>`).join('')}</div><button class="primary" onclick="startQuiz(true,session.lessonId)">${session.lessonId==null?'New quiz':'Practice again'}</button><a href="#learn">Back to lessons</a></div>`)
 }
 const c=byHan(q.h)
 if(q.type===3){
  frame((practice?'Practice':'Daily quiz')+' · '+(index+1)+' / '+questions.length,'Write the character',
   recallPrompt(c,q.answer)+(q.answer?`<p role="status">${q.answer===q.h?'Correct!':'Answer shown · No writing credit'}</p>
   <button class="primary" onclick="forward()">${index===questions.length-1?'See results':'Next question'} →</button>`:''))
  mountRecall(c,correct=>answer(correct?q.h:'miss'))
  return
 }
 frame((practice?'Practice':'Daily quiz')+' · '+(index+1)+' / '+questions.length,['What does this mean?','Which pinyin is correct?','Which character do you hear?'][q.type],
 `<div class="question">${q.type===2?listen(q.h):'<div class="glyph">'+q.h+'</div>'}</div>
 <div class="options">${q.options.map(h=>`<button ${q.answer?'disabled':''} class="${!q.answer?'':h===q.h?'done':h===q.answer?'wrong':''}" onclick="answer('${h}')">${[byHan(h).meaning,byHan(h).py,h][q.type]}</button>`).join('')}</div>
 ${q.answer?`<p role="status">${q.answer===q.h?'Correct!':'Answer'} · ${q.h} ${c.py} — ${c.meaning} ${listen(q.h)}</p><button class="primary" onclick="forward()">${index===questions.length-1?'See results':'Next question'} →</button>`:''}`)
}
// Keep feedback and the next step above the phone navigation bar.
function revealAnswer(){
 if(matchMedia('(max-width:760px)').matches){
  $('.study [role="status"] + .primary')?.scrollIntoView({block:'nearest'})
 }
}
function answer(h){
 const q=session.questions[session.index]
 if(q.answer)return
 q.answer=h
 if(q.type===3){
  if(h===q.h)creditRecall(q.h)
 }else noteAnswer(q.h,h===q.h)
 if(!session.practice&&q.type!==3){
 let s=state.known[q.h]
 s.last=day();s.box=h===q.h?Math.min(6,s.box+1):0
 }
 save(true);quiz();revealAnswer()
}
function forward(){
 if(++session.index===session.questions.length)session.finished=true
 save();quiz();window.scrollTo(0,0)
}
function render(scroll=true){
 stopRecall()
 if(writing)endWriting()
 stop()
 clearMic()
 if(modal.open)modal.close()
 let page=location.hash.slice(1),id=Number(page.split('-')[1])-1
 autoPlay=false;role=''
 if(page!=='recall')drill=null
 if(page!=='quiz')session=null
 const vocabWord=/^yue-word-\d+$/.test(page)&&yueWords[Number(page.slice(9))-1]
 const speaking=!!vocabWord||page==='yue-words'||['cantonese','cantonese-quiz','cantonese-practice','recall'].includes(page)||(/^(speak|talk)-[0-9]+$/.test(page)&&!!scenes[id])
 const wid=Number(page.split('-').pop())-1
 const studyingWords=page==='words'||page==='word-quiz'||page==='word-practice'||(/^word-(test-)?[0-9]+$/.test(page)&&!!wordLessons[wid])
 if(page==='custom-run'&&customRound)showCustom()
 else if(page==='custom'||page.startsWith('custom-'))customBuilder(page.slice(7))
 else if(page==='missed')missHome()
 else if(page==='missed-run')missedQuiz()
 else if(studyingWords){
  if(page==='words')wordHome()
  else if(page==='word-quiz'||page==='word-practice')startWords(null,page==='word-practice')
  else if(page.startsWith('word-test-'))startWords(wid)
  else wordLesson(wid)
 }
 else if(vocabWord)yueStudy(vocabWord)
 else if(page==='yue-words')yueHome()
 else if(speaking)cantonese(page)
 else if(page==='radicals')radicalGuide()
 else if(page==='characters')library()
 else if(page==='quiz')quiz()
 else if(page==='practice')startQuiz(true)
 else if(page.startsWith('lesson-')&&course[id])lesson(id)
 else dashboard()
 const activeTab='#'+(page.startsWith('missed')||page.startsWith('custom')||page==='practice'?'quiz':studyingWords?'words':speaking?'cantonese':page==='radicals'?'characters':['quiz','characters'].includes(page)?page:'learn')
 document.querySelectorAll('nav a').forEach(a=>{
  a.classList.toggle('selected',a.hash===activeTab)
  if(a.hash===activeTab)a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 })
 streak();icons()
 if(scroll)window.scrollTo(0,0)
}
window.onhashchange=()=>render()
setInterval(()=>{if(today!==day()){today=day();if(!/^#(custom|yue-word|lesson-|word-(test-)?[0-9]|talk-|speak-|recall)/.test(location.hash))render(false);else {streak();icons()}}},15000)
initMisses()
render()
