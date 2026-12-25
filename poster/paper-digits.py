"""Build poster-2027-kertas.html: stacked paper cut-out 2027, 1080x1920."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
f=TTFont('fonts/bebas.woff2');gs=f.getGlyphSet();cm=f.getBestCmap()
def digit(c,x,y,w,h):
    g=gs[cm[ord(c)]];p=SVGPathPen(gs);g.draw(p);b=BoundsPen(gs);g.draw(b);x0,y0,x1,y1=b.bounds
    sx,sy=w/(x1-x0),h/(y1-y0)
    return f'<path transform="matrix({sx:.4f} 0 0 {-sy:.4f} {x-x0*sx:.2f} {y+y1*sy:.2f})" d="{p.getCommands()}"/>'
P=690 # panel width
D=digit('2',-4,-84,366,900)+digit('0',346,150,345,900)+digit('2',-4,806,390,900)+digit('7',376,1118,315,900)
X=885;KX,KY=.8,1.32 # tall, narrow letters
def at(c,x,y):return f'<text transform="translate({x:.1f} {y:.1f}) scale({KX} {KY})">{c}</text>'
tall={'l':.70,'b':.70,'h':.70,'t':.655}
y=336;V=''
for i,c in enumerate('selamat'+'h'+'baru'):
    y+=tall.get(c,.485)*148*KY
    if i==7:V+=''.join(at(k,X+d,y) for k,d in zip('tahun',(-132,-70,0,68,136)))
    else:V+=at(c,X,y)
    y+=20
html=f'''<!DOCTYPE html>
<html lang="ms"><head><meta charset="utf-8"><title>Selamat Tahun Baru 2027</title><style>
@font-face{{font-family:Outfit;src:url(fonts/outfit.woff2);font-weight:100 900}}
body{{margin:0;width:1080px;height:1920px;position:relative;overflow:hidden;background:#fff;font-family:Outfit}}
svg{{position:absolute;inset:0}} .cut{{filter:drop-shadow(-10px 14px 9px rgba(0,22,8,.42)) drop-shadow(-22px 34px 30px rgba(0,22,8,.42))}}
.v text{{font-size:148px;font-weight:200;fill:#10231a;text-anchor:middle}}
.logo{{position:absolute;left:760px;top:84px;width:250px}}
</style></head><body>
<svg width="1080" height="1920" viewBox="0 0 1080 1920"><defs>
<linearGradient id="g" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#0fa345"/><stop offset=".55" stop-color="#078237"/><stop offset="1" stop-color="#04602a"/></linearGradient>
<mask id="m" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="2400"><rect x="-120" y="-120" width="{P+120}" height="2200" fill="#fff"/><g fill="#000">{D}</g></mask>
<clipPath id="c"><rect width="{P}" height="1920"/></clipPath></defs>
<g clip-path="url(#c)"><g class="cut"><rect x="-120" y="-120" width="{P+120}" height="2200" fill="url(#g)" mask="url(#m)"/></g></g>
<g class="v">{V}</g>
<text x="32" y="1669" font-size="58" font-weight="300" letter-spacing="1" fill="#10231a">HIRANIAGA</text>
</svg><img class="logo" src="../hyperframes-hira/assets/hira-logo.png" alt="Hira"></body></html>'''
open('poster-2027-kertas.html','w').write(html)
