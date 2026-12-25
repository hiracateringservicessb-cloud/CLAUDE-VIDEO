// node render-video.cjs 1080x1350 OUT.mp4 [audio.wav]   or   node render-video.cjs 1080x1350 PREFIX 1.2,2.7 (stills)
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const [size,out,extra]=process.argv.slice(2),[width,height]=size.split('x').map(Number),FPS=30,DUR=10,stills=extra&&!extra.endsWith('.wav')?extra.split(',').map(Number):null;
(async()=>{const b=await chromium.launch(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'v27-')),N=stills?stills.length:FPS*DUR,K=stills?1:3;let next=0;
const work=async()=>{const p=await b.newPage({viewport:{width,height}});p.on('pageerror',e=>{console.error(e);process.exitCode=1});
await p.goto('file://'+path.join(__dirname,'video-2027.html'));await p.evaluate(()=>window.ready);
while(next<N){const i=next++;await p.evaluate(t=>window.seek(t),stills?stills[i]:i/FPS);
await p.screenshot({path:stills?`${out}-${stills[i]}.jpg`:path.join(dir,String(i).padStart(4,'0')+'.jpg'),type:'jpeg',quality:96})}};
await Promise.all(Array.from({length:K},work));await b.close();
if(!stills){execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',''+FPS,'-i',path.join(dir,'%04d.jpg'),...(extra?['-i',extra,'-c:a','aac','-b:a','192k']:[]),'-c:v','libx264','-crf','16','-preset','medium','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-t',''+DUR,'-movflags','+faststart',out]);}
fs.rmSync(dir,{recursive:true,force:true})})();
