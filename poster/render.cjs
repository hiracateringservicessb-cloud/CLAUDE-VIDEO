// node poster/render.cjs  -> renders both posters to PNG (2160x2700)
const {chromium}=require('playwright'),path=require('path');
require('esbuild').buildSync({entryPoints:[path.join(__dirname,'gempak.js')],bundle:true,minify:true,outfile:path.join(__dirname,'gempak.bundle.js')});
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [src,out] of [['poster-2027.html','poster-tahun-baru-2027.png'],['poster-2027-gempak.html','poster-tahun-baru-2027-gempak.png']]){
const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
p.on('pageerror',e=>{console.error(e);process.exitCode=1});
await p.goto('file://'+path.join(__dirname,src),{timeout:300000});
await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:path.join(__dirname,out),timeout:300000});await p.close()}
await b.close()})();
