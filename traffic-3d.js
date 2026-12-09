(function(){
"use strict";
const canvas=document.getElementById("traffic3d");
const stage=document.getElementById("traffic3dStage");
const errorBox=document.getElementById("traffic3dError");
if(!canvas||!stage)return;
function showError(message){const loading=document.getElementById("traffic3dLoading");if(loading)loading.hidden=true;if(errorBox){errorBox.hidden=false;errorBox.textContent=message;}}
const THREE_URL="https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js";
import(THREE_URL).then(THREE=>boot(THREE)).catch(()=>{
 showError("Не удалось загрузить 3D-сцену. Проверь подключение к интернету и обнови страницу. Расчётная часть симулятора останется доступна.");
});
function boot(THREE){
 let renderer,scene,camera,world,activeSim=null,roadHalfX=15,roadHalfZ=15;
 const vehicles=new Map(),signals={};
 const clock=new THREE.Clock();
 let radius=82,theta=.78,phi=.93,drag=null,lastWidth=0,lastHeight=0;
 const mat=(color,roughness=.86,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const mats={
  grass:mat(0x7eaa82),asphalt:mat(0x343d48),sidewalk:mat(0xb9c2b9),line:mat(0xf5f0d9),
  white:mat(0xf4f4ed),buildingA:mat(0xd7c6a9),buildingB:mat(0xb7c8ce),buildingC:mat(0xc5b5a9),
  roof:mat(0x65747a),tree:mat(0x43875c),trunk:mat(0x70513a),pole:mat(0x39434a),lamp:mat(0x26333a),
  red:mat(0x5a2024),yellow:mat(0x5c4b20),green:mat(0x174d36)
 };
 try{
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  const loading=document.getElementById("traffic3dLoading");if(loading)loading.hidden=true;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.18;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 }catch(e){showError("На этом устройстве не удалось запустить WebGL 3D. Попробуй обновить браузер.");return;}
 scene=new THREE.Scene();
 scene.background=new THREE.Color(0xa9cbd7);
 scene.fog=new THREE.Fog(0xa9cbd7,95,190);
 camera=new THREE.PerspectiveCamera(42,1,.1,260);
 const hemi=new THREE.HemisphereLight(0xe5f5ff,0x6d806a,2.0);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xfff0d6,2.25);sun.position.set(-35,65,-25);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-75;sun.shadow.camera.right=75;sun.shadow.camera.top=75;sun.shadow.camera.bottom=-75;
 scene.add(sun);
 const fill=new THREE.DirectionalLight(0xd4eaff,.55);fill.position.set(45,25,35);scene.add(fill);
 function box(parent,w,h,d,material,x,y,z,cast=false,receive=true){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z);mesh.castShadow=cast;mesh.receiveShadow=receive;parent.add(mesh);return mesh;
 }
 function cylinder(parent,rTop,rBottom,height,material,x,y,z,segments=12){
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBottom,height,segments),material);
  mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh;
 }
 function addTree(parent,x,z,scale=1){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);
  cylinder(g,.22,.34,2.1,mats.trunk,0,1.05,0,8);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,1),mat(0x3f8b5c));
  crown.position.y=2.55;crown.scale.set(1,1.1,1);crown.castShadow=true;g.add(crown);
  const crown2=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),mat(0x65a96d));
  crown2.position.set(.45,3.0,.12);crown2.castShadow=true;g.add(crown2);
 }
 function addBuilding(parent,x,z,w,d,h,material){
  const g=new THREE.Group();g.position.set(x,0,z);parent.add(g);
  box(g,w,h,d,material,0,h/2,0,true);
  box(g,w+.6,.7,d+.6,mats.roof,0,h+.35,0,true);
  const windowMat=mat(0x8ab9c6,.34,.12);
  const rows=Math.max(2,Math.floor(h/3));
  for(let row=0;row<rows;row++){
   const y=2+row*2.6;if(y>h-1)continue;
   const cols=Math.max(2,Math.floor(w/2.7));
   for(let col=0;col<cols;col++){
    const xx=-w/2+1.2+col*((w-2.4)/Math.max(1,cols-1));
    box(g,.85,1.05,.08,windowMat,xx,y,d/2+.05);
    box(g,.85,1.05,.08,windowMat,xx,y,-d/2-.05);
   }
  }
  return g;
 }
 function addDashedLine(parent,x1,z1,x2,z2,count,vertical=false){
  for(let i=0;i<count;i++){
   const t=(i+.5)/count;
   const x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;
   if(vertical)box(parent,.12, .035,1.8,mats.line,x,.075,z);
   else box(parent,1.8,.035,.12,mats.line,x,.075,z);
  }
 }
 function addSignal(parent,dir,x,z,rotation){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;parent.add(g);
  cylinder(g,.16,.2,5.3,mats.pole,0,2.65,0,10);
  box(g,.82,1.9,.72,mats.lamp,0,5.25,.35,true);
  const lampColors=[0xff3939,0xffc642,0x36e58a],lampMats=lampColors.map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.08,roughness:.25}));
  const lamps=[];
  for(let i=0;i<3;i++){
   const sphere=new THREE.Mesh(new THREE.SphereGeometry(.25,18,14),lampMats[i]);
   sphere.position.set(0,5.85-i*.58,.76);sphere.castShadow=true;g.add(sphere);lamps.push(sphere);
   const rim=new THREE.Mesh(new THREE.TorusGeometry(.27,.045,8,20),mats.pole);
   rim.position.copy(sphere.position);g.add(rim);
  }
  box(g,.95,.13,.9,mats.pole,0,6.32,.35);
  signals[dir]={lamps,materials:lampMats};
 }
 function disposeGeometryOnly(object){
  if(!object)return;
  object.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose();});
 }
 function disposeVehicle(object){
  if(!object)return;
  object.traverse(o=>{
   if(!o.isMesh)return;
   if(o.geometry)o.geometry.dispose();
   if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());
   else if(o.material)o.material.dispose();
  });
 }
 function buildWorld(sim){
  if(world){disposeGeometryOnly(world);scene.remove(world);}
  world=new THREE.Group();scene.add(world);
  roadHalfX=Math.max(1,sim.params.lanesNS)*3.2+1.25;
  roadHalfZ=Math.max(1,sim.params.lanesEW)*3.2+1.25;
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(170,170),mats.grass);
  ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;world.add(ground);
  const sideX=roadHalfX+3.1,sideZ=roadHalfZ+3.1;
  box(world,sideX*2,.28,150,mats.sidewalk,0,-.02,0);
  box(world,150,.28,sideZ*2,mats.sidewalk,0,-.02,0);
  box(world,roadHalfX*2,.18,150,mats.asphalt,0,.16,0);
  box(world,150,.18,roadHalfZ*2,mats.asphalt,0,.17,0);
  // Raised curb edges.
  for(const sign of [-1,1]){
   box(world,.32,.36,150,mat(0x8d9b96),sign*(roadHalfX+3.0),.18,0);
   box(world,150,.36,.32,mat(0x8d9b96),0,.18,sign*(roadHalfZ+3.0));
  }
  // Lane dividers and short dashed guides.
  for(let i=1;i<sim.params.lanesNS;i++){
   const x=-roadHalfX+i*3.2;
   addDashedLine(world,x,-72,x,72,15,true);
  }
  for(let i=1;i<sim.params.lanesEW;i++){
   const z=-roadHalfZ+i*3.2;
   addDashedLine(world,-72,z,72,z,15,false);
  }
  // Centre guide dashes on both roads.
  addDashedLine(world,-roadHalfX+1,-roadHalfZ-2,roadHalfX-1,-roadHalfZ-2,Math.max(3,Math.floor(roadHalfX/3)),false);
  addDashedLine(world,-roadHalfX+1,roadHalfZ+2,roadHalfX-1,roadHalfZ+2,Math.max(3,Math.floor(roadHalfX/3)),false);
  // Zebra crossings; no animated pedestrians.
  for(let i=0;i<12;i++){
   const x=-roadHalfX+1+(i+.5)*(2*roadHalfX-2)/12;
   box(world,Math.max(.65,(2*roadHalfX-2)/19),.045,.72,mats.white,x,.29,-roadHalfZ-1.05);
   box(world,Math.max(.65,(2*roadHalfX-2)/19),.045,.72,mats.white,x,.29,roadHalfZ+1.05);
  }
  for(let i=0;i<12;i++){
   const z=-roadHalfZ+1+(i+.5)*(2*roadHalfZ-2)/12;
   box(world,.72,.045,Math.max(.65,(2*roadHalfZ-2)/19),mats.white,-roadHalfX-1.05,.29,z);
   box(world,.72,.045,Math.max(.65,(2*roadHalfZ-2)/19),mats.white,roadHalfX+1.05,.29,z);
  }
  // Stop bars.
  box(world,2*roadHalfX-1,.05,.28,mats.white,0,.3,-roadHalfZ-2.25);
  box(world,2*roadHalfX-1,.05,.28,mats.white,0,.3,roadHalfZ+2.25);
  box(world,.28,.05,2*roadHalfZ-1,mats.white,-roadHalfX-2.25,.3,0);
  box(world,.28,.05,2*roadHalfZ-1,mats.white,roadHalfX+2.25,.3,0);
  // Small buildings, courtyards and trees around the junction.
  const blocks=[
   [-roadHalfX-15,-roadHalfZ-16,12,11,17,mats.buildingA],
   [roadHalfX+17,-roadHalfZ-17,13,12,23,mats.buildingB],
   [-roadHalfX-17,roadHalfZ+18,14,12,20,mats.buildingC],
   [roadHalfX+17,roadHalfZ+17,12,13,15,mats.buildingA]
  ];
  blocks.forEach(b=>addBuilding(world,b[0],b[1],b[2],b[3],b[4],b[5]));
  const treeSpots=[
   [-roadHalfX-7,-roadHalfZ-10],[-roadHalfX-8,-roadHalfZ+10],
   [roadHalfX+8,-roadHalfZ-10],[roadHalfX+8,-roadHalfZ+10],
   [-roadHalfX-8,roadHalfZ-10],[-roadHalfX-8,roadHalfZ+10],
   [roadHalfX+8,roadHalfZ-10],[roadHalfX+8,roadHalfZ+10],
   [-42,-39],[42,-39],[-42,39],[42,39]
  ];
  treeSpots.forEach((p,i)=>addTree(world,p[0],p[1],i%3===0?1.05:.82));
  // Street lights at the corners.
  const lampMat=new THREE.MeshStandardMaterial({color:0xfff0c4,emissive:0xffd98a,emissiveIntensity:1.2});
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(v=>{
   const x=v[0]*(roadHalfX+5.2),z=v[1]*(roadHalfZ+5.2);
   cylinder(world,.12,.16,5,mats.pole,x,2.5,z,10);
   const arm=box(world,2.2,.12,.12,mats.pole,x+v[0]*.8,4.85,z,true);
   const bulb=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),lampMat);bulb.position.set(x+v[0]*1.75,4.65,z);world.add(bulb);
  });
  // Four individual three-colour traffic signal models.
  addSignal(world,"N",roadHalfX+4,-roadHalfZ-3,Math.PI);
  addSignal(world,"S",-roadHalfX-4,roadHalfZ+3,0);
  addSignal(world,"W",-roadHalfX-3,roadHalfZ+4,-Math.PI/2);
  addSignal(world,"E",roadHalfX+3,-roadHalfZ-4,Math.PI/2);
 }
 const carPaints=[0x247bd0,0x16a085,0xe45b50,0x8b75ce,0xf0f0e7,0x303a4b,0xe6a23c,0x4c9da8];
 function createVehicle(car){
  const g=new THREE.Group();
  const isBus=!!car.bus;
  const paint=isBus?mat(0xe7a63e,.42,.12):new THREE.MeshStandardMaterial({color:carPaints[(car.id*7)%carPaints.length],roughness:.36,metalness:.22});
  const glass=new THREE.MeshStandardMaterial({color:0x8cc3d3,roughness:.18,metalness:.25});
  const rubber=mat(0x15191d,.96),rim=mat(0xb9c5c8,.35,.65);
  const length=isBus?7.2:4.4,width=isBus?2.25:1.92,height=isBus?2.55:1.35;
  box(g,width*.98,height*.56,length*.98,paint,0,height*.53,0,true);
  box(g,width*.82,height*.56,length*.52,paint,0,height*1.02,-length*.05,true);
  box(g,width*.75,height*.34,.1,glass,0,height*1.04,length*.23);
  box(g,width*.75,height*.3,.1,glass,0,height*1.04,-length*.29);
  if(isBus){
   for(let i=0;i<5;i++)box(g,.08,.72,.86,glass,-width*.51,1.58,-2.65+i*1.28);
   box(g,.08,.72,.86,glass,width*.51,1.58,-2.65);
   box(g,.08,.72,.86,glass,width*.51,1.58,-1.35);
   box(g,.08,.72,.86,glass,width*.51,1.58,-.05);
   box(g,.08,.72,.86,glass,width*.51,1.58,1.25);
  }else{
   box(g,.08,.55,.95,glass,-width*.51,.99,-.65);
   box(g,.08,.55,.95,glass,width*.51,.99,-.65);
  }
  const wheelZ=isBus?[-2.3,-.5,2.25]:[-1.35,1.35];
  for(const side of [-1,1])for(const z of wheelZ){
   const wheel=new THREE.Mesh(new THREE.CylinderGeometry(isBus?.48:.4,isBus?.48:.4,.28,16),rubber);
   wheel.rotation.z=Math.PI/2;wheel.position.set(side*(width/2+.02),.48,z);wheel.castShadow=true;g.add(wheel);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.3,12),rim);hub.rotation.z=Math.PI/2;hub.position.copy(wheel.position);g.add(hub);
  }
  const headMat=new THREE.MeshStandardMaterial({color:0xfff4d2,emissive:0xffd78a,emissiveIntensity:1.1});
  const tailMat=new THREE.MeshStandardMaterial({color:0xd52f36,emissive:0x9d101a,emissiveIntensity:.6});
  for(const x of [-width*.32,width*.32]){
   box(g,.24,.16,.08,headMat,x,height*.52,length/2+.03);
   box(g,.24,.18,.08,tailMat,x,height*.52,-length/2-.03);
  }
  g.userData={length,width,isBus,progress:0,targetProgress:0,mode:"queue",retiring:false};
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  return g;
 }
 function laneOffset(dir,lane){
  const i=Math.max(0,lane||0);
  if(dir==="N")return {x:-(1.6+i*3.2),z:0};
  if(dir==="S")return {x:1.6+i*3.2,z:0};
  if(dir==="W")return {x:0,z:1.6+i*3.2};
  return {x:0,z:-(1.6+i*3.2)};
 }
 function stopPoint(dir,lane){
  const off=laneOffset(dir,lane);
  if(dir==="N")return {x:off.x,z:-roadHalfZ-2.9};
  if(dir==="S")return {x:off.x,z:roadHalfZ+2.9};
  if(dir==="W")return {x:-roadHalfX-2.9,z:off.z};
  return {x:roadHalfX+2.9,z:off.z};
 }
 const exits={N:{straight:"S",left:"E",right:"W"},S:{straight:"N",left:"W",right:"E"},W:{straight:"E",left:"N",right:"S"},E:{straight:"W",left:"S",right:"N"}};
 function routeFor(car){
  const a=stopPoint(car.dir,car.lane),exit=exits[car.dir][car.turn]||exits[car.dir].straight;
  const off=laneOffset(exit,car.lane);
  let c;
  if(exit==="N")c={x:off.x,z:-roadHalfZ-34};
  else if(exit==="S")c={x:off.x,z:roadHalfZ+34};
  else if(exit==="W")c={x:-roadHalfX-34,z:off.z};
  else c={x:roadHalfX+34,z:off.z};
  let b;
  if(car.turn==="straight")b={x:(a.x+c.x)/2,z:(a.z+c.z)/2};
  else if(car.dir==="N"||car.dir==="S")b={x:c.x,z:a.z};
  else b={x:a.x,z:c.z};
  return {a,b,c};
 }
 function pointOnRoute(route,t){
  const u=1-t;
  const x=u*u*route.a.x+2*u*t*route.b.x+t*t*route.c.x;
  const z=u*u*route.a.z+2*u*t*route.b.z+t*t*route.c.z;
  const dx=2*u*(route.b.x-route.a.x)+2*t*(route.c.x-route.b.x);
  const dz=2*u*(route.b.z-route.a.z)+2*t*(route.c.z-route.b.z);
  return {x,z,angle:Math.atan2(dx,dz)};
 }
 function setSignalColors(sim){
  ["N","S","E","W"].forEach(dir=>{
   const axis=(dir==="N"||dir==="S")?"NS":"EW";
   const active=sim.state.phase===axis;
   const green=active&&sim.state.stage==="green";
   const yellow=active&&sim.state.stage==="yellow";
   const colors=[!green&&!yellow,yellow,green];
   const sig=signals[dir];if(!sig)return;
   sig.lamps.forEach((lamp,i)=>{
    const on=colors[i],base=[0xff3939,0xffc642,0x36e58a][i];
    lamp.material.emissiveIntensity=on?1.7:.05;
    lamp.material.color.setHex(on?base:0x252b30);
    lamp.scale.setScalar(on?1.08:1);
   });
  });
 }
 function addOrUpdateVehicle(car,mode,queueIndex){
  let mesh=vehicles.get(car.id);
  if(!mesh){mesh=createVehicle(car);vehicles.set(car.id,mesh);world.add(mesh);}
  const u=mesh.userData;
  u.mode=mode;u.retiring=false;
  if(mode==="queue"){
   u.targetProgress=0;u.progress=0;
   const p=stopPoint(car.dir,car.lane),gap=6.5+Math.floor(queueIndex/Math.max(1,(car.dir==="N"||car.dir==="S")?activeSim.params.lanesNS:activeSim.params.lanesEW))*6.2;
   if(car.dir==="N")p.z-=gap;
   if(car.dir==="S")p.z+=gap;
   if(car.dir==="W")p.x-=gap;
   if(car.dir==="E")p.x+=gap;
   mesh.position.set(p.x,.25,p.z);
   mesh.rotation.y=car.dir==="N"?0:car.dir==="S"?Math.PI:car.dir==="W"?Math.PI/2:-Math.PI/2;
  }else{
   u.targetProgress=Math.max(0,Math.min(1,car.progress||0));
   u.route=routeFor(car);
  }
 }
 function syncVehicles(sim,delta){
  const desired=new Set();
  ["N","S","E","W"].forEach(dir=>{
   const q=sim.queues[dir]||[];
   const visible=q.slice(0,Math.min(30,Math.max(10,activeSim.params.lanesNS*8,activeSim.params.lanesEW*8)));
   visible.forEach((car,i)=>{desired.add(car.id);addOrUpdateVehicle(car,"queue",i);});
  });
  sim.state.moving.forEach(car=>{desired.add(car.id);addOrUpdateVehicle(car,"moving",0);});
  vehicles.forEach((mesh,id)=>{
   const u=mesh.userData;
   if(!desired.has(id)){u.retiring=true;u.mode="retiring";u.targetProgress=1;}
   if(u.mode==="moving"||u.mode==="retiring"){
    const blend=1-Math.exp(-18*Math.max(.001,delta));
    u.progress+=(u.targetProgress-u.progress)*blend;
    const p=pointOnRoute(u.route||{a:{x:0,z:0},b:{x:0,z:0},c:{x:0,z:0}},u.progress);
    mesh.position.set(p.x,.25,p.z);mesh.rotation.y=p.angle;
    if(u.retiring&&u.progress>.997){world.remove(mesh);disposeVehicle(mesh);vehicles.delete(id);}
   }
  });
 }
 function updateCamera(){
  camera.position.set(radius*Math.sin(phi)*Math.sin(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.cos(theta));
  camera.lookAt(0,0,0);
 }
 function resize(){
  const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);
  if(w===lastWidth&&h===lastHeight)return;lastWidth=w;lastHeight=h;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 function resetCamera(){radius=82;theta=.78;phi=.93;updateCamera();}
 stage.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};stage.setPointerCapture(e.pointerId);});
 stage.addEventListener("pointermove",e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
  theta-=dx*.006;phi=Math.max(.42,Math.min(1.34,phi+dy*.004));updateCamera();
 });
 const finishDrag=()=>{drag=null;};stage.addEventListener("pointerup",finishDrag);stage.addEventListener("pointercancel",finishDrag);
 stage.addEventListener("wheel",e=>{e.preventDefault();radius=Math.max(43,Math.min(125,radius+e.deltaY*.055));updateCamera();},{passive:false});
 const resetButton=document.getElementById("traffic3dResetView");if(resetButton)resetButton.addEventListener("click",resetCamera);
 const zoomIn=document.getElementById("traffic3dZoomIn"),zoomOut=document.getElementById("traffic3dZoomOut");
 if(zoomIn)zoomIn.addEventListener("click",()=>{radius=Math.max(43,radius*.86);updateCamera();});
 if(zoomOut)zoomOut.addEventListener("click",()=>{radius=Math.min(125,radius*1.16);updateCamera();});
 function render(){
  requestAnimationFrame(render);
  const delta=Math.min(.05,clock.getDelta());
  const api=window.__alxTrafficSim,sim=api&&api.sim;
  if(sim&&sim!==activeSim){
   activeSim=sim;vehicles.forEach(v=>{world&&world.remove(v);disposeVehicle(v);});vehicles.clear();
   Object.keys(signals).forEach(k=>delete signals[k]);buildWorld(sim);
  }
  if(activeSim){syncVehicles(activeSim,delta);setSignalColors(activeSim);}
  resize();renderer.render(scene,camera);
 }
 resetCamera();resize();render();
}
})();