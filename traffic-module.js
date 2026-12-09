(function(){
"use strict";
const $=id=>document.getElementById(id);
let mode="fixed",sim=null,timer=null,lang="ru",compared=false;
const words={
ru:{
 title:"Умный перекрёсток",subtitle:"Интерактивная модель городского движения",params:"Настройки движения",mode:"Алгоритм управления",fixed:"Обычный цикл",adaptive:"Умный режим",ns:"Поток по главной улице, авто/ч на подход",ew:"Поток по поперечной улице, авто/ч на подход",lanesNS:"Полосы на главной улице",lanesEW:"Полосы на поперечной улице",speed:"Скорость симуляции",green:"Базовый зелёный, секунд",yellow:"Жёлтый сигнал, секунд",pedRate:"Пешеходы, чел/ч",start:"▶ Запустить",pause:"❚❚ Пауза",reset:"↺ Сбросить",compare:"⚖ Сравнить 60 минут",note:"Это учебная модель, а не данные дорожных датчиков Алматы. Потоки, пропускная способность и время ожидания задаются условно. При одинаковом зерне случайности эксперимент повторяется.",cross:"Перекрёсток",time:"Модельное время",metrics:"Результаты движения",arrived:"Прибыло автомобилей",departed:"Проехало перекрёсток",wait:"Среднее ожидание, сек",queueNow:"Машин в очередях",queueAvg:"Средняя очередь",queueMax:"Максимальная очередь",pedServed:"Прошло пешеходов",pedWaiting:"Пешеходы ожидают",compareTitle:"Сравнение алгоритмов",hint:"Запусти симуляцию или сравни два режима на одинаковом потоке. Сравнение выполняется за 60 модельных минут.",cars:"Легковые",bus:"Автобусы",greenLegend:"Зелёный для потока",pedLegend:"Пешеходная фаза",phaseNS:"Главная улица: зелёный",phaseEW:"Поперечная улица: зелёный",phasePed:"Пешеходный переход",phaseYellow:"Жёлтый сигнал",phaseRed:"Все направления остановлены",fixedCol:"Обычный",adaptiveCol:"Адаптивный",metric:"Показатель",change:"Разница",arrivedCol:"Прибыло, авто",departedCol:"Проехало, авто",waitCol:"Ожидание, сек",queueCol:"Средняя очередь",maxQueueCol:"Пик очереди",pedCol:"Пешеходы прошли",throughputCol:"Пропускная способность",better:"лучше",worse:"хуже",same:"без изменений",statusDone:"Час моделирования завершён",statusPaused:"Пауза",statusRunning:"Симуляция идёт",simulation:"Условная модель · не live-данные"},
kk:{
 title:"Ақылды қиылыс",subtitle:"Қала қозғалысының интерактивті моделі",params:"Қозғалыс параметрлері",mode:"Басқару алгоритмі",fixed:"Қалыпты цикл",adaptive:"Ақылды режим",ns:"Негізгі көше ағыны, көлік/сағ әр бағытта",ew:"Көлденең көше ағыны, көлік/сағ әр бағытта",lanesNS:"Негізгі көшедегі жолақтар",lanesEW:"Көлденең көшедегі жолақтар",speed:"Симуляция жылдамдығы",green:"Негізгі жасыл сигнал, сек",yellow:"Сары сигнал, сек",pedRate:"Жаяу жүргіншілер, адам/сағ",start:"▶ Бастау",pause:"❚❚ Үзіліс",reset:"↺ Қалпына келтіру",compare:"⚖ 60 минутты салыстыру",note:"Бұл — оқу моделі, Алматы жол датчиктерінің дерегі емес. Ағын, өткізу қабілеті және күту уақыты шартты түрде беріледі. Бірдей кездейсоқтық тұқымында тәжірибе қайталанады.",cross:"Қиылыс",time:"Модель уақыты",metrics:"Қозғалыс нәтижелері",arrived:"Келген көлік",departed:"Қиылыстан өткен",wait:"Орташа күту, сек",queueNow:"Кезектегі көлік",queueAvg:"Орташа кезек",queueMax:"Ең ұзын кезек",pedServed:"Өткен жаяу жүргінші",pedWaiting:"Күтіп тұрған жаяу жүргінші",compareTitle:"Алгоритмдерді салыстыру",hint:"Симуляцияны баста немесе бірдей ағынмен екі режимді салыстыр. Салыстыру 60 модельдік минутқа есептеледі.",cars:"Жеңіл көлік",bus:"Автобус",greenLegend:"Көлікке жасыл",pedLegend:"Жаяу жүргінші фазасы",phaseNS:"Негізгі көше: жасыл",phaseEW:"Көлденең көше: жасыл",phasePed:"Жаяу жүргінші өткелі",phaseYellow:"Сары сигнал",phaseRed:"Барлық бағыт тоқтады",fixedCol:"Қалыпты",adaptiveCol:"Бейімделетін",metric:"Көрсеткіш",change:"Айырмашылық",arrivedCol:"Келгені, көлік",departedCol:"Өткені, көлік",waitCol:"Күту, сек",queueCol:"Орташа кезек",maxQueueCol:"Кезек шыңы",pedCol:"Өткен жаяу жүргінші",throughputCol:"Өткізу қабілеті",better:"жақсы",worse:"нашар",same:"өзгеріс жоқ",statusDone:"Бір сағаттық модель аяқталды",statusPaused:"Үзіліс",statusRunning:"Симуляция жүріп жатыр",simulation:"Шартты модель · нақты уақыт дерегі емес"}
};
const keys={alxTitle:"title",alxSubtitle:"subtitle",alxParams:"params",alxModeLabel:"mode",alxFixed:"fixed",alxAdaptive:"adaptive",alxNSLabel:"ns",alxEWLabel:"ew",alxLanesLabel:"lanesNS",alxLanesEWLabel:"lanesEW",alxSpeedLabel:"speed",alxGreenLabel:"green",alxYellowLabel:"yellow",alxPedLabel:"pedRate",alxCrossTitle:"cross",alxTime:"time",alxMetrics:"metrics",alxArrived:"arrived",alxDeparted:"departed",alxWait:"wait",alxQueueNow:"queueNow",alxQueueAvg:"queueAvg",alxQueueMax:"queueMax",alxPedServed:"pedServed",alxPedWaiting:"pedWaiting",alxCompareTitle:"compareTitle",alxCarsLegend:"cars",alxBusLegend:"bus",alxGreenLegend:"greenLegend",alxPedLegend:"pedLegend",alxNote:"note"};
const fmt=n=>Number(n||0).toLocaleString(lang==="kk"?"kk-KZ":"ru-RU",{maximumFractionDigits:1});
function setLanguage(next){
 lang=next;
 Object.keys(keys).forEach(id=>{const el=$(id);if(el)el.textContent=words[lang][keys[id]];});
 $("start").textContent=timer?words[lang].pause:words[lang].start;
 $("reset").textContent=words[lang].reset;$("compare").textContent=words[lang].compare;
 document.querySelectorAll("[data-alx-lang]").forEach(b=>b.classList.toggle("on",b.dataset.alxLang===lang));
 document.querySelectorAll("#modeSeg button").forEach(b=>b.textContent=words[lang][b.dataset.m]);
 updateLabels();updateStatus();
 if(compared)compare();else $("cmp").innerHTML='<p class="module-note">'+words[lang].hint+'</p>';
 if(sim){draw();metrics();}
}
function params(){return {mode,flowNS:+$("flowNS").value,flowEW:+$("flowEW").value,lanesNS:+$("lanesNS").value,lanesEW:+$("lanesEW").value,greenSec:+$("greenSec").value,yellowSec:+$("yellowSec").value,seed:17,durationSec:3600,speed:40,pedRate:0};}
function updateLabels(){
 const map={vNS:"flowNS",vEW:"flowEW",vLN:"lanesNS",vLE:"lanesEW",vSP:"speed",vGreen:"greenSec",vYellow:"yellowSec"};
 Object.entries(map).forEach(([out,input])=>{const el=$(out);if(el)el.textContent=$(input).value+(input==="speed"?"×":"");});
}
function stop(done){
 if(timer){clearInterval(timer);timer=null;}
 $("start").textContent=words[lang].start;
 if(done){$("start").disabled=true;$("start").textContent=words[lang].statusDone;}
 updateStatus();
}
function reset(){
 stop(false);$("start").disabled=false;compared=false;
 sim=AlmatyTrafficSim.createSim(params());
 updateLabels();draw();metrics();
 $("cmp").innerHTML='<p class="module-note">'+words[lang].hint+'</p>';
 updateStatus();
}
function updateStatus(){
 const el=$("alxStatus");if(!el)return;
 if(!sim){el.textContent="";return;}
 if(sim.state.t>=3600)el.textContent=words[lang].statusDone;
 else if(timer)el.textContent=words[lang].statusRunning;
 else el.textContent=words[lang].statusPaused;
}
function start(){
 if(timer){stop(false);return;}
 if(sim.state.t>=3600)return;
 $("start").textContent=words[lang].pause;
 timer=setInterval(()=>{
  if(!sim.step()){stop(true);return;}
  draw();metrics();updateStatus();
  if(sim.state.t>=3600)stop(true);
 },Math.max(16,1000/(+$("speed").value*4)));
 updateStatus();
}
function metrics(){
 const s=sim.state,r=sim.results();
 $("mArr").textContent=fmt(s.arrived);$("mDep").textContent=fmt(s.departed);
 $("mWait").textContent=fmt(r.avgWaitAll);$("mQ").textContent=fmt(r.remaining);
 $("mQavg").textContent=fmt(r.avgQueueTotal);$("mQmax").textContent=fmt(r.maxQueueTotal);
 
 const sec=s.t%60,min=Math.floor(s.t/60);
 $("clock").textContent=String(min).padStart(2,"0")+":"+String(sec).padStart(2,"0");
 const phase=$("signalStatus");
 if(phase){
  let k=s.stage==="yellow"?"phaseYellow":s.stage==="allred"?"phaseRed":s.stage==="walk"?"phasePed":s.phase==="NS"?"phaseNS":"phaseEW";
  phase.textContent=words[lang][k];
 }
}
function roundRect(g,x,y,w,h,r,fill,stroke){
 g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.stroke();}
}
function drawCar(g,x,y,angle,bus=false,alpha=1){
 g.save();g.translate(x,y);g.rotate(angle);g.globalAlpha=alpha;
 const w=bus?25:21,h=bus?48:36;
 g.fillStyle="#111b20";g.fillRect(-w/2-3,-h/2+5,4,10);g.fillRect(w/2-1,-h/2+5,4,10);g.fillRect(-w/2-3,h/2-15,4,10);g.fillRect(w/2-1,h/2-15,4,10);
 const color=bus?"#e8a94c":["#35a8ff","#4ed0a0","#f17c73","#b6a0ff","#e8e8e8"][Math.floor((x*7+y*3)%5+5)%5];
 roundRect(g,-w/2,-h/2,w,h,6,color,"#17232a");
 roundRect(g,-w/2+3,-h/2+7,w-6,bus?16:11,3,"#193a4b");
 g.fillStyle="#d9f4ff";g.fillRect(-w/2+3,-h/2+2,4,3);g.fillRect(w/2-7,-h/2+2,4,3);
 g.fillStyle="#ffdf83";g.fillRect(-w/2+3,h/2-4,4,2);g.fillRect(w/2-7,h/2-4,4,2);
 g.restore();
}
function drawPerson(g,x,y,scale=1,color="#f5d28b"){
 g.save();g.translate(x,y);g.scale(scale,scale);g.strokeStyle=color;g.lineWidth=2.5;g.lineCap="round";
 g.beginPath();g.arc(0,-7,3,0,Math.PI*2);g.fillStyle=color;g.fill();
 g.beginPath();g.moveTo(0,-3);g.lineTo(0,5);g.moveTo(0,0);g.lineTo(-4,3);g.moveTo(0,0);g.lineTo(4,3);g.moveTo(0,5);g.lineTo(-3,10);g.moveTo(0,5);g.lineTo(3,10);g.stroke();g.restore();
}
function signal(g,x,y,axis){
 const st=sim.state,green=st.phase===axis&&st.stage==="green",yellow=st.phase===axis&&st.stage==="yellow";
 roundRect(g,x-10,y-26,20,57,6,"#1b252a","#05090b");
 [["#f04e50",!green&&!yellow],["#f5c04e",yellow],["#29cf7b",green]].forEach(([color,on],i)=>{
  g.beginPath();g.arc(x,y-16+i*18,5.5,0,Math.PI*2);g.fillStyle=on?color:"#465158";g.fill();
 });
}
function bezier(a,b,c,t){const u=1-t;return {x:u*u*a.x+2*u*t*b.x+t*t*c.x,y:u*u*a.y+2*u*t*b.y+t*t*c.y,dx:2*u*(b.x-a.x)+2*t*(c.x-b.x),dy:2*u*(b.y-a.y)+2*t*(c.y-b.y)};}
function movingPoint(car,W,H,cx,cy,roadNS,roadEW){
 const d=car.dir,turn=car.turn,offset=14;
 const starts={N:{x:cx-roadNS/4,y:-55},S:{x:cx+roadNS/4,y:H+55},W:{x:-55,y:cy+roadEW/4},E:{x:W+55,y:cy-roadEW/4}};
 const exit={N:{straight:"S",left:"E",right:"W"},S:{straight:"N",left:"W",right:"E"},W:{straight:"E",left:"N",right:"S"},E:{straight:"W",left:"S",right:"N"}}[d][turn];
 const ends={N:{x:cx-roadNS/4,y:H+55},S:{x:cx+roadNS/4,y:-55},W:{x:W+55,y:cy+roadEW/4},E:{x:-55,y:cy-roadEW/4}};
 const a=starts[d],c=ends[exit];
 let b={x:cx,y:cy};
 if(turn!=="straight"){
  const sx=Math.sign(c.x-a.x),sy=Math.sign(c.y-a.y);
  b={x:cx+sx*roadNS*.17,y:cy+sy*roadEW*.17};
 }
 const p=bezier(a,b,c,car.progress);
 return {x:p.x,y:p.y,angle:Math.atan2(p.dy,p.dx)-Math.PI/2};
}
function draw(){}
function compare(){
 compared=true;
 const base=params(),fixed=AlmatyTrafficSim.createSim({...base,mode:"fixed"}).run(),adaptive=AlmatyTrafficSim.createSim({...base,mode:"adaptive"}).run();
 const rows=[["arrived","arrivedCol",0,false],["departed","departedCol",0,true],["avgWaitAll","waitCol",1,false],["avgQueueTotal","queueCol",1,false],["maxQueueTotal","maxQueueCol",0,false],["throughputPerHour","throughputCol",0,true]];
 const html=rows.map(([key,label,d,higher])=>{
  const a=fixed[key],b=adaptive[key],diff=a?((b-a)/a*100):0;
  const good=Math.abs(diff)<.05?"same":((higher?diff>0:diff<0)?"better":"worse");
  const sign=diff>0?"+":"";
  return "<tr><td>"+words[lang][label]+"</td><td>"+fmt(a.toFixed(d))+"</td><td>"+fmt(b.toFixed(d))+"</td><td class='"+good+"'>"+(a?sign+diff.toFixed(1)+"%":fmt(b))+" "+words[lang][good]+"</td></tr>";
 }).join("");
 $("cmp").innerHTML='<div class="alx-table-wrap"><table><thead><tr><th>'+words[lang].metric+'</th><th>'+words[lang].fixedCol+'</th><th>'+words[lang].adaptiveCol+'</th><th>'+words[lang].change+'</th></tr></thead><tbody>'+html+'</tbody></table></div><p class="module-note">'+words[lang].simulation+' · Один и тот же поток и seed=17.</p>';
}
document.querySelectorAll("#modeSeg button").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("#modeSeg button").forEach(x=>x.classList.remove("on"));b.classList.add("on");mode=b.dataset.m;reset();}));
["flowNS","flowEW","lanesNS","lanesEW","greenSec","yellowSec","pedRate"].forEach(id=>$(id).addEventListener("input",reset));
$("speed").addEventListener("input",()=>{updateLabels();if(timer){stop(false);start();}});
$("start").addEventListener("click",start);$("reset").addEventListener("click",reset);$("compare").addEventListener("click",compare);
document.querySelectorAll("[data-alx-lang]").forEach(b=>b.addEventListener("click",()=>setLanguage(b.dataset.alxLang)));
reset();setLanguage("ru");
window.__alxTrafficSim={get sim(){return sim;},reset,compare};
})();