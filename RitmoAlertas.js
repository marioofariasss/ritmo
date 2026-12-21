// Copie este arquivo inteiro para o Scriptable com o nome RitmoAlertas.
// A configuração chega pelo link do Ritmo. Nenhum dado é enviado pela rede.
const prefix='ritmo.intervalos.v1.';
const own=n=>typeof n.identifier==='string' && n.identifier.startsWith(prefix);
const pending=async()=> (await Notification.allPending()).filter(own);
async function remove(items){for(const n of items)await n.remove()}
async function ask(title,message,action){
  const a=new Alert();
  a.title=title;
  a.message=message;
  a.addAction(action||'OK');
  if(action)a.addCancelAction('Voltar');
  return await a.presentAlert()===0;
}
function scheduleFor(input){
  if(!/^\d{1,4}(-\d{1,4}){5}$/.test(input))return null;
  const [prep,work,rest,rounds,cycles,gap]=input.split('-').map(Number);
  if(!work||!rounds||!cycles||rounds*cycles>59||Math.max(prep,work,rest,gap)>5999)return null;
  const events=[];
  let t=0;
  function add(title,duration,sound,body){
    if(!duration)return;
    events.push({title,seconds:t,sound,body});
    t+=duration;
  }
  add('Preparação',prep,'popup','Prepare-se para começar.');
  for(let c=1;c<=cycles;c++){
    for(let r=1;r<=rounds;r++){
      const position='Rodada '+r+'/'+rounds+' · Ciclo '+c+'/'+cycles;
      add('Exercício',work,'accept',position+' · '+work+' s');
      if(r<rounds)add('Descanso',rest,'event',position+' · '+rest+' s');
    }
    if(c<cycles)add('Entre ciclos',gap,'event','Retome em '+gap+' s.');
  }
  events.push({title:'Treino concluído',seconds:t,sound:'complete',body:'Fim dos intervalos.'});
  return events.length<=60?events:null;
}
async function main(){
  const input=args.queryParameters?.plano;
  const previous=await pending();
  if(!input){
    if(previous.length){
      if(await ask('Ritmo','Cancelar os '+previous.length+' avisos pendentes deste treino?','Cancelar avisos')){
        await remove(previous);
        await ask('Ritmo','Avisos cancelados.');
      }
    }else await ask('RitmoAlertas pronto','Volte ao Ritmo e escolha Tela bloqueada para enviar seu treino.');
    return;
  }
  const events=scheduleFor(input);
  if(!events){await ask('Treino inválido','Selecione até 60 avisos, incluindo a conclusão.');return}
  const others=(await Notification.allPending()).filter(n=>!own(n));
  if(others.length+events.length>60){
    await ask('Sem espaço para todos os avisos','Reduza o número de rodadas ou use a faixa de áudio do Ritmo.');return;
  }
  const msg='Serão agendados '+events.length+' avisos. O primeiro toca cerca de 10 segundos após a confirmação. Bloqueie a tela em seguida.'+(previous.length?' Os avisos anteriores do Ritmo serão substituídos.':'');
  if(!await ask('Ritmo · '+events.at(-1).seconds+' s',msg,'Agendar e começar'))return;
  await remove(previous);
  const id=prefix+Date.now()+'.';
  const start=Math.ceil(Date.now()/1000)*1000+10000;
  try{
    for(const [i,e] of events.entries()){
      const n=new Notification();
      n.identifier=id+i;
      n.threadIdentifier='ritmo.treino';
      n.title='Ritmo · '+e.title;
      n.body=e.body;
      n.sound=e.sound;
      n.setTriggerDate(new Date(start+e.seconds*1000));
      await n.schedule();
    }
    const count=(await pending()).filter(n=>n.identifier.startsWith(id)).length;
    if(count!==events.length||Date.now()>=start-1000)throw Error('incompleto');
  }catch{
    await remove((await pending()).filter(n=>n.identifier.startsWith(id)));
    await ask('Tente novamente','Confira se o Scriptable pode enviar notificações. Depois reabra o link do treino para agendar todos os avisos.');
  }
}
await main();
Script.complete();
