'use strict';
// Cada aviso usa sua posição absoluta para evitar acúmulo de arredondamentos.
const Alertas = (() => {
  const clips=typeof module==='undefined'?RitmoSounds:require('./sons.js');
  const frames=Object.fromEntries(Object.entries(clips).map(([k,v])=>[k,Uint8Array.from(atob(v),c=>c.charCodeAt(0))]));
  const maxTime=4*60*60*1000;
  function markers(steps){
    const events=[];
    for(const s of steps){
      events.push([s.start,s.key]);
      for(let t=s.end-3000;t<s.end;t+=1000)if(t>s.start)events.push([t,'tick']);
    }
    events.push([steps.at(-1).end,'end']);
    return events;
  }
  function audio(steps,from=0){
    const end=steps.at(-1).end;
    if(from<0||end-from>maxTime||from>=end)throw RangeError('Duração fora do limite');
    const data=new Uint8Array(Math.ceil((end-from+1100)/36)*144);
    data.set(frames.quiet);
    for(let i=144;i<data.length;i*=2)data.copyWithin(i,0,Math.min(i,data.length-i));
    for(const [time,key] of markers(steps)){
      if(time<from)continue;
      // O MP3 tem um atraso de codificação de aproximadamente dois quadros.
      const index=Math.max(0,Math.round((time-from)/36)-2)*144;
      data.set(frames[key],index);
    }
    return new Blob([data],{type:'audio/mpeg'});
  }
  function link(p){
    const numbers=[p.prep,p.work,p.rest,p.rounds,p.cycles,p.gap];
    return 'scriptable:///run/RitmoAlertas?plano='+numbers.join('-');
  }
  return {audio,maxTime,markers,link};
})();
if(typeof module!=='undefined')module.exports=Alertas;
