/* tilt on touch + floating 3D momos */
(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(still)return;
let cur=null;
const reset=()=>{if(cur){cur.style.removeProperty('--rx');cur.style.removeProperty('--ry');cur=null}};
addEventListener('pointermove',e=>{const el=e.target.closest&&e.target.closest('.stage,.row');if(el!==cur)reset();if(!el)return;cur=el;
  const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;
  el.style.setProperty('--ry',x*10+'deg');el.style.setProperty('--rx',-y*8+'deg')},{passive:true});
addEventListener('pointerup',reset);addEventListener('pointercancel',reset);
const T=window.THREE;if(!T)return;
let r;try{r=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return}
r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.domElement.id='momos3d';r.domElement.setAttribute('aria-hidden','true');document.body.appendChild(r.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,60);cam.position.z=12;
scene.add(new T.HemisphereLight(0xfff1d0,0x3a2a10,1.6));const s=new T.DirectionalLight(0xffffff,1.6);s.position.set(3,5,6);scene.add(s);
const geo=new T.LatheGeometry([[0,0],[.3,.02],[.45,.14],[.4,.32],[.2,.44],[.06,.54],[0,.56]].map(p=>new T.Vector2(...p)),32);geo.center();
const mat=new T.MeshStandardMaterial({color:0xf3dfae,roughness:.65,transparent:true,opacity:.55});
const list=[...Array(12)].map((_,i)=>{const m=new T.Mesh(geo,mat);m.userData={x:(i%2?1:-1)*(.55+Math.random()*.45),y:Math.random()*14,z:-Math.random()*6,v:.3+Math.random()*.4};scene.add(m);return m});
const size=()=>{r.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
addEventListener('resize',size);size();
r.setAnimationLoop(t=>{const half=Math.tan(Math.PI/8)*12*cam.aspect;
  list.forEach((m,i)=>{const d=m.userData;m.position.set(d.x*half,((d.y+t/1000*d.v+scrollY*.003)%14)-7,d.z);m.rotation.set(Math.sin(t/1400+i)*.6,t/1800+i,Math.cos(t/1600+i)*.3)});
  r.render(scene,cam)});
})();
