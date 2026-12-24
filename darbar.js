const FPS=25,key='invitationStudio.Darbar.1'
const sceneNames=['Cover','Invitation','Mehendi','Haldi','Garba','Baraat','Varmala','Hast Melap','Closing']
const targets=[245,500,800,1085,1375,1660,1935,2240,2510]
const changes=[341,628,927,1217,1512,1790,2059,2350]
const entry=[128,342,630,932,1220,1515,1793,2060,2352]
const ceremonies=[
 ['Mehendi ki Shaam','','2027-01-26','7:00 PM onwards','The Lotus Lawn'],
 ['Mandap Muhurat','& Haldi','2027-01-27','11:00 AM onwards','Marigold Garden'],
 ['Garba Utsav','','2027-01-27','7:00 PM onwards','Frangipani Lawn'],
 ['Baraat Swagat','','2027-01-28','3:30 PM onwards','Royal Courtyard'],
 ['Varmala','','2027-01-28','4:30 PM onwards',''],
 ['Hast Melap','','2027-01-28','6:00 PM onwards','The Palace Garden']
]
const template={
 first:'Riya',second:'Arjun',surname:'Shah',surname2:'Mehta',join:'&',place:'Raj Vilas, Udaipur',coverDate:'',blessing:'|| Shri Ganeshaya Namah ||',
 l1:'With the divine blessings of our elders,',l2:'we invite you to share with us a celebration',l3:'of love and commitment on the joyous occasion',l4:'of the wedding ceremony of',
 family1:'Daughter of Shri Rakesh',family2:'& Smt. Kavita Shah',family3:'Son of Shri Vikram',family4:'& Smt. Neha Mehta',
 venueLabel:'Venue',greeting:'With love',signoff:'',initials:'',seal:'',footer:'',footnote:'',logo:'',showMark:true,
 accent:'#ffdb9e',ink:'#ffe6b5',size:100,body:100,speed:100,offset:0,music:true,face:'Royal'
}
const eventKeys=['title','sub','date','time','venue']
ceremonies.forEach((vals,i)=>{vals.forEach((val,j)=>template[eventKeys[j]+i]=val);template['y'+i]=0})
const daily=86400000
function isoValid(v){return /^\d{4}-\d\d-\d\d$/.test(v)&&!!eventDate(v)}
let logo=null,logoTask=Promise.resolve()
function applyLogo(url){
 logo=null
 if(!url)return logoTask=Promise.resolve()
 const pic=new Image();pic.src=url
 return logoTask=pic.decode().then(()=>{if(project.logo===url){logo=pic;update(frame)}}).catch(()=>note('The logo could not be read.'))
}
function validated(data){
 const o={...template}
 for(let k in template){
  const x=data?.[k];if(typeof x!==typeof o[k])continue
  if((k==='ink'||k==='accent')&&!/^#[0-9a-f]{6}$/i.test(x))continue
  if(k.startsWith('date')&&!isoValid(x))continue
  if(k==='face'&&!['Royal','Script','Classic'].includes(x))continue
  if(k==='logo'){
   if(x.length<1600000&&/^data:image\/(png|webp|jpeg);base64,/.test(x))o[k]=x
  }else if(typeof x==='string')o[k]=x.slice(0,110)
  else if(typeof x==='boolean')o[k]=x
  else if(Number.isFinite(x)){
   const [min,max]=({speed:[65,165],size:[70,120],body:[75,115],offset:[0,1.5]})[k]||[-80,80]
   o[k]=Math.max(min,Math.min(max,x))
  }
 }
 return o
}
let project={...template},tab=0,ready=false,recording=false,notif,frame=245,loadedUrl,current=0,activeEvent=0
try{project=validated(JSON.parse(localStorage.getItem(key))||{})}catch{}
const cap=x=>Math.min(1,Math.max(0,x)),smooth=x=>cap(x)**2*(3-2*cap(x)),out=x=>1-(1-cap(x))**3
const autoNames=()=>[project.first,project.join,project.second].filter(Boolean).join(' ')
const autoFamily=()=>[project.surname,project.surname2].filter(Boolean).join(' & ')+(project.surname&&project.surname2?' Families':' Family')
const autoMark=()=>[project.first,project.second].map(s=>Array.from(s.trim())[0]||'').join('').toUpperCase()
const datesOf=()=>[...new Set(ceremonies.map((_,i)=>project['date'+i]))].sort()
const dateText=d=>{const a=eventDate(d);return a.day+a.suffix.toLowerCase()+' '+a.month[0]+a.month.slice(1).toLowerCase()+', '+a.year}
function coverDates(){
 const all=datesOf(),d=all.map(eventDate)
 if(all.length===1)return dateText(all[0])
 const a=d[0],b=d.at(-1)
 if(a.year===b.year&&a.month===b.month){
  const days=d.map(x=>x.day+x.suffix.toLowerCase()),last=days.pop()
  return days.join(', ')+' & '+last+' '+b.month[0]+b.month.slice(1).toLowerCase()+' '+b.year
 }
 return all.map((v,i)=>a.year===b.year?d[i].day+' '+d[i].month.slice(0,3):d[i].day+' '+d[i].month.slice(0,3)+' '+d[i].year).join(' · ')+(a.year===b.year?' '+b.year:'')
}
function render(g,source,n){
 const p=project,[k,slide,edge,tree,half,h]=motion[n]||motion[0]
 const display=({Royal:'Viaoda',Classic:'Card',Script:'Pinyon'})[p.face]
 g.save();g.scale(1.5,1.5);if(source)g.drawImage(source,0,0,720,1280)
 g.textAlign='center';g.textBaseline='alphabetic'
 function line(word,x,y,fontSize,max,family='Cinzel',colour=p.ink,tracking=.65){
  if(!word?.trim())return
  g.save();g.fillStyle=g.strokeStyle=colour
  let size=fontSize*(family==='Cinzel'?p.body:p.size)/100
  g.font=size+'px '+family+',Card,serif'
  if('letterSpacing' in g)g.letterSpacing=tracking+'px'
  const m=g.measureText(word),w=Math.max(m.width,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),r=Math.min(1,max/Math.max(w,1))
  g.translate(x,y);g.scale(r,r)
  let y0=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
  g.shadowColor='rgba(59,13,0,.42)';g.shadowBlur=2;g.shadowOffsetY=1
  if(family!=='Cinzel'){g.lineWidth=.55;g.strokeText(word,0,y0)}
  g.fillText(word,0,y0);g.restore()
 }
 function appear(start,len,dx,dy,fn){
  const t=(n-start-p.offset*25)*p.speed/(len*100)
  if(t<=0)return
  g.save();g.globalAlpha*=smooth(t*1.45);g.translate(dx*(1-out(t)),dy*(1-out(t)));fn();g.restore()
 }
 function scene(i,dx){
  g.save();g.translate(dx,0);g.beginPath();g.rect(0,0,720,i===7?edge:1280);g.clip()
  if(i===0){
   appear(129,26,0,10,()=>line(autoNames(),455,665,63,310,display,p.accent,0))
   appear(139,44,0,145,()=>line(p.coverDate||coverDates(),455,734,17,314))
   appear(148,39,0,158,()=>line(p.place,455,774,21,282))
  }else if(i===1){
   const x=367
   appear(343,28,0,-54,()=>line(p.blessing,x,165,19,486))
   for(let j=0;j<4;j++)appear(352+j*2,30,0,72,()=>line(p['l'+(j+1)],x,222+26*j,18.6,540))
   appear(363,27,-155,0,()=>line([p.first,p.surname].join(' '),x,361,48,475,'Cinzel',p.accent,1.1))
   function family(j,t,y){appear(t,28,0,54,()=>line(p['family'+j],x,y,18.6,439))}
   family(1,372,419);family(2,375,446)
   appear(375,22,0,12,()=>line(p.join,x,492,45,137,'Card',p.accent,0))
   appear(381,26,143,0,()=>line([p.second,p.surname2].join(' '),x,548,48,465,'Cinzel',p.accent,1.1))
   family(3,390,603);family(4,393,630)
  }else if(i>=2&&i<=7){
   const j=i-2,t=entry[i],sub=p['sub'+j],x=[361,356,362,361,358,373][j],dateY=[579,598,574,552,498,504][j],w=[452,430,414,447,464,348][j]
   g.translate(0,p['y'+j])
   const title=(s,y)=>line(s,x,y,55,w,display,p.accent,0)
   appear(t,39,0,-132,()=>{title(p['title'+j],dateY-(sub?169:91));if(sub)title(sub,dateY-93)})
   appear(t+13,38,0,100,()=>line(dateText(p['date'+j]),x,dateY,33,w+8))
   appear(t+21,36,0,123,()=>line(p['time'+j],x,dateY+58,23,w-38))
   if(p['venue'+j].trim())appear(t+27,40,0,158,()=>{
    line(p.venueLabel,x,dateY+109,17,w-95)
    line(p['venue'+j],x,dateY+(p.venueLabel?143:117),23,[340,342,327,319,372,226][j])
   })
  }
  g.restore()
 }
 if(n>=125&&k<8){scene(k,-slide);if(slide)scene(k+1,720-slide)}
 if(half){
  g.save();g.translate(363,tree+h*.49+2);g.scale(half/49,h/27)
  line(p.seal||autoNames(),0,0,17,85,display,p.accent,0);g.restore()
 }
 if(n>=2340){
  appear(2350,32,0,-45,()=>line(p.greeting,360,937,30,453,'Cinzel',p.ink,1.4))
  appear(2355,36,0,172,()=>line(p.signoff||autoFamily(),360,1018,58,578,display,p.accent,0))
  appear(2388,24,0,28,()=>{
   if(p.showMark){
    if(logo){
     const s=Math.min(225/logo.naturalWidth,99/logo.naturalHeight)
     g.drawImage(logo,360-logo.naturalWidth*s/2,1122-logo.naturalHeight*s/2,logo.naturalWidth*s,logo.naturalHeight*s)
    }else{
     const letters=Array.from(p.initials||autoMark()).slice(0,2)
     if(letters[0])line(letters[0],letters.length>1?341:360,1116,64,71,'Pinyon',p.accent,0)
     if(letters[1])line(letters[1],378,1139,64,71,'Pinyon',p.accent,0)
    }
   }
   line(p.footer,360,1194,21,455,'Cinzel',p.ink,2.1);line(p.footnote,360,1226,15,456)
  })
 }
 g.restore()
}
function chapter(n){
 const i=changes.findIndex(t=>n<t)
 return i<0?8:i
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
 if(i>=2&&i<8)activeEvent=i-2
 form(i<2?i:i===8?3:2,false);seek(targets[i])
}
sceneNames.forEach((label,i)=>{
 const b=document.createElement('button'),thumb=document.createElement('i')
 thumb.style.backgroundPosition=i*12.5+'% center'
 b.append(thumb,label);b.onclick=()=>selectScene(i);b.setAttribute('aria-label','Preview '+label)
 chapters.append(b)
})
function element(tag,parent,txt='',cls=''){
 const node=document.createElement(tag);node.className=cls;node.textContent=txt;parent.append(node);return node
}
function form(which,jump=true){
 tab=which
 const page=[0,1,activeEvent+2,8,0][tab]
 if(jump)seek(targets[page])
 panel.replaceChildren();panel.scrollTop=0
 tabs.forEach((b,i)=>{b.classList.toggle('on',i===tab);b.setAttribute('aria-pressed',String(i===tab))})
 element('h2',panel,['The couple','Family invitation','Wedding events','Closing & logo','Style & timing'][tab])
 element('p',panel,['The names also appear on the invitation and the moving seal.','Personalise the blessing, invitation and family names.','Choose a ceremony to edit its own card.','Set the sign-off and customise the final mark.','Adjust all nine scenes together.'][tab])
 function row(parent=panel){return element('div',parent,'','row')}
 function group(s){let d=element('details',panel);element('summary',d,s);return d}
 function refresh(){
  const placeholders={seal:autoNames(),initials:autoMark(),signoff:autoFamily(),coverDate:coverDates()}
  for(const [k,txt] of Object.entries(placeholders))if($('field-'+k))$('field-'+k).placeholder=txt
  if($('period'))$('period').textContent=coverDates()
 }
 function field(k,title,parent=panel,type='text',target=page,unit='%'){
  let label=element('label',parent),name=element('span',label,title),input=element(type==='select'?'select':'input',label)
  if(type==='select'){for(let f of ['Royal','Script','Classic'])element('option',input,f).value=f}
  else input.type=type
  input.id='field-'+k
  if(type==='range'){
   const [min,max,step]=({size:[70,120,1],body:[75,115,1],speed:[65,165,5],offset:[0,1.5,.1]})[k]||[-80,80,2]
   Object.assign(input,{min,max,step,className:'slider'});name.textContent=title+' · '+project[k]+unit
  }
  if(type==='date'){input.min='1000-01-01';input.max='9999-12-31';input.onblur=()=>input.value=project[k]}
  if(type==='checkbox'){input.checked=project[k];label.prepend(input)}
  else input.value=project[k]
  if(type==='text'){input.maxLength=110;input.autocomplete='off'}
  function focus(){
   if(target>=0&&(chapter(frame)!==target||!v.paused||Math.abs(frame-targets[target])>45))seek(targets[target])
  }
  input.onfocus=focus
  input.oninput=e=>{
   if(e.isComposing||type==='date'&&!isoValid(input.value))return
   if(k==='initials')input.value=Array.from(input.value.toUpperCase().replace(/[^\p{L}\p{M}]/gu,'')).slice(0,2).join('')
   project[k]=type==='checkbox'?input.checked:type==='range'?+input.value:input.value
   if(type==='range')name.textContent=title+' · '+project[k]+unit
   if(k==='date'+activeEvent&&$('dateHint'))$('dateHint').textContent=prettyDate(project[k])
   refresh();persist();controls();update(frame)
  }
  return input
 }
 if(tab===0){
  let r=row();field('first','First name',r);field('surname','Family name',r)
  r=row();field('second','Second name',r);field('surname2','Family name',r)
  field('place','Main venue and city')
  const l=element('label',panel);element('span',l,'Move all events to start on')
  const cal=element('input',l);cal.type='date';cal.min='1000-01-01';cal.max='9998-12-31';cal.value=datesOf()[0]
  cal.onfocus=()=>seek(targets[0])
  cal.onchange=()=>{
   if(!isoValid(cal.value)){cal.value=datesOf()[0];return}
   const diff=Date.parse(cal.value)-Date.parse(datesOf()[0])
   const shifted=ceremonies.map((_,j)=>new Date(Date.parse(project['date'+j])+diff).toISOString().slice(0,10))
   if(!shifted.every(isoValid)){cal.value=datesOf()[0];return}
   shifted.forEach((s,j)=>project['date'+j]=s)
   refresh();persist();update(frame)
  }
  element('small',panel).id='period'
  const more=group('Cover and seal wording')
  field('join','Between the names',more);field('seal','Seal text',more,'text',8);field('coverDate','Custom cover date',more)
  element('small',more,'Leave the seal and cover date blank to keep them linked to the names and schedule.')
 }else if(tab===1){
  field('blessing','Blessing')
  for(let i=1;i<=4;i++)field('l'+i,'Invitation line '+i)
  element('h3',panel,project.first||'First family')
  field('family1','First family line 1');field('family2','First family line 2')
  element('h3',panel,project.second||'Second family')
  field('family3','Second family line 1');field('family4','Second family line 2')
 }else if(tab===2){
  const j=activeEvent,l=element('label',panel);element('span',l,'Ceremony')
  const choose=element('select',l)
  ceremonies.forEach((_,i)=>element('option',choose,(i+1)+'. '+[project['title'+i],project['sub'+i]].join(' ').trim()).value=i)
  choose.value=j;choose.onchange=()=>selectScene(+choose.value+2)
  field('title'+j,'Event title');field('sub'+j,'Second title line (optional)')
  field('date'+j,'Event date',panel,'date')
  element('small',panel,prettyDate(project['date'+j])).id='dateHint'
  field('time'+j,'Time');field('venue'+j,'Venue')
  const d=group('Card layout')
  field('y'+j,'Vertical position',d,'range',page,' px');field('venueLabel','Venue label for all events',d)
  const r=row()
  const prev=element('button',r,'← Previous','outline'),next=element('button',r,j===5?'Closing →':'Next event →','primary')
  prev.onclick=()=>selectScene(page-1);next.onclick=()=>selectScene(page+1)
 }else if(tab===3){
  field('greeting','Closing line');field('signoff','Family signature')
  field('seal','Names on seal')
  element('h3',panel,'Final mark')
  field('showMark','Show monogram or logo',panel,'checkbox')
  field('initials','Monogram initials')
  const r=row(),pick=element('input',r)
  pick.type='file';pick.accept='image/png,image/jpeg,image/webp';pick.hidden=true
  const add=element('button',r,project.logo?'Replace logo':'Upload logo','outline')
  add.onclick=()=>pick.click()
  if(project.logo)element('button',r,'Remove logo','outline').onclick=()=>{project.logo='';applyLogo('');persist();form(3,false);update(frame)}
  pick.onchange=async()=>{
   try{
    const img=await createImageBitmap(pick.files[0])
    const s=Math.min(1,900/img.width,396/img.height)
    const c=document.createElement('canvas');c.width=Math.max(1,Math.round(s*img.width));c.height=Math.max(1,Math.round(s*img.height))
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close()
    project.logo=c.toDataURL('image/webp',.97);project.showMark=true;persist();await applyLogo(project.logo);form(3)
   }catch{note('Choose a PNG, WebP or JPEG logo.')}
  }
  element('small',panel,'A logo replaces the closing initials. It is stored in your saved project.')
  element('h3',panel,'Optional footer');field('footer','Studio or family name');field('footnote','Tagline')
 }else{
  field('face','Title lettering',panel,'select')
  let r=row();field('accent','Titles and names',r,'color');field('ink','Details',r,'color',2)
  field('size','Title size',panel,'range');field('body','Detail size',panel,'range',1)
  element('h3',panel,'Animation and sound')
  field('speed','Text reveal speed',panel,'range',-1);field('offset','Reveal delay',panel,'range',-1,' s')
  field('music','Include original music',panel,'checkbox',-1)
  element('small',panel,'The illustrated palace, trees, peacocks and moving doors share one background video.')
  const d=group('Project settings');element('button',d,'Restore sample','outline').onclick=()=>{
   if(confirm('Replace your Royal Darbar edits with the sample details?')){project={...template};applyLogo('');persist();controls();activeEvent=0;form(0)}
  }
 }
 refresh()
 if(project.logo&&!logo)applyLogo(project.logo)
}
function prettyDate(v){return new Date(v+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}
tabs.forEach((b,i)=>b.onclick=()=>form(i))
form(0,false);controls()
async function init(){
 const msg=$('loading'),total=lengths.reduce((x,y)=>x+y,0),got=lengths.map(()=>0)
 msg.textContent='Loading video…'
 async function part(size,i){
  for(let attempt=0;attempt<2;attempt++){
   try{
    const res=await fetch('darbar-'+i+'.bin',{cache:attempt?'reload':'default'})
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
 await Promise.all([media,logoTask,...['Viaoda','Cinzel','Card','Pinyon'].map(f=>document.fonts.load('48px '+f))])
 ready=true;msg.hidden=true;$('export').disabled=$('play').disabled=false;seek(frame)
}
init().catch(()=>{$('loading').textContent='Video unavailable. ';element('button',$('loading'),'Retry','outline').onclick=()=>location.reload()})
