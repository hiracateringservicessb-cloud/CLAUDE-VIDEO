(()=>{var G={background:0,white:[1,1,1],red:[1,0,0],orange:[1,.54,.12],cyan:[0,1,1],lavender:[.93,.72,.97]},R=6,z=34,B=1,Z=[.08,.05,.03,.04,.09,.09],j=[!0,!1,!1,!1,!0,!0],K=0,q=1,N=2,T=3,J=4;function Q(o){let t=o>>>0;return function(){t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}var W=[];for(let o=0;o<6;o++){let t=o*Math.PI/3,n=Math.cos(t),h=Math.sin(t);W.push((i,x)=>[n*i-h*x,h*i+n*x]),W.push((i,x)=>[n*i+h*x,h*i-n*x])}function X(o){let t=Q(2654435761^o*7919+13),n=[],h=Z[o],i=.7+t()*.08,x=o%2===0?0:Math.PI/6,P=x===0?Math.PI/6:0,w=(e,s,c,u)=>[e+c*Math.cos(u*Math.PI/3),s+c*Math.sin(u*Math.PI/3)],p=()=>{let e=t();return e<h?[N,t()]:e<h+.16?[q,.3+t()*.5]:e<h+.47?[J,1]:[K,1]},r=(e,s,c,u,a,f,M,A=0,g=1,S=0)=>{let m=s[0]-e[0],b=s[1]-e[1],I=Math.hypot(m,b)||1,F=A===0?-S/I:A,E=g===1?1+S/I:g;n.push({x0:e[0]+m*F,y0:e[1]+b*F,z0:c+(u-c)*F,x1:e[0]+m*E,y1:e[1]+b*E,z1:c+(u-c)*E,w:a,role:f,shade:M})},d=(e,s)=>[e*Math.cos(s),e*Math.sin(s)],y=(e,s,c,u,a,f,M=.25,A=.45)=>{let g=[0,1,2,3,4,5].map(()=>(t()-.5)*.22);for(let S=0;S<6;S++){if(t()<M)continue;let m=w(e,s,c,S),b=w(e,s,c,S+1),I=0,F=1;t()<A&&(t()<.5?I=.12+t()*.4:F=.48+t()*.4),r(m,b,g[S],g[(S+1)%6],u,a,f,I,F,u*.29)}};{let[e,s]=d(i,x),c=i*(.34+t()*.1),u=t(),a=j[o]?[N,u]:p(),f=.02+t()*.008;if(a[0]===N?y(e,s,c,f*.55,a[0],a[1],.3,.55):y(e,s,c,f,a[0],a[1],.15,.4),t()<.6){let M=p();y(e,s,c*(.5+t()*.15),f*.75,M[0],M[1])}if(t()<.5){let M=p();y(e,s,c*.28,f*.6,M[0],M[1],.4,.3)}}for(let e of[.62+t()*.08,1.15+t()*.15]){if(t()<.25)continue;let[s,c]=d(i*e,P),u=i*(.12+t()*.1)*e,a=p();y(s,c,u,.012+t()*.006,a[0],a[1],.3,.5)}let L=1+Math.floor(t()*2);for(let e=0;e<L;e++){let s=i*(.62+t()*.75),c=(.15+t()*.7)*(Math.PI/6),[u,a]=d(s,c),f=s*(.07+t()*.08),M=p();y(u,a,f,.008+t()*.006,M[0],M[1],.35,.5)}let _=4+Math.floor(t()*3);for(let e=0;e<_;e++){let s=i*(.6+t()*.8),c=t()*(Math.PI/6),[u,a]=d(s,c),f=s*(.05+t()*.04),M=Math.floor(t()*6),A=w(u,a,f,M),g=w(u,a,f,M-1),S=w(u,a,f,M+1),m=.006+t()*.004,b=t();r(A,[(A[0]+g[0])/2,(A[1]+g[1])/2],0,0,m,T,b,0,1,m*.3),r(A,[(A[0]+S[0])/2,(A[1]+S[1])/2],0,0,m,T,b,0,1,m*.3)}let l=1+Math.floor(t()*2);for(let e=0;e<l;e++){let s=t()<.5?0:Math.PI/6,c=i*(.55+t()*.9),u=i*(.06+t()*.18),a=i*(.03+t()*.12),f=Math.cos(s),M=Math.sin(s),A=[f*c-M*a,M*c+f*a],g=[f*(c+u)-M*a,M*(c+u)+f*a],[S,m]=p();r(A,g,(t()-.5)*.2,(t()-.5)*.2,.011+t()*.009,S,m)}let v=[];for(let e of n)for(let s of W){let[c,u]=s(e.x0,e.y0),[a,f]=s(e.x1,e.y1);v.push({...e,x0:c,y0:u,x1:a,y1:f})}return v}function $(o,t){let n=t.length,h=new Float32Array(n*4*3),i=new Float32Array(n*4*2),x=new Float32Array(n*4),P=new Float32Array(n*4),w=new Uint32Array(n*6);t.forEach((r,d)=>{let y=r.x1-r.x0,L=r.y1-r.y0,_=Math.hypot(y,L)||1,l=-L/_*r.w*.5,v=y/_*r.w*.5,e=[[r.x0,r.y0,r.z0],[r.x0,r.y0,r.z0],[r.x1,r.y1,r.z1],[r.x1,r.y1,r.z1]],s=[[l,v],[-l,-v],[l,v],[-l,-v]];e.forEach((u,a)=>{h.set(u,(d*4+a)*3),i.set(s[a],(d*4+a)*2),x[d*4+a]=r.role,P[d*4+a]=r.shade});let c=d*4;w.set([c,c+1,c+2,c+1,c+3,c+2],d*6)});let p=new o.BufferGeometry;return p.setAttribute("position",new o.BufferAttribute(h,3)),p.setAttribute("aNormal",new o.BufferAttribute(i,2)),p.setAttribute("aRole",new o.BufferAttribute(x,1)),p.setAttribute("aShade",new o.BufferAttribute(P,1)),p.setIndex(new o.BufferAttribute(w,1)),p.boundingSphere=new o.Sphere(new o.Vector3,4),p}var H=`
  attribute vec2 aNormal;   // half-width offset in the slice plane
  attribute float aRole;
  attribute float aShade;
  uniform float uPxPerWorld; // reference px (540 frame) per world unit at d=1
  uniform float uMinHalfPx;  // far lines never get thinner than this
  varying float vRole;
  varying float vShade;
  void main() {
    vRole = aRole;
    vShade = aShade;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float d = max(-mv.z, 1e-3);
    float halfPx = length(aNormal) * uPxPerWorld / d;
    float widen = max(1.0, uMinHalfPx / max(halfPx, 1e-4));
    mv.xy += (mat3(modelViewMatrix) * vec3(aNormal * widen, 0.0)).xy;
    gl_Position = projectionMatrix * mv;
  }
`,tt=`
  uniform float uRedOn;     // 0 during the frames 12-15 "white-out"
  uniform float uFlash;     // orange ignition flash for this slice
  uniform float uAccentMode;// 0 cyan, 1 lavender, 2 hidden
  uniform float uPulse;     // 0..1 gray->white pulse (beats 4,5)
  uniform vec3 uWhite, uRed, uOrange, uCyan, uLav;
  varying float vRole;
  varying float vShade;
  void main() {
    vec3 c = uWhite;
    int r = int(vRole + 0.5);
    if (r == 1) {
      c = vec3(vShade);
    } else if (r == 2) {
      c = mix(uWhite * 0.96, uRed, uRedOn);
      // only part of the hot ring catches the orange flash
      c = mix(c, uOrange, uFlash * step(0.3, vShade));
    } else if (r == 3) {
      if (uAccentMode < 0.5) c = uCyan;
      else if (uAccentMode < 1.5) {
        if (vShade < 0.62) discard; // fewer lavender bits than cyan
        c = uLav;
      } else discard;
    } else if (r == 4) {
      c = mix(vec3(0.5), uWhite, uPulse);
    }
    gl_FragColor = vec4(c, 1.0);
  }
`;function ot(o){let t=(o%36+36)%36,n=Math.floor(t/6),h=t-n*6,i=t>=12&&t<15.5?0:1,x=n<=1?0:n<=3?1:2,P=n>=4?Math.min(1,h/2.5):1,w=Math.exp(-Math.pow((h-4.05)/.6,2));return{F:t,beat:n,local:h,redOn:i,accentMode:x,pulse:P,flash:w}}function D(o,t={}){let n=new o.Scene;n.background=new o.Color(G.background);let h=new o.PerspectiveCamera(90,t.aspect??1,.02,200),i=[];for(let l=0;l<R;l++)i.push($(o,X(l)));let x=l=>{let v=t.palette?.[l]??G[l];if(typeof v=="string"){let e=new o.Color(v);return new o.Vector3(e.r,e.g,e.b)}return new o.Vector3(...v)},P={uWhite:{value:x("white")},uRed:{value:x("red")},uOrange:{value:x("orange")},uCyan:{value:x("cyan")},uLav:{value:x("lavender")},uRedOn:{value:1},uAccentMode:{value:0},uPulse:{value:1},uPxPerWorld:{value:270},uMinHalfPx:{value:.6}},w=[];for(let l=0;l<z+2;l++){let v=new o.ShaderMaterial({uniforms:{...P,uFlash:{value:0}},vertexShader:H,fragmentShader:tt,side:o.DoubleSide,depthTest:!0,depthWrite:!0}),e=new o.Mesh(i[0],v);e.frustumCulled=!1,n.add(e),w.push(e)}let p=new o.Shape;for(let l=0;l<=6;l++){let v=Math.cos(l*Math.PI/3),e=Math.sin(l*Math.PI/3);l?p.lineTo(v,e):p.moveTo(v,e)}let r=new o.Mesh(new o.ShapeGeometry(p),new o.MeshBasicMaterial({color:0,depthTest:!1})),d=.05,y=12/270;r.scale.setScalar(y*d*Math.tan(h.fov*Math.PI/360)),r.position.set(0,0,-d),r.renderOrder=999,h.add(r),n.add(h);function L(l){let v=l*25,e=ot(v),s=v/6*B;h.position.set(0,0,-s),h.lookAt(0,0,-s-1),P.uRedOn.value=e.redOn,P.uAccentMode.value=e.accentMode,P.uPulse.value=e.pulse;let u=Math.floor(v/6)+2,a=Math.floor(s/B)+1;w.forEach((f,M)=>{let A=a+M-1,g=-A*B,S=s-A*B;f.visible=-S>.03&&-S<z,f.position.z=g,f.geometry=i[(A%R+R)%R],f.material.uniforms.uFlash.value=A===u?e.flash:0})}function _(){i.forEach(l=>l.dispose()),w.forEach(l=>l.material.dispose())}return{scene:n,camera:h,update:L,dispose:_}}var k={white:"#ffffff",red:"#ffd200",orange:"#fff59a",cyan:"#22b24c",lavender:"#b8f28a"},C=64,O=80,V=o=>Math.min(1,Math.max(0,o));function Y(o){if(o<=O)return o/25;let t=o-O;return(O+.35*t+6.5*(1-Math.exp(-t/10)))/25}function U(o){let t=0,n=0,h=0;if(o>=C&&o<O){let d=(o-C)/(O-C);t=1.15*(Math.exp(3*d)-1)/(Math.exp(3)-1),n=-28*(1-d),h=-10*(1-d)}else if(o>=O){let d=(o-O)/25;t=1+.15*Math.exp(-4*d)*Math.cos(10*d),n=6*Math.exp(-4*d)*Math.sin(10*d);let y=V((o-95)/20);t+=y*.015*Math.sin((o-95)/25*Math.PI*1.2),h=y*1.2*Math.sin((o-95)/25*Math.PI*.8)}let i=V((o-C)/3),x=o>=76?.65*Math.exp(-(o-76)/2.2):0,P=.55*V((o-70)/14),w=o>=100&&o<=120?(o-100)/20:-1,p=o%6,r=o>=O?.35+.5*Math.exp(-p/1.6):0;return{scale:t,rotY:n,rotZ:h,opacity:i,flash:x,dim:P,shine:w,glow:r}}window.HiraReveal={THREE:window.THREE,createHexTunnel:D,HIRA_PALETTE:k,REVEAL_FRAMES:150,logoState:U,tunnelTime:Y};})();
