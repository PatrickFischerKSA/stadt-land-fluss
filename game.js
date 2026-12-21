const $ = selector => document.querySelector(selector)
const home = $('#home'), game = $('#game')
let duel, rounds, seconds, deck, round, total, rival, timer, key, best
const normalize = s => s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ß','ss').replace(/[. ’'-]/g,'')
const escapeText = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const pick = list => list[Math.floor(Math.random()*list.length)]
function settings(){
  duel = $('#mode button:last-child').ariaPressed === 'true'
  rounds = parseInt($('#rounds [aria-pressed=true]').textContent)
  seconds = parseInt($('#time [aria-pressed=true]').textContent)
  key = ['slf',duel,rounds,seconds].join('-')
  best = 0
  try { best = Number(localStorage.getItem(key)) || 0 } catch {}
  $('#record').textContent = '☆ Bestwert · '+best
}
for(const group of document.querySelectorAll('.options')){
  group.onclick = e => {
    if(e.target.tagName !== 'BUTTON') return
    for(const button of group.children) button.ariaPressed = String(button === e.target)
    settings()
  }
}
settings()
$('#help').onclick = () => $('dialog').showModal()
$('#start').onclick = () => {
  home.hidden = true
  game.hidden = false
  deck = [...words]
  round = total = rival = 0
  play()
}
function reset(){
  clearInterval(timer)
  game.hidden = true
  home.hidden = false
  settings()
  scrollTo(0,0)
}
function score(a,b){
  return 'Du · '+a+(duel?' &nbsp; Computer · '+b:' Punkte')
}
function play(shared,submit,leave){
  const [list] = shared ? [shared] : deck.splice(Math.floor(Math.random()*deck.length),1)
  const letter = list[0][0][0]
  round++
  game.innerHTML = `<div class="bar"><span>Runde ${round} / ${rounds}</span><span>${shared?"Online":score(total,rival)}</span></div>
  <div class="card"><b class="letter">${letter}</b><strong id="clock"></strong>
  <progress max="${seconds}"></progress>
  <div class="grid">${categories.map(name=>`<label>${name}<input maxlength="60" autocomplete="off" spellcheck="false" placeholder="${letter}…" enterkeyhint="next"></label>`).join('')}</div>
  <button class="primary" id="stop">Stopp & auswerten</button></div><button id="quit">Spiel beenden</button>`
  const fields = [...game.querySelectorAll('input')]
  const end = Date.now()+seconds*1000
  let done = false
  function finish(){
    if(done) return
    done = true
    clearInterval(timer)
    ;(submit || review)(list,letter,fields.map(f=>f.value.trim()))
  }
  function tick(){
    const left = Math.max(0,(end-Date.now())/1000)
    $('#clock').textContent = Math.ceil(left)+' Sekunden'
    $('progress').value = left
    if(!left) finish()
  }
  fields.forEach((input,i)=>{
    input.onbeforeinput = e => { if(Date.now()>=end){e.preventDefault(); finish()} }
    input.oninput = () => input.classList.toggle('bad',!!input.value.trim() && !normalize(input.value).startsWith(letter.toLowerCase()))
    input.onkeydown = e => {
      if(e.key==='Enter' && !e.isComposing){
        e.preventDefault()
        ;(fields[i+1] || $('#stop')).focus()
      }
    }
  })
  $('#stop').onclick = finish
  $('#quit').onclick = () => {if(confirm('Partie wirklich abbrechen?')) (leave || reset)()}
  timer = setInterval(tick,100)
  tick()
  scrollTo(0,0)
  fields[0].focus({preventScroll:true})
}
function review(list,letter,answers){
  const bot = list.map(cell=>duel && Math.random()<.77 ? pick(cell) : '')
  const known = answers.map((a,i)=>list[i].some(w=>normalize(w)===normalize(a)))
  const accepted = [...known]
  function draw(){
    let mine = 0, theirs = 0
    const rows = answers.map((answer,i)=>{
      const valid = accepted[i], other = bot[i]
      const same = valid && other && normalize(answer)===normalize(other)
      const a = valid ? (same?5:duel&&!other?20:10) : 0
      const b = other ? (same?5:valid?10:20) : 0
      mine+=a
      theirs+=b
      const eligible = normalize(answer).startsWith(letter.toLowerCase()) && /^\p{L}[\p{L} .’'-]*\p{L}$/u.test(answer)
      const check = !known[i] && eligible ? `<button class="check" data-index="${i}">${valid?'Zurücknehmen':'Anerkennen'}</button>` : ''
      return `<div class="result ${duel?'duel':''}"><b>${categories[i]}</b><div>${escapeText(answer)||'–'} · +${a} ${check}
        ${!valid?'<small>z. B. '+list[i][0]+'</small>':''}</div>${duel?'<div>'+(other||'–')+' · +'+b+'</div>':''}</div>`
    }).join('')
    game.innerHTML = `<div class="card"><h2>Runde ${round} · ${letter}</h2><p>${score(mine,theirs)}</p>${rows}
      <p>Gesamt · ${score(total+mine,rival+theirs)}</p>
      <button class="primary" id="next">${round===rounds?'Endergebnis':'Nächste Runde'} →</button></div>`
    for(const button of game.querySelectorAll('.check')){
      button.onclick = () => {
        const i = button.dataset.index
        accepted[i] = !accepted[i]
        draw()
      }
    }
    $('#next').onclick = () => {
      total+=mine
      rival+=theirs
      if(round<rounds) return play()
      const title = !duel?'Geschafft!':total===rival?'Unentschieden!':total>rival?'Gewonnen!':'Der Computer gewinnt'
      game.innerHTML = `<div class="card"><h2>${title}</h2><p>${rounds} Runden · ${seconds} Sekunden</p><b class="letter">${total}${duel?' : '+rival:''}</b><p>${duel?'Du · Computer':'von '+rounds*60+' Punkten'}</p>
        ${total>best?'<p>Neuer Bestwert!</p>':''}<button class="primary" id="again">Noch einmal</button><button id="menu">Zum Start</button></div>`
      if(total>best){
        $('#record').textContent = '☆ Bestwert · '+total
        try { localStorage.setItem(key,String(total)) } catch {}
      }
      $('#again').onclick = () => { settings(); $('#start').click() }
      $('#menu').onclick = reset
      scrollTo(0,0)
    }
  }
  draw()
  scrollTo(0,0)
}
