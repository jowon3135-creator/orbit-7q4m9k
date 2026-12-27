'use strict';
const $=s=>document.getElementById(s), stage=$('scene'), ctx=stage.getContext('2d'), gait=TravelerGait.create(128);
const clip=(v,a,b)=>Math.max(a,Math.min(v,b)), width=1920, watch=1280;
const scenes=['cairo','khan','giza'];
const held=new Set(),files=new Map();
const camel={left:1092,top:322,width:291,height:253,base:560};
const footprint={l:1136,r:1369,t:527,b:596};
const act=$('act'),encounter=GizaInteractions;
let nextGlow=0,glowFrame=0;
let fromMaze=new URLSearchParams(location.search).get('from')==='maze';
let place='giza',girl=false,hide=false,x=960,y=608,dir=1,stride=0,drag=null,moving=false,frame=0,last=0,loaded=false;
let timer,cycle=0,hero,bg,animal,cameraX=320,panX=320;
const block=()=>place==='giza', market=()=>place==='khan', alley=()=>place==='alley', hasLocals=()=>block()||market()||alley()||City.active(place),walkWidth=()=>withBay()?rank.edge:alley()||(City.indoor(place)&&!City.wide(place))?watch:width;
const modal=()=>document.querySelector('dialog[open]');
let riding=false;
const showing=()=>loaded&&!hide&&!modal()&&!riding;
function load(path){
 if(!files.has(path)){
  const img=new Image();
  img.src=path;
  files.set(path,img.decode().then(()=>img).catch(e=>{files.delete(path);throw e}));
 }
 return files.get(path);
}
const atlas='traveler.webp';
function trackStreet(){
 const ahead=withBay()&&!riding?clip((x-1430-rank.ext)/605,0,1):0;
 cameraX=clip(hide?panX:x-watch/2+280*ahead*ahead*(3-2*ahead),0,(riding?width:walkWidth())-watch)
}
function bounds(at){
 if(withBay()&&at>=1900)return 482-82*clip((at-1900-rank.ext)/200,0,1);
 if(City.wide(place))return 487;
 if(City.indoor(place))return 451;
 if(alley())return 474;
 const lateral=Math.abs(at-960);
 if(place==='cairo')return 491-13*clip((lateral-420)/160,0,1);
 if(place==='giza')return 480+clip((lateral-795)/100,0,1)*6;
 if(place==='khan')return 407+clip((lateral-158)/250,0,1)*36;
 return 430+clip((lateral-380)/112,0,1)*13+clip((lateral-600)/145,0,1)*12;
}
function bottom(at){
 if(withBay()&&at>=1890)return 676-144*clip((at-1890-rank.ext)/152,0,1);
 return place==='giza'?676-clip((Math.abs(at-960)-798)/86,0,1)*26:676}
function tell(t){$('notice').textContent=t;$('notice').classList.toggle('on',!!t)}
function stop(){
 held.clear();drag=null;moving=false;stride=0;gait.reset();last=0;
 if(frame)cancelAnimationFrame(frame);frame=0;paint();
}
function clearHint(){clearTimeout(timer);$('hint').style.opacity=0}
function portrait(){
 if(!hero)return;
 const c=document.querySelector('#swap canvas').getContext('2d');
 c.clearRect(0,0,78,78);c.drawImage(hero,16,girl?800:0,108,108,0,0,78,78);
}
function button(k,on){$(k).setAttribute('aria-pressed',String(on))}
function eyeLabel(){
 button('eye',hide);
 $('slash').style.display=hide?'':'none';
 $('eye').title=hide?'주인공 보이기':'배경만 보기';
 $('eye').setAttribute('aria-label',$('eye').title)
}
async function set(p){
 const id=++cycle,previous=place,returning=(alley()&&p==='khan')||(City.indoor(place)&&p==='cairo');
 stop();clearHint();loaded=false;place=p;Bazaar.updateCamera();
 encounter.clear();
 x=block()?(fromMaze?897:998):960;y=block()?(fromMaze?512:585):574;
 dir=block()?(fromMaze?4:2):0;panX=320;fromMaze=false;
 if(market()){x=returning?960:852;y=returning?575:548;dir=returning?0:6}
 if(alley()){x=640;y=567;dir=4;panX=0}
 if(City.active(p)){
  ({x,y,dir}=City.start(p,previous));panX=City.indoor(p)&&!City.wide(p)?0:320;
 }
 $('cairo').textContent=City.indoor(p)?'광장으로':'카이로 도심';
 document.querySelector('main').classList.toggle('inCity',City.active(p));
 const atDrop=withBay()&&!journey.onStage;
 if(atDrop){x=rank.drop(journey.via);y=journey.via?570:515;dir=6}
 trackStreet();eyeLabel();document.querySelector('main').classList.toggle('inAlley',alley());
 document.title='두근두근 세계여행 · '+(alley()?'칸 엘칼릴리 시장 · 등불 골목':City.title(p)||$(p).textContent);
 for(const k of scenes)button(k,p===k||(City.indoor(p)&&k==='cairo')||(alley()&&k==='khan'));
 $('khan').textContent=alley()?'시장으로':'칸 엘칼릴리 시장';
 $('khan').setAttribute('aria-label',alley()?'칸 엘칼릴리 시장으로 돌아가기':'칸 엘칼릴리 시장');
 $('statue').hidden=true;
 tell('');
 const time=setTimeout(()=>{if(id===cycle)tell('풍경을 준비하고 있어요.')},180);
 try{
  const crowdReady=StreetPeople.load(p,load);
  const [pic,player,camelPic,people,stall]=await Promise.all([load(alley()?'eg-khan-alley.webp':City.indoor(p)?City.image(p):p+'.png'),load(atlas),block()?load('camel.png'):null,hasLocals()?GizaPeople.loadSheets(load,p):null,market()?Khan.prepare(load):null]);
  if(id!==cycle)return;
  const sprites=await crowdReady;
  if(id!==cycle)return;
  const composed=await City.backdrop(p,pic);
  if(id!==cycle)return;
  if(withBay()&&!bay)bay=await rank.scenery(composed);
  if(id!==cycle)return;
  bg=composed;hero=player;
  GizaPeople.prepare(people||[]);
  StreetPeople.enter(p,sprites);
  if(City.active(p))City.prepare(p);
  if(stall)encounter.prepareMarket(stall,GizaPeople.list);
  if(alley())encounter.registerPeople(GizaPeople.list);
  if(camelPic){
   encounter.prepare(camelPic,camel,GizaPeople.list);animal=camelPic;
  }
  loaded=true;tell('');portrait();Bazaar.updateCamera();paint();
  
  if(journey){
   document.querySelector('.travelTitle').textContent=alley()?'등불 골목':City.title(p)||journey.title;
   journey.label=document.querySelector('.travelTitle').textContent;journey.room=p;
   parent.postMessage({type:'cai:ready',place:p},location.origin);
  }
  if((alley()||City.indoor(p)||returning)&&!encounter.reduced.matches)stage.animate([{opacity:.26},{opacity:1}],{duration:350,easing:'ease-out'});
  if(hasLocals()&&!returning&&$('alleyShoot').hidden){
   $('hint').textContent=City.active(p)?City.hint(p):alley()?'양쪽 등불에 다가가 두 무늬를 비추면 기념사진을 찍을 수 있어요.':market()?'왼쪽에는 기념품과 곡식 가게, 가운데에는 등불 골목, 오른쪽에는 공방이 있어요.':'화면을 밀어 말풍선이 있는 사람에게 다가가 보세요.';
   if(atDrop){
    const toward={cairo:'탈라트 하르브 광장',khan:'칸 엘칼릴리 시장',giza:'피라미드와 낙타'};
    const bus=journey.via==='bus',metro=journey.via==='metro';
    const right=metro&&place==='cairo'?'버스 · 택시':'택시 승차장';
    $('hint').textContent='← '+toward[place]+(bus?' · 지하철':metro||place==='giza'?'':place==='cairo'?' · 지하철 · 버스':' · 지하철')+'　｜　'+right+' →'
   }
   $('hint').style.opacity=1;
   if(journey&&!journey.onStage){
     window.addEventListener('cai:shown',()=>{if(id===cycle)timer=setTimeout(clearHint,5200)},{once:true})
   }else timer=setTimeout(clearHint,5200)
  }
 }catch(error){console.error(error);tell('장소 이름을 눌러 다시 불러오세요.');if(window.frameElement?.cairoTrip)parent.postMessage({type:'cai:failed'},location.origin)}
 finally{clearTimeout(time)}
}
// A separate small bronze fez sprite, centred over the rear view of the monument.
const tarboosh=[
 '.########.',
 '.#wwmmmd#.',
 '.#lhmmmd#.',
 '.#lhmmmd#.',
 '.#lhmmmd#.',
 '#dlhmmmdd#',
 '#ddmmmmdd#',
 '##########'
];
const bronze={'#':'#1f1b2a',d:'#332e3c',m:'#504856',h:'#786a69',l:'#645863',w:'#aa9080'};
// Paint the hat and its interaction mask from the same pixel rows.
// Keep the lower edge on the head when the height changes.
function statueLayer(c,mask=false){
 for(let j=0;j<tarboosh.length;j++){
  const row=tarboosh[j];
  for(let i=0;i<row.length;i++){
   const ink=bronze[row[i]];
   if(ink){c.fillStyle=mask?'#fff':ink;c.fillRect(954-Math.floor(row.length/2)+i,242-tarboosh.length+j,1,1)}
  }
 }
}

function shadow(px,py,rx,ry,colour){
 ctx.fillStyle=colour;ctx.beginPath();ctx.ellipse(px,py,rx,ry,0,0,Math.PI*2);ctx.fill()
}
function camelShadow(){
 shadow(1264,561,113,14,'#76382b26');shadow(1259,561,93,10,'#7033322e');
 for(const [u,v] of [[1180,558],[1218,561],[1284,557],[1326,560]]){
  shadow(u+7,v,22,5,'#86372340');shadow(u,v,14,3.5,'#58253566')
 }
}
function drawAnimal(){
 const {left,top,width:w,height:h}=camel;
 encounter.draw(ctx,'camel');
 ctx.drawImage(animal,left,top,w,h)
}
// Keep a soft trace of the traveller only on the part hidden by the camel.
const mask=document.createElement('canvas');
mask.width=136;mask.height=156;
const mc=mask.getContext('2d');
function behindAnimal(){
 if(x<camel.left-34||x>camel.left+camel.width+34)return;
 mc.save();mc.clearRect(0,0,136,156);
 mc.translate(68,148);if(dir>4)mc.scale(-1,1);
 gait.paint(mc,hero,girl,dir,stride,moving,126,144,3);
 mc.restore();
 mc.save();
 mc.globalCompositeOperation='source-in';
 mc.fillStyle='#ffefc4';mc.fillRect(0,0,136,156);
 mc.globalCompositeOperation='destination-over';
 mc.shadowColor='#452937';mc.shadowBlur=3;
 mc.drawImage(mask,0,0);mc.drawImage(mask,0,0);
 mc.restore();
 mc.save();mc.globalCompositeOperation='destination-in';
 mc.drawImage(animal,camel.left-x+68,camel.top-y+148,camel.width,camel.height);
 mc.restore();
 ctx.save();ctx.globalAlpha=.48;ctx.drawImage(mask,x-68,y-148);ctx.restore();
}
// Repaint idle highlights at 30 fps only while an encounter is visible.
const needsAmbientFrame=()=>encounter.animated||(block()&&!hide&&!encounter.reduced.matches);
function glowTick(now){
 glowFrame=0;
 if(!showing()||!needsAmbientFrame()||document.hidden)return;
 // Avoid repainting the streets behind an opaque train, bus or platform.
 if(journey?.rank?.covered()){scheduleGlow();return}
 if(!frame&&now>=nextGlow){nextGlow=now+(!encounter.active?66:33);paint()}
 scheduleGlow()
}
function scheduleGlow(){
 if(!glowFrame&&needsAmbientFrame()&&showing()&&!document.hidden)glowFrame=requestAnimationFrame(glowTick)
}
document.addEventListener('close',()=>{if(showing())paint()},true);
encounter.reduced.addEventListener('change',()=>paint());
function paint(){
 if(!loaded||riding)return;
 trackStreet();
 if((hasLocals()||alley())&&!hide)encounter.position(x,y,cameraX);
 else encounter.clear();
 scheduleGlow();
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(bg,-cameraX,0,withBay()?width:walkWidth(),720);
 if(withBay()&&cameraX+watch>1860)ctx.drawImage(bay,1860-cameraX,0);
 if(place==='cairo'){
  const offset=954-cameraX;
  ctx.save();ctx.translate(-cameraX,0);statueLayer(ctx);ctx.restore();
  $('statue').style.left=((offset-42)/12.8)+'%';
 }
 if(hide)return;
 ctx.save();ctx.translate(-cameraX,0);
 const crowd=!capturing&&StreetPeople.begin(ctx,cameraX);
 if(City.active(place)){City.draw(ctx);GizaPeople.shadows(ctx)}
 if(alley()){Bazaar.court(ctx);GizaPeople.shadows(ctx)}
 if(market()){Khan.draw(ctx);GizaPeople.shadows(ctx)}
 if(block()){encounter.draw(ctx,'pyramid');camelShadow();GizaPeople.shadows(ctx)}
 if(withBay()){rank.props(ctx,capturing?null:encounter.active);rank.guide(ctx,x,capturing?null:encounter.active,capturing)}
 if(crowd)StreetPeople.front(ctx,cameraX);
 if(capturing){
  GizaPeople.draw(ctx,()=>true);GizaPeople.mark(ctx);ctx.restore();return
 }
 if(withBay()&&y>=rank.dy)rank.host(ctx,x,encounter.active);
 shadow(x,y,39,9,block()?'#71383147':'#54223655');
 if(hasLocals()){GizaPeople.draw(ctx,o=>y>=o.y);if(block()&&y>=camel.base)drawAnimal()}
 ctx.save();ctx.translate(x,y);
 if(dir>4)ctx.scale(-1,1);
 gait.paint(ctx,hero,girl,dir,stride,moving,126,144,3);
 ctx.restore();
 if(hasLocals()){if(block()&&y<camel.base){drawAnimal();behindAnimal()}GizaPeople.draw(ctx,o=>y<o.y);GizaPeople.mark(ctx)}
 if(crowd)StreetPeople.speak(ctx,x,y);
 if(withBay()){
  if(y<rank.dy)rank.host(ctx,x,encounter.active);
  rank.vehicle(ctx,encounter.active,x)
 }
 ctx.restore();
}
// The animal's small footprint stops the player. Its neck and saddle can overlap.
const {l:L,r:R,t:T,b:B}=footprint;
function blocked(u,v){return block()&&u>L&&u<R&&v>T&&v<B}
function wake(){if(!frame)frame=requestAnimationFrame(step)}
function step(t){
 frame=0;
 if(!showing())return;
 const dt=last?clip((t-last)/1000,0,.05):1/60;last=t;
 const active=(a,b)=>Number(held.has('Arrow'+a)||held.has('Key'+b));
 let dx=active('Right','D')-active('Left','A'),dy=active('Down','S')-active('Up','W');
 if(drag&&drag.moved){dx=drag.a;dy=drag.b}
 const speed=240*dt;
 const length=Math.max(1,Math.hypot(dx,dy)),x0=x,y0=y;
 let nx=clip(x+speed*dx/length,60,walkWidth()-60),ny=clip(y+speed*dy/length,bounds(nx),bottom(nx));
 if(blocked(nx,ny)){
  if(x<=L||x>=R){
   nx=x<=L?L:R;
   if(!dy)ny=y+Math.sign(y<camel.base?-1:1)*speed*Math.min(1,Math.abs(dx));
  }else ny=y<=T?T:B;
 }
 if(hasLocals())for(const o of GizaPeople.list){
  if(Math.abs(nx-o.x)<44&&Math.abs(ny-o.y)<18){
   if(Math.abs(x-o.x)>=44){nx=o.x+Math.sign(x-o.x)*44;if(!dy)ny=y+Math.sign(y<o.y?-1:1)*speed*Math.abs(dx)}
   else ny=o.y+Math.sign(y-o.y)*18
  }
 }
 if(withBay()){
  for(const [u,v,rx,ry] of [[rank.dx,rank.dy,44,20],[rank.sx,rank.sy,28,23]]){
   if(Math.abs(nx-u)<rx&&Math.abs(ny-v)<ry){
    if(Math.abs(x-u)>=rx){
     nx=u+Math.sign(x-u)*rx;
     if(!dy)ny+=Math.sign(y<v?-1:1)*speed*Math.abs(dx)
    }else ny=v+Math.sign(y-v)*ry
   }
  }
 }
 x=nx;y=(withBay()||City.active(place))?clip(ny,Math.max(bounds(nx),withBay()?rank.walkLimit(nx):0),bottom(nx)):ny;
 const dist=Math.hypot(x-x0,y-y0);
 moving=dist>.01;
 if(moving){stride+=dist;dir=TravelerGait.face(dir,x-x0,y-y0)}
 paint();
 if(held.size||drag?.moved||moving)wake();else last=0;
}
function point(e){
 const r=stage.getBoundingClientRect();
 return {x:1280*(e.clientX-r.left)/r.width,y:720*(e.clientY-r.top)/r.height};
}
const stageHit=p=>StreetPeople.coversShop(p.x+cameraX,p.y)?'':withBay()&&rank.hit(p.x+cameraX,p.y,encounter.active)?encounter.active:City.active(place)?City.hit(p):Bazaar.hit(p);
let tapped='';
stage.onpointerdown=e=>{
 tapped='';
 if(riding||!loaded||drag||e.button!==0||!e.isPrimary)return;
 clearHint();
 const p=point(e);
 drag={id:e.pointerId,...p,moved:false,start:cameraX,target:stageHit(p)};stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 const p=point(e),u=p.x-drag.x,v=p.y-drag.y,d=Math.hypot(u,v);
 if(hide){panX=clip(drag.start-u,0,walkWidth()-watch);paint();return}
 if(d>12||drag.moved){drag.moved=true;drag.a=d<8?0:u/Math.max(56,d);drag.b=d<8?0:v/Math.max(56,d);wake()}
};
stage.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const tap=drag.target&&!drag.moved&&drag.target===stageHit(point(e));
 drag=null;
 // A touch drag can suppress the next synthetic click on the canvas.
 // For the alley and its entrance, activate once on a matching release.
 if(tap&&(['cab','bassem','metro','bus','mounir'].includes(encounter.active)||City.active(place)||alley()||encounter.active==='arch')){
  tapped='';
  if(showing())encounter.button.click();
  return
 }
 tapped=tap?encounter.active:'';wake();
};
stage.onclick=()=>{
 const id=tapped;tapped='';
 if(showing()&&id&&id===encounter.active)encounter.button.click()
};
stage.onlostpointercapture=stage.onpointercancel=e=>{if(drag?.id===e.pointerId)stop()};
attachWalkPad(stage,id=>drag?.id===id&&showing());
const arrows=/^(Arrow(Up|Down|Left|Right)|Key[ASDW])$/;
window.addEventListener('keydown',e=>{
 if(!showing())return;
 if(e.code==='KeyP'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!$('alleyShoot').hidden){
  e.preventDefault();$('alleyShoot').click();return
 }
 if(encounter.active==='camel'&&e.code==='KeyR'&&!e.repeat){e.preventDefault();beginRide();return}
 if(encounter.active==='camel'&&e.code==='KeyI'&&!e.repeat){e.preventDefault();inspectCamel();return}
 if(encounter.active&&['Space','Enter'].includes(e.code)&&!e.repeat){
  if(e.target.matches('button:focus-visible,a:focus-visible')&&e.target!==encounter.button)return;
  e.preventDefault();encounter.button.click();return
 }
 if(!arrows.test(e.code))return;
 if(document.activeElement.matches('button,a'))document.activeElement.blur();
 e.preventDefault();clearHint();held.add(e.code);wake();
});
window.addEventListener('keyup',e=>{held.delete(e.code);if(!riding&&arrows.test(e.code))wake()});
window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
for(const p of scenes)$(p).onclick=()=>{clearHint();hide=false;set(p)};
function toggle(visible){
 stop();clearHint();panX=cameraX;hide=!visible;eyeLabel();Bazaar.updateCamera();paint()
}
$('swap').onclick=()=>{girl=!girl;toggle(true);portrait()};
$('eye').onclick=()=>toggle(hide);
$('full').hidden=!document.fullscreenEnabled;
$('full').onclick=async()=>{try{const owner=journey?.rank?parent.document:document;
 if(owner.fullscreenElement)await owner.exitFullscreen();else await owner.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
function dialogFor(pop,close){
 close.onclick=()=>pop.close();
 let tap;
 function outside(e){const r=pop.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
 pop.onpointerdown=e=>tap=e.isPrimary&&outside(e)?e:null;
 pop.onpointerup=e=>{if(tap&&e.pointerId===tap.pointerId&&outside(e)&&Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)<8)pop.close();tap=null};
 pop.onpointercancel=()=>tap=null;
 return ()=>{if(modal())return;stop();clearHint();pop.showModal()}
}
const openMonument=dialogFor($('photos'),$('done'));
$('statue').onclick=()=>{if(place!=='cairo'||encounter.active!=='monument'||!showing())return;openMonument();GizaPhoto.warmMarket('monument')};
$('monumentShoot').onclick=()=>{if($('photos').open)GizaPhoto.marketPhotos(['monument'])};
const inspectCamel=dialogFor($('camelInfo'),$('doneCamel'));
act.onclick=()=>{if(showing()&&encounter.active==='camel')inspectCamel()};
$('explore').onclick=e=>{if(!showing()||encounter.active!=='pyramid'){e.preventDefault();return}stop();clearHint()};
window.addEventListener('pageshow',()=>paint());
GizaPeople.bind();City.bind();
Khan.bind();Bazaar.bind();Shop.bind();Grain.bind();
const journey=window.frameElement?.cairoTrip;
 if(journey){
  journey.stopWalking=stop;journey.collection=()=>({data:GizaPhoto.session.get(girl?'girl':'boy'),save:()=>GizaPhoto.session.save(girl?'girl':'boy'),items:Shop.collected()});girl=journey.girl;document.body.classList.add('fromAirport');
  const title=document.createElement('div');title.className='tool travelTitle';
  title.textContent=journey.title;document.querySelector('main header').prepend(title)
 }
 // A bay is an extension of its main street only. Rooms, alleys and
 // activities retain their original walking bounds and camera.
 const rank=journey?.rank;
 const withBay=()=>!!rank&&scenes.includes(place);
 let bay=null,capturing=false;
 const bayTarget=(u,v)=>withBay()?rank.target(u,v):'';
 function bayCapture(){
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;
  try{
   capturing=true;paint();
   canvas.getContext('2d').drawImage(stage,0,0)
  }finally{capturing=false;paint()}
  return canvas
 }
 if(rank){
  const action=$('cabAction');
  action.onclick=()=>{
   if(!showing()||!withBay())return;
   const id=bayTarget(x,y);
   if(!id||id!==encounter.active)return;
   stop();clearHint();rank.use(id,x,y,dir,cameraX,bayCapture)
  }
 }
 const initialPlace=journey?.place||new URLSearchParams(location.search).get('place');
set(City.active(initialPlace)||['alley','khan'].includes(initialPlace)?initialPlace:'giza');
