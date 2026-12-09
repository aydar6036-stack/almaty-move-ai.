
(function(){
"use strict";
const $=id=>document.getElementById(id);
const fmt=n=>Number(n||0).toLocaleString("ru-RU",{maximumFractionDigits:1});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let lang="ru";
const words={
ru:{smart:"Умный перекрёсток",smartDesc:"Учебная модель: движение и светофоры рассчитываются в браузере. Это не измерения реальных улиц Алматы.",start:"Старт",pause:"Пауза",reset:"Сброс",fixed:"Фиксированный",adaptive:"Адаптивный",density:"Интенсивность (авто/мин)",lanes:"Полосы в каждом направлении",speed:"Скорость автомобилей (км/ч)",green:"Зелёный сигнал (сек)",red:"Красный сигнал (сек)",closed:"Перекрыть одну полосу",wait:"Среднее ожидание (сек)",queue:"Средняя очередь (авто)",stops:"Остановки",flow:"Проехало (авто)",scenario:"Сравнение LRT",scenarioDesc:"Условные сценарии для эксперимента. Значения не являются официальной статистикой Алматы.",before:"До строительства",during:"Во время строительства",after:"После условного запуска",cars:"Автомобили в час",passengers:"Пассажиры в час",buses:"Автобусы в час",trains:"Вагоны LRT в час",scenarioLanes:"Доступные полосы",compare:"Сравнить сценарии",lab:"STEM-лаборатория",hypothesis:"Гипотеза",independent:"Независимая переменная",dependent:"Зависимая переменная",repeat:"Повторы эксперимента",run:"Провести эксперимент",save:"Сохранить результат",csv:"Экспорт CSV",print:"Печать отчёта",vision:"AI Vision — анализ транспорта",visionDesc:"Модель COCO-SSD ищет объекты на загруженном фото или видео. Счётчик может ошибаться и зависит от качества изображения.",loadModel:"Загрузить модель",choose:"Выбрать фото или видео",eco:"Эко-калькулятор",about:"О проекте",fuel:"Расход топлива (л/100 км)",distance:"Дистанция (км)",vehicles:"Количество автомобилей",calculate:"Рассчитать",co2:"Расчётный CO₂ (кг)",notReal:"Учебная оценка, не официальный замер."},
kk:{smart:"Ақылды қиылыс",smartDesc:"Оқу симуляциясы: қозғалыс пен бағдаршам браузерде модельденеді. Бұл Алматы көшелеріндегі нақты өлшем емес.",start:"Бастау",pause:"Үзіліс",reset:"Қалпына келтіру",fixed:"Тұрақты",adaptive:"Бейімделетін",density:"Қарқындылық (көлік/мин)",lanes:"Әр бағыттағы жолақ",speed:"Көлік жылдамдығы (км/сағ)",green:"Жасыл сигнал (сек)",red:"Қызыл сигнал (сек)",closed:"Бір жолақты жабу",wait:"Орташа күту (сек)",queue:"Орташа кезек (көлік)",stops:"Тоқтаулар",flow:"Өткен көлік",scenario:"LRT салыстыруы",scenarioDesc:"Тәжірибеге арналған шартты сценарийлер. Бұл Алматының ресми статистикасы емес.",before:"Құрылысқа дейін",during:"Құрылыс кезінде",after:"Шартты іске қосылғаннан кейін",cars:"Сағатына автомобиль",passengers:"Сағатына жолаушы",buses:"Сағатына автобус",trains:"Сағатына LRT вагоны",scenarioLanes:"Қолжетімді жолақ",compare:"Сценарийлерді салыстыру",lab:"STEM зертханасы",hypothesis:"Болжам",independent:"Тәуелсіз айнымалы",dependent:"Тәуелді айнымалы",repeat:"Тәжірибені қайталау",run:"Тәжірибе өткізу",save:"Нәтижені сақтау",csv:"CSV экспорт",print:"Есепті басып шығару",vision:"AI Vision — көлікті талдау",visionDesc:"COCO-SSD моделі жүктелген фото немесе видеодан нысандарды іздейді. Нәтиже сурет сапасына байланысты және қате болуы мүмкін.",loadModel:"Модельді жүктеу",choose:"Фото немесе видео таңдау",eco:"Эко-калькулятор",about:"Жоба туралы",fuel:"Отын шығыны (л/100 км)",distance:"Қашықтық (км)",vehicles:"Автомобиль саны",calculate:"Есептеу",co2:"Есептік CO₂ (кг)",notReal:"Оқу бағасы, ресми өлшем емес."}
};
function setLanguage(next){
 lang=next;
 document.documentElement.lang=next==="kk"?"kk":"ru";
 document.querySelectorAll("[data-t]").forEach(el=>{const key=el.dataset.t;if(words[lang][key])el.textContent=words[lang][key];});
 document.querySelectorAll("[data-lang]").forEach(b=>b.classList.toggle("primary",b.dataset.lang===lang));
 if(typeof renderScenarios==="function")renderScenarios();
}
document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>setLanguage(b.dataset.lang)));
function metric(id,value){const el=$(id);if(el)el.textContent=fmt(value);}
function canvasSetup(canvas){const dpr=Math.min(window.devicePixelRatio||1,2);const w=canvas.clientWidth||700,h=canvas.clientHeight||260;canvas.width=w*dpr;canvas.height=h*dpr;const c=canvas.getContext("2d");c.setTransform(dpr,0,0,dpr,0,0);return {c,w,h};}

/* SMART TRAFFIC: discrete arrivals, queueing, signal phases and measured event statistics. */
const traffic={running:false,last:0,acc:0,time:0,phase:0,phaseTime:0,queues:[[],[]],cars:[],moving:[],spawn:0,served:0,waitTotal:0,waitSamples:0,stops:0,queueSamples:0,queueTotal:0,cycle:0,pedestrianPhase:0};

let threeScene=null,threeCamera=null,threeRenderer=null,threeVehicleGroup=null,threeSignalLamps=[],threeReady=false,threeYaw=.65,threeLastPointer=0,threeLooping=false;
async function initTraffic3D(){
 if(threeReady)return;
 const status=$("trafficSignal");
 try{
  if(!window.THREE)await loadScript("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js");
  const T=window.THREE,stage=$("traffic3dStage");
  threeScene=new T.Scene();threeScene.background=new T.Color(0x142b25);
  threeCamera=new T.PerspectiveCamera(42,stage.clientWidth/stage.clientHeight,.1,100);
  threeCamera.position.set(12,14,15);threeCamera.lookAt(0,0,0);
  threeRenderer=new T.WebGLRenderer({antialias:true,alpha:false});
  threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  threeRenderer.setSize(stage.clientWidth,stage.clientHeight);
  stage.replaceChildren(threeRenderer.domElement);
  threeScene.add(new T.HemisphereLight(0xffffff,0x24352d,2));
  const sun=new T.DirectionalLight(0xffffff,2.1);sun.position.set(7,13,8);threeScene.add(sun);
  const ground=new T.Mesh(new T.PlaneGeometry(22,22),new T.MeshStandardMaterial({color:0x355b43,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;threeScene.add(ground);
  const roadMat=new T.MeshStandardMaterial({color:0x303b40,roughness:.95});
  const road1=new T.Mesh(new T.BoxGeometry(22,.12,6),roadMat);road1.position.y=0;threeScene.add(road1);
  const road2=new T.Mesh(new T.BoxGeometry(6,.12,22),roadMat);road2.position.y=.01;threeScene.add(road2);
  const lineMat=new T.MeshStandardMaterial({color:0xe8dfb3});
  for(let n=-9;n<=9;n+=2){const mark=new T.Mesh(new T.BoxGeometry(.09,.025,.7),lineMat);mark.position.set(n,.08,0);threeScene.add(mark);const mark2=new T.Mesh(new T.BoxGeometry(.7,.025,.09),lineMat);mark2.position.set(0,.08,n);threeScene.add(mark2);}
  const poleMat=new T.MeshStandardMaterial({color:0x1d2928});
  [[-4,-4],[4,-4],[-4,4],[4,4]].forEach((p,i)=>{
   const pole=new T.Mesh(new T.CylinderGeometry(.09,.12,2.4,8),poleMat);pole.position.set(p[0],1.2,p[1]);threeScene.add(pole);
   const lamp=new T.Mesh(new T.SphereGeometry(.25,12,10),new T.MeshStandardMaterial({color:0xe34b4b,emissive:0x5a1010}));lamp.position.set(p[0],2.55,p[1]);threeScene.add(lamp);threeSignalLamps.push(lamp);
  });
  threeVehicleGroup=new T.Group();threeScene.add(threeVehicleGroup);
  stage.addEventListener("pointerdown",e=>{threeLastPointer=e.clientX;stage.setPointerCapture(e.pointerId);});
  stage.addEventListener("pointermove",e=>{if(!e.buttons)return;threeYaw+=(e.clientX-threeLastPointer)*.008;threeLastPointer=e.clientX;updateTraffic3DCamera();});
  stage.addEventListener("wheel",e=>{threeCamera.position.multiplyScalar(e.deltaY>0?1.06:.94);threeCamera.position.y=clamp(threeCamera.position.y,7,24);updateTraffic3DCamera();},{passive:true});
  threeReady=true;updateTraffic3DCamera();renderTraffic3D();startTraffic3DLoop();
  window.addEventListener("resize",()=>{if(threeRenderer&&threeCamera&&stage.clientWidth){threeCamera.aspect=stage.clientWidth/stage.clientHeight;threeCamera.updateProjectionMatrix();threeRenderer.setSize(stage.clientWidth,stage.clientHeight);}});
 }catch(e){status.textContent="3D не запустился на этом устройстве. Можно продолжить в режиме 2D."; $("trafficView").value="2d";$("traffic3dStage").style.display="none";$("trafficSimCanvas").style.display="block";}
}
function startTraffic3DLoop(){if(threeLooping)return;threeLooping=true;const loop=()=>{if(!threeReady||$("trafficView").value!=="3d"){threeLooping=false;return;}threeRenderer.render(threeScene,threeCamera);requestAnimationFrame(loop);};requestAnimationFrame(loop);}
function updateTraffic3DCamera(){
 if(!threeCamera)return;const radius=Math.max(10,Math.sqrt(threeCamera.position.x**2+threeCamera.position.z**2));
 threeCamera.position.x=Math.sin(threeYaw)*radius;threeCamera.position.z=Math.cos(threeYaw)*radius;threeCamera.lookAt(0,0,0);
}
function renderTraffic3D(){
 if(!threeReady||!threeVehicleGroup)return;
 const T=window.THREE;threeVehicleGroup.traverse(obj=>{if(obj.geometry)obj.geometry.dispose();if(obj.material){if(Array.isArray(obj.material))obj.material.forEach(m=>m.dispose());else obj.material.dispose();}});threeVehicleGroup.clear();
 function vehicle(x,z,bus=false,rotation=0){
  const group=new T.Group(),mat=new T.MeshStandardMaterial({color:bus?0xe5a84e:0x64b8e8,roughness:.65});
  const body=new T.Mesh(new T.BoxGeometry(bus?1.05:.72,.42,bus?2.0:1.25),mat);body.position.y=.36;group.add(body);
  const glass=new T.Mesh(new T.BoxGeometry(bus?.8:.52,.2,bus?1.25:.55),new T.MeshStandardMaterial({color:0x17384b,metalness:.2,roughness:.3}));glass.position.set(0,.66,-.08);group.add(glass);
  group.position.set(x,.1,z);group.rotation.y=rotation;threeVehicleGroup.add(group);
 }
 traffic.queues[0].slice(0,14).forEach((car,i)=>vehicle(-.9,-3.9-i*1.05,car.bus,0));
 traffic.queues[1].slice(0,14).forEach((car,i)=>vehicle(-3.9-i*1.05,.9,car.bus,Math.PI/2));
 traffic.moving.forEach(car=>{if(car.dir===0)vehicle(-.9,-7+car.progress*14,car.bus,0);else vehicle(-7+car.progress*14,.9,car.bus,Math.PI/2);});
 const walking=traffic.phaseTime>5;
 for(let i=0;i<4;i++){
  const person=new T.Mesh(new T.CylinderGeometry(.12,.16,.65,8),new T.MeshStandardMaterial({color:walking?0xffdf83:0xe4e9e5}));
  person.position.set(-1.8+i*1.2,.42,walking?-1+((traffic.time*.7+i*.5)%2): -3.5);threeVehicleGroup.add(person);
 }
 threeSignalLamps.forEach((lamp,i)=>{const green=(i<2?traffic.phase===0:traffic.phase===1);lamp.material.color.setHex(green?0x4ce28d:0xe34b4b);lamp.material.emissive.setHex(green?0x124b2b:0x5a1010);});
}
function switchTrafficView(mode){
 const canvas=$("trafficSimCanvas"),stage=$("traffic3dStage");
 if(mode==="3d"){canvas.style.display="none";stage.style.display="block";initTraffic3D().then(()=>{renderTraffic3D();startTraffic3DLoop();});}
 else{stage.style.display="none";canvas.style.display="block";canvas.classList.toggle("sim-3d",false);drawTraffic();}
}

function resetTraffic(){
 traffic.time=0;traffic.phase=0;traffic.phaseTime=0;traffic.queues=[[],[]];traffic.cars=[];traffic.moving=[];traffic.spawn=0;traffic.served=0;traffic.waitTotal=0;traffic.waitSamples=0;traffic.stops=0;traffic.queueSamples=0;traffic.queueTotal=0;traffic.cycle=0;drawTraffic();
}
function drawTraffic(){
 const canvas=$("trafficSimCanvas");if(!canvas)return;const {c,w,h}=canvasSetup(canvas);
 c.fillStyle="#142b25";c.fillRect(0,0,w,h);
 c.fillStyle="#263b35";c.fillRect(0,h*.34,w,h*.32);c.fillRect(w*.34,0,w*.32,h);
 c.strokeStyle="#d8d7a4";c.setLineDash([13,12]);c.lineWidth=2;c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.moveTo(w/2,0);c.lineTo(w/2,h);c.stroke();c.setLineDash([]);
 const lanes=+$("trafficLanes").value,closed=$("trafficClosed").checked;
 c.fillStyle="#f2cf61";c.font="12px Arial";c.fillText("Север ↑",8,16);c.fillText("Восток →",w-75,h-8);
 for(let i=0;i<traffic.cars.length;i++){const car=traffic.cars[i];c.fillStyle=car.bus?"#e3a94e":"#68b6e5";c.fillRect(car.x-8,car.y-5,car.bus?25:16,10);c.fillStyle="#10251f";c.fillRect(car.x-5,car.y-3,4,3);}
 for(const car of traffic.moving){const x=car.dir===0?w*.5-7:-25+car.progress*(w+50),y=car.dir===0?-20+car.progress*(h+40):h*.5-7;c.fillStyle=car.bus?"#e3a94e":"#68b6e5";c.fillRect(x,y,car.dir===0?14:car.bus?30:20,car.dir===0?car.bus?28:18:14);c.strokeStyle="#e9f6ee";c.lineWidth=1;c.strokeRect(x,y,car.dir===0?14:car.bus?30:20,car.dir===0?car.bus?28:18:14);}
 for(let d=0;d<2;d++){const x=d===0?w*.5-34:w*.5+34,y=d===0?h*.5-34:h*.5+34;c.fillStyle=traffic.phase===d?"#4ce28d":"#e65353";c.beginPath();c.arc(x,y,8,0,Math.PI*2);c.fill();}
 const walking=traffic.phaseTime>5;for(let p=0;p<4;p++){const px=w*.5-22+p*14,py=walking?h*.5-18+((traffic.time*24+p*13)%36):h*.5-48;c.fillStyle=walking?"#ffe18a":"#d9e7df";c.beginPath();c.arc(px,py,4,0,Math.PI*2);c.fill();c.fillRect(px-2,py+4,4,9);}
 c.fillStyle="#d7eee0";c.font="11px Arial";c.fillText("Полос: "+(closed?Math.max(1,lanes-1):lanes),10,h-12);
}
function tickTraffic(dt){
 const density=+$("trafficDensity").value,lanes=+$("trafficLanes").value-( $("trafficClosed").checked?1:0),speed=+$("trafficSpeed").value;
 const green=+$("trafficGreen").value,red=+$("trafficRed").value,adaptive=$("trafficMode").value==="adaptive";
 traffic.time+=dt;traffic.phaseTime+=dt;traffic.spawn+=dt;
 const q0=traffic.queues[0].length,q1=traffic.queues[1].length;
 let greenTime=green,redTime=red;
 if(adaptive){greenTime=clamp(green+(q0-q1)*1.4,8,70);redTime=clamp(red+(q1-q0)*1.4,8,70);}
 const phaseDuration=traffic.phase===0?greenTime:redTime;
 if(traffic.phaseTime>=phaseDuration){traffic.phase=1-traffic.phase;traffic.phaseTime=0;traffic.cycle++;}
 const interval=60/Math.max(1,density);
 while(traffic.spawn>=interval){traffic.spawn-=interval;const dir=Math.random()<.5?0:1;traffic.queues[dir].push({arrive:traffic.time,stopped:false,bus:Math.random()<.12});}
 const active=traffic.queues[traffic.phase];
 const discharge=Math.max(1,lanes)*(.55+speed/90)*dt;
 let budget=discharge;
 while(active.length&&budget>=1){const car=active.shift();const wait=traffic.time-car.arrive;traffic.waitTotal+=wait;traffic.waitSamples++;traffic.served++;traffic.moving.push({dir:traffic.phase,progress:0,bus:car.bus});budget-=1;}
 traffic.moving.forEach(car=>car.progress+=dt*Math.max(.25,speed/60));traffic.moving=traffic.moving.filter(car=>car.progress<1);
 [0,1].forEach(d=>traffic.queues[d].forEach(car=>{if(!car.stopped){car.stopped=true;traffic.stops++;}}));
 traffic.queueTotal+=traffic.queues[0].length+traffic.queues[1].length;traffic.queueSamples++;
 traffic.cars=[];
 const {w,h}=canvasSetup($("trafficSimCanvas"));
 for(let i=0;i<Math.min(traffic.queues[0].length,20);i++)traffic.cars.push({x:w*.5-24-(i%4)*19,y:h*.31-Math.floor(i/4)*15,bus:traffic.queues[0][i].bus});
 for(let i=0;i<Math.min(traffic.queues[1].length,20);i++)traffic.cars.push({x:w*.69+Math.floor(i/4)*15,y:h*.5-20+(i%4)*19,bus:traffic.queues[1][i].bus});
 metric("trafficWait",traffic.waitSamples?traffic.waitTotal/traffic.waitSamples:0);
 metric("trafficQueue",traffic.queueSamples?traffic.queueTotal/traffic.queueSamples:0);
 metric("trafficStops",traffic.stops);metric("trafficFlow",traffic.served);
 const phase=$("trafficSignal");if(phase)phase.textContent=(traffic.phase===0?"Север / Юг: ЗЕЛЁНЫЙ":"Восток / Запад: ЗЕЛЁНЫЙ")+" · "+Math.ceil(phaseDuration-traffic.phaseTime)+" сек";
 drawTraffic();if(threeReady&&$("trafficView").value==="3d")renderTraffic3D();
}
function trafficLoop(now){if(!traffic.running)return;if(!traffic.last)traffic.last=now;const dt=Math.min((now-traffic.last)/1000,.15);traffic.last=now;traffic.acc+=dt;while(traffic.acc>=.25){tickTraffic(.25);traffic.acc-=.25;}requestAnimationFrame(trafficLoop);}
$("trafficStart").addEventListener("click",()=>{if(!traffic.running){traffic.running=true;traffic.last=0;$("trafficStart").textContent=words[lang].pause;requestAnimationFrame(trafficLoop);}else{traffic.running=false;$("trafficStart").textContent=words[lang].start;}});
$("trafficReset").addEventListener("click",()=>{traffic.running=false;$("trafficStart").textContent=words[lang].start;resetTraffic();});
["trafficDensity","trafficLanes","trafficSpeed","trafficGreen","trafficRed","trafficClosed","trafficMode"].forEach(id=>$(id).addEventListener("input",()=>{drawTraffic();if(threeReady&&$("trafficView").value==="3d")renderTraffic3D();}));
 $("trafficView").addEventListener("change",e=>switchTrafficView(e.target.value));
resetTraffic();

/* LRT scenarios: transparent, editable assumptions rather than claimed city measurements. */
function scenarioValues(){
 return ["before","during","after"].map(key=>({
  name:words[lang][key],
  cars:+$(key+"Cars").value,
  pass:+$(key+"Passengers").value,
  buses:+$(key+"Buses").value,
  trains:+$(key+"Trains").value,
  lanes:Math.max(1,+$(key+"Lanes").value)
 }));
}
function renderScenarios(){
 const data=scenarioValues(),tbody=$("scenarioRows");tbody.replaceChildren();
 data.forEach(d=>{
 const transitCapacity=d.buses*50+d.trains*220,unserved=Math.max(0,d.pass-transitCapacity),roadLoad=d.cars+d.buses*2.5+unserved*.015,capacity=d.lanes*900,ratio=roadLoad/Math.max(1,capacity),wait=Math.max(0,ratio-0.45)*18;
 const row=document.createElement("tr");[d.name,fmt(d.cars),fmt(d.pass),fmt(d.buses),fmt(d.trains),fmt(d.lanes),fmt(wait)].forEach(v=>{const td=document.createElement("td");td.textContent=v;row.appendChild(td);});tbody.appendChild(row);d.wait=wait;
 });
 const {c,w,h}=canvasSetup($("scenarioChart"));c.fillStyle="#10251f";c.fillRect(0,0,w,h);const max=Math.max(10,...data.map(d=>d.wait))*1.25;
 data.forEach((d,i)=>{const x=65+i*w/3,bh=(d.wait/max)*(h-55);c.fillStyle=["#65e6a1","#e9b65e","#72b8ed"][i];c.fillRect(x,h-35-bh,Math.min(70,w/5),bh);c.fillStyle="#e8f8ed";c.font="12px Arial";c.fillText(d.name,x-12,h-12);c.fillText(fmt(d.wait)+" балл.",x,h-42-bh);});
}
$("scenarioCompare").addEventListener("click",renderScenarios);
["before","during","after"].forEach(key=>["Cars","Passengers","Buses","Trains","Lanes"].forEach(field=>$(key+field).addEventListener("input",renderScenarios)));
renderScenarios();

/* STEM lab: repeated trials vary one selected input and preserve raw model results. */
let labResults=JSON.parse(localStorage.getItem("almatyMoveLabResults")||"[]");
function renderLab(){
 $("aboutExperimentCount").textContent=String(labResults.length);
 const tbody=$("labRows");tbody.replaceChildren();
 labResults.slice(-30).forEach(r=>{const tr=document.createElement("tr");[r.date,r.variable,r.value,r.avgWait,r.queue,r.throughput].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.appendChild(td);});tbody.appendChild(tr);});
 const {c,w,h}=canvasSetup($("labChart"));c.fillStyle="#10251f";c.fillRect(0,0,w,h);if(!labResults.length){c.fillStyle="#c3d8ca";c.font="13px Arial";c.fillText("Проведи эксперимент, чтобы увидеть график",14,30);return;}
 const rows=labResults.slice(-15),max=Math.max(1,...rows.map(r=>r.avgWait));rows.forEach((r,i)=>{const bw=(w-35)/rows.length-4,bh=(r.avgWait/max)*(h-45);c.fillStyle="#65e6a1";c.fillRect(18+i*(bw+4),h-25-bh,bw,bh);});
}
$("labRun").addEventListener("click",()=>{
 const repeats=+$("labRepeats").value,variable=$("labVariable").value,base=+$("labBase").value;
 for(let i=0;i<repeats;i++){
 const value=Math.max(1,Math.round(base*(.75+i*.5/Math.max(1,repeats-1))));
 const lanes=variable==="lanes"?value:3,density=variable==="density"?value:32,speed=variable==="speed"?value:40;
 const capacity=lanes*55,load=density*60,avgWait=Math.max(0,(load-capacity)/Math.max(1,capacity))*22+Math.max(0,50-speed)*.12;
 const queue=Math.max(0,load-capacity)*.08,throughput=Math.min(load,capacity);
 labResults.push({date:new Date().toLocaleString(),variable,value,avgWait:Number(avgWait.toFixed(2)),queue:Number(queue.toFixed(1)),throughput:Number(throughput.toFixed(1))});
 }
 renderLab();
});
$("labSave").addEventListener("click",()=>{localStorage.setItem("almatyMoveLabResults",JSON.stringify(labResults));$("labSaved").textContent="✓ Сохранено на этом устройстве";});
$("labCsv").addEventListener("click",()=>{
 const rows=[["date","variable","value","average_wait_min","queue_model","throughput_model"],...labResults.map(r=>[r.date,r.variable,r.value,r.avgWait,r.queue,r.throughput])];
 const csv="\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(";")).join("\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download="almaty-move-experiments.csv";a.click();URL.revokeObjectURL(a.href);
});
$("labPrint").addEventListener("click",()=>window.print());
renderLab();

/* AI Vision: COCO-SSD model loaded in-browser; only local selected media is analysed. */
let visionModel=null,visionTimer=0,visionRunning=false,visionObjectUrl=null;
function loadScript(src){return new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);});}
$("visionLoad").addEventListener("click",async()=>{
 const status=$("visionStatus");status.textContent="Загрузка модели…";
 try{
 if(!window.tf)await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js");
 if(!window.cocoSsd)await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js");
 visionModel=await cocoSsd.load({base:"lite_mobilenet_v2"});status.textContent="Модель готова. Можно выбрать фото или видео.";
 }catch(e){status.textContent="Не удалось загрузить модель. Проверь интернет и попробуй снова.";}
});
function drawDetections(predictions,source){
 const canvas=$("visionCanvas"),stage=$("visionStage"),rect=source.getBoundingClientRect(),stageRect=stage.getBoundingClientRect();
 const w=source.videoWidth||source.naturalWidth||rect.width,h=source.videoHeight||source.naturalHeight||rect.height;
 canvas.width=w;canvas.height=h;canvas.style.inset="auto";canvas.style.left=source.offsetLeft+"px";canvas.style.top=source.offsetTop+"px";canvas.style.width=source.clientWidth+"px";canvas.style.height=source.clientHeight+"px";
 const ctx=canvas.getContext("2d");ctx.clearRect(0,0,w,h);
 const counts={car:0,bus:0,truck:0};
 predictions.forEach(p=>{
 if(["car","bus","truck"].includes(p.class)){counts[p.class]++;const [x,y,bw,bh]=p.bbox;ctx.strokeStyle="#65e6a1";ctx.lineWidth=Math.max(2,w/350);ctx.strokeRect(x,y,bw,bh);ctx.fillStyle="#65e6a1";ctx.fillRect(x,y,Math.max(55,p.class.length*9),20);ctx.fillStyle="#062016";ctx.font="14px Arial";ctx.fillText(p.class+" "+Math.round(p.score*100)+"%",x+3,y+15);}
 });
 $("visionCounts").textContent="🚗 "+counts.car+" · 🚌 "+counts.bus+" · 🚚 "+counts.truck+" · Всего: "+(counts.car+counts.bus+counts.truck);
}
async function analyseFrame(){
 const media=$("visionMedia");if(!visionModel||!media||!media.src)return;
 try{const predictions=await visionModel.detect(media);drawDetections(predictions,media);}catch(e){}
}
$("visionFile").addEventListener("change",e=>{
 const file=e.target.files[0];if(!file)return;if(visionObjectUrl)URL.revokeObjectURL(visionObjectUrl);visionObjectUrl=URL.createObjectURL(file);
 const old=$("visionMedia");if(old&&old.tagName==="VIDEO"){old.pause();old.removeAttribute("src");}
 const media=file.type.startsWith("video/")?document.createElement("video"):document.createElement("img");
 media.id="visionMedia";media.src=visionObjectUrl;media.controls=file.type.startsWith("video/");media.muted=true;media.playsInline=true;
 const stage=$("visionStage");stage.replaceChildren(media);const canvas=document.createElement("canvas");canvas.id="visionCanvas";stage.appendChild(canvas);
 const mediaReady=()=>{if(visionModel)analyseFrame();if(media.tagName==="VIDEO")media.play().catch(()=>{});};
 if(media.tagName==="VIDEO")media.onloadeddata=mediaReady;else media.onload=mediaReady;
 if(media.tagName==="VIDEO"){media.addEventListener("play",()=>{visionRunning=true;const loop=async()=>{if(!visionRunning||media.paused||media.ended)return;await analyseFrame();visionTimer=requestAnimationFrame(loop);};loop();});media.addEventListener("pause",()=>{visionRunning=false;cancelAnimationFrame(visionTimer);});}
});
$("visionAnalyse").addEventListener("click",async()=>{if(!visionModel){$("visionStatus").textContent="Сначала загрузи модель.";return;}await analyseFrame();$("visionStatus").textContent="Анализ завершён. Проверь рамки на изображении.";});

/* Eco estimate: explicit formula and editable assumptions. */
$("ecoCalc").addEventListener("click",()=>{
 const n=+$("ecoCars").value,km=+$("ecoDistance").value,rate=+$("ecoFuel").value;
 const litres=n*km*rate/100,co2=litres*2.35;
 metric("ecoFuelOut",litres);metric("ecoCo2Out",co2);
 $("ecoFormula").textContent="Топливо = "+n+" × "+km+" × "+rate+" / 100 = "+fmt(litres)+" л. CO₂ = "+fmt(litres)+" × 2,35 = "+fmt(co2)+" кг.";
});
$("ecoCalc").click();

/* Keep the experiment count in sync with the laboratory results. */
$("aboutExperimentCount").textContent=String(labResults.length);
setLanguage("ru");
})();
