const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {readFileSync}=require('node:fs');
const {spawnSync}=require('node:child_process');
const {audio,markers,link,maxTime}=require('../alertas.js');
const {plan,presets}=require('../timer.js');
const list=plan(presets[0]);
test('Bipes coincidem com o início, a contagem e a conclusão do treino',()=>{
  const times=markers(list);
  assert.deepEqual(times.slice(0,5),[[0,'prep'],[12000,'tick'],[13000,'tick'],[14000,'tick'],[15000,'work']]);
  assert.deepEqual(times.at(-1),[360000,'end']);
  assert.equal(times.length,65);
});
test('Tempo máximo e último instante antes do fim',()=>{
  assert.equal(audio(list,359999).type,'audio/mpeg');
  assert.throws(()=>audio([{start:0,end:maxTime+1,key:'work'}]),RangeError);
});
test('MP3 contém os sinais em todos os instantes esperados, inclusive ao retomar',async t=>{
  if(spawnSync('ffmpeg',['-version']).error)return t.skip('Teste opcional com FFmpeg');
  for(const start of [0,13759,45000,359999]){
    const input=Buffer.from(await audio(list,start).arrayBuffer());
    const result=spawnSync('ffmpeg',['-loglevel','error','-i','pipe:0','-f','s16le','pipe:1'],{input,maxBuffer:16*1024*1024});
    assert.equal(result.status,0);
    assert.equal(result.stderr.length,0);
    const samples=new Int16Array(result.stdout.buffer,result.stdout.byteOffset,result.stdout.length/2);
    const events=markers(list).filter(([at])=>at>=start);
    const loud=(time)=>samples.subarray(Math.max(0,(time-25)*16),(time+115)*16).some(x=>Math.abs(x)>2500);
    for(const [at] of events)assert(loud(at-start),'Faltou sinal em '+at+' ms');
    assert(Math.abs(samples.length/16-(361100-start))<37);
    if(!start)assert(!loud(3500));
  }
});
const AsyncFunction=(async()=>{}).constructor;
const runScript=new AsyncFunction('args','Notification','Alert','Script',readFileSync(path.join(__dirname,'../RitmoAlertas.js'),'utf8'));
function mock(){
  let items=[{identifier:'outro-app'}];
  class Notification{
    static async allPending(){return items.slice()}
    setTriggerDate(d){this.at=+d}
    async schedule(){items.push(this)}
    async remove(){items=items.filter(i=>i!==this)}
  }
  class Alert{addAction(){} addCancelAction(){} async presentAlert(){return 0}}
  return async p=>{
    await runScript({queryParameters:p?{plano:new URL(link(p)).searchParams.get('plano')}:{}},Notification,Alert,{complete(){}});
    assert.equal(items[0].identifier,'outro-app');
    return items.slice(1);
  };
}
test('Notificações no Scriptable simulado cobrem todas as fases, substituem e cancelam apenas as do Ritmo',async()=>{
  const execute=mock();
  for(const p of presets){
    const notifications=await execute(p);
    const steps=plan(p);
    assert.deepEqual(notifications.map(x=>x.at-notifications[0].at),[...steps.map(s=>s.start),steps.at(-1).end]);
    assert(notifications.every(n=>n.sound));
  }
  assert.equal((await execute()).length,0);
});
test('Plano muito longo não apaga agendamentos anteriores',async()=>{
  const execute=mock();
  const before=await execute(presets[1]);
  assert.deepEqual(await execute({...presets[0],rounds:55}),before);
});
