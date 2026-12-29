// Daily reviews keep their own scores and schedules. Only the builder preferences persist.
const customSubjects={characters:'Characters',words:'Words',radicals:'Radicals',cantonese:'Cantonese phrases',yuewords:'Cantonese words'}
const customTypes={
 writing:['Writing','Write the character'],
 meaning:['Meaning','What does this mean?'],
 pinyin:['Pinyin','Which pinyin is correct?'],
 listening:['Listening','What did you hear?'],
 jyutping:['Jyutping','Which Jyutping is correct?'],
 radical:['Find the radical','Which radical gives a meaning clue?'],
 sound:['Sound component','Which part hints at pronunciation?']
}
const modesFor=s=>s==='characters'?['meaning','pinyin','listening','writing']:s==='radicals'?['meaning','radical','sound']:['meaning',['cantonese','yuewords'].includes(s)?'jyutping':'pinyin','listening']
let customRound
function customLink(subject=''){
 return `<a class="customLink" href="#custom${subject?'-'+subject:''}">${icon('sliders-horizontal')} Custom quiz ${icon('chevron-right')}</a>`
}
function customBuilder(subject){
 const prefs=state.customPrefs||{}
 const selected=Object.hasOwn(customSubjects,subject)?subject:Object.hasOwn(customSubjects,prefs.subject)?prefs.subject:'characters'
 main.innerHTML=`<div class="study custom"><div class="heading"><a href="#learn">${icon('arrow-left')} Learn</a><small>Practice</small></div>
 <h1>Custom quiz</h1><form class="panel" onsubmit="event.preventDefault();buildCustom()">
 <label>Subject<select id="subject" onchange="customFields()">${Object.entries(customSubjects).map(([id,name])=>`<option value="${id}" ${selected===id?'selected':''}>${name}</option>`).join('')}</select></label>
 <div id="customFields"></div>
 <label>Number of questions<input required id="quantity" type="number" min="1" max="100" value="${Number(prefs.count)||10}" inputmode="numeric" oninput="customCheck()"></label>
 <p id="customHint" role="status"></p><button class="primary">Start quiz ${icon('arrow-right')}</button></form></div>`
 customFields()
}
function customFields(){
 const s=$('#subject').value,prefs=state.customPrefs?.[s]
 $('#customFields').innerHTML=`<fieldset><legend>Question types</legend>${modesFor(s).map(t=>`<label><input type="checkbox" value="${t}" ${(prefs?prefs.types.includes(t):t!=='writing')?'checked':''}>${customTypes[t][0]}</label>`).join('')}</fieldset>
 ${s==='radicals'?'':`<label>Include<select id="customScope"><option value="all">Entire course</option><option value="learned" ${prefs?.learned?'selected':''}>${s==='cantonese'?'Practiced phrases':'Learned items'} only</option></select></label>`}`
 $('#customFields').onchange=customCheck
 customCheck()
}
function customSettings(){
 return {subject:$('#subject').value,types:[...document.querySelectorAll('#customFields input:checked')].map(el=>el.value),learned:$('#customScope')?.value==='learned',count:$('#quantity').valueAsNumber}
}
function customItems(s,limited){
 if(s==='characters')return limited?learned():all
 if(s==='words')return limited?wordList.filter(wordKnown):wordList
 if(s==='yuewords')return limited?yueWords.filter(yueKnown):yueWords
 if(s==='cantonese')return limited?practiced().map(i=>phrases[i]).filter(Boolean):phrases
 return radicals
}
function customCheck(){
 const {subject,types,learned,count}=customSettings()
 const size=customItems(subject,learned).length
 const error=!types.length?'Choose at least one question type.':!size?'No practiced items yet. Choose Entire course to start.':!Number.isInteger(count)||count<1||count>100?'Enter a whole number from 1 to 100.':''
 $('#customHint').textContent=error||`${size.toLocaleString('en-US')} ${subject==='radicals'?'radicals':'items'} available. ${count>size?'Items repeat after a shuffle. ':''}${learned?'Choices use only these items. ':''}Daily scores stay separate.`
 $('.custom form button').disabled=!!error
 return !error
}
function customCard(item,s,type){
 if(s==='radicals'){
  if(type==='meaning')return {prompt:item.form,answer:item.name,info:item.hint}
  const e=shuffle(item.examples)[0],c=byHan(e.han)
  return {prompt:e.han,answer:type==='radical'?item.form:e.sound,info:`${c.py} · ${c.meaning}<br>${item.form} · ${item.name} &nbsp; ${e.sound} · ${e.reading} (sound clue)`,audio:audioPath(c.han,'word')}
 }
 const prompt=item.han||item.term||item.yue,py=item.jp||item.py,meaning=item.meaning||item.en
 const audio=s==='characters'?audioPath(prompt,'word'):s==='words'?wordAudio(item):'speech/'+item.id+'-yue.mp3'
 const context=s==='yuewords'?'<br>'+phrases[item.id].yue+' · '+phrases[item.id].en:''
 return {prompt,py,audio,answer:type==='meaning'?meaning:['listening','writing'].includes(type)?prompt:py,info:`${prompt} · ${py} · ${meaning}${context}`}
}
function customQuestion(item,subject,type,pool){
 const card=customCard(item,subject,type)
 if(type==='writing')return {...card,type,options:[card.answer]}
 const options=[card.answer]
 for(const candidate of shuffle(pool)){
  const other=customCard(candidate,subject,type)
  if(other.prompt===card.prompt||options.includes(other.answer))continue
  if(type==='listening'&&other.py===card.py)continue
  if(subject==='yuewords'&&type==='listening'&&phrases[item.id].yue.includes(other.prompt))continue
  options.push(other.answer)
  if(options.length===4)break
 }
 return {...card,type,options:shuffle(options)}
}
function buildCustom(settings){
 if(!settings){
  if(!customCheck())return
  settings=customSettings()
  const {subject,count,learned,types}=settings
  state.customPrefs={...state.customPrefs,subject,count,[subject]:{learned,types}}
  save()
 }
 const {subject,count,learned,types}=settings
 const targets=settings.topic!=null?yueTopics[settings.topic].items:customItems(subject,learned)
 if(!targets.length)return customBuilder(subject)
 let deck=[],modes=[]
 const questions=Array.from({length:count},()=>{
  if(!deck.length)deck=shuffle(targets)
  if(!modes.length)modes=shuffle(types)
  return customQuestion(deck.pop(),subject,modes.pop(),targets)
 })
 startCustom(settings,questions)
}
function startCustom(settings,questions){
 customRound={settings,questions,index:0}
 if(location.hash==='#custom-run')showCustom()
 else location.hash='custom-run'
}
function retryCustom(){
 const {settings,questions}=customRound
 startCustom(settings,shuffle(questions.filter(q=>q.pick!==q.answer)).map(q=>({...q,options:shuffle(q.options),pick:undefined})))
}
function chooseCustom(i){
 const {settings,questions,index}=customRound,q=questions[index]
 if(q.pick!==undefined)return
 q.pick=i===-1?null:q.options[i]
 if(q.type==='writing'){
  if(q.pick===q.answer)creditRecall(q.prompt)
 }else if(['characters','words'].includes(settings.subject))noteAnswer(q.prompt,q.pick===q.answer)
 save(true);streak();showCustom();revealAnswer()
}
function customChoices(q){
 // A single eligible answer (including homophones) needs a recall check.
 if(q.options.length===1){
  if(q.pick!==undefined)return ''
  return `<button class="primary" onclick="this.style.display='none';this.nextElementSibling.hidden=false">Reveal answer</button>
  <div hidden><h2>${q.answer}</h2><div class="options">
  <button onclick="chooseCustom(-1)">Missed it</button><button onclick="chooseCustom(0)">Got it</button></div></div>`
 }
 const answered=q.pick!==undefined
 return `<div class="options">${q.options.map((value,i)=>`<button onclick="chooseCustom(${i})" ${answered?'disabled':''} class="${!answered?'':value===q.answer?'done':value===q.pick?'wrong':''}">${value}</button>`).join('')}</div>`
}
function showCustom(){
 stopRecall()
 stop()
 const {settings,questions,index}=customRound,q=questions[index]
 const title=customSubjects[settings.subject]
 const back=settings.subject==='yuewords'?`<a href="#yue-words">${icon('arrow-left')} Words</a>`:'<a href="#custom">'+icon('arrow-left')+' Edit quiz</a>'
 let html
 if(!q){
  const missed=questions.filter(x=>x.pick!==x.answer)
  html=`<h1>${questions.length-missed.length} / ${questions.length} correct</h1><div class="panel finish">
  <button class="primary" onclick="buildCustom(customRound.settings)">New quiz</button>
  ${missed.length?`<button onclick="retryCustom()">Retry missed (${missed.length})</button>`:''}<a href="${settings.subject==='yuewords'?'#custom-yuewords':'#custom'}">Change settings</a>
  ${missed.map(x=>`<p>${customTypes[x.type][0]} · ${x.type==='writing'?byHan(x.prompt).meaning:x.prompt} → <b>${x.answer}</b></p>`).join('')}</div>`
 }else{
  const answered=q.pick!==undefined
  const audio='<button class="sound" aria-label="Play audio" onclick="playClip(customRound.questions[customRound.index].audio,this)">'+icon('volume-2')+'</button>'
  html=`<h1>${settings.subject==='yuewords'&&q.type==='listening'?'Which word is in the phrase?':customTypes[q.type][1]}</h1><section class="panel">
  ${q.type==='writing'?recallPrompt(byHan(q.prompt),answered):`<div class="question" lang="zh-CN">${q.type==='listening'?audio:q.prompt}</div>
  ${customChoices(q)}`}
  ${answered?`<p role="status">${q.type==='writing'?(q.pick===q.answer?'Correct!':'Answer shown · No writing credit'):`<b>${q.pick===q.answer?'Correct!':'Answer · '+q.answer}</b><br>${q.info} ${q.audio&&!['listening','writing'].includes(q.type)?audio:''}`}</p>
  <button class="primary" onclick="customRound.index++;showCustom()">${index+1===questions.length?'See results':'Next question'} →</button>`:''}</section>`
 }
 main.innerHTML=`<div class="study custom"><div class="heading">${back}<small>${title}${q?' · '+(index+1)+' / '+questions.length:''}</small></div>${html}</div>`
 icons()
 if(q?.type==='writing')mountRecall(byHan(q.prompt),correct=>chooseCustom(correct?0:-1))
 if(q?.type==='listening'&&q.pick===undefined)$('.question .sound').click()
 if(!q||q.pick===undefined)window.scrollTo(0,0)
}
