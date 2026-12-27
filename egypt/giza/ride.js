'use strict';
const Ride=(()=>{
 const main=document.querySelector('main'),rest=$('rest'), c=ctx;
 const {mix,ramp}=Rider;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const keysLeft=['ArrowLeft','KeyA'], keysRight=['ArrowRight','KeyD'];
 let mode='field',paused=false,run=null,stamp=0,anim=0,elapsed=0,entry=0,approach=0,swipe=null;
 let fx=null,muted=false,sink=null,sand=null,nextStep=0;
 const duration=5.35;
 function unlock(){
  if(muted)return;
  try{
   if(!fx){
    fx=new AudioContext();sink=fx.createGain();sink.gain.value=.31;sink.connect(fx.destination);
    sand=fx.createBuffer(1,Math.floor(fx.sampleRate*.17),fx.sampleRate);
    const a=sand.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   }
   if(fx.state==='suspended')fx.resume().catch(()=>{})
  }catch{fx=null}
 }
 function tick(hz,amp=.12,d=.07,final=hz*.8,noise=false){
  if(!fx||muted||fx.state!=='running')return;
  const t=fx.currentTime,g=fx.createGain(),o=noise?fx.createBufferSource():fx.createOscillator();
  if(noise){
   o.buffer=sand;const filter=fx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=hz;o.connect(filter);filter.connect(g)
  }else{o.type='sine';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(final,t+d);o.connect(g)}
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(amp,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);g.connect(sink);o.start();o.stop(t+d)
 }
 function stepSound(){tick(145,.16,.095,68);tick(1900,.2,.1,0,true)}
 function shutter(){
  tick(1850,.33,.053,0,true);tick(390,.16,.055,142);
  setTimeout(()=>{tick(2800,.22,.064,0,true);tick(660,.10,.092,330)},83)
 }
 function show(id,value){$(id).hidden=!value}
 function schedule(){
  if(!anim&&riding&&!paused)anim=requestAnimationFrame(loop)
 }
 function phase(p){
  mode=p;elapsed=0;stamp=0;swipe=null;
  main.classList.toggle('active',riding);show('ride',riding);
  show('skip',p==='mount'||p==='down');
  show('hud',['ready','run','count'].includes(p));
  show('controls',p==='run'||p==='count');
  show('ready',p==='ready');show('finish',p==='finish');show('feedback',false);
  $('scene').setAttribute('aria-label',p==='field'?'화면을 누른 채 밀거나 방향키로 걸어요.':'왼쪽과 오른쪽으로 바위를 피해요.');
  if(riding){paintRide();if(!['ready','finish','load'].includes(p))schedule()}
 }
 function newCourse(){
  const rocks=GizaCourse.rocks.map(item=>({...item}));
  run={rocks,end:GizaCourse.length,lane:0,goal:0,lean:0,distance:0,hits:0,saved:0,index:0,slow:0,jolt:0,burst:0,lastHit:false,idle:true};
  nextStep=0;
  $('slider').classList.toggle('girl',girl);status();
 }
 function status(){
  const p=Math.min(100,run.distance/run.end*100)+'%';
  $('sandbar').style.width=p;$('slider').style.left=p;
  const value=run.saved+' / '+run.rocks.length;
  if($('cleared').textContent!==value)$('cleared').textContent=value
 }
 // Only the short, scripted boarding sequence may align the traveller
 // with the left side of the saddle. No world tap sets a destination.
 let route=[];
function clearLine(a,b){
 if(!block())return true;
 let lo=0,hi=1;
 for(const [axis,mn,mx] of [['x',L,R],['y',T,B]]){
  const v=b[axis]-a[axis];
  if(!v){if(a[axis]<=mn||a[axis]>=mx)return true;continue}
  const t1=(mn-a[axis])/v,t2=(mx-a[axis])/v;
  lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));
 }
 return lo>=hi-1e-6;
}
function lineUpForSaddle(){
 const p={x:1119,y:602};
 if(clearLine({x,y},p)){route=[p];return}
 // Only one convex obstacle, so a shortest route needs at most two corners.
 const corners=[{x:L-3,y:T-3},{x:R+3,y:T-3},{x:R+3,y:B+3},{x:L-3,y:B+3}];
 let shortest=Infinity;
 function tryRoute(list){
  let dist=0,prev={x,y};
  for(const pt of list){
   if(!clearLine(prev,pt))return;
   dist+=Math.hypot(pt.x-prev.x,pt.y-prev.y);prev=pt;
  }
  if(dist<shortest){shortest=dist;route=list}
 }
 route=[];
 for(const a of corners){tryRoute([a,p]);for(const b of corners)if(a!==b)tryRoute([a,b,p])}
}
 async function begin(){
  if(riding||!showing()||encounter.active!=='camel'||place!=='giza')return;
  unlock();clearHint();stop();encounter.clear();riding=true;
  $('mount').blur();phase('load');
  const pending=setTimeout(()=>tell('사막길을 준비하고 있어요.'),230);
  try{await Desert.prepare()}catch(err){
   console.error(err);exit();tell('풍경을 불러오지 못했어요. 낙타 타기를 다시 눌러 주세요.');return
  }finally{clearTimeout(pending)}
  tell('');newCourse();gait.reset();lineUpForSaddle();approach=0;
  phase('approach')
 }
 function walkIn(dt){
  const p=route[0];
  if(!p){entry=cameraX;gait.reset();phase('mount');return}
  const d=Math.hypot(p.x-x,p.y-y),m=Math.min(1,dt*248/Math.max(d,.0001));
  dir=TravelerGait.face(dir,p.x-x,p.y-y);
  x+=(p.x-x)*m;y+=(p.y-y)*m;stride+=m*d;approach+=m*d;
  if(d<=dt*248+.01)route.shift();
  trackStreet()
 }
 function sideWorld(xc,floor,z,t,reverse){
  c.save();c.imageSmoothingQuality='high';c.translate(xc,floor);c.scale(z,z);
  c.drawImage(bg,-1256,-560,1920,720);c.translate(-1256,-560);GizaPeople.behind(c);
  c.restore();Rider.side(xc,floor,z,t,reverse);
 }
 function sceneMount(){
  const down=mode==='down',time=down?duration-elapsed:elapsed;
  const f=ramp(time,0,1.9),z=mix(1,reduced?1.21:1.55,f);
  sideWorld(mix(1256-entry,640,f),mix(560,580,f),z,elapsed,down);
  if(!down)fade(ramp(elapsed,5.13,duration))
 }
 function fade(a){if(a<=0)return;c.save();c.globalAlpha=a;c.fillStyle='#ffebba';c.fillRect(0,0,1280,720);c.restore()}
 function paintRide(){
  if(mode==='field'||mode==='load')return;
  c.save();c.imageSmoothingQuality='high';
  if(mode==='approach'){
   c.drawImage(bg,-cameraX,0,width,720);
   c.save();c.translate(-cameraX,0);GizaPeople.behind(c);camelShadow();shadow(x,y,39,9,'#71383147');
   if(y>=camel.base)c.drawImage(animal,camel.left,camel.top,camel.width,camel.height);
   c.save();c.translate(x,y);if(dir>4)c.scale(-1,1);gait.paint(c,hero,girl,dir,stride,true,126,144,3);c.restore();
   if(y<camel.base)c.drawImage(animal,camel.left,camel.top,camel.width,camel.height);
   c.restore()
  }else if(mode==='mount'||mode==='down')sceneMount();
  else if(mode==='finish'){
   c.drawImage(bg,-350,0,1920,720);Rider.side(365,575,1.39,5.35);
  }else{
   Desert.paint(run);
   if(mode==='count'){
    const n=3-Math.floor(elapsed/.67),f=(elapsed%.67)/.67;
    c.save();c.translate(640,306);c.scale(1+.2*(1-f),1+.2*(1-f));c.textAlign='center';c.font='105px Jua';c.lineJoin='round';
    c.lineWidth=14;c.strokeStyle='#472a27';c.strokeText(String(n),0,0);c.fillStyle='#ffe591';c.fillText(String(n),0,0);c.restore()
   }
   if(mode==='coast')fade(ramp(elapsed,.42,.91));
  }
  c.restore()
 }
 function flash(text,hit=false){
  const el=$('feedback');el.textContent=text;el.classList.toggle('hit',hit);el.hidden=true;void el.offsetWidth;el.hidden=false;
 }
 function motion(dt){
  const r=run;
  r.slow=Math.max(0,r.slow-dt);r.burst=Math.max(0,r.burst-dt*1.28);
  r.jolt=r.slow>.44&&!reduced?Math.sin((.88-r.slow)*Math.PI*7)*r.slow:0;
  const before=r.lane;
  r.lane+=clip(r.goal-r.lane,-dt*4.8,dt*4.8);
  r.lean=mix(r.lean,clip((r.lane-before)/Math.max(.001,dt*4.8),-1,1),Math.min(1,dt*12));
  r.distance+=dt*(1-r.slow*.78);
  const footfall=CamelRun.step(r.distance);
  if(footfall>=nextStep){stepSound();nextStep=footfall+1}
  const o=r.rocks[r.index];
  if(o&&r.distance>=o.at){
   o.hit=Math.abs(r.lane-o.lane)<.44;r.index++;
   if(o.hit){r.slow=.88;r.hits++;tick(106,.32,.2,49);tick(880,.52,.16,0,true);flash('잠깐 느려져요',true)}
   else{r.saved++;tick(885,.136,.135,1380);flash(['잘 피했어요!','가뿐하게 통과!','멋져요!'][r.saved%3])}
   r.burst=1;r.lastHit=o.hit;
  }
  if($('feedback').hidden===false&&r.burst<=0&&elapsed>1)$('feedback').hidden=true;
  status();
  if(r.distance>=r.end)phase('coast')
 }
 function loop(now){
  anim=0;if(paused||!riding)return;
  const dt=stamp?clip((now-stamp)/1000,0,.066):0;stamp=now;
  const was=elapsed;elapsed+=dt;
  if(mode==='approach')walkIn(dt);
  else if(mode==='mount'||mode==='down'){
   for(const at of [.69,1.26,2.62,3.52,4.25,4.91])if(was<at&&at<=elapsed)stepSound();
   if(elapsed>=duration){if(mode==='mount')phase('ready');else exit();return}
  }else if(mode==='count'){
   if(Math.floor(was/.67)<Math.floor(elapsed/.67))tick(530,.14,.082);
   if(elapsed>=2.01){run.idle=false;phase('run');tick(710,.16,.17,1050);flash('출발!');return}
  }else if(mode==='run')motion(dt);
  else if(mode==='coast'){
   run.distance=run.end+.68*ramp(elapsed,0,.9);
   if(elapsed>=.92){finish();return}
  }else return;
  paintRide();schedule()
 }
 function finish(){
  window.frameElement?.cairoTrip?.complete?.('camel');
  GizaPhoto.reset();
  $('record').textContent='바위 '+run.rocks.length+'개 중 '+run.saved+'개를 피했어요.';
  tick(840,.18,.32,1660);phase('finish')
 }
 function steer(sign){
  if(paused||!['count','run'].includes(mode))return;
  const el=$(sign<0?'left':'right');
  el.classList.add('pushed');clearTimeout(el.revert);el.revert=setTimeout(()=>el.classList.remove('pushed'),145);
  const d=clip(run.goal+sign,-1,1);
  if(d!==run.goal){run.goal=d;tick(510,.09,.09,240)}
 }
 function start(){
  if(mode!=='ready')return;
  GizaPhoto.preload();
  unlock();document.activeElement.blur();tick(530,.14,.082);
  phase('count')
 }
 function skip(){
  if(mode==='mount'){phase('ready');return}
  if(mode==='down')exit()
 }
 function exit(){
  cancelAnimationFrame(anim);anim=0;paused=false;swipe=null;
  if(rest.open)rest.close();
  riding=false;phase('field');
  x=1119;y=602;dir=2;gait.reset();stop();paint()
 }
 function dismount(){
  entry=479;gait.reset();phase('down')
 }
 function pause(){
  if(paused||!['count','ready','run'].includes(mode))return;
  paused=true;cancelAnimationFrame(anim);anim=0;stamp=0;swipe=null;rest.showModal()
 }
 function unpause(){
  if(!paused)return;
  paused=false;if(rest.open)rest.close();stamp=0;schedule();
 }
 function restart(){
  if(rest.open)rest.close();
  paused=false;newCourse();phase('ready')
 }
 function key(e){
  if(!riding||paused||modal())return;
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}
  if(e.repeat)return;
  if(['Enter','Space'].includes(e.code)&&(!e.target.matches('button')||!e.target.matches(':focus-visible'))){
   e.preventDefault();if(mode==='ready')start();else if(mode==='mount'||mode==='down')skip();else if(mode==='run')pause();return;
  }
  const s=keysLeft.includes(e.code)?-1:keysRight.includes(e.code)?1:0;
  if(s){e.preventDefault();steer(s)}
 }
 for(const [id,s] of [['left',-1],['right',1]]){
  $(id).onpointerdown=e=>{if(e.button===0){e.preventDefault();steer(s)}};
  $(id).onclick=e=>{if(e.detail===0)steer(s)}
 }
 stage.addEventListener('pointerdown',e=>{
  if(!riding||paused||!['count','run'].includes(mode)||!e.isPrimary||e.button!==0)return;
  swipe={id:e.pointerId,x:point(e).x};stage.setPointerCapture(e.pointerId)
 });
 stage.addEventListener('pointermove',e=>{
  if(!swipe||e.pointerId!==swipe.id)return;
  const u=point(e).x;
  if(Math.abs(u-swipe.x)>78){steer(Math.sign(u-swipe.x));swipe.x=u}
 });
 stage.addEventListener('pointerup',e=>{
  if(!swipe||e.pointerId!==swipe.id)return;
  swipe=null;
 });
 stage.addEventListener('pointercancel',()=>swipe=null);
 window.addEventListener('keydown',key);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('blur',pause);
 $('mount').onclick=begin;$('skip').onclick=skip;$('start').onclick=start;
 $('pause').onclick=pause;$('resume').onclick=unpause;$('restart').onclick=restart;
 $('quit').onclick=()=>{paused=false;rest.close();dismount()};
 $('shoot').onclick=()=>{unlock();GizaPhoto.take(shutter)};
 $('again').onclick=restart;$('out').onclick=dismount;
 $('sound').onclick=()=>{
  muted=!muted;if(sink)sink.gain.value=muted?0:.31;
  $('sound').classList.toggle('silent',muted);$('sound').setAttribute('aria-label',muted?'효과음 켜기':'효과음 끄기');
  if(!muted){unlock();tick(600)}
 };
 rest.oncancel=e=>{e.preventDefault();unpause()};
 function outside(e){const r=rest.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
 let tap;
 rest.onpointerdown=e=>tap=e.isPrimary&&outside(e)?e:null;
 rest.onpointerup=e=>{if(tap&&tap.pointerId===e.pointerId&&outside(e)&&Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)<8)unpause();tap=null};
 rest.onpointercancel=()=>tap=null;
 // Begin loading the race art after the two foreground actors have decoded.
 if(block())Promise.all([load(atlas),load('camel.png')]).then(()=>Desert.prepare()).catch(()=>{});
 return {begin,snap(){unlock();shutter()},get muted(){return muted},get mode(){return mode},get run(){return run},get elapsed(){return elapsed},get paused(){return paused}}
})();
function beginRide(){Ride.begin()}
