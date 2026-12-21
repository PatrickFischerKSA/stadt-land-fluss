$('#online').onclick = () => {
  home.hidden=true
  game.hidden=false
  function screen(content){
    game.innerHTML='<div class="card">'+content+'</div><button id="exit">Raum verlassen</button>'
    $('#exit').onclick=()=>leave()
    scrollTo(0,0)
  }
  let peer,host,code,name,timeout,phase='setup',current,players=[],links=[],answers,accepted
  function leave(message){
    if(phase==='closed') return
    phase='closed'
    clearTimeout(timeout)
    peer?.destroy()
    reset()
    if(message) alert(message)
  }
  screen(`<h2>Online spielen</h2><label>Dein Spitzname<input id="nick" maxlength="16" placeholder="Name"></label>
    <p>${rounds} Runden · ${seconds} Sekunden</p>
    <button class="primary" id="create">Raum erstellen</button><p>oder</p>
    <input id="code" aria-label="Raumcode" placeholder="Raumcode" maxlength="6">
    <button id="join">Beitreten →</button><small>Direkte Verbindung über PeerJS. Teile den Code nur mit deinen Mitspielenden. Alle sehen Namen und Antworten.</small>`)
  $('#create').onclick=()=>connect(true)
  $('#join').onclick=()=>connect(false)
  function connect(owner){
    name=$('#nick').value.trim()
    if(!name) return $('#nick').focus()
    host=owner
    code=host?Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join(''):$('#code').value.trim().toUpperCase()
    if(!/^[A-Z0-9]{6}$/.test(code)) return $('#code').focus()
    phase='connecting'
    screen('<h2>Verbinde …</h2>')
    timeout=setTimeout(()=>leave('Keine Verbindung. Prüfe den Code und das Netzwerk.'),20000)
    const id='slf-ksa-'+code
    peer=new Peer(host?id:undefined)
    peer.on('error',e=>leave(e.type==='peer-unavailable'?'Raum nicht gefunden.':'Verbindungsfehler. Bitte erneut versuchen.'))
    peer.on('open',()=>{
      if(phase!=='connecting') return
      if(host){
        clearTimeout(timeout)
        phase='lobby'
        players=[{name,points:0}]
        lobby()
      }else attach(peer.connect(id,{reliable:true,metadata:{name}}))
    })
    peer.on('connection',link=>{
      if(!host || phase!=='lobby') return link.close()
      attach(link)
    })
  }
  function attach(link){
    link.on('error',()=>leave('Verbindung unterbrochen.'))
    link.on('open',()=>{
      if(host){
        const nick=String(link.metadata?.name||'').trim().slice(0,16)
        if(!nick || players.length>=8 || phase!=='lobby' || players.some(p=>p.name===nick)){
          link.send({type:'reject'})
          return
        }
        players.push({name:nick,points:0})
      }
      links.push(link)
      if(host) lobby()
    })
    link.on('close',()=>{
      const i=links.indexOf(link)
      if(i<0 || phase==='closed'||phase==='end') return
      if(host && phase==='lobby'){
        players.splice(i+1,1)
        links.splice(i,1)
        lobby()
      }else leave('Eine Verbindung wurde getrennt. Die Partie wurde beendet.')
    })
    link.on('data',msg=>{
      if(!links.includes(link) || phase==='closed') return
      if(host){
        if(msg?.type==='submit' && msg.round===round && phase==='play') collect(links.indexOf(link)+1,msg.values)
        return
      }
      clearTimeout(timeout)
      if(msg.type==='reject') return leave('Name vergeben, Raum voll oder Partie bereits gestartet.')
      if(msg.type==='lobby'){
        players=msg.players
        rounds=msg.rounds
        seconds=msg.seconds
        phase='lobby'
        lobby()
      }
      if(msg.type==='totals') players=msg.players
      if(msg.type==='start') startRound(msg.letter)
      if(msg.type==='review' && phase==='waiting'){
        answers=msg.answers
        accepted=msg.accepted
        results()
      }
      if(msg.type==='end'){
        players=msg.players
        end()
      }
    })
  }
  function send(msg){ for(const link of links) link.send(msg) }
  function lobby(){
    round=0
    if(host) send({type:'lobby',players,rounds,seconds})
    screen(`Raumcode<h2 id="roomcode">${code}</h2><p>${rounds} Runden · ${seconds} Sekunden</p>
      <p id="players">${players.map(p=>escapeText(p.name)).join(' · ')}</p>
      ${host&&players.length>1?'<button class="primary" id="launch">Partie starten</button>':'Warte auf '+(host?'Mitspielende':'den Start')+' …'}`)
    if($('#launch')) $('#launch').onclick=()=>{deck=[...words];next()}
  }
  function next(){
    const letter=deck.splice(Math.floor(Math.random()*deck.length),1)[0][0][0][0]
    send({type:'start',letter})
    startRound(letter)
  }
  function startRound(letter){
    phase='play'
    answers=players.map(()=>null)
    current=words.find(row=>row[0][0][0]===letter)
    play(current,(_,__,values)=>{
      if(!host) phase='waiting'
      screen('<h2>Abgegeben</h2><p>Warte auf die anderen …</p>')
      if(host) collect(0,values)
      else send({type:'submit',round,values})
    },leave)
    $('#stop').textContent='Antworten abgeben'
    if(host) timeout=setTimeout(()=>{
      answers.forEach((v,i)=>{if(!v && i) collect(i,categories.map(()=>''))})
    },seconds*1000+8000)
  }
  function collect(i,values){
    if(answers[i] || !Array.isArray(values) || values.length!==6 || values.some(v=>typeof v!=='string'||v.length>60)) return
    answers[i]=values
    if(answers.some(v=>!v)) return
    clearTimeout(timeout)
    accepted=answers.map(row=>row.map((a,j)=>current[j].some(w=>normalize(w)===normalize(a))))
    phase='review'
    results()
  }
  function results(){
    if(host) send({type:'review',answers,accepted})
    const scores=players.map(()=>0)
    const rows=categories.map((label,j)=>{
      const valid=answers.filter((_,i)=>accepted[i][j]).map(row=>normalize(row[j]))
      return '<h3>'+label+'</h3>'+answers.map((row,i)=>{
        const a=row[j]
        const points=!accepted[i][j]?0:valid.length===1?20:valid.filter(w=>w===normalize(a)).length>1?5:10
        scores[i]+=points
        const canEdit=host && normalize(a).startsWith(current[0][0][0].toLowerCase()) && /^\p{L}[\p{L} .’'-]*\p{L}$/u.test(a)
        return `<div class="bar"><span>${escapeText(players[i].name)} · ${escapeText(a)||'–'}</span>
          ${canEdit?'<button class="check" data-pos="'+i+','+j+'">'+(points?'Streichen':'Anerkennen')+'</button>':''}<b>+${points}</b></div>`
      }).join('')
    }).join('')
    game.innerHTML=`<div class="card"><h2>Runde ${round} · ${current[0][0][0]}</h2>${rows}
      <h3>Gesamtstand</h3>${ranking(scores)}
      ${host?'<button class="primary" id="advance">'+(round===rounds?'Endergebnis':'Nächste Runde')+'</button>':'<p>Die Spielleitung prüft die Antworten.</p>'}</div><button id="exit">Raum verlassen</button>`
    $('#exit').onclick=()=>leave()
    if(!host) return
    for(const b of game.querySelectorAll('.check')) b.onclick=()=>{
      const [i,j]=b.dataset.pos.split(',')
      accepted[i][j]=!accepted[i][j]
      results()
    }
    $('#advance').onclick=()=>{
      players.forEach((p,i)=>p.points+=scores[i])
      if(round===rounds){
        send({type:'end',players})
        end()
      }else {
        send({type:'totals',players})
        next()
      }
    }
  }
  function ranking(scores){
    return players.map((p,i)=>({...p,points:p.points+(scores?.[i]||0)})).sort((a,b)=>b.points-a.points)
      .map(p=>'<div class="bar"><span>'+escapeText(p.name)+'</span><b>'+p.points+' Punkte</b></div>').join('')
  }
  function end(){
    phase='end'
    screen('<h2>Endstand</h2>'+ranking())
  }
}
