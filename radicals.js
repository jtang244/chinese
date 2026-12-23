// Each example pairs a course character with its phonetic component in this reading.
// The radical's base form is a separate lookup key, not a pronunciation rule.
const radicals=[
 ['氵','水','shuǐ','Water','Liquids and bodies of water','清青qīng 湖胡hú 泡包bāo'],
 ['讠','言','yán','Speech','Words and communication','请青qīng 访方fāng 语吾wú'],
 ['忄','心','xīn','Heart','Feelings and mental states','情青qīng 忙亡wáng 怕白bái'],
 ['日','日','rì','Sun','Daylight and time','晴青qīng 晚免miǎn 暗音yīn'],
 ['目','目','mù','Eye','Vision and eye movements','睛青qīng 盯丁dīng 眼艮gèn'],
 ['米','米','mǐ','Rice','Grains and ground foods','精青qīng 粮良liáng 粉分fēn'],
 ['扌','手','shǒu','Hand','Actions done by hand','抱包bāo 拍白bái 抬台tái'],
 ['饣','食','shí','Food','Eating and meals','饱包bāo 饭反fǎn 馆官guān'],
 ['⻊','足','zú','Foot','Walking and movement','跑包bāo 跳兆zhào 路各gè'],
 ['火','火','huǒ','Fire','Heat, light and burning','炮包bāo 烟因yīn 燃然rán'],
 ['亻','人','rén','Person','People and human activities','伴半bàn 住主zhǔ 伯白bái'],
 ['女','女','nǚ','Woman','Female relatives and kinship','妈马mǎ 姑古gǔ 娘良liáng'],
 ['口','口','kǒu','Mouth','Speaking, eating and particles','吗马mǎ 唱昌chāng 味未wèi'],
 ['木','木','mù','Tree','Trees and wooden objects','枝支zhī 板反fǎn 桥乔qiáo'],
 ['艹','草','cǎo','Grass','Plants and flowers','芳方fāng 菜采cǎi 荷何hé'],
 ['⺮','竹','zhú','Bamboo','Tools, containers and writing on bamboo slips','箱相xiāng 管官guān 简间jiān'],
 ['土','土','tǔ','Earth','Land and settlements','城成chéng 境竟jìng 坡皮pí'],
 ['钅','金','jīn','Metal','Metals and metal objects','铜同tóng 钢冈gāng 铃令lìng'],
 ['纟','糸','mì','Silk','Threads and connections','线戋jiān 结吉jí 络各gè'],
 ['犭','犬','quǎn','Dog','Animals, especially mammals','猫苗miáo 狼良liáng 狗句jù'],
 ['月','肉','ròu','Flesh','Body parts. Here 月 represents meat, though 月 by itself means moon','肝干gān 肚土tǔ 腰要yào'],
 ['疒','疒','nè','Illness','Sickness and symptoms','病丙bǐng 疲皮pí 疯风fēng'],
 ['衤','衣','yī','Clothing','Garments and textiles','袖由yóu 被皮pí'],
 ['辶','辵','chuò','Movement','Travel and distance','近斤jīn 远元yuán'],
 ['雨','雨','yǔ','Rain','Weather and moisture','雾务wù 露路lù'],
 ['囗','囗','wéi','Enclosure','Boundaries and enclosed spaces. Look for a surrounding frame, unlike mouth 口','园元yuán 围韦wéi 圆员yuán'],
 ['马','马','mǎ','Horse','Horses and riding','骑奇qí 驾加jiā'],
 ['车','车','chē','Vehicle','Transport and vehicle parts','轮仑lún 辆两liǎng'],
 ['走','走','zǒu','Walk','Motion and overtaking','赶干gān 超召zhào'],
 ['宀','宀','mián','Roof','Buildings and indoor spaces','宇于yú 室至zhì']
].map(([form,base,py,name,hint,items])=>({form,base,py,name,hint,examples:items.split(' ').map(item=>({
 han:item[0],sound:item[1],reading:item.slice(2)
}))}))

function soundMatch(py,reading){
 if(py===reading)return 'Same sound and tone'
 const root=s=>syllable(s).slice(0,-1)
 if(root(py)===root(reading))return 'Same syllable, different tone'
 if(root(py).replace(/^[bpmfdtnlgkhjqxzcsryw]h?/,'')===root(reading).replace(/^[bpmfdtnlgkhjqxzcsryw]h?/,''))return 'Same final, different initial'
 return 'Sounds differ today'
}
function radicalNote(c){
 for(const r of radicals){
  const e=r.examples.find(x=>x.han===c.han)
  if(e)return `<div class="radNote"><b>${r.form} · ${r.name}</b> hints at meaning. ${e.sound} (${e.reading}) hints at sound. ${soundMatch(c.py,e.reading)}.</div>`
 }
 return ''
}
function radicalGuide(){
 main.innerHTML=`<section class="radGuide"><a class="lessonLink" href="#characters">${icon('arrow-left')} Characters</a>
 <h1>Common radicals</h1>${customLink('radicals')}
 <p>A radical (部首) is the part used to look up a character in a dictionary. It often hints at meaning. In many characters, another part hints at pronunciation. Sounds have changed over time, so always check the pinyin and tone.</p>
 <div class="radDemo"><div><b>氵</b>water</div> + <div><b>青</b>qīng</div> → <div><b>清</b>qīng · clear</div>${listen('清')}</div>
 <p>Compare <button onclick="filterFamily('青')">青 qīng</button>, <button onclick="filterFamily('包')">包 bāo</button> or <button onclick="filterFamily('良')">良 liáng</button> across different radicals. Tap an example for its lesson card.</p>
 <div class="search">${icon('search')}<input type="search" aria-label="Search radicals" placeholder="Radical, sound, pinyin or meaning" oninput="radicalResults()"></div>
 <p id="radCount" role="status"></p><div id="radGrid"></div></section>`
 radicalResults()
}
function filterFamily(h){
 $('.radGuide input').value=h
 radicalResults()
}
function radicalResults(){
 const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const q=plain($('.radGuide input').value.trim())
 let total=0
 $('#radGrid').innerHTML=radicals.map(r=>{
  const match=plain([r.form,r.base,r.py,r.name,r.hint].join(' ')).includes(q)
  const rows=r.examples.filter(e=>{
   const c=byHan(e.han)
   return match||plain([e.han,e.sound,e.reading,c.py,c.meaning].join(' ')).includes(q)
  })
  if(!rows.length)return ''
  total++
  return `<article class="panel"><div class="radHead"><strong lang="zh-CN">${r.form}</strong><div><h2>${r.name}</h2>${r.base} · ${r.py}</div></div>
  <p>${r.hint}.</p>${rows.map(e=>{
   const c=byHan(e.han)
   return `<div class="radRow"><button onclick="detail('${c.han}')"><span lang="zh-CN">${c.han}</span><span>${c.py} · ${c.meaning}<small>Sound clue · ${e.sound} ${e.reading}<br>${soundMatch(c.py,e.reading)}</small></span></button>${listen(c.han)}</div>`
  }).join('')}</article>`
 }).join('')
 $('#radCount').textContent=total?total+' of '+radicals.length+' radicals':'No matches. Try water, qing or 氵.'
 icons()
}
