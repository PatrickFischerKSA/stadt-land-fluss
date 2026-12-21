(()=>{
  const sleigh=document.querySelector('#sleigh')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let timer,flight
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
    flight.onfinish=()=>{
      flight=null
      schedule(35000+Math.random()*35000)
    }
  }
  function restart(){
    flight?.cancel()
    flight=null
    schedule(4500)
  }
  reduced.addEventListener('change',restart)
  document.addEventListener('visibilitychange',()=>{
    if(!flight) schedule(15000+Math.random()*20000)
    else if(document.hidden) flight.pause()
    else flight.play()
  })
  restart()
})()
