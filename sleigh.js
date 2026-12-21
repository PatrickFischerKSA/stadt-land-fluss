(()=>{
  const sleigh=document.querySelector('#sleigh')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let timer,flight
  const music=document.querySelector('audio')
  let context,volume,pan,beat,clips
  // Short, slightly detuned clusters of metallic partials for each shake.
  function shake(pitch){
    const clip=context.createBuffer(1,Math.ceil(context.sampleRate*.46),context.sampleRate)
    const samples=clip.getChannelData(0)
    for(const frequency of [1590,2110,2640,3430]){
      const offset=Math.floor(Math.random()*.042*context.sampleRate)
      const base=frequency*pitch*(.98+Math.random()*.04)
      for(let i=offset;i<samples.length;i++){
        const t=(i-offset)/context.sampleRate
        const phase=2*Math.PI*t*base
        const metal=Math.sin(phase)+.64*Math.sin(phase*1.51)+.32*Math.sin(phase*2.32)
        const attack=(Math.random()-.5)*Math.exp(-170*t)
        samples[i]+=.105*(1-Math.exp(-1700*t))*(metal*Math.exp(-17*t)+attack)
      }
    }
    return clip
  }
  function ready(){
    if(!window.AudioContext) return
    if(!context){
      context=new AudioContext()
      volume=context.createGain()
      volume.gain.value=0
      pan=context.createStereoPanner()
      volume.connect(pan).connect(context.destination)
      clips=[1,.96,1.04,.99].map(shake)
    }
    if(context.state==='suspended') context.resume().catch(()=>{})
  }
  function level(){
    if(!volume) return
    const t=flight?.effect.getComputedTiming().progress ?? 0
    const audible=!document.hidden && !music.paused && !music.muted
    const gain=audible ? music.volume*.36*Math.sin(Math.PI*t)**2 : 0
    volume.gain.setTargetAtTime(gain,context.currentTime,.035)
    pan.pan.setTargetAtTime(t*1.4-.7,context.currentTime,.09)
  }
  function ring(){
    level()
    if(!flight || document.hidden || music.paused || music.muted || context?.state!=='running') return
    const start=context.currentTime
    for(const [delay,strength] of [[0,1],[.084,.42],[.238,.7]]){
      const note=context.createBufferSource()
      note.buffer=clips[Math.floor(Math.random()*clips.length)]
      const accent=context.createGain()
      accent.gain.value=strength
      note.connect(accent).connect(volume)
      note.start(start+delay)
    }
  }
  function silence(){
    clearInterval(beat)
    level()
  }
  for(const event of ['click','keydown','touchend']){
    document.addEventListener(event,ready,{capture:true,once:true})
  }
  music.addEventListener('playing',ready)
  music.addEventListener('pause',level)
  music.addEventListener('volumechange',level)
  if(!music.paused) ready()
  function schedule(delay){
    clearTimeout(timer)
    if(!reduced.matches && !document.hidden) timer=setTimeout(cross,delay)
  }
  function cross(){
    const distance=innerWidth+sleigh.offsetWidth
    flight=sleigh.animate(Array.from({length:41},(_,i)=>{
      const t=i/40
      const y=5*Math.sin(t*Math.PI*4)-8*Math.sin(t*Math.PI)
      return {transform:`translate(${distance*t}px,${y}px) rotate(${2*Math.cos(t*Math.PI*4)}deg)`}
    }),{duration:Math.min(16000,6800+innerWidth*4)})
    beat=setInterval(ring,470)
    flight.onfinish=()=>{
      flight=null
      silence()
      schedule(35000+Math.random()*35000)
    }
  }
  function restart(){
    flight?.cancel()
    flight=null
    silence()
    schedule(4500)
  }
  reduced.addEventListener('change',restart)
  document.addEventListener('visibilitychange',()=>{
    if(!flight) schedule(15000+Math.random()*20000)
    else if(document.hidden) flight.pause()
    else flight.play()
    level()
  })
  restart()
})()
