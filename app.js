const FPS=30
const template={
 first:'Jai',second:'Ananya',tag:'',letters:'',greeting:'With the blessings of',blessing:'Lord Ganesha',hosts:'Smt. Kavita & Shri Rajiv Mehta',invite:'invite you to celebrate the engagement of their son',aTitle:'Grandson of',aFamily:'Smt. Sharda & Shri Om Prakash Mehta',and:'and',aOther:'Smt. Leela & Shri Anand Kapoor',join:'with',bTitle:'Granddaughter of',bFamily:'Smt. Uma & Shri Mohan Malhotra',bParent:'Daughter of',bOther:'Smt. Neelam & Shri Vikram Malhotra',date:'14 FEBRUARY 2027',ceremony:'Ring ceremony at 6:30 pm',after:'Followed by music and dinner',venue:'The Lotus Courtyard, Jaipur',regards:'Warm Regards',r1:'Ritu & Arvind Mehta',r2:'Pooja & Nikhil Kapoor',r3:'Dr. Asha Malhotra',r4:'Tara & Karan Mehta',r5:'Rhea & Kabir Malhotra',message:'Please join us in celebrating this joyful occasion and',last:'blessing the couple as they begin their journey together.',accent:'#175961',ink:'#654715',music:true,hashtag:true,monogram:true,crestStyle:0,size:100,body:100,speed:100,offset:0,offset2:0}
const key='invitationStudio.JA.1'
function validated(data){let out={...template};for(let k in template){
 if(typeof data[k]!==typeof template[k])continue
 if(['ink','accent'].includes(k)&&!/^#[0-9a-f]{6}$/i.test(data[k]))continue
 out[k]=typeof data[k]==='string'?data[k].slice(0,145):data[k]
 }
 out.letters=monograms.normalize(out.letters)
 if(![0,1,2].includes(out.crestStyle))out.crestStyle=0
 return out}
let project={...template}
try{if(localStorage.getItem(key))project=validated(JSON.parse(localStorage.getItem(key)))}catch{}
let tab=0,ready=false,recording=false,notif,frame=630,loadedUrl
const crest=new Image(),regards=new Image()
crest.src='crest.webp?v=3';regards.src='regards.png?v=3'
const autoLetters=()=>[project.first,project.second].map(x=>Array.from(monograms.normalize(x))[0]||'').join('')
const selectedLetters=()=>monograms.normalize(project.letters)||autoLetters()
const styles=['Peacock','Teal & gold','Rose']
function paintEmblem(g,letters,style,n){
 if(style===0&&letters==='JA'){
  const i=Math.max(0,Math.min(n,72))
  g.drawImage(crest,i%9*324,Math.floor(i/9)*384,324,384,48,824,216,256)
 }else monograms.draw(g,letters,style,n)
}
function refreshStyles(){
 if(!ready)return
 for(const el of document.querySelectorAll('.options button')){
  const idx=Number(el.dataset.style),sample=el.querySelector('canvas'),g=sample.getContext('2d')
  g.clearRect(0,0,sample.width,sample.height);g.save();g.translate(-16,-820)
  paintEmblem(g,selectedLetters(),idx,90);g.restore()
  el.setAttribute('aria-pressed',idx===project.crestStyle)
 }
}
function choices(parent){
 const box=document.createElement('div')
 box.className='options';box.setAttribute('role','group');box.setAttribute('aria-label','Monogram style')
 for(const [idx,name] of styles.entries()){
  let b=document.createElement('button'),c=document.createElement('canvas')
  c.width=288;c.height=260;c.setAttribute('aria-hidden','true')
  b.dataset.style=idx;b.append(c,document.createTextNode(name));b.onclick=()=>{
   project.crestStyle=idx;project.monogram=true
   if($('field-monogram'))$('field-monogram').checked=true
   persist();refreshStyles();seek(195)
  };box.append(b)
 }
 parent.append(box);refreshStyles()
}
const autoTag=()=>('#'+[project.first,project.second].map(x=>x.trim().replace(/\s+/g,'')).filter(Boolean).join('And'))
const sat=t=>Math.min(1,Math.max(0,t)),smooth=t=>sat(t)**2*(3-2*sat(t))
function render(g,source,n){
 const p=project
 g.save();g.scale(1.5,1.5);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 if(source)g.drawImage(source,0,0,720,1280)
 g.textAlign='center';g.textBaseline='alphabetic'
 function line(text,y,size,style='',w=498,c=p.ink,x=360){
  if(!text)return
  g.fillStyle=c;g.font=style+' '+size+'px '+(/\d/.test(text)?'Figures,':'')+'Card,Georgia,serif';let width=g.measureText(text).width
  g.save();g.translate(x,y);let s=Math.min(1,w/Math.max(1,width));g.scale(s,Math.max(.76,s))
  if(!style.includes('bold')&&size<38){g.lineWidth=.30;g.strokeStyle=c;g.strokeText(text,0,0)}
  g.fillText(text,0,0);g.restore()
 }
 if(n<412){
  const [l,b]=edges[n-385]||[720,0]
  g.beginPath();g.rect(0,0,l,1280);g.rect(l,b,720-l,1280-b);g.clip()
  if(p.monogram)paintEmblem(g,selectedLetters(),p.crestStyle,n)
  if(p.hashtag){g.globalAlpha=smooth((n-62)/23);line(p.tag.trim()||autoTag(),1112,34,'bold italic',267,'#a73e0d',162)}
 }else if(n>=441){
  const a=n<718
  const t=n-(a?p.offset:p.offset2)*30,fade=a?sat((717-n)/23):1
  function draw(start,duration,fn){let u=smooth((t-start)/(duration*100/p.speed));if(u<=0)return;g.save();g.globalAlpha=fade*u;g.translate(0,5*(1-u));fn();g.restore()}
  function row(k,start,y,sz=23,style='',w=503,color=p.ink){draw(start,10,()=>line(p[k],y,sz*p.body/100,style,w,color))}
  function name(k,start,y){
   let word=p[k],scale=p.size/100
   draw(start,16,()=>{
    if(word==='Jai'||word==='Ananya')script(g,word,360+(word==='Jai'?20:13)*scale,y,scale)
    else line(word,y-1,73*scale,'italic',428,p.accent)
   })
  }
  if(a){
   row('greeting',444,434);row('blessing',450,461);row('hosts',461,509,23,'bold')
   row('invite',467,534,23,'',510);name('first',476,612);row('aTitle',492,648)
   row('aFamily',497,674);row('and',503,699);row('aOther',509,725)
   row('join',519,768);name('second',528,837);row('bTitle',545,880)
   row('bFamily',550,906);row('bParent',558,942);row('bOther',564,968,23,'',446)
  }else{
   draw(719,13,()=>titleDate(g,p,line));row('ceremony',733,453,29,'bold')
   row('after',739,486,29);row('venue',754,549,30,'bold',486)
   draw(768,15,()=>{if(p.regards==='Warm Regards'&&p.accent===template.accent)g.drawImage(regards,240,600,240,60);else line(p.regards,641,47,'italic',420,p.accent)})
   let names=[p.r1,p.r2,p.r3,p.r4,p.r5].filter(x=>x.trim())
   names.forEach((word,i)=>draw(781+6*i,11,()=>line(word,748+30*(i-(names.length-1)/2),26*p.body/100,'',458)))
   row('message',822,887,23,'italic',490);row('last',828,913,23,'italic',503)
  }
 }
 g.restore()
}
function update(n){frame=Math.min(973,Math.max(n,0));if(!ready)return
 if(v.seeking)return;render(ctx,v,frame);$('scrub').value=frame
 $('stamp').textContent='00:'+String(Math.floor(frame/30)).padStart(2,'0')
 document.querySelectorAll('[data-n]').forEach((b,i)=>b.classList.toggle('on',i===(frame<412?0:frame<718?1:2)))
}
function seek(n){if(!ready||recording)return;v.pause();v.currentTime=n/30+.002;frame=n;update(n)}
function form(which,jump=true){
 tab=which;tabs.forEach((b,i)=>{b.classList.toggle('on',i===which);b.ariaPressed=i===which})
 panel.innerHTML='';panel.scrollTop=0
 const groups=[['The couple','Edit the names to update the initials and hashtag.'],['Family & hosts','Personalize the invitation in the order it appears.'],['The celebration','Set the date, schedule and venue.'],['Style & timing','Adjust the lettering, text reveals and music.']]
 const el=(type,parent,txt='',cls='')=>{let e=document.createElement(type);e.className=cls;e.textContent=txt;parent.append(e);return e}
 panel.classList.toggle('eventPanel',tab===2);el('h2',panel,groups[tab][0]);el('p',panel,groups[tab][1])
 function field(k,title,parent=panel,target=tab===2?900:630,type='text',args=[]){
  const label=el('label',parent),t=el('span',label,title),inp=el('input',label);inp.type=type;inp.id='field-'+k
  if(type==='checkbox'){inp.checked=project[k];label.prepend(inp)}
  else{inp.value=project[k];if(type==='text'){inp.maxLength=k==='letters'?40:120;inp.autocomplete='off'}}
  if(k==='tag'||k==='letters')inp.placeholder=k==='tag'?autoTag():autoLetters()
  if(type==='range'){[inp.min,inp.max,inp.step]=args;inp.value=project[k];inp.className='slider';t.textContent=title+' · '+project[k]+args[3]}
  function focus(){if(target!==null&&ready){let cur=frame<412?0:frame<718?1:2
    if(!v.paused||cur!==(target<412?0:target<718?1:2)||frame<100||(frame>379&&frame<598)||(frame>690&&frame<860))seek(target)
  }}
  inp.onfocus=focus
  if(k==='letters'){inp.autocapitalize='characters';inp.spellcheck=false;inp.onpaste=e=>{let pair=monograms.normalize(e.clipboardData.getData('text'));if(pair.length>=2){e.preventDefault();inp.value=pair;inp.dispatchEvent(new Event('input'))}}}
  inp.oninput=event=>{
   if(k==='letters'){
    if(event.isComposing)return
    const caret=inp.selectionStart, raw=inp.value
    inp.value=monograms.normalize(raw)
    const pos=monograms.normalize(raw.slice(0,caret)).length
    inp.setSelectionRange(pos,pos)
    if(inp.value){project.monogram=true;if($('field-monogram'))$('field-monogram').checked=true}
    if(frame<85||frame>373||!v.paused)seek(195)
   }
   project[k]=type==='checkbox'?inp.checked:type==='range'?+inp.value:inp.value
   if(type==='range')t.textContent=title+' · '+project[k]+args[3]
   if($('field-tag')){$('field-tag').placeholder=autoTag();$('field-letters').placeholder=autoLetters()}
   if(['first','second','letters'].includes(k))refreshStyles()
   persist();controls();update(frame)
  }
 }
 function group(title){let d=el('details',panel);el('summary',d,title);return d}
 if(tab===0){
  let r=el('div',panel,'','row');field('first','First name',r);field('second','Second name',r)
  field('invite','Invitation wording')
  el('h3',panel,'Opening scene')
  field('letters','Initials',panel,195);choices(panel);field('tag','Hashtag',panel,195)
  el('small',panel,'Clear the initials or hashtag to generate them from the names.')
  let d=group('More options');field('monogram','Show monogram',d,195,'checkbox');field('hashtag','Show hashtag',d,195,'checkbox');field('join','Word between names',d)
 }else if(tab===1){
  field('greeting','Opening line');field('blessing','Blessing');field('hosts','Hosted by')
  el('h3',panel,project.first||'First family');field('aTitle','Relationship');field('aFamily','Family names');field('and','Connecting word');field('aOther','Additional names')
  el('h3',panel,project.second||'Second family');field('bTitle','Relationship');field('bFamily','Family names');field('bParent','Relationship');field('bOther','Parents')
 }else if(tab===2){
  field('date','Event date')
  const dateBox=$('field-date'),label=dateBox.parentNode
  label.classList.add('dateBox')
  const cal=document.createElement('input')
  cal.type='date';cal.className='calendar';cal.setAttribute('aria-label','Choose event date')
  const hint=document.createElement('small')
  hint.id='dateHint';dateBox.setAttribute('aria-describedby','dateHint')
  label.after(hint);hint.before(cal)
  const syncDate=()=>{
   let parsed=eventDate(dateBox.value)
   cal.value=parsed?.iso||''
   hint.textContent=parsed?parsed.day+parsed.suffix.toLowerCase()+' '+parsed.month[0]+parsed.month.slice(1).toLowerCase()+' '+parsed.year:'Use day/month/year or enter your own wording.'
  }
  dateBox.addEventListener('input',syncDate)
  dateBox.onchange=()=>{let d=eventDate(dateBox.value);if(d){dateBox.value=d.label;dateBox.dispatchEvent(new Event('input'))}}
  cal.onchange=()=>{let d=eventDate(cal.value);if(d){dateBox.value=d.label;dateBox.dispatchEvent(new Event('input'));seek(900)}}
  syncDate()
  field('ceremony','Ceremony and time');field('after','Followed by');field('venue','Venue')
  let d=group('Warm regards');field('regards','Heading',d);for(let i=1;i<=5;i++)field('r'+i,'Name or family '+i,d)
  d=group('Closing message');field('message','First line',d);field('last','Second line',d)
 }else{
  let r=el('div',panel,'','row');field('accent','Names and date',r,630,'color');field('ink','Body text',r,630,'color')
  field('size','Name size',panel,630,'range',[75,106,1,'%']);field('body','Body size',panel,630,'range',[80,105,1,'%'])
  el('h3',panel,'Animation');field('speed','Text reveal speed',panel,null,'range',[60,170,5,'%'])
  field('offset','Invitation delay',panel,630,'range',[0,1.5,.1,' s']);field('offset2','Event delay',panel,900,'range',[0,1.5,.1,' s'])
  field('music','Include original music',panel,null,'checkbox')
  el('small',panel,'The illustrations and their motion are part of the background video. New names use matching italic lettering.')
  let d=group('Project settings');el('p',d,'Save a project file to move your edits to another device. Open it here to continue editing.')
  let reset=el('button',d,'Restore original sample','outline');reset.onclick=()=>{if(confirm('Replace your current edits with the Jai and Ananya sample?')){project={...template};persist();controls();form(0);update(frame)}}
 }
 if(jump)seek(which===2?900:630)
}
tabs.forEach((b,i)=>b.onclick=()=>form(i))
document.querySelectorAll('[data-n]').forEach((b,i)=>b.onclick=()=>{form([0,1,2][i],false);seek(+b.dataset.n)})
form(0,false);controls()
async function init(){
 await loadFilm()
 const media=new Promise((resolve,reject)=>{if(v.error)reject();else if(v.readyState>=2)resolve();else{v.addEventListener('loadeddata',resolve,{once:true});v.addEventListener('error',reject,{once:true})}})
 await Promise.all([media,crest.decode(),regards.decode(),document.fonts.load('bold 41px Figures','0123456789'),document.fonts.load('24px Figures','0123456789'),...['','italic ','bold ','italic bold '].map(s=>document.fonts.load(s+'24px Card'))])
 ready=true;refreshStyles();$('play').disabled=$('export').disabled=false;seek(tab===2?900:630)
 $('loading').hidden=true
}
init().catch(()=>{$('loading').textContent='Video unavailable. Reopen the editor in Chrome or Edge.'})
