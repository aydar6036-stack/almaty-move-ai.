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
function params(){return {mode,flowNS:+$("flowNS").value,flowEW:+$("flowEW").value,lanesNS:+$("lanesNS").value,lanesEW:+$("lanesEW").value,greenSec:+$("greenSec").value,yellowSec:+$("yellowSec").value,seed:17,durationSec:3600,speed:40,pedRate:+$("pedRate").value};}
function updateLabels(){
 const map={vNS:"flowNS",vEW:"flowEW",vLN:"lanesNS",vLE:"lanesEW",vSP:"speed",vGreen:"greenSec",vYellow:"yellowSec",vPed:"pedRate"};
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
  for(let i=0;i<+$("speed").value;i++){if(!sim.step()){stop(true);break;}}
  draw();metrics();updateStatus();
  if(sim.state.t>=3600)stop(true);
 },45);
 updateStatus();
}
function metrics(){
 const s=sim.state,r=sim.results();
 $("mArr").textContent=fmt(s.arrived);$("mDep").textContent=fmt(s.departed);
 $("mWait").textContent=fmt(r.avgWaitAll);$("mQ").textContent=fmt(r.remaining);
 $("mQavg").textContent=fmt(r.avgQueueTotal);$("mQmax").textContent=fmt(r.maxQueueTotal);
 $("mPed").textContent=fmt(r.pedestriansServed);$("mPedWait").textContent=fmt(r.pedestriansWaiting);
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
function draw(){
 const canvas=$("cv"),g=canvas.getContext("2d"),W=canvas.width,H=canvas.height,cx=W/2,cy=H/2;
 const lane=39,roadNS=sim.params.lanesNS*lane*2+18,roadEW=sim.params.lanesEW*lane*2+18;
 g.clearRect(0,0,W,H);
 const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#d6e5d5");bg.addColorStop(1,"#b8d1c1");g.fillStyle=bg;g.fillRect(0,0,W,H);
 // city blocks, sidewalks and green pockets
 for(let y=24;y<H;y+=145)for(let x=24;x<W;x+=155){
  if(Math.abs(x-cx)<roadNS/2+80||Math.abs(y-cy)<roadEW/2+80)continue;
  roundRect(g,x,y,90,68,9,"#a9c5ad","#8eaf98");
  g.fillStyle="#8eaf98";g.fillRect(x+9,y+9,18,12);g.fillRect(x+37,y+9,18,12);g.fillRect(x+9,y+31,18,12);
  g.beginPath();g.arc(x+75,y+52,10,0,Math.PI*2);g.fillStyle="#4e9b68";g.fill();
 }
 // sidewalks and asphalt
 g.fillStyle="#a6b5ae";g.fillRect(cx-roadNS/2-22,0,roadNS+44,H);g.fillRect(0,cy-roadEW/2-22,W,roadEW+44);
 g.fillStyle="#3d4850";g.fillRect(cx-roadNS/2,0,roadNS,H);g.fillRect(0,cy-roadEW/2,W,roadEW);
 // central divider
 g.fillStyle="#65737a";g.fillRect(cx-5,0,10,H);g.fillRect(0,cy-5,W,10);
 // lane separators
 g.strokeStyle="#e9e7d8";g.lineWidth=2;g.setLineDash([18,15]);g.beginPath();
 for(let i=1;i<sim.params.lanesNS;i++){let x=cx-roadNS/2+9+i*lane;g.moveTo(x,0);g.lineTo(x,cy-roadEW/2-28);g.moveTo(x,cy+roadEW/2+28);g.lineTo(x,H);}
 for(let i=1;i<sim.params.lanesEW;i++){let y=cy-roadEW/2+9+i*lane;g.moveTo(0,y);g.lineTo(cx-roadNS/2-28,y);g.moveTo(cx+roadNS/2+28,y);g.lineTo(W,y);}
 g.stroke();g.setLineDash([]);
 // zebra crossings on all four approaches
 g.fillStyle="#f4f4e9";
 for(let i=0;i<9;i++){
  let off=-roadNS/2+8+i*(roadNS-16)/9;
  g.fillRect(cx+off,cy-roadEW/2-18,Math.max(4,(roadNS-16)/18),11);
  g.fillRect(cx+off,cy+roadEW/2+7,Math.max(4,(roadNS-16)/18),11);
  let offY=-roadEW/2+8+i*(roadEW-16)/9;
  g.fillRect(cx-roadNS/2-18,cy+offY,11,Math.max(4,(roadEW-16)/18));
  g.fillRect(cx+roadNS/2+7,cy+offY,11,Math.max(4,(roadEW-16)/18));
 }
 // stop lines
 g.strokeStyle="#fff";g.lineWidth=4;g.beginPath();
 g.moveTo(cx-roadNS/2+5,cy-roadEW/2-30);g.lineTo(cx-8,cy-roadEW/2-30);
 g.moveTo(cx+8,cy+roadEW/2+30);g.lineTo(cx+roadNS/2-5,cy+roadEW/2+30);
 g.moveTo(cx-roadNS/2-30,cy-roadEW/2+5);g.lineTo(cx-roadNS/2-30,cy+roadEW/2-5);
 g.moveTo(cx+roadNS/2+30,cy-roadEW/2+5);g.lineTo(cx+roadNS/2+30,cy+roadEW/2-5);g.stroke();
 // queue vehicles, each approach and its own lane count
 const queues=sim.queues;
 ["N","S","E","W"].forEach(dir=>{
  const list=queues[dir],isNS=dir==="N"||dir==="S",lanes=isNS?sim.params.lanesNS:sim.params.lanesEW;
  list.slice(0,Math.min(18,lanes*5)).forEach((car,i)=>{
   const li=i%lanes,pos=Math.floor(i/lanes)+1;
   let x,y,angle=0;
   if(dir==="N"){x=cx-roadNS/4+(li-(lanes-1)/2)*lane;y=cy-roadEW/2-50-pos*42;}
   if(dir==="S"){x=cx+roadNS/4+(li-(lanes-1)/2)*lane;y=cy+roadEW/2+50+pos*42;angle=Math.PI;}
   if(dir==="W"){x=cx-roadNS/2-50-pos*42;y=cy+roadEW/4+(li-(lanes-1)/2)*lane;angle=-Math.PI/2;}
   if(dir==="E"){x=cx+roadNS/2+50+pos*42;y=cy-roadEW/4+(li-(lanes-1)/2)*lane;angle=Math.PI/2;}
   drawCar(g,x,y,angle,car.bus);
  });
 });
 // moving traffic through the junction, including turning paths
 sim.state.moving.forEach(car=>{const p=movingPoint(car,W,H,cx,cy,roadNS,roadEW);drawCar(g,p.x,p.y,p.angle,car.bus);});
 // traffic lights
 signal(g,cx-roadNS/2-35,cy-roadEW/2-40,"NS");signal(g,cx+roadNS/2+35,cy+roadEW/2+40,"NS");
 signal(g,cx-roadNS/2-35,cy+roadEW/2+40,"EW");signal(g,cx+roadNS/2+35,cy-roadEW/2-40,"EW");
 // pedestrian signals and people
 const walking=sim.state.stage==="walk";
 [[cx-roadNS/2-31,cy-roadEW/2-2],[cx+roadNS/2+31,cy+roadEW/2+2],[cx-roadNS/2-2,cy+roadEW/2+31],[cx+roadNS/2+2,cy-roadEW/2-31]].forEach(([x,y])=>{
  roundRect(g,x-8,y-9,16,19,4,"#1a2429");
  g.beginPath();g.arc(x,y-3,3,0,Math.PI*2);g.fillStyle=walking?"#36dc8c":"#ed5555";g.fill();
 });
 if(walking){for(let i=0;i<Math.min(10,sim.state.pedestrianWaiting);i++){drawPerson(g,cx-roadNS/2-14,cy-25-i*12,.85);drawPerson(g,cx+roadNS/2+14,cy+25+i*12,.85);}}
 // compass and road labels
 g.fillStyle="#1c3035";g.font="bold 16px Arial";g.fillText("СЕВЕР",cx+roadNS/2+45,26);g.fillText("ЮГ",cx+roadNS/2+45,H-22);
 g.font="bold 12px Arial";g.fillText("N · "+queues.N.length,16,24);g.fillText("S · "+queues.S.length,16,H-18);g.fillText("W · "+queues.W.length,W-92,24);g.fillText("E · "+queues.E.length,W-92,H-18);
 // phase banner
 roundRect(g,cx-110,cy-20,220,40,12,"#13242bdc","#ffffff55");
 g.fillStyle="#fff";g.font="bold 14px Arial";g.textAlign="center";g.fillText(words[lang][sim.state.stage==="walk"?"phasePed":sim.state.stage==="yellow"?"phaseYellow":sim.state.stage==="allred"?"phaseRed":sim.state.phase==="NS"?"phaseNS":"phaseEW"],cx,cy+5);g.textAlign="left";
}
function compare(){
 compared=true;
 const base=params(),fixed=AlmatyTrafficSim.createSim({...base,mode:"fixed"}).run(),adaptive=AlmatyTrafficSim.createSim({...base,mode:"adaptive"}).run();
 const rows=[["arrived","arrivedCol",0,false],["departed","departedCol",0,true],["avgWaitAll","waitCol",1,false],["avgQueueTotal","queueCol",1,false],["maxQueueTotal","maxQueueCol",0,false],["pedestriansServed","pedCol",0,true],["throughputPerHour","throughputCol",0,true]];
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
$("speed").addEventListener("input",updateLabels);
$("start").addEventListener("click",start);$("reset").addEventListener("click",reset);$("compare").addEventListener("click",compare);
document.querySelectorAll("[data-alx-lang]").forEach(b=>b.addEventListener("click",()=>setLanguage(b.dataset.alxLang)));
reset();setLanguage("ru");
window.__alxTrafficSim={get sim(){return sim;},reset,compare};
})();