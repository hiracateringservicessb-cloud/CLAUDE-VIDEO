import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import glyphs from './anton2027.js';
const W=1080,H=1350,K=2,HZ=560,FL=748,D=1500; // horizon and wall-foot in poster px; camera distance
let seed=118;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[R()*a.length|0];
const layer=()=>{const c=document.createElement('canvas');c.width=W*K;c.height=H*K;const g=c.getContext('2d');g.scale(K,K);return g};
const lin=(g,y0,y1,st)=>{const q=g.createLinearGradient(0,y0,0,y1);st.forEach(([o,c])=>q.addColorStop(o,c));return q};
const rad=(g,x,y,r,st)=>{const q=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([o,c])=>q.addColorStop(o,c));return q};
const SUN=[258,350];

/* ---------- the morning outside ---------- */
const o=layer();
o.fillStyle=lin(o,230,640,[[0,'#3f93b5'],[.28,'#86bdb8'],[.5,'#ffd17c'],[.72,'#ffa63d'],[1,'#ffd27a']]);o.fillRect(0,0,W,H);
for(let i=0;i<70;i++){const y=rr(250,540),x=rr(0,W);o.save();o.filter=`blur(${rr(4,11)}px)`;o.globalAlpha=rr(.15,.5);o.fillStyle=y<400?'#fff3dc':'#ffb86b';o.beginPath();o.ellipse(x,y,rr(40,150),rr(3,11),rr(-.08,.04),0,7);o.fill();o.restore()}
o.fillStyle=rad(o,...SUN,620,[[0,'rgba(255,244,205,1)'],[.08,'rgba(255,232,160,.85)'],[.3,'rgba(255,200,90,.42)'],[1,'rgba(255,170,60,0)']]);o.fillRect(0,0,W,H);
const ridge=(y,a,f,c0,c1,s)=>{o.beginPath();o.moveTo(0,H);for(let x=0;x<=W;x+=3)o.lineTo(x,y-a*(Math.sin(x*f+s)+.5*Math.sin(x*f*2.3+s*2)+.22*Math.sin(x*f*6.1+s*3)+.07*Math.sin(x*f*23)));o.lineTo(W,H);o.fillStyle=lin(o,y-a*1.6,y+90,[[0,c0],[1,c1]]);o.fill()};
// everything on the ground sits 78px higher so the banquet shows above the sill
o.save();o.translate(0,-78);
ridge(548,34,.006,'#c9b77c','#ffdf9c',1);
o.save();o.translate(0,600);o.scale(1,.86);o.translate(0,-600);
// skyline: twin towers, communications tower, Merdeka-style spire, blocks
const sky=(x,w,h,c='#a08a52')=>{const g=o.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#ffd98a');g.addColorStop(.35,c);g.addColorStop(1,'#7d7142');o.fillStyle=g;o.fillRect(x,600-h,w,h)};
for(let x=-10;x<W;x+=rr(16,34)){const w=rr(14,30),h=rr(34,120);sky(x,w,h);o.fillStyle='rgba(255,232,170,.5)';for(let y=606-h;y<596;y+=6)for(let q=x+3;q<x+w-3;q+=5)if(R()<.4)o.fillRect(q,y,2,2.5)}
const tower=(x)=>{const c=['#8d7c48','#6f683c'];[[15,150],[13,190],[10,220],[7,240],[4,254]].forEach(([w,h])=>{const g=o.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'#ffe09a');g.addColorStop(.4,c[0]);g.addColorStop(1,c[1]);o.fillStyle=g;o.fillRect(x-w,600-h,w*2,h)});o.fillRect(x-1,600-288,2,40);o.strokeStyle='rgba(255,236,180,.45)';o.lineWidth=1;for(let y=600-216;y<600;y+=6){o.beginPath();o.moveTo(x-12,y);o.lineTo(x+12,y);o.stroke()}};
tower(655);tower(703);o.fillStyle='#8d7c48';o.fillRect(668,508,22,5);
o.fillStyle='#857744';o.beginPath();o.moveTo(385,600);o.lineTo(391,400);o.lineTo(397,400);o.lineTo(403,600);o.fill();o.beginPath();o.ellipse(394,398,13,10,0,0,7);o.fill();o.fillRect(392.500,345,3,50);
o.beginPath();o.moveTo(915,600);o.lineTo(921,400);o.lineTo(938,355);o.lineTo(940,300);o.lineTo(943,355);o.lineTo(956,410);o.lineTo(962,600);o.fill();
o.restore();
const mist=(y,h,a)=>{o.fillStyle=lin(o,y-h,y+h,[[0,'rgba(255,226,160,0)'],[.5,`rgba(255,226,160,${a})`],[1,'rgba(255,226,160,0)']]);o.fillRect(0,y-h,W,2*h)};
mist(585,60,.85);
ridge(612,9,.013,'#8f9a4c','#c3b661',4);mist(622,26,.6);
// trees, backlit
function tree(x,y,s,d){for(let i=0;i<90;i++){const a=rr(0,6.28),r=Math.sqrt(R())*s,px=x+Math.cos(a)*r*1.1,py=y-s*.9+Math.sin(a)*r*.75,l=(x-px)/s*.5+(y-s*.9-py)/s*.6+.35;o.fillStyle=`rgb(${(d[0]+l*150)|0},${(d[1]+l*110)|0},${(d[2]+l*24)|0})`;o.beginPath();o.ellipse(px,py,rr(3,8)*s/38,rr(2,6)*s/38,rr(0,3),0,7);o.fill()}o.fillStyle='#3a2f12';o.fillRect(x-s*.05,y-s*.35,s*.1,s*.45)}
for(let x=0;x<W;x+=rr(24,44))tree(x,rr(652,662),rr(24,40),[66,92,30]);
function palm(x,y,h,b){o.strokeStyle='#4a3a16';o.lineCap='round';o.lineWidth=5;o.beginPath();o.moveTo(x,y);o.quadraticCurveTo(x+b*.2,y-h*.6,x+b,y-h);o.stroke();
 for(let i=0;i<11;i++){const a=-3.5+i*.39,L=h*.36*rr(.85,1.1),ex=x+b+Math.cos(a)*L,ey=y-h+Math.sin(a)*L*.62+L*.34,cx=x+b+Math.cos(a)*L*.55,cy=y-h+Math.sin(a)*L*.85-4;
  for(let t=.08;t<=1;t+=.035){const u=1-t,px=u*u*(x+b)+2*u*t*cx+t*t*ex,py=u*u*(y-h)+2*u*t*cy+t*t*ey,l=13*Math.sin(Math.min(1,t*1.2+.15)*2.6)+3;o.strokeStyle=ex<x+b?'#93a23a':'#3f5a20';o.lineWidth=1.5;o.beginPath();o.moveTo(px,py);o.lineTo(px-l*.35,py+l);o.moveTo(px,py);o.lineTo(px+l*.45,py+l*.9);o.stroke()}}}
palm(330,690,235,16);palm(520,690,170,-14);palm(800,690,250,-10);palm(1010,690,190,18);palm(95,690,150,-12);
// lawn
o.fillStyle=lin(o,652,760,[[0,'#c9bf4a'],[.35,'#7f9a30'],[1,'#2f5a1c']]);o.fillRect(0,656,W,200);
for(let i=0;i<2600;i++){const y=rr(658,780);o.globalAlpha=.35;o.strokeStyle=pick(['#e8d765','#4d7a22','#9fb43c']);o.lineWidth=1;o.beginPath();const x=rr(0,W);o.moveTo(x,y);o.lineTo(x+rr(-2,2),y-rr(2,6));o.stroke()}o.globalAlpha=1;
// marquee canopies
function canopy(x,w){const y=640,h=58;o.fillStyle='#d9c690';for(const q of[x+3,x+w-6])o.fillRect(q,y,3,52);const g=o.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#fff8e0');g.addColorStop(.5,'#f3dfae');g.addColorStop(1,'#c4ab72');o.fillStyle=g;o.beginPath();o.moveTo(x-6,y);o.quadraticCurveTo(x+w*.4,y-12,x+w/2,y-h);o.quadraticCurveTo(x+w*.6,y-12,x+w+6,y);o.lineTo(x+w+6,y+8);for(let i=6;i>=0;i--)o.quadraticCurveTo(x-6+(w+12)*(i+.5)/7,y+17,x-6+(w+12)*i/7,y+8);o.fill()}
canopy(215,95);canopy(440,95);canopy(735,95);canopy(845,95);
// banquet tables with chafing dishes and flowers
function table(x,y,w){const h=34;o.fillStyle='rgba(20,40,10,.35)';o.beginPath();o.ellipse(x+w/2+8,y+h,w/2+8,5,0,0,7);o.fill();o.fillStyle=lin(o,y,y+h,[[0,'#fffaf0'],[.2,'#ffeecb'],[1,'#c9ad78']]);o.fillRect(x,y,w,h);o.strokeStyle='rgba(150,110,50,.35)';o.lineWidth=2;for(let q=x+6;q<x+w;q+=9){o.beginPath();o.moveTo(q,y+5);o.lineTo(q+rr(-2,2),y+h);o.stroke()}
 for(let q=x+16,i=0;q<x+w-8;q+=27,i++){if(i%3==2){for(let k=0;k<14;k++){o.fillStyle=pick(['#ff5a3c','#ffd200','#fff','#5f9a2a','#e5281e']);o.beginPath();o.arc(q+rr(-7,7),y-rr(3,15),rr(1.5,3.200),0,7);o.fill()}}
  else{const g=o.createLinearGradient(q-11,0,q+11,0);g.addColorStop(0,'#fff');g.addColorStop(.45,'#c9b98c');g.addColorStop(1,'#6d6040');o.fillStyle=g;o.beginPath();o.ellipse(q,y-6,11,10,0,Math.PI,0);o.fill();o.fillRect(q-12,y-6,24,4);o.beginPath();o.arc(q,y-17,1.8,0,7);o.fill()}}}
table(60,676,235);table(320,676,190);table(560,676,190);table(790,676,220);
o.restore();
// festoon lights
for(const[y,s]of[[405,34],[440,46]]){for(let k=0;k<5;k++){const x0=k*230-60+(y==440?90:0),x1=x0+230;o.strokeStyle='rgba(70,50,20,.6)';o.lineWidth=1.2;o.beginPath();o.moveTo(x0,y);o.quadraticCurveTo((x0+x1)/2,y+s*1.6,x1,y);o.stroke();for(let t=0;t<1;t+=.083){const x=x0+230*t,yy=y+s*1.6*2*t*(1-t);o.fillStyle=rad(o,x,yy+4,11,[[0,'rgba(255,248,210,1)'],[.25,'rgba(255,220,120,.8)'],[1,'rgba(255,190,70,0)']]);o.fillRect(x-11,yy-7,22,22)}}}
o.fillStyle=rad(o,...SUN,60,[[0,'#fff'],[.35,'#fffbe6'],[1,'rgba(255,240,190,0)']]);o.fillRect(100,250,400,250);

/* ---------- people, painted as cut-outs (box 120 x 230, feet at y=226) ---------- */
const people=(g,mode)=>{ // mode 0 = body, 1 = rim light
 const S=(x,y,w,f)=>{g.save();g.translate(x,y);g.scale(w,w);f();g.restore()};
 const limb=(pts,w)=>{g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);pts.length==3?g.quadraticCurveTo(...pts[1],...pts[2]):g.lineTo(...pts[1]);g.stroke()};
 const sh=d=>g.fill(new Path2D(d));const el=(x,y,a,b)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()};
 const trousers=()=>sh('M-19 104Q-22 160-19 218Q-19 226-27 228L-6 228Q-4 200-1 128Q4 200 6 228L27 228Q19 226 19 218Q22 160 19 104Z');
 const legsArmsTorso=()=>{trousers();sh('M-7 26Q-8 38-18 41Q-31 44-31 60L-22 114L22 114L31 60Q31 44 18 41Q8 38 7 26Z')};
 S(610,0,1,()=>{ // father
  legsArmsTorso();el(0,14,12,15);el(-12,15,2.500,4);el(12,15,2.500,4);limb([[-26,50],[-37,86],[-42,120]],11);limb([[26,50],[37,86],[43,124]],11)});
 S(452,8,.955,()=>{ // mother: headscarf and long dress
  sh('M0-3C-17-3-18 16-16 26C-15 38-27 44-29 58C-20 66 20 66 29 58C27 44 15 38 16 26C18 16 17-3 0-3Z');
  sh('M-27 50Q-24 80-22 98Q-34 160-39 219Q0 230 39 219Q34 160 22 98Q24 80 27 50Z');limb([[25,56],[35,88],[42,122]],11);limb([[-25,56],[-34,90],[-33,122]],11);el(-11,227,8,4);el(11,227,8,4)});
 S(532,78,.655,()=>{ // girl
  el(0,16,15,17);sh('M-15 14Q-19 40-13 50L13 50Q19 40 15 14Z');sh('M-20 50Q-14 44 0 44Q14 44 20 50L17 92Q32 130 38 160Q0 170-38 160Q-32 130-17 92Z');limb([[-10,160],[-10,220]],11);limb([[10,160],[10,220]],11);el(-13,225,10,5);el(13,225,10,5);limb([[-19,55],[-38,64],[-55,64]],9);limb([[19,55],[38,62],[54,64]],9)});
 S(690,72,.68,()=>{ // boy
  legsArmsTorso();el(0,15,14,16);limb([[-26,52],[-40,64],[-54,76]],11);limb([[26,50],[34,86],[33,116]],11)});
 S(822,2,.985,()=>{ // chef with cloche
  trousers();sh('M-7 26Q-8 38-19 41Q-32 44-32 62Q-27 90-27 136L27 136Q27 90 32 62Q32 44 19 41Q8 38 7 26Z');el(0,14,12,15);
  sh('M-13 9L-15-7Q-31-10-26-24Q-20-35-9-31Q0-41 10-31Q22-34 27-23Q30-10 15-7L13 9Z');
  limb([[-27,52],[-46,84],[-24,104]],11);limb([[27,54],[50,76]],12);limb([[50,76],[58,32]],10);el(60,25,33,3.500);g.beginPath();g.ellipse(60,22,26,24,0,Math.PI,0);g.fill();el(60,-4,3.500,3.500)});
};
const PH=236,cw=document.createElement('canvas');cw.width=W*3;cw.height=300*3;const pg=cw.getContext('2d');pg.scale(3,3);pg.translate(0,60);
pg.fillStyle=pg.strokeStyle='#e79a35';people(pg);
const inner=document.createElement('canvas');inner.width=cw.width;inner.height=cw.height;const ig=inner.getContext('2d');ig.scale(3,3);ig.translate(0,60);ig.fillStyle=ig.strokeStyle='#07140b';people(ig);
// keep the dark body, eroded from the sun side, so a thin gold rim is left
{const t=document.createElement('canvas');t.width=cw.width;t.height=cw.height;const q=t.getContext('2d');q.drawImage(inner,0,0);q.globalCompositeOperation='destination-in';q.drawImage(inner,2.500,3);pg.setTransform(1,0,0,1,0,0);pg.drawImage(t,0,0)}

/* ---------- 3D wall and floor ---------- */
const ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(K);ren.setSize(W,H);ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(2*Math.atan(675/D)*180/Math.PI,W/H,50,6000);cam.position.z=D;cam.setViewOffset(W,H,0,675-HZ,W,H);
const FY=HZ-FL; // floor height in world units (camera is at y = 0)
const tex=(n,base,f)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,n,n);f(g,n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t};
const blot=(cols,k,a,rmax)=>(g,n)=>{for(let i=0;i<k;i++){const x=rr(0,n),y=rr(0,n),r=rr(4,rmax);g.globalAlpha=rr(.02,a);for(const dx of[-n,0,n])for(const dy of[-n,0,n]){if(x+dx<-r||x+dx>n+r||y+dy<-r||y+dy>n+r)continue;g.fillStyle=rad(g,x+dx,y+dy,r,[[0,pick(cols)],[1,'rgba(0,0,0,0)']]);g.fillRect(x+dx-r,y+dy-r,2*r,2*r)}}g.globalAlpha=1;for(let i=0;i<n*n/14;i++){g.fillStyle=R()<.5?'rgba(255,255,255,.045)':'rgba(0,0,0,.09)';g.fillRect(rr(0,n),rr(0,n),rr(1,2.500),rr(1,2.500))}};
const wallT=tex(1024,'#1c6b3c',blot(['#0d4a26','#2f8a52','#13562e'],900,.4,120));wallT.repeat.set(1/900,1/900);
const TH=150,x0=glyphs[0].b.x1,x1=glyphs[3].b.x2,sc=926/(x1-x0),top=glyphs[1].b.y1,TOP=236;
const M=v=>new THREE.Vector2((v.x-x0)*sc-463,HZ-(TOP+(v.y-top)*sc));
const wall=new THREE.Shape([[-1500,FY-6],[1500,FY-6],[1500,1500],[-1500,1500]].map(p=>new THREE.Vector2(...p))),solids=[wall];
for(const q of glyphs){const p=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${q.d}"/></svg>`).paths[0];for(const s of SVGLoader.createShapes(p)){const e=s.extractPoints(24),cl=a=>{a=a.map(M);return a.filter((v,i)=>v.distanceTo(a[(i+1)%a.length])>.3)};wall.holes.push(new THREE.Path(cl(e.shape)));for(const h of e.holes)solids.push(new THREE.Shape(cl(h)))}}
const front=new THREE.MeshStandardMaterial({map:wallT,bumpMap:wallT,bumpScale:3,roughness:.92}),reveal=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:2});
for(const s of solids){const G=new THREE.ExtrudeGeometry(s,{depth:TH,steps:14,bevelEnabled:false,curveSegments:1}),p=G.attributes.position,n=G.attributes.normal,c=new Float32Array(p.count*3),C=new THREE.Color(),far=new THREE.Color('#ffc24d'),near=new THREE.Color('#7a3a06');
 for(let i=0;i<p.count;i++){const t=p.getZ(i)/TH,l=Math.max(0,n.getX(i)*.5+n.getY(i)*.35+.15);C.copy(far).lerp(near,Math.pow(t,.75)).multiplyScalar(.8+.5*l+.05*Math.sin(p.getX(i)*.21+p.getY(i)*.17)).toArray(c,i*3)}
 G.setAttribute('color',new THREE.BufferAttribute(c,3));const m=new THREE.Mesh(G,[front,reveal]);m.position.z=-TH;scene.add(m);
 // a thin sheet casts the shadow, so the whole number lands on the floor
 let q=s;if(s===wall){q=new THREE.Shape([[-1500,FY-80],[1500,FY-80],[1500,1500],[-1500,1500]].map(p=>new THREE.Vector2(...p)));q.holes=wall.holes}
 const k=new THREE.Mesh(new THREE.ExtrudeGeometry(q,{depth:3,bevelEnabled:false,curveSegments:1}),new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));k.position.z=-3;k.castShadow=true;scene.add(k)}
const floorT=tex(1024,'#3d5a45',blot(['#26402f','#5b7a60','#1f3527'],700,.4,140));floorT.repeat.set(4,3);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(3600,2700),new THREE.MeshStandardMaterial({map:floorT,bumpMap:floorT,bumpScale:2,roughness:.55}));floor.rotation.x=-Math.PI/2;floor.position.set(0,FY,700);floor.receiveShadow=true;scene.add(floor);
const pt=new THREE.CanvasTexture(cw);pt.colorSpace=THREE.SRGBColorSpace;pt.anisotropy=16;
const PZ=170,pm=new THREE.Mesh(new THREE.PlaneGeometry(W,300),new THREE.MeshBasicMaterial({map:pt,alphaTest:.5,side:2,toneMapped:false}));
const ps=.86;pm.scale.setScalar(ps);pm.position.set(-60,FY+(150-(300-60-227))*ps,PZ);pm.castShadow=true;scene.add(pm);
const sun=new THREE.DirectionalLight('#ff9a2c',3.4);sun.position.set(-190,800,-1250);sun.target.position.set(0,0,0);sun.castShadow=true;sun.shadow.mapSize.set(8192,8192);Object.assign(sun.shadow.camera,{left:-1300,right:1300,top:1000,bottom:-1000,near:100,far:4500});sun.shadow.bias=-.0008;sun.shadow.radius=6;scene.add(sun,sun.target);
scene.add(new THREE.AmbientLight('#9fe0b5',.22));
const fill=new THREE.PointLight('#ffcf80',2.200,0,0);fill.position.set(-250,260,700);scene.add(fill);
ren.render(scene,cam);
const full=layer();full.drawImage(ren.domElement,0,0,W,H);
// people alone, for the last pass
const hid=scene.children.filter(m=>m!==pm&&m.isMesh);hid.forEach(m=>m.visible=false);ren.render(scene,cam);const folk=layer();folk.drawImage(ren.domElement,0,0,W,H);hid.forEach(m=>m.visible=true);
// wall and floor without people in view (their shadows stay)
pm.material.colorWrite=false;pm.material.depthWrite=false;ren.render(scene,cam);const room=layer();room.drawImage(ren.domElement,0,0,W,H);
// a pass with only the lit openings, for rays and the floor reflection
const mask=layer();mask.drawImage(o.canvas,0,0,W,H);mask.globalCompositeOperation='destination-out';mask.drawImage(room.canvas,0,0,W,H);

/* ---------- composite ---------- */
const c=document.getElementById('c');c.width=W*K;c.height=H*K;const g=c.getContext('2d');g.scale(K,K);
g.drawImage(o.canvas,0,0,W,H);g.drawImage(room.canvas,0,0,W,H);
// sunlight on the floor softens with distance from the wall
for(const[y,b]of[[FL+4,2],[FL+45,5],[FL+100,10],[FL+150,15]]){g.save();g.beginPath();g.rect(0,y,W,H);g.clip();g.filter=`blur(${b}px)`;g.drawImage(room.canvas,0,0,W,H);g.restore()}
// light that spills from the openings; the openings themselves stay crisp
const lt=layer();lt.fillStyle='#000';lt.fillRect(0,0,W,H);lt.globalCompositeOperation='lighter';
const soft=layer();soft.filter='blur(5px)';soft.drawImage(mask.canvas,0,0,W,H);
lt.save();lt.filter='blur(30px)';lt.globalAlpha=.42;lt.drawImage(mask.canvas,0,0,W,H);lt.restore();
for(let i=1;i<130;i++){const s=1+i*.0065;lt.globalAlpha=.0115*(1-i/130);lt.drawImage(soft.canvas,SUN[0]*(1-s),SUN[1]*(1-s),W*s,H*s)}
lt.globalAlpha=.55;lt.fillStyle=rad(lt,470,FL+60,520,[[0,'rgba(255,170,60,.6)'],[1,'rgba(255,140,30,0)']]);lt.save();lt.beginPath();lt.rect(0,FL,W,400);lt.clip();lt.translate(0,(FL+60)*.7);lt.scale(1,.3);lt.fillRect(-200,FL-900,1500,2400);lt.restore();
lt.globalCompositeOperation='multiply';lt.globalAlpha=1;lt.fillStyle='#ffc777';lt.fillRect(0,0,W,H);
lt.globalCompositeOperation='destination-out';lt.globalAlpha=.88;lt.drawImage(mask.canvas,0,0,W,H);
g.globalCompositeOperation='screen';g.drawImage(lt.canvas,0,0,W,H);
g.globalCompositeOperation='source-over';g.drawImage(folk.canvas,0,0,W,H);g.globalCompositeOperation='screen';
g.globalAlpha=1;g.fillStyle=rad(g,...SUN,260,[[0,'rgba(255,225,140,.8)'],[.2,'rgba(255,180,70,.3)'],[1,'rgba(255,150,40,0)']]);g.fillRect(0,0,W,H);
for(let i=0;i<120;i++){const x=rr(30,1050),y=rr(260,1000),r=rr(1,3.500);g.globalAlpha=rr(.15,.7);g.fillStyle=rad(g,x,y,r*2.500,[[0,'#ffe7a8'],[1,'rgba(255,180,70,0)']]);g.fillRect(x-9,y-9,18,18)}
g.globalAlpha=1;g.globalCompositeOperation='multiply';
g.fillStyle=lin(g,0,H,[[0,'#6c8a76'],[.17,'#fff'],[.6,'#fff'],[.71,'#5d6f5c'],[1,'#14241a']]);g.fillRect(0,0,W,H);
const vg=g.createLinearGradient(0,0,W,0);vg.addColorStop(0,'#9db0a4');vg.addColorStop(.14,'#fff');vg.addColorStop(.86,'#fff');vg.addColorStop(1,'#9db0a4');g.fillStyle=vg;g.fillRect(0,0,W,H);
