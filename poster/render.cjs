// node poster/render.cjs  -> poster/poster-tahun-baru-2027.png (2160x2700)
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:2});
await p.goto('file://'+path.join(__dirname,'poster-2027.html'));
await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:path.join(__dirname,'poster-tahun-baru-2027.png')});
await b.close()})();
