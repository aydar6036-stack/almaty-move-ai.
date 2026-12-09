(function(global){
"use strict";
function createSim(options){
 const p=Object.assign({mode:"fixed",flowNS:600,flowEW:300,lanesNS:2,lanesEW:2,greenSec:30,yellowSec:3,seed:17,durationSec:3600,speed:40},options||{});
 let seed=(p.seed>>>0)||1;
 const random=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;};
 const state={
  t:0,phase:"NS",stage:"green",stageTime:0,greenDuration:p.greenSec,
  arrived:0,departed:0,waitTotal:0,waitSamples:0,
  queues:{N:[],S:[],E:[],W:[]},moving:[],
  arrivalAcc:{N:0,S:0,E:0,W:0},serviceAcc:{N:0,S:0,E:0,W:0},
  maxQueue:0,maxQueueTotal:0,queueTotal:0,queueSamples:0,
  stops:0,nextVehicleId:1
 };
 const axes={NS:["N","S"],EW:["E","W"]};
 const queueFor=axis=>axes[axis].reduce((n,d)=>n+state.queues[d].length,0);
 const queueTotal=()=>Object.values(state.queues).reduce((n,q)=>n+q.length,0);
 const laneCount=axis=>axis==="NS"?Math.max(1,p.lanesNS):Math.max(1,p.lanesEW);
 function chooseGreenDuration(axis){
  if(p.mode!=="adaptive"){state.greenDuration=p.greenSec;return;}
  const own=queueFor(axis),other=queueFor(axis==="NS"?"EW":"NS");
  const adjustment=Math.max(-18,Math.min(35,(own-other)*0.09));
  state.greenDuration=Math.max(12,Math.min(75,p.greenSec+adjustment));
 }
 function addArrival(dir,rate){
  const acc=state.arrivalAcc[dir]+Math.max(0,rate)/3600;
  const whole=Math.floor(acc),fraction=acc-whole;
  const extra=random()<fraction?1:0;
  state.arrivalAcc[dir]=extra?0:fraction;
  const count=whole+extra;
  for(let i=0;i<count;i++){
   const stopped=state.phase!==((dir==="N"||dir==="S")?"NS":"EW")||state.stage!=="green";
   const axis=(dir==="N"||dir==="S")?"NS":"EW";
   const lane=state.queues[dir].length%laneCount(axis);
   state.queues[dir].push({id:state.nextVehicleId++,dir,lane,arrive:state.t,bus:random()<0.13,turn:random()<0.22?(random()<0.5?"left":"right"):"straight",stopped});
   state.arrived++;
   if(stopped)state.stops++;
  }
 }
 function beginAxis(axis){
  state.phase=axis;state.stage="green";state.stageTime=0;chooseGreenDuration(axis);
 }
 function afterAllRed(){
  if(state.phase==="NS"){beginAxis("EW");return;}
  beginAxis("NS");
 }
 function serveAxis(axis){
  if(state.phase!==axis||state.stage!=="green")return;
  const dirs=axes[axis],lanes=laneCount(axis);
  for(const dir of dirs){
   state.serviceAcc[dir]+=lanes*0.48;
   while(state.serviceAcc[dir]>=1 && state.queues[dir].length){
    const car=state.queues[dir].shift();state.serviceAcc[dir]-=1;
    if(!car.stopped){car.stopped=true;state.stops++;}
    const duration=Math.max(7,Math.round(13/(Math.max(15,p.speed)/40)));
    state.moving.push({id:car.id,dir,lane:car.lane,turn:car.turn,progress:0,duration,wait:state.t-car.arrive,bus:car.bus});
   }
   if(!state.queues[dir].length)state.serviceAcc[dir]=Math.min(state.serviceAcc[dir],0.95);
  }
 }
 function step(){
  if(state.t>=p.durationSec)return false;
  state.t++;
  addArrival("N",p.flowNS);addArrival("S",p.flowNS);
  addArrival("E",p.flowEW);addArrival("W",p.flowEW);
  state.stageTime++;
  if(state.stage==="green" && state.stageTime>=state.greenDuration){state.stage="yellow";state.stageTime=0;}
  else if(state.stage==="yellow" && state.stageTime>=p.yellowSec){state.stage="allred";state.stageTime=0;}
  else if(state.stage==="allred" && state.stageTime>=2){afterAllRed();}
  serveAxis("NS");serveAxis("EW");
  for(const car of state.moving)car.progress=Math.min(1,car.progress+1/car.duration);
  const completed=state.moving.filter(car=>car.progress>=1);
  for(const car of completed){state.departed++;state.waitTotal+=car.wait;state.waitSamples++;}
  state.moving=state.moving.filter(car=>car.progress<1);
  const q=Object.values(state.queues).map(list=>list.length),total=q.reduce((a,b)=>a+b,0);
  state.maxQueue=Math.max(state.maxQueue,...q);state.maxQueueTotal=Math.max(state.maxQueueTotal,total);
  state.queueTotal+=total;state.queueSamples++;
  return true;
 }
 function results(){
  const remaining=queueTotal();
  return {
   arrived:state.arrived,departed:state.departed,
   avgWaitAll:state.waitSamples?state.waitTotal/state.waitSamples:0,
   remaining,avgQueueTotal:state.queueSamples?state.queueTotal/state.queueSamples:0,
   maxQueue:state.maxQueue,maxQueueTotal:state.maxQueueTotal,
   throughputPerHour:state.t?state.departed/(state.t/3600):0,
   stops:state.stops
  };
 }
 function run(){while(step()){}return results();}
 return {params:p,state,step,run,results,get queues(){return state.queues;}};
}
global.AlmatyTrafficSim={createSim};
})(window);
