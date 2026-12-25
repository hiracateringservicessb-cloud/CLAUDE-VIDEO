// gold sparks, drawn on black and screened over the poster
const W=1080,H=1350,K=2;
let seed=77;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[R()*a.length|0];
const c=document.getElementById('f');c.width=W*K;c.height=H*K;const g=c.getContext('2d');g.scale(K,K);
g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter';
const glow=(x,y,r,col,a)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,'#000');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.globalAlpha=1};
for(let i=0;i<230;i++){const t=Math.pow(R(),1.5),x=rr(760,1090)-t*rr(-60,420),y=1350-t*1330;if((x>410&&x<735&&y>290&&y<515)||(y>500&&x<905&&y<870)||(y>870&&x<720))continue;const s=rr(.6,2.6)*(1-t*.4),a=-1.57+rr(-.5,.35),l=s*rr(2,8);
 g.globalAlpha=rr(.4,1);g.strokeStyle=pick(['#ffb52e','#ff9a1a','#ffe08a']);g.lineCap='round';g.lineWidth=s;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();glow(x,y,s*6,'#ff8a1a',.55)}
