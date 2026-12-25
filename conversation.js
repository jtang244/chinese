const topics=[
 ['Starter phrases','sparkles'],
 ['Getting acquainted','hand'],
 ['Home & routines','house'],
 ['Eating out','utensils'],
 ['Transport & directions','train-front'],
 ['Shopping & payment','shopping-bag'],
 ['Friends & plans','calendar-days'],
 ['Calls & technology','phone'],
 ['Travel & hotels','plane'],
 ['At work','briefcase'],
 ['Health & well-being','heart'],
 ['Family & celebrations','users'],
 ['Everyday services','store']
]
const bridges=[
 ['兩點三','For clock times, each step around the dial is five minutes. Loeng5 dim2 saam1 is liǎng diǎn shíwǔ, or 2:15.'],
 ['幾錢','Gei2 cin2 asks the price, like duōshao qián. Both tones rise.'],
 ['幾時','Use gei2 si4 in place of shénme shíhou to ask when.'],
 ['屋企','Uk1 kei2 means home, like jiā. Close the k in uk1 without an extra vowel.'],
 ['朝早','Use ziu1 zou2 where Mandarin uses zǎoshang.'],
 ['聽日','Ting1 jat6 replaces míngtiān. Listen for a high note followed by a low, short stop.'],
 ['琴日','Kam4 jat6 means yesterday, like zuótiān. Both syllables sit low.'],
 ['利是','Lai6 si6 is the Hong Kong term for hóngbāo, a red envelope.'],
 ['收工','Sau1 gung1 means finish work, like xiàbān. Keep both tones high.'],
 ['返工','Faan1 gung1 means go to work, like shàngbān. Both syllables stay high.'],
 ['小巴','Siu2 baa1 is a minibus. Let siu2 rise into the high baa1.'],
 ['幫我','Bong1 ngo5 works like bāng wǒ. Follow it with the action you want help with.'],
 ['唔好','M4 hou2 before a verb works like bié in Mandarin.'],
 ['有冇','Yau5 mou5 works like yǒu méi yǒu. You can end the question without ma.'],
 ['幾耐','Replace Mandarin duō jiǔ with gei2 noi6 for “how long”.'],
 ['得唔得','Dak1 m4 dak1 asks if something works, like xíng bu xíng.'],
 ['使唔使','Sai2 m4 sai2 asks whether something is necessary.'],
 ['唔使','M4 sai2 means “no need”, like bú yòng. Hum the m.'],
 ['唔該','M4 goi1 can introduce a request or thank someone for a service.'],
 ['喺邊','Hai2 bin1 asks “where”, like zài nǎr. The first syllable rises.'],
 ['邊度','Use bin1 dou6 where you would say nǎlǐ.'],
 ['邊個','Bin1 go3 can mean “who” or “which one”, depending on context.'],
 ['幾多','Gei2 do1 asks how many or how much, like duōshao.'],
 ['咗','Zo2 often replaces the le after a Mandarin verb. Listen for the rise.'],
 ['緊','For actions in progress, put gan2 after the verb. Mandarin often puts zài before it.'],
 ['未','A final mei6 asks whether something has happened yet, like le ma.'],
 ['咩','Me1 often takes the place of shénme. Listen for the high level pitch.'],
 ['佢','Keoi5 covers both “he” and “she”, just like spoken tā.'],
 ['我哋','Ngo5 dei6 means wǒmen. Add dei6 to other pronouns to make them plural.'],
 ['畀','Bei2 can work like gěi. Listen for who receives the action.'],
 ['唔','Use m4 to negate a verb. Close your lips and hum instead of saying bù.'],
 ['冇','Mou5 often replaces méi yǒu. Start low and rise just a little.'],
 ['吓','After a verb, haa5 softens the action like Mandarin yíxià.'],
 ['呢個','Ni1 go3 means zhège. Start high, then step down to mid pitch.'],
 ['啲','Di1 can mean “some” or “a little”, much like xiē or diǎn.'],
 ['先','Sin1 means “first”. It often comes at the end where Mandarin puts xiān before the verb.']
]
function cue(yue,jp){
 const match=bridges.find(([word])=>yue.includes(word)&&(word!=='未'||/未[？?]?$/.test(yue))&&(word!=='先'||/先[。！]?$/.test(yue))&&(word!=='緊'||!yue.includes('緊張')))
 if(match)return match[1]
 const stop=jp.split(' ').find(s=>/[ptk][136]$/.test(s))
 if(stop)return 'End '+stop+' with a short stop. Avoid adding a vowel after the final consonant.'
 const s=jp.split(' ')[0],t=tones[Number(s.slice(-1))-1]
 return 'Start '+s+' with a '+t[2].toLowerCase()+' tone. '+t[4]
}
for(const [name,...rows] of dialogues){
 const id=scenes.length,unit=Math.floor(id/8)
 const items=rows.map(([yue,mand,en,jp,pinyin],k)=>({
  id:phrases.length+k,en,mand,yue,jp,pinyin,tip:cue(yue,jp),speaker:k%2?'B':'A'
 }))
 scenes.push({id,name,icon:topics[unit][1],items})
 phrases.push(...items)
}
const lessonFor=id=>id<40?Math.floor(id/5):8+Math.floor((id-40)/10)
const spokenUnit=id=>Math.floor(id/8)
let topic,phraseSearch='',role,turn,autoPlay=false
function targetScene(){
 const chosen=scenes[state.lastScene]
 return (chosen&&sceneCount(chosen)<chosen.items.length?chosen:scenes.find(s=>sceneCount(s)<s.items.length))||scenes[0]
}
function sceneLink(s){return '#'+(s.id<8?'speak-':'talk-')+(s.id+1)}
function chooseTopic(u){
 topic=u;phraseSearch='';$('#phraseFind').value=''
 $('#topicSelect').innerHTML=topicSelector()
 listScenes()
}
function topicSelector(){
 return `<div class="unitNav"><button aria-label="Previous topic" onclick="chooseTopic(${topic-1})" ${topic===0?'disabled':''}>${icon('chevron-left')}</button>
 <select aria-label="Conversation topic" onchange="chooseTopic(Number(this.value))">${topics.map(([name],i)=>`<option value="${i}" ${topic===i?'selected':''}>${pad(i+1)} · ${name}</option>`).join('')}</select>
 <button aria-label="Next topic" onclick="chooseTopic(${topic+1})" ${topic===topics.length-1?'disabled':''}>${icon('chevron-right')}</button></div>`
}
function listScenes(){
 const clean=v=>v.normalize('NFD').replace(/[\u0300-\u036f\s’'.,?!]/g,'').toLowerCase()
 const q=clean(phraseSearch)
 const current=targetScene()
 const results=scenes.flatMap(s=>{
  const hit=q&&s.items.find(c=>[c.en,c.jp,c.jp.replace(/\d/g,''),c.pinyin,c.mand,c.yue].some(x=>clean(x).includes(q)))
  if(q?!hit&&!clean(s.name).includes(q):spokenUnit(s.id)!==topic)return []
  return [`<a href="${sceneLink(s)}" class="row ${current===s?'current':''}">
   <span class="badge b${s.id%5}">${icon(s.icon)}</span>
   <div><small>Lesson ${pad(s.id+1)} · ${s.id<8?'Basics':'Dialogue'}</small><h3>${s.name}</h3>${hit?`<small>${hit.en}</small>`:''}</div>
   <small class="right">${sceneCount(s)} / ${s.items.length}</small><span class="end">${icon(sceneCount(s)===s.items.length?'circle-check':'chevron-right')}</span></a>`]
 })
 $('#topicSelect').hidden=!!q
 $('#sceneList').innerHTML=results.join('')||'<p>No lessons found. Try a shorter phrase.</p>'
 icons()
}
function speakingHome(){
 const s=targetScene(),n=practiced().length
 topic??=spokenUnit(s.id)
 const daily=state.yueDaily?.date===day()?state.yueDaily:null
 main.innerHTML=`<section class="hero hk"><div class="eyebrow">${icon('audio-lines')}Mandarin to Cantonese</div>
 <h1>Speak Cantonese</h1><p>1,000 phrases in 104 lessons.<br>Listen in Mandarin. Answer in Cantonese.</p>
 <div class="startTalk"><a href="${sceneLink(s)}" class="primary">${n===1000?'Practice again':n||state.lastScene!=null?'Keep speaking':'Start speaking'}${icon('arrow-right')}</a>
 <a class="tryTalk" href="#talk-9">${icon('messages-square')}Try a dialogue</a></div></section>
 ${yueLink()}
 <div class="columns spoken"><section><div class="heading"><h2>Conversations</h2><small>${n} / 1,000 practiced</small></div>
 <div class="search phraseFind">${icon('search')}<input id="phraseFind" aria-label="Search all conversations" type="search" placeholder="Search lessons or phrases" oninput="phraseSearch=this.value;listScenes()"></div>
 <div id="topicSelect">${topicSelector()}</div><div id="sceneList"></div></section>
 <aside><section class="panel recall"><h2>Cantonese daily quiz</h2>
 <p>${daily?.finished?'Today’s score · '+(daily.list.length-daily.miss.length)+' / '+daily.list.length:n?'Review your phrases with listening and speaking questions.':'Try five starter phrases. Future quizzes use your practiced lines.'}</p>
 <a class="primary" href="${daily?.finished?'#cantonese-practice':'#cantonese-quiz'}">${daily?daily.finished?'New quiz':'Resume quiz':'Start quiz'}${icon('arrow-right')}</a>${daily?.finished?'<a class="dailyScore" href="#cantonese-quiz">Daily results</a>':''}</section>
 ${customLink('cantonese')}
 <section id="tones" class="panel"></section>
 ${n?`<section class="panel"><h2>Speak from memory</h2><p>Try five Mandarin cues without affecting your daily score.</p><a class="outline" href="#recall">Extra practice</a></section>`:''}</aside></div>`
 $('#phraseFind').value=phraseSearch
 toneBoard();listScenes()
}
function talk(id,mode='',start=0){
 stop();clearMic();autoPlay=false;turn=start;role=mode
 const scene=scenes[id];topic=spokenUnit(id)
 main.innerHTML=`<section class="study oral dialogue"><div class="heading"><a href="#cantonese">${icon('arrow-left')} Cantonese</a><small>Lesson ${id+1} · ${topics[topic][0]}</small></div>
 <h1>${scene.name}</h1>
 <div class="roles">${['','A','B'].map(r=>`<button aria-pressed="${r===mode}" onclick="talk(${id},'${r}')">${r?'Play '+r:'Listen'}</button>`).join('')}</div>
 <p>${role?'Speak the highlighted lines as '+role+'. Check your answer, then continue.':'Listen to the exchange or take a role. Tap a bubble for its Mandarin cue.'}</p>
 <div class="playtools"><button id="playTalk" onclick="runTalk(${id})">${icon('play')} ${role?'Begin role-play':'Play conversation'}</button><a href="#speak-${id+1}" class="primary">Study phrases</a></div>
 <div id="lines"></div><a class="primary" href="#speak-${id+1}">Practice all ten ${icon('arrow-right')}</a></section>`
 $('#lines').innerHTML=scene.items.map((c,k)=>`<article class="bubble ${c.speaker}" id="turn${k}">
 <button class="lineText" onclick="stopTalk();playPhrase(${c.id},'mand',this)"><small>${c.speaker} · ${c.en} ${icon('volume-2')}</small><span>${c.pinyin}</span></button>
 <div class="model" ${role===c.speaker?'hidden':''}><button onclick="stopTalk();playPhrase(${c.id},'yue',this)">${icon('volume-2')} ${c.jp}</button>${state.script?'<p lang="zh-HK">'+c.yue+'</p>':''}</div>
 ${role===c.speaker?`<button class="checkLine" onclick="checkLine(${id},${k})">Reveal & compare</button>`:''}
 </article>`).join('')
 icons();window.scrollTo(0,0)
}
function stopTalk(){
 stop();autoPlay=false
 const b=$('#playTalk')
 if(b)b.textContent='Continue'
}
function checkLine(id,k){
 stopTalk()
 const c=scenes[id].items[k]
 $('#turn'+k+' .model').hidden=false
 $('#turn'+k+' .checkLine').hidden=true
 state.spoken=[...new Set([...practiced(),c.id])];save(true);streak();icons()
 turn=k+1
 playPhrase(c.id,'yue',$('#turn'+k+' .model button'))
 $('#playTalk').textContent='Continue'
 const nextButton=document.createElement('button')
 nextButton.textContent=turn===10?'Finish':'Continue →'
 nextButton.onclick=()=>{nextButton.remove();turn=k+1;autoPlay=false;runTalk(id)}
 $('#turn'+k).append(nextButton)
}
function runTalk(id){
 if(autoPlay){stopTalk();return}
 if(turn>=10){
  if(role){talk(id,role);notify('Role complete. Try the other speaker.');return}
  turn=0
 }
 autoPlay=true
 const s=scenes[id]
 function playNext(){
  if(!autoPlay||!$('#playTalk'))return
  document.querySelector('.bubble.active')?.classList.remove('active')
  if(turn>=10){
   autoPlay=false;$('#playTalk').textContent='Play again';turn=0;save(true);streak();icons();notify('Conversation complete');return
  }
  const c=s.items[turn],el=$('#turn'+turn)
  el.classList.add('active')
  el.scrollIntoView({block:'center',behavior:'smooth'})
  if(c.speaker===role&&el.querySelector('.model').hidden){
   autoPlay=false;$('#playTalk').textContent='Your turn'
   playPhrase(c.id,'mand',el.querySelector('.lineText'));return
  }
  $('#playTalk').textContent='Pause'
  playClip('speech/'+c.id+'-yue.mp3',el.querySelector('.model button'),()=>{turn++;playNext()})
 }
 playNext()
}
function dailyCantonese(practice=false){
 if(practice||state.yueDaily?.date!==day()){
  const pool=practiced().length?practiced():scenes[0].items.map(c=>c.id)
  const priority=id=>{const h=state.yueHistory?.[id];return !h?day()-1:h.last+(h.box?2**h.box:-2)}
  const list=reviewSample(pool,5,priority,practice)
  drill={date:day(),practice,daily:true,list,pos:0,miss:[],choices:list.map(id=>{
   const options=[id]
   for(const x of shuffle(scenes[lessonFor(id)].items)){
    if(!options.some(i=>phrases[i].mand===x.mand||phrases[i].en===x.en))options.push(x.id)
    if(options.length===3)break
   }
   return shuffle(options)
  })}
  if(!practice){state.yueDaily=drill;save()}
 }else drill=state.yueDaily
 dailyQuestion()
}
function dailyQuestion(){
 stop();clearMic()
 const {pos,list,miss,finished,choices,pick}=drill
 if(finished){
  main.innerHTML=`<div class="study"><h1>${drill.practice?'Cantonese practice':'Cantonese daily quiz'}</h1><section class="panel finish"><h2>${list.length-miss.length} / ${list.length} recalled</h2><p>Replay a phrase or start another quiz.</p>
  ${list.map(id=>`<button class="reviewLine" onclick="playPhrase(${id},'pair',this)">${icon(miss.includes(id)?'rotate-ccw':'check')}${phrases[id].en} ${icon('volume-2')}</button>`).join('')}
  <button class="primary" onclick="dailyCantonese(true);window.scrollTo(0,0)">New quiz</button><button onclick="drill={list:${JSON.stringify(miss.length?miss:list)},miss:[],pos:0};location.hash='recall'">${miss.length?'Retry missed phrases':'Practice again'}</button><a href="#cantonese">Back to Cantonese</a></section></div>`;icons();return
 }
 if(pos%2===0){speakCard();return}
 const id=list[pos],c=phrases[id]
 main.innerHTML=`<div class="study oral"><div class="heading"><a href="#cantonese">← Cantonese</a><small>${drill.practice?'Practice':'Daily quiz'} · ${pos+1} / ${list.length}</small></div>
 <h1>Which Mandarin phrase matches?</h1><section class="panel">
 <button class="sound" id="hear" aria-label="Hear Cantonese" onclick="playPhrase(${id},'yue',this)">${icon('volume-2')}</button>
 ${choices[pos].map(x=>`<div class="listenChoice"><button class="sound" aria-label="Hear Mandarin" onclick="playPhrase(${x},'mand',this)">${icon('volume-2')}</button><button ${pick!=null?'disabled':''} class="${pick==null?'':x===id?'done':pick===x?'wrong':''}" onclick="drill.pick=${x};save();dailyQuestion();revealAnswer()">${phrases[x].pinyin}</button></div>`).join('')}
 ${pick!=null?`<p role="status">${pick===id?'Correct!':'Answer'} · ${c.en}<br>${c.jp}</p><button class="primary" onclick="scoreDaily(${pick===id})">Continue →</button>`:'<p>Tap the speaker for audio, then choose the matching phrase.</p>'}</section></div>`
 icons();if(pick==null)$('#hear').click()
}
function scoreDaily(ok){
 if(drill.date!==day())return dailyCantonese()
 const id=drill.list[drill.pos]
 state.yueHistory??={}
 if(!drill.practice)state.yueHistory[id]={last:day(),box:ok?Math.min(5,(state.yueHistory[id]?.box||0)+1):0}
 state.spoken=[...new Set([...practiced(),id])]
 if(!ok)drill.miss.push(id)
 delete drill.pick
 drill.finished=++drill.pos===drill.list.length
 save(true);streak();dailyQuestion();window.scrollTo(0,0)
}
