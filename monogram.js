// All measurements are in the invitation's native pixel coordinates.
const monograms=(()=>{
 const create=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 const cache=new Map(),W=288,H=260,S=2
 const palettes=[
  ['#ffd55c','#f46b09','#ca3308','#e74d05','#bb310a','#90330b'],
  ['#fff2b0','#2a8b88','#074248','#e5af48','#ad680f','#7a480a'],
  ['#ffd9a0','#cc5371','#8a173f','#b32f53','#76153f','#691834']
 ]
 function normalize(s){return Array.from(s.normalize('NFC').toLocaleUpperCase('en').replace(/[^\p{L}\p{M}]/gu,'')).slice(0,2).join('')}
 function measure(char,style){
  const c=create(480,380),g=c.getContext('2d',{willReadFrequently:true})
  g.font=(style?'italic ':'')+'bold 225px Card, Georgia, serif'
  g.fillText(char,94,259)
  const bytes=g.getImageData(0,0,c.width,c.height).data
  let l=480,r=0,t=380,b=0
  for(let y=0;y<380;y++)for(let x=0;x<480;x++)if(bytes[(y*480+x)*4+3]>85){l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b)}
  if(l>=r)return {char,l:94,r:244,t:119,b:259,w:99,h:125,anchor:.3,font:g.font}
  let h=style?133:140,w=Math.max(44,Math.min(172,(r-l)*h/(b-t)))
  let anchor=.2,high=t
  scan:for(let y=t;y<=b;y++)for(let x=l;x<=r;x++)if(bytes[(y*480+x)*4+3]>105){anchor=(x-l)/(r-l);high=y;break scan}
  return {char,l,r,t,b,h,w,anchor,font:g.font}
 }
 function layout(letters,style){
  const a=Array.from(letters).map(s=>measure(s,style))
  let [first,last]=a,overlap=0
  if(last){
   const pair=first.char+last.char
   let amount=style ? .365 : .30
   if(/[FLPTVYW]/.test(pair[0])&&/[AJL]/.test(pair[1]))amount=.52
   if(/[NIMHUK]/.test(pair[0])&&/[HIKLMNRPB]/.test(pair[1]))amount=.13
   if(pair[0]==='I'||pair[1]==='I')amount=.10
   if(/[SCOGQBJDP]/.test(pair[0])&&/[A]/.test(pair[1]))amount=.37
   if(style&&/[FT]/.test(pair[0])&&/[A]/.test(pair[1]))amount=.63
   if(/[AV]/.test(pair[0])&&/[AV]/.test(pair[1]))amount=.17
   overlap=Math.min(first.w,last.w)*amount
  }
  const width=first.w+(last?last.w-overlap:0),factor=Math.min(1.09,219/width)
  first.x=(W-width*factor)/2;first.y=last?46:55
  if(last){last.x=first.x+(first.w-overlap)*factor;last.y=style?79:70}
  for(let q of a){q.w*=factor;q.h*=Math.min(1,Math.sqrt(factor)*1.055)}
  return a
 }
 function disk(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function trace(g,d,stroke,width=1,fill){
  let p=new Path2D(d)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}
 }
 function paintLetter(q,i,style){
  const c=create(W*S,H*S),g=c.getContext('2d'),p=palettes[style]
  g.scale(S,S)
  function letter(stroke,w,fill){
   g.save();g.translate(q.x,q.y);g.scale(q.w/(q.r-q.l),q.h/(q.b-q.t))
   g.font=q.font;g.lineJoin='round';g.strokeStyle=stroke;g.lineWidth=w;g.strokeText(q.char,94-q.l,259-q.t)
   if(fill){g.fillStyle=fill;g.fillText(q.char,94-q.l,259-q.t)}
   g.restore()
  }
  letter('#fff4d6',10);letter('#9a521f',4.7);letter('#f3bc54',3.4,'#f7c067')
  g.save();g.globalCompositeOperation='source-atop'
  g.translate(q.x,q.y);g.scale(q.w/(q.r-q.l),q.h/(q.b-q.t));g.font=q.font
  let shine=g.createLinearGradient(0,0,0,q.b-q.t)
  shine.addColorStop(0,p[i?3:1]);shine.addColorStop(.55,p[i?4:2]);shine.addColorStop(1,p[i?3:1])
  g.fillStyle=shine;g.fillText(q.char,94-q.l,259-q.t);g.restore()
  if(style!==1){
   // Embossed rings follow the thick strokes, never the surrounding paper.
   const data=g.getImageData(0,0,W*S,H*S).data
   const inside=(x,y)=>{let j=4*(Math.floor(y*S)*W*S+Math.floor(x*S));return data[j+3]>210&&data[j+1]<160}
   for(let y=q.y+8;y<q.y+q.h-3;y+=15){
    let x=q.x
    while(x<q.x+q.w){
     if(!inside(x,y)){x++;continue}
     let l=x;while(x<q.x+q.w&&inside(x,y))x++
     let mid=(x+l)*.5
     if(x-l<6.6||x-l>31||!inside(mid,y+3)||!inside(mid,y-3))continue
     let radius=Math.min(3.7,(x-l)*.29)
     g.strokeStyle='#ffdf91';g.lineWidth=.78;g.beginPath();g.arc(mid,y,radius,0,Math.PI*2);g.stroke()
     disk(g,mid,y,1.15,'#ffe8ad')
     for(let j=0;j<8;j++)disk(g,mid+Math.cos(j*.7854)*radius*1.4,y+Math.sin(j*.7854)*radius*1.4,.42,'#ffde83')
    }
   }
  }
  return c
 }
 function peacock(g,x,y){
  g.save();g.translate(x,y);g.scale(.85,.85)
  g.lineJoin='round';g.lineCap='round'
  for(let j=0;j<5;j++){
   g.save();g.rotate((j-2)*.094+.25)
   const end=62-Math.abs(j-2)*7
   trace(g,'M-3 -6 Q-23 18 -14 '+end+' Q-3 '+(end-7)+' -4 29 Q-4 18 5 -2Z','#3e6655',1,'#236264')
   for(let k=0;k<4;k++){
    let u=-13+Math.max(0,k-1)*2,yy=end-8-12*k
    g.fillStyle='#b4aa50';g.beginPath();g.ellipse(u,yy,3.5,5.2,.25,0,Math.PI*2);g.fill()
    disk(g,u,yy,2.6,'#30a8aa');disk(g,u,yy,1.7,'#2c3459');disk(g,u-.5,yy-.9,.7,'#ffd3cb')
   }
   g.restore()
  }
  let b=g.createLinearGradient(-12,-10,9,-2);b.addColorStop(0,'#8f174e');b.addColorStop(.55,'#f87594');b.addColorStop(1,'#942147')
  trace(g,'M-16 8 C-12 -18 10 -10 5 -29 Q-3 -27 -3 -32 C-2 -38 8 -37 11 -29 C20 -8 11 1 -16 8Z','#3d5076',.85,'#11468e')
  trace(g,'M-15 8 Q-9 -17 8 -13 C19 -8 6 6 -15 8Z','#8a2b54',.7,b)
  trace(g,'M-1 -32 L-8 -29 L-1 -30Z',null,0,'#b46c25')
  disk(g,2,-33,1.7,'white');disk(g,2,-33,.86,'#142637')
  for(let j=-1;j<2;j++){let xx=2+4*j;trace(g,'M3 -36 L'+xx+' -42','#163a69',.75);disk(g,xx,-42,1.46,'#194675')}
  g.restore()
 }
 function flourish(style){
  const c=create(W*S,H*S),g=c.getContext('2d');g.scale(S,S);g.lineCap='round'
  let p=palettes[style]
  let ribbon='M225 212 C192 260 132 220 114 194 C86 152 33 163 41 199 C50 240 147 207 162 176 C179 140 134 143 126 171 C115 208 199 256 225 212Z'
  if(!style){
   ribbon='M204 200 C177 250 101 235 89 201 C76 163 135 153 162 172 C191 193 162 236 137 206 C161 233 185 193 159 176 C131 159 85 171 95 200 C106 232 172 240 204 200Z'
   trace(g,ribbon,'#b8611d',1,'#e8680d')
   trace(g,'M92 205 C102 225 145 241 184 219','#ffca4e',1.3)
   for(let i=0;i<7;i++){let a=3-i*.29;disk(g,135+41*Math.cos(a),198+30*Math.sin(a),1.2,'#ffce6e')}
   g.save();g.translate(140,207);g.rotate(-.56)
   for(let k=-5;k<=5;k++){
    g.save();g.rotate(k*.26);trace(g,'M0 0 Q-7 -15 0 -22 Q7 -16 0 0Z','#bc7024',.7,'#768440')
    disk(g,0,-17,2.45,'#d9af42');disk(g,0,-17,1.6,'#12696b');g.restore()
   }
   disk(g,0,0,4.5,'#f9ad34');disk(g,0,0,2,'#934228');g.restore()
  }else{
   trace(g,ribbon,p[4],1.5)
   trace(g,'M43 186 C24 231 124 227 162 176 C135 224 19 239 43 186Z',null,0,p[4])
   trace(g,'M124 178 C127 212 201 259 225 212 C202 248 131 211 124 178Z',null,0,p[1])
   disk(g,225,212,3,p[4])
  }
  return c
 }
 function build(letters,style){
  const a=layout(letters,style),layers=a.map((q,i)=>paintLetter(q,i,style)),curl=flourish(style)
  const ornament=create(W*S,H*S),g=ornament.getContext('2d');g.scale(S,S)
  if(!style)peacock(g,Math.max(37,a[0].x+a[0].anchor*a[0].w+4),a[0].y+2)
  else if(style===2){
   g.save();g.translate(a[0].x+a[0].w*a[0].anchor+3,46)
   for(let j=-1;j<=1;j++){
    g.save();g.rotate(.9*j)
    trace(g,'M0 0Q-9 -13 0 -26Q9 -13 0 0','#93601c',.9,'#f3c27a')
    trace(g,'M0 0L0 -19','#a45b2a',1.3);g.restore()
   }
   disk(g,0,0,4,'#a23254');g.restore()
  }
  return {a,layers,curl,ornament}
 }
 function draw(g,letters,style,n){
  letters=normalize(letters);if(!letters)return
  const id=style+'-'+letters
  if(!cache.has(id)){
   if(cache.size>5)cache.delete(cache.keys().next().value)
   cache.set(id,build(letters,style))
  }
  const {a,layers,curl,ornament}=cache.get(id)
  const fade=t=>{let f=Math.min(1,Math.max(0,t));return f*f*(3-2*f)}
  g.save();g.translate(16,820)
  const put=c=>g.drawImage(c,0,0,W,H)
  function stamp(i){
   let q=a[i],t=fade((n+(i?0:23))/(i?39:29))
   g.save();g.globalAlpha=fade(4*t);g.beginPath();g.rect(0,0,W,q.y-5+(q.h+12)*t);g.clip();put(layers[i]);g.restore()
  }
  g.save();g.globalAlpha=fade((n-27)/29);put(curl);g.restore()
  stamp(0)
  if(a.length>1){
   stamp(1)
   const x=a[1].x-5,w=a[0].x+a[0].w-x+4
   if(w>0){g.save();g.beginPath();g.rect(x,0,w,128);g.clip();stamp(0);g.restore()}
  }
  g.save();g.globalAlpha=fade((n-31)/29)
  g.beginPath();g.rect(0,194,W,66);g.clip();put(curl);g.restore()
  g.globalAlpha=fade((n-32)/25);put(ornament);g.restore()
 }
 return {draw,normalize}
})()
