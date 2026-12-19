// Draw the landscape at a fixed scale so the brushwork stays consistent.
function landscape(canvas){
const c=canvas.getContext('2d')
canvas.width=2400;canvas.height=640;c.scale(2,2)
let seed=27
const r=()=> (seed=seed*16807%2147483647)/2147483647
function grad(y,b,...stops){
 let g=c.createLinearGradient(0,y,0,b);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g
}
function shape(points,color,line=0){
 c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y))
 if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function dot(x,y,w,h,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()
}
function ridge(points,fill,jitter=1,trees=0){
 let path=[]
 function section([x,y],[a,b]){
 if(a-x<2){path.push([x,y]);return}
 let m=[(x+a)/2,(y+b)/2+(r()-.5)*Math.pow(a-x,.6)*jitter]
 section([x,y],m);section(m,[a,b])
 }
 points.slice(1).forEach((p,i)=>section(points[i],p))
 shape([...path,[1201,321],[0,321]],fill)
 if(trees)path.forEach(([x,y])=>{
 let h=trees*(.1+r()**3)
 shape([[x-3,y+4],[x,y-h],[x+3,y+4]],fill)
 })
}
c.fillStyle=grad(0,254,'#c5e6d9','#f9efd1','#fff6d6');c.fillRect(0,0,1200,320)
dot(820,103,58,58,'#ff9367')
for(let i=0;i<70;i++)dot(440+r()*780,35+r()*126,r()*108,r()*3,'#fffbe932')
ridge([[0,220],[410,145],[530,114],[590,148],[690,85],[730,119],[800,146],[870,117],[945,50],[1010,95],[1110,30],[1200,70]],grad(55,181,'#82b5ae','#f9efd4'),1.55)
ridge([[0,150],[410,120],[490,180],[605,111],[655,156],[710,185],[780,172],[830,149],[875,165],[995,95],[1110,140],[1200,40]],grad(103,206,'#5c9f94','#cce0c7'),1.2,4)
ridge([[0,90],[408,182],[491,141],[589,202],[685,221],[775,177],[840,210],[927,160],[1013,176],[1145,80],[1200,76]],grad(115,228,'#307e78','#badac2'),1,7)
c.fillStyle=grad(222,320,'#f9efd0','#8dc8b7');c.fillRect(0,222,1200,100)
for(let i=0;i<350;i++)dot(390+r()*710,222+r()*100,r()*37,r()*.96,'#fff9dc79')
for(let i=0;i<80;i++)dot(820+(r()-.5)*87,222+r()*94,r()*26,r()*1.4,'#fff3beaa')
ridge([[0,185],[395,139],[480,175],[584,199],[634,224],[745,243],[822,286],[1010,290],[1200,232]],grad(167,257,'#367e72','#73ae96'),.5,7)
c.fillStyle=grad(241,320,'#b3d6bb','#65afa0');c.fillRect(0,243,1200,80)
for(let i=0;i<220;i++)dot(440+r()*650,243+r()*77,r()*45,r()*.98,'#fff4d961')
function pine(x,y,h,color){
 shape([[x,y],[x+h*.03,y-h*.85],[x+h*.045,y]],color)
 for(let i=0;i<12;i++){
 let u=r(),dx=(r()-.5)*h*(.26+u*.62),a=x+dx,b=y-h*(.94-u*.62)
 shape([[x+h*.02,b+h*.12],[a,b]],color,h*.02)
 for(let j=0;j<16;j++)dot(a+h*(r()-.5)*.24,b+h*(r()-.5)*.09,h*(.025+r()*.07),r()*h*.055,color)
 }
}
const dark='#11534e'
function tower(x,y){
 c.save();c.translate(x,y)
 shape([[0,-146],[2,-114],[-2,-114]],dark)
 for(let i=0;i<5;i++){
 let b=-110+i*22,w=29+i*4
 c.fillStyle=dark;c.fillRect(-w*.53,b+8,w*1.06,23)
 for(let j=-2;j<=2;j++)c.fillStyle='#ffc378',c.fillRect(j*w*.19-1.6,b+15,3.2,6)
 shape([[-w,b+8],[-w*.76,b+10],[-w*.42,b+6],[0,b-(i?3:11)],[w*.42,b+6],[w*.76,b+10],[w,b+8],[w*.8,b+14],[-w*.8,b+14]],dark)
 c.fillStyle=dark;c.fillRect(-w*.7,b+21,1.4*w,2)
 }
 c.restore()
}
tower(1023,188)
ridge([[0,335],[670,332],[806,288],[909,242],[959,190],[1029,180],[1100,209],[1200,134]],grad(175,305,'#165b51','#388776'),.8,9)
for(let i=0;i<40;i++){
 let x=899+r()*310
 pine(x,185+Math.abs(1023-x)*.49,14+r()*39,dark)
}
ridge([[0,325],[335,285],[430,245],[564,285],[710,326],[850,311],[956,278],[1122,240],[1200,190]],'#094b46',.8,12)
for(let i=0;i<22;i++)pine(1060+r()*160,260,36+r()*98,'#094b46')
pine(1195,199,208,'#094b46')
for(let i=0;i<9;i++){
 let x=636+r()*138,y=42+r()*57,w=4+r()*7
 shape([[x-w,y-w*.38],[x-w*.4,y-w*.3],[x,y],[x+w*.37,y-w*.45],[x+w,y-w*.7]],'#245952',1.6)
}
c.fillStyle=c.createLinearGradient(0,0,700,0)
;['#e3f3df','#e3f3dffa','#e3f3dfe9','#e3f3df79','#e3f3df00'].forEach((s,i)=>c.fillStyle.addColorStop(i/4,s))
c.fillRect(0,0,700,320)
let pixels=c.getImageData(0,0,2400,640)
for(let i=0;i<pixels.data.length;i+=4){
 const noise=(r()-.5)*14
 for(let k=0;k<3;k++)pixels.data[i+k]+=noise
}
c.putImageData(pixels,0,0)
return canvas.toDataURL()
}
