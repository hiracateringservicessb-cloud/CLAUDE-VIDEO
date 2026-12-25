// node poster/render.cjs  -> renders all posters to PNG (2160x2700)
const {chromium}=require('playwright'),path=require('path');
for(const n of ['gempak','roll','window'])require('esbuild').buildSync({entryPoints:[path.join(__dirname,n+'.js')],bundle:true,minify:true,outfile:path.join(__dirname,n+'.bundle.js')});
const only=process.argv[2]; // optional: part of an output name
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [src,out,height=1350] of [['poster-2027.html','poster-tahun-baru-2027.png'],['poster-2027-gempak.html','poster-tahun-baru-2027-gempak.png'],['poster-2027-roll.html','poster-tahun-baru-2027-roll.png'],['poster-2027-window.html','poster-tahun-baru-2027-window.png'],['poster-2027-photo.html','poster-tahun-baru-2027-photo.png'],['poster-2027-pelamin.html','poster-tahun-baru-2027-pelamin.png'],['poster-2027-hiraniaga.html','poster-tahun-baru-2027-hiraniaga.png'],['poster-2027-perayaan.html','poster-tahun-baru-2027-perayaan.png'],['poster-2027-kemas.html','poster-tahun-baru-2027-kemas.png'],['poster-2027-kertas.html','poster-tahun-baru-2027-kertas.png',1920],['poster-2027-ruang.html','poster-tahun-baru-2027-ruang.png']]){
if(only&&!out.includes(only))continue;
const p=await b.newPage({viewport:{width:1080,height},deviceScaleFactor:2});
p.on('pageerror',e=>{console.error(e);process.exitCode=1});
await p.goto('file://'+path.join(__dirname,src),{timeout:300000});
await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:path.join(__dirname,out),timeout:300000});await p.close()}
await b.close()})();
