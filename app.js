'use strict';
const $=s=>document.querySelector(s);
const {library,presets,fields,count,min,max,valid,pad,fmt,mmss,plan,locate,elapsed,encode,decode}=Ritmo;
const paths={
  pencil:'M14 5l5 5M4 15 16.5 2.5a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L9 20l-6 1z',
  lock:"M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  timer:'M9 2h6M12 6V3M19 7l2-2M12 9v5l3 1M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
  watch:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
  history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l3 2',
  sound:'M11 4 5 9H2v6h3l6 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14',
  mute:'M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6',
  settings:'M10 2h4l.7 2.4 2.1 1.2 2.5-.5 2 3.6-1.7 1.9v2.8l1.7 1.9-2 3.6-2.5-.5-2.1 1.2L14 22h-4l-.7-2.4-2.1-1.2-2.5.5-2-3.6 1.7-1.9v-2.8L2.7 8.7l2-3.6 2.5.5 2.1-1.2zM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 1 0 7 0',
  reset:'M3 10a9 9 0 1 1 1 7M3 4v6h6',play:'M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21q-2 1-2-1z',
  pause:'M6 4h4v16H6zM15 4h4v16h-4z',skip:'M5 5l10 7-10 7zM19 5v14',flag:'M5 22V4c4-5 10 4 15-1v11c-5 5-11-4-15 1',
  save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1zM9 10h6m-3-3v6',
  chevron:'M6 9l6 6 6-6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17h7m-3.5-3.5v7',
  close:'M6 6l12 12M18 6 6 18',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  flame:'M12 2c0 6-8 8-8 13a8 8 0 0 0 16 0c0-3-1-5-3-7l-2 4c1-5-1-8-3-10z',
  bolt:'M13.5 2 3 14h8l-.5 8L21 10h-8z',moon:'M20.8 14A9 9 0 0 1 10 3.2 9.5 9.5 0 1 0 20.8 14z',
  repeat:'M17 2l4 4-4 4M21 6H7a4 4 0 0 0-4 4v1m4 11-4-4 4-4M3 18h14a4 4 0 0 0 4-4v-1',
  layers:'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
  coffee:'M3 8h14v7a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 9h2a3 3 0 0 1 0 6h-2M6 2v2m4-2v2m4-2v2',
  copy:'M9 9h12v12H9zM15 5V3H3v12h2',check:'M4 12l5 5L20 6',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7'
};
function icon(k,size=21){
  return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','skip','pause'].includes(k)?'currentColor':'none')+'"><path d="'+paths[k]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
$('#ticks').innerHTML=Array.from({length:120},(_,i)=>'<path transform="rotate('+i*3+' 200 200)" d="M200 26v'+(i%5?6:12)+'" stroke="'+(i%5?'#494d50':'#909492')+'" stroke-width="'+(i%5?1.25:2)+'"/>').join('');
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let notice;
function toast(msg){
  clearTimeout(notice);$('#toast').textContent=msg;
  notice=setTimeout(()=>$('#toast').textContent='',3100);
}
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('ritmo:'+key))??fallback}catch{return fallback}
}
function store(key,value){
  try{localStorage.setItem('ritmo:'+key,JSON.stringify(value));return true}
  catch{toast('Sem espaço para salvar neste navegador.');return false}
}
const dialog=$('dialog'),sheet=$('#sheet');
function modal(title,html){
  $('#modalTitle').textContent=title;sheet.innerHTML=html;
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function closeSheet(){dialog.close()}
$('#close').onclick=closeSheet;
dialog.onclick=e=>{if(e.target===dialog){
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet();
}};
function confirmSheet(title,msg,label,action){
  modal(title,'<p>'+msg+'</p><button class="primary" id="confirm">'+label+'</button><button class="link" style="width:100%;margin-top:8px" id="cancel">Cancelar</button>');
  $('#confirm').onclick=()=>{closeSheet();action()};$('#cancel').onclick=closeSheet;
}
const fresh=()=>({running:false,offset:0,since:0,started:false,laps:[],skipped:0,done:false});
let saved=library.collection(read('workouts',null),read('saved',[])),log=read('log',[]);
let cfg=library.currentPlan(saved,read('config',null));
let run=read('timer',fresh()),watch=read('watch',fresh());
const prefs=read('settings',{sound:true,voice:false,wake:true,pulse:false});
const query=new URLSearchParams(location.search);
let tab=query.get('modo')==='cronometro'?'watch':'timer';
const shortcut=query.get('treino');
const requested=decode(query.get('config')||'')||saved.find(p=>p.id===shortcut);
if(valid(requested)&&(!run.started||run.done)){
  cfg=library.currentPlan(saved,requested);run=fresh();store('timer',run);store('config',cfg);
}else if(valid(requested)&&encode(requested)!==encode(cfg))toast('Encerre o treino atual para trocar de treino.');
else if(shortcut&&!requested)toast('Esse treino não está mais na lista deste aparelho.');
if(query.has('treino')||query.has('config')){
  const clean=new URL(location.href);
  clean.searchParams.delete('treino');clean.searchParams.delete('config');
  history.replaceState(null,'',clean);
}
let steps=plan(cfg),total=steps.at(-1).end;
let sound,lock,locking=false;
const active=()=>run.running||watch.running;
async function wake(){
  if(!active()||!prefs.wake||document.hidden){lock?.release().catch(()=>{});lock=null;return}
  if(!navigator.wakeLock||lock||locking)return;
  locking=true;
  try{
    const token=await navigator.wakeLock.request('screen');
    lock=token;
    token.addEventListener('release',()=>{if(lock===token)lock=null});
    if(!active()||!prefs.wake)wake();
  }catch{}finally{locking=false}
}
// A faixa é gerada no aparelho e entregue ao reprodutor como um único MP3.
// O relógio continua independente de interrupções de áudio ou de setInterval.
let music=null,trial=null;
const useTrack=()=>prefs.sound&&prefs.track!==false;
function dispose(player){
  if(!player)return;
  player.onpause=player.onended=player.onerror=null;
  player.pause();
  URL.revokeObjectURL(player.src);
  player.removeAttribute('src');player.load();
}
function stopTrack(){const player=music;music=null;dispose(player)}
function stopTrial(){const p=trial;trial=null;dispose(p)}
function makePlayer(list,offset,title){
  const player=new Audio();
  player.preload='auto';
  player.title=title;
  player.setAttribute('playsinline','');
  player.src=URL.createObjectURL(Alertas.audio(list,offset));
  try{
    if(navigator.audioSession)navigator.audioSession.type='playback';
    if(navigator.mediaSession&&window.MediaMetadata){
      navigator.mediaSession.metadata=new MediaMetadata({title,artist:'Ritmo',artwork:[{src:new URL('./icon-512.png?v=5',location.href).href,sizes:'512x512',type:'image/png'}]});
    }
  }catch{}
  return player;
}
function syncTrack(offset=elapsed(run,Date.now())){
  stopTrack();
  if(!run.running||!useTrack())return;

  if(total-offset>Alertas.maxTime){unlock();toast('Acima de 4 horas, mantenha o Ritmo visível para ouvir os sons.');return}
  if(offset>=total)return;
  let p;
  const fail=()=>{
    if(music!==p)return;
    stopTrack();
    if(prefs.sound)unlock();
    toast('Áudio interrompido. Pause e continue o treino para reativar os sons.');
  };
  try{
    p=makePlayer(steps,offset,cfg.name);
    music=p;
    p.onerror=fail;
    p.onpause=()=>{if(!p.ended&&run.running)fail()};
    p.onended=()=>{if(music===p){tick();stopTrack()}};
    p.play().catch(fail);
  }catch{stopTrack();unlock();toast('Não foi possível iniciar a faixa. Mantenha o app visível.')}
}
function refreshAudio(){
  if(run.running)syncTrack();
  else if(!prefs.sound)stopTrack();
  if(prefs.sound&&!music)unlock();
}
function testTrack(){
  const button=$('#trial'),note=$('#trialNote');
  if(trial){stopTrial();button.textContent='Testar por 15 segundos';note.textContent='Teste interrompido.';return}
  const preview=plan({...presets[0],prep:5,work:5,rest:0,rounds:1,cycles:2,gap:0});
  preview[2].key='rest';
  const finishTrial=msg=>{
    stopTrial();
    button.textContent='Testar por 15 segundos';
    note.textContent=msg;
  };
  try{
    const p=makePlayer(preview,0,'Teste de alertas');
    trial=p;
    const failed=()=>{if(trial===p)finishTrial('O áudio foi interrompido. Experimente os avisos do Scriptable.')};
    p.onended=()=>finishTrial('Teste encerrado. Se faltou algum aviso, experimente o Scriptable abaixo.');
    p.onerror=failed;
    p.onpause=()=>{if(!p.ended)failed()};
    button.textContent='Interromper teste';
    note.textContent='Bloqueie a tela agora. Ouça a subida em 5 s, a descida em 10 s e o toque final em 15 s.';
    p.play().catch(failed);
  }catch{finishTrial('Áudio indisponível. Experimente os avisos do Scriptable.')}
}
dialog.addEventListener('close',stopTrial);
function copyScript(selector,file){
  const button=$(selector);
  const source=fetch(file).then(r=>r.ok?r.text():'').catch(()=>'');
  button.onclick=async()=>{
    try{
      if(!window.ClipboardItem)throw new Error();
      const data=source.then(s=>{if(!s)throw new Error();return new Blob([s],{type:'text/plain'})});
      await navigator.clipboard.write([new ClipboardItem({'text/plain':data})]);
      button.textContent='Código copiado';
    }catch{
      const code=await source;
      if(!code){button.textContent='Reconecte e tente novamente';return}
      stopTrial();
      modal('Copiar código','<p>Selecione todo o texto e toque em Copiar.</p><textarea aria-label="Código do script" readonly></textarea>');
      const area=sheet.querySelector('textarea');area.value=code;area.select();
    }
  };
}
function lockOptions(){
  const busy=run.started&&!run.done;
  const supported=total<=Alertas.maxTime;
  const trackLabel=supported?'Bipes com a tela bloqueada':'Faixa disponível até 4 horas';
  modal('Tela bloqueada',
    '<label class="options">'+trackLabel+'<input id="track" type="checkbox" '+(useTrack()&&supported?'checked ':'')+(supported?'':'disabled')+'></label>'+
    '<p>Ao iniciar, o Ritmo reproduz todos os bipes em uma faixa de áudio. Ajuste o volume de mídia. O iOS pode interromper a faixa caso outro app assuma o áudio. A voz requer a tela ativa.</p>'+
    (busy?'<p>Encerre o treino antes de testar ou usar o Scriptable.</p>':
    '<button id="trial" class="primary">Testar por 15 segundos</button><small id="trialNote" role="status">Toque e bloqueie a tela. Há sinais aos 5, 10 e 15 segundos. O teste usa o volume de mídia.</small>')+
    '<h3>Notificações pelo iPhone</h3><p>Se a faixa parar, use o <a href="https://apps.apple.com/br/app/scriptable/id1405459188" target="_blank" rel="noopener">Scriptable</a>. Os avisos são agendados no iPhone e independem do navegador.</p>'+
    '<details id="setup"><summary>Configurar pela primeira vez</summary><p>Instale o Scriptable. Copie o código e cole em um novo script com o nome exato <b>RitmoAlertas</b>. Salve e retorne aqui.</p><button class="link" id="copySchedule">Copiar código dos alertas</button><p>Ao agendar, permita notificações, sons e exibição na tela bloqueada. Desative o silencioso e verifique o Foco. Se a primeira permissão demorar, agende outra vez.</p></details>'+
    '<div class="summary"><span class="workTitle">'+esc(cfg.name)+'</span><b>'+fmt(total/1000)+'</b></div>'+
    (busy?'':steps.length>=60?'<p>Reduza para até 60 avisos, incluindo o final.</p>':
    '<a class="primary actionLink" id="schedule" href="'+Alertas.link(cfg)+'">Agendar no Scriptable</a>')+
    '<small>Confirme no Scriptable e bloqueie a tela. O primeiro aviso sai em cerca de 10 s. Este modo funciona separado do timer, sem pausa nem histórico. Para interromper, cancele os avisos abaixo.</small>'+
    '<a class="link actionLink" href="scriptable:///run/RitmoAlertas">Cancelar avisos no Scriptable</a>');
  $('#track').onchange=e=>{
    prefs.track=e.target.checked;
    if(prefs.track)prefs.sound=true;
    store('settings',prefs);soundIcon();refreshAudio();
  };
  if($('#trial'))$('#trial').onclick=testTrack;
  copyScript('#copySchedule','./RitmoAlertas.js');
  sheet.querySelectorAll('a').forEach(a=>a.addEventListener('click',stopTrial));
}
$('#locked').onclick=lockOptions;


function unlock(){
  try{sound??=new (window.AudioContext||window.webkitAudioContext)();sound.resume().catch(()=>{})}catch{}
}
function beep(hz=920,duration=.16,delay=0){
  if(music||!prefs.sound||!sound||sound.state!=='running')return;
  const t=sound.currentTime+delay,o=sound.createOscillator(),gain=sound.createGain();
  o.frequency.value=hz;gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.29,t+.01);
  gain.gain.exponentialRampToValueAtTime(.001,t+duration);
  o.connect(gain).connect(sound.destination);o.start(t);o.stop(t+duration+.03);
}
function announce(label,done=false){
  beep(1050,.32);if(done){beep(1260,.3,.21);beep(1480,.42,.42)}
  if(prefs.pulse&&!document.hidden){document.body.classList.add('pulse');setTimeout(()=>document.body.classList.remove('pulse'),300)}
  if(!document.hidden&&prefs.sound&&prefs.voice&&window.speechSynthesis){
    speechSynthesis.cancel();
    const speech=new SpeechSynthesisUtterance(label);speech.lang='pt-BR';speechSynthesis.speak(speech);
  }
}
function soundIcon(){
  $('#sound').innerHTML=icon(prefs.sound?'sound':'mute');
  $('#sound').setAttribute('aria-label',prefs.sound?'Silenciar':'Ativar som');
}
$('#sound').onclick=()=>{
  prefs.sound=!prefs.sound;store('settings',prefs);soundIcon();
  refreshAudio();
  if(prefs.sound&&!run.running){unlock();beep()}else if(!prefs.sound)window.speechSynthesis?.cancel();
};
function settings(){
  const items=[['sound','Avisos sonoros'],['voice','Voz em português'],['wake','Manter a tela ligada'],['pulse','Pulso visual ao mudar de fase']];
  modal('Ajustes',items.map(([k,label])=>'<label class="options">'+label+'<input type="checkbox" data-pref="'+k+'" '+(prefs[k]?'checked':'')+'></label>').join('')+
  '<button class="item" id="lockSettings">Tela bloqueada<span>Configurar</span></button><button class="link" id="testSound">Testar avisos</button><button class="primary" id="install">Instalar e configurar widgets</button>');
  sheet.querySelectorAll('input').forEach(el=>el.onchange=()=>{
    prefs[el.dataset.pref]=el.checked;
    if(el.dataset.pref==='voice'&&el.checked)prefs.sound=true;
    if(!prefs.voice||!prefs.sound)window.speechSynthesis?.cancel();
    sheet.querySelector('[data-pref="sound"]').checked=prefs.sound;
    store('settings',prefs);soundIcon();wake();
    if(['sound','voice'].includes(el.dataset.pref))refreshAudio();
  });
  $('#lockSettings').onclick=lockOptions;
  $('#testSound').onclick=()=>{
    if(run.running){$('#testSound').textContent='Pause o timer para testar';return}
    unlock();
    if(!prefs.sound){$('#testSound').textContent='Ative os avisos sonoros';return}
    $('#testSound').textContent='Testar avisos';setTimeout(()=>announce('Exercício'),80);
  };
  $('#install').onclick=quick;
}
$('#settings').onclick=settings;
function quick(){
  const base=new URL('./',location.href);
  const links=[[cfg.name,'?config='+encodeURIComponent(encode(cfg))],['Cronômetro','?modo=cronometro']];
  for(const p of saved)if(['hiit','tabata','circuito','contagem'].includes(p.id)&&p.id!==cfg.id)links.push([p.name,'?config='+encodeURIComponent(encode(p))]);
  modal('Acesso rápido','<h3>Instalar no iPhone</h3><p>Abra o Ritmo no Safari. Toque em Compartilhar, em Adicionar à Tela de Início e ative Abrir como App da Web. Toque em Adicionar.</p><h3>Widget do Atalhos</h3><p>Copie um link abaixo. No app Atalhos, toque em +, adicione a ação Abrir URLs e cole o link. Salve o atalho com um nome.</p><p>Na Tela de Início, mantenha o fundo pressionado. Toque em Editar, Adicionar Widget e escolha Atalhos. Edite o widget e selecione seu atalho. Ele abre o modo escolhido no navegador. Toque em Iniciar para começar.</p>'+
  links.map(([name],i)=>'<button class="item" data-copy="'+i+'"><span><strong>'+esc(name)+'</strong><small>'+(i?'Copiar link':'Treino atual · copiar link')+'</small></span>'+icon('copy')+'</button>').join('')+
  '<h3>Widget do Ritmo com Scriptable</h3><p>Para ter quatro botões, instale o <a href="https://apps.apple.com/br/app/scriptable/id1405459188" target="_blank" rel="noopener">Scriptable</a>. Copie o código, crie um script chamado Ritmo, cole e execute para ver a prévia. Adicione o widget médio do Scriptable à Tela de Início e selecione Ritmo.</p><button class="link" id="widgetCopy">Copiar código do widget</button><p>O tamanho pequeno abre o timer. Para trocar, use o parâmetro HIIT, Tabata ou Cronômetro. Esses widgets abrem o navegador e não mostram a contagem ao vivo.</p>'+
  '<h3>Android</h3><p>No menu do Chrome, escolha Instalar app ou Adicionar à tela inicial. Em aparelhos compatíveis, pressione o ícone do Ritmo para ver os atalhos.</p><small>Os dados são locais. O navegador e o app instalado podem ter históricos separados. O link do treino inclui o nome e os tempos.</small>');
  copyScript('#widgetCopy','./widget.js');
  sheet.querySelectorAll('[data-copy]').forEach(el=>el.onclick=async()=>{
    const url=new URL(links[+el.dataset.copy][1],base).href;
    try{await navigator.clipboard.writeText(url);el.querySelector('small').textContent='Link copiado'}
    catch{modal('Copiar link','<input aria-label="Link do treino" readonly value="'+esc(url)+'">');sheet.querySelector('input').select()}
  });
}
$('#quick').onclick=quick;
function refreshPlan(){
  steps=plan(cfg);total=steps.at(-1).end;store('config',cfg);
}
function choosePlan(p){
  cfg={...p};run=fresh();store('timer',run);refreshPlan();tab='timer';closeSheet();render();
}
function persistList(next){
  if(!store('workouts',next)){
    closeSheet();
    return false;
  }
  saved=next;
  return true;
}
function choose(){
  const list=saved;
  const rows=list.map((p,i)=>{
    const title=esc(p.name);
    const time=fmt(plan(p).at(-1).end/1000);
    return '<div class="planRow"><button class="item" data-pick="'+i+'"><span><strong>'+title+'</strong><small>'+p.rounds+' × '+mmss(p.work)+' · '+p.cycles+(p.cycles===1?' ciclo':' ciclos')+' · '+time+'</small></span></button>'+
      '<button class="icon pencil" aria-label="Editar treino '+title+'" data-edit="'+i+'">'+icon('pencil',19)+'</button>'+
      '<button class="icon danger" aria-label="Excluir treino '+title+'" data-del="'+i+'">'+icon('trash',19)+'</button></div>';
  }).join('');
  modal('Meus treinos',(rows||'<p>Você ainda não tem treinos salvos.</p>')+
    '<button class="primary" id="new">Novo treino</button>'+
    (library.missing(list).length?'<button class="link" id="restore">Restaurar treinos originais excluídos</button>':''));
  sheet.querySelectorAll('[data-pick]').forEach(el=>el.onclick=()=>choosePlan(list[+el.dataset.pick]));
  sheet.querySelectorAll('[data-edit]').forEach(el=>el.onclick=()=>editPlan(list[+el.dataset.edit]));
  sheet.querySelectorAll('[data-del]').forEach(el=>el.onclick=()=>{
    const p=list[+el.dataset.del];
    confirmSheet('Excluir treino?','O treino <b>'+esc(p.name)+'</b> sairá da lista neste aparelho. Seu histórico será mantido.','Excluir',()=>{
      const result=library.removePlan(saved,cfg,p.id);
      if(!persistList(result.list))return;
      if(cfg.id===p.id)choosePlan(result.current);
      choose();
    });
    $('#cancel').onclick=choose;
  });
  if($('#restore'))$('#restore').onclick=()=>{
    if(persistList([...saved,...library.missing(saved)]))choose();
  };
  $('#new').onclick=newPlan;
}
function editPlan(p){
  const input=(k,label,value,lo,hi)=>'<input type="number" name="'+k+'" aria-label="'+label+'" inputmode="numeric" value="'+value+'" min="'+lo+'" max="'+hi+'" required>';
  const rows=Object.keys(fields).map(k=>{
    const [label,sym,color]=fields[k];
    const values=count(k)?input(k,label,p[k],1,99):
      input(k+'Min',label+' em minutos',pad(Math.floor(p[k]/60)),0,99)+'<b>:</b>'+input(k+'Sec',label+' em segundos',pad(p[k]%60),0,59);
    return '<div class="planField" data-field="'+k+'"><span class="metric"><span style="color:'+color+'">'+icon(sym,18)+'</span>'+label+'</span><div>'+values+'</div></div>';
  }).join('');
  modal('Editar treino','<form id="planEdit"><label>Nome do treino<input name="title" maxlength="40" required value="'+esc(p.name)+'"></label><small>Durações em minutos e segundos</small>'+rows+'<div class="summary">Tempo total<b id="editTotal"></b></div><small role="alert" class="danger" id="editError"></small><button class="primary">Salvar alterações</button><button type="button" class="link" id="editCancel">Cancelar</button></form>');
  const form=$('#planEdit'),inputs=form.elements;
  function preview(){
    const next={...p,name:inputs.namedItem('title').value.trim()};
    for(const k of Object.keys(fields))next[k]=count(k)?+inputs[k].value:60*inputs[k+'Min'].value+(+inputs[k+'Sec'].value);
    form.querySelector('[data-field="gap"]').hidden=next.cycles<=1;
    $('#editTotal').textContent=valid(next)&&form.matches(':valid')?fmt(plan(next).at(-1).end/1000):'—';
    $('#editError').textContent='';
    return next;
  }
  preview();form.oninput=preview;
  $('#editCancel').onclick=choose;
  form.onsubmit=e=>{
    e.preventDefault();
    const next=preview();
    if(!valid(next)){$('#editError').textContent=!next.name?'Informe o nome do treino.':'O exercício precisa durar pelo menos 1 segundo.';return}
    if(!library.sameName(p.name,next.name)&&saved.some(x=>x.id!==p.id&&library.sameName(x.name,next.name))){
      $('#editError').textContent='Já existe um treino com esse nome.';return;
    }
    savePlan(next,'Treino atualizado');
  };
}
function savePlan(p,message){
  if(!persistList(library.replacePlan(saved,p)))return;
  choosePlan(p);toast(message);
}
function newPlan(){choosePlan({...presets[0],name:'Meu treino'});edit('work')}
$('#newPlan').onclick=newPlan;
$('#choose').onclick=choose;
$('#save').onclick=()=>{
  modal('Salvar treino','<form><label>Nome do treino<input id="trainName" maxlength="40" required value="'+esc(cfg.name)+'"></label><small>Use outro nome para salvar uma cópia neste aparelho.</small><button class="primary">Salvar</button></form>');
  const input=$('#trainName');input.focus();input.select();
  sheet.querySelector('form').onsubmit=e=>{
    e.preventDefault();const name=input.value.trim();if(!name)return;
    const same=p=>library.sameName(p.name,name);
    const target=saved.find(p=>p.id===cfg.id&&same(p))||saved.find(same);
    const commit=()=>savePlan({...cfg,name,id:target?.id||'local-'+crypto.randomUUID()},target?'Treino atualizado':'Treino salvo');
    if(target)confirmSheet('Atualizar treino?','Substituir a configuração salva de '+esc(name)+'?','Atualizar',commit);
    else commit();
  };
};


function update(k,n){
  if(run.started)return;
  cfg={...cfg,[k]:Math.max(min(k),Math.min(max(k),n))};
  refreshPlan();render();
}
function edit(k){
  const number=(name,n,lo,hi)=>'<label>'+name+'<input type="number" required inputmode="numeric" min="'+lo+'" max="'+hi+'" value="'+n+'"></label>';
  modal(fields[k][0],'<form>'+(count(k)?number('Quantidade',cfg[k],1,99):'<div class="pair">'+number('Minutos',Math.floor(cfg[k]/60),0,99)+number('Segundos',cfg[k]%60,0,59)+'</div>')+
  '<small>'+(k==='work'?'Mínimo de 1 segundo.':k==='rest'?'O descanso ocorre entre as rodadas.':k==='gap'?'A pausa substitui o descanso entre ciclos.':k==='cycles'?'Cada ciclo repete todas as rodadas.':k==='rounds'?'Cada rodada inclui um exercício.':'Use zero para começar sem preparação.')+'</small><button class="primary">Aplicar</button></form>');
  const inputs=[...sheet.querySelectorAll('input')];
  inputs.forEach(el=>el.onfocus=()=>el.select());
  inputs[0].focus();inputs[0].select();
  sheet.querySelector('form').onsubmit=e=>{
    e.preventDefault();const n=count(k)?+inputs[0].value:60*inputs[0].value+(+inputs[1].value);
    if(n<min(k)){sheet.querySelector('small').className='danger';return}
    closeSheet();update(k,n);
  };
}
function editor(){
  $('#name').textContent=cfg.name;
  $('#rows').innerHTML=Object.entries(fields).filter(([k])=>k!=='gap'||cfg.cycles>1).map(([k,[label,sym,color]])=>{
    const delta=count(k)?1:5;
    const btn=(d)=>'<button aria-label="'+(d>0?'Aumentar':'Diminuir')+' '+label+'" data-step="'+d+'" '+((d>0?cfg[k]>=max(k):cfg[k]<=min(k))?'disabled':'')+'>'+icon(d>0?'plus':'minus',18)+'</button>';
    return '<div class="row" data-key="'+k+'"><span class="metric"><span style="color:'+color+'">'+icon(sym,22)+'</span>'+label+'</span><div class="step">'+btn(-delta)+'<button class="value" aria-label="Editar '+label+'">'+(count(k)?cfg[k]:mmss(cfg[k]))+'</button>'+btn(delta)+'</div></div>';
  }).join('');
}
$('#rows').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const k=b.closest('.row').dataset.key;
  if(b.dataset.step)update(k,cfg[k]+Number(b.dataset.step));else edit(k);
};
const precise=ms=>fmt(Math.floor(ms/1000))+','+pad(Math.floor(ms/10)%100);
let lastPhase=-1,lastSecond=-1,oldView='';
function controls(s){
  $('#play').innerHTML=icon(s.running?'pause':'play',22)+(s.running?'Pausar':s.done?'Repetir':s.started?'Continuar':'Iniciar');
  const isWatch=tab==='watch';
  $('#next').innerHTML=icon(isWatch?'flag':'skip',23);
  $('#next').disabled=isWatch?!s.running:(s.done||(!s.started&&!cfg.prep));
  $('#next').setAttribute('aria-label',isWatch?'Marcar volta':'Pular fase');
  $('#reset').setAttribute('aria-label',isWatch?'Zerar cronômetro':'Reiniciar timer');
  for(const id of ['reset','next'])$('#'+id).title=$('#'+id).getAttribute('aria-label');
}
function render(){
  oldView='';
  document.querySelectorAll('[data-tab]').forEach(el=>{
    el.classList.toggle('active',el.dataset.tab===tab);
    if(el.dataset.tab===tab)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  });
  $('#studio').hidden=tab==='history';$('#history').hidden=tab!=='history';
  $('#editor').hidden=tab!=='timer'||run.started;
  $('#progress').hidden=tab!=='timer'||!run.started;
  $('#laps').hidden=tab!=='watch';
  document.body.classList.toggle('activeRun',tab==='timer'&&run.started);
  if(tab==='history'){historyView();return}
  controls(tab==='timer'?run:watch);
  if(tab==='watch')lapsView();
  else if(!run.started)editor();
  tick();
}
function switches(next){
  tab=next;render();window.scrollTo(0,0);
}
document.querySelectorAll('[data-tab]').forEach(el=>el.onclick=()=>switches(el.dataset.tab));
function dial(label,sym,color,detail,segments){
  document.documentElement.style.setProperty('--accent',color);
  $('#stage').innerHTML=icon(sym)+label;
  $('#detail').innerHTML=detail;
  const n=Math.min(60,segments);
  const gap=n===1?0:Math.min(.58,10/n);
  $('#cuts').setAttribute('stroke-dasharray',(100/n-gap)+' '+gap);
  $('#cuts').setAttribute('stroke-dashoffset',-gap/2);
}
function showTime(str,ratio){
  if($('#digits').textContent!==str){
    $('#digits').textContent=str;
    $('#digits').classList.toggle('long',str.length>5);
    $('#digits').classList.toggle('extra',str.length>8);
  }
  $('#arc').setAttribute('stroke-dasharray',(100*Math.max(0,Math.min(1,ratio))).toFixed(3)+' 100');
}
function record(entry){
  log=[entry,...read('log',[])].slice(0,200);store('log',log);
}
function finish(){
  run.running=false;run.done=true;run.offset=total;
  store('timer',run);
  record({date:Date.now(),cfg,duration:Math.max(0,total-run.skipped),skipped:run.skipped});
  announce('Treino concluído',true);wake();
  if(tab==='timer')render();else{toast('Treino concluído');if(tab==='history')historyView()}
}
function progress(index){
  const s=steps[index],after=steps[index+1];
  const line=(l,r,c='')=>'<div class="summary '+c+'">'+l+'<b>'+r+'</b></div>';
  $('#progress').innerHTML='<div class="title"><h2 class="workTitle">'+esc(cfg.name)+'</h2></div>'+
    (run.done?line('Tempo de treino',fmt(Math.ceil((total-run.skipped)/1000)))+line('Rodadas previstas',cfg.rounds*cfg.cycles)+'<button class="primary" id="back">Ajustar treino</button>':
    line('Agora',fields[s.key][0]+' · '+mmss(cfg[s.key]),'current')+
    line('A seguir',after?fields[after.key][0]+' · '+mmss(cfg[after.key]):'Fim do treino')+line('Tempo restante','<span id="remaining"></span>')+
    '<button class="link" id="end" style="width:100%">Encerrar treino</button>');
  if(run.done)$('#back').onclick=()=>reset();
  else $('#end').onclick=()=>reset();
}
function tick(){
  const now=Date.now(),ms=elapsed(run,now),i=locate(steps,ms),s=steps[i];
  if(run.running&&!s){finish();if(tab!=='watch')return}
  const left=s?Math.ceil((s.end-ms)/1000):0;
  if(run.running){
    if(lastPhase!==i)announce(fields[s.key][0]);
    else if(left!==lastSecond&&left<=3)beep(660,.13);
    lastPhase=i;lastSecond=left;
  }
  if(tab==='history')return;
  const dot='<i class="dot"></i>';
  if(tab==='watch'){
    const t=elapsed(watch,now),v='w'+watch.running;
    if(oldView!==v){
      oldView=v;dial(watch.running?'Em andamento':watch.started?'Pausado':'Cronômetro','watch','var(--lime)','Volta '+pad(watch.laps.length+1),1);
    }
    showTime(precise(t),t===0?1:t%60000/60000);return;
  }
  const v='t'+i+run.started+run.running;
  if(oldView!==v){
    oldView=v;
    if(!run.started)dial('Tempo total','timer','var(--lime)','<span><b>'+cfg.rounds+'</b> rodada'+(cfg.rounds>1?'s':'')+'</span>'+dot+'<span><b>'+cfg.cycles+'</b> ciclo'+(cfg.cycles>1?'s':'')+'</span>',cfg.rounds);
    else if(run.done)dial('Concluído','check','var(--lime)',run.skipped?'Com etapas puladas':'Treino finalizado',1);
    else dial(run.running?fields[s.key][0]:'Pausado',run.running?fields[s.key][1]:'pause',fields[s.key][2],
      '<span>Rodada <b>'+s.round+'/'+cfg.rounds+'</b></span>'+dot+'<span>Ciclo <b>'+s.cycle+'/'+cfg.cycles+'</b></span>',1);
    if(run.started)progress(i);
  }
  if(!run.started)showTime(fmt(total/1000),1);
  else if(run.done)showTime('00:00',1);
  else{
    showTime(mmss(left),(s.end-ms)/(s.end-s.start));
    const remain=fmt(Math.ceil((total-ms)/1000));
    if($('#remaining').textContent!==remain)$('#remaining').textContent=remain;
  }
}
function play(){
  tick();
  if(tab==='timer'&&!useTrack()&&prefs.sound)unlock();
  if(tab==='timer'&&run.done)run=fresh();
  const s=tab==='timer'?run:watch,now=Date.now();
  if(s.running){
    s.offset=elapsed(s,now);s.running=false;
    if(tab==='timer')window.speechSynthesis?.cancel();
  }else{
    s.running=true;s.started=true;s.since=now;
    if(tab==='timer')lastPhase=-1;
  }
  if(tab==='timer')syncTrack(s.offset);
  store(tab,s);wake();render();
}
$('#play').onclick=play;
function reset(){
  if(tab==='watch'){
    const clear=()=>{
      const duration=elapsed(watch,Date.now());
      if(duration>0)record({date:Date.now(),duration,laps:watch.laps});
      watch=fresh();store('watch',watch);wake();render();
    };
    if(watch.started)confirmSheet('Zerar cronômetro?','O tempo e as voltas serão salvos no histórico.','Salvar e zerar',clear);
    return;
  }
  const clear=()=>{
    stopTrack();window.speechSynthesis?.cancel();run=fresh();lastPhase=-1;store('timer',run);wake();render();
  };
  if(run.started&&!run.done)confirmSheet('Encerrar treino?','O timer voltará ao início. Treinos interrompidos não entram no histórico.','Encerrar',clear);
  else if(run.done)clear();
  else choosePlan(saved.find(p=>p.id===cfg.id)||saved[0]||library.draft());
}
$('#reset').onclick=reset;
$('#next').onclick=()=>{
  tick();
  if(tab==='timer'&&!useTrack()&&prefs.sound)unlock();
  if(tab==='watch'){
    if(!watch.running)return;
    watch.laps.push(elapsed(watch,Date.now()));store('watch',watch);render();return;
  }
  if(run.done)return;
  const now=Date.now(),t=elapsed(run,now),phase=steps[locate(steps,t)];
  if(!phase)return;
  if(!run.started){
    if(!cfg.prep){play();return}
    run.started=run.running=true;
  }
  run.offset=phase.end;run.skipped+=phase.end-t;run.since=now;
  if(run.offset>=total){stopTrack();unlock();finish();return}
  syncTrack(run.offset);
  store('timer',run);wake();render();
};
function lapList(laps){
  return '<div class="scroll">'+laps.map((v,i)=>'<div class="summary"><span>Volta '+pad(i+1)+'</span><b>'+precise(v-(laps[i-1]||0))+'</b><small>'+precise(v)+'</small></div>').reverse().join('')+'</div>';
}
function lapsView(){
  $('#laps').innerHTML='<div class="title"><h2>Voltas</h2>'+icon('flag')+'</div>'+(watch.laps.length?lapList(watch.laps):'<div class="empty">Toque na bandeira durante a contagem para marcar uma volta.</div>')+'<small>Ao zerar, o tempo fica salvo no histórico.</small>';
}
function historyView(){
  log=read('log',[]);
  $('#history').innerHTML='<div class="title"><h2>Histórico</h2>'+(log.length?'<button id="erase">Limpar</button>':'')+'</div>'+
  (log.length?log.map((a,i)=>'<button class="item" data-log="'+i+'"><span><strong>'+esc(a.cfg?.name||'Cronômetro')+'</strong><small>'+new Date(a.date).toLocaleString('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})+(a.skipped?' · Com saltos':'')+'</small></span><em>'+(a.cfg?fmt(Math.ceil(a.duration/1000)):precise(a.duration))+'</em></button>').join(''):
  '<div class="empty">'+icon('history',42)+'Seus treinos concluídos e tempos salvos aparecerão aqui.<br><button class="link" id="goTimer">Abrir timer</button></div>');
  if(!log.length){$('#goTimer').onclick=()=>switches('timer');return}
  $('#erase').onclick=()=>confirmSheet('Limpar histórico?','Os registros deste aparelho serão excluídos. Os treinos salvos continuarão disponíveis.','Limpar histórico',()=>{store('log',[]);historyView()});
  document.querySelectorAll('[data-log]').forEach(el=>el.onclick=()=>{
    const a=log[+el.dataset.log],p=a.cfg;
    if(!p){modal('Cronômetro','<p>Tempo total de '+precise(a.duration)+'</p>'+lapList(a.laps));return}
    modal('Detalhes do treino','<p>'+esc(p.name)+'</p>'+Object.keys(fields).filter(k=>k!=='gap'||p.cycles>1).map(k=>'<div class="summary">'+fields[k][0]+'<b>'+(count(k)?p[k]:mmss(p[k]))+'</b></div>').join('')+(run.started&&!run.done?'<p>Encerre o treino atual para carregar outro.</p>':'<button class="primary" id="reuse">Carregar treino</button>'));
    if($('#reuse'))$('#reuse').onclick=()=>{choosePlan(p);window.scrollTo(0,0)};
  });
}
document.addEventListener('visibilitychange',()=>{wake();if(!document.hidden){if(run.running&&!music&&prefs.sound)unlock();tick()}});
window.addEventListener('pageshow',()=>{wake();tick()});
soundIcon();render();wake();
if(query.get('widget')==='ios')quick();
if(query.has('alertas'))lockOptions();
if(run.running&&useTrack())toast('Pause e continue o timer para reativar os bipes com a tela bloqueada.');
setInterval(()=>{if(active())tick()},40);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('O modo offline não está disponível.'));
