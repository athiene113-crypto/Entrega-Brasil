const saveKey='entrega-brasil-save-v1';
const defaults={money:0,score:0,jobs:0,upgrades:{speed:1,tank:1,tips:1}};
let state=JSON.parse(localStorage.getItem(saveKey)||'null')||structuredClone(defaults);

const $=s=>document.querySelector(s); const map=$('#map');
let player={x:12,y:82}; let target={x:75,y:28}; let keys={}; let active=false;
let time=60,fuel=100,frameId=0,last=0,reward=25;

function save(){localStorage.setItem(saveKey,JSON.stringify(state)); updateUI();}
function updateUI(){
  $('#score').textContent=state.score; $('#money').textContent=state.money;
  $('#jobsDone').textContent=state.jobs+' concluídas';
  ['speed','tank','tips'].forEach(k=>{ $('#'+k+'Lv').textContent=state.upgrades[k]; $('#'+k+'Cost').textContent='R$ '+(100*state.upgrades[k]); });
}
function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); $('#'+id).classList.add('active');document.querySelectorAll('.bottomNav button').forEach(b=>b.classList.toggle('active',b.dataset.screen===id));}
function toast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(el.timer);el.timer=setTimeout(()=>el.classList.remove('show'),1800);}

function placeEntities(){
  $('#rider').style.left=player.x+'%'; $('#rider').style.top=player.y+'%';
  $('#destination').style.left=target.x+'%'; $('#destination').style.top=target.y+'%';
}
function newTarget(){
  const spots=[[78,24],[26,84],[84,76],[46,39],[12,32],[68,52]];
  const p=spots[Math.floor(Math.random()*spots.length)]; target={x:p[0],y:p[1]}; reward=20+Math.floor(Math.random()*31)+state.upgrades.tips*3;
  $('#reward').textContent='R$ '+reward; $('#missionText').textContent='Vá ao ponto marcado'; placeEntities();
}
function startGame(){
  showScreen('game'); active=true; time=60; fuel=100; player={x:12,y:82}; newTarget(); placeEntities();
  $('#timer').textContent=time; $('#fuel').textContent=fuel; last=performance.now(); cancelAnimationFrame(frameId); frameId=requestAnimationFrame(loop);
}
function loop(now){
  if(!active)return;
  const dt=Math.min((now-last)/1000,.04);last=now; time-=dt;
  let dx=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0); let dy=(keys.ArrowDown||keys.s?1:0)-(keys.ArrowUp||keys.w?1:0);
  const len=Math.hypot(dx,dy)||1; const speed=(1.1+state.upgrades.speed*.28)*dt;
  if(dx||dy){player.x+=dx/len*speed*100/10;player.y+=dy/len*speed*100/10;fuel-=dt*(1.05-state.upgrades.tank*.08);}
  player.x=Math.max(3,Math.min(97,player.x));player.y=Math.max(3,Math.min(97,player.y));
  placeEntities();$('#timer').textContent=Math.max(0,Math.ceil(time));$('#fuel').textContent=Math.max(0,Math.ceil(fuel));
  if(Math.hypot(player.x-target.x,player.y-target.y)<6){finishDelivery();}
  if(time<=0||fuel<=0){endGame('Expediente encerrado');return;}frameId=requestAnimationFrame(loop);
}
function finishDelivery(){
  active=false; state.money+=reward; state.score+=50+state.upgrades.tips*5; state.jobs++;save();
  toast('Entrega concluída! +R$ '+reward);setTimeout(()=>{if(confirm('Nova entrega?'))startGame();else showScreen('menu');},500);
}
function endGame(text){active=false;cancelAnimationFrame(frameId);toast(text+' • '+state.jobs+' entregas');setTimeout(()=>showScreen('menu'),700);}

addEventListener('keydown',e=>{keys[e.key]=true});addEventListener('keyup',e=>{keys[e.key]=false});
let touch={dx:0,dy:0};
map.addEventListener('touchstart',e=>{e.preventActive&&e.preventActive();}, {passive:false});
map.addEventListener('touchmove',e=>{e.preventDefault();const t=e.touches[0],r=map.getBoundingClientRect();player.x=(t.clientX-r.left)/r.width*100;player.y=(t.clientY-r.top)/r.height*100;placeEntities();},{passive:false});

$('#playBtn').onclick=startGame; $('#exitBtn').onclick=()=>endGame('Você encerrou o turno'); $('#homeBtn').onclick=()=>showScreen('menu');
document.querySelectorAll('.bottomNav button').forEach(b=>b.onclick=()=>{if(active)return;showScreen(b.dataset.screen)});
document.querySelectorAll('.upgrade').forEach(b=>b.onclick=()=>{const k=b.dataset.upgrade,lv=state.upgrades[k],cost=100*lv;if(state.money<cost){toast('Você precisa de R$ '+cost);return;}state.money-=cost;state.upgrades[k]++;save();toast('Melhoria instalada!');});
document.querySelectorAll('.service').forEach(b=>b.onclick=()=>{document.querySelectorAll('.service').forEach(x=>x.classList.remove('active'));b.classList.add('active');});
updateUI();placeEntities();
