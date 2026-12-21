const {test}=require('node:test');
const assert=require('node:assert/strict');
const {plan,presets,locate,elapsed,fmt,encode,decode}=require('../timer.js');
const first=presets[0],list=plan(first);
test('HIIT dura seis minutos, sem descanso depois do último exercício',()=>{
  assert.equal(list.length,16);
  assert.equal(list.at(-1).end,360000);
  assert.equal(list.at(-1).key,'work');
  assert.equal(fmt(plan(presets[1]).at(-1).end/1000),'04:00');
});
test('Fronteiras exatas e retorno depois de suspensão',()=>{
  for(const [i,s] of list.entries()){
    assert.equal(locate(list,s.start),i);
    assert.equal(locate(list,s.end-1),i);
    assert.equal(locate(list,s.end),i+1);
  }
  assert.equal(locate(list,1000000),list.length);
});
test('Pausas de ciclo substituem o descanso',()=>{
  const p=plan({...first,prep:0,rounds:2,cycles:2});
  assert.deepEqual(p.map(s=>s.key),['work','rest','work','gap','work','rest','work']);
  assert.equal(p[4].cycle,2);
  assert.equal(p.at(-1).end,210000);
});
test('Sem fases de duração zero',()=>{
  const p=plan({...first,prep:0,rest:0,rounds:1,cycles:2,gap:0});
  assert.equal(p.length,2);
  assert.equal(p.at(-1).end,60000);
});
test('Pausa e retomada',()=>{
  const s={offset:1000,running:false,since:5000};
  assert.equal(elapsed(s,88888),1000);
  s.running=true;
  assert.equal(elapsed(s,12000),8000);
});
test('Link preserva o treino e trata dados inválidos',()=>{
  const p={...first,name:'Treino | café & 50%'};
  const url=new URL('https://example.org/?config='+encodeURIComponent(encode(p)));
  assert.deepEqual(decode(url.searchParams.get('config')),p);
  assert.equal(decode(encode({...p,cycles:1000})),null);
  assert.equal(decode(encode({...p,work:0})),null);
  assert.equal(decode('invalid'),null);
});
test('Máximo de ciclos e rodadas',()=>{
  const p=plan({...first,rounds:99,cycles:99});
  assert.equal(p.length,19602);
  assert.equal(locate(p,p.at(-1).end-1),p.length-1);
});
