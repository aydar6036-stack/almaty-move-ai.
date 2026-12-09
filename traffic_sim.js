(function(global){
"use strict";
function createSim(options){
 const params=Object.assign({mode:"fixed",flowNS:600,flowEW:200,lanesNS:1,lanesEW:1,greenSec:30,yellowSec:3,seed:1,durationSec:3600,speed:40},options||{});
 let randomState=(params.seed>>>0)||1;
 const random=()=>{randomState^=randomState<<13;randomState^=randomState>>>17;randomState^=randomState<<5;return (randomState>>>0)/4294967296;};
 const state={t:0,phase:"NS",stage:"green",stageTime:0,greenDuration:params.greenSec,arrived:0,departed:0,waitTotal:0,waitSamples:0,maxQueue:0,maxQueueTotal:0,queueTotal:0,queueSamples:0,queues:{N:[],S:[],W:[],E:[]},moving:[],arrivalAcc:{N:0,S:0,W:0,E:0},serviceAcc:{NS:0,EW:0},stops:0};
 const all=()=>Object.values(state.queues);
 const qNS=()=>state.queues.N.length+state.queues.S.length;
 const qEW=()=>state.queues.W.length+state.queues.E.length;
 function setGreenDuration(){
  if(params.mode==="fixed"){state.greenDuration=params.greenSec;return;}
  const own=state.phase==="NS"?qNS():qEW(),other=state.phase==="NS"?qEW():qNS();
  state.greenDuration=Math.max(10,Math.min(90,params.greenSec+(own-other)*.8));
 }
 function beginNextPhase(){state.phase=state.phase==="NS"?"EW":"NS";state.stage="green";state.stageTime=0;setGreenDuration();}
 function arrive(dir,rate){
  state.arrivalAcc[dir]+=Math.max(0,rate)/3600;
  while(state.arrivalAcc[dir]>=1){state.arrivalAcc[dir]-=1;const axis=(dir==="N"||dir==="S")?"NS":"EW";const stopped=state.phase!==axis||state.stage!=="green";const car={arrive:state.t,bus:random()<.12,stopped};if(stopped)state.stops++;state.queues[dir].push(car);state.arrived++;}
  if(random()<state.arrivalAcc[dir]){state.arrivalAcc[dir]=0;const axis=(dir==="N"||dir==="S")?"NS":"EW";const stopped=state.phase!==axis||state.stage!=="green";if(stopped)state.stops++;state.queues[dir].push({arrive:state.t,bus:random()<.12,stopped});state.arrived++;}
 }
 function serve(axis,lanes){
  if(state.stage!=="green"||state.phase!==axis)return;
  state.serviceAcc[axis]+=Math.max(1,lanes)*.48*2;
  const dirs=axis==="NS"?["N","S"]:["W","E"];
  let turn=state.t%2===0?0:1;
  while(state.serviceAcc[axis]>=1){
   let car=null;
   for(let k=0;k<2;k++){const dir=dirs[(turn+k)%2];if(state.queues[dir].length){car=state.queues[dir].shift();turn=(turn+k+1)%2;break;}}
   if(!car){state.serviceAcc[axis]=0;break;}
   state.serviceAcc[axis]-=1;
   if(!car.stopped){car.stopped=true;state.stops++;}
   state.moving.push({dir:dirs[(turn+1)%2],progress:0,remaining:Math.max(2,Math.round(12/Math.max(15,params.speed))),wait:state.t-car.arrive,bus:car.bus});
  }
 }
 function step(){
  if(state.t>=params.durationSec)return false;
  state.t++;
  arrive("N",params.flowNS);arrive("S",params.flowNS);arrive("W",params.flowEW);arrive("E",params.flowEW);
  state.stageTime++;
  if(state.stage==="green"&&state.stageTime>=state.greenDuration){state.stage="yellow";state.stageTime=0;}
  else if(state.stage==="yellow"&&state.stageTime>=params.yellowSec){beginNextPhase();}
  serve("NS",params.lanesNS);serve("EW",params.lanesEW);
  state.moving.forEach(v=>{v.progress+=1/Math.max(2,Math.round(12/Math.max(15,params.speed)));v.remaining--;});
  const done=state.moving.filter(v=>v.remaining<=0);
  done.forEach(v=>{state.departed++;state.waitTotal+=v.wait;state.waitSamples++;});
  state.moving=state.moving.filter(v=>v.remaining>0);
  const counts=all().map(q=>q.length),total=counts.reduce((a,b)=>a+b,0);
  state.maxQueue=Math.max(state.maxQueue,...counts);state.maxQueueTotal=Math.max(state.maxQueueTotal,total);
  state.queueTotal+=total;state.queueSamples++;
  return true;
 }
 function results(){
  const remaining=all().reduce((n,q)=>n+q.length,0);
  return {arrived:state.arrived,departed:state.departed,avgWaitAll:state.waitSamples?state.waitTotal/state.waitSamples:0,remaining,avgQueueTotal:state.queueSamples?state.queueTotal/state.queueSamples:0,maxQueue:state.maxQueue,maxQueueTotal:state.maxQueueTotal,throughputPerHour:state.t?state.departed/(state.t/3600):0,stops:state.stops};
 }
 function run(){while(step()){}return results();}
 return {params,state,step,run,results,get queues(){return state.queues;}};
}
global.AlmatyTrafficSim={createSim};
})(window);
