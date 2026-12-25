"""Build video-2027.html, the animated negative-space poster. window.seek(t) draws the frame at t seconds."""
import runpy,re
g=runpy.run_path('negative-digits.py');L,R,T,H,G=(g[k] for k in 'LRTHG')
six=g['digit']('6',R+G,T+H+17,266,H)
css=re.search(r'background:(linear.*?)\}',g['html'],re.S).group(1)
html=f'''<!DOCTYPE html><html lang="ms"><head><meta charset="utf-8"><style>
@font-face{{font-family:Outfit;src:url(fonts/outfit.woff2);font-weight:100 900}}
@font-face{{font-family:Termes;src:url(fonts/termes-italic.otf);font-style:italic}}
body{{margin:0;width:100vw;height:100vh;position:relative;overflow:hidden;font-family:Outfit;background:{css}}}
#glow{{position:absolute;inset:0;background:radial-gradient(520px 520px at 74% 60%,rgba(255,226,90,.5),transparent 70%)}}
#beam{{position:absolute;top:-30%;height:160%;width:340px;left:0;background:linear-gradient(90deg,transparent,rgba(130,255,170,.12),transparent)}}
#stage{{position:absolute;left:0;top:0;width:1080px;height:1350px;transform-origin:540px 675px}}
svg{{position:absolute;inset:0;overflow:visible}}
.logo{{position:absolute;left:455px;top:1104px;width:170px;filter:drop-shadow(0 6px 12px rgba(0,0,0,.35))}}
</style></head><body><div id="beam"></div><div id="glow"></div><div id="stage"><svg width="1080" height="1350" viewBox="0 0 1080 1350"><defs>
<linearGradient id="y" gradientUnits="userSpaceOnUse" x1="130" y1="0" x2="950" y2="0"><stop offset="0" stop-color="#c79a00"/><stop offset=".24" stop-color="#ffd200"/><stop offset="1" stop-color="#ffd81f"/></linearGradient>
<linearGradient id="s"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="-700" width="1080" height="2800"><rect x="{L}" y="-700" width="{R-L}" height="2800" fill="#fff"/><g fill="#000"><g id="zero">{g['zero']}</g><g id="mid">{g['mid']}</g></g></mask>
<clipPath id="c"><rect id="blk" x="{L+.6}" width="{R-L-.6}"/><rect id="ctr" x="{L+60}" width="{R-L-120}"/></clipPath>
<clipPath id="c2"><rect x="0" y="{T-6}" width="{L-G+30}" height="{H+6}"/></clipPath>
<clipPath id="c7"><rect x="{R+G-2}" y="{T+H+15}" width="290" height="{H+4}"/></clipPath>
<mask id="all" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1350"><g fill="#fff"><g clip-path="url(#c2)"><g id="two">{g['two']}</g></g>
<g clip-path="url(#c7)"><g id="six">{six}</g><g id="seven">{g['seven']}</g></g>
<g clip-path="url(#c)"><rect x="{L}" y="{T}" width="{R-L}" height="{2*H}" mask="url(#m)"/></g></g></mask></defs>
<g mask="url(#all)"><rect width="1080" height="1350" fill="url(#y)"/><rect id="shine" y="-200" width="240" height="1750" fill="url(#s)"/></g>
<g id="ga"><text id="a" font-family="Termes" font-style="italic" font-size="71" letter-spacing="-2" fill="#ffd200">SELAMAT</text></g>
<g id="gb"><text id="b" font-weight="800" font-size="65" letter-spacing="-1.5" fill="#fff">TAHUN</text></g>
<g id="gd"><text id="d" font-family="Termes" font-style="italic" font-size="71" letter-spacing="-2" fill="#ffd200">BARU</text></g>
<g id="l1" font-size="31" fill="#fff"></g>
<clipPath id="cl"><rect id="lw" x="180" y="1015" height="70"/></clipPath>
<g clip-path="url(#cl)"><text x="540" y="1062" text-anchor="middle" font-family="Termes" font-style="italic" font-size="42" fill="#ffd200">Terus maju dan terus berjaya bersama!</text></g>
<rect id="pill" x="348" y="1244" width="384" height="42" rx="21" fill="none" stroke="#ffd200" stroke-width="2.5" pathLength="1" stroke-dasharray="1 1"/>
<text id="co" x="542.5" y="1274" text-anchor="middle" font-size="25" font-weight="600" letter-spacing="5" fill="#ffd200">HIRANIAGA SDN BHD</text>
</svg><img id="logo" class="logo" src="../hyperframes-hira/assets/hira-logo.png" alt="Hira"></div>
<script>
const $=i=>document.getElementById(i),cl=x=>Math.max(0,Math.min(1,x)),P=(t,a,d)=>cl((t-a)/d);
const out=x=>1-Math.pow(1-x,4),io=x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2,back=x=>x<=0?0:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2);
const L={L},R={R},T={T},H={H},tr=(i,s)=>$(i).setAttribute('transform',s);
const vert=innerHeight>1500;let X;
window.ready=document.fonts.ready.then(async()=>{{await Promise.all(['71px Termes','800 65px Outfit','400 31px Outfit','600 25px Outfit'].map(f=>document.fonts.load((f.includes('Termes')?'italic ':'')+f)));await $('logo').decode();
 const w=i=>$(i).getComputedTextLength(),wa=w('a')*.7,wb=w('b')*.9,wd=w('d')*.7;let x=540-(wa+wb+wd+4)/2;
 X={{a:x,b:x+wa+2,d:x+wa+wb+4,wb}};
 tr('a',`translate(${{X.a}} 142) scale(.7 1)`);tr('b',`translate(${{X.b}} 142) skewX(-12) scale(.9 1)`);tr('d',`translate(${{X.d}} 142) scale(.7 1)`);
 const W='Semoga 2027 lebih gemilang, penuh kejayaan dan rezeki.'.split(' '),g=$('l1');let xs=0,sp=0;
 const mk=s=>{{const e=document.createElementNS('http://www.w3.org/2000/svg','text');e.setAttribute('y',1011);e.textContent=s;g.appendChild(e);return e}};
 const m=mk('n n');sp=m.getComputedTextLength();m.textContent='nn';sp-=m.getComputedTextLength();m.remove();
 const es=W.map(mk),ws=es.map(e=>e.getComputedTextLength());xs=540-(ws.reduce((p,c)=>p+c,0)+sp*(W.length-1))/2;
 es.forEach((e,i)=>{{e.setAttribute('x',xs);xs+=ws[i]+sp}});seek(0)}});
window.seek=t=>{{
 // camera: slow push, small kick when the year turns
 const kick=t>2.95?Math.exp(-(t-2.95)*7)*Math.sin((t-2.95)*38)*7:0;
 $('stage').style.transform=`translate(0,${{(innerHeight-1350)/2+kick}}px) scale(${{(vert?1.12:1)*(1.035-.035*out(P(t,0,6)))}})`;
 $('beam').style.transform=`translateX(${{-500+((t*230)%2300)}}px) rotate(18deg)`;
 $('glow').style.opacity=t<2.95?0:Math.exp(-(t-2.95)*2.2);
 tr('two',`translate(0 ${{(1-out(P(t,.25,.8)))*(H+20)}})`);
 // solid block drops in, then 0 and 2 slide through and carve it
 const g=io(P(t,.7,.7)),c=out(P(t,1.25,.85)),top=T+H/2*io(P(t,1.35,.6));
 $('blk').setAttribute('y',top);$('blk').setAttribute('height',Math.max(0,T+2*H*g-top));
 $('ctr').setAttribute('y',T+30);$('ctr').setAttribute('height',Math.max(0,Math.min(H/2,2*H*g-30)));
 tr('zero',`translate(0 ${{-(1-c)*(H+60)}})`);tr('mid',`translate(0 ${{(1-c)*(H+60)}})`);
 // 6 arrives, then rolls over to 7
 const r=io(P(t,2.55,.5));tr('six',`translate(0 ${{(1-out(P(t,1.55,.7)))*(H+20)-r*(H+24)}})`);tr('seven',`translate(0 ${{(1-r)*(H+24)}})`);
 tr('shine',`translate(${{-300+1500*io(P(t,6.7,1.3))}} 0) skewX(-18)`);
 const A=out(P(t,3.25,.7)),D=out(P(t,3.25,.7)),B=back(P(t,3.1,.55));
 $('ga').style.opacity=P(t,3.25,.35);tr('ga',`translate(${{-(1-A)*130}} 0)`);$('gd').style.opacity=P(t,3.25,.35);tr('gd',`translate(${{(1-D)*130}} 0)`);
 const s=.4+.6*B,bx=X.b+X.wb/2;$('gb').style.opacity=P(t,3.1,.15);tr('gb',`translate(${{bx}} 118) scale(${{s}}) translate(${{-bx}} -118)`);
 [...$('l1').children].forEach((e,i)=>{{const p=out(P(t,4.05+i*.09,.6));e.style.opacity=p;e.setAttribute('transform',`translate(0 ${{(1-p)*26}})`)}});
 $('lw').setAttribute('width',720*io(P(t,4.95,.9)));
 const l=back(P(t,5.6,.6));$('logo').style.opacity=P(t,5.6,.2);$('logo').style.transform=`scale(${{.5+.5*l}})`;
 $('pill').setAttribute('stroke-dashoffset',1-io(P(t,5.85,.8)));$('pill').style.opacity=t>5.85?1:0;$('co').style.opacity=out(P(t,6.2,.5));
}}</script></body></html>'''
open('video-2027.html','w').write(html)
