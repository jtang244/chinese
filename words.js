const wordThemes=['Everyday objects','People & conversation','Time & routines','Study, work & travel','Out in the world']
const wordIcons=['laptop','house','train-front','map-pin','armchair','utensils','soup','coffee','apple','shopping-bag']
const wordLessons=wordData.map(([title,...rows],id)=>({id,title,items:rows.map(([term,py,meaning,parts,example,reading,en])=>({term,py,meaning,parts:parts.split(' '),example,reading,en,lesson:id}))}))
const wordList=wordLessons.flatMap(l=>l.items)
const wordMap=new Map(wordList.map(w=>[w.term,w]))
const excludeWords=new Set('刘老师 卢先生 曹先生 韦小姐 魏老师 太好了 你呢 走吧 哦好 你们 干嘛 一枚 吱呀 哗啦 莱菔 茨菰 丹砂 帏幕 箭矢 乙烯 捡拾 逸豫 奸诈 苍穹 乾坤 诞辰 怨怼 噬咬 吞噬 馥郁 怯懦 慧黠 靓仔 靓丽 玲玲 摧毁 国务卿 涂敷 旧时 轰鸣 疯癫 鲁钝 伐木 博览'.split(' '))
for(const [,,,term,py,meaning] of vocabulary){
 if(wordList.length>=2000)break
 if(excludeWords.has(term)||wordMap.has(term))continue
 const lesson=Math.floor(wordList.length/5),w={term,py,meaning,lesson}
 if(!wordLessons[lesson])wordLessons.push({id:lesson,title:'Word set '+(lesson-49),items:[]})
 wordLessons[lesson].items.push(w);wordList.push(w);wordMap.set(term,w)
}
const wordSections=Array.from({length:wordLessons.length/10},(_,i)=>wordLessons.slice(i*10,i*10+10))
const wordKnown=w=>Object.hasOwn(state.words||{},w.term)
const wordCount=l=>l.items.filter(wordKnown).length
const studyTip={
 '电脑':'Think of a computer as an electric brain. In 电视 and 电话, 电 also signals electricity.',
 '手机':'A device you hold in your hand. Compare 耳机, a device you wear on your ears.',
 '地铁':'Short for 地下铁路, an underground railway. 铁 means iron.',
 '银行':'行 is pronounced háng in 银行. In 自行车, the same character is xíng.',
 '咖啡':'These characters represent the sound of the borrowed word “coffee”. Learn the pair together.',
 '葡萄':'Learn 葡萄 as a single sound unit. In everyday Mandarin the second syllable is often light.',
 '洗发水':'发 is fà for hair. Compare fā in 出发, to set off.',
 '音乐':'乐 is yuè for music. In 快乐, happy, it is lè.',
 '睡觉':'觉 is jiào for sleep. In 觉得, to feel or think, it is jué.',
 '便宜':'便 is pián here, but biàn in 方便, convenient.',
 '开心':'心 appears in several emotion words. Compare 开心 with 伤心, sad.',
 '马上':'The characters literally suggest “on horseback”. In conversation this means right away.',
 '来不及':'Put this before an action to say there isn’t enough time to do it.',
 '没完没了':'The final 了 is liǎo here, meaning finish. Both halves express a lack of an ending.',
 '一模一样':'Listen for the change in 一. It sounds like yì before mú and yí before yàng.',
 '乱七八糟':'Seven and eight contribute to a fixed expression for a jumble. Learn the four characters as a unit.',
 '小心翼翼':'Treat this as one expression for being extremely careful.',
 '自言自语':'Both halves start with 自. The repeated pattern captures talking to yourself.',
 '因为':'Pair 因为 with 所以 to link a reason to a result.',
 '虽然':'Mandarin often pairs 虽然 with 但是 to introduce a contrast.',
 '爱好':'好 is hào here, meaning to like. Compare hǎo in 你好.',
 '行李':'Here 行 is xíng, as in travel. Remember 行李 as a single word for luggage.',
 '名字':'The second syllable often loses its tone in everyday speech.',
 '电子邮件':'电子 means electronic, and 邮件 means mail. Try listening for those two pairs.',
 '图书馆':'图书 means books and publications. 馆 indicates a building, as in 博物馆.',
 '对不起':'Use the whole expression to apologize. The middle syllable is usually light.',
 '不客气':'This is a common reply to 谢谢. Keep the last syllable light.',
 '热水器':'热水 means hot water. 器 adds the idea of a device, as in 充电器.',
 '自行车':'自 means self, 行 means move, and 车 means vehicle. Listen for xíng in the middle.',
 '从来':'Use 从来不 for something you never do, or 从来没 for something you’ve never done.'
}
let wordSection,wordQuery='',wordScope='All',wordPage=0,wordRound
function wordAudio(w,example=false){
 return w.example?'word-audio/'+w.term+(example?'-example':'')+'.mp3':'sounds/'+w.term+'.mp3'
}
function hearWord(w,example=false){
 return `<button class="sound" aria-label="Play ${example?'example for ':''}${w.term}" onclick="playClip('${wordAudio(w,example)}',this)">${icon('volume-2')}</button>`
}
function wordTarget(){
 const i=state.wordActive||0
 return [...wordLessons.slice(i),...wordLessons.slice(0,i)].find(l=>wordCount(l)<5)||wordLessons[0]
}
function wordHome(){
 const n=Object.keys(state.words||{}).length
 wordSection??=Math.floor(wordTarget().id/10)
 const l=wordSections[wordSection].includes(wordTarget())?wordTarget():wordSections[wordSection].find(a=>wordCount(a)<5)||wordSections[wordSection][0]
 const q=state.wordReview?.date===day()?state.wordReview:null
 main.innerHTML=`<section class="hero wordHero"><div class="eyebrow">${icon('book-open')} Mandarin words · Lesson ${pad(l.id+1)}</div>
 <h1>${l.title}</h1><div class="tiles" lang="zh-CN">${l.items.map(w=>`<button title="${w.py}" onclick="wordDetail('${w.term}')">${w.term}</button>`).join('')}</div>
 <a class="primary" href="#word-${l.id+1}">${wordCount(l)===5?'Review':wordCount(l)?'Continue':'Start'} lesson ${icon('arrow-right')}</a></section>
 ${yueLink()}
 <div class="columns spoken wordHome"><section><div class="heading"><h2>Word lessons</h2><small>${n} / 2,000 learned</small></div>
 <div class="search phraseFind">${icon('search')}<input id="wordFind" type="search" aria-label="Search 2,000 words" placeholder="手机, phone" oninput="wordQuery=this.value;wordResults()">
 <select aria-label="Word status" onchange="wordScope=this.value;wordResults()"><option>All</option><option>Learned</option><option>New</option></select></div>
 <div id="wordBrowse"></div></section><aside>
 <section class="panel recall"><h2>Daily word quiz</h2><p>${q?.finished?'Today’s score · '+q.score+' / '+q.list.length:n?'Test meanings, listening and character order with the words you’ve learned.':'Learn a word to add it to your daily quiz.'}</p>
 <a href="${q?.finished?'#word-practice':n?'#word-quiz':'#word-1'}" class="primary">${q?q.finished?'New quiz':'Resume quiz':n?'Start quiz':'First lesson'} ${icon('arrow-right')}</a>${q?.finished?'<a class="dailyScore" href="#word-quiz">Daily results</a>':''}</section>
 ${customLink('words')}
 ${missedLink()}
 <section class="panel"><h2>How words fit together</h2><p>The first 50 lessons include full sentences and hints for each character. Later sets focus on reading and listening.</p><p>Start with 电脑 (computer), then compare more words with 电.</p><button class="outline" onclick="findWord('电')">Explore 电 ${icon('arrow-right')}</button></section>
 </aside></div>`
 $('#wordFind').value=wordQuery;$('.wordHome select').value=wordScope;wordResults(wordPage)
}
function findWord(term){
 if(modal.open)modal.close()
 wordQuery=term;wordScope='All';wordPage=0
 if(location.hash!=='#words')location.hash='words'
 else{wordHome();icons();$('#wordFind').focus()}
}
function changeSection(i){
 wordSection=i;wordHome();icons()
}
function wordResults(page=0){
 const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\s’']/g,'')
 const q=norm(wordQuery.trim()),root=$('#wordBrowse')
 if(!q&&wordScope==='All'){
  wordPage=0
  root.innerHTML=`<div class="unitNav"><button aria-label="Previous word unit" ${!wordSection?'disabled':''} onclick="changeSection(${wordSection-1})">${icon('chevron-left')}</button><select aria-label="Word unit" onchange="changeSection(+this.value)">${wordSections.map((a,i)=>`<option value="${i}" ${i===wordSection?'selected':''}>${pad(i+1)} · ${wordThemes[i]||'Words '+(i*50+1)+'–'+(i+1)*50}</option>`).join('')}</select><button aria-label="Next word unit" ${wordSection===wordSections.length-1?'disabled':''} onclick="changeSection(${wordSection+1})">${icon('chevron-right')}</button></div>`+
  wordSections[wordSection].map(l=>`<a href="#word-${l.id+1}" class="row ${wordTarget()===l?'current':''}"><span class="badge b${l.id%5}">${icon(wordIcons[l.id%10])}</span><div><small>Lesson ${pad(l.id+1)}</small><h3>${l.title}</h3><small lang="zh-CN">${l.items.map(w=>w.term).join(' · ')}</small></div><small class="right">${wordCount(l)} / 5</small>${icon('chevron-right')}</a>`).join('')
 }else{
  const matches=wordList.filter(w=>(wordScope==='All'||wordKnown(w)===(wordScope==='Learned'))&&[w.term,w.py,w.meaning,w.py.split(' ').map(syllable).join('')].some(s=>norm(s).includes(q)))
  matches.sort((a,b)=>Number(b.term===q||norm(b.py)===q)-Number(a.term===q||norm(a.py)===q))
  wordPage=Math.max(0,Math.min(page,Math.ceil(matches.length/20)-1))
  const start=wordPage*20
  root.innerHTML=`<div class="pagination"><small>${matches.length?(start+1)+'–'+Math.min(start+20,matches.length)+' of '+matches.length:'No matching words'}</small><button onclick="wordResults(${wordPage-1})" aria-label="Previous results" ${!wordPage?'disabled':''}>${icon('chevron-left')}</button><button onclick="wordResults(${wordPage+1})" aria-label="More results" ${start+20>=matches.length?'disabled':''}>${icon('chevron-right')}</button><button class="clearWord" onclick="findWord('')">Clear</button></div>`+
  matches.slice(start,start+20).map(w=>`<div class="row resultWord"><button onclick="wordDetail('${w.term}')"><h3 lang="zh-CN">${w.term}</h3><div>${w.py}<small>${w.meaning}</small></div>${wordKnown(w)?icon('check'):''}</button>${hearWord(w)}</div>`).join('')
 }
 icons()
}
function wordEntry(w){
 const syllables=w.py.split(' ')
 const context=!w.example&&phrases.find(p=>p.mand.includes(w.term)&&p.mand.length>w.term.length+1)
 const related=wordList.filter(v=>v!==w&&[...w.term].some(h=>v.term.includes(h))).slice(0,3)
 const tip=studyTip[w.term]
 return `<div class="entry wordEntry"><div lang="zh-CN" class="glyph">${w.term}</div><h2>${w.py} ${hearWord(w)}</h2><p>${w.meaning}</p>
 <div class="pieces">${[...w.term].map((h,i)=>{
 const c=byHan(h),hint=w.parts?.[i]??(c?.py===syllables[i]?c.meaning.split(/[;,]/)[0]:null)
 return `<button onclick="findWord('${h}')" title="Find words containing ${h}"><b lang="zh-CN">${h}</b>${icon('arrow-up')}${syllables[i]}${hint?`<small>${hint}</small>`:''}</button>`
 }).join('')}</div>
 ${wordKnown(w)?writingReview(w.term):''}
 ${wordBreakdowns(w.term)}
 ${tip?`<p class="wordTip">${tip}</p>`:''}
 ${w.example?`<div class="example">${hearWord(w,true)}<small>In a sentence</small><h3 lang="zh-CN">${w.example.replace(w.term,'<mark>'+w.term+'</mark>')}</h3><b>${w.reading}</b><p>${w.en}</p></div>`:context?`<div class="example"><button class="sound" aria-label="Play example" onclick="playPhrase(${context.id},'mand',this)">${icon('volume-2')}</button><small>In conversation</small><h3 lang="zh-CN">${context.mand.replace(w.term,'<mark>'+w.term+'</mark>')}</h3><b>${context.pinyin}</b><p>${context.en}</p></div>`:''}
 ${related.length?`<div class="related"><small>Related words</small>${related.map(x=>`<button onclick="wordDetail('${x.term}')">${x.term}</button>`).join('')}</div>`:''}</div>`
}
function wordDetail(term){
 stop()
 const w=wordMap.get(term)
 show(`<a class="lessonLink" href="#word-${w.lesson+1}" onclick="modal.close()">Word lesson ${w.lesson+1} ${icon('arrow-up-right')}</a>${wordEntry(w)}
 <button class="primary" onclick="markWord('${term}')">${wordKnown(w)?'Mark as new':'Write to learn'}</button>${pinButton(term)}`)
}
function markWord(term){
 state.words??={}
 const was=wordKnown(wordMap.get(term))
 if(!was&&requireWriting('word',term,()=>markWord(term)))return
 if(was){delete state.words[term];delete state.wordReview}
 else state.words[term]={last:0,box:0}
 save(!was);modal.close();render(false)
}
function wordLesson(id,pos){
 stop()
 const l=wordLessons[id]
 if(pos==null)pos=Math.max(0,l.items.findIndex(w=>!wordKnown(w)))
 state.wordActive=id;wordSection=Math.floor(id/10);save()
 main.innerHTML=`<div class="study oral wordsStudy"><div class="heading"><a href="#words">${icon('arrow-left')} Words</a><small>Lesson ${id+1} · ${pos+1} / 5</small></div><h1>${l.title}</h1>
 <section class="panel"><div class="wordSteps">${l.items.map((w,i)=>`<button aria-current="${i===pos}" class="${wordKnown(w)?'done':''}" onclick="wordLesson(${id},${i})">${w.term}</button>`).join('')}</div>
 ${wordEntry(l.items[pos])}<div class="actions"><button ${!pos?'disabled':''} onclick="wordLesson(${id},${pos-1})">← Back</button>
 <button class="primary" onclick="advanceWord(${id},${pos})">${wordKnown(l.items[pos])?'Continue':'Write'} ${icon('arrow-right')}</button></div></section></div>`
 icons();window.scrollTo(0,0)
}
function advanceWord(id,pos){
 const l=wordLessons[id],w=l.items[pos]
 if(!wordKnown(w)&&requireWriting('word',w.term,()=>advanceWord(id,pos)))return
 state.words??={};state.words[w.term]??={last:0,box:0};save(true);streak()
 if(pos<4)return wordLesson(id,pos+1)
 if(wordCount(l)<5)return wordLesson(id)
 stop();wordSection=Math.floor(wordTarget().id/10)
 main.innerHTML=`<div class="study"><h1>Five words learned</h1><section class="panel finish"><p>${l.items.map(w=>w.term).join(' · ')}</p><a class="primary" href="#word-test-${id+1}">Quiz these words</a>${id<wordLessons.length-1?`<a href="#word-${id+2}">Next lesson →</a>`:''}<a href="#words">Back to words</a></section></div>`
 icons();window.scrollTo(0,0)
}
function startWords(id,practice=false){
 const daily=id==null&&!practice
 if(daily&&state.wordReview?.date===day()){
  wordRound=state.wordReview
  return wordQuestion()
 }
 const due=w=>{const r=state.words[w.term];return r.last?r.last+(r.box?2**r.box:-2):day()-1}
 const chosen=id==null?reviewSample(wordList.filter(wordKnown),10,due,practice):shuffle(wordLessons[id].items)
 if(!chosen.length){
  main.innerHTML='<div class="study"><h1>Daily word quiz</h1><section class="panel finish"><p>Learn a word first to start reviewing.</p><a href="#word-1" class="primary">Start learning</a></section></div>'
  return
 }
 const offset=practice?((wordRound?.list[0]?.type??day())+1)%3:daily?day():0
 const list=chosen.map((w,i)=>{
  const options=[w]
  for(const v of shuffle(wordLessons[w.lesson].items)){
   if(options.every(x=>x.py!==v.py&&x.meaning!==v.meaning))options.push(v)
   if(options.length===4)break
  }
  const tiles=shuffle([...w.term])
  if(tiles.join('')===w.term)tiles.push(tiles.shift())
  return {term:w.term,type:(i+offset)%3,options:shuffle(options.map(x=>x.term)),tiles,picks:[]}
 })
 wordRound={daily,id,date:day(),list,pos:0,score:0}
 if(daily){state.wordReview=wordRound;save()}
 wordQuestion()
}
function wordQuestion(){
 stop()
 const {daily,id,list,pos,score,finished}=wordRound
 if(daily&&wordRound.date!==day())return startWords()
 const header=`<div class="heading"><a href="#words">← Words</a><small>${daily?'Daily word quiz':id==null?'Practice':'Lesson '+(id+1)} · ${Math.min(pos+1,list.length)} / ${list.length}</small></div>`
 if(finished){
  main.innerHTML=`<div class="study">${header}<h1>${score} / ${list.length} correct</h1><div class="panel finish"><p>Choose a word to revisit it.</p>${list.map(q=>`<button class="reviewLine" onclick="wordDetail('${q.term}')">${icon(q.answer===q.term?'check':'rotate-ccw')}${q.term} · ${wordMap.get(q.term).py}${icon('chevron-right')}</button>`).join('')}
  ${id==null?'<button class="primary" onclick="startWords(null,true);window.scrollTo(0,0)">New quiz</button><a href="#words">Back to words</a>' :`<button class="primary" onclick="startWords(${id})">Practice again</button>${wordLessons[id+1]?`<a href="#word-${id+2}">Next lesson →</a>`:''}`}</div></div>`
  $('.study').insertAdjacentHTML('beforeend',missedLink())
  icons();return
 }
 const q=list[pos],w=wordMap.get(q.term),answered=q.answer!=null
 const prompt=[w.term,hearWord(w),w.meaning][q.type]
 const options=q.type===2?`<div class="assembly"><strong>${q.picks.map(i=>q.tiles[i]).join('')+'＿'.repeat(q.tiles.length-q.picks.length)}</strong>
  <div class="steps">${q.tiles.map((h,i)=>`<button ${answered||q.picks.includes(i)?'disabled':''} onclick="pickPiece(${i})">${h}</button>`).join('')}</div>
  ${!answered?`<div class="playtools"><button onclick="pickPiece(-1)" ${q.picks.length?'':'disabled'}>Undo</button><button onclick="answerWord('')" >Show answer</button><button class="primary" onclick="answerWord()" ${q.picks.length===q.tiles.length?'':'disabled'}>Check</button></div>`:''}</div>`:
  `<div class="options">${q.options.map(term=>`<button class="${!answered?'':term===w.term?'done':term===q.answer?'wrong':''}" ${answered?'disabled':''} onclick="answerWord('${term}')">${q.type?term:wordMap.get(term).meaning}</button>`).join('')}</div>`
 main.innerHTML=`<div class="study wordsStudy">${header}<h1>${['What does this word mean?','Which word do you hear?','Build the word'][q.type]}</h1><section class="panel"><div class="wordPrompt t${q.type}">${prompt}</div>${options}
 ${answered?`<p role="status">${q.answer===w.term?'Correct!':'Answer'} · ${w.term} ${w.py} — ${w.meaning} ${hearWord(w)}</p><button class="primary" onclick="forwardWord()">${pos===list.length-1?'Results':'Next'} →</button>`:''}</section></div>`
 icons()
}
function pickPiece(i){
 const q=wordRound.list[wordRound.pos]
 if(i<0)q.picks.pop()
 else if(!q.picks.includes(i))q.picks.push(i)
 save();wordQuestion()
}
function answerWord(answer){
 const q=wordRound.list[wordRound.pos]
 if(q.answer!=null)return
 q.answer=answer??q.picks.map(i=>q.tiles[i]).join('')
 const ok=q.answer===q.term
 noteAnswer(q.term,ok)
 if(ok)wordRound.score++
 if(wordRound.daily){
  const r=state.words[q.term]
  r.last=day();r.box=ok?Math.min(6,r.box+1):0
 }
 save(true);streak();wordQuestion();revealAnswer()
}
function forwardWord(){
 wordRound.finished=++wordRound.pos===wordRound.list.length
 save();wordQuestion();window.scrollTo(0,0)
}
