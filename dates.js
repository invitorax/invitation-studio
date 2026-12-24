const months='JANUARY FEBRUARY MARCH APRIL MAY JUNE JULY AUGUST SEPTEMBER OCTOBER NOVEMBER DECEMBER'.split(' ')
function daySuffix(n){
 if(n%100>=11&&n%100<=13)return 'TH'
 return ['TH','ST','ND','RD'][n%10]||'TH'
}
function eventDate(input){
 let raw=input.trim().toUpperCase().replace(/(\d)(ST|ND|RD|TH|ˢᵀ|ᴺᴰ|ᴿᴰ|ᵀᴴ)\b/gu,'$1').replace(/(\d)(ˢᵀ|ᴺᴰ|ᴿᴰ|ᵀᴴ)/gu,'$1')
 let s=raw.replace(/[,./-]+/g,' ').trim().split(/\s+/)
 if(s.length!==3)return null
 if(/^\d{4}$/.test(s[0]))s.reverse()
 if(/^[A-Z]/.test(s[0]))[s[0],s[1]]=[s[1],s[0]]
 let d=Number(s[0]),m=Number(s[1]),y=Number(s[2])
 if(!Number.isFinite(m))m=months.findIndex(x=>x===s[1]||x.slice(0,3)===s[1]||x==='SEPTEMBER'&&s[1]==='SEPT')+1
 if(![d,m,y].every(Number.isInteger)||m<1||m>12||d<1||y<1000||y>9999||new Date(Date.UTC(y,m,0)).getUTCDate()<d)return null
 return {day:String(d),suffix:daySuffix(d),month:months[m-1],year:String(y),iso:[y,('0'+m).slice(-2),('0'+d).slice(-2)].join('-'),label:d+' '+months[m-1]+' '+y}
}
function titleDate(g,p,line){
 const date=eventDate(p.date)
 if(!date){line(p.date.trim(),408,39*p.body/100,'bold',423,p.accent);return}
 const items=[[date.day,41,0,1.4,'Figures'],[date.suffix,21,-13,10,'Card'],[date.month,39,0,10,'Card'],[date.year,41,0,0,'Figures']]
 const parts=items.map(([word,size,y,gap,family])=>{
  const font='bold '+size+'px '+family+',Card,serif'
  g.font=font
  return {word,font,y,width:g.measureText(word).width+gap}
 })
 const width=parts.reduce((a,x)=>a+x.width,0),ratio=Math.min(418/width,p.body/100)
 g.save();g.translate(360,408);g.scale(ratio,ratio);g.fillStyle=p.accent;g.textAlign='left'
 let x=-width/2
 for(const part of parts){g.font=part.font;g.fillText(part.word,x,part.y);x+=part.width}
 g.restore()
}
