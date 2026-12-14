(()=>{var W={background:0,white:[1,1,1],red:[1,0,0],orange:[1,.54,.12],cyan:[0,1,1],lavender:[.93,.72,.97]},I=6,G=34,C=1,D=[.08,.05,.03,.04,.09,.09],k=[!0,!1,!1,!1,!0,!0],E=0,U=1,B=2,z=3,Y=4;function j(o){let t=o>>>0;return function(){t=t+1831565813>>>0;let n=t;return n=Math.imul(n^n>>>15,n|1),n^=n+Math.imul(n^n>>>7,n|61),((n^n>>>14)>>>0)/4294967296}}var N=[];for(let o=0;o<6;o++){let t=o*Math.PI/3,n=Math.cos(t),d=Math.sin(t);N.push((f,v)=>[n*f-d*v,d*f+n*v]),N.push((f,v)=>[n*f+d*v,d*f-n*v])}function K(o){let t=j(2654435761^o*7919+13),n=[],d=D[o],f=.7+t()*.08,v=o%2===0?0:Math.PI/6,A=v===0?Math.PI/6:0,S=(e,s,a,i)=>[e+a*Math.cos(i*Math.PI/3),s+a*Math.sin(i*Math.PI/3)],x=()=>{let e=t();return e<d?[B,t()]:e<d+.16?[U,.3+t()*.5]:e<d+.47?[Y,1]:[E,1]},r=(e,s,a,i,c,u,h,p=0,w=1,m=0)=>{let y=s[0]-e[0],g=s[1]-e[1],L=Math.hypot(y,g)||1,_=p===0?-m/L:p,R=w===1?1+m/L:w;n.push({x0:e[0]+y*_,y0:e[1]+g*_,z0:a+(i-a)*_,x1:e[0]+y*R,y1:e[1]+g*R,z1:a+(i-a)*R,w:c,role:u,shade:h})},P=(e,s)=>[e*Math.cos(s),e*Math.sin(s)],O=(e,s,a,i,c,u,h=.25,p=.45)=>{let w=[0,1,2,3,4,5].map(()=>(t()-.5)*.22);for(let m=0;m<6;m++){if(t()<h)continue;let y=S(e,s,a,m),g=S(e,s,a,m+1),L=0,_=1;t()<p&&(t()<.5?L=.12+t()*.4:_=.48+t()*.4),r(y,g,w[m],w[(m+1)%6],i,c,u,L,_,i*.29)}};{let[e,s]=P(f,v),a=f*(.34+t()*.1),i=t(),c=k[o]?[B,i]:x(),u=.02+t()*.008;if(c[0]===B?O(e,s,a,u*.55,c[0],c[1],.3,.55):O(e,s,a,u,c[0],c[1],.15,.4),t()<.6){let h=x();O(e,s,a*(.5+t()*.15),u*.75,h[0],h[1])}if(t()<.5){let h=x();O(e,s,a*.28,u*.6,h[0],h[1],.4,.3)}}for(let e of[.62+t()*.08,1.15+t()*.15]){if(t()<.25)continue;let[s,a]=P(f*e,A),i=f*(.12+t()*.1)*e,c=x();O(s,a,i,.012+t()*.006,c[0],c[1],.3,.5)}let b=1+Math.floor(t()*2);for(let e=0;e<b;e++){let s=f*(.62+t()*.75),a=(.15+t()*.7)*(Math.PI/6),[i,c]=P(s,a),u=s*(.07+t()*.08),h=x();O(i,c,u,.008+t()*.006,h[0],h[1],.35,.5)}let F=4+Math.floor(t()*3);for(let e=0;e<F;e++){let s=f*(.6+t()*.8),a=t()*(Math.PI/6),[i,c]=P(s,a),u=s*(.05+t()*.04),h=Math.floor(t()*6),p=S(i,c,u,h),w=S(i,c,u,h-1),m=S(i,c,u,h+1),y=.006+t()*.004,g=t();r(p,[(p[0]+w[0])/2,(p[1]+w[1])/2],0,0,y,z,g,0,1,y*.3),r(p,[(p[0]+m[0])/2,(p[1]+m[1])/2],0,0,y,z,g,0,1,y*.3)}let l=1+Math.floor(t()*2);for(let e=0;e<l;e++){let s=t()<.5?0:Math.PI/6,a=f*(.55+t()*.9),i=f*(.06+t()*.18),c=f*(.03+t()*.12),u=Math.cos(s),h=Math.sin(s),p=[u*a-h*c,h*a+u*c],w=[u*(a+i)-h*c,h*(a+i)+u*c],[m,y]=x();r(p,w,(t()-.5)*.2,(t()-.5)*.2,.011+t()*.009,m,y)}let M=[];for(let e of n)for(let s of N){let[a,i]=s(e.x0,e.y0),[c,u]=s(e.x1,e.y1);M.push({...e,x0:a,y0:i,x1:c,y1:u})}return M}function T(o,t){let n=t.length,d=new Float32Array(n*4*3),f=new Float32Array(n*4*2),v=new Float32Array(n*4),A=new Float32Array(n*4),S=new Uint32Array(n*6);t.forEach((r,P)=>{let O=r.x1-r.x0,b=r.y1-r.y0,F=Math.hypot(O,b)||1,l=-b/F*r.w*.5,M=O/F*r.w*.5,e=[[r.x0,r.y0,r.z0],[r.x0,r.y0,r.z0],[r.x1,r.y1,r.z1],[r.x1,r.y1,r.z1]],s=[[l,M],[-l,-M],[l,M],[-l,-M]];e.forEach((i,c)=>{d.set(i,(P*4+c)*3),f.set(s[c],(P*4+c)*2),v[P*4+c]=r.role,A[P*4+c]=r.shade});let a=P*4;S.set([a,a+1,a+2,a+1,a+3,a+2],P*6)});let x=new o.BufferGeometry;return x.setAttribute("position",new o.BufferAttribute(d,3)),x.setAttribute("aNormal",new o.BufferAttribute(f,2)),x.setAttribute("aRole",new o.BufferAttribute(v,1)),x.setAttribute("aShade",new o.BufferAttribute(A,1)),x.setIndex(new o.BufferAttribute(S,1)),x.boundingSphere=new o.Sphere(new o.Vector3,4),x}var Z=`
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
`,q=`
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
`;function J(o){let t=(o%36+36)%36,n=Math.floor(t/6),d=t-n*6,f=t>=12&&t<15.5?0:1,v=n<=1?0:n<=3?1:2,A=n>=4?Math.min(1,d/2.5):1,S=Math.exp(-Math.pow((d-4.05)/.6,2));return{F:t,beat:n,local:d,redOn:f,accentMode:v,pulse:A,flash:S}}function V(o,t={}){let n=new o.Scene;n.background=new o.Color(W.background);let d=new o.PerspectiveCamera(90,t.aspect??1,.02,200),f=[];for(let l=0;l<I;l++)f.push(T(o,K(l)));let v=l=>{let M=t.palette?.[l]??W[l];if(typeof M=="string"){let e=new o.Color(M);return new o.Vector3(e.r,e.g,e.b)}return new o.Vector3(...M)},A={uWhite:{value:v("white")},uRed:{value:v("red")},uOrange:{value:v("orange")},uCyan:{value:v("cyan")},uLav:{value:v("lavender")},uRedOn:{value:1},uAccentMode:{value:0},uPulse:{value:1},uPxPerWorld:{value:270},uMinHalfPx:{value:.6}},S=[];for(let l=0;l<G+2;l++){let M=new o.ShaderMaterial({uniforms:{...A,uFlash:{value:0}},vertexShader:Z,fragmentShader:q,side:o.DoubleSide,depthTest:!0,depthWrite:!0}),e=new o.Mesh(f[0],M);e.frustumCulled=!1,n.add(e),S.push(e)}let x=new o.Shape;for(let l=0;l<=6;l++){let M=Math.cos(l*Math.PI/3),e=Math.sin(l*Math.PI/3);l?x.lineTo(M,e):x.moveTo(M,e)}let r=new o.Mesh(new o.ShapeGeometry(x),new o.MeshBasicMaterial({color:0,depthTest:!1})),P=.05,O=12/270;r.scale.setScalar(O*P*Math.tan(d.fov*Math.PI/360)),r.position.set(0,0,-P),r.renderOrder=999,d.add(r),n.add(d);function b(l){let M=l*25,e=J(M),s=M/6*C;d.position.set(0,0,-s),d.lookAt(0,0,-s-1),A.uRedOn.value=e.redOn,A.uAccentMode.value=e.accentMode,A.uPulse.value=e.pulse;let i=Math.floor(M/6)+2,c=Math.floor(s/C)+1;S.forEach((u,h)=>{let p=c+h-1,w=-p*C,m=s-p*C;u.visible=-m>.03&&-m<G,u.position.z=w,u.geometry=f[(p%I+I)%I],u.material.uniforms.uFlash.value=p===i?e.flash:0})}function F(){f.forEach(l=>l.dispose()),S.forEach(l=>l.material.dispose())}return{scene:n,camera:d,update:b,dispose:F}}window.HexTunnel={THREE:window.THREE,createHexTunnel:V,FPS:25,LOOP_FRAMES:36,LOOP_SECONDS:1.44};})();
