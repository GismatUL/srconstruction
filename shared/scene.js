/* SR Development 3D scene: sky, bay, city, tower and furnished apartment. Used by v2, v3 and v4. */
window.SRScene=function(OPT){
const cv=OPT.canvas,S={fl:OPT.floor||18,inside:false},F0=3,F1=OPT.top||30,FH=3.5,BASE=10;
const hs=SRh,se=(a,b,n,t)=>{const c=Math.cos(t),s=Math.sin(t),r=1/Math.pow(Math.pow(Math.abs(c/a),n)+Math.pow(Math.abs(s/b),n),1/n);return[r*c,r*s,r]};
const slabP=OPT.slab?(f,t,g=0)=>OPT.slab(se,f,t,g):(f,t,g=0)=>{const[x,z,r]=se(15.4,12.6,3.2,t),k=(r+g+1.35*Math.sin(2*t+f*.3)+.35*Math.sin(3*t-f*.2))/r;return[x*k,z*k]};
const coreP=(t,g=0)=>{const[x,z,r]=se(12.6,9.6,4,t),k=(r+g)/r;return[x*k,z*k]};
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});let pr=Math.min(devicePixelRatio||1,1.75);R.setPixelRatio(pr);
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=h=>new THREE.Color(h).convertSRGBToLinear(),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.08,6000);scene.fog=new THREE.Fog('#cfe0ea',260,2300);
const M=(c,r=.8,m=0,o={})=>new THREE.MeshStandardMaterial({color:C(c),roughness:r,metalness:m,...o});
const tex=(w,h,fn,rx=1,ry=1,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.encoding=THREE.sRGBEncoding;return t};
const add=(g,geo,m,x=0,y=0,z=0,cs=true,rs=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cs;o.receiveShadow=rs;g.add(o);return o};

/* sky */
const sky=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},s:{value:new THREE.Color()},d:{value:V(0,1,0)},n:{value:0}},
vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 p;uniform vec3 a,b,s,d;uniform float n;float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);float A=h(vec3(i,1.)),B=h(vec3(i+vec2(1,0),1.)),Cc=h(vec3(i+vec2(0,1),1.)),Dd=h(vec3(i+1.,1.));return mix(mix(A,B,f.x),mix(Cc,Dd,f.x),f.y);}
void main(){vec3 v=normalize(p);float y=max(v.y,0.);vec3 c=mix(b,a,pow(min(y*1.55,1.),.62));float g=max(dot(v,d),0.);c+=s*(pow(g,900.)*1.4+pow(g,24.)*.22+pow(g,5.)*.14);
vec2 q=v.xz/(y+.16)*1.3;float cl=ns(q)*.5+ns(q*2.1+3.)*.28+ns(q*4.3)*.14+ns(q*9.)*.08;c=mix(c,mix(b*1.08+s*.12,b,n*.7),smoothstep(.5,.78,cl)*smoothstep(.02,.22,y)*(.62-.42*n));
vec3 k=floor(v*170.);float st=step(.9965,h(k))*smoothstep(.16,.05,length(fract(v*170.)-.5));c+=st*n*n*smoothstep(.08,.4,y)*.7*h(k+3.);gl_FragColor=vec4(c,1.);}`});
const skyG=new THREE.SphereGeometry(4500,32,20),skyM=new THREE.Mesh(skyG,sky);scene.add(skyM);const envS=new THREE.Scene();envS.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,16),sky));
const pm=new THREE.PMREMGenerator(R);let envRT=null,envT=-9;

/* lights */
const sun=new THREE.DirectionalLight('#fff',1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;scene.add(sun,sun.target);
const hemi=new THREE.HemisphereLight('#fff','#b8ab95',.6);scene.add(hemi);
function shadowBox(inn){const c=sun.shadow.camera,r=inn?17:78;c.left=-r;c.right=r;c.top=r;c.bottom=-r;c.near=10;c.far=500;c.updateProjectionMatrix();sun.target.position.set(0,inn?fy(S.fl)+1:50,inn?4:0);R.shadowMap.needsUpdate=true}

/* ground, sea, city */
const CELL=64,inSea=(x,z,m=0)=>OPT.sea!==false&&(Math.hypot(x,z-900)<664+m||z>770-m);
const gE=tex(512,512,(c,w)=>{c.fillStyle='#000';c.fillRect(0,0,w,w);for(const[x,y]of[[52,130],[52,380],[460,130],[460,380],[130,52],[380,52],[130,460],[380,460]]){const g=c.createRadialGradient(x,y,0,x,y,74);g.addColorStop(0,'#ffc070');g.addColorStop(.25,'#a8642a');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,w,w)}c.fillStyle='#fff3d8';for(let i=0;i<9;i++)c.fillRect(hs(i,4)*500,i%2?18:490,7,3)},6400/CELL,6400/CELL);
const gM=tex(512,512,(c,w)=>{c.fillStyle='#4b4f53';c.fillRect(0,0,w,w);c.fillStyle='#b3aa98';c.fillRect(52,52,408,408);c.fillStyle='#a59c8a';c.fillRect(66,66,380,380);for(let i=0;i<60;i++){c.fillStyle=hs(i,2)>.5?'#6f8258':'#99907e';c.fillRect(70+hs(i,3)*340,70+hs(i,5)*340,12+hs(i,6)*40,12+hs(i,7)*30)}c.fillStyle='#d9d9d0';for(let i=0;i<16;i++){c.fillRect(i*32,0,16,2);c.fillRect(0,i*32,2,16)}},6400/CELL,6400/CELL);
gE.offset.set(.5,.5);gM.offset.set(.5,.5);
const gmat=new THREE.MeshStandardMaterial({map:gM,emissiveMap:gE,emissive:C('#ffffff'),emissiveIntensity:0,roughness:.95});
const ground=add(scene,new THREE.PlaneGeometry(6400,6400).rotateX(-Math.PI/2),gmat,0,0,0,false);
const seaM=M('#2f6473',.22,.25,{envMapIntensity:1.1});const seas=OPT.sea===false?[]:[add(scene,new THREE.CircleGeometry(660,96).rotateX(-Math.PI/2),seaM,0,.25,900,false,false),add(scene,new THREE.PlaneGeometry(9000,3600).rotateX(-Math.PI/2),seaM,0,.2,2570,false,false)];
const uN={value:0};let B0=0;
{const B=[],pal=['#d8c9ac','#cdbb9b','#e0d6c2','#c2ae90','#b9b3a8','#d9cfc0','#a9a39a'];
 for(let i=-15;i<=15;i++)for(let j=-16;j<=12;j++){if(!i&&!j||OPT.skip&&OPT.skip(i*CELL,j*CELL))continue;const X=i*CELL,Z=j*CELL;if(inSea(X,Z,44)||hs(i+40,j+70)<.07)continue;
  const near=Math.hypot(X,Z),big=hs(i+9,j+31)>.82;for(const[a,b]of big?[[0,0]]:[[-1,-1],[1,-1],[-1,1],[1,1]]){const r=hs(i*5+a,j*7+b);if(r<.12)continue;let h=big?24+r*62:9+r*r*34;if(Z>0&&Math.abs(X)<200)h=Math.min(h,16+r*7);if(near<100)h=Math.min(h,20);if(OPT.low)h=Math.min(h,OPT.low(X,Z,r));
   const w=big?24+r*12:15+r*7,d=big?22+hs(i,j)*14:14+hs(j+a,i+b)*8;const p=pal[Math.floor(hs(i+a*3,j+b*5)*7)],cx=X+a*12.5,cz=Z+b*12.5;B.push([cx,cz,w,h,d,p]);B.push([cx+(r-.5)*w*.5,cz+(hs(j,i+a)-.5)*d*.4,w*.34,h+2.8,d*.3,p]);B.push([cx-(r-.5)*w*.6,cz+d*.28,w*.16,h+1.3,d*.14,'#8d8a84'])}}
 const m=M('#ffffff',.86);m.onBeforeCompile=s=>{s.uniforms.uN=uN;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vO=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vO;uniform float uN;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float wn,lt,rr;')
 .replace('#include <color_fragment>',`#include <color_fragment>
 {float u=(abs(vO.x)>.5?vW.z:vW.x)/2.9,y=vW.y/3.3;vec2 f=fract(vec2(u,y)),i=floor(vec2(u,y));float side=step(abs(vO.y),.5),fd=1.-smoothstep(.25,.8,max(fwidth(u),fwidth(y)));
 wn=side*step(.24,f.x)*step(f.x,.76)*step(.22,f.y)*step(f.y,.8);wn=mix(.3*side,wn,fd);float r=hh(i+floor(vO.xz*7.+.5));rr=r;lt=mix(.3,step(r,.34),fd)*smoothstep(r*.5+.25,r*.5+.5,uN);
 diffuseColor.rgb*=mix(1.,.28,wn);diffuseColor.rgb*=.82+.18*smoothstep(0.,14.,vW.y);}`)
 .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=wn*lt*mix(vec3(1.,.42,.12),vec3(1.,.66,.34),fract(rr*9.))*.8;')};
 B0=B.length;const g=new THREE.BoxGeometry(1,1,1).translate(0,.5,0),I=new THREE.InstancedMesh(g,m,B.length),o=new THREE.Object3D();B.forEach((b,k)=>{o.position.set(b[0],0,b[1]);o.scale.set(b[2],b[3],b[4]);o.updateMatrix();I.setMatrixAt(k,o.matrix);I.setColorAt(k,C(b[5]))});I.frustumCulled=false;scene.add(I);
 /* trees: plaza, parks, boulevard */
 const P=[];if(OPT.tower!==false)for(let k=0;k<46;k++){const t=k/46*6.283,[x,z]=se(30,27,5,t);P.push([x,z,.8+hs(k,1)*.5])}
 if(OPT.sea!==false)for(let k=0;k<420;k++){const t=-Math.PI/2+(k/420-.5)*2.5,r=672+(k%3)*9;P.push([Math.cos(t)*r,900+Math.sin(t)*r,(1+hs(k,2)*.9)*.62])}
 for(let i=-6;i<=6;i++)for(let j=-6;j<=3;j++)for(let k=0;k<5;k++)if((i||j)&&!(OPT.skip&&OPT.skip(i*CELL,j*CELL)))P.push([i*CELL+(hs(i+k,j)-.5)*50,j*CELL+(hs(j,i+k*3)>.5?1:-1)*24,.6+hs(k,i)*.5]);
 const cr=new THREE.IcosahedronGeometry(2.6,1),a=cr.attributes.position;for(let i=0;i<a.count;i++){const k=.82+.36*hs(Math.round(a.getX(i)*9),Math.round(a.getY(i)*9+a.getZ(i)*5));a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k)}cr.computeVertexNormals();
 if(OPT.trees)P.push(...OPT.trees);const Tc=new THREE.InstancedMesh(cr,M('#5d7a45',.95),P.length),Tt=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.28,3,6).translate(0,1.5,0),M('#6a5138'),P.length);P.forEach((p,k)=>{o.rotation.set(0,k,0);o.position.set(p[0],3.9*p[2],p[1]);o.scale.setScalar(p[2]);o.updateMatrix();Tc.setMatrixAt(k,o.matrix);o.position.y=0;o.updateMatrix();Tt.setMatrixAt(k,o.matrix);Tc.setColorAt(k,C(['#ffffff','#e6efcf','#c9dcc0'][k%3]))});Tc.castShadow=true;Tc.receiveShadow=true;Tc.frustumCulled=Tt.frustumCulled=false;scene.add(Tc,Tt)}
/* promenade lamps */
const lampM=new THREE.PointsMaterial({color:'#ffd9a0',size:5,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,map:tex(64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffffff66');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64)})});
{const p=[];for(let k=0;k<190;k++){const t=-Math.PI/2+(k/190-.5)*2.6;p.push(Math.cos(t)*663,5,900+Math.sin(t)*663)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(OPT.sea!==false)scene.add(new THREE.Points(g,lampM))}

/* tower */
const fy=f=>BASE+(f-F0)*FH,tower=new THREE.Group(),shell=new THREE.Group();scene.add(tower,shell);const T3=OPT.tower!==false;const TAU=Math.PI*2;
function ribbon(fn,t0,t1,n,y0,y1,U=1,v0=0,v1=1){const p=[],u=[],ix=[];let len=0,q=null;const L=[];for(let i=0;i<=n;i++){const a=fn(t0+(t1-t0)*i/n);if(q)len+=Math.hypot(a[0]-q[0],a[1]-q[1]);q=a;L.push(len);p.push(a[0],y0,a[1],a[0],y1,a[1])}for(let i=0;i<=n;i++){const k=L[i]/len*U;u.push(k,v0,k,v1);if(i<n){const b=i*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
function plate(fn,h,n=110){const s=new THREE.Shape(Array.from({length:n},(_,i)=>{const a=fn(i/n*TAU);return new THREE.Vector2(a[0],-a[1])}));return new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2)}
const paneE=tex(2048,512,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let k=0;k<16;k++){const x=k*128,y=r*128,q=hs(Math.floor(k/2)+3,r+11);if(q<.2){c.fillStyle='#1a120a';c.fillRect(x+5,y+5,118,118);continue}const g=c.createLinearGradient(0,y,0,y+128);g.addColorStop(0,q>.7?'#ffd9a0':'#ffbe70');g.addColorStop(.55,'#d98a40');g.addColorStop(1,'#6b3d18');c.fillStyle=g;c.fillRect(x+4,y+4,120,120);
 c.fillStyle='#fff0cc';c.fillRect(x+28+hs(k,r)*40,y+10,34,4);const z=hs(k,r+20);c.fillStyle='#3a2110';if(z<.3)c.fillRect(x+14,y+88,92,34);else if(z<.5){c.fillRect(x+50,y+66,5,56);c.fillStyle='#fff2cf';c.fillRect(x+38,y+48,29,20)}else if(z<.72){c.fillStyle='#e9c28c';for(let i=0;i<7;i++)c.fillRect(x+6+i*7,y+4,4,120)}}});
const paneM=tex(2048,512,(c,w,h)=>{c.fillStyle='#2b3034';c.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let k=0;k<16;k++){const q=hs(k+2,r+5);c.fillStyle=q<.25?'#b9c3c4':q<.5?'#8ba0a8':'#6f8994';c.fillRect(k*128+4,r*128+4,120,120)}});
const white=M(OPT.slabC||'#f4efe5',.62),bronze=M('#8a6236',.42,.55),railM=new THREE.MeshStandardMaterial({color:C('#bfd6d6'),roughness:.05,metalness:.1,transparent:true,opacity:.2,side:2,depthWrite:false}),ledM=new THREE.MeshBasicMaterial({color:'#000',side:2,toneMapped:false}),selM=new THREE.MeshBasicMaterial({color:'#e8b93c',side:2,toneMapped:false}),hovM=new THREE.MeshBasicMaterial({color:'#ffffff',side:2,toneMapped:false});
const core={},picks=[],gm={};if(T3){
for(let f=F0;f<=F1+1;f++){const y=fy(f);const s=add(tower,plate(t=>slabP(f,t),.45),white,0,y,0);s.userData.f=Math.min(f,F1);picks.push(s);
 add(tower,ribbon(t=>slabP(f,t,.015),0,TAU,110,.0,.07),ledM,0,y,0,false,false);add(tower,ribbon(t=>slabP(f,t,-.12),0,TAU,110,.45,1.5),railM,0,y,0,false,false);
 if(f>F1)break;gm[f]=new THREE.MeshStandardMaterial({map:paneM,emissiveMap:paneE,emissive:C('#fff'),emissiveIntensity:0,roughness:.1,metalness:.55,side:2});
 const c=add(tower,ribbon(t=>coreP(t),0,TAU,120,.45,FH,3,(f%4)/4,(f%4+1)/4),gm[f],0,y,0);c.userData.f=f;core[f]=c;picks.push(c)}
{const pos=[];for(let k=0;k<96;k++){const t=k/96*TAU,[x,z]=coreP(t,.22);if(Math.abs(x)>11.2||z<-9&&k%2)pos.push([x,z,t])}const I=new THREE.InstancedMesh(new THREE.BoxGeometry(.14,FH-.45,.3).translate(0,(FH-.45)/2,0),bronze,pos.length*(F1-F0+1)),o=new THREE.Object3D();let k=0;for(let f=F0;f<=F1;f++)for(const[x,z,t]of pos){o.position.set(x,fy(f)+.45,z);o.rotation.y=Math.PI/2-t;o.updateMatrix();I.setMatrixAt(k++,o.matrix)}I.castShadow=I.receiveShadow=true;I.frustumCulled=false;tower.add(I)}
/* crown */
{const y=fy(F1+1)+.45,g=new THREE.MeshStandardMaterial({map:paneM,emissiveMap:paneE,emissive:C('#fff'),emissiveIntensity:0,roughness:.1,metalness:.55,side:2});gm.top=g;add(tower,ribbon(t=>se(8,5.4,4,t),0,TAU,60,0,3.4,2,.25,.5),g,0,y,0);add(tower,plate(t=>se(9.4,6.8,4,t),.4),white,0,y+3.4,0);
 for(let k=0;k<52;k++){const t=k/52*TAU,[x,z]=se(8.8,6.2,4,t);const b=add(tower,new THREE.BoxGeometry(.16,5,.34),bronze,x,y+6.2,z);b.rotation.y=Math.PI/2-t}add(tower,plate(t=>se(9.1,6.5,4,t),.25),white,0,y+8.6,0)
 for(let k=0;k<12;k++){const t=k/12*TAU,[x,z]=se(11.6,9,4,t);add(tower,new THREE.IcosahedronGeometry(.9,1),M('#6b8a4c',.95),x,y+.7,z)}}
/* podium */
{const pE=tex(1024,256,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);for(let k=0;k<8;k++)for(let r=0;r<2;r++){const g=c.createLinearGradient(0,r*128,0,r*128+128);g.addColorStop(0,'#ffe2b0');g.addColorStop(1,'#b87434');c.fillStyle=g;c.fillRect(k*128+12,r*128+16,104,r?112:96);c.fillStyle='#4a2c14';for(let i=0;i<4;i++)c.fillRect(k*128+18+i*25,r*128+(r?84:70)+hs(k,i)*18,12,40)}}),pM=tex(1024,256,(c,w,h)=>{c.fillStyle='#e9e1d0';c.fillRect(0,0,w,h);for(let k=0;k<8;k++)for(let r=0;r<2;r++){c.fillStyle='#5c737b';c.fillRect(k*128+12,r*128+16,104,r?112:96);c.fillStyle='#8a6236';c.fillRect(k*128+12,r*128+10,104,5)}});
 gm.pod=new THREE.MeshStandardMaterial({map:pM,emissiveMap:pE,emissive:C('#fff'),emissiveIntensity:0,roughness:.35,metalness:.1,side:2});const P=g=>t=>se(23+g,19+g,6,t);add(tower,ribbon(P(0),0,TAU,120,0,8.9,5),gm.pod);add(tower,plate(P(1.1),.6),white,0,8.9,0);add(tower,ribbon(P(1.12),0,TAU,110,8.9,9),ledM,0,0,0,false,false);add(tower,ribbon(P(.8),0,TAU,110,9.5,10.5),railM,0,0,0,false,false);
 for(let k=0;k<30;k++){const t=k/30*TAU,[x,z]=se(20.6,17,6,t);if(k%3)add(tower,new THREE.IcosahedronGeometry(1+hs(k,3)*.7,1),M(k%2?'#6b8a4c':'#5d7a45',.95),x,10.2,z)}add(tower,ribbon(t=>coreP(t,-.4),0,TAU,60,9.4,10.1),white)}
}
const selR=new THREE.Mesh(new THREE.BufferGeometry(),selM),hovR=new THREE.Mesh(new THREE.BufferGeometry(),hovM);tower.add(selR,hovR);hovR.visible=false;
const deckM=new THREE.MeshStandardMaterial({roughness:.75,envMapIntensity:.5,map:tex(512,512,(c,w)=>{for(let i=0;i<16;i++){const q=hs(i,8);c.fillStyle=`hsl(27 ${26+q*8}% ${42+q*11}%)`;c.fillRect(0,i*32,w,30);c.fillStyle='#2a1a0e';c.fillRect(0,i*32+30,w,2);c.fillRect(hs(i,2)*500,i*32,3,32)}},.42,.42)}),deck=new THREE.Mesh(new THREE.BufferGeometry(),deckM),hand=new THREE.Mesh(new THREE.BufferGeometry(),Object.assign(bronze.clone(),{side:2})),hand2=new THREE.Mesh(hand.geometry,hand.material);deck.receiveShadow=true;shell.add(deck,hand,hand2);
const ring=(o,f,w)=>{o.geometry.dispose();o.geometry=ribbon(t=>slabP(f,t,w),0,TAU,120,-.02,.5);o.position.y=fy(f)};

/* ---- apartment ---- */
const apt=new THREE.Group();scene.add(apt);const em=[];/* [material, day, night] */
const ewm=[];const glow=(c,d,n)=>{const m=new THREE.MeshStandardMaterial({color:C('#fff3dd'),emissive:C(c),roughness:.6});em.push([m,d,n]);return m};
{const A=apt,ew={envMapIntensity:.55};
const th=Object.assign({h:28,s:34,l:50,wood:'#74502f',sofa:'#d9cdb9',a1:'#3b3733',a2:'#b08658',wall:'#ebe4d8',rug:'#cfc3ad'},OPT.theme);const oak=tex(1024,1024,(c,w)=>{for(let r=0;r<16;r++)for(let k=0;k<4;k++){const x=((k+(r%2)*.5+hs(r,1)*.2)*256)%1024,q=hs(r,k);c.fillStyle=`hsl(${th.h+q*6} ${th.s+q*8}% ${th.l+q*13}%)`;for(const X of[x,x-1024]){c.fillRect(X,r*64,255,63)}c.strokeStyle='#5a3a1c24';for(let i=0;i<7;i++){const y=r*64+6+i*8+hs(i,r)*4;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+80,y+hs(k,i)*7,x+170,y-hs(i,k)*7,x+255,y);c.stroke()}c.fillStyle='#3a240f66';for(const X of[x,x-1024])c.fillRect(X+254,r*64,2,64);c.fillRect(0,r*64+63,w,1)}},.17,.17);
const mar=tex(512,512,(c,w)=>{c.fillStyle='#ece8e1';c.fillRect(0,0,w,w);for(let i=0;i<26;i++){c.strokeStyle=`rgba(120,108,92,${.08+hs(i,1)*.22})`;c.lineWidth=.6+hs(i,2)*3;c.beginPath();let x=hs(i,3)*w,y=0;c.moveTo(x,y);while(y<w){x+=(hs(y,i)-.35)*46;y+=26;c.lineTo(x,y)}c.stroke()}});
const wal=tex(512,512,(c,w)=>{c.fillStyle=th.wood;c.fillRect(0,0,w,w);for(let i=0;i<150;i++){c.fillStyle=`rgba(${hs(i,1)>.5?'40,22,8':'170,120,72'},${.06+hs(i,2)*.12})`;c.fillRect(hs(i,3)*w,0,1+hs(i,4)*5,w)}});
const cloth=(h)=>tex(256,256,(c,w)=>{c.fillStyle=h;c.fillRect(0,0,w,w);for(let i=0;i<2600;i++){c.fillStyle=i%2?'#ffffff17':'#00000014';c.fillRect(hs(i,1)*w,hs(i,2)*w,3,2)}},1.4,1.4);
const oakM=new THREE.MeshStandardMaterial({map:oak,roughness:.42,...ew}),marM=new THREE.MeshStandardMaterial({map:mar,roughness:.22,...ew}),walM=new THREE.MeshStandardMaterial({map:wal,roughness:.5,...ew}),wallM=M(th.wall,.95,0,ew),ceilM=M('#f7f3ea',1,0,{...ew,emissive:C('#f7ead2'),emissiveIntensity:.06}),sofaM=new THREE.MeshStandardMaterial({map:cloth(th.sofa),roughness:1,...ew}),linM=new THREE.MeshStandardMaterial({map:cloth('#f4efe6'),roughness:1,...ew}),grnM=new THREE.MeshStandardMaterial({map:cloth(th.a1),roughness:1,...ew}),terM=new THREE.MeshStandardMaterial({map:cloth(th.a2),roughness:1,...ew}),blk=M('#1f2220',.45,.4,ew),gold=M('#c79a45',.28,.85,{envMapIntensity:1}),cabM=M('#dcd5c7',.55,0,ew);
em.push([ceilM,.06,.3]);ceilM.emissive=C('#ffd09a');
const rb=(w,h,d,r=.06)=>{r=Math.min(r,w/2.1,h/2.1,d/2.1);const s=new THREE.Shape(),x=w/2-r,y=h/2-r,e=Math.max(.001,r*.02);s.absarc(x-0,y,e,0,Math.PI/2);s.absarc(-x,y,e,Math.PI/2,Math.PI);s.absarc(-x,-y,e,Math.PI,1.5*Math.PI);s.absarc(x,-y,e,1.5*Math.PI,TAU);const g=new THREE.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r-e,bevelThickness:r,bevelSegments:4,curveSegments:2});g.translate(0,0,-(d-2*r)/2);return g};
const box=(w,h,d,m,x,y,z,ry=0)=>{const o=add(A,new THREE.BoxGeometry(w,h,d),m,x,y+h/2,z);o.rotation.y=ry;return o},soft=(w,h,d,m,x,y,z,r=.08,ry=0,rx=0)=>{const o=add(A,rb(w,h,d,r),m,x,y+h/2,z);o.rotation.set(rx,ry,0);return o},cyl=(r1,r2,h,m,x,y,z,n=28)=>add(A,new THREE.CylinderGeometry(r1,r2,h,n),m,x,y+h/2,z);
const aoT=tex(128,128,(c)=>{c.filter='blur(13px)';c.fillStyle='#000';c.fillRect(28,28,72,72)}),aoM=new THREE.MeshBasicMaterial({map:aoT,transparent:true,opacity:.5,depthWrite:false,color:'#1a0f06'}),ao=(x,z,w,d,y=.012)=>{const o=add(A,new THREE.PlaneGeometry(w*1.75,d*1.75).rotateX(-Math.PI/2),aoM,x,y,z,false,false);o.renderOrder=1};
/* shell */
const Z0=-.5,t0=-Math.asin(Z0/-9.6)*.42,half=[];for(let i=0;i<=70;i++){const t=i/70*Math.PI;half.push(coreP(t,-.03))}
const sh=new THREE.Shape([[12.55,Z0],...half,[-12.55,Z0]].map(a=>new THREE.Vector2(a[0],-a[1])));const fg=new THREE.ShapeGeometry(sh).rotateX(-Math.PI/2);add(A,fg,oakM,0,0,0,false);const cg=new THREE.ShapeGeometry(sh).rotateX(Math.PI/2);cg.scale(1,1,-1);ceilM.side=2;add(A,cg,ceilM,0,3,0,false);
box(25.2,3,.2,wallM,0,0,Z0-.1);for(const s of[1,-1])box(.1,3,.6,wallM,s*12.56,0,-.2);
/* curved glazing with an open balcony door */
const gl=new THREE.MeshStandardMaterial({color:C('#cfe0e0'),roughness:.03,metalness:.2,transparent:true,opacity:.1,side:2,depthWrite:false}),ang=x=>{let a=.2,b=Math.PI-.2;for(let i=0;i<40;i++){const m=(a+b)/2;coreP(m)[0]>x?a=m:b=m}return a},d0=ang(.3),d1=ang(-2.2);
add(A,ribbon(t=>coreP(t),0,d0,60,0,3),gl,0,0,0,false,false);add(A,ribbon(t=>coreP(t),d1,Math.PI,60,0,3),gl,0,0,0,false,false);
for(const[a,b]of[[0,d0],[d1,Math.PI]])for(const[y0,y1]of[[0,.09],[2.9,3]]){add(A,ribbon(t=>coreP(t,.04),a,b,60,y0,y1),Object.assign(blk.clone(),{side:2}));add(A,ribbon(t=>coreP(t,-.05),a,b,60,y0,y1),Object.assign(blk.clone(),{side:2}))}
for(const x of[12.2,10.6,7.9,5.2,2.7,.3,-2.2,-4.9,-7.6,-10.4,-12.2]){const t=ang(x),[a,b]=coreP(t),o=box(.07,3,.12,blk,a,0,b);o.rotation.y=Math.PI/2-t}
{const g=new THREE.MeshStandardMaterial({map:paneM,emissiveMap:paneE,emissive:C('#fff'),emissiveIntensity:0,roughness:.1,metalness:.55,side:2});gm['a']=g;add(A,ribbon(t=>coreP(t),Math.PI+.06,TAU-.06,70,-.02,FH-.47,1.5,0,.25),g)}
/* curtains */
const curM=new THREE.MeshStandardMaterial({color:C('#efe6d6'),roughness:1,side:2,transparent:true,opacity:.93,...ew}),cur=(x0,x1)=>{const a=ang(x0),b=ang(x1);add(A,ribbon(t=>coreP(t,-.34+.07*Math.sin(t*190)),a,b,130,.02,2.96),curM)};cur(5.6,4.7);cur(-3.75,-4.9);cur(11.9,11.2);cur(-11.2,-11.95);cur(1.35,.45);
/* partition to the bedroom, doorway z 1.1..2.4 */
const PX=-3.6;box(.16,3,1.6,wallM,PX,0,.3);box(.16,.7,1.3,wallM,PX,2.3,1.75);box(.16,3,6.9,wallM,PX,0,5.85);for(const z of[1.1,2.4])box(.2,2.3,.06,walM,PX,0,z);box(.2,.06,1.36,walM,PX,2.27,1.75);
/* ceiling cove + spots */
const led=glow('#ffd59a',.25,1.6);add(A,new THREE.BoxGeometry(6.6,.03,.06),led,.9,2.975,.35,false,false);add(A,new THREE.BoxGeometry(6.4,.03,.06),led,8.4,2.975,.35,false,false);add(A,new THREE.BoxGeometry(7.6,.03,.06),led,-8,2.975,.35,false,false);
const spot=glow('#ffe0b0',.5,2);for(const[x,z]of[[-2.4,2.5],[-2.4,5.5],[4.6,2.5],[4.6,5.5],[-5,3.6],[-11,3.6],[10.8,4.5],[6,7.8]])add(A,new THREE.CylinderGeometry(.06,.06,.02,16),spot,x,2.985,z,false,false);
/* living: slatted walnut TV wall */
for(let k=0;k<44;k++)box(.07,3,.05,walM,-3.3+k*.115,0,Z0+.03);box(2.3,1.28,.05,M('#0b0d0e',.12,.3,ew),.2,1.05,Z0+.12);soft(3.6,.36,.42,walM,.2,.18,Z0+.28,.02);
soft(3.9,.3,1,sofaM,2.55,.14,4.7,.1);for(const x of[1.3,2.55,3.8])soft(1.22,.22,.92,sofaM,x,.4,4.62,.09);soft(3.9,.62,.3,sofaM,2.55,.22,5.22,.12);for(const x of[1.3,2.55,3.8])soft(1.18,.46,.2,sofaM,x,.56,5.0,.09,0,-.16);
soft(.28,.5,1.06,sofaM,.52,.16,4.72,.1);soft(1.15,.3,1.7,sofaM,3.95,.14,3.5,.1);soft(1.12,.22,1.66,sofaM,3.95,.4,3.5,.09);soft(.46,.42,.16,grnM,1.05,.66,4.78,.08,.25,-.3);soft(.46,.42,.16,terM,3.3,.66,4.78,.08,-.2,-.3);soft(.5,.3,.14,linM,2.1,.64,4.76,.07,.1,-.3);
add(A,new THREE.CylinderGeometry(2.5,2.5,.02,64),new THREE.MeshStandardMaterial({map:cloth(th.rug),roughness:1,...ew}),2,.012,3.1,false).scale.z=.82;ao(2.55,4.75,4,1.1,.03);ao(3.95,3.6,1.2,1.7,.03);
cyl(.62,.62,.05,marM,1.7,.33,2.9,48);cyl(.3,.42,.33,walM,1.7,0,2.9,32);cyl(.36,.36,.04,walM,2.45,.46,2.45,40);cyl(.04,.2,.46,blk,2.45,0,2.45);ao(1.7,2.9,1.1,1.1,.03);cyl(.1,.07,.2,terM,1.75,.38,2.95);soft(.36,.04,.26,linM,1.5,.38,2.75,.01,.4);
/* armchair */
const arm=(x,z,ry,m)=>{const g=new THREE.Group();const p=(geo,y,zz,rx=0)=>{const o=add(g,geo,m,0,y,zz);o.rotation.x=rx};p(rb(.82,.3,.8,.12),.38,0);p(rb(.82,.62,.2,.1),.72,-.36,-.18);for(const s of[-1,1]){const o=add(g,rb(.14,.36,.76,.06),m,s*.42,.56,0);for(const q of[-1,1])add(g,new THREE.CylinderGeometry(.018,.014,.26,8),gold,s*.32,.13,q*.28)}g.position.set(x,0,z);g.rotation.y=ry;A.add(g);ao(x,z,.8,.8)};arm(-.9,3.9,1.75,grnM);
/* lamps */
const shade=glow('#ff9a3c',.2,1.25);const dome=(x,y,z,r)=>{const o=add(A,new THREE.SphereGeometry(r,32,16,0,TAU,0,Math.PI/2),shade,x,y,z,false);o.scale.y=.62;add(A,new THREE.CylinderGeometry(.005,.005,3-y-r*.6,6),blk,x,(3+y+r*.6)/2,z,false)};shade.side=2;dome(2,2.02,3.1,.5);for(const x of[7.1,8.2,9.3])dome(x,1.95,2.6,.17);dome(8.3,1.85,6.3,.38);
const tl=(x,y,z)=>{cyl(.06,.09,.24,gold,x,y,z);add(A,new THREE.SphereGeometry(.2,28,14,0,TAU,0,Math.PI/2),shade,x,y+.22,z,false).scale.y=.85};cyl(.24,.24,.03,walM,5.05,.5,5.15);cyl(.03,.16,.5,blk,5.05,0,5.15);tl(5.05,.53,5.15);
/* plants */
const leaf=M('#4d7040',.8,0,{side:2,...ew}),plant=(x,z,h)=>{cyl(.24,.17,.44,terM,x,0,z);ao(x,z,.45,.45);for(let k=0;k<16;k++){const a=k*2.4,g=new THREE.SphereGeometry(1,10,6);g.scale(.11,.015,.34);const o=add(A,g,leaf,x+Math.cos(a)*(.1+.2*hs(k,1)),.5+h*(k/16),z+Math.sin(a)*(.1+.2*hs(k,2)));o.rotation.set(-.5-hs(k,3)*.6,-a+1.57,0,'YXZ')}cyl(.015,.02,h,walM,x,.4,z)};plant(5,7.4,1.5);plant(-2.95,8,1.2);plant(-11.2,5.4,1.3);plant(11.4,5.2,1.2);
const art=(w,h,s,x,y,z,ry)=>{const m=new THREE.MeshStandardMaterial({roughness:.9,...ew,map:tex(256,320,(c)=>{c.fillStyle=['#e9dfcc','#dfd3bd'][s%2];c.fillRect(0,0,256,320);const p=['#1c1b1a','#b08658','#d4ad54','#9b958a'];for(let i=0;i<4;i++){c.fillStyle=p[(i+s)%4];c.beginPath();c.ellipse(50+hs(i,s)*160,60+hs(s,i+3)*200,34+hs(i,s+2)*60,30+hs(i+5,s)*70,hs(i,s+9)*3,0,i%2?TAU:Math.PI);c.fill()}})}),o=add(A,new THREE.BoxGeometry(w+.06,h+.06,.04),walM,x,y,z);o.rotation.y=ry;const q=add(A,new THREE.PlaneGeometry(w,h),m,x+Math.sin(ry)*.025,y,z+Math.cos(ry)*.025,false);q.rotation.y=ry};art(1.1,1.4,1,PX+.12,1.65,4.3,Math.PI/2);art(1.1,1.4,2,PX+.12,1.65,5.9,Math.PI/2);art(1.3,.95,3,PX-.12,1.6,5.2,-Math.PI/2);
/* kitchen */
for(let k=0;k<10;k++){box(.596,.84,.58,cabM,5.75+k*.62,.08,Z0+.3);if(k>1&&k<8)box(.596,.8,.34,k<4||k>5?cabM:walM,5.75+k*.62,1.5,Z0+.18)}for(const k of[0,1,8,9])box(.6,2.5,.6,walM,5.75+k*.62,.02,Z0+.31);box(3.74,.05,.64,marM,8.54,.92,Z0+.32);box(3.72,.52,.03,marM,8.54,.97,Z0+.02);const ucl=glow('#ffd59a',.5,1.8);box(3.6,.015,.03,ucl,8.54,1.485,Z0+.3);box(.7,.01,.46,blk,8.9,.97,Z0+.32);
box(3.5,.86,.95,walM,8.2,.02,2.5);box(3.7,.06,1.12,marM,8.2,.88,2.55);for(const s of[-1,1])box(.06,.88,1.12,marM,8.2+s*1.82,0,2.55);ao(8.2,2.55,3.7,1.1);box(.6,.012,.4,blk,7.3,.942,2.4);{const o=add(A,new THREE.TorusGeometry(.12,.016,10,24,Math.PI),gold,7.3,1.28,2.2);o.rotation.y=Math.PI/2;cyl(.016,.016,.34,gold,7.3,.94,2.08)}
for(let k=0;k<5;k++)add(A,new THREE.SphereGeometry(.05,14,10),k%2?M('#d98e2b',.6):M('#b8432f',.5),9.1+Math.cos(k*1.3)*.08,1.02,2.6+Math.sin(k*1.3)*.08);cyl(.2,.1,.07,walM,9.1,.945,2.6);
for(const x of[6.95,7.8,8.65,9.5]){soft(.4,.09,.38,sofaM,x,.64,3.4,.04);soft(.4,.26,.05,sofaM,x,.76,3.58,.02);for(const a of[-1,1])for(const b of[-1,1])cyl(.012,.012,.65,blk,x+a*.16,0,3.4+b*.15,8);ao(x,3.4,.4,.4)}
/* dining */
cyl(1,1,.045,walM,8.3,.71,6.3,56).scale.x=1.35;cyl(.1,.42,.71,blk,8.3,0,6.3);ao(8.3,6.3,2.3,1.6);for(const[x,z,r]of[[7.5,5.15,0],[9.1,5.15,0],[7.5,7.45,Math.PI],[9.1,7.45,Math.PI],[6.55,6.3,Math.PI/2],[10.05,6.3,-Math.PI/2]]){const g=new THREE.Group();add(g,rb(.46,.08,.46,.035),sofaM,0,.46,0);const b=add(g,rb(.46,.4,.05,.02),walM,0,.72,-.23);for(const a of[-1,1])for(const q of[-1,1])add(g,new THREE.CylinderGeometry(.016,.012,.44,8),walM,a*.19,.22,q*.19);g.position.set(x,0,z);g.rotation.y=r;A.add(g);ao(x,z,.45,.45)}cyl(.07,.1,.26,M('#24221f',.3,0,ew),8.3,.755,6.3);
/* bedroom */
const BX=-8.1;box(4.6,1.25,.08,walM,BX,0,Z0+.06);for(let k=0;k<7;k++)soft(.62,1,.09,terM,BX-1.98+k*.66,.28,Z0+.15,.04);soft(2.15,.28,2.25,walM,BX,.1,1,.03);soft(2.05,.28,2.15,linM,BX,.34,1,.1);soft(2.16,.14,1.5,linM,BX,.53,1.36,.06);soft(2.18,.06,.62,grnM,BX,.66,1.78,.03);for(const s of[-1,1]){soft(.76,.2,.46,linM,BX+s*.5,.6,.2,.09,0,.5);soft(.5,.16,.36,terM,BX+s*.4,.7,.46,.07,0,.6);box(.5,.4,.42,walM,BX+s*1.5,.12,Z0+.36);tl(BX+s*1.5,.52,Z0+.34)}ao(BX,1.1,2.3,2.3);
add(A,new THREE.BoxGeometry(4.2,.02,2.6),new THREE.MeshStandardMaterial({map:cloth('#c9bda6'),roughness:1,...ew}),BX,.01,2.4,false);soft(1.6,.24,.46,sofaM,BX,.22,2.6,.07);for(const s of[-1,1])box(.04,.24,.4,gold,BX+s*.6,0,2.6);arm(-10.4,5.3,2.3,sofaM);cyl(.22,.22,.03,marM,-9.5,.48,6,32);cyl(.02,.15,.48,blk,-9.5,0,6);for(let k=0;k<4;k++)box(.6,2.7,.6,cabM,PX-.42-.0,0,4+k*.61+.0,0).scale.x=.9;
/* balcony */
add(A,ribbon(t=>coreP(t,.02),d0,d1,20,-.02,.02),blk);for(const x of[2.6,4.4]){soft(.62,.08,1.2,walM,x,.26,10.5,.03);soft(.58,.1,1.1,linM,x,.34,10.5,.04);soft(.58,.1,.62,linM,x,.52,9.98,.04,0,-1.1);for(const a of[-1,1])for(const b of[-1,1])cyl(.018,.018,.28,blk,x+a*.26,0,10.5+b*.5,8)}cyl(.2,.2,.03,marM,3.5,.42,10.5);cyl(.02,.14,.42,blk,3.5,0,10.5);
}
apt.traverse(o=>{const m=o.material;if(m&&m.isMeshStandardMaterial&&!m.metalness&&!ewm.includes(m))ewm.push(m)});
const pls=[[1.8,2.2,3.2,1],[8.2,2.2,3.6,1],[-7.4,2.2,2.8,.9]].map(([x,y,z,k])=>{const l=new THREE.PointLight('#ffc98a',0,13,1.5);l.position.set(x,y,z);l.k=k;apt.add(l);return l});

/* time of day */
const K=[{a:'#3d7dbd',b:'#d3e3ea',s:'#fff2d8',d:[-.5,.44,.78],i:2.1,h:.62,hc:'#dfeaf2',sc:'#fff0d8',e:.95},{a:'#465a8c',b:'#f3b283',s:'#ffb36b',d:[-.8,.17,.56],i:1.75,h:.46,hc:'#f0c8b0',sc:'#ffa860',e:.95},{a:'#071027',b:'#24365a',s:'#8fa6d8',d:[.35,.55,.75],i:.12,h:.085,hc:'#5a76ac',sc:'#a9c0f0',e:1.05}];
if(OPT.sky)OPT.sky.forEach((x,i)=>Object.assign(K[i],x));
let tod=OPT.tod??.9,todV=tod;
function time(t,force){const i=t<.5?0:1,k=t<.5?t*2:t*2-1,p=K[i],q=K[i+1],c=(a,b)=>new THREE.Color(a).lerp(new THREE.Color(b),k),n=sm(.42,.95,t);
 sky.uniforms.a.value.copy(c(p.a,q.a));const hz=c(p.b,q.b);sky.uniforms.b.value.copy(hz);sky.uniforms.s.value.copy(c(p.s,q.s)).multiplyScalar(mix(1,.35,n));sky.uniforms.n.value=n;const d=V(...p.d).lerp(V(...q.d),k).normalize();sky.uniforms.d.value.copy(d);scene.fog.color.copy(hz);
 sun.position.copy(sun.target.position).addScaledVector(d,230);sun.color.copy(c(p.sc,q.sc)).convertSRGBToLinear();sun.intensity=i?mix(p.i,q.i,sm(0,.7,k)):mix(p.i,q.i,k);hemi.intensity=mix(p.h,q.h,k)*(S.inside?.62:1);for(const m of ewm)m.envMapIntensity=mix(.42,.16,n);hemi.color.copy(c(p.hc,q.hc)).convertSRGBToLinear();R.toneMappingExposure=mix(p.e,q.e,k);
 uN.value=sm(.36,.9,t);gmat.emissiveIntensity=n*.75;lampM.opacity=n;ledM.color.set('#ffcf8a').multiplyScalar(sm(.45,.75,t)*.95);ledM.visible=t>.45;
 for(const f in gm){const o=f==='a'?.2:isNaN(f)?.42:.36+.3*hs(+f,77);gm[f].emissiveIntensity=sm(o,o+.16,t)*.95}
 const g=sm(.25,.75,t);for(const[m,a,b]of em)m.emissiveIntensity=mix(a,b,g);for(const l of pls)l.intensity=mix(.1,1.75,g)*l.k;
 if(force||Math.abs(t-envT)>.07||(t===tod&&t!==envT)){const o=envRT;envRT=pm.fromScene(envS,0,.1,100);scene.environment=envRT.texture;o&&o.dispose();envT=t}R.shadowMap.needsUpdate=true}


const ceil=apt.children.filter(c=>c.position.y>2.95);
/* mirror water: the scene is drawn upside down first, copied, then read back by the sea surface */
let mir=null;
if(OPT.mirror&&seas.length){const u={t:{value:null},res:{value:new THREE.Vector2()},b:{value:new THREE.Color()},deep:{value:new THREE.Color('#03101f')},T:{value:0},cp:{value:V(0,0,0)}};
 const m=new THREE.ShaderMaterial({uniforms:u,fog:false,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:`varying vec3 w;uniform sampler2D t;uniform vec2 res;uniform vec3 b,deep,cp;uniform float T;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y)-.5;}
 void main(){float d=distance(w,cp);vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;vec2 q=w.xz*vec2(.16,.5);float a=n(q+vec2(T*.25,T*.6))+.5*n(q*2.3-vec2(T*.5,T*.3))+.25*n(q*5.1+T);float k=smoothstep(1400.,60.,d);vec3 c=vec3(0.);
 for(int i=0;i<6;i++){float s=float(i)/5.-.3;c+=texture2D(t,clamp(uv+vec2(a*.006,a*.02+s*.05)*k,.001,.999)).rgb;}c/=6.;float fr=mix(.5,.92,pow(1.-abs(normalize(cp-w).y),4.));c=mix(deep+b*.06,c,fr)+a*.03*k;c=mix(c,b,smoothstep(900.,2600.,d));gl_FragColor=vec4(c,1.);}`});
 for(const s of seas)s.material=m;const mc=new THREE.PerspectiveCamera();mir={u,draw(){const w=R.domElement.width,h=R.domElement.height;if(!u.t.value||u.t.value.image.width!==w||u.t.value.image.height!==h){u.t.value&&u.t.value.dispose();const f=new THREE.FramebufferTexture(w,h,THREE.RGBAFormat);f.minFilter=f.magFilter=THREE.LinearFilter;u.t.value=f}
  u.res.value.set(w,h);u.b.value.copy(scene.fog.color);u.cp.value.copy(cam.position);const e=new THREE.Euler().setFromQuaternion(cam.quaternion,'YXZ');mc.position.set(cam.position.x,.4-cam.position.y,cam.position.z);mc.quaternion.setFromEuler(new THREE.Euler(-e.x,e.y,0,'YXZ'));mc.near=cam.near;mc.far=cam.far;mc.fov=cam.fov;mc.aspect=cam.aspect;mc.setViewOffset(W,H,off[0]*offK,-off[1]*offK,W,H);mc.updateProjectionMatrix();
  ground.visible=false;for(const s of seas)s.visible=false;skyM.position.copy(mc.position);R.render(scene,mc);R.copyFramebufferToTexture(new THREE.Vector2(),u.t.value);ground.visible=true;for(const s of seas)s.visible=true}}}
/* every surface carries the same set of maps, so there are few shaders to compile */
const w1=tex(2,2,c=>{c.fillStyle='#fff';c.fillRect(0,0,2,2)}),seen=new Set();
function unify(root){root.traverse(q=>{const m=q.material;if(m&&!seen.has(m)){seen.add(m);if(m.isMeshStandardMaterial){if(m.side!==2){m.side=2;m.shadowSide=THREE.BackSide}m.map=m.map||w1;m.emissiveMap=m.emissiveMap||w1}}if(q.isInstancedMesh&&!q.instanceColor){const w=C('#fff');for(let i=0;i<q.count;i++)q.setColorAt(i,w)}})}
/* camera */
let W=1,H=1,off=[0,0],offK=1,fly=null,dirty=3,stillT=false;
const lookQ=(p,t)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(p,t,V(0,1,0)));
function draw(){cam.aspect=W/H;cam.near=Math.max(.08,Math.min(2,(Math.hypot(cam.position.x,cam.position.z)-30)*.05));cam.setViewOffset(W,H,off[0]*offK,off[1]*offK,W,H);cam.updateProjectionMatrix();if(mir&&api.mirrorOn)mir.draw();skyM.position.copy(cam.position);R.render(scene,cam)}
function size(){W=OPT.stage.clientWidth;H=OPT.stage.clientHeight;R.setPixelRatio(pr);R.setSize(W,H,false);api.W=W;api.H=H;OPT.onsize&&OPT.onsize(W,H);dirty=3}
/* keyframes {p:Vector3,q:Quaternion,w,fov,off} */
function go(ks,ms,done){const p=[cam.position.clone(),...ks.map(k=>k.p)],q=[cam.quaternion.clone(),...ks.map(k=>k.q.clone())];for(let i=1;i<q.length;i++)if(q[i].dot(q[i-1])<0)q[i].set(-q[i].x,-q[i].y,-q[i].z,-q[i].w);const L=ks[ks.length-1];fly={c:new THREE.CatmullRomCurve3(p,false,'centripetal'),q,ms:api.calm?1:ms,t:0,f0:cam.fov,f1:L.fov??cam.fov,o0:offK,o1:L.off??offK,T:ks.map(k=>k.w||1),done}}
function step(dt){const F=fly;F.t=Math.min(1,F.t+dt/F.ms);let e=F.t;e=mix(e,e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2,.75);let s=e*F.T.reduce((a,b)=>a+b,0),i=0;while(i<F.T.length-1&&s>F.T[i]){s-=F.T[i];i++}const k=Math.min(1,s/F.T[i]);cam.position.copy(F.c.getPoint((i+k)/F.T.length));cam.quaternion.copy(F.q[i]).slerp(F.q[i+1],sm(0,1,k));cam.fov=mix(F.f0,F.f1,sm(.1,.9,e));offK=mix(F.o0,F.o1,sm(0,.6,e));if(F.t>=1){fly=null;F.done&&F.done()}}
/* rooms (apartment-local) */
const Y=1.62,N={bal:{p:[-4.2,Y,10.55],l:[7,.95,19]},liv:{p:[-2.9,Y,.75],l:[3.2,1.05,6.6]},kit:{p:[4.75,Y,6.5],l:[8.6,1.1,1]},bed:{p:[-4.5,Y,1.55],l:[-9.6,.85,3.2]}},via={'bal>liv':[[-1.3,10.5],[-1.1,8],[-1.9,4.6]],'liv>kit':[[-.4,1.1],[3.2,1.2],[5.3,3]],'liv>bed':[[-3,1.7],[-3.9,1.75]]};
const at=a=>V(a[0],a[1]+apt.position.y,a[2]),leg=(a,b)=>via[a+'>'+b]||[...via[b+'>'+a]].reverse(),route=(a,b)=>a==='liv'||b==='liv'?leg(a,b):[...leg(a,'liv'),[-2,1.5],...leg('liv',b)];
const endQ=r=>lookQ(at(N[r].p),at(N[r].l)),inFov=()=>W/H<.8?78:W/H<1.25?68:58;
function walkKeys(a,b){const all=[...route(a,b).map(p=>at([p[0],Y,p[1]])),at(N[b].p)];return all.map((p,i)=>{if(i===all.length-1)return{p,q:endQ(b),w:1.3,fov:inFov()};const d=all[i+1].clone().sub(p).normalize().multiplyScalar(4).add(p);d.y=p.y-.15;return{p,q:lookQ(p,d)}})}
let clip=false;const sh=(f,t,g)=>{const p=slabP(f,t,g);if(clip)p[1]=Math.max(p[1],-.74);return p};const backG=apt.children.filter(c=>c.material===gm.a);
function setClip(v){clip=v;backG.forEach(c=>c.visible=!v);setFloor(S.fl)}
function setFloor(f,y){S.fl=f;for(const i in core)core[i].visible=+i!==f||!!api.keepCore;const Y0=y??fy(f);apt.position.y=Y0+.47;if(selR.parent&&T3)ring(selR,f,.07);deck.geometry.dispose();deck.geometry=plate(t=>sh(f,t,-.16),.01);deck.position.y=Y0+.452;hand.geometry.dispose();hand.geometry=ribbon(t=>sh(f,t,-.09),0,TAU,120,1.48,1.54);hand2.geometry.dispose();hand2.geometry=ribbon(t=>sh(f,t,-.15),0,TAU,120,1.48,1.54);hand.position.y=hand2.position.y=Y0;shadowBox(S.inside);time(todV);dirty=3}
/* picture of the current scene, for use in the page */
function still(p,q,fov,w,h,t){const a=cam.position.clone(),b=cam.quaternion.clone(),f=cam.fov,k=offK,w0=W,h0=H,t0=todV;time(t);cam.position.copy(p);cam.quaternion.copy(q);cam.fov=fov;offK=0;W=w;H=h;R.setPixelRatio(1);R.setSize(w,h,false);draw();const u=cv.toDataURL('image/jpeg',.86);W=w0;H=h0;offK=k;cam.position.copy(a);cam.quaternion.copy(b);cam.fov=f;R.setPixelRatio(pr);R.setSize(W,H,false);time(t0);return u}
const ray=new THREE.Raycaster();function hit(e,list){const b=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);return ray.intersectObjects(list||picks,false)[0]}
function project(v){const q=v.clone().project(cam);return[(q.x+1)/2*W,(1-q.y)/2*H,q.z]}
/* start: compile in steps with real progress, then loop and draw only when something changes */
function start(update,progress,ready){unify(scene);size();setFloor(S.fl);time(tod,true);const G={};scene.traverse(q=>{if(!q.material)return;const m=q.material,k=m.type+(m.transparent?1:0)+(m.map?1:0)+(m.side||0)+(q.isInstancedMesh?1:0)+(q.isInstancedMesh&&q.count===B0?'c':'')+(m.isShaderMaterial?m.uuid:'');(G[k]=G[k]||[]).push([q,q.visible]);q.visible=false});
 const Q=Object.values(G);let qi=0,last=0,slow=0,vis=true;update(0,0);(function warm(){if(qi<Q.length){for(const[q,v]of Q[qi])q.visible=v;R.shadowMap.needsUpdate=true;draw();qi++;progress(Math.round(qi/Q.length*100));setTimeout(()=>requestAnimationFrame(warm),0)}else{ready&&ready();R.shadowMap.needsUpdate=true;dirty=3;new IntersectionObserver(a=>{vis=a[0].isIntersecting;dirty=3}).observe(OPT.stage);const z=new ResizeObserver(size);z.observe(OPT.stage);requestAnimationFrame(t=>{last=t;frame(t)})}})();
 function frame(now){requestAnimationFrame(frame);const raw=now-last,dt=Math.min(60,raw);last=now;if(!vis)return;if(Math.abs(todV-tod)>.001){todV+=(tod-todV)*Math.min(1,dt*.008);if(Math.abs(todV-tod)<.004)todV=tod;time(todV);dirty=2}if(fly){step(dt);dirty=3}if(update(dt,now))dirty=Math.max(dirty,1);if(mir&&api.mirrorOn)mir.u.T.value=now*.001;if(dirty<=0)return;draw();dirty--;if(raw>45&&raw<400){if(++slow>25&&pr>.8){pr=Math.max(.75,pr*.75);slow=0;size()}}else slow=Math.max(0,slow-1)}}
const api={S,R,scene,cam,sky,skyM,ground,seas,tower,shell,apt,ceil,core,picks,gm,selR,hovR,selM,white,bronze,F0,F1,FH,fy,hs,se,slabP,coreP,V,C,M,mix,sm,tex,add,ribbon,plate,ring,lookQ,go,at,N,Y,endQ,inFov,walkKeys,setFloor,setClip,sh,paneM,paneE,shadowBox,still,hit,project,start,time,lampM,em,unify,sun,hemi,off,mirrorOn:true,calm:matchMedia('(prefers-reduced-motion:reduce)').matches,W:1,H:1,
 get busy(){return!!fly},stop(){fly=null},get offK(){return offK},set offK(v){offK=v},setTod(v){tod=v},snapTod(v){tod=todV=v;time(v);dirty=3},get tod(){return todV},touch(){dirty=3}};return api};
const SRh=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
