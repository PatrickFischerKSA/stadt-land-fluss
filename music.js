const audio = $('audio')
const defaultSong=audio.src
const defaultTitle=$('#track').textContent
audio.volume=.25
let musicDB
function loadMusic(file){
  $("#removeTrack").hidden=false
  if(audio.src!==defaultSong) URL.revokeObjectURL(audio.src)
  audio.src=URL.createObjectURL(file)
  $('#track').textContent=file.name
}
function soundtrack(){
  if(audio.src && audio.paused && !audio.muted) audio.play().catch(()=>$('#track').textContent='Drücke auf Wiedergabe.')
}
$('#music').onclick=()=>$('#sound').showModal()
$('#start').addEventListener('click',soundtrack)
$('#online').addEventListener('click',soundtrack)
$('#file').onchange=()=>{
  const file=$('#file').files[0]
  if(!file) return
  loadMusic(file)
  soundtrack()
  if(musicDB){
    const tx=musicDB.transaction('music','readwrite')
    tx.objectStore('music').put(file,'track')
    tx.onabort=()=>$('#track').textContent='Nur für diese Sitzung gespeichert.'
  }
}
try{
  const request=indexedDB.open('slf-music',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('music')
  request.onsuccess=()=>{
    musicDB=request.result
    const read=musicDB.transaction('music').objectStore('music').get('track')
    read.onsuccess=()=>{if(read.result && audio.src===defaultSong && audio.paused) loadMusic(read.result)}
  }
}catch{}
$('#removeTrack').onclick=()=>{
  audio.pause()
  URL.revokeObjectURL(audio.src)
  audio.src=defaultSong
  audio.load()
  $('#file').value=''
  $('#track').textContent=defaultTitle
  soundtrack()
  $('#removeTrack').hidden=true
  musicDB?.transaction('music','readwrite').objectStore('music').delete('track')
}
