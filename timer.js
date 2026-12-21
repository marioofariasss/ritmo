'use strict';
const Ritmo = (() => {
  const presets = [
    {name:'HIIT clássico',prep:15,work:30,rest:15,rounds:8,cycles:1,gap:60},
    {name:'Tabata',prep:10,work:20,rest:10,rounds:8,cycles:1,gap:60},
    {name:'Circuito',prep:15,work:45,rest:15,rounds:5,cycles:3,gap:60},
    {name:'Contagem regressiva',prep:0,work:60,rest:0,rounds:1,cycles:1,gap:0}
  ];
  const fields = {
    prep:['Preparação','flame','#ffb369'],work:['Exercício','bolt','#c0fa58'],
    rest:['Descanso','moon','#67d6ff'],rounds:['Rodadas','repeat','#c0acff'],
    cycles:['Ciclos','layers','#ff97b7'],gap:['Entre ciclos','coffee','#78ebc3']
  };
  const count = k => k === 'rounds' || k === 'cycles';
  const min = k => count(k) || k==='work' ? 1 : 0;
  const max = k => count(k) ? 99 : 5999;
  const valid = p => p && typeof p.name === 'string' && p.name.trim().length>0 && p.name.length<=40 &&
    Object.keys(fields).every(k => Number.isInteger(p[k]) && p[k]>=min(k) && p[k]<=max(k));
  const pad = n => String(n).padStart(2,'0');
  const fmt = sec => [ ...(sec>=3600?[Math.floor(sec/3600)]:[]),Math.floor(sec/60)%60,sec%60 ].map(pad).join(':');
  const mmss = sec => pad(Math.floor(sec/60))+':'+pad(sec%60);
  function plan(p) {
    let end=0;
    const list=[];
    function add(key,cycle,round){
      if(!p[key]) return;
      const start=end;
      end+=p[key]*1000;
      list.push({key,start,end,cycle,round});
    }
    add('prep',1,1);
    for(let c=1;c<=p.cycles;c++){
      for(let r=1;r<=p.rounds;r++){
        add('work',c,r);
        if(r<p.rounds) add('rest',c,r);
      }
      if(c<p.cycles) add('gap',c,p.rounds);
    }
    return list;
  }
  // Resolve a fase pelo tempo decorrido, mesmo após a suspensão do navegador.
  function locate(list,ms){
    let lo=0,hi=list.length;
    while(lo<hi){
      const m=(lo+hi)>>1;
      if(list[m].end<=ms) lo=m+1;
      else hi=m;
    }
    return lo;
  }
  const elapsed = (s,now) => s.offset + (s.running ? Math.max(0,now-s.since) : 0);
  function encode(p){
    return [encodeURIComponent(p.name),...Object.keys(fields).map(k=>p[k])].join('|');
  }
  function decode(raw){
    try {
      const parts=raw.split('|');
      if(parts.length!==7)return null;
      const p={name:decodeURIComponent(parts.shift())};
      Object.keys(fields).forEach((k,i)=>p[k]=Number(parts[i]));
      return valid(p)?p:null;
    }catch{return null}
  }
  // IDs fixos mantêm os atalhos associados ao treino mesmo após renomear.
  const originals=presets.map((p,i)=>({...p,id:['hiit','tabata','circuito','contagem'][i]}));
  const sameName=(a,b)=>a.trim().toLocaleLowerCase('pt-BR')===b.trim().toLocaleLowerCase('pt-BR');
  function collection(current,legacy=[]){
    if(Array.isArray(current))return current.filter(p=>valid(p)&&typeof p.id==='string');
    const prior=Array.isArray(legacy)?legacy.filter(valid):[];
    return [...prior.map((p,i)=>({...p,id:'local-'+i})),...originals.map(p=>({...p}))];
  }
  const draft=()=>({...presets[3],name:'Meu treino'});
  const missing=list=>originals.filter(o=>!list.some(p=>p.id===o.id));
  function currentPlan(list,stored){
    if(!valid(stored)||stored.id&&!list.some(p=>p.id===stored.id))return {...(list[0]||draft())};
    if(stored.id)return stored;
    const match=list.find(p=>encode(p)===encode(stored))||list.find(p=>sameName(p.name,stored.name));
    return match?{...stored,id:match.id}:stored;
  }
  function replacePlan(list,p){
    if(!valid(p)||!p.id)throw Error('Treino inválido');
    return list.some(x=>x.id===p.id)?list.map(x=>x.id===p.id?p:x):[p,...list];
  }
  function removePlan(list,cfg,id){
    const next=list.filter(x=>x.id!==id);
    return {list:next,current:cfg.id===id?{...(next[0]||draft())}:cfg};
  }
  const library={collection,originals,sameName,draft,missing,currentPlan,replacePlan,removePlan};

  return {library,presets,fields,count,min,max,valid,pad,fmt,mmss,plan,locate,elapsed,encode,decode};
})();
if(typeof module!=='undefined') module.exports=Ritmo;
