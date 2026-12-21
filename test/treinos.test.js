const test=require('node:test');
const assert=require('node:assert/strict');
const {library,presets}=require('../timer.js');
const {collection,removePlan,currentPlan,replacePlan,missing}=library;
const reload=list=>collection(JSON.parse(JSON.stringify(list)));
test('Importa os treinos anteriores sem descartar os de nome repetido',()=>{
  const custom={...presets[0],work:55};
  const list=collection(null,[custom]);
  assert.equal(list.length,5);
  assert.equal(currentPlan(list,custom).id,'local-0');
  assert.equal(currentPlan(list,presets[0]).id,'hiit');
  assert.equal(list[0].work,55);
});
test('Editar e renomear mantém o atalho e evita duplicar um treino original',()=>{
  const list=collection(null);
  const updated={...list[1],work:40,rounds:4,name:'Sprints'};
  const after=reload(replacePlan(list,updated));
  assert.equal(after.length,4);
  assert.deepEqual(after.find(p=>p.id==='tabata'),updated);
  assert.equal(missing(after).length,0);
  assert.equal(presets[1].name,'Tabata');
});
test('Excluir o treino selecionado troca a seleção e persiste a exclusão',()=>{
  const list=collection(null);
  const result=removePlan(list,list[0],'hiit');
  assert.equal(result.current.id,'tabata');
  const next=reload(result.list);
  assert.equal(next.length,3);
  assert.equal(currentPlan(next,list[0]).id,'tabata');
  assert.deepEqual(missing(next).map(p=>p.id),['hiit']);
});
test('É possível excluir todos sem reinserção automática na próxima abertura',()=>{
  let list=collection(null);
  let cfg=list[0];
  for(const p of list)({list,current:cfg}=removePlan(list,cfg,p.id));
  assert.equal(reload(list).length,0);
  assert.equal(currentPlan(list,null).name,'Meu treino');
  assert.equal(missing(list).length,4);
});
test('Restaurar recupera só originais removidos e preserva os personalizados e os editados',()=>{
  const list=collection(null,[{...presets[0],name:'Bike'}]);
  const changed=replacePlan(list,{...list[1],work:80});
  const {list:next,current}=removePlan(changed,changed[1],'tabata');
  assert.equal(current.work,80);
  const after=reload([...next,...missing(next)]);
  assert.equal(after.length,5);
  assert.equal(after[0].name,'Bike');
  assert.equal(after[1].work,80);
  assert.equal(after.at(-1).id,'tabata');
});
