"""Letter the clean Hiraniaga shop photo and write the 1885x912 scene for compose-photo.py.
usage: python3 shop-scene.py OUT.png [FULL.jpg]   (coordinates are those of assets/window-2027.jpg)"""
import sys
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance,ImageChops
OX,OY=-98,415                      # where the shop photo sits behind the wall
shop=Image.open('assets/hiraniaga-senja.jpg').convert('RGB')
shop=shop.filter(ImageFilter.UnsharpMask(2.2,90,2))
W,H=shop.size
def layer():return Image.new('L',(W,H))
from PIL import ImageFont
def word(t,cx,cy,w,size,track,font='fonts/pagella-bold.otf'):
    """mask of t, letter-spaced, centred on poster point cx,cy; shrunk to width w"""
    while True:
        f=ImageFont.truetype(font,size);ws=[f.getlength(c) for c in t];tot=sum(ws)+track*size*(len(t)-1)
        if tot<=w:break
        size-=1
    big=Image.new('L',(W*2,H*2));d=ImageDraw.Draw(big);f2=ImageFont.truetype(font,size*2)
    x=(cx-OX-tot/2)*2;asc=f2.getbbox('H');y=(cy-OY)*2-(asc[1]+asc[3])/2
    for c,cw in zip(t,ws):d.text((x,y),c,font=f2,fill=255);x+=(cw+track*size)*2
    return big.resize((W,H),Image.LANCZOS)
def tint(img,mask,col):return Image.composite(Image.new('RGB',img.size,col),img,mask)
def glow(img,mask,r,k,col):
    g=mask.filter(ImageFilter.GaussianBlur(r)).point(lambda v:min(255,int(v*k)))
    return ImageChops.screen(img,Image.composite(Image.new('RGB',img.size,col),Image.new('RGB',img.size),g))
name=ImageChops.lighter(word('HIRA',859,762,372,111,.13),word('NIAGA',1353,762,376,111,.02))
# halo-lit raised black letters, as on the real sign
shop=glow(shop,name,20,2.0,(255,150,50));shop=glow(shop,name,6,2.6,(255,226,150))
shop=tint(shop,ImageChops.offset(name,3,4).filter(ImageFilter.GaussianBlur(1.5)),(40,0,0))
shop=tint(shop,name,(14,12,12))
edge=ImageChops.subtract(name,ImageChops.offset(name,1,2));shop=tint(shop,edge.point(lambda v:int(v*.45)),(255,214,140))
small=word('Hira Catering Services',857,910,380,40,.01)
shop=tint(shop,small,(255,246,226))
# the official logo, large on the first numeral
logo=Image.open('../hyperframes-hira/assets/hira-logo.png').convert('RGBA');logo=logo.crop(logo.getbbox())
lw=322;logo=logo.resize((lw,round(logo.height*lw/logo.width)),Image.LANCZOS)
a=layer();px,py=353-OX-lw//2,748-OY-logo.height//2;a.paste(logo.getchannel('A'),(px,py))
shop=glow(shop,a,18,.9,(255,170,70))
shop=tint(shop,ImageChops.offset(a,4,6).filter(ImageFilter.GaussianBlur(4)).point(lambda v:int(v*.6)),(30,0,0))
shop.paste(logo,(px,py),logo)
if len(sys.argv)>2:shop.save(sys.argv[2],quality=95,subsampling=0)
shop.crop((140-OX,536-OY,140-OX+1885,536-OY+912)).save(sys.argv[1])
