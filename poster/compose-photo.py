"""Put a real photo behind the 2027 openings of assets/window-2027.jpg.
usage: python3 compose-photo.py PHOTO OUT.jpg [TOP] [asis]   TOP = first photo row to show, 0..1 of the height; add asis to skip the grading"""
import sys
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance,ImageChops
photo,out=sys.argv[1:3];top=float(sys.argv[3]) if len(sys.argv)>3 else .2
b=Image.open('assets/window-2027.jpg').convert('RGB');W,H=b.size;SS=2
A=lambda ps,ox=90,oy=490,k=1.5:[((ox+x/k)*SS,(oy+y/k)*SS) for x,y in ps]
B=lambda ps:A(ps,1110)
C=lambda ps:A(ps,1130,1160,3)
def smooth(p,n=10): # Catmull-Rom through the points
    r=[]
    for i in range(len(p)-1):
        q=[p[max(i-1,0)],p[i],p[i+1],p[min(i+2,len(p)-1)]]
        for s in range(n):
            t=s/n;r.append(tuple(.5*(2*q[1][a]+(q[2][a]-q[0][a])*t+(2*q[0][a]-5*q[1][a]+4*q[2][a]-q[3][a])*t*t+(3*q[1][a]-q[0][a]-3*q[2][a]+q[3][a])*t**3) for a in(0,1)))
    return r+[p[-1]]
def mask(polys,blur):
    m=Image.new('L',(W*SS,H*SS));d=ImageDraw.Draw(m)
    for p in polys:d.polygon(p,fill=255)
    return m.resize((W,H),Image.BOX).filter(ImageFilter.GaussianBlur(blur))
two=smooth([(84,563),(87,450),(95,350),(112,260),(140,207),(180,158),(230,117),(290,89),(360,77),(430,77),(500,91),(560,117),(612,155),(652,205),(681,272),(696,350),(699,430),(696,510),(685,580),(664,655),(632,728),(600,788)])+[(425,1131),(693,1132),(693,1430),(80,1430),(82,1196),(377,604),(371,563)]
zero=smooth([(822,900),(821,500),(823,400),(832,320),(851,252),(882,195),(924,148),(982,110),(1050,86),(1130,76),(1200,78),(1270,94),(1332,124),(1386,166),(1426,218),(1454,284),(1473,365),(1481,455),(1482,560),(1482,950),(1479,1060),(1470,1150),(1454,1225),(1430,1285),(1370,1362),(1290,1414),(1200,1435),(1130,1435),(1050,1424),(980,1400),(935,1370),(885,1318),(855,1258),(835,1180),(825,1080),(822,950),(822,900)])
two2=smooth([(56,562),(55,450),(62,360),(80,280),(107,218),(152,155),(220,108),(300,82),(370,76),(440,84),(510,108),(570,148),(613,200),(645,262),(664,340),(672,430),(671,520),(662,600),(638,680),(600,770)])+[(427,1131),(727,1133),(727,1429),(52,1429),(52,1195),(389,562)]
seven=[(791,92),(1361,92),(1362,375),(1354,432),(1275,900),(1205,1200),(1163,1429),(805,1429),(1057,357),(791,355)]
father=smooth([(1270,1530),(1288,1470),(1290,1396),(1330,1376),(1374,1357),(1386,1343),(1371,1320),(1363,1295),(1365,1262),(1380,1240),(1410,1231),(1440,1237),(1458,1260),(1460,1290),(1451,1320),(1438,1340),(1447,1351),(1500,1380),(1500,1530)],4)
mother=smooth([(798,1530),(806,1470),(834,1440),(849,1390),(867,1350),(889,1331),(915,1326),(946,1338),(962,1357),(962,1385),(952,1420),(962,1450),(992,1500),(992,1530)],4)
chef=[(1212,452),(1262,454),(1325,478),(1361,508),(1356,540),(1301,722),(1292,745),(1290,774),(1318,774),(1331,811),(1378,838),(1408,872),(1120,872),(1175,838),(1205,816),(1160,809),(1152,775),(1143,741),(1129,736),(1137,702),(1140,672),(1135,665),(1160,590)]
import math
ell=lambda x0,y0,x1,y1:[((x0+x1)/2+(x1-x0)/2*math.cos(t/40*6.2832),(y0+y1)/2+(y1-y0)/2*math.sin(t/40*6.2832)) for t in range(40)]
opening=mask([A(two),A(zero),B(two2),B(seven)],.8)
people=mask([A(father),A(mother),C(chef),C(ell(697,838,979,1100)),C(ell(816,804,856,850))],.7)
m=ImageChops.multiply(opening,ImageChops.invert(people))
x0,y0,w,h=140,536,1885,912
p=Image.open(photo).convert('RGB');s=w/p.width;ch=h/s;t=min(p.height*top,p.height-ch)
p=p.resize((w,h),Image.LANCZOS,box=(0,t,p.width,t+ch))
if 'asis' not in sys.argv: # grade a cool indoor photo to the evening light
    p=p.filter(ImageFilter.UnsharpMask(2.6,55,2))
    p=ImageEnhance.Contrast(ImageEnhance.Color(p).enhance(1.14)).enhance(1.08)
    r,g,bl=p.split();p=Image.merge('RGB',(r.point(lambda v:min(255,int(v*1.17+4))),g.point(lambda v:min(255,int(v*1.05+1))),bl.point(lambda v:int(v*.76)))) # evening warmth
    glow=Image.new('L',(w//8,h//8));ImageDraw.Draw(glow).ellipse((-40,-70,150,75),fill=120)
    p=ImageChops.screen(p,Image.composite(Image.new('RGB',p.size,(255,176,70)),Image.new('RGB',p.size),glow.filter(ImageFilter.GaussianBlur(22)).resize(p.size,Image.BICUBIC)))
L=Image.new('RGB',b.size);L.paste(p,(x0,y0))
o=Image.composite(L,b,m)
# light from the hall blooms softly onto the wall and people
lit=Image.composite(L,Image.new('RGB',b.size),m).filter(ImageFilter.GaussianBlur(28)).point(lambda v:int(v*.2))
o=ImageChops.screen(o,lit);o.save(out,quality=94,subsampling=0)
