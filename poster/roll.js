import * as THREE from 'three';
const W=1080,H=1350,K=2;
let seed=77;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[R()*a.length|0];
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z),cv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const ren=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setPixelRatio(K);ren.setSize(W,H);
ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;ren.shadowMap.enabled=true;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,W/H,100,6000);cam.position.z=675/Math.tan(Math.PI/12);
// dark studio: small warm strip in front-left, green rim from the right
const env=new THREE.Scene();env.background=new THREE.Color('#050805');
const box=(x,y,z,w,h,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
box(-6,6,7,2,6,'#ffe3b0',9);box(9,1,-1,3,12,'#ffc46a',4);box(-9,-2,1,1.500,9,'#ffb020',6);box(0,-8,4,8,2,'#ff5a18',3);
scene.environment=new THREE.PMREMGenerator(ren).fromScene(env,.015).texture;
const key=new THREE.DirectionalLight('#ffe2b8',3.2);key.position.set(-700,800,900);key.castShadow=true;key.shadow.mapSize.set(4096,4096);Object.assign(key.shadow.camera,{left:-800,right:800,top:800,bottom:-800,near:10,far:3500});key.shadow.normalBias=2;scene.add(key);
const rim=new THREE.DirectionalLight('#ffb347',1.6);rim.position.set(900,200,-300);scene.add(rim);
const std=(c,r,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.8,clearcoatRoughness:.15,...o});
// smooth value noise for lumpy meat
const hash=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)},sm=t=>t*t*(3-2*t),L=(a,b,t)=>a+(b-a)*t;
function noise(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=sm(x-i),v=sm(y-j),w=sm(z-k),h=(a,b,c)=>hash(i+a,j+b,k+c);
 return L(L(L(h(0,0,0),h(1,0,0),u),L(h(0,1,0),h(1,1,0),u),v),L(L(h(0,0,1),h(1,0,1),u),L(h(0,1,1),h(1,1,1),u),v),w)*2-1}
function meat(){const G=new THREE.SphereGeometry(1,160,120),p=G.attributes.position,c=new Float32Array(p.count*3),s=rr(0,90),C=new THREE.Color(),A=new THREE.Color('#c9640f'),B=new THREE.Color('#7a2a06'),K0=new THREE.Color('#1c0702');
 for(let i=0;i<p.count;i++){const v=V().fromBufferAttribute(p,i),q=e=>Math.sign(e)*Math.pow(Math.abs(e),.72);
  const n1=noise(v.x*1.300+s,v.y*1.300,v.z*1.300),n2=noise(v.x*4+s,v.y*4,v.z*4),n3=noise(v.x*13+s,v.y*13,v.z*13),n4=noise(v.x*30+s,v.y*30,v.z*30);
  const k=1+.17*n1+.06*n2+.013*n3+.003*n4,o=V(q(v.x),q(v.y),q(v.z)).multiplyScalar(k);p.setXYZ(i,o.x*66,o.y*47,o.z*58);
  let ch=THREE.MathUtils.smoothstep(n1*.5+n2*.6+n3*.35,.08,.5);const bar=Math.abs(((v.y*1.100+v.x*.7+s)%.62+.62)%.62-.31);ch=Math.max(ch,(1-THREE.MathUtils.smoothstep(bar+n3*.05,.04,.11))*.9);
  C.copy(A).lerp(B,Math.min(1,Math.max(0,.45+n2*.7+n3*.4))).lerp(K0,ch*.9).toArray(c,i*3)}
 G.setAttribute('color',new THREE.BufferAttribute(c,3));G.computeVertexNormals();return new THREE.Mesh(G,std('#fff',.38,{vertexColors:true,clearcoat:.75,clearcoatRoughness:.22}))}
const sat=new THREE.Group(),wood=std('#dcb878',.65,{clearcoat:0});
const st=new THREE.Mesh(new THREE.CylinderGeometry(7,7,1100,20),wood);st.position.y=-150;sat.add(st);const tip=new THREE.Mesh(new THREE.ConeGeometry(7,44,20),wood);tip.position.y=422;sat.add(tip);
for(let i=0;i<8;i++){const m=meat();m.position.set(rr(-5,5),-300+i*88,rr(-5,5));m.rotation.set(0,rr(0,6),rr(-.12,.12));sat.add(m)}
sat.position.set(985-540,675-960,0);sat.rotation.set(-.1,.1,-.287);
sat.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});scene.add(sat);ren.render(scene,cam);
const layer=id=>{const c=document.getElementById(id);c.width=W*K;c.height=H*K;const g=c.getContext('2d');g.scale(K,K);return g};
let g=layer('c');
const glow=(x,y,r,col,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1};
// heat behind, contact shadow, satay
g.save();g.filter='blur(26px) brightness(0)';g.globalAlpha=.75;g.drawImage(ren.domElement,-18,16,W,H);g.restore();
g.drawImage(ren.domElement,0,0,W,H);
// light layer, screened over everything (black = no effect)
g=layer('f');g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';glow(900,1340,340,'#ff6a00',.55);
// smoke
g.save();g.filter='blur(22px)';for(let i=0;i<46;i++){const t=i/46,x=930+Math.sin(t*7)*46*(.4+t)+rr(-22,22),y=900-t*760;g.globalAlpha=.06*(1-t);g.fillStyle='#d8ffe0';g.beginPath();g.ellipse(x,y,26+70*t,46,rr(-.5,.5),0,7);g.fill()}g.restore();
// embers rise from the satay with short motion trails
for(let i=0;i<230;i++){const t=Math.pow(R(),1.5),x=rr(760,1090)-t*rr(-60,420),y=1350-t*1330;if((y>500&&x<905&&y<870)||(y>870&&x<720))continue;const s=rr(.6,2.600)*(1-t*.4),a=-1.57+rr(-.5,.35),l=s*rr(2,8);
 g.globalAlpha=rr(.4,1);g.strokeStyle=pick(['#ffb52e','#ff7a1a','#ffe08a']);g.lineCap='round';g.lineWidth=s;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();glow(x,y,s*6,'#ff8a1a',.55)}
