const FPS=25,key='invitationStudio.Garden.1'
const template={first:'Sameer',second:'Farah',letters:'',invite:'You are cordially invited to the',title:'Walima ceremony',of:'of',join:'with',date:'2028-03-07',showYear:true,time:'6:00 PM',timeLabel:'Time',venue:'Pearl Gardens, Hyderabad',last:'Looking forward',closing:'to seeing you',accent:'#173f3d',ink:'#314e4d',style:0,monogram:true,music:true,size:100,body:100,speed:100,scale:100,offset:0,offset2:0,offset3:0,position:0}
const limits={style:[0,2],size:[70,112],body:[76,115],scale:[60,114],speed:[70,160],offset:[0,2],offset2:[0,2],offset3:[0,.7],position:[-28,25]}
function validated(data){
 const out={...template}
 for(const k in out){
  const val=data[k]
  if(typeof val!==typeof out[k])continue
  if(typeof val==='boolean')out[k]=val
  else if(typeof val==='string'){
   if(['ink','accent'].includes(k)&&!/^#[0-9a-f]{6}$/i.test(val))continue
   if(k==='date'&&!eventDate(val))continue
   out[k]=val.slice(0,100)
  }else if(Number.isFinite(val))out[k]=Math.max(limits[k][0],Math.min(limits[k][1],val))
 }
 out.letters=keepLetters(out.letters);out.style=Math.round(out.style)
 return out
}
let project={...template},tab=0,frame=225,ready=false,recording=false,notif,loadedUrl
try{project=validated(JSON.parse(localStorage.getItem(key))||{})}catch{}
const autoLetters=()=>[project.first,project.second].map(x=>Array.from(keepLetters(x))[0]||'').join('')
const selectedLetters=()=>project.letters||autoLetters()
const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t))
function formattedDate(){
 let d=eventDate(project.date)||eventDate(template.date)
 d.weekday=new Date(d.iso+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'})
 return d
}
function render(g,source,n){
 const p=project
 g.save();g.scale(1.5,1.5)
 if(source)g.drawImage(source,0,0,720,1280)
 if(n<146){
  if(n>=54&&p.monogram){
   const z=(.81+.19*clamp((n-54)/48)+.16*clamp((n-102)/25)+.24*Math.pow(clamp((n-125)/12),1.8)+4.7*Math.pow(clamp((n-137)/9),3))*p.scale/100
   g.translate(360,607);g.scale(z,z);g.translate(-360,-607)
   g.globalAlpha=ease((147-n)/3);pair(g,selectedLetters(),p.style,p.accent,53+(n-53)*(.75+.25*p.speed/100))
  }
  g.restore();return
 }
 g.translate(0,p.position)
 const body=p.body/100
 function write(value,x,y,sz,w,font='Card,serif',color=p.ink,weight='',caps=true){
  if(!value)return
  let txt=caps?value.toUpperCase():value
  g.save()
  const size=sz*body,m=bounds(g,weight+' '+size+'px '+font,txt),s=Math.min(1,w/m.w)
  g.translate(x,y);g.scale(s,s);g.fillStyle=color;g.strokeStyle=color
  if(!weight){g.lineWidth=.42;g.strokeText(txt,m.x-m.w/2,m.y-m.h/2)}
  g.fillText(txt,m.x-m.w/2,m.y-m.h/2);g.restore()
 }
 function reveal(start,end,delay,dur,fn,direction=0){
  const f=ease((n-start-delay*FPS)*p.speed/(100*dur))*ease((end-n)/11)
  if(f<=0)return
  g.save();g.globalAlpha=f;g.translate(direction*(1-f),11*(1-f))
  if(f<.96)g.filter='blur('+Math.round((1-f)*8)+'px)'
  fn();g.restore()
 }
 if(n<388){
  reveal(146,386,p.offset,15,()=>write(p.invite,360,157,18,440))
  reveal(148,385,p.offset,14,()=>write(p.title,360,188,26,460,'Card,serif',p.accent,'bold'))
  reveal(156,382,p.offset,14,()=>write(p.of,360,225,17,290))
  reveal(160,379,p.offset,13,()=>write(p.join,360,297,19,79,'Card,serif',p.ink,'bold'))
  function name(word,x){if(!word)return
   g.save()
   const m=bounds(g,70*p.size/100+'px '+faces[p.style]+',Card,serif',word),s=Math.min(1,215/m.w,79/m.h)
   g.translate(x,289);g.scale(s,s);g.fillStyle=g.strokeStyle=p.accent;g.lineWidth=.75
   g.strokeText(word,m.x-m.w/2,m.y-m.h/2);g.fillText(word,m.x-m.w/2,m.y-m.h/2);g.restore()
  }
  reveal(171,385,p.offset,26,()=>name(p.first,223),43)
  reveal(173,385,p.offset,24,()=>name(p.second,497),-43)
 }else if(n<690){
  const d=formattedDate()
  reveal(403,679,p.offset2,13,()=>{
   g.strokeStyle=p.ink;g.lineWidth=1.15
   for(let x of [236,484]){
    g.beginPath();g.moveTo(x-73,181);g.lineTo(x+73,181);g.moveTo(x-73,218);g.lineTo(x+73,218);g.stroke()
   }
   write(d.month,236,200,22,139,'Card,serif',p.ink,'bold')
   write(d.weekday,484,200,22,139,'Card,serif',p.ink,'bold')
   if(p.showYear)write(d.year,360,144,23,180,'Figures,Card,serif',p.accent,'bold')
  })
  reveal(404,681,p.offset2,12,()=>write(d.day.padStart(2,'0'),360,199,54,82,'Arial,sans-serif',p.accent,'bold'))
  reveal(421,686,p.offset2,14,()=>write([p.timeLabel,p.time].filter(Boolean).join('  '),360,263,25,491,'Figures,Card,serif'))
  reveal(437,679,p.offset2,17,()=>write(p.venue,360,315,23,530,'Figures,Card,serif',p.ink,'bold'))
 }else{
  reveal(696,800,p.offset3,14,()=>write(p.last,360,p.closing?266:281,27,532,'Figures,Card,serif',p.accent))
  reveal(701,800,p.offset3,14,()=>write(p.closing,360,p.last?299:281,27,532,'Figures,Card,serif',p.accent))
 }
 g.restore()
}
const targets=[128,260,535,745],scene=n=>n<146?0:n<393?1:n<691?2:3
function update(n){
 frame=Math.min(framesIndex.length-1,Math.max(n,0));if(!ready)return
 if(v.seeking)return;render(ctx,v,frame);$('scrub').value=frame
 $('stamp').textContent='00:'+String(Math.floor(frame/FPS)).padStart(2,'0')
 document.querySelectorAll('[data-n]').forEach((b,i)=>b.classList.toggle('on',i===scene(frame)))
}
function seek(n){if(!ready||recording)return;v.pause();v.currentTime=n/FPS+.002;frame=n;update(n)}
function swatches(){
 if(!ready)return
 document.querySelectorAll('.options button').forEach((b,i)=>{
  b.setAttribute('aria-pressed',project.style===i)
  const g=b.querySelector('canvas').getContext('2d');g.clearRect(0,0,300,224);g.save()
  g.translate(150,112);g.scale(.52,.52);g.translate(-360,-605);pair(g,selectedLetters(),i,project.accent);g.restore()
 })
}
function form(which,jump=true){
 tab=which;tabs.forEach((b,i)=>{b.classList.toggle('on',i===which);b.ariaPressed=i===which})
 panel.replaceChildren();panel.scrollTop=0
 function add(type,parent,txt='',cls=''){const e=document.createElement(type);parent.append(e);e.textContent=txt;e.className=cls;return e}
 const titles=['The couple','Event details','Closing message','Style & timing']
 add('h2',panel,titles[tab]);add('p',panel,['The opening initials follow the names unless you enter your own.','Choose a date to update the weekday automatically.','Personalise the last two lines of the invitation.','Adjust the lettering, animation and soundtrack.'][tab])
 function field(k,title,parent=panel,target=tab+1,type='text',unit='%'){
  const label=add('label',parent),t=add('span',label,title),inp=add('input',label);inp.type=type;inp.id='field-'+k
  if(type==='checkbox'){inp.checked=project[k];label.prepend(inp)}
  if(type==='range'){[inp.min,inp.max]=limits[k];inp.step=unit===' s'?.1:1;inp.className='slider';t.textContent=title+' · '+project[k]+unit}
  if(type!=='checkbox')inp.value=project[k]
  if(type==='text'){inp.maxLength=100;inp.autocomplete='off'}
  if(k==='letters'){inp.placeholder=autoLetters();inp.spellcheck=false;inp.autocapitalize='characters'}
  inp.onfocus=()=>{if(target>=0&&(scene(frame)!==target||!v.paused||frame<119||frame>129&&frame<225||frame>360&&frame<460||frame>656&&frame<719))seek(targets[target])}
  inp.oninput=event=>{
   if(event.isComposing)return
   if(type==='date'&&!eventDate(inp.value))return
   if(k==='letters'){inp.value=keepLetters(inp.value);if(inp.value){project.monogram=true;$('field-monogram').checked=true}}
   project[k]=type==='checkbox'?inp.checked:type==='range'?+inp.value:inp.value
   if(type==='range')t.textContent=title+' · '+project[k]+unit
   if($('field-letters'))$('field-letters').placeholder=autoLetters()
   if(k==='date')dateHint()
   if(['first','second','letters'].includes(k))swatches()
   persist();controls();update(frame)
  }
  if(type==='date'){inp.min='1000-01-01';inp.max='9999-12-31';inp.onblur=()=>{inp.value=project.date}}
 }
 function dateHint(){const d=formattedDate();$('dateHint').textContent=d.weekday+', '+d.day+' '+d.month[0]+d.month.slice(1).toLowerCase()+' '+d.year}
 const row=()=>add('div',panel,'','row')
 if(tab===0){
  const r=row();field('first','First name',r);field('second','Second name',r)
  field('title','Ceremony title')
  add('h3',panel,'Opening monogram');field('letters','Initials',panel,0)
  const box=add('div',panel,'','options')
  ;['Classic','Flourish','Paris'].forEach((name,i)=>{
   const b=add('button',box),c=add('canvas',b);c.width=300;c.height=224;b.append(name)
   b.onclick=()=>{project.style=i;project.monogram=true;$('field-monogram').checked=true;persist();swatches();seek(targets[0])}
  });swatches();field('monogram','Show initials',panel,0,'checkbox')
  add('h3',panel,'Invitation wording');field('invite','Opening line')
  let rr=row();field('of','Before the names',rr);field('join','Between the names',rr)
 }else if(tab===1){
  field('date','Event date',panel,2,'date');add('small',panel).id='dateHint';dateHint()
  field('showYear','Show year',panel,2,'checkbox')
  const r=row();field('timeLabel','Time label',r);field('time','Event time',r)
  field('venue','Venue and city')
 }else if(tab===2){
  field('last','First line');field('closing','Second line')
  field('offset3','Closing delay',panel,3,'range',' s')
 }else{
  let r=row()
  field('accent','Names and initials',r,1,'color');field('ink','Details',r,2,'color')
  field('scale','Monogram size',panel,0,'range');field('size','Name size',panel,1,'range');field('body','Text size',panel,2,'range')
  field('position','Vertical position',panel,1,'range',' px')
  add('h3',panel,'Animation and sound');field('speed','Reveal speed',panel,-1,'range')
  field('offset','Invitation delay',panel,1,'range',' s');field('offset2','Event delay',panel,2,'range',' s')
  field('music','Include original music',panel,-1,'checkbox')
  add('small',panel,'The couple, garden and falling petals move together in the background video.')
  const d=add('details',panel);add('summary',d,'Project settings')
  add('p',d,'Use Save project to keep a copy of your edits for another device.')
  add('button',d,'Restore sample','outline').onclick=()=>{if(confirm('Replace your Garden Walima edits with the sample?')){project={...template};persist();controls();form(0)}}
 }
 if(jump)seek(targets[[1,2,3,1][which]])
}
tabs.forEach((b,i)=>b.onclick=()=>form(i))
document.querySelectorAll('[data-n]').forEach((b,i)=>b.onclick=()=>{form([0,0,1,2][i],false);seek(targets[i])})
form(0,false);controls()
async function init(){
 await loadFilm()
 const media=new Promise((resolve,reject)=>{if(v.error)reject();else if(v.readyState>=2)resolve();else{v.addEventListener('loadeddata',resolve,{once:true});v.addEventListener('error',reject,{once:true})}})
 await Promise.all([media,...faces.map(f=>document.fonts.load('90px '+f)),...['','bold '].flatMap(s=>[document.fonts.load(s+'24px Card'),document.fonts.load(s+'24px Figures','0123456789')])])
 ready=true;swatches();$('play').disabled=$('export').disabled=false;seek(targets[[1,2,3,1][tab]]);$('loading').hidden=true
}
init().catch(()=>{$('loading').textContent='Video unavailable. Reopen the editor in Chrome or Edge.'})
