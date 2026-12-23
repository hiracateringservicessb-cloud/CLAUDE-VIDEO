/**
 * Pentas gerbang LED: rekreasi pin 406520303891418647.
 * Fungsi tulen frame -> gambar. Ruang koordinat = 720x1280 (y ke bawah), sama seperti rujukan.
 * Pas 1: cahaya di udara. Pas 2: pantulan lantai. Pas 3: gambar akhir.
 */
import { DATA } from "./ledArchesData.js";

export const LED_FRAMES = DATA.frames; // 119
export const LED_FPS = 24;
const N = DATA.segs, K = DATA.k;

// Pantulan: [x0,y0,x1,y1, gerbang, bahagian, tebal, kuat]. bahagian: 0 atas,1 UL,2 UR,3 L,4 R,5 LL,6 LR
const MIRROR = [
  [315,1048,415,1048,6,0,9,.75],[312,1040,237,980,6,1,3.4,.95],[418,1043,495,985,6,2,3.4,.95],[237,980,238,850,6,3,1.6,.8],[494,985,493,860,6,4,1.6,.8],
  [307,1086,428,1086,5,0,9,.75],[304,1080,222,1012,5,1,3.6,.85],[425,1088,526,1018,5,2,3.6,.85],[222,1012,222,850,5,3,1.6,.8],[509,1010,508,860,5,4,1.6,.8],
  [301,1134,433,1134,4,0,10,.9],[299,1134,207,1045,4,1,4.6,1],[437,1138,549,1048,4,2,4.6,1],[207,1045,206,850,4,3,1.8,.9],[526,1020,526,880,4,4,1.7,.9],
  [284,1187,447,1187,3,0,11,.95],[283,1178,183,1090,3,1,5,1],[480,1178,577,1095,3,2,5,1],[183,1090,184,860,3,3,2.1,.95],[549,1048,548,900,3,4,2,.95],
  [268,1277,478,1277,2,0,11,.9],[266,1276,152,1184,2,1,5.4,.9],[470,1278,600,1184,2,2,5.4,.9],[155,1134,156,880,2,3,2,.8],[578,1095,577,900,2,4,2.3,.95],
  [114,1172,116,905,1,3,2.6,.95],[614,1165,613,900,1,4,2.6,.9],[114,1172,150,1176,1,1,2,.6],
  [60,1262,62,1015,0,3,3.2,.95],[669,1268,668,1020,0,4,3.2,.95],[60,1262,96,1284,0,1,4,.8],[669,1268,640,1286,0,2,4,.6],
  [62,1012,108,948,0,5,4,.85],[655,975,585,872,0,6,2.4,.6],[186,868,142,900,1,5,1.8,.5],
  [-4,1024,58,932,7,4,5,.95],[722,1020,624,884,7,5,3.6,.8],
];
const M = MIRROR.length;
const srcSeg = (a, b) => a * 7 + b; // susunan segmen dalam fit.py

const LIB = /* glsl */ `
precision highp float;
uniform float uF;            // frame 0..118
uniform sampler2D tGlow, tCore, tFog, tNoise;
varying vec2 vUv;
vec3 row(sampler2D t, float s, float q){ return texture2D(t, vec2((s*${K}.+.5+q*${K - 1}.)/${N * K}., (uF+.5)/${DATA.frames}.)).rgb; }
float nz(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return texture2D(tNoise,(i+f+.5)/256.).r; }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*nz(p); p=mat2(1.6,1.2,-1.2,1.6)*p+17.3; a*=.5; } return s/.97; }
float seg(vec2 p, vec4 e, out float q){ vec2 d=e.zw-e.xy; q=clamp(dot(p-e.xy,d)/dot(d,d),0.,1.); return length(p-e.xy-q*d); }
`;
const VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;

const AIR = LIB + /* glsl */ `
uniform vec4 uE[${N}]; uniform vec2 uW[${N}]; // hujung tiub; (lebar, skala)
void main(){ vec2 p=vec2(vUv.x*720.,(1.-vUv.y)*1280.); vec3 c=vec3(0.);
  for(int i=0;i<${N};i++){ float q; float r=max(seg(p,uE[i],q)-uW[i].x*.5,0.); float s=uW[i].y;
    float k=.62*exp(-r/(7.*s))+.30*exp(-r/(30.*s))+.08*exp(-r/(95.*s));
    c+=row(tGlow,float(i),q)*k; }
  gl_FragColor=vec4(c*420./255.,1.); }`;

const MIR = LIB + /* glsl */ `
uniform vec4 uM[${M}]; uniform vec4 uMs[${M}]; // hujung; (segmen sumber, tebal, kuat, bar?)
void main(){ vec2 p=vec2(vUv.x*720.,840.+(1.-vUv.y)*440.); vec3 c=vec3(0.);
  for(int i=0;i<${M};i++){ float q; float d=seg(p,uM[i],q); vec3 l=row(tGlow,uMs[i].x,q);
    float m=max(l.r,max(l.g,l.b)); float lo=min(l.r,min(l.g,l.b));
    float hu=(l.r-l.b)/(m+.02);                        // + merah, - cyan, 0 lilac
    vec3 h=hu>0.?mix(vec3(.50,.46,.58),vec3(.94,.24,.35),smoothstep(.06,.42,hu)):mix(vec3(.50,.46,.58),vec3(.34,.68,.74),smoothstep(.02,.40,-hu));
    float pw=(.55+.45*smoothstep(0.,.35,m))*smoothstep(0.,.06,m)*uMs[i].z;
    float w=uMs[i].y*mix(1.15,1.75,smoothstep(1000.,1200.,p.y))+.4; float k=smoothstep(w*.5+1.2,w*.5-1.2,d)+.16*exp(-d/5.)+.045*exp(-d/24.);
    c+=h*pw*k; }
  gl_FragColor=vec4(c,1.); }`;

const FINAL = LIB + /* glsl */ `
uniform sampler2D tAir, tMir, tDecor;
uniform vec4 uE[${N}]; uniform vec2 uW[${N}]; uniform vec4 uP[20]; uniform vec4 uL[5]; uniform vec3 uRoom;
float T; vec3 RF=vec3(0.); float LEG=0.; vec3 GL=vec3(0.);
vec3 air(vec2 p){ return texture2D(tAir, vec2(p.x/720., 1.-p.y/1280.)).rgb; }
vec3 fogLight(vec2 p){ vec2 g=vec2(p.x/90.,(p.y-760.)/52.); g=clamp(g,vec2(0.),vec2(8.,4.)); vec2 i=floor(g),f=g-i; f=f*f*(3.-2.*f); g=i+f;
  // atlas 45x119: campur dua baris grid
  float r=floor(g.y), k=g.y-r; float y=(uF+.5)/${DATA.frames}.;
  vec3 a=texture2D(tFog,vec2((r*9.+g.x+.5)/45.,y)).rgb, b=texture2D(tFog,vec2((min(r+1.,4.)*9.+g.x+.5)/45.,y)).rgb; return mix(a,b,k); }

// pita asap: rgb terkumpul
vec3 ribbons(vec2 p, float mir){
  vec3 c=vec3(0.);
  for(int a=0;a<5;a++){ vec4 L=uL[a]; float age=uF+1.-L.w; if(age<0.||age>58.) continue;
    float sc=L.z; vec4 e=uE[a*7+3];
    float rise=smoothstep(3.,24.,age);
    float h=(e.w-p.y)/(e.w-e.y);                       // 0 bawah, 1 atas
    float x0=mix(e.z,e.x,clamp(h,0.,1.));
    float grow=smoothstep(0.,10.,age);
    float seed=float(a)*7.7;
    float wob=(fbm(vec2(h*3.2-age*.055+seed,seed+age*.018))-.5);
    float wob2=(nz(vec2(h*8.-age*.12+seed*2.,seed))-.5);
    float inn=float(a)/4.; float amp=sc*rise*mix(1.,.72,inn);
    float off=amp*(-(18.+30.*smoothstep(8.,28.,age))*h*h*h+(11.+8.*smoothstep(12.,30.,age))*sin(6.283*(h*(.95+.35*inn)-age*.016)+.9+inn*2.6)*(1.-.3*h)) + sc*wob*44.*rise + sc*wob2*(14.+30.*smoothstep(20.,36.,age))*rise;
    float top=1.02+rise*mix(.20,-.42,inn), bot=(1.-grow)*.62;
    float body=smoothstep(top,top-.10-.2*rise,h)*smoothstep(bot-.02,bot+.12,h);
    float fold=.35+.65*abs(sin(h*5.2-age*.085+seed));
    float w=sc*mix(8.5,mix(5.,17.,fold),rise)*(.45+.55*smoothstep(top,top-.4,h))*mix(sin(3.14*clamp((h-bot)/(1.-bot),0.,1.))*.75+.3,1.,rise);
    float u=(p.x-x0-off)/w;                             // -1..1 merentas pita
    float soft=mix(.22,.55,smoothstep(20.,50.,age));
    float inside=smoothstep(1.+soft,1.-soft,abs(u));
    float edge=exp(-pow((abs(u)-.82)/.24,2.));
    float tex=mix(1.,.45+.9*fbm(vec2(u*1.4+seed,h*7.-age*.10)),rise);
    float den=inside*mix(.95,.34,rise)+edge*.42*rise;
    float fade=smoothstep(0.,4.,age)*mix(1.,.0,smoothstep(26.,56.,age));
    den*=body*tex*fade*mix(1.,.8,float(a)/5.);
    vec3 l=row(tGlow,float(a*7+3),1.-clamp(h,0.,1.)); float m=max(l.r,max(l.g,l.b))+.004;
    float red=smoothstep(-.12,.25,(l.r-l.b)/m);
    float early=1.-smoothstep(20.,30.,age); red=max(red,early);
    vec3 col=mix(vec3(.20,.60,.68),vec3(.93,.16,.27),red);
    c+=col*den*mix(1.,.62,smoothstep(16.,34.,age)); }
  return c; }

vec2 fogBack(vec2 p){ // (ketumpatan, teduh)
  float n=fbm(vec2(p.x*.009+T*.35,p.y*.018+T*.5)), n2=fbm(vec2(p.x*.028-T*.5,p.y*.040+T*1.1));
  float top=752.-6.*T-44.*(n-.5)-30.*(n2-.5)-12.*exp(-pow((p.x-300.)/90.,2.))*(1.-T)-18.*T*exp(-pow((p.x-400.)/110.,2.));
  float bot=850.+30.*(n-.5)+14.*T;
  float d=smoothstep(top-26.,top+40.,p.y)*smoothstep(bot+52.,bot-14.,p.y);
  float wy=p.y+22.*(n2-.5); float wx=p.x-(590.-14.*T)-26.*(n-.5);
  d=max(d,.75*exp(-wx*wx/(760.))*smoothstep(705.,772.,wy)*smoothstep(860.,790.,p.y)*smoothstep(.05,.5,T)*smoothstep(.32,.62,n2+.12));
  return vec2(d*.95, .97+.50*(n2-.5)+.25*(n-.5)-.20*smoothstep(800.,860.,p.y)); }

vec2 fogFront(vec2 p){
  float n=fbm(vec2(p.x*.010-T*.25,p.y*.013+T*.55)+3.1), n2=fbm(vec2(p.x*.021+T*.3,p.y*.030-T*.6)+9.);
  vec2 w=p+vec2(n-.5,n2-.5)*vec2(64.,46.);
  float f=0., sh=0., sw=.0001;
  for(int i=0;i<10;i++){ vec4 e=mix(uP[i*2],uP[i*2+1],T);
    vec2 q=(w-e.xy)/e.zw; float r=dot(q,q); float g=max(0.,1.-r);
    f=1.-(1.-f)*(1.-smoothstep(0.,q.y<0.?.50:.72,g)*(q.y<0.?1.:mix(1.,.85,q.y)));
    float k=g*g*exp(.02*(e.y-900.)); sh+=k*(1.02-.40*q.y-.08*r); sw+=k; }
  return vec2(f, sh/sw*(.86+.28*n2)); }

void main(){ T=uF/118.; vec2 p=vec2(vUv.x*720.,(1.-vUv.y)*1280.);
  vec3 A=air(p); vec3 c=vec3(6.,9.,15.)/255.;
  vec2 dp=vec2(366.,627.)+(p-vec2(366.,627.))/(1.+.022*T);
  vec4 dec=texture2D(tDecor,vec2(dp.x/720.,1.-dp.y/1280.));
  float haze=.93+.16*fbm(p*.012+vec2(T*.8,-T*.6));
  // wap halus di kiri (kepulan cyan frame 60-80)
  float puff=exp(-dot((p-vec2(28.,560.))/vec2(62.,88.),(p-vec2(28.,560.))/vec2(62.,88.)))*fbm(vec2(p.x*.03,p.y*.024+T*3.))*smoothstep(.30,.42,T)*smoothstep(.78,.6,T);
  if(p.y<760.){
    vec2 rq=(p-vec2(366.,575.))/vec2(105.,125.); rq*=rq; c+=uRoom*exp(-dot(rq,rq));
    c+=A*haze*(1.+puff*1.5)+dec.rgb*dec.a*(A*2.4+.12);
    // skrin belakang
    vec2 b=smoothstep(vec2(0.),vec2(3.),vec2(80.-abs(dp.x-366.),dp.y-637.)); c+=(vec3(.008,.010,.014)+uRoom*.16)*b.x*b.y;
    // pelantar berkilat
    float pl=smoothstep(710.,712.,dp.y)*smoothstep(727.,725.5,dp.y)*smoothstep(118.,116.,abs(dp.x-366.));
    vec3 k=air(vec2(p.x,705.))*(.5+1.1*nz(vec2(dp.x*.16,dp.y*1.1)));
    c=mix(c,vec3(.05,.06,.08)+k*.75,pl);
    c+=vec3(.30,.33,.36)*exp(-pow((dp.y-726.)/.8,2.))*smoothstep(150.,110.,abs(dp.x-366.))*.5;
    c+=.55*exp(-pow((dp.x-366.)/5.,2.)-pow((dp.y-719.)/3.,2.))*nz(vec2(dp.x*.4,dp.y*1.5));
    float below=smoothstep(726.,731.,p.y); c*=mix(1.,.8,below);
    c+=ribbons(p,0.);
    // garis flare + lampu tengah
    vec2 q=p-vec2(366.,627.); float R=length(q)+.001, an=atan(q.y,q.x);
    c+=vec3(.05,.065,.17)*exp(-pow(q.y/2.4,2.))*exp(-abs(q.x)/210.)+vec3(.02,.025,.07)*exp(-pow(q.y/9.,2.))*exp(-abs(q.x)/200.);
    float ray=pow(abs(cos(an*4.+.35)),40.)*.9+pow(abs(cos(an*7.+1.1)),30.)*.5+pow(abs(cos(an*3.-.8)),60.)*.5;
    c+=vec3(1.,.9,.7)*.10*exp(-R/11.)+vec3(1.,.97,.88)*(smoothstep(5.2,2.6,R)*1.1+.50*exp(-R/5.)+ray*.60*exp(-R/8.5)*smoothstep(27.,8.,R));
  } else {
    // ---- lantai basah
    vec2 fp=vec2(366.+(p.x-366.)/(1.+.04*T),700.+(p.y-700.)/(1.+.043*T));
    vec2 mp=vec2(366.+(p.x-366.)/(1.+.016*T),900.+(p.y-900.)/(1.+.02*T));
    float near=smoothstep(860.,1240.,p.y);
    float j1=nz(vec2(mp.x*.012+3.,mp.y*.30))-.5, j2=nz(vec2(mp.x*.03,mp.y*.75)+40.)-.5, j3=nz(vec2(mp.x*.02,mp.y*.075)+80.)-.5;
    // pada bahagian serong riak menjadi jalur mendatar yang lebih panjang
    float dg=smoothstep(.35,1.,near);
    float side=smoothstep(110.,250.,abs(mp.x-366.));      // tepi: garis tegak; tengah: serong pecah
    float jx=(j1*mix(2.,7.,near)+j2*mix(1.5,6.,near))*mix(1.35,.8,side)+j3*mix(1.,11.,near)*side+(nz(vec2(mp.x*.018,mp.y*.42)+31.)-.5)*mix(3.,15.,dg)*(1.-side);
    float jy=(nz(vec2(mp.x*.045,mp.y*.30)+12.)-.5)*mix(8.,20.,near)+(nz(vec2(mp.x*.12,mp.y*.55)+70.)-.5)*10.;
    vec2 u=mp+vec2(jx,jy*.8); vec2 mu=vec2(u.x/720.,1.-(u.y-840.)/440.);
    vec3 r=vec3(0.); for(int i=0;i<5;i++){ float o=float(i)-2.; r+=texture2D(tMir,mu+vec2(o*mix(.6,2.6,near)*(1.-.6*side)/720.,o*.5/440.)).rgb*(i==2?.36:.16); } r*=step(840.,p.y);
    vec3 rb=textureLod(tMir,vec2(mp.x/720.,1.-(mp.y-840.)/440.),5.).rgb;
    float mid=1.-smoothstep(70.,130.,abs(mp.x-366.));
    float br=mix(.55+.70*smoothstep(.28,.70,nz(vec2(mp.x*.045,mp.y*.42)+5.)),.22+1.15*smoothstep(.36,.66,nz(vec2(mp.x*.075,mp.y*.34)+55.)),mid);
    vec3 rf=r*br*1.22; c=vec3(7.,10.,15.)/255.+rb*.17;
    vec4 fd=texture2D(tDecor,vec2(fp.x/720.,1.-fp.y/1280.)); c+=fd.rgb*fd.a*(rb*1.25+.035);
    // jubin
    float ln=exp(-pow((fp.y-1023.+(nz(vec2(fp.x*.03,1.))-.5)*3.)/1.1,2.))*.55+exp(-pow((fp.y-1177.-2.*nz(vec2(fp.x*.02,4.)))/1.5,2.))*.50
      +exp(-pow((fp.y-942.)/.8,2.))*.3+exp(-pow((fp.y-890.)/.7,2.))*.35+exp(-pow((fp.x-366.)/1.1,2.))*.36*smoothstep(840.,1000.,fp.y);
    c+=ln*(rb*1.6+vec3(.16,.19,.22))*(.6+.6*nz(vec2(fp.x*.08,fp.y*.08)));
    c+=vec3(.8,.85,.85)*exp(-pow((fp.x-366.)/1.,2.))*smoothstep(845.,849.,fp.y)*smoothstep(862.,856.,fp.y)*nz(vec2(3.,fp.y*.9))*.9;
    // pantulan asap merah G1
    if(p.x<140.&&p.y>1020.) c+=ribbons(vec2(p.x-6.+jx*.3,640.-(p.y-1010.)*1.05),1.)*.30*smoothstep(26.,16.,uF);
    // kaki pentas gelap antara pelantar dan kabus
    c=mix(c,vec3(5.,7.,11.)/255.+A*.5,smoothstep(850.,800.,p.y)); RF=rf*smoothstep(838.,870.,p.y);
  }
  // ---- kabus belakang
  if(p.y>690.&&p.y<1090.){ vec3 L=fogLight(p); vec2 b=fogBack(p); c=mix(c,L*b.y,b.x);
    // selaput nipis atas lantai
    float n=fbm(vec2(p.x*.010+T*.3,p.y*.014-T*.2)+21.); float mid=exp(-pow((p.x-330.)/mix(92.,60.,T),2.))*mix(1.,.45,T);
    float v=smoothstep(800.,870.,p.y)*smoothstep(1050.+15.*T,930.,p.y+70.*(n-.5))*(1.-mid);
    c=mix(c,L*.60,v*mix(.70,.92,n)); c+=L*.22*(1.-v)*smoothstep(1010.,850.,p.y)*smoothstep(790.,830.,p.y); }
  c+=RF*(1.-c*.35);
  if(p.y>690.) GL=A*smoothstep(740.,775.,p.y)*smoothstep(960.,840.,p.y)*.55;
  // ---- teras tiub
  if(p.y<870.) for(int i=0;i<${N};i++){ float q; vec4 e=uE[i]; float w=uW[i].x*.5;
    if(i==53||i==54){ vec2 o=vec2(i==53?-2.5:2.5,2.); float dk; float d2=seg(p,vec4(e.xy+o,e.zw+o),dk); float cs=smoothstep(w+2.,w+.5,d2)*.75; c=mix(c,vec3(.022,.026,.045),cs); LEG=max(LEG,cs);
      vec2 b=abs(p-(e.zw+vec2(i==53?-27.:27.,-4.))); c=mix(c,vec3(.03,.035,.06),smoothstep(5.,3.,b.x)*smoothstep(20.,15.,b.y)*.85); }
    vec2 dir=normalize(e.zw-e.xy); float d=seg(p,e,q); float al=dot(p-e.xy,dir), len=length(e.zw-e.xy);
    float cap=smoothstep(-1.,.5,al)*smoothstep(len+1.,len-.5,al);
    float m=smoothstep(w+.8,w-.6,d)*cap; if(m>.001){ vec3 k=row(tCore,float(i),q);
      k=mix(k,vec3(1.),.10+.32*smoothstep(w,0.,d)); if(p.y>770.) m*=1.-.45*fogBack(p).x*smoothstep(-26.,0.,al-len); c=mix(c,k,m); if(i==53||i==54) LEG=max(LEG,m); } }
  // ---- kabus depan (kaki gerbang paling depan kekal di hadapan kabus)
  if(p.y>780.&&p.y<1060.){ vec2 f=fogFront(p); f.x*=1.-LEG; vec3 L=fogLight(p); c=mix(c,L*f.y*1.04,f.x*.95*smoothstep(790.,835.,p.y)); }
  c+=GL*(1.-c*.8)*(1.-LEG);
  // butir filem halus
  float g=texture2D(tNoise,fract(p/256.*1.7+vec2(uF*.37,uF*.61))).g-.5; c+=g*.012;
  gl_FragColor=vec4(c,1.); }`;

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

/** Struktur pentas statik (kekuda, lampu, kotak, calar dan titisan lantai). Alfa = pantulan bahan. */
function drawDecor() {
  const S = 1.5, c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
  const g = c.getContext("2d"); g.scale(S, S); const r = rng(7);
  const line = (x0, y0, x1, y1, w, a) => { g.strokeStyle = `rgba(235,225,225,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const box = (x, y, w, h, a) => { g.fillStyle = `rgba(225,228,235,${a})`; g.fillRect(x, y, w, h); };
  for (const x of [341, 346, 383, 388]) line(x, 12, x + (x < 366 ? 3 : -2), 268, 1.6, .42);
  for (let y = 18; y < 265; y += 17) { line(343, y, 387, y, 1.1, .34); if (r() > .45) line(345, y, 385, y + 17, .9, .22); }
  for (const [y, a] of [[84, .16], [101, .24], [121, .34], [141, .34]]) line(y < 110 ? 235 : 185, y, y < 110 ? 500 : 545, y, 1.3, a);
  for (let x = 190; x < 545; x += 27) { if (x > 330 && x < 392) continue; line(x, 121, x + 9, 141, 1, .26); line(x + 14, 101, x + 14, 121, 1, .16); }
  for (const x of [277, 455]) line(x, 84, x, 141, 1.2, .3);
  for (let i = 0; i < 26; i++) { const x = 20 + r() * 680, y = 55 + r() * 210; line(x, y, x + 5 * r(), y + 12 + 10 * r(), .9, .12); }
  box(37, 75, 40, 15, .16); box(656, 77, 40, 15, .16); box(166, 382, 22, 8, .12); box(538, 380, 22, 8, .12);
  for (const x of [262, 463]) { box(x - 9, 163, 17, 2.4, .5); g.strokeStyle = "rgba(230,225,225,.34)"; g.lineWidth = 1.2; g.beginPath(); g.arc(x, 186, 9, Math.PI, 0); g.stroke(); box(x - 12, 184, 7, 5, .3); box(x + 6, 184, 9, 4, .3); }
  for (const x of [152, 580]) { box(x - 6, 186, 13, 3, .26); box(x, 190, 3, 2, .8); }
  for (const x of [270, 281, 330, 409, 430]) { box(x - 3, 280 + (x % 5), 7, 2, .25); }
  // blok di sisi pelantar, kotak lampu kecil
  box(220, 707, 34, 11, .30); box(482, 707, 32, 11, .30); line(170, 727, 560, 727, 1, .16);
  for (let i = 0; i < 16; i++) box(120 + r() * 480, 715 + r() * 14, 1.6, 2, .7);
  for (const x of [325, 316, 391, 430]) box(x, 628, 1.2, 4, .5);
  for (const [x, y] of [[80, 736], [648, 734], [76, 730]]) { g.strokeStyle = "rgba(230,225,225,.22)"; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 5, 0, 5); g.stroke(); line(x + 4, y, x + 4, y + 20, 1.4, .2); }
  // zarah
  for (let i = 0; i < 14; i++) box(30 + r() * 660, 40 + r() * 440, 1.1, 1.6 + r() * 2, .55);
  // lantai: titisan dan calar
  for (let i = 0; i < 46; i++) { const x = 180 + r() * 380, y = 1030 + r() * 245, z = 1.5 + r() * 4; g.strokeStyle = `rgba(235,240,240,${.35 + r() * .5})`; g.lineWidth = 1.1; g.beginPath(); g.ellipse(x, y, z * 1.5, z * .65, 0, 0, 6.3 * (.5 + r() * .5)); g.stroke(); }
  g.strokeStyle = "rgba(235,240,240,.9)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(117, 1122, 13, 8, -.35, 0, 6.3); g.stroke(); g.beginPath(); g.ellipse(90, 1121, 2, 9, .7, 0, 6.3); g.stroke();
  for (let i = 0; i < 90; i++) { const x = 60 + r() * 610, y = 960 + r() * 310, a = (r() - .5) * 1.6, l = 3 + r() * 12; line(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l * .6, .9, .12 + r() * .35); }
  line(388, 1218, 412, 1204, 1.3, .5); line(406, 1206, 440, 1236, 1.1, .4); line(300, 968, 332, 976, 1, .5); line(332, 976, 352, 964, 1, .5); line(425, 966, 455, 984, 1, .4);
  return c;
}

const PUFFS = [ // [x,y,rx,ry] frame 1 -> frame 119
  [[10,858,96,60],[4,928,116,66]], [[104,876,108,48],[140,936,122,60]], [[196,882,78,36],[268,926,112,54]],
  [[-10,895,96,44],[60,950,130,42]], [[462,832,100,52],[392,872,130,86]], [[556,862,122,66],[486,916,136,70]],
  [[648,884,112,64],[596,926,130,60]], [[716,896,90,58],[728,914,74,46]], [[610,806,120,52],[560,836,150,72]], [[96,816,120,46],[200,850,90,40]],
];

export function createLedArches(THREE, renderer) {
  const tex = (d, w, h) => { const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  const rgba = (b) => { const s = bytes(b), o = new Uint8Array(s.length / 3 * 4); for (let i = 0, j = 0; i < s.length; i += 3, j += 4) { o[j] = s[i]; o[j + 1] = s[i + 1]; o[j + 2] = s[i + 2]; o[j + 3] = 255; } return o; };
  const r = rng(42), nd = new Uint8Array(256 * 256 * 4).map(() => r() * 256);
  const noise = tex(nd, 256, 256); noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
  const decor = new THREE.CanvasTexture(drawDecor()); decor.colorSpace = THREE.NoColorSpace; decor.premultiplyAlpha = false; decor.generateMipmaps = false; decor.minFilter = THREE.LinearFilter;
  const rt = (w, h, mip) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: !!mip, minFilter: mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter });
  const airRT = rt(360, 640), mirRT = rt(1080, 660, true);
  const V4 = (a) => new THREE.Vector4(...a);
  const W = DATA.width.map((w, i) => (DATA.arch[i] >= 7 ? 7.3 : w));
  const u = {
    uF: { value: 0 }, tGlow: { value: tex(rgba(DATA.glow), N * K, DATA.frames) }, tCore: { value: tex(rgba(DATA.core), N * K, DATA.frames) },
    tFog: { value: tex(rgba(DATA.fog), 45, DATA.frames) }, tNoise: { value: noise }, tDecor: { value: decor }, tAir: { value: airRT.texture }, tMir: { value: mirRT.texture },
    uE: { value: DATA.p0.map(V4) }, uW: { value: W.map((w, i) => new THREE.Vector2(w, DATA.scale[DATA.arch[i]])) },
    uM: { value: MIRROR.map((m) => V4(m.slice(0, 4))) }, uMs: { value: MIRROR.map((m) => V4([srcSeg(m[4], m[5]), m[6], m[7], m[5] === 0 ? 1 : 0])) },
    uRoom: { value: new THREE.Vector3() },
    uP: { value: PUFFS.flat().map(V4) },
    uL: { value: [[0,0,1,9],[0,0,.80,6],[0,0,.68,4],[0,0,.58,1],[0,0,.5,0]].map(V4) }, // skala, frame lahir (G1..G5)
  };
  const mat = (f) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  const mats = [mat(AIR), mat(MIR), mat(FINAL)];
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mats[0]); mesh.frustumCulled = false;
  const scene = new THREE.Scene(); scene.add(mesh); const cam = new THREE.Camera();
  const pass = (i, target) => { mesh.material = mats[i]; renderer.setRenderTarget(target); renderer.render(scene, cam); };
  return {
    /** frame 0..118 */
    render(frame) {
      const f = Math.max(0, Math.min(LED_FRAMES - 1, frame)), t = f / (LED_FRAMES - 1);
      u.uF.value = f;
      u.uE.value.forEach((v, i) => { const a = DATA.p0[i], b = DATA.p1[i]; v.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t); });
      const i0 = Math.floor(f), i1 = Math.min(i0 + 1, LED_FRAMES - 1), m = DATA.room;
      u.uRoom.value.fromArray(m[i0].map((x, i) => (x + (m[i1][i] - x) * (f - i0)) / 255));
      pass(0, airRT); pass(1, mirRT); pass(2, null);
    },
    dispose() { airRT.dispose(); mirRT.dispose(); mats.forEach((m) => m.dispose()); mesh.geometry.dispose(); Object.values(u).forEach((x) => x.value?.isTexture && x.value.dispose()); },
  };
}

/** Renderer yang sesuai: tiada penukaran sRGB, kerana semua warna diukur dalam ruang paparan. */
export function createLedRenderer(THREE, canvas, w, h) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.setPixelRatio(1); r.setSize(w, h, false);
  return r;
}
