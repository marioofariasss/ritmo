// Regenera os sons sem baixar arquivos. Requer FFmpeg com libmp3lame.
const {execFileSync}=require('node:child_process');
const rate=16000, samples=576, bytes=144;
function clip(notes) {
  const len=notes.length?Math.max(...notes.map(([at,,duration])=>at+duration)):.1;
  const pcm=Buffer.alloc(Math.ceil(rate*(len+.06))*2);
  for(const [start,hz,duration,amplitude=.5] of notes){
    for(let i=0;i<duration*rate;i++){
      const t=i/rate,env=Math.min(1,t/.006,Math.max(0,duration-t)/.04);
      pcm.writeInt16LE(Math.round(32767*env*amplitude*Math.sin(t*2*Math.PI*hz)),2*(Math.round(start*rate)+i));
    }
  }
  // MPEG-2, CBR, sem reservatório de bits. Cada quadro equivale a 36 ms.
  const mp3=execFileSync('ffmpeg',['-loglevel','error','-f','s16le','-ar',String(rate),'-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','32k','-reservoir','0','-write_xing','0','-id3v2_version','0','-f','mp3','pipe:1'],{input:pcm});
  if(mp3.length%bytes||samples/rate!==.036)throw Error('Formato incorreto');
  return (notes.length?mp3:mp3.subarray(bytes*2,bytes*3)).toString('base64');
}
const clips={
  quiet:clip([]),prep:clip([[0,740,.28]]),tick:clip([[0,660,.105,.35]]),
  work:clip([[0,950,.13],[.17,1280,.29]]),rest:clip([[0,810,.13],[.17,530,.3]]),
  gap:clip([[0,810,.13],[.17,530,.15],[.37,400,.25]]),
  end:clip([[0,940,.16],[.21,1190,.16],[.42,1480,.36]])
};
require('node:fs').writeFileSync(require('node:path').join(__dirname,'../sons.js'),
  '// Gerado por tools/sons.cjs\nconst RitmoSounds='+JSON.stringify(clips)+';\nif(typeof module!=="undefined")module.exports=RitmoSounds;\n');
