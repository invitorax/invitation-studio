const chars=s=>new TextEncoder().encode(s)
function int(n){return new Uint8Array([n>>>24,n>>>16,n>>>8,n])}
const read=(v,i)=>new DataView(v.buffer,v.byteOffset,v.length).getUint32(i)
function join(...xs){let n=0;for(let x of xs)n+=x.length;let v=new Uint8Array(n),p=0;for(let x of xs){v.set(x,p);p+=x.length}return v}
function box(type,...parts){const body=join(...parts);return join(int(8+body.length),chars(type),body)}
function split(v,offset=8){let out=[];while(offset+8<=v.length){let len=read(v,offset);if(len<8||offset+len>v.length)throw Error('Invalid media');let tag=String.fromCharCode(...v.slice(offset+4,offset+8));out.push([tag,v.subarray(offset,offset+len)]);offset+=len}return out}
const pick=(v,tag,offset=8)=>split(v,offset).find(a=>a[0]===tag)[1]
function initAVC(src){let b=pick(src,'moov',0);for(let k of ['trak','mdia','minf','stbl','stsd'])b=pick(b,k)
return pick(pick(b,'avc1',16),'avcC',86).subarray(8)}
function mp4(src,outputs,info,sound){
 const ftyp=pick(src,'ftyp',0),moov=pick(src,'moov',0)
 let cursor=ftyp.length+8,parts=[]
 const video=outputs.map((o,i)=>{let off=cursor;cursor+=o.data.length;parts.push(o.data);return [off,o.data.length,o.key]})
 const audio=sound?musicIndex.map(([pos,len])=>{let off=cursor;cursor+=len;parts.push(src.subarray(pos,pos+len));return [off,len,1]}):[]
 let ti=0
 function rebuild(type,v,t){
  const set=t===1?video:audio
  if(type==='trak'){t=++ti;if(t===2&&!sound)return new Uint8Array()}
  if(type==='avcC')return box('avcC',new Uint8Array(info))
  if(type==='stco')return box('stco',int(0),int(set.length),...set.map(s=>int(s[0])))
  if(type==='stsc')return box('stsc',int(0),int(1),int(1),int(1),int(1))
  if(type==='stsz')return box('stsz',int(0),int(0),int(set.length),...set.map(s=>int(s[1])))
  if(type==='stss'){const keys=set.map((s,i)=>s[2]?int(i+1):null).filter(Boolean);return box(type,int(0),int(keys.length),...keys)}
  if(type==='mvhd'&&!sound){let tmp=v.slice();tmp.set(int(Math.round(read(v,20)*framesIndex.length/FPS)),24);return tmp}
  if(['moov','trak','mdia','minf','stbl','stsd','avc1'].includes(type)){
   const at=type==='stsd'?16:type==='avc1'?86:8
   return box(type,v.subarray(8,at),...split(v,at).map(([a,b])=>rebuild(a,b,t)))
  }
  return v
 }
 return new Blob([ftyp,int(cursor-ftyp.length),chars('mdat'),...parts,rebuild('moov',moov,0)],{type:'video/mp4'})
}
const pauseFor=ms=>new Promise(r=>setTimeout(r,ms))
async function exportMP4(signal,report){
 const cfg={codec:'avc1.420028',width:1080,height:1920,bitrate:12500000,framerate:FPS,latencyMode:'realtime',avc:{format:'avc'}}
 if(!window.VideoEncoder||!window.VideoDecoder||!(await VideoEncoder.isConfigSupported(cfg)).supported)throw Error('H.264 encoder unavailable')
 const src=new Uint8Array(await (await fetch(v.currentSrc||v.src,{signal})).arrayBuffer())
 let info,fail,done=0,outputs=[],can=document.createElement('canvas');can.width=1080;can.height=1920
 const g=can.getContext('2d',{alpha:false})
 const encoder=new VideoEncoder({error:e=>fail=e,output(chunk,metadata){
  const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data)
  if(metadata?.decoderConfig?.description)info=metadata.decoderConfig.description
  outputs.push({key:chunk.type==='key',data})
 }})
 const decoder=new VideoDecoder({error:e=>fail=e,output(frame){
  try{
   let n=Math.round(frame.timestamp*FPS/1e6)
   if(signal.aborted||fail)return
   render(g,frame,n)
   const result=new VideoFrame(can,{timestamp:Math.round(n*1e6/FPS),duration:Math.round(1e6/FPS)})
   try{encoder.encode(result,{keyFrame:n%(2*FPS)===0})}finally{result.close()}
   done++;if(done%5===0)report(done/framesIndex.length)
  }catch(e){fail=e}finally{frame.close()}
 }})
 try{
  encoder.configure(cfg)
  decoder.configure({codec:'avc1.640028',description:initAVC(src),codedWidth:1080,codedHeight:1920})
  for(let i=0;i<framesIndex.length;i++){
   while(!fail&&!signal.aborted&&(i-done>12||encoder.encodeQueueSize>10))await pauseFor(5)
   signal.throwIfAborted();if(fail)throw fail
   const [off,len,key]=framesIndex[i]
   decoder.decode(new EncodedVideoChunk({type:key?'key':'delta',timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS),data:src.subarray(off,off+len)}))
  }
  await decoder.flush();await encoder.flush();signal.throwIfAborted()
  if(fail)throw fail
  if(outputs.length!==framesIndex.length||!info)throw Error('Incomplete export')
  return mp4(src,outputs,info,project.music)
 }finally{
  if(decoder.state!=='closed')decoder.close()
  if(encoder.state!=='closed')encoder.close()
 }
}
