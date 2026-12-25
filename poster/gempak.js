import * as THREE from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import digits from './digits.js';
const W=1080,H=1350,K=2;
let seed=2027;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[R()*a.length|0];
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const out=document.getElementById('c');out.width=W*K;out.height=H*K;const g=out.getContext('2d');g.scale(K,K);

/* ---------- sky + fireworks (2D, additive) ---------- */
let gr=g.createRadialGradient(540,640,40,540,640,950);
gr.addColorStop(0,'#0c5f2a');gr.addColorStop(.38,'#053a19');gr.addColorStop(.75,'#021d0e');gr.addColorStop(1,'#010f07');
g.fillStyle=gr;g.fillRect(0,0,W,H);
g.globalCompositeOperation='lighter';
function glow(x,y,r,c,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1}
function burst(x,y,rad,n,cols,drop=.16,w=2.4){
 glow(x,y,rad*1.15,cols[0],.34);
 for(let i=0;i<n;i++){const a=i/n*6.2832+rr(-.05,.05),l=rad*Math.sqrt(rr(.25,1)),c=pick(cols);
  g.globalCompositeOperation='source-over';let px=x+Math.cos(a)*l*.12,py=y+Math.sin(a)*l*.12;g.lineCap='round';
  for(let s=1;s<=16;s++){const t=.12+.88*s/16,e=1-(1-t)**1.7,nx=x+Math.cos(a)*l*e,ny=y+Math.sin(a)*l*e+drop*rad*t*t;
   g.globalAlpha=.12+.8*t*t;g.strokeStyle=c;g.lineWidth=w*(.35+.85*t);g.beginPath();g.moveTo(px,py);g.lineTo(nx,ny);g.stroke();px=nx;py=ny}
  g.globalCompositeOperation='lighter';g.globalAlpha=1;glow(px,py,w*6,c,.9);g.fillStyle='#fff';g.beginPath();g.arc(px,py,w*.85,0,7);g.fill()}
 glow(x,y,rad*.3,'#fff3b0',.8)}
const GOLD=['#ffc21a','#ffdf6b','#ff9d1c'],RED=['#ff2a1a','#ff4a30','#ff7a4a'],LIME=['#8cf04a','#c8ff7a','#33d06a'],WARM=['#fff0c0','#ffd200','#ffffff'];
burst(540,610,760,190,GOLD,.05,3);
burst(130,250,235,80,RED);burst(965,215,225,80,LIME);
burst(75,820,190,64,LIME);burst(1010,800,200,64,RED);
burst(215,1130,150,50,WARM);burst(880,1120,160,54,GOLD);
g.globalCompositeOperation='source-over';

/* ---------- 3D ---------- */
const mk=()=>{const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(K);r.setSize(W,H);
 r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=.92;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;return r};
const ren=mk(),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W/H,100,6000);cam.position.set(0,0,675/Math.tan(Math.PI/12));
// studio environment: dark green room with warm soft boxes, so the gold has contrast
const env=new THREE.Scene();env.background=new THREE.Color('#0a2a14');
const box=(x,y,z,w,h,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
box(0,9,5,12,3,'#fff4d6',7);box(-9,2,5,2.500,10,'#ffe2a0',5);box(9,0,4,2,10,'#ffd890',4);box(0,-8,6,12,2,'#ff5a28',2.500);box(3,3,11,5,1.500,'#ffffff',4);box(-4,-1,11,3,3,'#ffc64a',1.500);
scene.environment=new THREE.PMREMGenerator(ren).fromScene(env,.02).texture;
const key=new THREE.DirectionalLight('#fff0cf',2.6);key.position.set(-500,900,1300);key.castShadow=true;key.shadow.mapSize.set(4096,4096);
Object.assign(key.shadow.camera,{left:-800,right:800,top:900,bottom:-900,near:100,far:4000});key.shadow.bias=-.0006;key.shadow.normalBias=2;key.shadow.radius=4;scene.add(key);
const gold=new THREE.MeshPhysicalMaterial({color:'#ffffff',vertexColors:true,metalness:.6,roughness:.3,clearcoat:.35,clearcoatRoughness:.12,envMapIntensity:.8});
const red=new THREE.MeshPhysicalMaterial({color:'#c80f0a',metalness:.15,roughness:.28,clearcoat:1,clearcoatRoughness:.1});
const redDark=new THREE.MeshPhysicalMaterial({color:'#8f0a08',metalness:.2,roughness:.35,clearcoat:.8});
const bulbM=new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.500,1.500)});
const bulbs=[];
function digit(ch){
 const grp=new THREE.Group(),b=digits[ch].b,cx=(b.x1+b.x2)/2,cy=(b.y1+b.y2)/2;
 const p=new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${digits[ch].d}"/></svg>`).paths[0];
 const clean=q=>{const o=q.map(v=>new THREE.Vector2(v.x-cx,-(v.y-cy)));return o.filter((v,i)=>v.distanceTo(o[(i+1)%o.length])>.4)};
 for(const s of SVGLoader.createShapes(p)){
  const e=s.extractPoints(20),o=clean(e.shape),hs=e.holes.map(clean),sh=new THREE.Shape(o);sh.holes=hs.map(h=>new THREE.Path(h));
  const add=(opt,m,z)=>{const G=toCreasedNormals(new THREE.ExtrudeGeometry(sh,{steps:1,curveSegments:1,...opt}),.6);
   // caps stay perfectly flat; face colour runs from lemon to amber
   const P=G.attributes.position,Nn=G.attributes.normal,col=new Float32Array(P.count*3),A=new THREE.Color('#fff000'),B=new THREE.Color('#ffb400'),C=new THREE.Color();
   for(let i=0;i<P.count;i+=3){const a=V().fromBufferAttribute(P,i),n=V().fromBufferAttribute(P,i+1).sub(a).cross(V().fromBufferAttribute(P,i+2).sub(a)).normalize();
    for(let k=i;k<i+3;k++){if(Math.abs(n.z)>.999)Nn.setXYZ(k,0,0,Math.sign(n.z));C.copy(A).lerp(B,Math.min(1,Math.max(0,.5-P.getY(k)/400))).toArray(col,k*3)}}
   G.setAttribute('color',new THREE.BufferAttribute(col,3));
   const me=new THREE.Mesh(G,m);me.position.z=z;me.castShadow=me.receiveShadow=true;grp.add(me)};
  add({depth:150,bevelEnabled:true,bevelThickness:8,bevelSize:22,bevelSegments:4},[red,redDark],-150);
  add({depth:26,bevelEnabled:true,bevelThickness:16,bevelSize:12,bevelOffset:-12,bevelSegments:7},gold,20);
  // marquee bulbs on the red rim
  [o,...hs].forEach((pts,k)=>{const path=new THREE.Path([...pts,pts[0]]);
   const n=Math.round(path.getLength()/30),area=THREE.ShapeUtils.area(pts),sg=(area>0?1:-1)*(k?-1:1);
   for(let i=0;i<n;i++){const u=i/n,q=path.getPointAt(u),t=path.getTangentAt(u),m=new THREE.Mesh(new THREE.SphereGeometry(5.6,16,12),bulbM);
    m.position.set(q.x+t.y*11*sg,q.y-t.x*11*sg,11);grp.add(m);bulbs.push(m)}})}
 return grp}
const year=new THREE.Group();
[['2',-228,232,.13],['0',228,232,-.1],['2',-228,-232,.13],['7',228,-232,-.1]].forEach(([c,x,y,ry])=>{const d=digit(c);d.position.set(x,y,0);d.rotation.y=ry;year.add(d)});
year.rotation.set(-.13,0,.05);year.scale.setScalar(.985);year.position.set(0,22,0);scene.add(year);

/* food */
const std=(c,r=.45,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.5,clearcoatRoughness:.3,...o});
function noisy(geo,amp,f){const p=geo.attributes.position,s=rr(0,99);for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),n=Math.sin(v.x*f+s)*Math.sin(v.y*f*1.3+s*2)*Math.cos(v.z*f*1.1+s);v.multiplyScalar(1+amp*n);p.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();return geo}
function charTex(){const c=canvas(512,256),x=c.getContext('2d');x.fillStyle='#b4540f';x.fillRect(0,0,512,256);
 for(let i=0;i<260;i++){x.globalAlpha=rr(.08,.4);x.fillStyle=pick(['#e58a22','#7a2c06','#cf6a14','#f3a53a','#5a1d04']);x.beginPath();x.ellipse(rr(0,512),rr(0,256),rr(5,34),rr(4,16),rr(0,3),0,7);x.fill()}
 x.globalAlpha=.85;x.strokeStyle='#2a0c02';x.lineWidth=13;x.filter='blur(4px)';for(let i=0;i<9;i++){x.beginPath();x.moveTo(i*64-20,50);x.lineTo(i*64+30,210);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function satay(){const o=new THREE.Group(),st=new THREE.Mesh(new THREE.CylinderGeometry(4,4,400,12),std('#e7c88c',.7));st.position.y=-40;o.add(st);
 const tip=new THREE.Mesh(new THREE.ConeGeometry(4,22,12),st.material);tip.position.y=171;o.add(tip);
 for(let i=0;i<5;i++){const m=new THREE.Mesh(noisy(new THREE.SphereGeometry(30,40,30),.16,.1),std('#ffffff',.3,{map:charTex(),clearcoat:1,clearcoatRoughness:.15}));m.scale.set(1.05,.83,.85);m.position.y=-40+i*45;m.rotation.y=rr(0,6);o.add(m)}return o}
function tube(pts,rad,m,seg=60){const c=new THREE.CatmullRomCurve3(pts),G=new THREE.TubeGeometry(c,seg,1,24),p=G.attributes.position;
 for(let i=0;i<=seg;i++){const q=c.getPointAt(i/seg),r=rad(i/seg);for(let j=0;j<25;j++){const k=i*25+j,v=V(p.getX(k),p.getY(k),p.getZ(k)).sub(q).multiplyScalar(r).add(q);p.setXYZ(k,v.x,v.y,v.z)}}G.computeVertexNormals();return new THREE.Mesh(G,m)}
function chilli(){const o=new THREE.Group();o.add(tube([V(0,-90),V(6,-40),V(10,20),V(-2,80),V(-34,130)],t=>Math.max(.3,25*Math.pow(Math.sin(Math.min(1,t*5+.35)*1.5708),.8)*Math.pow(1-t,.55)),std('#e01208',.16,{clearcoat:1,clearcoatRoughness:.05})));
 const gm=std('#4f9e22',.4);o.add(tube([V(0,-84),V(-2,-108),V(-16,-140)],t=>t<.25?19-46*t:7-1.500*t,gm,30));const cap=new THREE.Mesh(new THREE.SphereGeometry(21,24,16),gm);cap.scale.y=.5;cap.position.y=-86;o.add(cap);return o}
function lime(){const c=canvas(512,512),x=c.getContext('2d');x.fillStyle='#3f9a1f';x.fillRect(0,0,512,512);const ci=(r,f)=>{x.fillStyle=f;x.beginPath();x.arc(256,256,r,0,7);x.fill()};ci(238,'#f2f8cf');
 for(let i=0;i<9;i++){x.save();x.translate(256,256);x.rotate(i*6.2832/9);const q=x.createRadialGradient(0,-20,5,0,0,215);q.addColorStop(0,'#e4f59a');q.addColorStop(1,'#8ccc2a');x.fillStyle=q;x.beginPath();x.moveTo(0,-20);x.lineTo(-62,-178);x.quadraticCurveTo(0,-250,62,-178);x.closePath();x.fill();
  x.strokeStyle='rgba(245,255,200,.55)';x.lineWidth=2;for(let k=-3;k<4;k++){x.beginPath();x.moveTo(k*2,-50);x.lineTo(k*15,-185);x.stroke()}x.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const f=std('#e8e8e8',.6,{map:t,clearcoat:.15,envMapIntensity:.45});return Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(58,58,15,64),[std('#3f9a1f',.35),f,f]))}
function leaf(){const G=new THREE.PlaneGeometry(70,170,16,30),p=G.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)+85)/170,u=p.getX(i)/35,w=36*Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.9);p.setXYZ(i,u*w,p.getY(i),Math.abs(u)*14+Math.sin(t*3)*24+Math.sin(t*34)*2*Math.abs(u))}G.computeVertexNormals();return new THREE.Mesh(G,std('#4fae2a',.35,{side:2}))}
function put(o,x,y,z,rx,ry,rz,s=1,sc=scene){o.position.set(x-540,675-y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});sc.add(o)}
// thrown outwards from the middle, in front of the numerals' edges
put(satay(),150,520,235,.15,.2,.62,.8);put(satay(),915,945,235,-.15,.2,-2.300,.8);
put(chilli(),985,415,150,.2,.4,-.75,.95);put(chilli(),125,905,190,.2,-.3,2.150,.95);
put(lime(),985,640,130,1.900,.3,.35,.95);put(lime(),82,712,130,1.850,-.2,-.5,.85);
put(leaf(),215,1070,230,-.2,.2,2.300,.8);put(leaf(),905,255,160,-.3,.3,-.6,.75);
put(lime(),775,1100,150,1.950,.4,.3,.7);put(chilli(),365,1108,140,.1,.3,1.900,.6);
// confetti
const cols=['#ffd200','#e5281e','#8fe04f','#fffaea','#ffb000'];
for(let i=0;i<170;i++){const x=rr(-20,1100),y=rr(150,1330);if(y>1120&&x>330&&x<750)continue;const m=new THREE.Mesh(new THREE.PlaneGeometry(rr(8,17),rr(12,26)),new THREE.MeshStandardMaterial({color:pick(cols),roughness:.3,metalness:.35,side:2}));
 const mid=x>150&&x<930&&y>240&&y<1040;put(m,x,y,mid?-260:rr(-200,260),rr(0,6),rr(0,6),rr(0,6));m.castShadow=false}
ren.render(scene,cam);
// contact halo behind the numerals so they separate from the fireworks
g.save();g.filter='blur(44px) brightness(0)';g.globalAlpha=.6;g.drawImage(ren.domElement,0,12,W,H);g.restore();
g.drawImage(ren.domElement,0,0,W,H);
// bulb bloom
g.globalCompositeOperation='lighter';scene.updateMatrixWorld(true);
for(const m of bulbs){const v=m.getWorldPosition(V(0,0)).project(cam);glow((v.x+1)*540,(1-v.y)*675,17,'#ffb52e',.5)}
// star glints on the gold
for(const [x,y,s] of [[183,262,62],[868,300,50],[905,735,56],[215,960,44]]){glow(x,y,s*.8,'#fff2c0',.75);g.fillStyle='#fff';for(const a of[0,1.5708]){g.save();g.translate(x,y);g.rotate(a+.1);g.beginPath();g.moveTo(-s,0);g.quadraticCurveTo(0,1.500,s,0);g.quadraticCurveTo(0,-1.500,-s,0);g.moveTo(-s,0);g.quadraticCurveTo(0,4,s,0);g.quadraticCurveTo(0,-4,-s,0);g.fill();g.restore()}}
// embers
for(let i=0;i<150;i++){const x=rr(0,W),y=rr(0,H);if(y<165||(y>1110&&x>330&&x<750)||(x>90&&x<980&&y>210&&y<1090))continue;glow(x,y,rr(3,9),pick(GOLD),.8)}
g.globalCompositeOperation='source-over';
// out-of-focus foreground
const fr=mk(),fs=new THREE.Scene();fs.environment=new THREE.PMREMGenerator(fr).fromScene(env,.02).texture;fs.add(key.clone());
put(satay(),120,1235,200,.2,.3,1.000,1.200,fs);put(chilli(),960,1225,200,.2,.4,-.9,1.350,fs);
fr.render(fs,cam);g.save();g.filter='blur(5px)';g.drawImage(fr.domElement,0,0,W,H);g.restore();
document.body.dataset.ready=1;
