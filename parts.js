// The gloss belongs to the component in isolation. The sentence explains its role here.
const soundGloss={
 青:'blue-green',胡:'beard',包:'wrap',方:'direction',吾:'I',亡:'perish',白:'white',免:'avoid',音:'sound',
 丁:'fourth heavenly stem',艮:'mountain trigram',良:'good',分:'divide',台:'platform',反:'reverse',官:'official',
 兆:'omen',各:'each',因:'cause',然:'so',半:'half',主:'master',马:'horse',古:'ancient',昌:'prosperous',未:'not yet',
 支:'support',乔:'tall',采:'pick',何:'what',相:'mutual',间:'between',成:'become',竟:'finally',皮:'skin',
 同:'same',冈:'ridge',令:'order',戋:'small',吉:'lucky',苗:'sprout',句:'sentence',干:'dry',土:'earth',要:'want',
 丙:'third heavenly stem',风:'wind',由:'from',斤:'unit of weight',元:'origin',务:'task',路:'road',韦:'tanned leather',
 员:'member',奇:'strange',加:'add',仑:'order',两:'two',召:'summon',于:'at',至:'arrive',
 巴:'cling to',门:'door',且:'moreover',乃:'then',乞:'beg',曷:'what',化:'change',早:'early',射:'shoot',
 中:'middle',旦:'dawn',每:'each',工:'work',可:'can',羊:'sheep',先:'first',氏:'clan',
 寺:'temple',己:'oneself',司:'manage',果:'fruit',那:'that',也:'also',立:'stand'
}
const partClues={
 清:'Think of clear water. 青 gives the reading qīng, even though the water need not be blue-green.',
 湖:'A lake is a body of water.',泡:'A bubble forms in liquid. Compare 抱 bào, which shares 包.',
 请:'An invitation is something you say. Compare 清 qīng and listen for the tone change.',
 访:'A visit can involve asking after someone.',语:'Language is a form of speech.',
 情:'Feelings belong to the heart. Compare 晴 qíng, which describes the weather.',
 忙:'Think of a busy state of mind.',怕:'Fear is a feeling.',
 晴:'The sun comes out when the sky clears.',晚:'Evening is a part of the day.',暗:'Darkness describes a lack of light.',
 睛:'This is the second character in 眼睛, “eyes.” Compare 晴 qíng and listen for j instead of q.',
 盯:'You fix your eyes on something to stare.',眼:'The eye component names the body part itself.',
 精:'The older sense of finely milled rice helps explain the later idea of something refined.',
 粮:'Grain is a staple food.',粉:'Grain can be ground into flour or powder.',
 抱:'You hold someone with your arms and hands.',拍:'You clap or pat with your hands.',抬:'Lifting often takes both hands.',
 饱:'You feel full after eating.',饭:'A meal is something you eat.',馆:'Think of a place serving meals, as in 饭馆, “restaurant.” The meaning later broadened to other buildings.',
 跑:'Running uses your feet. Compare 饱 bǎo and 抱 bào.',跳:'You push off with your feet to jump.',路:'A road is a path underfoot.',
 炮:'A firecracker needs ignition.',烟:'Smoke rises from a fire.',燃:'Flames are a sign of burning.',
 伴:'A companion is a person beside you.',住:'A resident is a person who lives somewhere.',伯:'An uncle is a person in the family.',
 妈:'女 points to a female relative. 马 contributes the ma sound. A horse has no role in the meaning of “mom.”',
 姑:'Here the relative is an aunt.',娘:'Here the relative is a mother.',
 吗:'The mouth marks a spoken question particle. In 吗 the syllable ma loses its full tone.',
 唱:'You sing with your mouth.',味:'You experience taste in your mouth.',
 枝:'A branch is part of a tree.',板:'A plank is a flat piece of wood.',桥:'Think of a bridge made from wooden planks.',
 芳:'Think of the fragrance of plants.',菜:'Vegetables are edible plants.',荷:'A lotus is a water plant.',
 箱:'Bamboo can be woven into containers.',管:'A hollow bamboo stem makes a tube, one meaning of 管. Think of 管子, “pipe.”',
 简:'People once wrote on bamboo slips called 简. Today 简 also means simple.',
 城:'Think of a city surrounded by earthen walls.',境:'A boundary marks the edge of a territory.',坡:'A slope is a rise in the ground.',
 铜:'Copper is a metal.',钢:'Steel is a metal alloy.',铃:'A small metal bell rings.',
 线:'A thread is a strand of fiber.',结:'Tying threads makes a knot.',络:'Interwoven threads form a network.',
 猫:'The animal clue identifies a mammal. 苗 suggests the sound, even though a cat is unrelated to a sprout.',
 狼:'A wolf belongs to the dog family.',狗:'The animal clue here refers to a dog.',
 肝:'The liver is an organ. Here 月 represents 肉, flesh.',肚:'The belly is part of the body. Here 月 represents flesh.',腰:'The waist is part of the body. Here 月 represents flesh.',
 病:'The illness component gives the central idea of sickness.',疲:'Fatigue is a physical symptom.',疯:'The character reflects an older association with illness.',
 袖:'A sleeve is part of a garment.',被:'Think of the cloth covering in a quilt. The common grammatical use of 被 is separate.',
 近:'A nearby place takes little travel to reach.',远:'A distant place takes more travel to reach.',
 雾:'Fog is moisture in the air.',露:'Dew is moisture that settles on surfaces.',
 园:'Picture a garden enclosed by a wall.',围:'The outer frame surrounds the inner part, just as a fence encloses a space.',圆:'The outside frame suggests a closed shape such as a circle.',
 骑:'Think of riding a horse.',驾:'Think of driving a horse-drawn carriage.',
 轮:'A wheel is a vehicle part.',辆:'This is the measure word for vehicles, as in 一辆车.',
 赶:'Catching up requires movement.',超:'To overtake someone, you move past them.',
 宇:'The roof points to a building or its eaves. The sense of space extends to 宇宙, “universe.”',室:'A room is a space under a roof.'
}
// Additional examples use the same radical and sound labels without changing the quiz pool.
const extraClues={
 们:['亻','门mén','们 groups people together, as in 我们, “we.” The ending normally has a neutral tone.'],
 爸:['父','巴bā','父 already means father. 巴 supplies the ba sound in the familiar word for dad.'],
 姐:['女','且qiě','An older sister is a female relative.'],妹:['女','未wèi','A younger sister is a female relative.'],
 奶:['女','乃nǎi','Think of a nursing mother and the milk she provides.'],
 吃:['口','乞qǐ','You eat with your mouth.'],喝:['口','曷hé','You drink with your mouth.'],
 哪:['口','那nà','The mouth marks a spoken question word. Compare 哪 nǎ, “which,” with 那 nà, “that.”'],
 花:['艹','化huà','A flower is part of a plant.'],草:['艹','早zǎo','Grass is a plant.'],
 谢:['讠','射shè','Giving thanks is an act of speech.'],诗:['讠','寺sì','A poem is made of words.'],
 词:['讠','司sī','A word is a unit of language.'],记:['讠','己jǐ','You put something into words to record it.'],
 课:['讠','果guǒ','Think of a lesson taught through words.'],
 想:['心','相xiāng','心 can mean the mind as well as the heart. Thinking and wanting both happen there.'],
 忘:['心','亡wáng','Forgetting involves memory, a function of the mind.'],
 忠:['心','中zhōng','Loyalty is a commitment of the heart.'],
 胆:['月','旦dàn','The gallbladder is an organ. Here 月 represents flesh. 胆 also means courage.'],
 梅:['木','每měi','A plum grows on a tree.'],桃:['木','兆zhào','A peach grows on a tree.'],
 河:['氵','可kě','A river is flowing water.'],海:['氵','每měi','The sea is a vast body of water.'],
 江:['氵','工gōng','A large river carries water.'],洋:['氵','羊yáng','The ocean is a body of water. 羊 contributes its pronunciation here.'],
 洗:['氵','先xiān','You wash with water.'],油:['氵','由yóu','The water component also covers other liquids, including oil.'],
 汗:['氵','干gān','Sweat is a liquid released by the body.'],
 把:['扌','巴bā','You grasp something with your hand.'],拉:['扌','立lì','You can pull something with your hand.'],
 灯:['火','丁dīng','Think of a lamp lit by a flame.'],钟:['钅','中zhōng','Think of a metal bell striking the hour.'],
 钱:['钅','戋jiān','Think of money in the form of metal coins.'],纸:['纟','氏shì','The silk component points to fibers used for writing materials.'],
 地:['土','也yě','Soil forms the ground beneath you.'],打:['扌','丁dīng','You can strike something with your hand.']
}

// Label visual memory aids explicitly, especially for simplified forms.
const visualParts={
 你:['亻 person|尔 you (classical)','Picture pointing to the person you are addressing. 尔 is itself an older word for “you.”'],
 他:['亻 person|也 also','Remember the person on the left in 他. Swap it for 女 to write 她. Both are pronounced tā.'],
 她:['女 woman|也 also','The left side distinguishes “she” from 他, “he.” Both share the same right side and pronunciation.'],
 好:['女 woman|子 child','Picture a parent and child enjoying a good moment together.'],
 家:['宀 roof|豕 pig','Picture a farming household with its livestock under one roof. That gives you a scene for “home.”'],
 字:['宀 roof|子 child','Imagine a child learning to write characters under a roof. Compare the sounds zǐ and zì.'],
 安:['宀 roof|女 woman','Picture someone resting peacefully under a roof.'],
 明:['日 sun|月 moon','The sun lights the day and the moon lights the night. Think of their brightness together.'],
 休:['亻 person|木 tree','Picture a person leaning against a tree to rest.'],
 林:['木 tree|木 tree','Two trees side by side suggest a small wood.'],
 森:['木 tree|木 tree|木 tree','One tree above two more makes a dense forest. Compare 林, with just two trees.'],
 众:['人 person|人 person|人 person','Three people gathered together suggest a crowd.'],
 从:['人 person|人 person','Imagine one person following another. Think of the place they came from.'],
 晶:['日 sun|日 sun|日 sun','Picture sunlight sparkling from several faces of a crystal.'],
 品:['口 mouth|口 mouth|口 mouth','Imagine three mouths sampling a product to judge its quality.'],
 炎:['火 fire|火 fire','Stack two fires to picture intense heat. That heat can also remind you of inflammation.'],
 男:['田 field|力 strength','Picture a man using his strength to work a field.'],
 看:['龵 hand|目 eye','Hold a hand above your eyes to shade them while looking into the distance.'],
 尖:['小 small|大 big','A broad base narrows to a tiny point at the top.'],
 尘:['小 small|土 earth','Tiny particles of earth are dust.'],
 泪:['氵 water|目 eye','Water coming from an eye is a tear.'],
 苗:['艹 grass|田 field','Little plants poking up above a field are sprouts.'],
 闷:['门 door|心 heart','Picture a heart shut behind a door to remember feeling trapped or bored.'],
 问:['门 door|口 mouth','Imagine opening your mouth at a doorway to ask a question. 门 mén also gives a loose sound clue for wèn.'],
 闻:['门 door|耳 ear','Imagine listening at a door with your ear to hear the news.'],
 间:['门 door|日 sun','Picture sunlight shining through the gap between two doors.'],
 信:['亻 person|言 words','A letter carries someone’s words to another person.'],
 体:['亻 person|本 root','Imagine a person rooted firmly in their body.'],
 本:['木 tree|一 marker','The short line marks the base of the tree, where its roots begin.'],
 末:['木 tree|一 marker','The long line marks the top of the tree, the opposite end from 本.'],
 旦:['日 sun|一 horizon','The sun just above the horizon marks dawn.'],
 早:['日 sun|十 ten','Imagine the sun just rising above a cross-shaped sign early in the morning.'],
 时:['日 sun|寸 inch','Imagine measuring the day in small units, like measuring length in inches.'],
 分:['八 split apart|刀 knife','A knife separates something into two pieces. Think of dividing an hour into minutes.'],
 国:['囗 enclosure|玉 jade','Imagine a country protecting a precious piece of jade inside its borders.'],
 坐:['人 person|人 person|土 earth','Picture two people sitting together on the ground.'],
 采:['爫 hand|木 tree','A hand reaches down to pick fruit from a tree.'],
 困:['囗 enclosure|木 tree','A tree boxed in on all sides looks trapped. Imagine how tiring it would be to get out.'],
 双:['又 hand shape|又 hand shape','Two matching hand shapes make a pair.'],
 思:['田 field shape|心 heart or mind','Imagine a field of ideas growing in your mind.'],
 意:['音 sound|心 heart or mind','Think of a sound carrying a speaker’s idea to your mind.'],
 学:['⺍ top strokes|冖 cover|子 child','Picture a child under a school roof with three sparks of learning above.'],
 爱:['爫 hand|冖 cover|友 friend','Picture reaching down to shelter a friend you love.'],
 茶:['艹 plants|人 person|木 tree shape','Imagine a person picking tea leaves from a bush.'],
 说:['讠 speech|兑 exchange','Picture people exchanging words as they speak.'],
 听:['口 mouth|斤 unit of weight','Imagine carefully weighing the words you hear from someone’s mouth.'],
 读:['讠 speech|卖 sell','Picture a bookseller reading words aloud to customers.'],
 灭:['一 cover|火 fire','Picture covering a fire to put it out.'],
 天:['一 line|大 big','Imagine the line above 大 as the vast sky overhead.'],
}
function radicalNote(c){
 const visual=visualParts[c.han]
 if(visual)return partPanel(c.han,'Memory aid',visual[0].split('|').map(label=>[label[0],label.slice(1).trim()]),visual[1])
 const extra=extraClues[c.han]
 const form=extra?.[0]
 // Prefer the written variant, then match a full form such as 心 for 忄.
 const r=extra?radicals.find(r=>r.form===form)||radicals.find(r=>r.base===form)
              :radicals.find(r=>r.examples.some(x=>x.han===c.han))
 if(!r&&form!=='父')return ''
 const {sound,reading}=extra?{sound:extra[1][0],reading:extra[1].slice(1)}:r.examples.find(x=>x.han===c.han)
 const glyph=form||r.form
 const meaning=[glyph,glyph==='父'?'father':(glyph===r.base?'':r.base+' · ')+r.name.toLowerCase()]
 return partPanel(c.han,'Meaning + sound',[meaning,[sound,reading+' · '+soundGloss[sound]]],
  (extra?extra[2]:partClues[c.han])+' '+sound+' '+reading+' → '+c.han+' '+c.py+'. '+soundMatch(c.py,reading)+'.')
}
function partPanel(han,title,parts,note){
 return `<section class="radNote"><h3>${title}</h3><part-map data-han="${han}" ${title==='Meaning + sound'?'data-sound="yes"':''}></part-map><div class="partList">${parts.map(([glyph,label])=>`<span><b lang="zh-CN">${glyph}</b> ${label}</span>`).join('<i aria-hidden="true">+</i>')}</div><p>${note}</p></section>`
}
