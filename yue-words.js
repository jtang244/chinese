// Word / Jyutping / gloss / recorded phrase ID. Keep vocabulary progress separate from dialogue practice.
const yueTopics=`
People|我/ngo5/I/3|你/nei5/you/0|佢/keoi5/he or she/57|我哋/ngo5 dei6/we/31|你哋/nei5 dei6/you (plural)/52
Greetings|早晨/zou2 san4/good morning/1|唔該/m4 goi1/please or thanks for help/5|多謝/do1 ze6/thank you/6|對唔住/deoi3 m4 zyu6/sorry/8|唔緊要/m4 gan2 jiu3/never mind/9
Questions|咩/me1/what/2|邊度/bin1 dou6/where/20|幾時/gei2 si4/when/64|點樣/dim2 joeng2/how/332|幾多/gei2 do1/how much/25
Everyday verbs|係/hai6/to be/41|有/jau5/to have/112|要/jiu3/to want/17|識/sik1/to know how/10|鍾意/zung1 ji3/to like/486
Moving around|去/heoi3/to go/21|嚟/lai4/to come/40|返/faan1/to return/38|行/haang4/to walk/271|等/dang2/to wait/82
Communication|講/gong2/to speak/10|聽/teng1/to listen/12|睇/tai2/to look at/143|問/man6/to ask/246|話/waa6/to tell/118
At the table|食/sik6/to eat/31|飲/jam2/to drink/96|飯/faan6/rice or meal/31|菜/coi3/vegetables or dish/254|湯/tong1/soup/222
At a café|奶茶/naai5 caa4/milk tea/15|杯/bui1/cup/15|水/seoi2/water/155|糖/tong4/sugar/18|外賣/ngoi6 maai6/takeaway/19
Taste and temperature|熱/jit6/hot/16|凍/dung3/cold/16|甜/tim4/sweet/361|辣/laat6/spicy/240|好食/hou2 sik6/delicious/734
Days|今日/gam1 jat6/today/127|聽日/ting1 jat6/tomorrow/4|琴日/kam4 jat6/yesterday/41|星期/sing1 kei4/week/127|下次/haa6 ci3/next time/97
Time|而家/ji4 gaa1/now/56|朝早/ziu1 zou2/morning/173|下晝/haa6 zau3/afternoon/466|夜晚/je6 maan5/evening/638|分鐘/fan1 zung1/minute/179
Places|屋企/uk1 kei2/home/68|公司/gung1 si1/company/182|學校/hok6 haau6/school/848|房/fong2/room/610|機場/gei1 coeng4/airport/311
Transit|巴士/baa1 si2/bus/982|地鐵/dei6 tit3/subway/448|出口/ceot1 hau2/exit/320|車/ce1/vehicle/302|站/zaam6/stop or station/20
Directions|左/zo2/left/23|右/jau6/right/287|前面/cin4 min6/ahead/291|後面/hau6 min6/behind/301|附近/fu6 gan6/nearby/282
Shopping|買/maai5/to buy/92|錢/cin2/money/25|平/peng4/inexpensive/27|貴/gwai3/expensive/26|蚊/man1/dollar/235
Technology|電話/din6 waa2/phone/80|密碼/mat6 maa5/password/552|電腦/din6 nou5/computer/685|相/soeng2/photo/490|訊息/seon3 sik1/message/540
Plans|今晚/gam1 maan5/tonight/30|一齊/jat1 cai4/together/31|時間/si4 gaan1/time/112|得閒/dak1 haan4/free or available/30|見/gin3/to meet/4
Languages|廣東話/gwong2 dung1 waa2/Cantonese/11|普通話/pou2 tung1 waa2/Mandarin/10|英文/jing1 man2/English/557|學/hok6/to learn/11|明/ming4/to understand/12
Descriptions|大/daai6/big/365|細/sai3/small/197|多/do1/more/189|少/siu2/less/18|新/san1/new/394
Speaking naturally|唔/m4/not/12|冇/mou5/to not have/78|喺/hai2/at/20|呢個/ni1 go3/this one/25|嗰個/go2 go3/that one/912
`.trim().split('\n').map((line,topic)=>{
 const [name,...rows]=line.split('|')
 return {name,items:rows.map((row,i)=>{
  const [yue,jp,en,clip]=row.split('/')
  return {yue,jp,en,id:Number(clip),topic,index:topic*5+i}
 })}
})
const yueWords=yueTopics.flatMap(t=>t.items)
const yueKnown=w=>state.yueWords?.includes(w.yue)
const yueLink=()=>`<a class="yueLink" href="#yue-words">${icon('book-open')} Cantonese words <span>${yueWords.filter(yueKnown).length} / ${yueWords.length}</span>${icon('chevron-right')}</a>`
let yueQuery='',yueFilter='all'
function yueHome(){
 const next=yueWords.find(w=>!yueKnown(w))
 main.innerHTML=`<div class="heading"><a href="#cantonese">${icon('arrow-left')} Cantonese</a><small>${yueWords.filter(yueKnown).length} / ${yueWords.length} learned</small></div>
 <section class="hero hk"><div class="eyebrow">${icon('book-open')} ${yueTopics.length} topics</div><h1>Cantonese words</h1>
 <p>Learn five words at a time.<br>Hear each one in context.</p>
 <a class="primary" href="#yue-word-${next?next.index+1:1}">${next?next.index?'Next word':'Start learning':'Review words'} ${icon('arrow-right')}</a></section>
 <div class="yueTools">${customLink('yuewords')}
 <div class="search">${icon('search')}<input type="search" placeholder="奶茶, naai5, tea" aria-label="Search Cantonese words" oninput="yueQuery=this.value;yueResults()">
 <select aria-label="Cantonese word status" onchange="yueFilter=this.value;yueResults()"><option value="all">All</option><option value="new">New</option><option value="known">Learned</option></select></div></div>
 <div id="yueGrid"></div>`
 $('.yueTools input').value=yueQuery
 $('.yueTools select').value=yueFilter
 yueResults()
}
function yueResults(){
 const clean=s=>s.toLowerCase().replace(/\s/g,'')
 const q=clean(yueQuery)
 $('#yueGrid').innerHTML=yueTopics.map(t=>{
  const matches=t.items.filter(w=>(yueFilter==='all'||!!yueKnown(w)===(yueFilter==='known'))&&
   [w.yue,w.jp,w.jp.replace(/\d/g,''),w.en,t.name].some(s=>clean(s).includes(q)))
  if(!matches.length)return ''
  return `<section class="panel"><h2>${t.name}<small>${t.items.filter(yueKnown).length} / 5</small></h2>
  ${matches.map(w=>`<a href="#yue-word-${w.index+1}"><b lang="zh-HK">${w.yue}</b><span>${w.en}<small>${w.jp}</small></span>${icon(yueKnown(w)?'circle-check':'chevron-right')}</a>`).join('')}</section>`
 }).join('')||'<p>No matching words. Try a different search or filter.</p>'
 icons()
}
function yueStudy(w){
 const topic=yueTopics[w.topic],p=phrases[w.id]
 const status=yueKnown(w)
 main.innerHTML=`<div class="study yueStudy"><div class="heading"><a href="#yue-words">${icon('arrow-left')} Cantonese words</a><small>Topic ${w.topic+1} / ${yueTopics.length}</small></div>
 <h1>${topic.name}</h1><section class="panel"><div class="steps">${topic.items.map((item,i)=>`<button aria-label="Word ${i+1}" class="${w===item?'active':''} ${yueKnown(item)?'done':''}" onclick="location.hash='yue-word-${item.index+1}'">${i+1}</button>`).join('')}</div>
 <div class="entry"><div lang="zh-HK" class="yueTerm">${w.yue}</div><h2>${w.jp}</h2><p>${w.en}</p>${status?writingReview(w.yue):''}
 ${w.yue.length>1?`<div class="pieces yueParts">${[...w.yue].map((h,i)=>`<span><b lang="zh-HK">${h}</b>${icon('arrow-up')}${w.jp.split(' ')[i]}</span>`).join('')}</div>`:''}
 ${wordBreakdowns(w.yue)}
 <div class="example"><small>In context</small><h3 lang="zh-HK">${p.yue.replace(w.yue,'<mark>'+w.yue+'</mark>')}</h3><b>${p.jp}</b><p>${p.en}</p>
 <div class="yuePlay"><button onclick="playPhrase(${w.id},'yue',this)">${icon('volume-2')} Hear phrase</button><button onclick="playPhrase(${w.id},'slow',this)">${icon('turtle')} Slow</button></div>
 <details><summary>Mandarin equivalent</summary><p>${p.mand}</p>${p.pinyin}</details></div></div>
 ${status?`<button class="lessonLink" onclick="changeYueWord(${w.index},false)">${icon('circle-check')} Learned · Mark as new</button>`:''}
 <div class="actions"><button ${w.index?'':'disabled'} onclick="location.hash='yue-word-${w.index}'">${icon('chevron-left')} Back</button>
 <button class="primary" onclick="changeYueWord(${w.index},true)">${status?'Continue':'Write'} ${icon('arrow-right')}</button></div></section></div>`
}
function changeYueWord(index,learn){
 const w=yueWords[index],topic=yueTopics[w.topic]
 if(learn&&!yueKnown(w)&&requireWriting('yue',w.yue,()=>changeYueWord(index,true)))return
 const items=new Set(state.yueWords)
 if(learn)items.add(w.yue)
 else items.delete(w.yue)
 state.yueWords=[...items]
 save(learn);stop();streak()
 if(!learn){yueStudy(w);icons();return}
 if(index%5!==4){location.hash='yue-word-'+(index+2);return}
 const remaining=topic.items.find(item=>!yueKnown(item))
 if(remaining){location.hash='yue-word-'+(remaining.index+1);return}
 const next=yueWords[index+1]||yueWords.find(item=>!yueKnown(item))
 frame('Cantonese words',topic.name+' complete!',`<div class="finish"><p lang="zh-HK">${topic.items.map(item=>item.yue).join(' · ')}</p>
 <button class="primary" onclick="quizYueTopic(${w.topic})">Quiz these words</button>
 ${next?`<a href="#yue-word-${next.index+1}">Next topic ${icon('arrow-right')}</a>`:''}
 <a href="#yue-words">All Cantonese words</a></div>`)
 window.scrollTo(0,0)
}
function quizYueTopic(topic){
 buildCustom({subject:'yuewords',count:5,types:modesFor('yuewords'),topic})
}
