const $=id=>document.getElementById(id),v=$('film'),canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:false}),panel=$('panel')
const shapes={folder:'M3 19V5h7l2 3h9v11H3ZM3 11h18',save:'M4 3h12l4 4v14H4ZM8 3v6h8V3M8 20v-7h8v7',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',play:'M6 4l13 8-13 8Z',pause:'M8 5v14m8-14v14',full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',mute:'M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6'}
function icon(k){return '<svg width="19" height="19" viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='pause'?3.5:1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+shapes[k]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
function note(s){$('note').textContent=s;$('note').hidden=false;clearTimeout(notif);notif=setTimeout(()=>$('note').hidden=true,3800)}
function persist(){try{localStorage.setItem(key,JSON.stringify(project));$('status').textContent='Saved on this device'}catch{$('status').textContent='Use Save project to keep edits'}}
function controls(){
 $('play').innerHTML=icon(v.paused?'play':'pause');$('play').ariaLabel=v.paused?'Play':'Pause'
 v.muted=!project.music;$('sound').innerHTML=icon(project.music?'sound':'mute');$('sound').ariaLabel=project.music?'Mute music':'Enable music'
}
$('play').onclick=()=>{if(v.paused){if(v.ended||frame>=framesIndex.length-2)v.currentTime=0;v.play().catch(()=>note('Press play to start.'))}else v.pause()}
$('sound').onclick=()=>{project.music=!project.music;persist();controls();if($('field-music'))$('field-music').checked=project.music}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():!$('preview').requestFullscreen?note('Full screen is unavailable here.'):$('preview').requestFullscreen().catch(()=>note('Full screen is unavailable here.'))
$('scrub').oninput=e=>seek(+e.target.value)
v.onplay=v.onpause=v.onended=controls;v.onseeked=()=>update(Math.floor(v.currentTime*FPS+.01))
function tick(_,meta){if(!v.paused)update(Math.round(meta.mediaTime*FPS));v.requestVideoFrameCallback(tick)}
if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(tick)
else {function loop(){if(!v.paused)update(Math.floor(v.currentTime*FPS));requestAnimationFrame(loop)}loop()}
const tabs=[...document.querySelectorAll('nav button')]
// A local blob provides frame-accurate seeks on hosts that only serve whole files.
async function loadFilm(){
 const response=await fetch(v.dataset.src)
 if(!response.ok)throw Error('Cannot load video')
 const data=await response.blob()
 if(!data.size)throw Error('Empty video')
 v.src=URL.createObjectURL(data.slice(0,data.size,'video/mp4'))
 v.load()
}
