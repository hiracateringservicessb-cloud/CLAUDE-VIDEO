"""Build poster-2027-ruang.html: 2027 with the middle 0 and 2 cut out of a block, 1080x1350."""
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
f=instantiateVariableFont(TTFont('fonts/outfit.woff2'),{'wght':800});gs=f.getGlyphSet();cm=f.getBestCmap()
def digit(c,x,y,w,h):
    g=gs[cm[ord(c)]];p=SVGPathPen(gs);g.draw(p);b=BoundsPen(gs);g.draw(b);x0,y0,x1,y1=b.bounds
    sx,sy=w/(x1-x0),h/(y1-y0)
    return f'<path transform="matrix({sx:.4f} 0 0 {-sy:.4f} {x-x0*sx:.2f} {y+y1*sy:.2f})" d="{p.getCommands()}"/>'
L,R=403,671   # the middle block
T=226;H=350;G=7
def deux(x,y,t,foot):  # hand-drawn 2: flat terminal at t, pointed foot
    return f'<path transform="translate({x} {y}) scale({268/298:.4f} {H/388:.4f})" d="M{t},143C{t},58 {t+60},0 {t+145},0C240,0 298,50 298,122C298,160 279,192 249,225L175,306H{foot}V388H0L172,184C191,161 204,142 204,122C204,96 185,77 157,77C{t+112},77 {t+94},98 {t+94},143Z"/>'
two=deux(L-G-252,T,12,280);seven=digit('7',R+G,T+H+17,266,H)
zero=digit('0',L,T,R-L,H);mid=deux(L,T+H,0,299)
html=f'''<!DOCTYPE html>
<html lang="ms"><head><meta charset="utf-8"><title>Selamat Tahun Baru 2027</title><style>
@font-face{{font-family:Outfit;src:url(fonts/outfit.woff2);font-weight:100 900}}
@font-face{{font-family:Termes;src:url(fonts/termes-italic.otf);font-style:italic}}
body{{margin:0;width:1080px;height:1350px;position:relative;overflow:hidden;font-family:Outfit;
background:linear-gradient(90deg,rgba(0,12,5,.72),transparent 24%),radial-gradient(900px 700px at 100% 0,rgba(0,12,5,.8),transparent 72%),radial-gradient(620px 420px at 100% 100%,rgba(0,12,5,.65),transparent 75%),linear-gradient(35deg,transparent 40%,rgba(40,160,80,.16) 52%,transparent 66%),#07492a}}
svg{{position:absolute;inset:0}}
.logo{{position:absolute;left:455px;top:1104px;width:170px;filter:drop-shadow(0 6px 12px rgba(0,0,0,.35))}}
</style></head><body><svg width="1080" height="1350" viewBox="0 0 1080 1350"><defs>
<linearGradient id="y" gradientUnits="userSpaceOnUse" x1="130" y1="0" x2="950" y2="0"><stop offset="0" stop-color="#c79a00"/><stop offset=".24" stop-color="#ffd200"/><stop offset="1" stop-color="#ffd81f"/></linearGradient>
<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1350"><rect x="{L}" y="{T}" width="{R-L}" height="{2*H}" fill="#fff"/>
<g fill="#000">{zero}{mid}</g></mask>
<mask id="all" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1350"><g fill="#fff">{two}{seven}<g clip-path="url(#c)"><rect x="{L}" y="{T}" width="{R-L}" height="{2*H}" mask="url(#m)"/></g></g></mask>
<clipPath id="c"><rect x="{L+.6}" y="{T+H/2}" width="{R-L}" height="{H*1.5}"/><rect x="{L+60}" y="{T+30}" width="{R-L-120}" height="{H/2}"/></clipPath></defs>
<rect width="1080" height="1350" fill="url(#y)" mask="url(#all)"/>
<g id="t"><text id="a" y="0" font-family="Termes" font-style="italic" font-size="71" letter-spacing="-2" fill="#ffd200">SELAMAT</text>
<text id="b" y="0" font-weight="800" font-size="65" letter-spacing="-1.5" fill="#fff">TAHUN</text>
<text id="d" y="0" font-family="Termes" font-style="italic" font-size="71" letter-spacing="-2" fill="#ffd200">BARU</text></g>
<text x="540" y="1011" text-anchor="middle" font-size="31" font-weight="400" fill="#fff">Semoga 2027 lebih gemilang, penuh kejayaan dan rezeki.</text>
<text x="540" y="1062" text-anchor="middle" font-family="Termes" font-style="italic" font-size="42" fill="#ffd200">Terus maju dan terus berjaya bersama!</text>
<rect x="348" y="1244" width="384" height="42" rx="21" fill="none" stroke="#ffd200" stroke-width="2.5"/>
<text x="542.5" y="1274" text-anchor="middle" font-size="25" font-weight="600" letter-spacing="5" fill="#ffd200">HIRANIAGA SDN BHD</text>
</svg><img class="logo" src="../hyperframes-hira/assets/hira-logo.png" alt="Hira">
<script>document.fonts.ready.then(()=>{{const y=142,k=.7,w=i=>document.getElementById(i).getComputedTextLength();
const wa=w('a')*k,wb=w('b')*.9,wd=w('d')*k,o=2;let x=540-(wa+wb+wd+2*o)/2;
a.setAttribute('transform',`translate(${{x}} ${{y}}) scale(${{k}} 1)`);x+=wa+o;
b.setAttribute('transform',`translate(${{x}} ${{y}}) skewX(-12) scale(.9 1)`);x+=wb+o;
d.setAttribute('transform',`translate(${{x}} ${{y}}) scale(${{k}} 1)`)}})</script></body></html>'''
open('poster-2027-ruang.html','w').write(html)
