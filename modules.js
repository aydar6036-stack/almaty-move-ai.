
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

/* STEM lab: every trial uses the same traffic model as the intersection. */
let labResults=[];
try{labResults=JSON.parse(localStorage.getItem("almatyMoveLabResultsV2")||"[]");if(!Array.isArray(labResults))labResults=[];}catch(e){labResults=[];}
function syncLabBase(){
 const variable=$("labVariable").value,input=$("labBase"),label=$("labBaseLabel");
 if(variable==="lanes"){input.min="1";input.max="3";input.value="2";if(label)label.textContent="Число полос на каждом направлении";}
 else if(variable==="speed"){input.min="15";input.max="100";input.value="40";if(label)label.textContent="Скорость движения, км/ч";}
 else{input.min="1";input.max="1800";input.value="600";if(label)label.textContent="Поток автомобилей, авто/ч на подход";}
}
$("labVariable").addEventListener("change",syncLabBase);
syncLabBase();
function renderLab(){
 $("aboutExperimentCount").textContent=String(labResults.length);
 const tbody=$("labRows");tbody.replaceChildren();
 labResults.slice(-30).forEach(r=>{
  const tr=document.createElement("tr");
  [r.date,r.variable,r.value,r.avgWait,r.queue,r.throughput].forEach(v=>{const td=document.createElement("td");td.textContent=v;tr.appendChild(td);});
  tbody.appendChild(tr);
 });
 const {c,w,h}=canvasSetup($("labChart"));c.fillStyle="#10251f";c.fillRect(0,0,w,h);
 if(!labResults.length){c.fillStyle="#c3d8ca";c.font="13px Arial";c.fillText("Проведи эксперимент, чтобы увидеть график",14,30);return;}
 const rows=labResults.slice(-15),max=Math.max(1,...rows.map(r=>Number(r.avgWait)||0));
 c.strokeStyle="#476653";c.beginPath();c.moveTo(28,h-28);c.lineTo(w-10,h-28);c.stroke();
 rows.forEach((r,i)=>{
  const bw=Math.max(5,(w-45)/rows.length-5),bh=(Math.max(0,r.avgWait)/max)*(h-55);
  c.fillStyle="#65e6a1";c.fillRect(32+i*(bw+5),h-28-bh,bw,bh);
 });
 c.fillStyle="#c3d8ca";c.font="11px Arial";c.fillText("Среднее ожидание, секунд",12,16);
}
$("labRun").addEventListener("click",()=>{
 const repeats=Math.max(1,Math.min(20,Math.round(+$("labRepeats").value||1)));
 const variable=$("labVariable").value,base=Math.max(1,Math.min(1800,+$("labBase").value||30));
 for(let i=0;i<repeats;i++){
  const raw=base*(repeats===1?1:(.75+i*.5/(repeats-1)));
  const value=Math.max(1,Math.round(raw));
  const options={mode:"adaptive",flowNS:600,flowEW:300,lanesNS:2,lanesEW:2,greenSec:30,yellowSec:3,speed:40,pedRate:30,seed:i+101,durationSec:3600};
  if(variable==="density"){options.flowNS=value;options.flowEW=Math.round(value*.5);}
  if(variable==="lanes"){options.lanesNS=Math.max(1,Math.min(3,value));options.lanesEW=options.lanesNS;}
  if(variable==="speed")options.speed=Math.max(15,Math.min(100,value));
  const result=AlmatyTrafficSim.createSim(options).run();
  labResults.push({
   date:new Date().toLocaleString(),
   variable:variable==="density"?"Поток авто/ч":variable==="lanes"?"Полосы":"Скорость, км/ч",
   value:variable==="lanes"?options.lanesNS:value,
   avgWait:Number(result.avgWaitAll.toFixed(2)),
   queue:Number(result.avgQueueTotal.toFixed(2)),
   throughput:Number(result.throughputPerHour.toFixed(1))
  });
 }
 renderLab();
 $("labSaved").textContent="Результаты рассчитаны по модели перекрёстка. Нажми «Сохранить», чтобы оставить их на этом устройстве.";
});
$("labSave").addEventListener("click",()=>{
 try{localStorage.setItem("almatyMoveLabResultsV2",JSON.stringify(labResults));$("labSaved").textContent="✓ Сохранено на этом устройстве";}
 catch(e){$("labSaved").textContent="Не удалось сохранить: возможно, память браузера заполнена.";}
});
$("labCsv").addEventListener("click",()=>{
 const rows=[["date","variable","value","average_wait_seconds","average_queue_cars","throughput_cars_per_hour"],...labResults.map(r=>[r.date,r.variable,r.value,r.avgWait,r.queue,r.throughput])];
 const csv="\uFEFF"+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(";")).join("\n");
 const a=document.createElement("a"),url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
 a.href=url;a.download="almaty-move-experiments.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$("labPrint").addEventListener("click",()=>window.print());
renderLab();

/* AI Vision: COCO-SSD detects cars, buses and trucks in locally selected media. */
let visionModel=null,visionTimer=0,visionRunning=false,visionObjectUrl=null,visionLoading=false;
function loadScript(src){
 return new Promise((resolve,reject)=>{
  const s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
 });
}
$("visionLoad").addEventListener("click",async()=>{
 const status=$("visionStatus");if(visionModel){status.textContent="Модель уже готова. Выбери фото или видео.";return;}
 if(visionLoading)return;visionLoading=true;status.textContent="Загрузка TensorFlow.js и модели…";
 try{
  if(!window.tf)await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js");
  if(!window.cocoSsd)await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js");
  visionModel=await cocoSsd.load({base:"lite_mobilenet_v2"});
  status.textContent="Модель готова. Выбери фото или видео для анализа.";
 }catch(e){status.textContent="Не удалось загрузить модель. Проверь подключение к интернету и повтори попытку.";}
 finally{visionLoading=false;}
});
function drawDetections(predictions,source){
 const canvas=$("visionCanvas"),stage=$("visionStage");if(!canvas||!source)return;
 const rect=source.getBoundingClientRect(),stageRect=stage.getBoundingClientRect();
 const w=source.videoWidth||source.naturalWidth||Math.round(rect.width),h=source.videoHeight||source.naturalHeight||Math.round(rect.height);
 if(!w||!h)return;
 canvas.width=w;canvas.height=h;
 canvas.style.left=(rect.left-stageRect.left)+"px";canvas.style.top=(rect.top-stageRect.top)+"px";
 canvas.style.width=rect.width+"px";canvas.style.height=rect.height+"px";canvas.style.inset="auto";
 const ctx=canvas.getContext("2d");ctx.clearRect(0,0,w,h);
 const counts={car:0,bus:0,truck:0};
 predictions.forEach(p=>{
  if(!["car","bus","truck"].includes(p.class))return;
  counts[p.class]++;
  const [x,y,bw,bh]=p.bbox;
  ctx.strokeStyle="#65e6a1";ctx.lineWidth=Math.max(2,w/350);ctx.strokeRect(x,y,bw,bh);
  ctx.fillStyle="#65e6a1";ctx.fillRect(x,y,Math.max(65,p.class.length*10),22);
  ctx.fillStyle="#062016";ctx.font="14px Arial";ctx.fillText(p.class+" "+Math.round(p.score*100)+"%",x+4,y+16);
 });
 $("visionCounts").textContent="🚗 "+counts.car+" · 🚌 "+counts.bus+" · 🚚 "+counts.truck+" · Всего: "+(counts.car+counts.bus+counts.truck);
}
async function analyseFrame(){
 const media=$("visionMedia");if(!visionModel||!media||!media.src)return;
 try{const predictions=await visionModel.detect(media);drawDetections(predictions,media);return predictions;}
 catch(e){$("visionStatus").textContent="Не удалось обработать кадр. Попробуй другое фото или видео.";return [];}
}
$("visionFile").addEventListener("change",e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 if(visionObjectUrl)URL.revokeObjectURL(visionObjectUrl);
 visionObjectUrl=URL.createObjectURL(file);visionRunning=false;cancelAnimationFrame(visionTimer);
 const old=$("visionMedia");if(old&&old.tagName==="VIDEO"){old.pause();old.removeAttribute("src");}
 const isVideo=file.type.startsWith("video/");
 const media=isVideo?document.createElement("video"):document.createElement("img");
 media.id="visionMedia";media.src=visionObjectUrl;media.controls=isVideo;media.muted=true;media.playsInline=true;
 const stage=$("visionStage");stage.replaceChildren(media);
 const canvas=document.createElement("canvas");canvas.id="visionCanvas";stage.appendChild(canvas);
 const ready=async()=>{if(visionModel)await analyseFrame();if(isVideo&&visionModel)media.play().catch(()=>{});};
 if(isVideo)media.onloadeddata=ready;else media.onload=ready;
 if(isVideo){
  media.addEventListener("play",()=>{
   visionRunning=true;
   const loop=async()=>{if(!visionRunning||media.paused||media.ended)return;await analyseFrame();visionTimer=requestAnimationFrame(loop);};
   loop();
  });
  media.addEventListener("pause",()=>{visionRunning=false;cancelAnimationFrame(visionTimer);});
  media.addEventListener("ended",()=>{visionRunning=false;cancelAnimationFrame(visionTimer);});
 }
 $("visionStatus").textContent=visionModel?"Файл готов. Нажми «Анализировать кадр» или запусти видео.":"Файл загружен локально. Сначала загрузи модель.";
});
$("visionAnalyse").addEventListener("click",async()=>{
 if(!visionModel){$("visionStatus").textContent="Сначала загрузи модель.";return;}
 const result=await analyseFrame();
 if(result)$("visionStatus").textContent="Кадр обработан. Рамки показывают найденные автомобили, автобусы и грузовики.";
});

/* Eco estimate: explicit formula and editable assumptions. */
$("ecoCalc").addEventListener("click",()=>{
 const n=+$("ecoCars").value,km=+$("ecoDistance").value,rate=+$("ecoFuel").value;
 const litres=n*km*rate/100,co2=litres*2.31;
 metric("ecoFuelOut",litres);metric("ecoCo2Out",co2);
 $("ecoFormula").textContent="Топливо = "+n+" × "+km+" × "+rate+" / 100 = "+fmt(litres)+" л. CO₂ = "+fmt(litres)+" × 2,31 = "+fmt(co2)+" кг.";
});
$("ecoCalc").click();

/* Keep the experiment count in sync with the laboratory results. */
$("aboutExperimentCount").textContent=String(labResults.length);
setLanguage("ru");
})();
