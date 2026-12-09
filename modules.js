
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

/* Smart Traffic is implemented in traffic_sim.js and traffic-module.js. */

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
