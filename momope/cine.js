/* MomoPe cinematic 3D: platter, steam, camera shots, 3D basket.
   Uses the menu, cart, render() and open() already defined in index.html. */
(()=>{
const T=window.THREE, hero=document.querySelector('.hero'), dock=document.getElementById('dock');
if(!T||!hero||!dock)return;
let R;try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return}
const G=window.gsap, ST=window.ScrollTrigger, still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const root=document.documentElement; root.classList.add('x3d');
let ratio=Math.min(devicePixelRatio,1.75);
R.setPixelRatio(ratio); R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap;
R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.05;
R.domElement.id='cine'; R.domElement.setAttribute('aria-hidden','true'); document.body.prepend(R.domElement);
const scene=new T.Scene(), cam=new T.PerspectiveCamera(34,1,.1,100); scene.add(cam);

/* reflections from a few soft light panels */
{const env=new T.Scene();env.background=new T.Color(0x0b0906);
 const panel=(c,x,y,z,s)=>{const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
 panel(0xfff0d0,4,6,4,5);panel(0xffa84a,-6,2,-3,4);panel(0x8090b0,6,1,-4,3);
 const p=new T.PMREMGenerator(R);scene.environment=p.fromScene(env,.04).texture;p.dispose()}

scene.add(new T.HemisphereLight(0xfff0d8,0x1a1208,.55));
const key=new T.DirectionalLight(0xffe2b8,2.3);key.position.set(4,8,5);key.castShadow=true;
key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;key.shadow.bias=-.0004;key.shadow.normalBias=.02;
Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:2,far:20});scene.add(key);
const rim=new T.DirectionalLight(0xff9a3c,1.5);rim.position.set(-5,3,-6);scene.add(rim);

function canvasTex(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);return new T.CanvasTexture(c)}
const grain=canvasTex(256,(g,s)=>{g.fillStyle='#808080';g.fillRect(0,0,s,s);for(let i=0;i<5000;i++){const v=90+Math.random()*80|0;g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.arc(Math.random()*s,Math.random()*s,Math.random()*1.8,0,7);g.fill()}});
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,2);

/* ---------- momo geometry: pleated dumpling ---------- */
const noise=(x,y,z)=>Math.sin(x*11.3+Math.sin(z*7.1))*Math.sin(y*13.7+Math.sin(x*5.3))*Math.sin(z*9.9+Math.sin(y*8.3));
function momoGeo(kind){
  const prof=new T.SplineCurve([[0,0],[.5,.01],[.82,.09],[.97,.27],[.93,.47],[.75,.64],[.5,.77],[.27,.87],[.14,.96],[.17,1.05],[.09,1.09],[.001,1.05]].map(p=>new T.Vector2(...p)));
  const g=new T.LatheGeometry(prof.getPoints(56),128), p=g.attributes.position, col=[], c=new T.Color();
  const tone={steam:['#f7ead0','#e9d3a8'],fried:['#e8a43e','#8f4a12'],kurkure:['#e08b2a','#7a3307']}[kind];
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(x,z);
    const w=T.MathUtils.smoothstep(y,.3,.8)*(1-T.MathUtils.smoothstep(y,1.02,1.1));
    const fold=Math.pow(Math.abs(Math.sin(a*7+y*3.6)),.45)-.72;
    let k=1+fold*.3*w;
    const n=noise(x*.8,y*.8,z*.8);
    if(kind==='kurkure')k+=noise(x*2.2,y*2.2,z*2.2)*.09+n*.04; else k+=n*.012;
    x*=k;z*=k;y+=fold*.035*w;
    p.setXYZ(i,x,y,z);
    const m=kind==='steam'?T.MathUtils.clamp(-fold*w*1.5+(y<.12?.5:0),0,1)
                          :T.MathUtils.clamp(.3+noise(x*.55,y*.6,z*.55)*1.1+fold*w*-.8+(y<.2?.35:0),0,1);
    c.set(tone[0]).lerp(new T.Color(tone[1]),m);col.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const nm=g.attributes.normal,rows=p.count/129,v=new T.Vector3();
  for(let j=0;j<rows;j++){const a=j,b=128*rows+j;v.set(nm.getX(a)+nm.getX(b),nm.getY(a)+nm.getY(b),nm.getZ(a)+nm.getZ(b)).normalize();nm.setXYZ(a,v.x,v.y,v.z);nm.setXYZ(b,v.x,v.y,v.z)}
  g.translate(0,-.45,0);return g;
}
const geos={steam:momoGeo('steam'),fried:momoGeo('fried'),kurkure:momoGeo('kurkure')};
const phys=o=>new T.MeshPhysicalMaterial({vertexColors:true,bumpMap:grain,...o});
const mats={steam:phys({roughness:.4,bumpScale:.6,clearcoat:.35,clearcoatRoughness:.4,sheen:.5,sheenColor:new T.Color(0xffe6c0),emissive:0x2a1a08,emissiveIntensity:.35}),
  fried:phys({roughness:.34,bumpScale:2.2,clearcoat:.5,clearcoatRoughness:.25}),
  kurkure:phys({roughness:.55,bumpScale:4,clearcoat:.2})};
const flakeGeo=new T.TetrahedronGeometry(.075), flakeMat=new T.MeshStandardMaterial({color:0xeaa23c,roughness:.6,flatShading:true});
function momo(kind){
  const m=new T.Mesh(geos[kind],mats[kind]);m.castShadow=m.receiveShadow=true;
  if(kind==='kurkure'){
    const f=new T.InstancedMesh(flakeGeo,flakeMat,150),o=new T.Object3D(),p=geos[kind].attributes.position,n=geos[kind].attributes.normal;
    for(let i=0;i<150;i++){const j=Math.random()*p.count|0;o.position.set(p.getX(j),p.getY(j),p.getZ(j)).addScaledVector(new T.Vector3(n.getX(j),n.getY(j),n.getZ(j)),.015);
      o.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);o.scale.set(1,.45+Math.random()*.5,.5+Math.random()*.7);o.updateMatrix();f.setMatrixAt(i,o.matrix)}
    m.add(f);
  }
  return m;
}

/* ---------- platter ---------- */
const plate=new T.Group();scene.add(plate);
const std=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.5,...o});
const gold=std(0xd4af37,{metalness:.95,roughness:.22}), slate=std(0x17130f,{roughness:.38,metalness:.35,bumpMap:grain,bumpScale:1});
function put(geo,mat,x,y,z,parent=plate){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
put(new T.LatheGeometry([[0,-.3],[2.9,-.3],[3.3,-.12],[3.42,.06],[3.3,.08],[3.05,-.08],[0,-.08]].map(p=>new T.Vector2(...p)),96),slate,0,0,0);
put(new T.TorusGeometry(3.37,.045,12,128),gold,0,.07,0).rotation.x=Math.PI/2;
put(new T.TorusGeometry(2.95,.015,8,128),gold,0,-.07,0).rotation.x=Math.PI/2;
for(const [a,c] of [[.62,0xa81607],[2.72,0x3f7d17],[4.82,0xf3e6bd]]){
  const x=Math.sin(a)*2.55,z=Math.cos(a)*2.55;
  put(new T.LatheGeometry([[0,0],[.26,0],[.42,.3],[.37,.32],[.24,.08],[0,.08]].map(p=>new T.Vector2(...p)),40),std(0x0d0b09,{roughness:.2,metalness:.4}),x,-.08,z);
  put(new T.CylinderGeometry(.35,.3,.04,40),new T.MeshPhysicalMaterial({color:c,roughness:.22,clearcoat:1,bumpMap:grain,bumpScale:3}),x,.17,z);
}
const floorTex=canvasTex(256,(g,s)=>{const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,'rgba(212,160,55,.45)');r.addColorStop(.55,'rgba(120,80,20,.16)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,s,s)});
put(new T.PlaneGeometry(13,13),new T.MeshBasicMaterial({map:floorTex,transparent:true,depthWrite:false}),0,-.34,0).rotation.x=-Math.PI/2;

/* ten momos, one plate */
const spots=[[0,.72,'steam'],[2.1,.72,'steam'],[4.19,.72,'steam'],
  [0,1.9,'steam'],[1.3,1.9,'fried'],[1.95,1.9,'kurkure'],[3.4,1.9,'steam'],[4.1,1.9,'fried'],[5.45,1.9,'kurkure'],[6.0,1.62,'steam']];
spots[9]=[5.95,2.0,'fried'];spots[3]=[-.1,1.85,'steam'];
const momos=spots.map(([a,r,k],i)=>{
  const g=new T.Group(),m=momo(k);g.add(m);m.scale.setScalar(i<3?.74:.62);
  const base=new T.Vector3(Math.sin(a)*r,(i<3?.27:.2),Math.cos(a)*r);g.position.copy(base);m.rotation.y=a*2.3;plate.add(g);
  g.userData={base,m,kind:k,phase:i*1.7,lift:0,spin:0,in:still?0:1};m.userData.owner=g;return g;
});

/* ---------- steam, embers, depth momos ---------- */
const puffTex=canvasTex(128,(g,s)=>{for(let i=0;i<26;i++){const x=s/2+(Math.random()-.5)*s*.45,y=s/2+(Math.random()-.5)*s*.45,r=g.createRadialGradient(x,y,0,x,y,s*.24);r.addColorStop(0,'rgba(255,250,240,.16)');r.addColorStop(1,'rgba(255,250,240,0)');g.fillStyle=r;g.fillRect(0,0,s,s)}});
const steam=[...Array(still?0:30)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:puffTex,transparent:true,depthWrite:false,opacity:0}));s.userData={src:momos[[0,1,2,3,6][i%5]],k:i/30,drift:Math.random()*6};scene.add(s);return s});
const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.Float32BufferAttribute([...Array(240)].flatMap(()=>[(Math.random()-.5)*14,Math.random()*7-1,(Math.random()-.5)*14]),3));
const dust=new T.Points(dustGeo,new T.PointsMaterial({color:0xffc766,size:.035,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending}));scene.add(dust);
/* momos that travel with the scroll (menu page) */
const drifters=[...Array(5)].map((_,i)=>{const m=momo(['steam','fried','kurkure','steam','fried'][i]);m.visible=false;cam.add(m);return m});

/* ---------- 3D basket ---------- */
const basket=new T.Group(),tilt=new T.Group();basket.add(tilt);cam.add(basket);
{const ring=(r,y,t)=>{const m=put(new T.TorusGeometry(r,t,10,48),gold,0,y,0,tilt);m.rotation.x=Math.PI/2;return m};
 ring(1,.3,.085);ring(.84,-.12,.035);ring(.68,-.55,.07);
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2,top=new T.Vector3(Math.sin(a),.3,Math.cos(a)),bot=new T.Vector3(Math.sin(a)*.68,-.55,Math.cos(a)*.68);
   const rod=put(new T.CylinderGeometry(.032,.032,top.distanceTo(bot),6),gold,0,0,0,tilt);rod.position.copy(top).add(bot).multiplyScalar(.5);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),top.sub(bot).normalize())}
 put(new T.CircleGeometry(.68,32),slate,0,-.55,0,tilt).rotation.x=-Math.PI/2;
 put(new T.TorusGeometry(.98,.06,10,48,Math.PI),gold,0,.3,0,tilt);}
const inside=[[-.38,.02,.15],[.4,.02,.1],[0,0,-.4],[0,.05,.42],[0,.42,0]].map((p,i)=>{const m=momo(['steam','fried','kurkure','steam','fried'][i]);m.scale.setScalar(.43);m.position.set(...p);m.visible=false;tilt.add(m);return m});
tilt.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=false});

/* place something in camera space so that it lands on a screen point */
let W=1,H=1;
function toCam(px,py,d,out=new T.Vector3()){const h=Math.tan(T.MathUtils.degToRad(cam.fov/2))*d;
  return out.set(((px/W)*2-1)*h*cam.aspect,(1-(py/H)*2)*h+(cam.view?(cam.view.offsetY/H)*2*h:0)*-1,-d)}
const unit=d=>2*Math.tan(T.MathUtils.degToRad(cam.fov/2))*d/H; /* world units per pixel */

/* ---------- cart link ---------- */
const badge=dock.querySelector('i'),tag=dock.querySelector('span'),bar=document.getElementById('cartbar');
let count=0;
const baseRender=render;
render=function(){baseRender();
  const n=cart.reduce((a,x)=>a+x.q,0);
  badge.textContent=n;tag.textContent='₹'+total();dock.setAttribute('aria-label',`Open order: ${n} plates, ₹${total()}`);
  inside.forEach((m,i)=>m.visible=i<n);
  if(n>count&&G&&!still){
    G.fromTo(basket.userData,{pop:1.45},{pop:1,duration:.9,ease:'elastic.out(1,.35)'});
    if(!bar.hidden)G.fromTo(bar,{scale:1.08},{scale:1,duration:.7,ease:'elastic.out(1,.4)',clearProps:'transform'});
  }
  count=n;
};
basket.userData.pop=1;
dock.onclick=()=>open();

const flights=[];
function fly(from){
  const m=momo(from.userData.kind);m.castShadow=false;
  const start=cam.worldToLocal(from.getWorldPosition(new T.Vector3()));cam.add(m);
  flights.push({m,start,t:still?1:0,s0:from.userData.m.scale.x});
}
document.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.m,it=CONFIG.menu[i],name=CONFIG.styles[0]+' '+it.name+' ('+it.type+')',ch='Red Chutney';
  const f=cart.find(x=>x.name==name&&x.ch==ch);f?f.q++:cart.push({name,ch,p:it.prices[0],q:1});
  const from=momos[[0,1,2][i]];if(G&&!still)G.fromTo(from.userData,{lift:.9},{lift:0,duration:1.1,ease:'power2.out'});
  fly(from);render();toast(name+' added');
});

/* ---------- camera shots, driven by scroll ---------- */
/* az, elevation, distance (x fit), target, screen shift (fraction of height, + moves subject up) */
const shots=[
  {az:0,el:.62,d:1,t:new T.Vector3(0,.1,0),up:.04},
  {az:.9,el:.32,d:.36,t:momos[3].userData.base.clone(),up:.14},
  {az:2.55,el:.4,d:.4,t:momos[4].userData.base.clone(),up:.14},
  {az:Math.PI*2,el:1.2,d:1.08,t:new T.Vector3(0,0,0),up:.1}];
/* aim the close-ups from outside the plate, looking in */
shots[1].az=spots[3][0]+.25; shots[2].az=spots[4][0]+.2; if(shots[2].az<shots[1].az)shots[2].az+=Math.PI*2;
const rig={p:0,intro:still?1:0};
const sections=[...hero.querySelectorAll('.shot')];
const heading=hero.querySelector('h1');const logo=document.getElementById('stage');
if(G&&ST&&sections.length>1){
  G.registerPlugin(ST);
  G.to(rig,{p:shots.length-1,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom bottom',scrub:still?true:.8}});
  if(!still){
    G.to(rig,{intro:1,duration:3,ease:'power3.out'});
    momos.forEach((g,i)=>G.to(g.userData,{in:0,duration:1.4,delay:.25+i*.11,ease:'back.out(1.5)'}));
    sections.slice(1).forEach(s=>G.from(s.querySelectorAll('h2,p,.acts,.quick'),{y:50,opacity:0,stagger:.12,duration:.9,ease:'power3.out',scrollTrigger:{trigger:s,start:'top 45%',toggleActions:'play none none reverse'}}));
  }
}else if(G&&!still){
  /* single-screen first page: just the opening dolly and momo entrance */
  G.to(rig,{intro:1,duration:3,ease:'power3.out'});
  momos.forEach((g,i)=>G.to(g.userData,{in:0,duration:1.4,delay:.25+i*.11,ease:'back.out(1.5)'}));
}else{rig.intro=1;momos.forEach(g=>g.userData.in=0)}

/* page 2: rows rise into place, page change is a soft push */
if(G&&!still){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);G.from(e.target,{y:60,opacity:0,rotateX:-14,transformPerspective:800,duration:.8,ease:'power3.out',clearProps:'all'})}}),{threshold:.15});
  document.querySelectorAll('#menuCard .row').forEach(r=>io.observe(r));
}
addEventListener('hashchange',()=>{
  if(G&&!still)G.from(document.body.classList.contains('m')?'#menu':'.hero',{opacity:0,scale:.96,duration:.7,ease:'power3.out',clearProps:'all'});
  requestAnimationFrame(()=>ST&&ST.refresh());
});

/* ---------- touch, mouse ---------- */
const ptr={x:0,y:0,drag:0,v:0};let down=null;
addEventListener('pointermove',e=>{ptr.x=e.clientX/innerWidth-.5;ptr.y=e.clientY/innerHeight-.5;
  if(down){ptr.v=(e.clientX-down.last)*.006;ptr.drag-=ptr.v;down.last=e.clientX}},{passive:true});
hero.addEventListener('pointerdown',e=>{if(!e.target.closest('a,button'))down={x:e.clientX,y:e.clientY,last:e.clientX}});
const ray=new T.Raycaster();
addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8&&G){
    const b=R.domElement.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);
    const hit=ray.intersectObjects(momos.map(g=>g.userData.m),false)[0];
    if(hit){const u=hit.object.userData.owner.userData;G.fromTo(u,{lift:.9,spin:0},{lift:0,spin:Math.PI*2,duration:1.6,ease:'power2.out'})}
  }down=null});
addEventListener('pointercancel',()=>down=null);

/* ---------- loop ---------- */
function size(){W=R.domElement.clientWidth||innerWidth;H=R.domElement.clientHeight||innerHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
addEventListener('resize',size);size();
const tmp=new T.Vector3(),tgt=new T.Vector3(),ease=x=>x*x*(3-2*x);
let last=0,clock=0,slow=0,frames=0;
R.setAnimationLoop(now=>{
  const dt=Math.min((now-last)/1000||0,.05);
  /* drop resolution, then shadows, on phones that can't keep up */
  if(last&&document.visibilityState==='visible'){slow+=now-last;if(++frames===90){if(slow/frames>26){if(ratio>1){ratio=Math.max(1,ratio-.35);R.setPixelRatio(ratio);size()}else key.castShadow=false}slow=frames=0}}
  last=now;
  const menuPage=document.body.classList.contains('m');
  const i=Math.min(shots.length-2,Math.floor(rig.p)),f=ease(T.MathUtils.clamp(rig.p-i,0,1)),a=shots[i],b=shots[i+1],L=T.MathUtils.lerp;
  const closeness=1-T.MathUtils.clamp(Math.abs(rig.p-1.5)-.5,0,1);
  if(!still)clock+=dt*(1-closeness*.55); /* slow motion in the close-ups */
  if(!down){ptr.drag-=ptr.v;ptr.v*=.93}
  /* distance that fits the whole plate on this screen */
  const tanV=Math.tan(T.MathUtils.degToRad(cam.fov/2)),fit=Math.max(3.65/(tanV*cam.aspect),3.5/tanV*.95);
  /* first shot: keep the plate inside the free space between header and heading */
  const top0=logo?logo.offsetTop+logo.offsetParent.offsetTop+logo.offsetHeight+8:96,bot0=Math.max(top0+160,(heading.offsetTop||H*.7)-6),free=bot0-top0;
  const d0=Math.max(3.65/(tanV*cam.aspect),4.7/(2*tanV*free/H)),up0=.5-(top0+free/2)/H;
  const da=i===0?d0:fit*a.d,db=fit*b.d,ua=i===0?up0:a.up;
  const dist=L(da,db,f)*(1+(1-rig.intro)*.9);
  const az=L(a.az,b.az,f)+ptr.drag+(still?0:Math.sin(clock*.22)*.34+ptr.x*.35)-(1-rig.intro)*1.6;
  const el=T.MathUtils.clamp(L(a.el,b.el,f)+(still?0:ptr.y*.18),.14,1.42);
  tgt.lerpVectors(a.t,b.t,f);
  cam.position.set(tgt.x+Math.sin(az)*Math.cos(el)*dist,tgt.y+Math.sin(el)*dist,tgt.z+Math.cos(az)*Math.cos(el)*dist);
  cam.lookAt(tgt);
  cam.setViewOffset(W,H,0,(menuPage?0:L(ua,b.up,f))*H,W,H);
  cam.updateMatrixWorld();

  plate.visible=!menuPage;
  momos.forEach(g=>{const u=g.userData,bob=still?0:Math.sin(clock*1.3+u.phase);
    g.position.set(u.base.x,u.base.y+.05+bob*.045+u.lift+u.in*5,u.base.z);g.scale.setScalar(1-u.in*.6);
    g.rotation.set(Math.sin(clock*.9+u.phase)*.035*(still?0:1),clock*.16*(u.phase%3<1.5?1:-1)+u.spin+u.in*4,bob*.03)});
  steam.forEach(s=>{const u=s.userData,k=(clock*.2+u.k)%1,src=u.src.position;s.visible=!menuPage;
    s.position.set(src.x+Math.sin(u.drift+k*4)*.22*k,src.y+.3+k*1.9,src.z+Math.cos(u.drift+k*3)*.18*k);
    s.scale.setScalar(.35+k*1.15);s.material.rotation=u.drift+k;s.material.opacity=Math.sin(Math.PI*k)*.3*(1-src.y*.1)*rig.intro});
  if(!still){dust.rotation.y=clock*.025;dust.position.y=Math.sin(clock*.3)*.15}

  /* menu page: momos glide past at different depths as you scroll */
  const max=Math.max(1,root.scrollHeight-innerHeight),sp=scrollY/max;
  drifters.forEach((m,k)=>{m.visible=menuPage;if(!menuPage)return;const d=4+k*1.3,lead=k===0;
    const px=W*(lead?.5+Math.sin(sp*Math.PI*5)*.4:(k%2?.08:.93)),py=lead?H*(.3+.4*sp):H*((((k*.27-sp*(1.4+k*.5)+clock*.015)%1.3)+1.3)%1.3-.15);
    toCam(px,py,d,m.position);m.scale.setScalar(unit(d)*(lead?52:30));m.rotation.set(.3+Math.sin(clock*.6+k)*.3,clock*.4+k+sp*9,Math.sin(clock*.5+k)*.25)});

  /* basket sits where the dock button is */
  basket.visible=!menuPage;
  const r=dock.getBoundingClientRect(),bx=r.left+r.width/2,by=r.top+r.height/2+6;
  if(!menuPage){toCam(bx,by,2,basket.position);basket.scale.setScalar(unit(2)*29*basket.userData.pop);
    tilt.rotation.set(.42,still?.5:clock*.5,0);if(!still)basket.position.y+=Math.sin(clock*2)*unit(2)*3}
  for(let k=flights.length-1;k>=0;k--){const q=flights[k];q.t=Math.min(1,q.t+dt/1.15);const e=ease(q.t);
    toCam(bx,by,2,tmp);q.m.position.lerpVectors(q.start,tmp,e);q.m.position.y+=Math.sin(Math.PI*e)*unit(q.start.length())*H*.16*(1-e*.5);
    q.m.scale.setScalar(L(q.s0,unit(2)*13,e));q.m.rotation.set(e*4,e*7,0);
    if(q.t>=1){cam.remove(q.m);flights.splice(k,1);if(G&&!still)G.fromTo(basket.userData,{pop:1.3},{pop:1,duration:.7,ease:'elastic.out(1,.4)'})}}
  R.render(scene,cam);
});
R.domElement.addEventListener('webglcontextlost',()=>{root.classList.remove('x3d');R.setAnimationLoop(null);R.domElement.remove()});
render();
})();
