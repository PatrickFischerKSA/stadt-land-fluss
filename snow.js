(()=>{
  const canvas=document.querySelector('#flakes')
  const button=document.querySelector('#snow')
  const ctx=canvas.getContext('2d')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let width,height,flakes,frame,previous=0,enabled=!reduced.matches
  try{
    if(localStorage.getItem('slf-snow')==='off') enabled=false
  }catch{}
  function resize(){
    width=innerWidth
    height=innerHeight
    const scale=Math.min(devicePixelRatio,2)
    canvas.width=width*scale
    canvas.height=height*scale
    ctx.setTransform(scale,0,0,scale,0,0)
    flakes=Array.from({length:Math.min(420,Math.ceil(width*height/3900))},()=>({
      x:Math.random()*width,y:Math.random()*height,r:.6+Math.random()**2*2.4,
      phase:Math.random()*6.28
    }))
    refresh()
  }
  function draw(now){
    const dt=Math.min(.06,(now-previous)/1000)
    previous=now
    ctx.clearRect(0,0,width,height)
    ctx.fillStyle='white'
    for(const f of flakes){
      f.y+=dt*(14+f.r*18)
      f.x+=dt*(6+Math.sin(now*.0015+f.phase)*13)
      if(f.y>height+4){f.y=-4;f.x=Math.random()*width}
      if(f.x>width+4) f.x=-4
      ctx.globalAlpha=.3+.18*f.r
      ctx.beginPath()
      ctx.arc(f.x,f.y,f.r,0,Math.PI*2)
      ctx.fill()
    }
    if(enabled && !document.hidden) frame=requestAnimationFrame(draw)
  }
  function refresh(){
    cancelAnimationFrame(frame)
    button.setAttribute('aria-pressed',String(enabled))
    button.title=enabled?'Schneefall anhalten':'Schneefall starten'
    previous=performance.now()
    draw(previous)
  }
  button.onclick=()=>{
    enabled=!enabled
    try{localStorage.setItem('slf-snow',enabled?'on':'off')}catch{}
    refresh()
  }
  reduced.addEventListener('change',()=>{if(reduced.matches){enabled=false;refresh()}})
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('resize',resize)
  resize()
})()
