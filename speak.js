let recorder,recordURL,micRequest=0,recordTimer,drill,focusTone=1,ear
const practiced=()=>state.spoken||[]
const sceneCount=s=>s.items.filter(c=>practiced().includes(c.id)).length
function playClip(path,button,end,rate=state.speed){
 stop()
 if(recorder?.state==='recording')recorder.stop()
 const player=sound=new Audio(path)
 player.playbackRate=rate
 button?.classList.add('playing')
 player.onended=()=>{button?.classList.remove('playing');end?.()}
 player.play().catch(e=>{
  button?.classList.remove('playing')
  if(e.name!=='AbortError')notify('Couldn’t play this clip. Check your connection and try again.')
 })
}
function playPhrase(id,lang,button){
 const path='speech/'+id+'-'
 if(lang==='pair')playClip(path+'mand.mp3',button,()=>playClip(path+'yue.mp3',button))
 else playClip(path+(lang==='slow'?'yue':lang)+'.mp3',button,null,lang==='slow'?.72:state.speed)
}
function clearMic(){
 micRequest++
 clearTimeout(recordTimer)
 if(recorder){
  if(recorder.state==='recording')recorder.stop()
  recorder.stream.getTracks().forEach(t=>t.stop())
  recorder=null
 }
 if(recordURL)URL.revokeObjectURL(recordURL)
 recordURL=null
 const controls=$('#micControls')
 if(controls)controls.innerHTML=micButtons()
}
function micButtons(){
 return '<button onclick="recordMe(this)">'+icon('mic')+' Record myself</button>'
}
async function recordMe(btn){
 if(recorder?.state==='recording'){recorder.stop();return}
 stop()
 const token=++micRequest
 btn.disabled=true;btn.textContent='Waiting for mic…'
 let stream
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  if(token!==micRequest){stream.getTracks().forEach(t=>t.stop());return}
  const chunks=[],r=recorder=new MediaRecorder(stream)
  r.ondataavailable=e=>chunks.push(e.data)
  r.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop())
   if(token!==micRequest)return
   clearTimeout(recordTimer)
   if(recordURL)URL.revokeObjectURL(recordURL)
   recordURL=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}))
   recorder=null
   $('#micControls').innerHTML=micButtons()+'<button onclick="playClip(recordURL,this,null,1)">'+icon('play')+' Hear myself</button>'
   icons()
  }
  r.start()
  btn.disabled=false;btn.innerHTML=icon('square')+' Stop recording';icons()
  recordTimer=setTimeout(()=>{if(r.state==='recording')r.stop()},12000)
 }catch{
  stream?.getTracks().forEach(t=>t.stop())
  if(token===micRequest){clearMic();icons();notify('Microphone unavailable. Check browser permissions or practice aloud.')}
 }
}
function cantonese(page){
 if(page==='recall'&&practiced().length){
  if(!drill)drill={list:shuffle(practiced()).slice(0,5),pos:0,miss:[]}
  speakCard();return
 }
 if(page.startsWith('speak-')){
  const s=scenes[Number(page.slice(6))-1]
  drill={list:s.items.map(c=>c.id),scene:s,pos:state.positions?.[s.id]??0}
  speakCard();return
 }
 drill=null
 const n=practiced().length
 const current=scenes[state.lastScene]
 const s=(current&&sceneCount(current)<5?current:scenes.find(s=>sceneCount(s)<5))||scenes[0]
 main.innerHTML=`<section class="hero hk"><div class="eyebrow">${icon('audio-lines')}Mandarin to Cantonese</div>
 <h1>Speak Cantonese</h1><p>Listen in Mandarin. Say it in Cantonese.<br>No Chinese reading needed.</p>
 <a href="#speak-${s.id+1}" class="primary">${n===40?'Practice again':n||state.lastScene!=null?'Keep speaking':'Start speaking'}${icon('arrow-right')}</a></section>
 <div class="columns spoken"><section><div class="heading"><h2>Conversations</h2><small>${n} / 40 practiced</small></div>
 ${scenes.map(a=>`<a href="#speak-${a.id+1}" class="row ${a===s?'current':''}"><span class="badge b${a.id%5}">${icon(a.icon)}</span><div><small>Scene ${pad(a.id+1)}</small><h3>${a.name}</h3></div><small class="right">${sceneCount(a)} / 5</small><span class="end">${icon(sceneCount(a)===5?'circle-check':'chevron-right')}</span></a>`).join('')}</section>
 <aside><section id="tones" class="panel"></section>
 <section class="panel recall"><h2>Speak from memory</h2><p>${n?'Hear a Mandarin prompt. Say the Cantonese before you reveal it.':'Practice a phrase to add it to your spoken review.'}</p>
 ${n?'<a href="#recall" class="primary">Start review '+icon('arrow-right')+'</a>':''}</section></aside></div>`
 toneBoard()
}
function toneBoard(){
 $('#tones').innerHTML=`<h2>Six tones</h2><p>Tap to hear the same syllable at six pitches. Follow the line with your voice.</p>
 <div class="toneGrid">${tones.map((t,i)=>`<button aria-pressed="${focusTone===i+1}" onclick="selectTone(${i+1})">${pitch(i+1)} si${i+1}</button>`).join('')}</div>
 <div class="toneInfo"><b>${tones[focusTone-1][2]} · ${tones[focusTone-1][1]}</b><p>${tones[focusTone-1][4]}</p></div>
 <button class="outline" onclick="toneQuiz()">${icon('ear')} Test my ear</button>`
 icons()
}
function pitch(i){
 return `<svg viewBox="0 0 80 40" aria-hidden="true"><path stroke="currentColor" opacity=".18" stroke-dasharray="3 4" d="M6 8H74M6 20H74M6 32H74"/><polyline points="${tones[i-1][3]}" stroke="currentColor" stroke-linecap="round" stroke-width="4" fill="none"/></svg>`
}
function selectTone(i){
 focusTone=i;toneBoard();playClip('speech/tone'+i+'.mp3',$('.toneGrid [aria-pressed=true]'))
}
function toneQuiz(){
 ear={sequence:shuffle([1,2,3,4,5,6]),i:0,score:0}
 earRound()
}
function earRound(pick){
 const answer=ear.sequence[ear.i]
 if(!answer){
  save(true);streak()
  return show(`<h2>Score · ${ear.score} / 6</h2><p>Listen again to any pitches that sounded similar.</p><button class="primary" onclick="toneQuiz()">Try again</button>`)
 }
 if(pick===answer)ear.score++
 show(`<small>Listening · ${ear.i+1} / 6</small><h2 class="earTitle">Which tone is it?</h2>
 <button id="hear" class="sound" aria-label="Replay tone" onclick="playClip('speech/tone${answer}.mp3',this)">${icon('volume-2')}</button>
 <div class="toneGrid">${tones.map((t,i)=>`<button ${pick?'disabled':''} class="${pick?(answer===i+1?'done':pick===i+1?'wrong':''):''}" onclick="earRound(${i+1})">${pitch(i+1)}si${i+1}</button>`).join('')}</div>
 ${pick?`<p role="status">${answer===pick?'Correct!':'You heard si'+answer+'.'} ${tones[answer-1][2]} · ${tones[answer-1][1]}</p><button class="primary" onclick="ear.i++;earRound()">${ear.i===5?'Results':'Next tone'}</button>`:''}`)
 if(!pick)$('#hear').click()
}
function speakCard(revealed=false){
 stop();clearMic()
 const {scene,list,pos}=drill,c=phrases[list[pos]]
 const visible=scene||revealed
 if(scene){
  state.lastScene=scene.id
  state.positions??={}
  state.positions[scene.id]=pos
  save()
 }
 const play=(lang,label,glyph='volume-2')=>`<button class="clip ${lang}" onclick="playPhrase(${c.id},'${lang}',this)">${icon(glyph)}${label}</button>`
 main.innerHTML=`<section class="study oral"><div class="heading"><a href="#cantonese">${icon('arrow-left')} Cantonese</a><small>${scene?scene.name:'Recall'} · ${pos+1} / ${list.length}</small></div>
 <div class="meter"><span style="width:${100*(pos+1)/list.length}%"></span></div>
 <h1>${c.en}</h1>
 <div class="panel"><div class="duo ${visible?'':'blind'}">
 <div>${play('mand','Mandarin')}<h2>${c.pinyin}</h2><p lang="zh-CN" class="script" ${state.script?'':'hidden'}>${c.mand}</p></div>
 ${visible?`<div>${play('yue','Cantonese')}<h2>${c.jp.replace(/([a-z]+)([1-6])/g,'<span>$1<sup>$2</sup></span>')}</h2><p lang="zh-HK" class="script" ${state.script?'':'hidden'}>${c.yue}</p></div>`:''}</div>
 ${visible?`<div class="playtools">${play('pair','Play both','headphones')}${play('slow','Slow','turtle')}<label><input type="checkbox" onchange="toggleText(this.checked)" ${state.script?'checked':''}> Characters</label></div>
 <p class="tip">${c.tip}</p><button class="guideLink" onclick="jyutGuide()">How to read Jyutping ${icon('circle-help')}</button>`:'<p class="tip">Say it in Cantonese, then check your answer.</p>'}
 <div id="micControls">${micButtons()}</div>
 <small>Up to 12 seconds. Your recording stays on this page.</small>
 </div><div class="actions">
 ${scene?`<button ${pos?'':'disabled'} onclick="drill.pos--;speakCard()">${icon('chevron-left')} Back</button><button class="primary" onclick="ratePhrase(true)">${pos===list.length-1?'Finish scene':'I said it'} ${icon('arrow-right')}</button>`:revealed?'<button onclick="ratePhrase(false)">Try again later</button><button class="primary" onclick="ratePhrase(true)">Got it</button>':'<button class="primary reveal" onclick="revealPhrase()">Reveal Cantonese</button>'}
 </div></section>`
 icons()
 if(!scene&&!revealed)$('.mand').click()
}
function revealPhrase(){
 const sample=recordURL
 if(recorder?.state==='recording'){
  recorder.addEventListener('stop',revealPhrase,{once:true});recorder.stop();return
 }
 recordURL=null;speakCard(true);recordURL=sample
 if(sample)$('#micControls').insertAdjacentHTML('beforeend','<button onclick="playClip(recordURL,this,null,1)">Hear myself</button>')
 $('.yue').click()
}
function toggleText(on){
 state.script=on;save();document.querySelectorAll('.script').forEach(el=>el.hidden=!on)
}
function jyutGuide(){
 show(`<h2>Reading Jyutping</h2><p>Each syllable ends with a tone number. Keep 1, 3 and 6 level at high, middle and low pitch. Raise 2 higher than 5. Let 4 fall low.</p><p>Read j like the y in “yes”, and yu like Mandarin ü. Hold aa longer than a. For final p, t or k, stop the air without adding another vowel.</p><a href="#cantonese" class="primary">Explore six tones</a>`)
}
function ratePhrase(ok){
 stop();clearMic()
 const {list,pos,scene,miss}=drill
 if(scene)state.spoken=[...new Set([...practiced(),list[pos]])]
 else if(!ok)miss.push(list[pos])
 save(true);streak();icons()
 if(++drill.pos<list.length){speakCard();window.scrollTo(0,0);return}
 if(scene){state.positions[scene.id]=0;state.lastScene=(scene.id+1)%scenes.length;save()}
 const again=scene?`<a class="primary" href="#recall" onclick="drill={list:shuffle(drill.list),pos:0,miss:[]}">Review this scene</a>`:miss.length?'<button class="primary" onclick="drill={list:drill.miss,pos:0,miss:[]};speakCard()">Retry missed phrases</button>':''
 frame('Cantonese',scene?'Scene complete':(list.length-miss.length)+' / '+list.length+' recalled',`<div class="finish">${icon('circle-check')}<p>${scene?'Try saying these phrases from the Mandarin prompts.':'You can repeat this exercise any time.'}</p>${again}<a href="#cantonese">Back to Cantonese</a></div>`)
 $('.study .heading a').href='#cantonese';$('.study .heading a').lastChild.textContent=' Cantonese'
 window.scrollTo(0,0)
}
