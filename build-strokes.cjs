// node build-strokes.cjs /path/to/unpacked/hanzi-writer-data-2.0.1
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const files=['vocabulary','data','phrases','dialogues','conversation','word-data','words','yue-words']
const terms=vm.runInNewContext(files.map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+
 '\n[...all.map(c=>c.han),...wordList.map(w=>w.term),...yueWords.map(w=>w.yue)].join("")')
const read=h=>JSON.parse(fs.readFileSync(path.join(process.argv[2],h+'.json')))
function strokes(h){
 // Six Cantonese forms absent from this release. Keep the same transforms
 // for the stroke silhouettes and the centre lines used for recognition.
 if(h==='冇'){
  const d=read('有')
  return {strokes:d.strokes.slice(0,4),medians:d.medians.slice(0,4)}
 }
 const right=({佢:'巨',哋:'地',嚟:'黎',喺:'係',嗰:'個'})[h]
 if(!right)return read(h)
 const left=read(h==='佢'?'他':'吗'),n=h==='佢'?2:3,d=read(right)
 const x=v=>Math.round(h==='佢'?v+87:342+v*.65)
 return {
  strokes:left.strokes.slice(0,n).concat(d.strokes.map(s=>s.replace(/(-?\d+) (-?\d+)/g,(_,a,b)=>x(+a)+' '+b))),
  medians:left.medians.slice(0,n).concat(d.medians.map(m=>m.map(([a,b])=>[x(a),b]))),
  radStrokes:Array.from({length:n},(_,i)=>i)
 }
}
const chunks=Array.from({length:64},()=>({}))
for(const h of new Set(terms))chunks[h.codePointAt(0)%64][h]=strokes(h)
const notice='// HanziPath '+new Date().toISOString().slice(0,10)+': subset and regrouped Hanzi Writer Data 2.0.1, composed 佢哋嚟冇喺嗰. © 1999 Arphic Technology Co., Ltd. Redistributable under ARPHICPL.TXT, without warranty.\n'
chunks.forEach((chunk,i)=>fs.writeFileSync('strokes/'+i+'.js',notice+'Object.assign(strokeData,'+JSON.stringify(chunk)+')\n'))
