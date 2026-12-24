const FPS=12013/500,key='invitationStudio.Golden.1'
const sceneNames=['Cover','Invite','Name 1','Name 2','Date','Photo','Time','Venue']
const targets=[64,190,325,445,550,684,814,903]
const changes=[121,241,358,482,602,722,842]
const template={
 first:'Srilekhaa',second:'Velarasan',detail:'M.B.B.S.,',detail2:'M.B.B.S., M.S.(Ortho)., DNB',initials:'',showMark:false,lettering:'Flourish',
 intro:'SAVE',middle:'THE',last:'DATE',lead:'For the',title:'Wedding',sub:'Ceremony',end:'OF',
 date:'2025-02-10',prefix:'On',month:'Short month',when:'Muhurtham',before:'Between',time:'6.00 a.m to 7.29 a.m',at:'At',venue:'IFA Lucky Palace',area:'Uthangudi,',city:'Madurai',
 animation:'Original video',photo:'',clearPhoto:false,emptyPalace:false,mode:'Cutout',x:0,y:0,zoom:100,accent:'#ffea39',ink:'#ffeb58',size:100,body:100,music:true,face:'Original',speed:100,offset:0
}
const choices={animation:['Original video','Sharp palace'],mode:['Cutout','Gold border','Gold arch','Oval','Full screen'],face:['Original','Brush','Calligraphy','Classic'],month:['Full month','Short month'],lettering:['Flourish','Romantic','Parisian']}
const ranges={x:[-600,600,1],y:[-850,850,1],zoom:[35,320,1],size:[70,116,1],body:[70,118,1],speed:[55,175,5],offset:[0,1.2,.1]}
const isoValid=v=>/^\d{4}-\d\d-\d\d$/.test(v)&&!!eventDate(v)
const cap=x=>Math.min(1,Math.max(0,x)),smooth=x=>cap(x)**2*(3-2*cap(x)),mix=(a,b,v)=>a+(b-a)*cap(v)
function validated(data){
 const o={...template}
 for(let k in o){
  const x=data?.[k];if(typeof x!==typeof o[k])continue
  if((k==='accent'||k==='ink')&&!/^#[0-9a-f]{6}$/i.test(x))continue
  if(k==='date'&&!isoValid(x)||choices[k]&&!choices[k].includes(x))continue
  if(k==='photo'){
   if(x.length<3500000&&/^data:image\/(webp|jpeg|png);base64,/.test(x))o[k]=x
  }else if(k==='initials')o[k]=keepLetters(x)
  else if(typeof x==='string')o[k]=x.slice(0,100)
  else if(typeof x==='boolean')o[k]=x
  else if(Number.isFinite(x)&&ranges[k])o[k]=Math.min(ranges[k][1],Math.max(ranges[k][0],x))
 }
 return o
}
let project={...template},tab=0,ready=false,recording=false,notif,frame=64,loadedUrl,current=0,pic=null,loadingPic=false
try{project=validated(JSON.parse(localStorage.getItem(key))||{})}catch{}
// A reference link opens a fresh view without deleting saved edits.
const viewMode=new URLSearchParams(location.search)
if(viewMode.has('original')){project={...template};frame=64;history.replaceState(null,'',location.pathname)}
if(viewMode.has('motion'))project.animation='Original video'
const autoMark=()=>keepLetters([project.first,project.second].map(s=>Array.from(s.trim())[0]||'').join(''))
const weekday=()=>new Date(project.date+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'})
function writtenDate(){
 const d=eventDate(project.date)
 return d.day+d.suffix.toLowerCase()+' '+d.month[0]+d.month.slice(1,project.month==='Short month'?3:undefined).toLowerCase()+' '+d.year
}
function tint(hex,light){
 const s=parseInt(hex.slice(1),16)
 return 'rgb('+[16,8,0].map(i=>Math.round(mix((s>>i)&255,light>0?255:0,Math.abs(light)))).join(',')+')'
}
// Match the rear windows and the foreground column independently. Keep the
// original canopy, petals, and column from each frame of the video.
const palace=new Image()
palace.src='golden-empty.png'
let fillPlate,photoSurface,edgeSurface
function photoContext(w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h
 return el.getContext('2d')
}
function windowPlate(g,t){
 if(!fillPlate){
  const c=photoContext(1080,1920)
  c.drawImage(palace,0,0,1080,1920)
  const fade=c.createLinearGradient(0,680,0,855)
  fade.addColorStop(0,'transparent');fade.addColorStop(1,'black')
  c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,1080,1920)
  fillPlate=c.canvas
 }
 const right=Math.round(615-40*t),base=Math.round(1080-36*t)
 const X=[0,Math.round(160+42*t),right,720],Y=[0,Math.round(445+10*t),base,1280]
 const sx=[0,240,923,1080],sy=[0,668,1620,1920]
 for(let r=1;r<3;r++)for(let j=0;j<3;j++){
  const x=X[j],y=Y[r],dx=j?1:0,dy=r===2?1:0
  g.drawImage(fillPlate,sx[j]-dx*1.5,sy[r]-dy*1.5,sx[j+1]-sx[j]+dx*1.5,sy[r+1]-sy[r]+dy*1.5,x-dx,y-dy,X[j+1]-x+dx,Y[r+1]-y+dy)
 }
}
function pillarMask(g,n){
 // The front pillar wipes from right to left during the camera move.
 const d=(707-n)*.47
 g.save();g.globalCompositeOperation='destination-out'
 g.beginPath();g.moveTo(-10,-10)
 for(const [x,y] of [[165,-10],[137,412],[147,575],[149,650],[167,724],[178,745],[174,809],[153,841],[154,874],[127,924],[140,942],[128,947],[128,1216],[144,1252],[140,1290]])g.lineTo(x+d,y)
 g.lineTo(-10,1290);g.closePath();g.filter=n<636?'blur(9px)':'blur(1.2px)';g.fill();g.filter='none'
 if(n<645){
  // A small feathered mask preserves the actual defocused foreground.
  const keys=[[613,402,482,595,761,822],[614,371,427,528,630,748],[615,303,365,449,546,620],[620,119,198,297,392,428],[625,29,85,187,284,335],[630,-39,21,111,179,226],[636,-147,-95,15,70,132],[645,-320,-258,-159,-105,-26]]
  let k=1;while(keys[k][0]<n)k++
  const a=keys[k-1],b=keys[k],u=(n-a[0])/(b[0]-a[0])
  const edge=j=>mix(a[j],b[j],u)-46
  const c=edgeSurface||(edgeSurface=photoContext(360,640))
  c.clearRect(0,0,360,640);c.save();c.scale(.5,.5)
  c.beginPath();c.moveTo(-100,-100);c.lineTo(edge(1),-100)
  c.lineTo(edge(2),450);c.lineTo(edge(3),665);c.lineTo(edge(4),905);c.lineTo(edge(5),1170)
  c.lineTo(edge(5)+7,1400);c.lineTo(-100,1400);c.closePath()
  c.filter='blur(11px)';c.fill();c.restore()
  g.drawImage(c.canvas,0,0,720,1280)
 }
 g.restore()
}
function framePhoto(g,n){
 const p=project,w=pic.width,h=pic.height,progress=cap((n-614)/103)
 const z=.983+.019*progress
 g.save()
 if(p.mode==='Cutout'){
  const s=Math.min(561/w,760/h)*p.zoom/100*z
  g.drawImage(pic,403-6*progress+p.x-w*s/2,1283+p.y-h*s,w*s,h*s)
 }else{
  const full=p.mode==='Full screen',oval=p.mode==='Oval',rect=p.mode==='Gold border'
  const W=full?720:488,H=full?1280:oval?690:700
  g.translate(full?360:424-6*progress,full?640:806)
  if(!full)g.scale(z,z)
  function path(d){
   const a=W/2+d,b=H/2+d
   g.beginPath()
   if(full)g.rect(-a,-b,W,H)
   else if(rect)g.roundRect(-a,-b,2*a,2*b,10+d)
   else if(oval)g.ellipse(0,0,a,b,0,0,Math.PI*2)
   else{g.arc(0,a-b,a,Math.PI,Math.PI*2);g.lineTo(a,b);g.lineTo(-a,b);g.closePath()}
  }
  g.save();path(0);g.clip()
  const transparent=p.clearPhoto&&!full
  const s=(transparent?Math.min(W/w,(H-28)/h):Math.max(W/w,H/h))*p.zoom/100
  const clamp=(v,lim)=>transparent?v:Math.sign(v)*Math.min(Math.abs(v),Math.max(0,lim))
  g.drawImage(pic,clamp(p.x,(w*s-W)/2)-w*s/2,transparent?H/2-h*s+p.y:clamp(p.y,(h*s-H)/2)-h*s/2,w*s,h*s)
  g.restore()
  if(!full){
   const gold=g.createLinearGradient(-245,-335,240,351)
   ;['#8b4811','#fff4bc','#df9842','#fff7bd','#b96d1a','#fff1a3','#995111'].forEach((col,i)=>gold.addColorStop(i/6,col))
   g.shadowColor='#4d200db5';g.shadowBlur=12;g.shadowOffsetY=4
   for(const [d,l,color] of [[5,13,'#774210'],[5,11,gold],[5,4,'#9f601c'],[5,2,'#fff1b5'],[15,2,gold]]){
    path(d);g.strokeStyle=color;g.lineWidth=l;g.stroke();g.shadowBlur=0;g.shadowOffsetY=0
   }
   for(const side of [-1,1]){
    g.save();g.translate(0,side*(H/2+7));g.scale(1,side)
    for(const x of [-28,0,28]){
     g.save();g.translate(x,0);g.scale(x ? .52 : 1,x ? .52 : 1)
     g.beginPath();g.moveTo(-18,0);g.lineTo(0,-11);g.lineTo(18,0);g.lineTo(0,14);g.closePath()
     g.fillStyle='#d59027';g.fill();g.strokeStyle='#fff0b0';g.lineWidth=2;g.stroke()
     g.beginPath();g.arc(0,0,4.2,0,2*Math.PI);g.fillStyle='#78330e';g.fill();g.restore()
    }
    g.restore()
   }
  }
 }
 g.restore()
}
function portrait(g,source,n){
 const p=project
 const c=photoSurface||(photoSurface=photoContext(1080,1920))
 c.clearRect(0,0,1080,1920);c.save();c.scale(1.5,1.5)
 const spin=Math.max(0,n-717)
 if(spin)c.drawImage(palace,0,0,720,1280)
 else windowPlate(c,(707-n)/92)
 if(pic&&p.photo&&!p.emptyPalace)framePhoto(c,n)
 if(!spin&&(p.mode!=='Full screen'||p.emptyPalace))pillarMask(c,n)
 c.restore()
 g.save()
 if(spin){
  g.translate(360,640);g.rotate([0,.022,-.065,.057,.14][spin])
  const z=1+spin*.095;g.scale(z,z);g.translate(-360,-640)
  g.filter='blur('+[0,3,14,19,25][spin]+'px)'
 }else if(p.mode==='Full screen'&&!p.emptyPalace)g.globalAlpha=smooth((n-614)/10)
 g.drawImage(c.canvas,0,0,720,1280);g.restore()
}
// Full-resolution, text-free artwork. Nothing in this layer depends on
// glyphs or the length of the customer's names, date, time or venue.
const artwork={}
for(const id of [78,199,325,555,814,903]){
 const im=new Image();im.src='gv-'+id+'.webp';artwork[id]=im
}
const shots=[78,199,325,325,555,0,814,903]
function pool(g,x,y,r,c){
 const a=g.createRadialGradient(x,y,0,x,y,r)
 a.addColorStop(0,c);a.addColorStop(1,'rgba(255,188,73,0)')
 g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
}
// Small jasmine blossoms and leaves tumble at different depths. The same
// frame number must always yield the same projection, including after a seek.
function garlandAir(g,n,scene,pan){
 const sec=n/24,tau=Math.PI*2
 g.save()
 for(let j=0;j<56;j++){
  const seed=j*13.213+scene*1.67
  const depth=1.25+.57*Math.sin(seed*4.21+sec*.29)
  const x=(j*137.34+scene*241+sec*13)%822-51+(pan+24*Math.cos(seed+sec*.85))/depth
  const y=1370-((j*372.01+sec*(24+13*Math.cos(seed)))%1450)
  const light=.5+.5*Math.sin(sec*2.7+seed*11)
  g.globalAlpha=(.14+.72*light)*Math.min(1,depth)
  g.fillStyle='#fff2a9';g.beginPath();g.arc(x,y,(1+1.35*light)/depth,0,tau);g.fill()
  if(light>.83)pool(g,x,y,11/depth,'#ffd2509c')
 }
 for(let j=0;j<15;j++){
  const phase=j*2.718+scene*4.8
  const t=sec+.8*scene,z=1.28+.47*Math.cos(phase+t*.56)
  const side=j%2?-1:1,leaf=j%3===0
  const x=360+side*(259+68*Math.sin(phase+.74*t)+47*(z-1))+pan/z
  const y=((j*503.7+172*scene+t*(55+24*Math.sin(3.1*phase))+25*Math.sin(t+phase))%1530)-120
  const radius=(leaf?36:14)/z
  g.save();g.translate(x,y);g.rotate(phase+.76*t+.5*Math.sin(phase+t*.7))
  g.scale(radius,radius*(.20+.80*Math.abs(Math.sin(phase*4+1.33*t))))
  g.globalAlpha=(leaf?.92:.88)*(.52+.48*cap((Math.abs(x-360)-170)/80))
  if(leaf){
   const a=g.createLinearGradient(-1,-.15,1,.25)
   a.addColorStop(0,'#647611');a.addColorStop(.57,'#c4cb35');a.addColorStop(1,'#fff691')
   g.fillStyle=a;g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.36,-.54,.13,-.3,1,.07)
   g.bezierCurveTo(.26,.44,-.47,.37,-1,0);g.fill()
   g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(0,-.06,1,.07);g.lineWidth=.028;g.strokeStyle='#fffba77a';g.stroke()
  }else{
   const petals=g.createRadialGradient(0,0,.07,0,0,1)
   petals.addColorStop(0,'#ffcd56');petals.addColorStop(.44,'#fff4dc');petals.addColorStop(1,'#fffefa')
   g.fillStyle=petals
   for(let k=0;k<5;k++){
    g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-.83,-1.12,.83,-1.33,0,0);g.fill()
    g.rotate(tau/5)
   }
   g.beginPath();g.arc(0,0,.13,0,tau);g.fillStyle='#ffbd33';g.fill()
  }
  g.restore()
 }
 g.restore()
}
function backdrop(g,n,i,filmVenue=false){
 const start=[0,...changes][i],end=changes[i]||935
 const t=(n-start)/(end-start),u=t-.5
 const travel=.62*t+.38*t**3
 const pan=filmVenue?5-75*travel:[13,-22,-43,44,58,0,-48,19][i]*u
 const zoom=filmVenue?1.025+.34*travel:[1.061+.09*t,1.145-.10*t,1.091+.055*t,1.146-.055*t,1.13-.036*t,1,1.105+.064*t,1.03+.11*t][i]
 const im=artwork[shots[i]],w=720*zoom,h=1280*zoom
 const left=360-w/2+pan,top=640-h/2+(filmVenue?14+28*travel:u*30)
 g.save()
 g.imageSmoothingQuality='high'
 g.drawImage(im,left,top,w,h)
 // Light from the hanging brass diyas fluctuates independently.
 if(i===7){
  g.save();g.translate(left,top);g.scale(zoom,zoom)
  for(const [x,y] of [[123,583],[160,639],[233,659],[284,695],[342,719],[621,561]]){
   const beat=Math.sin(x+n*.75)+.6*Math.sin(n*1.17+y)
   pool(g,x,y,48+beat*7,'#ffac32a1');pool(g,x,y-3*beat,16,'#fff7b4e0')
  }
  g.restore()
 }
 // A continuous lighting gradient keeps all the inlaid details visible.
 const shade=g.createLinearGradient(0,0,0,1280)
 const [mid,amount]=[[.71,.52],[.74,.54],[.57,.47],[.57,.47],[.24,.59],[],[.39,.59],[.31,.34]][i]
 shade.addColorStop(0,'rgba(27,6,3,'+(i===4?.29:.10)+')')
 shade.addColorStop(Math.max(.01,mid-.19),'rgba(27,6,3,'+amount*.85+')')
 shade.addColorStop(mid,'rgba(26,5,2,'+amount+')')
 shade.addColorStop(Math.min(.99,mid+.17),'rgba(24,5,2,'+amount*.8+')')
 shade.addColorStop(1,'rgba(24,5,2,'+(i<2?.34:.09)+')')
 g.fillStyle=shade;g.fillRect(0,0,720,1280)
 garlandAir(g,n,i,pan*1.5)
 g.restore()
}
function scenery(g,n,i){
 backdrop(g,n,i)
 const start=[0,...changes][i],end=changes[i]||935
 const entering=1-smooth((n-start)/(i===0?11:7))
 const leaving=i===7?0:smooth((n-end+8)/8)
 const f=entering+leaving
 if(f>0){
  g.save()
  const a=g.createLinearGradient(0,0,720,0)
  a.addColorStop(0,'#160603');a.addColorStop(.4,'#41200f');a.addColorStop(.64,'#2c1308');a.addColorStop(1,'#160603')
  g.globalAlpha=f;g.fillStyle=a;g.fillRect(0,0,720,1280)
  if(i!==0){
   const x=(entering?entering:2-leaving)*365
   g.globalAlpha=.65*f;pool(g,x,510,362,'#ee9f3f88')
  }
  g.restore()
 }
}
const inkCache=new Map()
function printLine(g,i,text,yy,height,width,body=false,dx=0,extrude=0,stretch=1){
 if(!text.trim())return
 const p=project
 const key=JSON.stringify([project.animation,i,text,height,width,body,extrude,stretch,p.accent,p.ink,p.face,p.size,p.body])
 let sheet=inkCache.get(key)
 if(!sheet){
  const w=width+120,h=height*2.9+48
  sheet=document.createElement('canvas');sheet.width=Math.ceil(w*2.5);sheet.height=Math.ceil(h*2.5)
  const brush=sheet.getContext('2d')
  brush.translate(sheet.width/2,sheet.height/2);brush.scale(2.5,2.5)
  lettering(brush,i,text,0,height,width,body,0,extrude,stretch)
  if(inkCache.size>=20)inkCache.delete(inkCache.keys().next().value)
  inkCache.set(key,sheet)
 }
 g.save();if(i!==7){g.shadowColor='rgba(32,7,0,.84)';g.shadowBlur=7;g.shadowOffsetY=4}g.drawImage(sheet,dx-sheet.width/5,yy-sheet.height/5,sheet.width/2.5,sheet.height/2.5);g.restore()
}
function lettering(g,chapterForText,text,yy,height,width,body=false,dx=0,extrude=0,stretch=1){
 text=text.trim();if(!text)return
 const c=body?project.ink:project.accent
 const chars=Array.from(text)
 g.save()
 const isDetail=body&&(project.animation!=='Original video'||[1,2,3].includes(chapterForText))
 const native=!isDetail&&project.face==='Original'
 const font=(native||isDetail)?'bold 130px Figures, Card, serif':project.face==='Brush'?'110px Kaushan':project.face==='Classic'?'124px Viaoda':'130px Vibes'
 g.font=font;g.textAlign='left';g.textBaseline='alphabetic'
 let length=0
 const letters=chars.map(ch=>{
  let obj={ch,x:length,path:native?outlines[ch]:null}
  length+=ch===' '?body?30:34:obj.path?reed[ch][0]:g.measureText(ch).width+1.8
  return obj
 })
 let scale=height/100*(body?project.body:project.size)/100
 let sx=Math.min(stretch*scale,width/length)
 scale=Math.min(scale,sx*1.42)
 g.translate(dx-sx*length/2,yy+scale*49)
 g.scale(sx,scale)
 g.lineJoin='round'
 function stamp(style,stroke=0){
  g.fillStyle=g.strokeStyle=style;g.lineWidth=stroke||1
  for(const l of letters){
   if(l.path){
    g.save();g.translate(l.x,0)
    if(stroke)g.stroke(l.path)
    else g.fill(l.path,'evenodd')
    g.restore()
   }else if(stroke)g.strokeText(l.ch,l.x,0)
   else g.fillText(l.ch,l.x,0)
  }
 }
 g.save();g.translate(extrude,5);stamp('#341406f2',body?3.5:3);stamp('#542003');g.restore()
 const depth=g.createLinearGradient(0,-100,0,5)
 ;[[0,-.22],[.4,-.62],[.7,-.43],[1,-.28]].forEach(([i,t])=>depth.addColorStop(i,tint(c,t)))
 for(let j=5;j>=1;j--){
  g.save();g.translate(extrude*j/5,j*.88);stamp(depth,1.3);stamp(depth);g.restore()
 }
 const gradient=g.createLinearGradient(0,-105,0,0)
 ;[[0,.49],[.21,.1],[.45,.26],[.82,-.045],[1,.14]].forEach(([i,t])=>gradient.addColorStop(i,tint(c,t)))
 stamp(tint(c,.43),.75);stamp(gradient)
 if(native&&height>=70){
  g.save();g.translate(.7,0);stamp('rgba(124,59,0,.56)',1.18);g.restore()
  stamp('rgba(255,255,175,.65)',.65)
 }
 g.restore()
}
// Use the reference pixels wherever a scene hasn't been changed. The other
// pieces of the same decoded frame form its synchronized clean plate.
const partsByScene=[['intro','middle','last'],['lead','title','sub','end'],['first','detail'],['second','detail2'],['date','prefix','month'],['photo'],['when','before','time'],['at','venue','area','city']]
function edited(fields){return fields.some(k=>project[k]!==template[k])}
let reelSurface
function reelPlate(g,source){
 if(!reelSurface){
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280
  reelSurface=canvas.getContext('2d',{alpha:false})
 }
 const o=reelSurface
 o.drawImage(source,720,0,360,1280,0,0,360,1280)
 o.drawImage(source,0,1280,360,640,360,0,360,640)
 o.drawImage(source,360,1280,360,640,360,640,360,640)
 g.drawImage(o.canvas,0,0)
}

function interpolate(keys,t){
 if(t<=keys[0])return keys[1]
 for(let j=2;j<keys.length;j+=2){
  if(t<=keys[j])return mix(keys[j-1],keys[j+1],(t-keys[j-2])/(keys[j]-keys[j-2]))
 }
 return keys[keys.length-1]
}
function originalMotion(g,source,n,i,original){
 const p=project,styled=edited(['accent','ink','size','face','body','speed','offset'])
 if(!styled&&!edited(partsByScene[i])){original();g.restore();return}
 // The packed venue plate contains a defocused text patch. Dissolve the
 // incoming camera sweep into the complete, unlettered palace before the title.
 if(i===7){
  backdrop(g,n,i,true)
  if(n<845){
   g.save();g.globalAlpha=1-smooth((n-841)/4);reelPlate(g,source);g.restore()
  }
 }else reelPlate(g,source)
 const start=[1,121,257,377,482,602,739,842][i],stop=[121,241,357,478,602,722,842,938][i]
 const delay=p.offset*FPS
 if(n<start+delay||n>=stop){g.restore();return}
 const j=n-start-delay,progress=cap(j/(stop-start)),t=n-delay
 const reveal=[0,10,0,0,0,0,1,10][i]
 g.globalAlpha=(reveal?smooth(j/reveal):1)*smooth((stop-n)/([3,3,1,1,3,1,4,1][i]))
 if(i===7)g.globalAlpha*=smooth((n-844)/3)
 if(p.speed!==100)g.globalAlpha*=smooth(j*p.speed/1200)
 const draw=(...args)=>printLine(g,i,...args)
 if(i===0){
  let y=959-112*progress+202*Math.exp(-j/5)
  g.translate(300-12*progress,y);g.rotate(-.045);g.transform(1,0,-.15,1,0,0)
  draw(p.intro,-197,99,430,false,3,-6,1.04)
  draw(p.middle,-47,132,366,false,-48,-6,.91)
  draw(p.last,163,169,538,false,16,-6,.85)
 }else if(i===1){
  let z=.86+.22*progress
  g.translate(366-7*progress,867+103*progress-106*Math.exp(-j/10));g.rotate(.11);g.scale(z,z*.85)
  draw(p.lead,-192,32,394,true,10,5)
  draw(p.title,-92,96,554,false,0,6,1.12)
  draw(p.sub,76,132,607,false,0,6,1.08)
  draw(p.end,215,50,379,true,0,4)
 }else if(i===2||i===3){
  const r=t-(i===3?120:0)
  // Match the original fast reveal, the linear drift and the outgoing whip.
  const x=580+(264-r)*(r<264?49:3.1)-interpolate([(i===3?350:349),0,351,60,352,119,353,221,354,348,356,646],r)
  const detail=i===2?p.detail:p.detail2
  const name=i===2?p.first:p.second
  const keepName=!styled&&name===template[i===2?'first':'second']
  const keepDetails=!styled&&detail===template[i===2?'detail':'detail2']
  if(keepName&&n>=257&&n<477){g.save();g.beginPath();g.rect(0,0,720,736);g.clip();original();g.restore()}
  if(keepDetails){g.save();g.beginPath();g.rect(0,736,720,544);g.clip();original();g.restore()}
  g.translate(x,667+3*progress)
  if(!keepName)draw(name,/[gjpqy]/.test(name)?-17:-4,101,560,false,0,2,.96)
  if(!keepDetails)draw(detail,i===2?105:95,i===2?40:32,548,true,0,1)
 }else if(i===4){
  const z=.93+.14*progress
  g.translate(285+80*progress,498-19*progress);g.transform(z,-.132*z,0,z,0,0)
  draw([p.prefix,weekday()].filter(Boolean).join(' '),-68,100,552,false,-18,8,.93)
  draw(writtenDate(),69,86,566,true,0,-6,1.02)
  if(j<23){
   g.save();g.setTransform(1.5,0,0,1.5,0,0)
   const edge=interpolate([0,153,4,263,8,388,12,534,15,607,21,720],n-482)
   g.beginPath();g.rect(edge,0,720,1280);g.clip();reelPlate(g,source);g.restore()
  }
 }else if(i===6){
  const x=514-2.02*(t-750)+64*Math.max(0,746-t)
  g.translate(x,515-.38*(t-750));g.rotate(-.018+.084*progress)
  draw(p.when,-103,72,476,false,0,7,1.08)
  draw(p.before,-11,80,432,false,0,6,1.04)
  draw(p.time,96,47,554,true,0,10,1.06)
 }else{
  let z=.81+.29*progress+.15*progress**3
  g.translate(420-60*progress,450-83*progress+48*Math.exp(-j/7))
  g.transform(z,-.178*z,0,.94*z,0,0)
  draw(p.at,-157,65,314,false,2,-6)
  draw(p.venue,-68,73,453,false,0,-8,1.08)
  draw(p.area,22,65,410,false,0,-7)
  draw(p.city,120,72,410,false,0,-7)
 }
 g.restore()
}
function render(g,source,n){
 if(!source)return
 const p=project,i=chapter(n)
 g.save();g.scale(1.5,1.5)
 const original=()=>g.drawImage(source,0,0,720,1280,0,0,720,1280)
 if(i===5){
  original()
  if((p.photo||p.emptyPalace)&&n>=614)portrait(g,source,n)
  {
   if(p.showMark&&n>=614){
    g.save();g.globalAlpha=smooth((n-614)/12)*smooth((722-n)/5)
    g.translate(360,192);g.scale(.6,.6);g.translate(-360,-605)
    pair(g,p.initials||autoMark(),choices.lettering.indexOf(p.lettering),p.accent,53+(n-617)*2.6*p.speed/100);g.restore()
   }
  }
  g.restore();return
 }
 if(p.animation==='Original video'){originalMotion(g,source,n,i,original);return}
 scenery(g,n,i)
 const start=[1,121,241,358,482,602,722,842][i],stop=changes[i]||935
 const delay=p.offset*FPS,j=n-start-delay
 if(j<0){g.restore();return}
 const progress=cap(j/(stop-start-delay)),u=progress-.5
 const enter=smooth(j*p.speed/1600),exit=i===7?0:smooth((n-stop+11)/11)
 g.globalAlpha=enter*(1-exit)
 const draw=(...args)=>printLine(g,i,...args)
 const rise=33*(1-enter)-22*exit
 if(i===0){
  g.translate(343-9*u,905-45*u+rise);g.rotate(-.045);g.transform(1,0,-.105,1,0,0)
  draw(p.intro,-180,105,462,false,1,-4,1.04)
  draw(p.middle,-36,116,359,false,-24,-4,.96)
  draw(p.last,146,151,536,false,0,-4,.94)
 }else if(i===1){
  const z=.94+.065*progress
  g.translate(360,925+20*u+rise);g.rotate(.045);g.scale(z,z)
  draw(p.lead,-202,37,394,true,4,1)
  draw(p.title,-106,100,536,false,0,4,1.1)
  draw(p.sub,54,124,595,false,0,5,1.07)
  draw(p.end,202,41,379,true,0,1)
 }else if(i===2||i===3){
  const detail=i===2?p.detail:p.detail2
  const name=i===2?p.first:p.second
  g.translate(362-36*u+189*(1-enter)-139*exit,682-7*u)
  draw(name,detail?(/[gjpqy]/.test(name)?-12:-2):42,108,558,false,0,3,.98)
  draw(detail,112,i===2?40:33,561,true,0,1)
 }else if(i===4){
  const z=.96+.065*progress
  g.translate(360+24*u,332-14*u+rise);g.transform(z,-.095*z,0,z,0,0)
  draw([p.prefix,weekday()].filter(Boolean).join(' '),-72,93,539,false,-8,4,.98)
  draw(writtenDate(),66,78,558,true,0,-4,1)
 }else if(i===6){
  g.translate(376-40*u+74*(1-enter),493-20*u+rise);g.rotate(.025+.035*u)
  draw(p.when,-116,82,503,false,0,4,1.08)
  draw(p.before,-8,70,436,false,0,4,1.04)
  draw(p.time,111,50,552,true,0,2,1.06)
 }else{
  const z=.95+.1*progress
  g.translate(388-15*u,375-20*u+rise)
  g.transform(z,-.105*z,0,z,0,0)
  draw(p.at,-154,56,302,false,0,-3)
  draw(p.venue,-63,78,541,false,0,-4,1.08)
  draw(p.area,33,61,441,false,0,-3)
  draw(p.city,133,71,430,false,0,-4)
 }
 g.restore()
}
function chapter(n){
 const i=changes.findIndex(t=>n<t)
 return i<0?7:i
}
const chapters=$('chapters')
function update(n){
 frame=Math.max(0,Math.min(framesIndex.length-1,n))
 if(!ready||v.seeking)return
 render(ctx,v,frame);$('scrub').value=frame
 const sec=Math.floor(frame/FPS)
 $('stamp').textContent=[Math.floor(sec/60),sec%60].map(x=>String(x).padStart(2,'0')).join(':')
 const i=chapter(frame)
 if(current!==i||!chapters.querySelector('.on')){
  current=i
  Array.from(chapters.children).forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-current',String(j===i))})
  let b=chapters.children[i]
  chapters.scrollLeft=b.offsetLeft-(chapters.clientWidth-b.clientWidth)/2
 }
}
function seek(n){
 frame=n
 if(!ready||recording)return
 v.pause();v.currentTime=n/FPS+.001;update(n)
}
function selectScene(i){
 form([0,0,1,1,3,2,3,3][i],false);seek(targets[i])
}
sceneNames.forEach((label,i)=>{
 const b=document.createElement('button'),thumb=document.createElement('i')
 thumb.style.backgroundPosition=i*100/7+'% center'
 b.append(thumb,label);b.onclick=()=>selectScene(i);b.setAttribute('aria-label','Preview '+label)
 chapters.append(b)
})
function element(tag,parent,txt='',cls=''){
 const node=document.createElement(tag);node.className=cls;node.textContent=txt;parent.append(node);return node
}
let imageKey=null,imageTask
function syncPhoto(){
 if(imageKey===project.photo)return imageTask
 const token=imageKey=project.photo,im=new Image()
 loadingPic=true;pic=null;$('export').disabled=true
 im.src=token||'golden-still.jpg'
 imageTask=im.decode().then(()=>{
  if(token!==project.photo)return
  pic=im;loadingPic=false;$('export').disabled=!ready;update(frame)
 }).catch(()=>{
  if(token&&project.photo===token){
   note('The saved photo could not be read. Please choose another one.')
   Object.assign(project,{photo:'',clearPhoto:false,emptyPalace:false,mode:'Cutout',x:0,y:0,zoom:100})
   form(tab,false);return imageTask
  }
  throw Error('Portrait unavailable')
 })
 return imageTask
}
async function addPhoto(file){
 if(!file)return
 $('export').disabled=true
 try{
  const bitmap=await createImageBitmap(file)
  const scale=Math.min(1,2160/Math.max(bitmap.width,bitmap.height))
  const can=document.createElement('canvas')
  can.width=Math.max(1,Math.round(bitmap.width*scale));can.height=Math.max(1,Math.round(bitmap.height*scale))
  const g=can.getContext('2d',{willReadFrequently:true})
  g.drawImage(bitmap,0,0,can.width,can.height);bitmap.close()
  const pixels=g.getImageData(0,0,can.width,can.height).data
  let count=0,L=can.width,R=-1,T=can.height,B=-1
  for(let y=0,i=3;y<can.height;y++)for(let x=0;x<can.width;x++,i+=4){
   if(pixels[i]<45)count++
   if(pixels[i]>16){L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,y);B=Math.max(B,y)}
  }
  if(R<L||B<T){note('This image is fully transparent. Choose a visible portrait.');return}
  const clearPhoto=count>can.width*can.height*.005
  let photo=can
  if(clearPhoto&&(L||T||R<can.width-1||B<can.height-1)){
   const trimmed=photoContext(R-L+1,B-T+1)
   trimmed.drawImage(can,-L,-T);photo=trimmed.canvas
  }
  let url
  for(let q of [.96,.92,.86,.76,.65]){
   url=photo.toDataURL('image/webp',q)
   if(url.length<3100000)break
  }
  if(url.length>=3400000)throw Error()
  Object.assign(project,{photo:url,emptyPalace:false,clearPhoto,mode:clearPhoto?'Cutout':'Gold arch',x:0,y:0,zoom:100})
  persist();form(2);await imageTask
  note('Photo added. Drag it in the preview to reposition it.')
 }catch{note('Choose a smaller JPG, PNG or WebP photo.')}
 finally{$('export').disabled=!ready||loadingPic}
}
function form(which,jump=true){
 tab=which
 const page=[0,2,5,4,current][tab]
 if(jump&&tab!==4)seek(targets[page])
 if(tab===4&&current===5)seek(targets[2])
 panel.replaceChildren();panel.scrollTop=0
 tabs.forEach((b,i)=>{b.classList.toggle('on',i===tab);b.setAttribute('aria-pressed',String(i===tab))})
 canvas.classList.toggle('editPhoto',tab===2&&!!project.photo&&!project.emptyPalace)
 element('h2',panel,['Opening words','The couple','Couple photo','Wedding details','Style & music'][tab])
 element('p',panel,['Edit the two opening scenes. Choose Photo to add your own couple image.','Select a name to see its scene. Both names also set the initials above your photo.','Upload a transparent PNG to place the couple in the moving palace. Drag to reposition. Your photo stays on this device.','The weekday updates automatically when you change the date.','Choose the lettering and colours for the entire invitation.'][tab])
 function row(parent=panel){return element('div',parent,'','row')}
 function group(s){let d=element('details',panel);element('summary',d,s);return d}
 function refresh(){
  if($('field-initials'))$('field-initials').placeholder=autoMark()
  if($('dateHint'))$('dateHint').textContent=weekday()+', '+writtenDate()
 }
 function field(k,title,target=page,parent=panel,type='text',unit='%'){
  let label=element('label',parent),name=element('span',label,title),input=element(choices[k]?'select':'input',label)
  if(choices[k]){for(let f of choices[k])element('option',input,f).value=f}
  else input.type=type
  input.id='field-'+k
  if(type==='range'){
   const [min,max,step]=ranges[k]
   Object.assign(input,{min:k==='zoom'&&project.mode!=='Cutout'&&(!project.clearPhoto||project.mode==='Full screen')?100:min,max,step,className:'slider'})
   name.textContent=title+' · '+project[k]+unit
  }
  if(type==='date'){input.min='1000-01-01';input.max='9999-12-31';input.onblur=()=>input.value=project[k]}
  if(type==='checkbox'){input.checked=project[k];label.prepend(input)}
  else input.value=project[k]
  if(input.type==='text'){input.maxLength=k==='initials'?4:100;input.autocomplete='off'}
  function focus(){
   if(target>=0&&(chapter(frame)!==target||!v.paused||Math.abs(frame-targets[target])>36))seek(targets[target])
  }
  input.onfocus=focus
  input.oninput=e=>{
   if(e.isComposing||type==='date'&&!isoValid(input.value))return
   if(k==='initials')input.value=keepLetters(input.value)
   project[k]=type==='checkbox'?input.checked:type==='range'?+input.value:input.value
   if(k==='initials'&&project.initials){project.showMark=true;$('field-showMark').checked=true}
   if(type==='range')name.textContent=title+' · '+project[k]+unit
   if(k==='mode'){
    Object.assign(project,{x:0,y:0,zoom:100})
    $('field-zoom').min=input.value==='Cutout'||(project.clearPhoto&&input.value!=='Full screen')?35:100
    syncRanges()
   }
   refresh();persist();controls();update(frame)
  }
  return input
 }
 if(tab===0){
  field('animation','Animation',-1)
  const sourceLink=element('a',panel,'Download exact original video','source-link')
  sourceLink.href='golden-original.mp4';sourceLink.download='Golden-Vows-Original.mp4'
  let r=row()
  field('intro','First line',0,r);field('middle','Second line',0,r);field('last','Third line')
  element('h3',panel,'Invitation')
  field('lead','Opening line',1);r=row();field('title','Event title',1,r);field('sub','Second line',1,r);field('end','Closing word',1)
  element('button',panel,'Add a couple photo →','outline jump').onclick=()=>form(2)
  const tools=group('Project settings')
  element('small',tools,'Original video keeps the source movement. Sharp palace uses new backgrounds. Both modes support your own details and photo.')
  element('button',tools,'Reset invitation details','outline jump').onclick=()=>{if(confirm('Replace the current project with the original invitation? Save your project first to keep a separate copy.')){project={...template};persist();controls();form(0)}}
 }else if(tab===1){
  field('first','First name',2);field('detail','Details under first name',2)
  field('second','Second name',3);field('detail2','Details under second name',3)
  element('h3',panel,'Photo monogram')
  const r=row();field('initials','Any two initials',5,r);field('lettering','Lettering',5,r)
  field('showMark','Show initials',5,panel,'checkbox')
  element('button',panel,'Edit couple photo →','outline jump').onclick=()=>form(2)
 }else if(tab===2){
  const box=element('div',panel,'','upload'),thumb=element('img',box)
  thumb.src=project.emptyPalace?'golden-empty.png':project.photo||'golden-still.jpg';thumb.alt='Current couple image'
  const d=element('div',box),chooser=element('input',d)
  chooser.type='file';chooser.accept='image/png,image/jpeg,image/webp';chooser.hidden=true
  chooser.onchange=()=>addPhoto(chooser.files[0])
  element('button',d,project.photo?'Replace photo':'Upload couple photo','primary').onclick=()=>chooser.click()
  if(project.photo)element('button',d,'Remove custom photo','reset').onclick=()=>{
   Object.assign(project,{photo:'',clearPhoto:false,emptyPalace:false,mode:'Cutout',x:0,y:0,zoom:100});persist();form(2)
  }
  if(!project.photo){
   const sample=element('button',d,'Try sample PNG','reset')
   sample.onclick=async()=>{
    sample.disabled=true
    try{const response=await fetch('Golden-Vows-Couple.png');if(!response.ok)throw Error();await addPhoto(await response.blob())}
    catch{note('Could not load the sample. Please try again.')}finally{sample.disabled=false}
   }
  }
  const tools=element('div',panel,'','photoTools')
  const link=element('a',tools,'Download couple PNG')
  link.href='Golden-Vows-Couple.png';link.download='Golden-Vows-Couple.png'
  element('button',tools,project.emptyPalace?'Show couple':'View empty palace','reset').onclick=()=>{
   project.emptyPalace=!project.emptyPalace;persist();form(2);update(frame)
  }
  if(project.photo&&!project.emptyPalace){field('mode','Photo frame')
  element('small',panel,'Cutout keeps the palace visible. Choose Gold border, Gold arch or Oval for a framed portrait.')
  field('zoom','Zoom',5,panel,'range')
  field('x','Horizontal',5,panel,'range',' px');field('y','Vertical',5,panel,'range',' px')
  element('button',panel,'Reset position','outline').onclick=()=>{Object.assign(project,{x:0,y:0,zoom:100});persist();syncRanges();seek(targets[5])}
  }else element('small',panel,project.emptyPalace?'The couple is hidden in preview and export. Choose Show couple to bring them back.':'Transparent PNGs open without a border. Regular photos open in a gold arch. You can change the frame after uploading.')
  element('h3',panel,'Monogram')
  field('showMark','Show initials',5,panel,'checkbox')
  let r=row();field('initials','Any two initials',5,r);field('lettering','Lettering',5,r)
 }else if(tab===3){
  field('date','Wedding date',4,panel,'date')
  element('small',panel).id='dateHint'
  const r=row();field('prefix','Before weekday',4,r);field('month','Date style',4,r)
  element('h3',panel,'Time')
  const t=row();field('when','Event',6,t);field('before','Second line',6,t);field('time','Time or time range',6)
  element('h3',panel,'Venue')
  field('at','Venue heading',7);field('venue','Venue name',7);field('area','Area or street',7);field('city','City',7)
 }else{
  field('animation','Animation',-1)
  field('face','Title lettering',-1)
  let r=row();field('accent','Titles and initials',-1,r,'color');field('ink','Details',-1,r,'color')
  field('size','Title size',-1,panel,'range');field('body','Detail size',-1,panel,'range')
  field('speed','Reveal speed',-1,panel,'range');field('offset','Reveal delay',-1,panel,'range',' s')
  field('music','Include original music',-1,panel,'checkbox')
  element('small',panel,'Original video follows the uploaded film. Select Sharp palace for the redesigned scenes.')
  const d=group('Project settings')
  element('button',d,'Restore original','outline').onclick=()=>{
   if(confirm('Replace your edits and photo with the Golden Vows sample?')){project={...template};persist();controls();form(0)}
  }
 }
 refresh();syncPhoto()
}
function syncRanges(){
 for(const [k,label] of [['x','Horizontal'],['y','Vertical'],['zoom','Zoom']]){
  const i=$('field-'+k);if(!i)continue
  i.value=project[k];i.previousSibling.textContent=label+' · '+project[k]+(k==='zoom'?'%':' px')
 }
}
let drag
canvas.onpointerdown=e=>{
 if(!project.photo||project.emptyPalace||!ready||recording||chapter(frame)!==5)return
 if(tab!==2)form(2,false)
 v.pause()
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,X:project.x,Y:project.y,r:1280/canvas.getBoundingClientRect().height}
}
canvas.onpointermove=e=>{
 if(!drag)return
 for(let k of ['x','y']){
  const u=k.toUpperCase(),[a,b]=ranges[k]
  project[k]=Math.max(a,Math.min(b,Math.round(drag[u]+(e['client'+u]-drag[k])*drag.r)))
 }
 syncRanges();update(frame)
}
canvas.onlostpointercapture=()=>{drag=null;persist()}
tabs.forEach((b,i)=>b.onclick=()=>form(i))
if(viewMode.has('photo')){tab=2;frame=targets[5]}
const venuePreview=viewMode.get('venue')==='golden-palace'
if(venuePreview){
 Object.assign(project,{animation:'Original video',at:'At',venue:'Golden Palace',area:'Kondapur,',city:'Hyderabad'})
 tab=3;frame=targets[7]
 history.replaceState(null,'',location.pathname)
}
form(tab,false);controls()
if(venuePreview)panel.scrollTop=panel.scrollHeight
if(viewMode.has('original')){
 const play=document.getElementById("play").onclick
 document.getElementById("play").onclick=()=>{if(frame===64&&v.paused)v.currentTime=0; document.getElementById("play").onclick=play;play()}
}
async function init(){
 const msg=$('loading'),total=lengths.reduce((x,y)=>x+y,0),got=lengths.map(()=>0)
 msg.textContent='Loading video…'
 async function part(size,i){
  for(let attempt=0;attempt<2;attempt++){
   try{
    const res=await fetch('gv-sequence-'+i+'.bin',{cache:attempt?'reload':'default'})
    if(!res.ok)throw Error()
    got[i]=0
    const reader=res.body.getReader(),pieces=[]
    while(true){
     const {done,value}=await reader.read()
     if(done)break
     pieces.push(value);got[i]+=value.byteLength
     msg.textContent='Loading video · '+Math.min(100,Math.floor(100*got.reduce((x,y)=>x+y,0)/total))+'%'
    }
    if(got[i]!==size)throw Error()
    return new Blob(pieces)
   }catch(e){if(attempt)throw e}
  }
 }
 const parts=await Promise.all(lengths.map(part))
 const media=new Promise((ok,no)=>{v.addEventListener('loadeddata',ok,{once:true});v.addEventListener('error',no,{once:true})})
 v.src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));v.load()
 await Promise.all([media,imageTask,palace.decode(),...Object.values(artwork).map(im=>im.decode()),document.fonts.load('bold 48px Card'),document.fonts.load('bold 48px Figures','0123456789'),...['Viaoda','Kaushan','Card','Pinyon','Vibes','Paris'].map(f=>document.fonts.load('48px '+f))])
 ready=true;render(ctx,v,0);msg.hidden=true;$('export').disabled=$('play').disabled=false;seek(frame)
}
init().catch(()=>{$('loading').textContent='Video unavailable. ';element('button',$('loading'),'Retry','outline').onclick=()=>location.reload()})
