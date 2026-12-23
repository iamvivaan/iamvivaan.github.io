/* MomoPe 3D cart: drag to rotate */
(()=>{
const box=document.getElementById('cart3d'); if(!box||!window.THREE)return;
const T=THREE;
let r; try{r=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){box.parentElement.hidden=true;return}
r.setPixelRatio(Math.min(devicePixelRatio,2)); r.shadowMap.enabled=true; box.appendChild(r.domElement);
const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.1,100);
cam.position.set(0,3.9,14.8); cam.lookAt(0,2.6,0);
scene.add(new T.HemisphereLight(0xfff1d0,0x2a2013,1.5));
const sun=new T.DirectionalLight(0xffffff,1.8); sun.position.set(4,9,7); sun.castShadow=true; scene.add(sun);
const warm=new T.PointLight(0xffc766,12,9); warm.position.set(0,4.2,1);
const cart=new T.Group(); scene.add(cart); cart.add(warm);
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,metalness:.15,...o});
const black=mat(0x15120f), gold=mat(0xd4af37,{metalness:.7,roughness:.35}), steel=mat(0xcfd2d6,{metalness:.8,roughness:.3}), wood=mat(0xc99a55,{metalness:0,roughness:.8});
function add(geo,m,x,y,z,p=cart){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const B=(w,h,d,m,x,y,z)=>add(new T.BoxGeometry(w,h,d),m,x,y,z);
const C=(a,b,h,m,x,y,z,s=32)=>add(new T.CylinderGeometry(a,b,h,s),m,x,y,z);
function sign(w,h,draw,x,y,z,ry=0){
  const c=document.createElement('canvas');c.width=w*256;c.height=h*256;const g=c.getContext('2d');
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const paint=()=>{g.fillStyle='#0c0b0a';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#d4af37';g.lineWidth=10;g.strokeRect(5,5,c.width-10,c.height-10);g.textAlign='center';g.textBaseline='middle';draw(g,c.width,c.height);tex.needsUpdate=true};
  paint();const o=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);o.rotation.y=ry;o.castShadow=false;return paint;
}
const txt=(g,t,x,y,s,col)=>{g.fillStyle=col;g.font=`800 ${s}px Fraunces, Georgia, serif`;g.fillText(t,x,y)};
// body and counter
B(5,1.5,2,black,0,1.45,0); B(5.4,.18,2.3,steel,0,2.29,0);
for(const y of [.72,2.16]) B(5.06,.09,2.06,gold,0,y,0);
// posts and roof
for(const x of [-2.45,2.45]) for(const z of [-.95,.95]) C(.06,.06,2.95,gold,x,3.775,z,12);
B(5.5,.12,2.5,gold,0,5.27,0); B(5.3,.8,2.3,black,0,5.73,0); B(5.5,.1,2.5,gold,0,6.18,0);
for(let i=0;i<11;i++){const x=-2.5+i*.5,m=i%2?gold:black;
  for(const z of [1.25,-1.25]){B(.5,.28,.04,m,x,5.08,z);const d=add(new T.CircleGeometry(.25,20,Math.PI,Math.PI),m.clone(),x,4.94,z+(z>0?.021:-.021));d.material.side=T.DoubleSide}}
const paints=[];
for(const [z,ry] of [[1.16,0],[-1.16,Math.PI]]) paints.push(sign(5,.74,(g,w,h)=>{txt(g,'MomoPe',w/2,h*.4,108,'#F3D27A');txt(g,'Ctrl + Eat + Repeat',w/2,h*.8,40,'#fff')},0,5.73,z,ry));
// bulbs
const glow=mat(0xfff1c0,{emissive:0xffd978,emissiveIntensity:2});
for(let x=-1.8;x<2;x+=.9){C(.008,.008,.4,black,x,5,.85,6);add(new T.SphereGeometry(.09,16,12),glow,x,4.75,.85)}
// steamers with lid
for(let i=0;i<3;i++){C(.55,.55,.28,wood,-1.6,2.53+i*.3,0);const t=add(new T.TorusGeometry(.56,.03,8,40),mat(0x70481f),-1.6,2.66+i*.3,0);t.rotation.x=Math.PI/2}
add(new T.SphereGeometry(.55,32,12,0,Math.PI*2,0,Math.PI/2),mat(0xb5843f,{roughness:.8}),-1.6,3.27,0).scale.y=.42;
add(new T.SphereGeometry(.09,16,12),mat(0x70481f),-1.6,3.53,0);
// chutney bowls and a plate of momos
for(const [x,c] of [[-.55,0xb3200f],[-.1,0x4f8a1c]]){C(.19,.13,.2,black,x,2.48,.75);C(.165,.165,.02,mat(c),x,2.585,.75)}
C(.55,.5,.07,mat(0xf4efe4),1.35,2.42,.55);
const momo=new T.LatheGeometry([[0,0],[.15,.01],[.19,.08],[.15,.16],[.07,.21],[.02,.27],[0,.28]].map(p=>new T.Vector2(...p)),24), dough=mat(0xf6e8cc,{metalness:0,roughness:.7});
for(const [x,z] of [[0,0],[.3,.05],[-.3,.05],[.14,-.27],[-.15,.28]]) add(momo,dough,1.35+x,2.45,.55+z);
// menu board and order sign
paints.push(sign(1.3,1.25,(g,w,h)=>{txt(g,'MENU',w/2,52,54,'#F3D27A');['Soya Moya','Paneer Pahadi','Kukdoo Ku'].forEach((t,i)=>txt(g,t,w/2,130+i*56,36,'#fff'));txt(g,'10 piece plate',w/2,h-30,26,'#F3D27A')},-1.75,4.25,-.9));
paints.push(sign(1.1,.8,(g,w)=>{txt(g,'UPI',w/2,70,62,'#F3D27A');txt(g,'ACCEPTED',w/2,140,40,'#fff')},1.75,4.1,-.9));
paints.push(sign(1.5,1.1,(g,w)=>{txt(g,'STEAM HOT',w/2,100,54,'#F3D27A');txt(g,'MOMOS',w/2,180,54,'#fff')},-1.6,1.45,1.02));
paints.push(sign(1.5,1.1,(g,w)=>{txt(g,'ORDER NOW',w/2,100,52,'#F3D27A');txt(g,'WAIT NEVER',w/2,180,46,'#fff')},1.6,1.45,1.02));
new T.TextureLoader().load('/momope/icon-512.png',t=>{t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t});add(new T.PlaneGeometry(1.34,1.34),m,0,1.45,1.025);const k=add(new T.PlaneGeometry(1.34,1.34),m,0,1.45,-1.025);k.rotation.y=Math.PI});
// owner
let me=null;
new T.TextureLoader().load('/momope/me.png',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  const h=2.3,w=h*t.image.width/t.image.height;
  me=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,alphaTest:.5,side:T.DoubleSide,color:0xeeeeee}),.1,2.38+h/2,-.35);me.castShadow=me.receiveShadow=false});
// wheels
for(const x of [-1.75,1.75]) for(const z of [-1.16,1.16]){
  add(new T.TorusGeometry(.56,.085,12,40),mat(0x0b0b0b,{roughness:.9}),x,.65,z); add(new T.TorusGeometry(.47,.035,8,40),gold,x,.65,z);
  for(let a=0;a<6;a++) B(.94,.035,.035,gold,x,.65,z).rotation.z=a*Math.PI/6;
  C(.1,.1,.18,gold,x,.65,z,16).rotation.x=Math.PI/2;
}
B(.08,.08,1.6,steel,2.95,1.9,0); for(const z of [-.75,.75]) B(.5,.07,.07,steel,2.72,1.9,z);
// ground shadow
const floor=add(new T.CircleGeometry(4.6,64),new T.MeshStandardMaterial({color:0x2a2114,transparent:true,opacity:.7}),0,-.01,0);floor.rotation.x=-Math.PI/2;
// steam
const puffs=[];for(let i=0;i<14;i++){const p=add(new T.SphereGeometry(.09,10,8),new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false}),0,3.6,0);p.castShadow=false;puffs.push(p)}
document.fonts&&document.fonts.ready.then(()=>paints.forEach(p=>p()));
// drag to spin
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ry=0,last=null,v=0,seen=true;
box.onpointerdown=e=>{last=e.clientX;v=0;box.setPointerCapture(e.pointerId)};
box.onpointermove=e=>{if(last===null)return;v=(e.clientX-last)*.01;ry+=v;last=e.clientX};
box.onpointerup=box.onpointercancel=()=>last=null;
function size(){const w=box.clientWidth,h=box.clientHeight;if(!w)return;r.setSize(w,h);cam.aspect=w/h;cam.fov=w/h<1.1?36:30;cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(box);size();
new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(box);
r.setAnimationLoop(t=>{if(!seen||!box.clientWidth)return;
  if(last===null){ry+=v;v*=.93}
  cart.rotation.y=ry+(still?0:Math.sin(t/2200)*.45);
  if(me)me.rotation.y=-cart.rotation.y;
  puffs.forEach((p,i)=>{const k=(t/2600+i/14)%1;p.position.set(-1.6+Math.sin(i*2.4+k*3)*.3,3.55+k*.8,Math.cos(i*1.7)*.2);p.scale.setScalar(.6+k*1.6);p.material.opacity=.3*(1-k)});
  r.render(scene,cam);
});
})();
