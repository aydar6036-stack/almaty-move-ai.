(function(){
"use strict";
const $=id=>document.getElementById(id);
let mode="fixed",sim=null,timer=null,lang="ru";
const words={
ru:{title:"Умный перекрёсток",subtitle:"Модель для исследования: обычный и адаптивный светофор",params:"Параметры",mode:"Режим светофора",fixed:"Обычный",adaptive:"Адаптивный",ns:"Главная улица (С–Ю), авт/ч на подход",ew:"Поперечная улица (З–В), авт/ч на подход",lanes:"Полос на главной улице",speed:"Скорость показа",green:"Длительность зелёного, сек",yellow:"Жёлтый сигнал, сек",start:"▶ Запуск",pause:"❚❚ Пауза",reset:"↺ Сначала",compare:"⚖ Сравнить режимы",note:"Все числа — условные параметры модели, а не реальные данные о дорогах Алматы. При одинаковых настройках и зерне случайности результаты повторяются.",cross:"Перекрёсток",time:"время",metrics:"Показатели симуляции",arrived:"Поступило машин",departed:"Проехало машин",wait:"Среднее ожидание, с",queueNow:"Сейчас в очереди, машин",queueAvg:"Средняя очередь, машин",queueMax:"Максимальная очередь, машин",compareTitle:"Сравнение за 60 минут",hint:"Нажмите «Сравнить режимы»: модель рассчитает один час для обычного и адаптивного светофора с одинаковым потоком.",cars:"Легковые автомобили",bus:"Автобусы",greenLegend:"Зелёный сигнал",modeNameFixed:"обычный светофор",modeNameAdaptive:"адаптивный светофор",arrivedCol:"Поступило",departedCol:"Проехало",waitCol:"Среднее ожидание, с",avgQueueCol:"Средняя очередь",maxQueueCol:"Макс. очередь",throughputCol:"Пропускная способность, авт/ч",change:"Изменение",fixedCol:"Обычный",adaptiveCol:"Адаптивный",simulated:"Условная симуляция; не реальные данные Алматы."},
kk:{title:"Ақылды қиылыс",subtitle:"Зерттеу моделі: тұрақты және бейімделетін бағдаршам",params:"Параметрлер",mode:"Бағдаршам режимі",fixed:"Тұрақты",adaptive:"Бейімделетін",ns:"Негізгі көше (С–О), көлік/сағ әр бағытта",ew:"Көлденең көше (Б–Ш), көлік/сағ әр бағытта",lanes:"Негізгі көшедегі жолақ саны",speed:"Көрсету жылдамдығы",green:"Жасыл сигнал ұзақтығы, сек",yellow:"Сары сигнал, сек",start:"▶ Бастау",pause:"❚❚ Үзіліс",reset:"↺ Қайта бастау",compare:"⚖ Режимдерді салыстыру",note:"Барлық сандар — модельдің шартты параметрлері, Алматы жолдарының нақты деректері емес. Бірдей параметрлер мен кездейсоқтық тұқымында нәтиже қайталанады.",cross:"Қиылыс",time:"уақыт",metrics:"Симуляция көрсеткіштері",arrived:"Келген көлік",departed:"Өткен көлік",wait:"Орташа күту, сек",queueNow:"Кезекте қазір",queueAvg:"Орташа кезек",queueMax:"Ең ұзын кезек",compareTitle:"60 минуттық салыстыру",hint:"«Режимдерді салыстыру» түймесін басыңыз: модель бірдей көлік ағынымен екі режимді бір сағатқа есептейді.",cars:"Жеңіл автомобильдер",bus:"Автобустар",greenLegend:"Жасыл сигнал",modeNameFixed:"тұрақты бағдаршам",modeNameAdaptive:"бейімделетін бағдаршам",arrivedCol:"Келгені",departedCol:"Өткені",waitCol:"Орташа күту, сек",avgQueueCol:"Орташа кезек",maxQueueCol:"Ең ұзын кезек",throughputCol:"Өткізу қабілеті, көлік/сағ",change:"Өзгеріс",fixedCol:"Тұрақты",adaptiveCol:"Бейімделетін",simulated:"Шартты симуляция; Алматының нақты деректері емес."}
};
function text(id,key){const el=$(id);if(el)el.textContent=words[lang][key];}
function setLanguage(next){
 lang=next;
 const map={alxTitle:"title",alxSubtitle:"subtitle",alxParams:"params",alxModeLabel:"mode",alxFixed:"fixed",alxAdaptive:"adaptive",alxNSLabel:"ns",alxEWLabel:"ew",alxLanesLabel:"lanes",alxSpeedLabel:"speed",alxGreenLabel:"green",alxYellowLabel:"yellow",alxCrossTitle:"cross",alxTime:"time",alxMetrics:"metrics",alxArrived:"arrived",alxDeparted:"departed",alxWait:"wait",alxQueueNow:"queueNow",alxQueueAvg:"queueAvg",alxQueueMax:"queueMax",alxCompareTitle:"compareTitle",alxCompareHint:"hint",alxCarsLegend:"cars",alxBusLegend:"bus",alxGreenLegend:"greenLegend",alxNote:"note"};
 Object.keys(map).forEach(id=>text(id,map[id]));
 $("start").textContent=timer?words[lang].pause:words[lang].start;$("reset").textContent=words[lang].reset;$("compare").textContent=words[lang].compare;
 $("modeName").textContent=mode==="fixed"?words[lang].modeNameFixed:words[lang].modeNameAdaptive;
 document.querySelectorAll("[data-alx-lang]").forEach(b=>b.classList.toggle("on",b.dataset.alxLang===lang));
 document.querySelectorAll("#modeSeg button").forEach(b=>b.textContent=words[lang][b.dataset.m]);
}
function params(){return {mode,flowNS:+$("flowNS").value,flowEW:+$("flowEW").value,lanesNS:+$("lanesNS").value,lanesEW:1,greenSec:+$("greenSec").value,yellowSec:+$("yellowSec").value,seed:1,durationSec:3600,speed:40};}
function labels(){
 $("vNS").textContent=$("flowNS").value;$("vEW").textContent=$("flowEW").value;$("vLN").textContent=$("lanesNS").value;$("vSP").textContent="×"+$("speed").value;$("vGreen").textContent=$("greenSec").value;$("vYellow").textContent=$("yellowSec").value;
 $("modeName").textContent=mode==="fixed"?words[lang].modeNameFixed:words[lang].modeNameAdaptive;
}
function stop(){if(timer){clearInterval(timer);timer=null;}$("start").textContent=words[lang].start;}
function reset(){
 stop();sim=AlmatyTrafficSim.createSim(params());labels();draw();metrics();
 $("cmp").innerHTML='<p class="module-note">'+words[lang].hint+'</p>';
}
function start(){
 if(timer){stop();return;}
 $("start").textContent=words[lang].pause;
 timer=setInterval(()=>{for(let i=0;i<+$("speed").value;i++){if(!sim.step()){stop();break;}}draw();metrics();},50);
}
function metrics(){
 const s=sim.state,r=sim.results();
 $("mArr").textContent=s.arrived;$("mDep").textContent=s.departed;$("mWait").textContent=r.avgWaitAll.toFixed(1);$("mQ").textContent=r.remaining;$("mQavg").textContent=s.t?r.avgQueueTotal.toFixed(1):"0";$("mQmax").textContent=s.maxQueueTotal;
 const mins=Math.floor(s.t/60),secs=s.t%60;$("clock").textContent=String(mins).padStart(2,"0")+":"+String(secs).padStart(2,"0");
}
function signal(phase){
 const s=sim.state;if(s.phase!==phase)return "red";
 return s.stage==="green"?"green":s.stage==="yellow"?"amber":"red";
}
function draw(){
 const canvas=$("cv"),g=canvas.getContext("2d"),W=canvas.width,H=canvas.height,cx=W/2,cy=H/2;
 const laneW=30,roadNS=laneW*sim.params.lanesNS*2+12,roadEW=laneW*2+12;
 g.clearRect(0,0,W,H);g.fillStyle="#dce8d9";g.fillRect(0,0,W,H);
 g.fillStyle="#4b555d";g.fillRect(cx-roadNS/2,0,roadNS,H);g.fillRect(0,cy-roadEW/2,W,roadEW);
 g.strokeStyle="#e9e9df";g.lineWidth=2;g.setLineDash([14,12]);g.beginPath();
 for(let k=1;k<sim.params.lanesNS*2;k++){const x=cx-roadNS/2+laneW*k;g.moveTo(x,0);g.lineTo(x,cy-roadEW/2);g.moveTo(x,cy+roadEW/2);g.lineTo(x,H);}
 g.moveTo(0,cy-roadEW/2+laneW);g.lineTo(cx-roadNS/2,cy-roadEW/2+laneW);g.moveTo(cx+roadNS/2,cy-roadEW/2+laneW);g.lineTo(W,cy-roadEW/2+laneW);
 g.stroke();g.setLineDash([]);
 g.fillStyle="#f7f7ed";for(let i=0;i<8;i++){g.fillRect(cx-roadNS/2-24+i*7,cy-roadEW/2-17,4,13);g.fillRect(cx-roadNS/2-24+i*7,cy+roadEW/2+4,4,13);g.fillRect(cx-roadNS/2-17,cy-roadEW/2-24+i*7,13,4);g.fillRect(cx+roadNS/2+4,cy-roadEW/2-24+i*7,13,4);}
 const queues=sim.queues,carW=18,carH=28;
 function queued(dir,arr){
  arr.slice(0,45).forEach((car,k)=>{
   const lane=k%sim.params.lanesNS,pos=Math.floor(k/sim.params.lanesNS),color=car.bus?"#e5a84e":"#287fcb";
   g.fillStyle=color;
   if(dir==="N")g.fillRect(cx-roadNS/2+lane*carW+5,cy-roadEW/2-34-pos*(carH+5),carW-4,carH);
   if(dir==="S")g.fillRect(cx+roadNS/2-lane*carW-carW-5,cy+roadEW/2+6+pos*(carH+5),carW-4,carH);
   if(dir==="W")g.fillRect(cx-roadNS/2-34-pos*(carH+5),cy-roadEW/2+laneW+2,carH,carW-4);
   if(dir==="E")g.fillRect(cx+roadNS/2+6+pos*(carH+5),cy+roadEW/2-laneW- carW-2,carH,carW-4);
  });
 }
 queued("N",queues.N);queued("S",queues.S);queued("W",queues.W);queued("E",queues.E);
 sim.state.moving.forEach(v=>{
  const t=v.progress,color=v.bus?"#e5a84e":"#287fcb";
  g.fillStyle=color;
  if(v.dir==="N")g.fillRect(cx-12,cy-roadEW/2-25+t*90,17,27);
  if(v.dir==="S")g.fillRect(cx+5,cy+roadEW/2+25-t*90,17,27);
  if(v.dir==="W")g.fillRect(cx-roadNS/2-25+t*90,cy+5,27,17);
  if(v.dir==="E")g.fillRect(cx+roadNS/2+25-t*90,cy-22,27,17);
 });
 function lamp(x,y,state){g.fillStyle="#20292a";g.fillRect(x-10,y-27,20,58);["red","amber","green"].forEach((name,i)=>{g.beginPath();g.arc(x,y-17+i*18,6,0,Math.PI*2);g.fillStyle=name===state?({red:"#e04848",amber:"#f2a900",green:"#22a45d"})[name]:"#3d464a";g.fill();});}
 lamp(cx-roadNS/2-24,cy-roadEW/2-32,signal("NS"));lamp(cx+roadNS/2+24,cy+roadEW/2+32,signal("NS"));lamp(cx-roadNS/2-24,cy+roadEW/2+32,signal("EW"));lamp(cx+roadNS/2+24,cy-roadEW/2-32,signal("EW"));
 g.fillStyle="#17362a";g.font="bold 15px Arial";g.fillText("N · "+queues.N.length,10,22);g.fillText("S · "+queues.S.length,10,H-12);g.fillText("W · "+queues.W.length,W-100,22);g.fillText("E · "+queues.E.length,W-100,H-12);
}
function compare(){
 const base=params(),out={};
 ["fixed","adaptive"].forEach(m=>{out[m]=AlmatyTrafficSim.createSim(Object.assign({},base,{mode:m})).run();});
 const f=out.fixed,a=out.adaptive;
 const rows=[["arrived","arrivedCol",0],["departed","departedCol",0],["avgWaitAll","waitCol",1],["avgQueueTotal","avgQueueCol",1],["maxQueueTotal","maxQueueCol",0],["throughputPerHour","throughputCol",0]];
 const pct=(x,y)=>x?((y-x)/x*100):0;
 $("cmp").innerHTML='<table><thead><tr><th>'+words[lang].metrics+'</th><th>'+words[lang].fixedCol+'</th><th>'+words[lang].adaptiveCol+'</th><th>'+words[lang].change+'</th></tr></thead><tbody>'+
 rows.map(([key,label,d])=>{const x=f[key],y=a[key],p=pct(x,y);return '<tr><td>'+words[lang][label]+'</td><td>'+x.toFixed(d)+'</td><td>'+y.toFixed(d)+'</td><td class="'+(p<0?"good":"")+'">'+(p>0?"+":"")+p.toFixed(1)+"%</td></tr>";}).join("")+
 '</tbody></table><p class="module-note">'+words[lang].simulated+' Одинаковое зерно случайности: 1.</p>';
}
document.querySelectorAll("#modeSeg button").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("#modeSeg button").forEach(x=>x.classList.remove("on"));b.classList.add("on");mode=b.dataset.m;reset();setLanguage(lang);}));
["flowNS","flowEW","lanesNS","greenSec","yellowSec"].forEach(id=>$(id).addEventListener("input",reset));
$("speed").addEventListener("input",labels);$("start").addEventListener("click",start);$("reset").addEventListener("click",reset);$("compare").addEventListener("click",compare);
document.querySelectorAll("[data-alx-lang]").forEach(b=>b.addEventListener("click",()=>setLanguage(b.dataset.alxLang)));
reset();setLanguage("ru");
window.__alxTrafficSim={get sim(){return sim;},reset,compare};
})();