function filename(){return [project.first,project.second].join('-').replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,90)+'-invitation'}
function download(blob,ext){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename()+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
$('save').onclick=()=>{download(new Blob([JSON.stringify({format:key,edits:project},null,2)],{type:'application/json'}),'.json');note('Reopen the saved project here with Open.')}
$('open').onclick=()=>$('file').click()
$('file').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(data.format!==key||!data.edits)throw Error()
 project=validated(data.edits);persist();controls();form(0);update(frame);note('Project opened.')}catch{note('Choose a project saved by this invitation editor.')}finally{e.target.value=''}}
async function realtime(signal,report){
 $('progressInfo').textContent='Recording in real time. Keep this tab visible until the video is ready.'
 let out=canvas.captureStream(FPS),audioContext,src,stream,rec
 try{
  await new Promise((resolve,reject)=>{v.addEventListener('seeked',resolve,{once:true});v.currentTime=0;signal.addEventListener('abort',reject,{once:true})})
  update(0)
  if(project.music){
   audioContext=new AudioContext()
   await audioContext.resume()
   const data=await audioContext.decodeAudioData(await (await fetch(v.currentSrc||v.src,{signal})).arrayBuffer())
   src=audioContext.createBufferSource();stream=audioContext.createMediaStreamDestination()
   src.buffer=data;src.connect(stream);out.addTrack(stream.stream.getAudioTracks()[0])
  }
  signal.throwIfAborted()
  const mime=['video/mp4;codecs=avc1.420028,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m))
  rec=new MediaRecorder(out,{mimeType:mime,videoBitsPerSecond:12500000})
  let arr=[]
  rec.ondataavailable=e=>{if(e.data.size)arr.push(e.data)}
  v.muted=true
  return await new Promise((resolve,reject)=>{
   let interval=setInterval(()=>report(v.currentTime/v.duration),150)
   const stop=()=>{clearInterval(interval);if(rec.state!=='inactive')rec.stop()}
   rec.onstop=()=>signal.aborted?reject(Error('Cancelled')):resolve(new Blob(arr,{type:rec.mimeType}))
   rec.onerror=e=>{reject(e.error);stop()}
   signal.addEventListener('abort',stop,{once:true})
   v.addEventListener('ended',stop,{once:true})
   rec.start();v.play().then(()=>src?.start()).catch(e=>{reject(e);stop()})
  })
 }finally{out.getTracks().forEach(t=>t.stop());if(audioContext)audioContext.close();v.pause();controls()}
}
$('export').onclick=async()=>{
 if(recording||!ready)return
 v.pause();let old=frame;recording=true
 const c=new AbortController(),dialog=$('progress')
 $('progressTitle').textContent='Exporting video';$('progressInfo').textContent='Keep this tab open until your video is ready.'
 $('result').hidden=true;$('cancel').textContent='Cancel';$('cancel').onclick=()=>{c.abort();dialog.close()}
 dialog.oncancel=()=>c.abort()
 function report(p){document.querySelector('progress').value=p;$('percent').textContent=Math.floor(p*100)+'%'}
 report(0);dialog.showModal()
 try{
  let blob
  try{blob=await exportMP4(c.signal,report)}catch(err){c.signal.throwIfAborted();report(0);blob=await realtime(c.signal,report)}
  c.signal.throwIfAborted()
  if(!blob.size)throw Error('Empty video')
  let ext=blob.type.includes('mp4')?'mp4':'webm'
  if(loadedUrl)URL.revokeObjectURL(loadedUrl)
  loadedUrl=URL.createObjectURL(blob);let a=$('result')
  a.href=loadedUrl;a.download=filename()+'.'+ext;a.hidden=false;a.textContent='Download '+ext.toUpperCase()
  $('progressTitle').textContent='Your video is ready';$('progressInfo').textContent='1080 × 1920  ·  '+ext.toUpperCase()+'  ·  '+(blob.size/1048576).toFixed(1)+' MB';report(1)
 }catch(e){if(!c.signal.aborted){$('progressTitle').textContent='Export unavailable';$('progressInfo').textContent='Open the editor in a current version of desktop Chrome or Edge and try again.'}}
 finally{recording=false;seek(old);$('cancel').textContent='Close';$('cancel').onclick=()=>dialog.close()}
}
try{
 const imported=sessionStorage.getItem('import.'+key)
 if(imported){
  sessionStorage.removeItem('import.'+key)
  project=validated(JSON.parse(imported));persist();controls();form(0);update(frame);note('Project opened.')
 }
}catch{}
