'use strict';
const cairoCab=(()=>{
 const W=1586,H=W*9/16,R=W/1672;
 const cab={center:1231,bottom:837,width:543,scale:543/976};
 const driver={x:1268,y:610},pole={x:929,y:701};
 const airportShelter={id:'bus',key:'airport',x:198,y:523,w:317};
 const busGuide={id:'salwa',x:366,y:550,k:1};
 const cityGuide={id:'mounir',x:2394,y:477,k:1.17};
 const railGuide={id:'mazen',x:343,y:547,k:1.17};
 const byGuide=(u,v,a,rx,ry)=>Math.hypot((u-a.x)/rx,(v-a.y)/ry);
 const targets=[
  {i:76,x:busGuide.x,y:busGuide.y,name:'버스 안내원 살와',verb:npcTalkLabel,rise:127,
   reach:()=>art.salwa?byGuide(x,y,busGuide,94,86)*140:Infinity},
  {i:75,x:198,y:509,name:'버스 승차장',verb:'버스 타기',rise:234,reach:()=>art.salwa&&byGuide(x,y,busGuide,94,86)<.99?200:distance(clamp(x,115,270),597)},
  {i:72,x:538,y:461,name:'카이로 국제공항',verb:'들어가기',rise:158},
  {i:73,x:driver.x,y:driver.y,name:'택시기사 바셈',verb:npcTalkLabel,rise:127},
  // One interaction along the curb. Its label stays over the taxi sign.
  {i:74,x:pole.x,y:694,name:'택시 승차장',verb:'택시 타기',rise:215,
   reach:()=>distance(clamp(x,pole.x,cab.center+cab.width/2-16),699)}
 ];
 const stops=['cairo','khan','giza'].map((id,i)=>({id,...travelPlaces.egCabs[id],key:id,detail:['탈라트 하르브 광장','파피루스 공방과 등불 골목','낙타와 피라미드 탐험'][i]}));
 const terminal={key:'airport',name:'카이로 국제공항',detail:'공항으로 돌아가기',image:'cai/terminal.webp'};
 const allStops=[...stops,terminal];
 let localSource=null,previousFrame=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
 const art={},work=new Map(),gait=TravelerGait.create(120);
 const picker=document.createElement('dialog');
 picker.id='cabPicker';picker.setAttribute('aria-labelledby','cabAsk');
 picker.innerHTML=`<div class="cabBar"><div class="cabFace"><canvas width="184" height="184"></canvas></div><div><span>택시기사 바셈</span><h2 id="cabAsk">어디로 모실까요?</h2></div>
 <button type="button" class="cabX" aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19L19 5"/></svg></button></div>
 <div class="cabCards" role="group" aria-label="목적지 선택"></div>
 <div class="cabFoot"><span id="cabChoice" role="status">가고 싶은 곳을 골라 주세요.</span><button type="button" id="cabGo" disabled>출발하기 <svg viewBox="0 0 24 24"><path d="m8 5 7 7-7 7"/></svg></button></div>`;
 document.body.append(picker);
 const go=picker.querySelector('#cabGo'),choice=picker.querySelector('#cabChoice');
 const info=document.createElement('div');
 info.id='cabStatus';info.hidden=true;info.setAttribute('role','status');field.append(info);
 const frameShell=document.createElement('div');frameShell.hidden=true;frameShell.id='cabVisit';field.append(frameShell);
 const shade=document.createElement('canvas');shade.width=1672;shade.height=941;
 let activeRank=false,mode='idle',busy=false,pick=null,loaded=false,time=0,destFrame=null,ready=false,timeout=0,failure=false,token=0,journey=null;
 const driverHost=document.createElement('div');driverHost.id='bassem';
 const guide=driverHost.attachShadow({mode:'open'});
 guide.append(document.getElementById('cabGuide').content.cloneNode(true));
 document.body.append(driverHost);
 const part=id=>guide.getElementById(id);
 const chat=part('conversation'),large=part('enlarge');
 const chatting=()=>chat.open||large.open;
 const ui=()=>{clearMove();resetAirport();motion=false;near=-1;low.firstElementChild.hidden=true};
 function loadImg(key,file){
  if(work.has(key))return work.get(key);
  const p=new Image();p.src=file;
  const job=p.decode().then(()=>art[key]=p).catch(err=>{work.delete(key);throw err});
  work.set(key,job);return job
 }
 function prepare(){
  loadImg('salwa','cai/salwa.webp').catch(()=>{});
  if(loaded)return Promise.resolve();
  return Promise.all(['terminal','street','eg-cai-bassem','eg-cai-taxi','shelter','entrance'].map((file,i)=>loadImg(['terminal','street','npc','taxi','shelter','entrance'][i],'cai/'+file+'.webp'))).then(()=>{
   if(loaded)return;
   const g=shade.getContext('2d');g.drawImage(art.terminal,0,0);
   g.drawImage(art.street,1000,62,672,289,1000,652,672,289);
   const mug=picker.querySelector('canvas').getContext('2d');
   mug.translate(184,0);mug.scale(-1,1);mug.drawImage(art.npc,25,5,142,142,0,0,184,184);
   loaded=true
  })
 }
 function warm(){prepare().catch(()=>{})}
 const paused=()=>window.phoneActive||waitingForArt||travelHelp.open||bagScreen.open||!host.hidden||portrait.matches||book.open||!talk.hidden||document.hidden;
 function hud(){
  if(mode==='visit')return localBar();
  field.classList.remove('caiArrival');setPlace($('#hud b'),'카이로 공항 승차장',null);$('#boarding').hidden=true;
  cv.setAttribute('aria-label','카이로 공항 승차장. 왼쪽은 버스, 오른쪽은 택시, 가운데는 공항 출입문이에요.')
 }
 function tip(text){touchedWalk=false;started=performance.now();low.firstElementChild.textContent=text;low.firstElementChild.hidden=false}
 function fade(){if(!reduced.matches)cv.animate([{opacity:.45},{opacity:1}],{duration:280,easing:'ease-out'})}
 async function exitHall(){
  if(busy||activeRank||trip.at!==2||!inside||field.hidden)return;
  const run=++token;busy=true;ui();field.classList.add('cabLoading');
  const alarm=setTimeout(()=>{if(run===token&&busy)status('승차장을 준비하고 있어요.')},220);
  try{
   await prepare();
   if(run!==token||field.hidden||trip.at!==2)return;
   trip.lastOuting=trip.log.length-1;activeRank=true;mode='idle';x=541;y=612;dir=1;steps=0;plazaWalk.reset();hud();
   tip('← 도심행 버스　｜　공항 출입문　｜　택시 승차장 →');
   warmService('bus');warmGuide('salwa');
   loadImg('cairo','cai/cairo-taxi.jpg').catch(()=>{});
   draw(performance.now());fade()
  }catch{
   if(run===token)say('승차장 그림을 불러오지 못했어요.','잠시 뒤 다시 시도해 주세요.',[['다시 시도',exitHall],['닫기']])
  }finally{
   clearTimeout(alarm);
   if(run===token){info.hidden=true;busy=false;field.classList.remove('cabLoading');cv.focus({preventScroll:true})}
  }
 }
 function enterHall(){
  if(!activeRank||busy||mode!=='idle')return;
  ui();activeRank=false;tokyo.resetHall();x=608;y=809;steps=0;dir=2;plazaWalk.reset();
  field.classList.add('caiArrival');refresh();paint(performance.now());fade();tip('비행기를 타려면 항공사 창구로 걸어가세요.');cv.focus({preventScroll:true})
 }
 function walkable(u,v){
  if(u<38||u>1548||v<(u<365?529:476)||v>699)return false;
  if(art.salwa&&byGuide(u,v,busGuide,40,21)<1)return false;
  if(Math.hypot((u-driver.x)/49,(v-driver.y)/25)<1)return false;
  if(Math.hypot((u-pole.x)/33,(v-pole.y)/22)<1)return false;
  return true
 }
 function update(t){
  if(mode==='visit'){guardVisit();return}
  const dt=Math.min(.055,Math.max(0,(t-last)/1000));
  if(paused()||serviceActive()||picker.open||chatting()||busy){if(near>=0)resetAirport();return}
  motion=false;
  if(mode==='boarding'){
   const old=time;time+=Math.min(.16,Math.max(0,(t-last)/1000));
   if(reduced.matches||time>=journey.end){finishRide();return}
   rideSound(old,time);draw(t);return
  }
  if(mode!=='idle')return;
  const stick=tokyo.direction(),speed=dt*285;
  if(stick)walk(stick.a,stick.b,speed*Math.min(1,Math.hypot(stick.a,stick.b)));
  else walk(keys.has('d')-keys.has('a'),keys.has('s')-keys.has('w'),speed);
  near=tokyo.hallTarget(targets);
  low.firstElementChild.hidden=near>=0||touchedWalk||t-started>8500;
  draw(t);tokyo.hallLabel()
 }
 function use(i){
  if(!activeRank||mode!=='idle'||busy||serviceActive()||picker.open||chatting()||near!==i||!targets.some(o=>o.i===i))return;
  if(i===76){ui();dir=TravelerGait.face(dir,busGuide.x-x,busGuide.y-y);draw(performance.now());talkGuide('salwa','airport');return}
  if(i===75){ui();openService('bus',null);return}
  if(i===72){enterHall();return}
  if(i===73){talkToBassem();return}
  dir=x<driver.x?2:6;ui();draw(performance.now());openPicker()
 }
 function openPicker(source=null){
  localSource=source;pick=null;select(null);
  const origin=source?.key||'airport';
  for(const b of picker.querySelectorAll('.cabCard'))b.hidden=b.dataset.place===origin;
  picker.showModal();picker.querySelector('.cabCard:not([hidden])').focus({preventScroll:true})
 }
 function select(dest){
  pick=dest;if(dest&&!reduced.matches)prepareRoute(dest.key);
  for(const b of picker.querySelectorAll('.cabCard'))b.setAttribute('aria-pressed',b.dataset.place===dest?.key);
  go.disabled=!dest;choice.textContent=dest?dest.name+'까지 갈게요.':'가고 싶은 곳을 골라 주세요.'
 }
 for(const dest of allStops){
  const b=document.createElement('button');b.type='button';b.className='cabCard';b.dataset.place=dest.key;
  b.innerHTML='<img alt="" decoding="async" src="'+dest.image+'"><span>'+dest.name+'</span><small>'+dest.detail+'</small><b aria-hidden="true">✓</b>';
  b.onclick=()=>select(dest);picker.querySelector('.cabCards').append(b)
 }
 // The same tap that opens a modal must not activate a button underneath it.
 function wireDialog(box,close,allowOutside=()=>true){
  let start,origin;
  const outside=e=>{
   const r=box.getBoundingClientRect();
   return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
  };
  box.onpointerdown=e=>{
   origin=e.target.closest('button,a');
   start=e.isPrimary&&outside(e)?e:null
  };
  box.addEventListener('click',e=>{
   if(e.detail>0&&e.target.closest('button,a')!==origin){e.preventDefault();e.stopImmediatePropagation()}
   origin=null
  },true);
  box.onpointerup=e=>{
   if(allowOutside()&&start?.pointerId===e.pointerId&&outside(e)&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<9)box.close();
   start=null
  };
  box.onpointercancel=()=>{start=origin=null};
  close.onclick=()=>box.close();
  box.onclose=()=>{
   start=origin=null;
   if(chat.open&&box===large)part('localPic').focus({preventScroll:true});
   else if(service.open&&!chatting()&&!child('metroView').hidden)canvas.focus({preventScroll:true});
   else if(mode==='visit'&&!chatting()&&!picker.open)destFrame?.contentWindow.focus();
   else if(activeRank&&mode==='idle'&&!chatting()&&!picker.open)cv.focus({preventScroll:true})
  }
 }
 wireDialog(picker,picker.querySelector('.cabX'));
 wireDialog(chat,part('endTalk'));
 wireDialog(large,part('closePic'));
 const taxiSlides=[
  {city:'cairo',caption:'카이로의 흰색 택시',question:'제 택시랑 어디가 닮았나요?',
   body:'차 옆에 흰 칸과 검은 칸이 번갈아 보이죠? 카이로에서는 제 차처럼 하얀 차체에 이런 체크무늬를 두른 택시를 자주 볼 수 있어요.',
   author:'Roland Unger',source:'CairoTransportWhiteTaxi.jpg',cc:'3.0'},
  {city:'alexandria',caption:'알렉산드리아의 노란색과 검은색 택시',question:'바닷가 도시에서는 무슨 색일까요?',
   body:'이집트 북쪽, 지중해를 마주한 알렉산드리아예요. 이곳에서는 노란색과 검은색이 어우러진 택시가 달려요. 같은 나라에서도 도시마다 택시 색이 다르답니다.',
   author:'Wael Mostafa El Sisi',source:'Lada_VAZ-2107,_Taxi_in_Alexandria,_2017.jpg',cc:'4.0'}
 ];
 let slide=0,slides=taxiSlides;
 function slideTo(n){
  slide=n;const d=slides[n];
  const img=part('localThumb');
  img.alt=d.caption;
  img.src=d.picture||'cai/'+d.city+'-taxi.jpg';
  const diagram=!d.author;
  part('credits').hidden=diagram;
  part('localPic').setAttribute('aria-label',d.caption+' 크게 보기');
  large.setAttribute('aria-label',d.caption+' 크게 보기');
  part('localThumb').style.objectPosition=d.position||'center';
  part('localThumb').style.objectFit=d.contain?'contain':'cover';
  part('question').textContent=d.question;
  part('answer').textContent=d.body;
  part('picCaption').textContent=d.caption;
  part('prevPic').disabled=n===0;
  part('whichPic').textContent=(n+1)+' / '+slides.length;
  part('nextPic').textContent=n+1===slides.length?'대화 마치기':'다음';
  if(!diagram){
  part('author').textContent=d.author+' · Wikimedia Commons';
  part('author').href='https://commons.wikimedia.org/wiki/File:'+d.source;
  const term=d.licence||'by-sa';
  part('licence').textContent='CC '+term.toUpperCase()+' '+d.cc;
  part('licence').href='https://creativecommons.org/licenses/'+term+'/'+d.cc+'/';
  }
  if(chat.open)part('nextPic').focus({preventScroll:true})
 }
 function talkToBassem(){
  ui();dir=TravelerGait.face(dir,driver.x-x,driver.y-y);
  draw(performance.now());
  showConversation('택시기사 바셈',art.npc,taxiSlides);
  loadImg('alexandria','cai/alexandria-taxi.jpg').catch(()=>{})
 }
 function showConversation(name,sprite,pages,setting='terminal'){
  const face=part('face').parentElement;
  face.style.backgroundImage='linear-gradient(#ffedbd10,#f39f4850),url("cai/'+setting+'.webp")';
  face.style.backgroundPosition=setting==='terminal'?'95% 30%':setting==='platform'?'48% 45%':'45% 65%';
  slides=pages;
  part('speaker').textContent=name;
  const f=part('face').getContext('2d');
  f.clearRect(0,0,408,246);
  f.drawImage(sprite,0,3,192,150,46,0,315,246);
  slideTo(0);chat.showModal();part('nextPic').focus({preventScroll:true});
 }
 part('prevPic').onclick=()=>{if(slide)slideTo(slide-1)};
 part('nextPic').onclick=()=>{if(slide+1<slides.length)slideTo(slide+1);else chat.close()};
 part('localPic').onclick=()=>{
  part('original').src=part('localThumb').src;part('original').alt=slides[slide].caption;
  large.showModal()
 };
 part('fullPic').onclick=()=>large.close();
 const bubbleShape=new Path2D('M-13-14H13Q24-14 24-3V2Q24 13 13 13H5L-3 21V13H-13Q-24 13-24 2V-3Q-24-14-13-14Z');
 function speechBubble(c,at=driver){
  c.save();c.translate(at.x,at.y-149);
  c.fillStyle='#fff9d9';c.strokeStyle='#282237';c.lineJoin='round';c.lineWidth=3.4;
  c.shadowColor='#631f1d60';c.shadowOffsetY=3;c.stroke(bubbleShape);c.shadowOffsetY=0;c.fill(bubbleShape);
  c.fillStyle='#1a6074';
  for(let i=-1;i<2;i++){c.beginPath();c.arc(10*i,-1,3.1,0,Math.PI*2);c.fill()}
  c.restore()
 }
 go.onclick=()=>{
  if(!pick||!picker.open)return;
  const source=mode==='visit'?localSource:null;
  if(source?destFrame!==source.frame:mode!=='idle')return;
  if(pick.key===(source?.key||'airport'))return;
  const d=pick;
  if(source){
   source.backdrop=source.capture();
   previousFrame=destFrame;destFrame=null;
   frameShell.hidden=true;leaveVisit();field.inert=false;
  }
  mode='boarding';picker.close();localSource=null;ui();startRide(d,source);
  if(mode==='boarding')draw(performance.now())
 };
 function status(text){
  info.hidden=false;info.textContent=text
 }
 function reset(){
  StreetPeople.clear()
  leaveVisit();
  ++token;localSource=previousFrame=null;clearTimeout(timeout);activeRank=busy=false;mode='idle';pick=null;
  stopService();if(large.open)large.close();
  if(chat.open)chat.close();
  if(picker.open)picker.close();
  info.hidden=frameShell.hidden=true;frameShell.replaceChildren();destFrame=null;field.inert=false;
  field.classList.remove('cabRide','cabWaiting','cabLoading','caiArrival');stopMotor()
 }
 function loadPlace(dest){
  clearTimeout(timeout);ready=failure=false;
  destFrame?.remove();
  if(dest.key==='airport'){ready=true;destFrame=null;return}
  const f=destFrame=document.createElement('iframe');
  f.cairoTrip={talkLabel:npcTalkLabel,storage:egyptStore(trip),complete:key=>{
   if(f===destFrame&&mode==='visit')rememberEgypt(key)
  },visit:key=>{
   if(f===destFrame&&mode==='visit')travelPlaces.visit(travelPlaces.egCabs[key])
  },place:dest.key,title:dest.name,girl,via:journey.kind,rank:rankService(f,dest.key)};f.title=dest.name;f.allowFullscreen=true;
  f.addEventListener('load',()=>observeStreet(f));
  f.src='egypt/giza/?v=0152&place='+dest.key;frameShell.append(f);
  timeout=setTimeout(()=>{if(destFrame===f&&!ready)loadError()},22000);
  f.onerror=()=>{if(destFrame===f)loadError()}
 }
 function loadError(){
  if(!destFrame||ready)return;
  failure=true;clearTimeout(timeout);
  if(mode==='waiting')showRetry()
 }
 function showRetry(){
  status('여행지 풍경을 불러오지 못했어요.');
  const retry=document.createElement('button'),back=document.createElement('button');
  retry.textContent='다시 시도';back.textContent='승차장으로';
  retry.onclick=()=>{loadPlace(journey.dest);status('풍경을 다시 불러오고 있어요.')};back.onclick=()=>backToRank();
  info.append(retry,back)
 }
 window.addEventListener('message',e=>{
  if(!destFrame||e.origin!==location.origin||e.source!==destFrame.contentWindow)return;
  if(e.data?.type==='cai:ready'){destFrame.cairoTrip.visit(e.data.place);localBar()}
  if(e.data?.type==='cai:ready'&&e.data.place===journey.dest.key){
   ready=true;clearTimeout(timeout);if(mode==='waiting')arrive()
  }else if(e.data?.type==='cai:failed')loadError();

 });
 function arrive(){
  if(!ready||mode!=='waiting')return;
  if(journey.printSeen){
   const album=journey.dest.key==='airport'?previousFrame:destFrame;
   const detail={mode:journey.kind||'taxi',dest:journey.dest.key};
   album?.contentWindow.dispatchEvent(new CustomEvent('cai:print',{detail}))
  }
  previousFrame?.remove();previousFrame=null;localSource=null;
  if(journey.dest.key==='airport'){
   travelPlaces.visit(travelPlaces.airports.get(2));const bus=journey.kind==='bus';backToRank(true);
   tip((bus?'오른쪽':'왼쪽')+' 자동문으로 들어가면 공항 안으로 돌아가요.');return
  }
  if(!destFrame)return;
  if(journey.dest.key!=='giza')warmService('metro');
  journey.source=null;
  travelPlaces.visit(journey.dest);
  mode='visit';info.hidden=true;enterVisit();
  frameShell.hidden=false;destFrame.focus({preventScroll:true});
  destFrame.cairoTrip.onStage=true;
  destFrame.contentWindow.dispatchEvent(new Event('cai:shown'));
  if(!reduced.matches)frameShell.animate([{opacity:0},{opacity:1}],{duration:300,easing:'ease-out'})
 }
 function backToRank(arrival=false){
  clearTimeout(timeout);stopMotor();localSource=null;
  if(previousFrame){
   destFrame?.remove();destFrame=previousFrame;previousFrame=null;
   mode='visit';journey={dest:stops.find(s=>s.key===destFrame.cairoTrip.place)};
   ready=true;failure=false;info.hidden=true;enterVisit();
   field.classList.remove('cabRide','cabWaiting');frameShell.hidden=false;
   destFrame.contentWindow.focus();return
  }
  const byBus=journey?.kind==='bus';frameShell.replaceChildren();destFrame=null;
  field.inert=false;info.hidden=frameShell.hidden=true;mode='idle';journey=null;
  field.classList.remove('cabRide','cabWaiting');ui();
  x=byBus?420:arrival?830:1080;y=arrival?563:607;dir=byBus?2:arrival?6:1;plazaWalk.reset();steps=0;last=performance.now();hud();
  draw(last);fade();cv.focus({preventScroll:true})
 }
 function finishRide(){
  if(mode!=='boarding')return;
  stopMotor();mode='waiting';field.classList.add('cabWaiting');
  if(ready)arrive();else if(failure)showRetry();else status(journey.dest.name+' 풍경을 불러오고 있어요.')
 }
 function skip(){if(mode==='boarding')finishRide()}
 // Positions on the plaza use its 1586-unit coordinate system.
 function startRide(dest,source=null){
  if(source){x=source.x;y=source.y;dir=source.dir}
  const path=[[x,y]];
  if(x>driver.x-48){
   if(y>=driver.y)path.push([Math.max(x,driver.x),Math.max(661,y)],[1230,670]);
   else path.push([x,Math.min(555,y)],[1182,558])
  }
  if(x<pole.x&&y>661)path.push([x,650],[978,650]);
  path.push([toX(curb.kid.waitX),toY(curb.kid.waitY)]);
  let length=0;
  const segments=path.slice(1).map(([u,v],i)=>{
   const [a,b]=path[i],distance=Math.hypot(u-a,v-b),at=length;
   length+=distance;return {a,b,u,v,distance,at}
  });
  const approach=clamp(length/292,.62,1.88);
  journey={dest,source,segments,length,approach,end:approach+DRIVE_START+TRAVEL_SECONDS,printSeen:false};gait.reset();time=0;
  field.classList.remove('cabWaiting');field.classList.add('cabRide');$('#skip').focus({preventScroll:true});loadPlace(dest);
  if(on&&window.AudioContext){try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}}
  if(reduced.matches)finishRide()
 }
 let motor=null;
 function stopMotor(){
  if(!motor)return;
  const {tones,volume}=motor;motor=null;
  try{volume.gain.setTargetAtTime(.00001,ac.currentTime,.025);tones.forEach(o=>o.stop(ac.currentTime+.12))}catch{}
 }
 function latch(low){
  const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
  o.type='triangle';o.frequency.setValueAtTime(low?182:520,t);o.frequency.exponentialRampToValueAtTime(low?49:172,t+.084);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.11,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.14);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.15)
 }
 function rideSound(before,after){
  if(!ac||!on||reduced.matches)return;
  if(journey.kind){serviceSound(before,after);return}
  const hit=t=>before<journey.approach+t&&after>=journey.approach+t;
  if(hit(curb.adult.open)||hit(curb.kid.open))latch(false);
  if(hit(curb.adult.shut)||hit(curb.kid.shut))latch(true);
  if(hit(3.20)){
   const t=ac.currentTime,volume=ac.createGain();volume.connect(ac.destination);
   volume.gain.setValueAtTime(.0001,t);volume.gain.linearRampToValueAtTime(.022,t+.18);
   volume.gain.exponentialRampToValueAtTime(.008,t+1.6);
   volume.gain.setValueAtTime(.008,t+7.3);volume.gain.exponentialRampToValueAtTime(.0001,t+8.45);
   const tones=[54,109].map(freq=>{const o=ac.createOscillator();o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*2.2,t+1.35);o.connect(volume);o.start();o.stop(t+8.55);return o});
   motor={tones,volume}
  }
 }
 function shadow(c,u,v,a,b,fill='#39233954'){
  c.fillStyle=fill;c.beginPath();c.ellipse(u,v,a,b,0,0,Math.PI*2);c.fill()
 }
 function actor(c,at,lit=false){
  c.save();c.translate(at.x,at.y);if(at.left)c.scale(-1,1);
  if(at.stride>0&&at.stride<1){driverStep(c,at);c.restore();return}
  const paint=()=>c.drawImage(art.npc,at.eye?192:0,0,192,256,-48,-125,96,128);
  if(lit)glow(c,paint,3);paint();c.restore()
 }
 function glow(c,paint,k){
  c.save();c.shadowColor='#ffdd26';c.shadowBlur=6;
  for(let i=0;i<6;i++){c.shadowOffsetX=k*Math.cos(i*Math.PI/3);c.shadowOffsetY=k*Math.sin(i*Math.PI/3);paint()}
  c.restore()
 }
 function traveler(c,at,ride){
  c.save();c.translate(at.x,at.y);if(at.dir>4)c.scale(-1,1);
  (ride?gait:plazaWalk).paint(c,atlas,girl,at.dir,at.steps,at.walk,106,122,2);c.restore()
 }
 // Each clock below is relative to the end of the walk to the curb.
 const DRIVE_START=4.86,TRAVEL_SECONDS=6.8;
 const phase=(t,a,b)=>smooth(clamp((t-a)/(b-a)));
 const sexKey=()=>girl?'girl':'boy';
 function prepareRoute(key){
  if(key==='airport')return;
  const photo='window-'+key+'-'+sexKey();
  for(const k of ['drive-'+key,photo])loadImg(k,'cai/'+k+'.webp').catch(()=>{})
 }
 function dip(c,alpha,w=1280,h=720){
  if(alpha<=0)return;
  c.save();c.globalAlpha=clamp(alpha);c.fillStyle='#14273b';c.fillRect(-w,-h,3*w,3*h);c.restore()
 }

 // Board from the pavement in the original airport view. All passengers,
 // doors and windows share the car's 976 × 376 image coordinates.
 const toX=u=>cab.center+(u-488)*cab.scale,toY=v=>cab.bottom+(v-376)*cab.scale;
 const curb={
  adult:{front:true,waitX:491,waitY:-27,stepX:514,stepY:93,open:.12,clear:.59,walk:.59,duck:.99,sit:1.69,settle:1.90,close:1.97,shut:2.46},
  kid:{front:false,waitX:199,waitY:38,stepX:300,stepY:99,open:.38,clear:.88,walk:.88,duck:1.36,sit:2.12,settle:2.33,close:2.39,shut:2.93}
 };
 function boarder(p,t,from){
  const stride=phase(t,p.walk,p.duck+.06);
  const stepX=lerp(p.waitX,p.stepX,stride),stepY=lerp(p.waitY,p.stepY,stride);
  return {front:p.front,stride,stepX,stepY,x:toX(stepX),y:toY(stepY),
   left:p.front&&t<p.walk,dir:t<p.walk?2:1,steps:from+78*stride,walk:stride>0&&stride<1,
   angle:phase(t,p.open,p.clear)-phase(t,p.close,p.shut),
   bend:phase(t,p.duck,p.sit),rise:phase(t,p.sit,p.settle),seated:t>=p.settle}
 }
 function riding(){
  const {approach,segments,length}=journey,t=time-approach;
  if(t>=DRIVE_START)return {drive:true,roadTime:t-DRIVE_START};
  const zoom=1+.88*phase(time,0,approach+.48)*(1-phase(t,3.18,4.77));
  if(t<0){
   const d=clamp(time/approach)*length,s=segments.find(p=>p.at+p.distance>=d)||segments.at(-1);
   const f=clamp((d-s.at)/Math.max(.001,s.distance)),u=phase(time,0,approach);
   const kid={x:lerp(s.a,s.u,f),y:lerp(s.b,s.v,f),dir:TravelerGait.face(dir,s.u-s.a,s.v-s.b),
    walk:length>12,steps:d};
   const adult={x:lerp(driver.x,toX(curb.adult.waitX),u),y:lerp(driver.y,toY(curb.adult.waitY),u),left:true,eye:false,stride:u};
   return {kid,adult,zoom,dx:0,fade:0}
  }
  const kid=boarder(curb.kid,t,length),adult=boarder(curb.adult,t,0);
  return {kid,adult,atCurb:true,zoom,dx:685*clamp((t-3.42)/1.41)**2,
   fade:phase(t,DRIVE_START-.13,DRIVE_START)}
 }
 const rearWindow=new Path2D('M331 82 Q365 76 441 78 L448 159 H334Z');
 const frontWindow=new Path2D('M474 78 H545 Q569 78 584 91 L619 121 L608 138 L608 158 H485Z');
 const doorParts=[
  {front:false,pivot:472,glass:rearWindow,shape:new Path2D('M241 157 Q247 110 324 70 Q340 63 455 66 L470 179 Q478 222 471 309 H322 Q315 308 310 291 Q296 236 249 225 Q240 223 241 157Z')},
  {front:true,pivot:700,glass:frontWindow,shape:new Path2D('M462 67 L543 68 Q582 69 604 91 L691 165 Q706 188 701 246 L692 302 Q691 309 683 309 H474 Q481 225 475 183Z')}
 ];
 const rect=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 function shape(c,path,fill,edge,width=2){
  const d=typeof path==='string'?new Path2D(path):path;
  if(fill){c.fillStyle=fill;c.fill(d)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(d)}
 }
 function box(c,x,y,w,h,r,fill,edge,width=2){
  const d=new Path2D();d.roundRect(x,y,w,h,r);shape(c,d,fill,edge,width)
 }
 function wheels(c,angle){
  for(const u of [226,795]){
   c.save();c.translate(u,302);c.rotate(angle);
   c.beginPath();c.arc(0,0,61.2,0,Math.PI*2);c.clip();c.drawImage(art.taxi,-u,-302);c.restore()
  }
 }
 function occupant(c,front,eye=false){
  // Use the same head and shoulders even on the last frame of closing.
  if(front)c.drawImage(art.npc,eye?192:0,0,192,157,477,73,135,125);
  else c.drawImage(atlas,0,(girl?6:1)*160,140,girl?106:110,299,86,150,113)
 }
 function behindGlass(c,part,blink=false,seat=null){
  c.save();c.clip(part.glass);
  rect(c,240,65,455,101,'#0b2c5360');
  if(seat)enterSeat(c,seat);else occupant(c,part.front,blink);
  rect(c,240,65,455,101,'#a3dcff24');
  c.save();c.translate(part.front?590:432,74);c.transform(1,0,-.66,1,0,0);
  rect(c,0,0,7,92,'#ebf9ff4d');rect(c,11,0,3,92,'#ebf9ff56');
  c.restore();c.restore()
 }
 function parkedOrMoving(c,angle,blink=false){
  c.drawImage(art.taxi,0,0);
  for(const p of doorParts)behindGlass(c,p,blink);
  if(angle)wheels(c,angle)
 }

 // Only the doors on the terminal side swing out. The curb-side panel
 // retreats behind the roof. The street-side silhouette never opens.
 function farDoor(c,p,a){
  if(a<=0)return;
  const angle=a*(p.front ? .99 : 1.04),v=Math.sin(angle),u=Math.cos(angle);
  c.save();c.translate(p.pivot,0);
  c.transform(u,(p.front ? .64 : .69)*v,0,1,0,0);c.translate(-p.pivot,0);
  c.lineJoin='round';
  c.save();c.translate(5*v/u,3*v);
  shape(c,p.shape,'#30384d','#121a30',6);c.restore();
  c.clip(p.shape);c.drawImage(art.taxi,0,0);
  rect(c,228,55,488,271,'#1a34483b');
  shape(c,p.shape,null,'#101e33',6);
  c.restore()
 }

 // A single moving silhouette continues down behind the roof. Draw only
 // its upper part through the window once the head reaches the seat.
 function enterSeat(c,b){
  const front=b.front,u=b.bend,lean=Math.sin(Math.PI*u);
  const w=lerp((front?96:106)/cab.scale,front?135:150,u);
  const h=lerp((front?128:122)/cab.scale,front?256*125/157:160*113/(girl?106:110),u);
  const cx=lerp(b.stepX,front?544.5:374,phase(u,.1,1));
  const top=lerp(b.stepY-(front?125:120)/cab.scale,front?73:86,u)+12*(u-b.rise);
  c.save();c.translate(cx,top+h*.5);c.rotate(.115*lean);
  if(front)c.drawImage(art.npc,0,0,192,256,-w*.5,-h*.5,w,h);
  else c.drawImage(atlas,0,(girl?6:1)*160,140,160,-w*.5,-h*.5,w,h);
  c.restore()
 }
 function boardingPeople(c,r){
  const people=[r.kid,r.adult];
  for(const b of people){
   const fade=1-b.bend;
   if(fade>0)shadow(c,b.x-5,b.y-3,31*fade,8*fade)
  }
  c.save();c.translate(toX(0),toY(0));c.scale(cab.scale,cab.scale);
  for(let i=0;i<2;i++)farDoor(c,doorParts[i],people[i].angle);
  for(const b of people){
   if(b.bend>0){if(!b.seated)enterSeat(c,b);continue}
   c.save();c.translate(b.stepX,b.stepY);c.scale(1/cab.scale,1/cab.scale);
   const pose={...b,x:0,y:0};
   if(b.front)actor(c,pose);else traveler(c,pose,true);
   c.restore()
  }
  c.restore()
 }
 function car(c,r,lit=!r&&near===74){
  const w=cab.width,z=cab.scale,dx=r?.dx||0;
  c.save();c.translate(cab.center+dx,cab.bottom);
  shadow(c,0,-5,w*.503,w*.032,'#080e2d66');shadow(c,0,-5,w*.452,w*.019,'#090c27a6');
  c.scale(z,z);c.translate(-488,-376);
  if(r?.atCurb&&r.kid.seated&&r.adult.seated)parkedOrMoving(c,dx/(z*74));
  else{
   const paint=()=>c.drawImage(art.taxi,0,0);
   if(lit)glow(c,paint,6);
   paint();
   if(r?.atCurb)for(const p of doorParts){
    const b=p.front?r.adult:r.kid;
    if(b.bend>.35){
     c.save();c.globalAlpha=phase(b.bend,.35,.74);
     behindGlass(c,p,false,b.seated?null:b);c.restore()
    }
   }
  }
  c.restore()
 }
 // 6.8 s like the Kawaguchiko bus. Buildings, lamp posts, rails, road
 // markings and the foreground curb travel at different rates.
 const routes={
  airport:{line:'유리 지붕 너머로 관제탑이 보여요!',lamp:'#225884',kerb:'#e9aa36'},
  cairo:{from:50,to:1350,line:'둥근 발코니가 있는 건물들이 보여요!',lamp:'#174c48',kerb:'#e9aa36'},
  khan:{from:120,to:1380,line:'커다란 성문 너머로 뾰족한 탑이 보여요!',lamp:'#694129',kerb:'#f3d7a7'},
  giza:{from:555,to:1230,line:'건물 너머로 피라미드가 솟아 있어요!',lamp:'#4b5867',kerb:'#f4d297'}
 };
 function streetLight(c,x,y,color){
  c.save();c.translate(x,y);c.lineJoin='round';
  const post=(x,y,w,h)=>{
   rect(c,x,y,w,h,'#292234');rect(c,x+2,y+1,w-4,h-2,color);
   rect(c,x+3,y+1,Math.min(3,w*.18),h-3,'#ccbd83')
  };
  post(-6,-179,12,181);post(-10,-52,20,53);post(-14,-11,28,10);
  post(-9,-167,18,8);post(-9,-58,18,7);
  for(const s of [-1,1]){
   c.save();c.scale(s,1);
   shape(c,'M0 -151Q28 -147 26 -169L0 -169',null,'#282132',7);
   shape(c,'M0 -151Q28 -147 26 -169L0 -169',null,'#9d8754',2);
   c.translate(28,-171);
   shape(c,'M-7 0L-12 -30H12L7 0Z','#ffde84','#302735',4);
   rect(c,-1,-27,3,24,'#7e5638');rect(c,-7,-26,4,20,'#fffbe1');
   shape(c,'M-15 -29L0 -40L15 -29Z',color,'#241d2e',3);
   rect(c,-2,-46,4,8,'#392c24');c.restore()
  }
  post(-7,-181,14,10);c.restore()
 }
 function can(w,h){const s=document.createElement("canvas");s.width=w;s.height=h;return s}
 const beds=new Map();
 function planter(color){
  if(beds.has(color))return beds.get(color);
  const el=can(240,80),g=el.getContext('2d');
  let seed=187;const rng=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<400;i++){
   const x=Math.round(13+rng()*209),y=Math.round(10+.0024*(x-120)**2+rng()*40);
   const cols=['#132e43','#0e4941','#156053','#438137','#86a82c','#bfd040'];
   const col=cols[Math.min(5,Math.floor(rng()*3.8+(50-y)*.067+1))]||cols[0];
   rect(g,x-3,y,10,9,col);rect(g,x,y-3,6,15,col);
  }
  for(let j=0;j<62;j++){
   const x=Math.round(15+rng()*209),y=Math.round(14+.0027*(x-120)**2+rng()*31);
   rect(g,x-3,y,8,6,'#882544');rect(g,x-1,y-2,5,6,color);rect(g,x-1,y-2,3,2,'#ffdd95')
  }
  rect(g,5,56,230,24,'#4d3541');rect(g,9,59,221,17,'#a75f42');rect(g,9,58,221,6,'#e4a463');
  for(let i=19;i<224;i+=26)rect(g,i,63,6,13,'#783d2d');
  beds.set(color,el);return el
 }
 function pavement(c,d,key,route){
  const road=(y,h,color)=>rect(c,0,y,1280,h,color);
  road(428,49,'#c09068');road(430,16,'#ffde9f');road(448,8,'#e0ae7d');
  for(let i=0;i<4;i++){
   const x=Math.floor(i*650-d*2880%650);
   streetLight(c,x,449,route.lamp);
   c.drawImage(planter(key==='khan'?'#ff8365':'#ff518c'),x+128,392,207,67)
  }
  road(458,16,'#343247');road(459,3,'#bfa990');
  road(474,186,'#434962');road(477,30,'#3d455f');road(482,4,'#ece9d1');
  road(515,2,'#4f556f');road(597,4,'#39405a');road(640,3,'#636786');road(645,7,'#fff0ce');
  for(let x=-Math.floor(d*4320%160);x<1280;x+=160){
   rect(c,x,458,80,16,route.kerb);rect(c,x,458,80,3,'#fff6cc');rect(c,x,469,80,5,'#703c373a');
   rect(c,x+4,438,6,23,'#27253a');rect(c,x+5,438,2,22,'#adb5be');
   rect(c,x+81,438,6,23,'#27253a');rect(c,x+82,438,2,22,'#adb5be')
  }
  road(430,9,'#29273a');road(431,2,'#fcdea0');road(442,3,'#484355');
  for(let x=-Math.floor(d*5950%235);x<1280;x+=235){
   rect(c,x,555,115,7,'#eee9cf');rect(c,x,562,115,2,'#303650')
  }
  road(660,60,'#c69162');road(660,5,'#382e46');road(665,7,'#ffdda1');road(675,4,'#965c4c');
  for(let x=-Math.floor(d*7970%210);x<1280;x+=210){
   rect(c,x,665,3,14,'#64414a');rect(c,x+105,680,3,40,'#8e574c');rect(c,x+109,680,3,40,'#e6aa73')
  }
 }
 function driveHint(c,text){
  c.save();c.font='29px Jua, sans-serif';c.textAlign='center';c.textBaseline='middle';
  const w=Math.ceil(c.measureText(text).width)+55;
  box(c,640-w/2,644,w,54,26,'#102b43eb','#fff0c060',1.6);
  c.fillStyle='#fffbee';c.fillText(text,640,673);c.restore()
 }
 function drawRoad(c,sec){
  const key=journey.dest.key,route=routes[key],p=clamp(sec/TRAVEL_SECONDS),u=smooth(p);
  const scene=art['drive-'+key];
  if(key==='airport'){
   c.drawImage(art.terminal,Math.round(u*650),26,1022,345,0,0,1280,432)
  }else if(scene){
   const sx=lerp(route.from,route.to,u),sw=scene.height*1280/432;
   c.drawImage(scene,sx,0,sw,scene.height,0,0,1280,432)
  }else{
   c.drawImage(art.terminal,973+u*72,224,627,213,0,0,1280,434)
  }
  pavement(c,u,key,route);
  const x=288+160*u+96*Math.sin(Math.PI*p)-950*(1-p)**6+1000*p**6;
  const sz=566/976,roll=(5950*u+x)/(sz*74);
  c.save();c.translate(x+283,588);
  shadow(c,0,0,300,17,'#08122955');shadow(c,0,-1,267,12,'#10132b8a');
  c.translate(-283,-376*sz+1.04*Math.sin(sec*11.5));c.scale(sz,sz);
  parkedOrMoving(c,roll,sec>3.75&&sec<3.87);c.restore();
  rideStill(c,art['window-'+key+'-'+sexKey()],sec-2.3,222,308,368,-.05);
  const origin=journey.source?.key;
  const start=origin?({cairo:'광장을 떠나 큰길로 나가요!',khan:'시장을 뒤로하고 출발해요!',giza:'피라미드를 뒤로하고 출발해요!'})[origin]:'공항에서 택시가 출발해요!';
  driveHint(c,p<.23?start:p<.76?route.line:'곧 '+journey.dest.name+'에 도착해요.');
  dip(c,1-phase(sec,0,.18))
 }
 // Only a photo that was actually shown can enter the album on arrival.
 function rideStill(c,img,age,x,y,size,angle,duration=2.6){
  if(!img||age<0||age>=duration)return;
  const alpha=phase(age,0,.30)*phase(duration-age,0,.30);
  if(alpha>=.5)journey.printSeen=true;
  c.save();c.globalAlpha=alpha;printStill(c,img,x,y+30*(1-alpha),size,angle);c.restore()
 }
 function printStill(c,img,x,y,size,angle){
  c.save();c.translate(x,y);c.rotate(angle);
  const r=size/2,edge=Math.round(size*.017);
  c.shadowColor='#0b152db3';c.shadowBlur=22;c.shadowOffsetY=9;
  box(c,-r-edge,-r-edge,size+2*edge,size+2*edge,size*.045,'#fff6e3');
  c.shadowColor='transparent';c.beginPath();c.roundRect(-r,-r,size,size,size*.032);c.clip();
  c.drawImage(img,-r,-r,size,size);c.restore()
 }

 // People remain independent of the vehicles and the route selection UI.
 const guideFiles={salwa:'shuttle',mounir:'citybus',mazen:'line3',farida:'ticket'};
 function warmGuide(id){
  loadImg(id,'cai/'+id+'.webp').catch(()=>{});
  const photo=guideFiles[id];
  loadImg(photo,'cai/'+photo+'.jpg').catch(()=>{})
 }
 function guideHit(u,v,a){
  return Math.abs(u-a.x)<40*a.k&&v>=a.y-128*a.k&&v<a.y+8
 }
 function drawGuide(c,a,lookX,lit,mark){
  const sprite=art[a.id];
  if(!sprite)return;
  c.save();c.translate(a.x,a.y);c.scale(a.k,a.k);
  shadow(c,a.id==='mazen'?-9:0,-3,a.id==='mounir'?37:29,7);
  c.save();
  if(lookX<a.x&&a.id!=='mazen')c.scale(-1,1);
  // Pivot at the shoes. The same silhouette is used for the gold outline.
  const breath=reduced.matches?0:Math.sin(performance.now()*.0029+(a.id==='mazen'?1.7:0));
  c.scale(1,1+.005*breath);
  const paint=()=>c.drawImage(sprite,-48,-125,96,128);
  if(lit)glow(c,paint,3);
  paint();c.restore();
  if(mark&&!lit)speechBubble(c,{x:0,y:0});
  c.restore()
 }
 function routePicture(metro,points,legs){
  const paper=can(960,640),c=paper.getContext('2d');
  const ink='#122f40',accent=metro?'#00795e':'#005495';
  const bg=metro?art.platform:art.terminal;
  c.imageSmoothingQuality='high';
  rect(c,0,0,960,640,'#fff4d7');
  if(metro)c.drawImage(bg,0,bg.height*.257,bg.width,bg.height*.424,0,0,960,235);
  else{
   c.drawImage(bg,0,bg.height*.315,bg.width,bg.height*.453,0,0,960,235);
   rect(c,0,194,960,41,'#463f46');
   if(art.coach)c.drawImage(art.coach,191,32,578,182)
  }
  rect(c,0,235,960,92,ink);
  rect(c,0,322,960,6,'#efa934');
  letters(c,metro?'카이로 지하철 3호선':'공항 셔틀과 시내버스',480,284,55,'#fff3c9');
  const stops=[144,480,816];
  for(let i=0;i<2;i++){
   const x=stops[i],mid=x+168;
   rect(c,x,438,336,13,accent);
   shape(c,'M'+(mid-15)+' 422l34 22-34 22Z',accent,'#fff4d7',4);
   letters(c,legs[i],mid,389,45,accent)
  }
  for(const [i,label] of points.entries()){
   const x=stops[i];
   shadow(c,x,444,34,34,ink);shadow(c,x,444,26,26,i===0?'#ffbe39':'#fff');
   shadow(c,x,444,12,12,i===0?'#82370f':accent);
   letters(c,label,x,526,metro?42:45,ink)
  }
  return paper.toDataURL('image/png')
 }
 function guidePages(id,origin,stations){
  if(id==='salwa'||id==='mounir'){
   const away=origin==='airport';
   const stops=['제3터미널','공항 버스 터미널','카이로 도심'],legs=['공항 셔틀','시내버스'];
   if(!away){stops.reverse();legs.reverse()}
   return [
    away?{picture:'cai/shuttle.jpg',caption:'카이로 국제공항의 셔틀버스',author:'Mo7amedsalim',source:'Shuttle_bus_in_cairo_int_airport.JPG',cc:'3.0',
     question:'버스 앞에 숫자 1이 보이나요?',
     body:'‘TERMINAL 1’은 제1터미널로 간다는 뜻이에요. 공항 셔틀은 이렇게 공항 안의 여러 터미널을 오가는 버스예요.'}:
    {picture:'cai/citybus.jpg',caption:'카이로의 노란 2층 버스',author:'Ashashyou',source:'Cairo_bus.jpg',cc:'3.0',
     question:'저 노란 버스, 창문이 두 줄이지?',
     body:'카이로에는 2층 버스도 다닌단다. 난 2층 맨 앞자리를 좋아해. 가로수랑 눈높이가 비슷하거든. 오늘은 장바구니가 무거워서 아래층에 앉아야겠구나.'},
    {picture:routePicture(false,stops,legs),caption:away?'도심으로 가는 길':'공항으로 돌아가는 길',
     question:away?'어디서 갈아탈까요?':'자, 공항 가는 길을 짚어 보자.',
     body:away?'먼저 셔틀을 타고 공항 버스 터미널까지 가요. 거기서 도심행 시내버스로 갈아타세요. 이렇게 갈아타는 걸 ‘환승’이라고 해요.':'버스 색깔보다 어디로 가는지 먼저 보렴. 공항행 시내버스를 타고 공항 버스 터미널에서 내려. 거기서 제3터미널행 셔틀로 갈아타면 된단다.'}
   ]
  }
  const outbound=origin==='cairo';
  return [
   outbound?{picture:'cai/line3.jpg',caption:'카이로 지하철 3호선 열차',position:'50% 18%',author:'GloriousFigure',source:'Cairo_Metro_line_3_-_Gamat_El_Dowal_station.jpg',cc:'4.0',licence:'by',
    question:'왜 문 옆에서 기다릴까요?',
    body:'여기는 카이로 지하철 3호선입니다. 열차 문 앞을 비워 두면 내리는 사람이 편하겠지요? 양옆에서 기다리다가 모두 내린 뒤에 타세요.'}:
   {picture:'cai/ticket.jpg',contain:true,caption:'카이로 지하철의 옛 승차권',author:'Faris knight',source:'Cairo_Metro-Ticket.jpg',cc:'3.0',
    question:'이 작은 표에서 M을 찾아봐요!',
    body:'빨간 별 안에 하얀 M이 보이죠? 이집트에서는 지하철을 ‘메트로’라고 불러요. 역에서 나갈 때 입구 간판에도 M이 있는지 살펴봐요.'},
   {picture:routePicture(true,stations,['한 정거장','한 정거장']),caption:outbound?'칸 엘칼릴리 시장으로 가는 길':'카이로 도심으로 돌아가는 길',
    question:outbound?'시장까지는 두 정거장입니다.':'도심까지 몇 정거장일까요?',
    body:outbound?'여기는 나세르역이에요. 다음 역인 아타바역에서 내리지 말고 한 정거장 더 가세요. 바브 엘샤리야역에서 내려 걸어가면 시장이 나와요.':'바브 엘샤리야역에서 타면 다음은 아타바역, 그다음은 나세르역이에요. 두 정거장만 가면 되죠. 내려서 왼쪽으로 걸으면 탈라트 하르브 광장이 나와요.'}
  ]
 }
 function talkGuide(id,origin){
  if(chatting()||!art[id])return;
  const names={salwa:'버스 안내원 살와',mounir:'동네 어르신 무니르',mazen:'역무원 마젠',farida:'역무원 파리다'};
  showConversation(names[id],art[id],guidePages(id,origin,route?.stations),id==='mounir'?'drive-cairo':id==='salwa'?'terminal':'platform')
 }

 // Only the still cells in traveler-9af1544a0d have a baked-in matte.
 // Scan spans in each original 140 x 160 cell: [first row, last row, left, right].
 // Keep both shoe contours, socks, white highlights and all four walking frames.
 const stanceSpans={
  1:[[126,127,69,70],[128,128,68,70],[129,129,68,69],[130,130,67,69],
     [131,131,67,69],[132,133,66,69],[134,135,65,69],[136,137,65,68],
     [138,140,64,68],[141,141,65,68],[142,145,66,67]],
  3:[[125,127,68,69],[128,128,67,68],[129,130,67,68],[131,133,67,67],
     [134,137,66,67],[138,140,66,66]],
  6:[[140,140,77,78],[141,141,76,78],[142,142,74,78],[143,143,74,77],[144,146,74,75]],
  8:[[141,143,72,73]],
  9:[[130,131,67,67],[132,133,66,68],[134,135,67,68],[136,139,68,68],[140,140,68,69]]
 };
 const metroStills=new Map();
 function metroPerson(c,pose,dir,stride,moving,w,h,sole){
  const row=(girl?5:0)+Math.min(dir,8-dir);
  if(moving||!stanceSpans[row])return pose.paint(c,atlas,girl,dir,stride,moving,w,h,sole);
  if(!metroStills.has(row)){
   const frame=can(140,160),f=frame.getContext('2d');
   f.drawImage(atlas,0,row*160,140,160,0,0,140,160);
   for(const [top,bottom,left,right] of stanceSpans[row])f.clearRect(left,top,right-left+1,bottom-top+1);
   metroStills.set(row,frame)
  }
  c.drawImage(metroStills.get(row),-w/2,sole-h,w,h)
 }
 // One platform pixel per cell. The coordinates are relative to the sole of the stand.
 const wayOut={x:1138,y:548,width:136,height:154,foot:24,margin:10};
 function makeExitPost(){
  const {width:w,height:h,margin:m}=wayOut;
  const tile=can(w+m*2,h+m*2),c=tile.getContext('2d');
  c.translate(m,m);
  const ink='#201f36',shade='#653b36',bronze='#a05d29',gold='#e6a442',sun='#ffdb74',glint='#fff4bf';
  const dot=(x,y,a,b,color)=>rect(c,x,y,a,b,color);
  // Stepped corners and metal highlights match the gold moulding on the tiled columns.
  function slab(x,y,a,b,steps,color){
   for(let v=0;v<b;v++){
    const d=steps[Math.min(v,b-1-v)]||0;dot(x+d,y+v,a-2*d,1,color)
   }
  }
  function collar(y,r,height){
   slab(68-r,y,r*2,height,[2,1],ink);
   dot(70-r,y+2,2*r-4,height-4,shade);
   dot(70-r,y+2,2*r-5,height-5,gold);
   dot(71-r,y+2,2*r-6,1,sun);
   dot(70-r,y+3,2,Math.max(1,height-6),bronze);
   dot(68-(r>>1),y+2,Math.ceil(.4*r),height-5,glint);
   dot(70,y+3,Math.floor(.48*r),height-5,bronze)
  }
  dot(61,67,14,72,ink);dot(63,68,10,70,bronze);dot(64,68,5,70,sun);
  dot(65,73,2,41,glint);dot(69,68,1,70,gold);dot(72,68,1,70,sun);
  collar(71,11,9);dot(63,80,10,2,shade);dot(64,82,6,2,gold);
  collar(123,11,8);
  dot(57,130,22,13,ink);dot(59,131,18,10,'#085169');
  for(const i of [60,67,74]){
   dot(i,132,2,7,'#13a7a0');dot(i-1,134,4,3,sun);dot(i,135,2,1,bronze)
  }
  collar(138,16,9);collar(144,wayOut.foot,10);
  // Recessed, green enamel panel. Use short stepped bands, including the bevel.
  slab(0,0,w,72,[7,5,3,2,2,1,1],ink);
  slab(2,2,132,67,[6,4,2,2,1,1],shade);
  slab(2,2,131,64,[6,4,2,2,1,1],gold);
  slab(3,3,129,60,[5,3,2,1,1],sun);
  dot(9,2,91,2,glint);dot(3,8,1,36,glint);
  dot(109,3,15,1,glint);dot(44,64,55,1,bronze);
  slab(6,6,124,56,[4,2,1,1],ink);
  slab(8,8,120,52,[3,1,1],'#083744');
  slab(9,9,118,49,[2,1],'#08555a');
  slab(9,9,118,34,[2,1],'#086562');
  slab(9,9,118,16,[2,1],'#0c726b');
  dot(12,9,112,1,'#49a691');dot(9,11,1,29,'#319588');
  dot(13,58,109,1,'#237772');
  for(const x of [12,121])for(const y of [12,53])if(x===12||y===12){
   dot(x,y,3,3,ink);dot(x,y,2,2,sun);dot(x,y,1,1,glint)
  }
  dot(58,14,1,40,'#063c48');dot(59,14,1,40,'#68b5a1');
  const cream='#fff9db';
  // An open door and an arrow pointing toward the street.
  dot(19,17,22,4,cream);dot(19,21,4,30,cream);dot(23,47,18,4,cream);
  dot(37,21,4,4,cream);dot(37,43,4,4,cream);
  dot(28,31,18,6,sun);dot(28,31,16,1,glint);
  for(let j=0;j<6;j++)dot(42+j*2,23+j*2,2,22-j*4,sun);
  // Draw 출구 / EXIT in the same grid as the door. No font fallback or antialiasing.
  function type(x,y,f){
   const r=(a,b,l,k)=>dot(x+a,y+b,l,k,f);
   r(8,0,11,3);r(2,4,23,3);
   for(let j=0;j<3;j++){r(8-j*3,7+j,6,2);r(14+j*3,7+j,6,2)}
   r(0,12,27,3);r(11,15,5,2);
   r(3,17,21,3);r(20,19,4,4);r(3,21,21,3);r(3,24,4,2);r(3,25,21,3);
   r(33,1,23,4);r(51,5,5,9);r(31,14,27,4);r(42,18,5,10)
  }
  type(65,14,'#00343c');type(65,12,cream);
  const latin=[
   ['11111','10000','10000','11110','10000','10000','11111'],
   ['10001','10001','01010','00100','01010','10001','10001'],
   ['11111','00100','00100','00100','00100','00100','11111'],
   ['11111','00100','00100','00100','00100','00100','00100']
  ];
  latin.forEach((glyph,k)=>glyph.forEach((row,i)=>{
   for(let j=0;j<row.length;j++)if(row[j]==='1')dot(69+k*13+j*2,43+i*2,2,2,'#ffe58e')
  }));
  // Cache a small outline and the touch mask from the exact same silhouette.
  const glow=can(tile.width,tile.height),g=glow.getContext('2d');
  for(const [r,col] of [[7,'#ffa809'],[3,'#fff5a1']]){
   const layer=can(tile.width,tile.height),a=layer.getContext('2d');
   for(let row=-r;row<=r;row++){
    const k=Math.round(Math.sqrt(r*r-row*row));
    a.drawImage(tile,-k,row);a.drawImage(tile,k,row)
   }
   a.globalCompositeOperation='source-in';rect(a,0,0,tile.width,tile.height,col);g.drawImage(layer,0,0)
  }
  return {tile,glow,mask:g.getImageData(0,0,tile.width,tile.height).data}
 }
 let exitArt;
 function drawExit(c,active){
  const {width,height,margin}=wayOut,{tile,glow}=exitArt??=makeExitPost();
  const left=-width/2-margin,top=-height-margin;
  c.save();c.translate(wayOut.x,wayOut.y);
  shadow(c,-5,-1,34,6,'#39253864');
  c.save();c.scale(1,-.85);c.globalAlpha=.17;
  c.drawImage(tile,margin+width/2-26,margin+height-39,52,39,-26,-39,52,39);c.restore();
  if(active){
   c.save();c.shadowColor='#ffc10e';c.shadowBlur=reduced.matches?8:10+4*Math.sin(performance.now()*.005);
   c.drawImage(glow,left,top);c.restore()
  }
  c.drawImage(tile,left,top);c.restore()
 }
 function exitHit(x,y){
  const {width,height,margin}=wayOut,{tile,mask}=exitArt??=makeExitPost();
  const u=Math.floor(x-wayOut.x+width/2+margin),v=Math.floor(y-wayOut.y+height+margin);
  return u>=0&&v>=0&&u<tile.width&&v<tile.height&&mask[(v*tile.width+u)*4+3]>0
 }

 // Keep the original portrait, hand and keys. Both legs have their own
 // weight-bearing interval, swing, toe lift and knee, on the sprite grid.
 function driverStep(c,at){
  const a=at.stride*Math.PI*2,mix=Math.sin(a*.5),swing=Math.sin(a),bob=-3*swing*swing;
  c.translate(-48,-125);c.scale(.5,.5);c.lineJoin='round';
  const ink='#160e1b';
  function leg(front){
   const direction=front?1:-1,hip=front?85:113;
   const plant=Math.min(1,4*mix);
   const reach=direction*swing*(at.front?14:23);
   const lift=Math.max(0,Math.cos(a)*direction)*mix*12;
   const ankle=(front?76:110)+reach+direction*plant*(at.front?9:17);
   const bottom=(front?230:228)-lift+(at.front?reach*.90:0);
   const knee=(hip+ankle)*.5+lift*.84+Math.max(reach,0)*.24;
   const seam=195-lift*.45;
   c.save();c.translate(ankle,bottom);c.rotate(-reach*.009+lift*.027);
   shape(c,'M-14 -6L11 -7Q15 1 22 3Q31 5 30 14Q29 19 23 19H-1L-5 17H-15L-16 7Z','#512e25',ink,2.6);
   shape(c,'M-15 12L-6 12Q2 16 29 12L28 17H1L-5 15H-15Z','#241720');
   shape(c,'M-7 10Q-3 4 9 2L16 3Q25 5 27 10L15 12L0 12Z','#87513a');
   shape(c,'M5 9Q13 5 20 8L19 10H6Z','#dda274');
   shape(c,'M-3 -3L8 -4M1 0L12 -1',null,'#bc8160',1.6);
   c.restore();
   const legPath=new Path2D('M'+(hip-16)+' '+(154+bob)+' Q'+(hip-24)+' 170 '+(knee-15)+' '+(seam-7)+' L'+(knee-16)+' '+(seam+4)+' L'+(ankle-14)+' '+(bottom-13)+' l-2 6 2 10 Q'+ankle+' '+(bottom-5)+' '+(ankle+14)+' '+(bottom+2)+' l1 -8 -2 -5 L'+(knee+14)+' '+(seam+5)+' Q'+(knee+18)+' '+(seam-1)+' '+(hip+16)+' '+(155+bob)+'Z');
   shape(c,legPath,front?'#35314e':'#28243f',ink,2.6);
   c.save();c.clip(legPath);
   shape(c,'M'+(hip+8)+' 156 Q'+(knee+10)+' 196 '+(ankle-11)+' '+(bottom-8)+' L'+(ankle+8)+' '+(bottom-17)+' l12 23 43 -83Z','#14142888');
   shape(c,'M'+(hip-7)+' 160L'+(knee-9)+' '+seam+' l3 4 L'+(ankle-11)+' '+(bottom-11)+' M'+(ankle-13)+' '+(bottom-7)+'l16 -6 11 3',null,front?'#514e6c':'#39334f',3);
   c.restore()
  }
  leg(false);leg(true);
  c.save();c.translate(0,bob);c.translate(96,156);c.rotate(.026*swing);c.translate(-96,-156);
  c.clip(new Path2D('M0 0H192V194H129L130 158L106 159L102 165L107 176L105 182L79 184L78 173L82 160L64 157L0 154Z'));
  c.drawImage(art.npc,0,0,192,192,0,0,192,192);c.restore()
 }
 const stationName=key=>key==='cairo'?'나세르역':'바브 엘샤리야역';
 const marks=new Map();
 function drawStop(c,s,lit){
  const metro=s.id==='metro',pic=metro?art.entrance:art.shelter;
  const z=s.w/pic.width,base=metro?547:528;
  c.save();c.translate(s.x-s.w/2,s.y-base*z);c.scale(z,z);
  shadow(c,pic.width*.51,base-4,pic.width*.49,21,'#31192f52');
  if(lit){
   if(!marks.has(pic)){
    const halo=can(pic.width+72,pic.height+72),g=halo.getContext('2d'),edge=can(halo.width,halo.height);
    for(const [w,tint] of [[11,'#ffbd13'],[6,'#fff9a7']]){
     g.clearRect(0,0,halo.width,halo.height);
     for(let i=0;i<24;i++)g.drawImage(pic,36+Math.cos(i*Math.PI/12)*w,36+Math.sin(i*Math.PI/12)*w);
     g.globalCompositeOperation='source-in';rect(g,0,0,halo.width,halo.height,tint);g.globalCompositeOperation='source-over';
     if(w===11)edge.getContext('2d').drawImage(halo,0,0)
    }
    g.globalCompositeOperation='destination-over';g.drawImage(edge,0,0);
    g.globalCompositeOperation='destination-out';
    for(let k=0;k<7;k++)g.drawImage(pic,36,36);
    if(metro)g.clearRect(232,245,401,68);else g.clearRect(174,192,454,290);
    marks.set(pic,halo)
   }
   c.save();c.shadowColor='#ffce00';c.shadowBlur=reduced.matches?10:13+6*Math.sin(performance.now()*.005);c.drawImage(marks.get(pic),-36,-36);c.restore()
  }
  c.drawImage(pic,0,0);
  if(metro)letters(c,stationName(s.key),394,175,41,'#fff4b4');
  else{
   box(c,238,121,346,64,8,'#123f53','#edb450',5);
   letters(c,s.key==='airport'?'카이로 도심행':'국제공항행',411,156,43,'#fff6c6')
  }
  c.restore()
 }
 function letters(c,txt,x,y,size,col){
  c.save();c.font=size+'px Jua,Travel,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(txt,x,y);c.restore()
 }
 const service=document.createElement('dialog');
 service.id='transport';service.setAttribute('aria-label','대중교통');
 service.innerHTML=`<div id="stopCard">
  <div class="cabBar"><div><span>카이로 국제공항 · 버스 승차장</span><h2>도심으로 갈까요?</h2></div></div>
  <div class="busView"><img alt="파란색과 흰색의 카이로 버스" src="cai/coach.webp"></div>
  <div class="cabFoot"><div id="busRoute"></div><button id="busGo">버스 타기</button></div></div>
  <div id="metroView" hidden><canvas id="rail" width="1280" height="720" tabindex="0" aria-label="승강장 왼쪽에 역무원 마젠이 있어요. 가운데 열린 문 앞으로 걸어가면 열차를 탈 수 있어요."></canvas>
  <div id="railName" hidden></div>
  <button id="railLeave" hidden>역 나가기</button>
  <button id="railTalk" aria-describedby="railName" aria-haspopup="dialog" hidden>${npcTalkLabel}</button><button id="railBoard" hidden>열차 타기</button></div>
  <div id="railWait" role="status" hidden>승강장으로 내려가고 있어요.</div>
  <button class="transitClose" aria-label="닫기">×</button>`;
 document.body.append(service);
 const child=id=>service.querySelector('#'+id),canvas=child('rail'),askStaff=child('railTalk'),board=child('railBoard'),quit=service.querySelector('.transitClose');
 const leave=child('railLeave'),railName=child('railName');
 const g=canvas.getContext('2d'),railGait=TravelerGait.create(130);
 let route=null,raf=0,railPlayer,joystick=null,railLast=0;
 const walkingKeys=new Set(),serviceActive=()=>service.open;
 const onPlatform=()=>service.open&&route?.kind==='metro'&&!child('metroView').hidden;
 wireDialog(service,quit,()=>!onPlatform());
 service.addEventListener('cancel',e=>{if(onPlatform())e.preventDefault()});
 service.addEventListener('close',()=>{if(!service.open)stopService()});
 function stopService(){
  if(route?.kind==='metro')StreetPeople.clear()
  route=null;joystick=null;walkingKeys.clear();cancelAnimationFrame(raf);
  if(service.open)service.close();
  service.inert=false;frameShell.inert=blockedByMenu;localBar()
 }
 function warmService(id){
  if(id==='metro')warmGuide((route?.origin||journey?.dest?.key)==='khan'?'farida':'mazen');
  const files=id==='metro'?['platform','cabin']:['coach','drive-cairo'];
  return Promise.all(files.map(k=>loadImg(k,'cai/'+k+'.webp'))).then(()=>true,()=>false)
 }
 function loadServiceStill(job){
  if(reduced.matches)return;
  // A failed or slow still never delays a ride. Retry on boarding.
  loadImg(job.photo,'cai/'+job.photo+'.webp').catch(()=>{})
 }
 async function openService(kind,source){
  if(service.open)return;
  const origin=source?.key||'airport',metro=kind==='metro';
  const key=origin==='airport'||origin==='khan'?'cairo':metro?'khan':'airport';
  const dest=allStops.find(p=>p.key===key),job=route={kind,source,origin,dest,photo:'window-'+kind+'-'+key+'-'+sexKey()};
  loadServiceStill(job);
  const label=allStops.find(p=>p.key===origin).name;
  child('stopCard').hidden=metro;child('metroView').hidden=true;child('railWait').hidden=!metro;
  service.classList.toggle('station',metro);service.setAttribute('aria-label',metro?stationName(origin)+' 승강장':label+' 버스 승차장');
  quit.hidden=metro;quit.setAttribute('aria-label','닫기');
  if(metro){
   const staff=origin==='cairo'?'역무원 마젠':'역무원 파리다';
   railName.textContent=staff;
   railName.style.left=railGuide.x/12.8+'%';
   canvas.setAttribute('aria-label','승강장 왼쪽의 '+staff+'에게 말을 걸 수 있어요. 가운데는 열차, 오른쪽은 출구예요.')
  }
  const button=child('busGo');
  if(metro){
   child('railWait').textContent='승강장으로 내려가고 있어요.';
   railGuide.id=origin==='cairo'?'mazen':'farida';
   railGuide.k=origin==='cairo'?1.19:1.13;
   job.stations=[stationName(origin),'아타바역',stationName(key)]
  }else{
   service.querySelector('span').textContent=label+' · 버스 승차장';
   service.querySelector('h2').textContent=key==='airport'?'공항으로 돌아갈까요?':'카이로 도심으로 갈까요?';
   service.querySelector('.busView').classList.toggle('terminal',origin==='airport');
   child('busRoute').innerHTML=key==='airport'?'시내버스에서 공항 셔틀로<br>갈아타고 공항에 도착해요.':'공항 셔틀에서 시내버스로<br>갈아타고 도심에 도착해요.';
   button.disabled=true;button.textContent='준비 중'
  }
  if(metro){field.append(service);frameShell.inert=true;service.show();localBar()}
  else{document.body.append(service);service.showModal()}
  const ready=await warmService(kind);
  if(!service.open||job!==route)return;
  if(!ready){
   quit.hidden=false;child('railWait').hidden=false;child('stopCard').hidden=true;
   child('railWait').innerHTML='그림을 불러오지 못했어요. <button>다시 시도</button>';
   child('railWait').querySelector('button').onclick=()=>{stopService();openService(kind,source)};return
  }
  if(!metro){button.disabled=false;button.textContent='버스 타기';button.focus({preventScroll:true});return}
  child('railWait').hidden=true;child('metroView').hidden=false;
  railName.hidden=leave.hidden=true;localBar();
  railPlayer={x:644,y:667,dir:4,steps:0,walk:false};
  canvas.focus({preventScroll:true});board.hidden=askStaff.hidden=true;railGait.reset();railLast=performance.now();
  platformTick(railLast)
 }
 function depart(){
  if(!route||!service.open||chatting())return;
  const j=route;
  if(j.source?(mode!=='visit'||destFrame!==j.source.frame):mode!=='idle')return;
  if(j.kind==='metro'){
   if(child('metroView').hidden||!atDoor())return;
   j.player={...railPlayer}
  }
  if(j.source){previousFrame=destFrame;destFrame=null;frameShell.hidden=true;leaveVisit();field.inert=false}
  mode='boarding';stopService();ui();time=0;localSource=null;gait.reset();
  loadServiceStill(j);
  journey={...j,printSeen:false,end:j.kind==='bus'?8.4:8.2};last=performance.now();
  field.classList.remove('cabWaiting');field.classList.add('cabRide');$('#skip').focus({preventScroll:true});
  loadPlace(j.dest);
  if(on&&window.AudioContext)try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume()}catch{}
  if(reduced.matches)finishRide();else draw(last)
 }
 child('busGo').onclick=board.onclick=depart;
 const atDoor=()=>Math.abs(railPlayer.x-640)<148&&railPlayer.y<=561;
 const nearExit=()=>byGuide(railPlayer.x,railPlayer.y,wayOut,160,172)<=1;
 function exitStation(){
  if(!onPlatform()||!nearExit()||chatting())return;
  release();
  const source=route.source;
  stopService();
  source?.frame?.contentWindow.focus()
 }
 leave.onclick=exitStation;
 const nearStaff=()=>!!art[railGuide.id]&&byGuide(railPlayer.x,railPlayer.y,railGuide,128,133)<=1;
 function askAttendant(){
  if(!service.open||route?.kind!=='metro'||!nearStaff()||chatting())return;
  release();
  railPlayer.walk=false;
  railPlayer.dir=TravelerGait.face(railPlayer.dir,railGuide.x-railPlayer.x,railGuide.y-railPlayer.y);
  drawPlatform(g,route,railPlayer,false);
  talkGuide(railGuide.id,route.origin)
 }
 askStaff.onclick=askAttendant;
 const directions=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'];
 service.addEventListener('keydown',e=>{
  if(child('metroView').hidden||chatting()||paused())return;
  if(directions.includes(e.code)){walkingKeys.add(e.code);e.preventDefault()}
  if(['Enter','Space'].includes(e.code)&&e.target===canvas){e.preventDefault();if(!e.repeat){if(nearExit())exitStation();else if(nearStaff())askAttendant();else if(atDoor())depart()}}
 });
 service.addEventListener('keyup',e=>walkingKeys.delete(e.code));
 const release=()=>{joystick=null;walkingKeys.clear()};
 window.addEventListener('blur',release);
 canvas.onpointerdown=e=>{
  if(!e.isPrimary)return;
  if(!onPlatform()||paused()||joystick||e.button!==0)return;
  if(e.cancelable)e.preventDefault();
  canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
  joystick={x:e.clientX,y:e.clientY,id:e.pointerId,dx:0,dy:0,drag:false}
 };
 canvas.onpointermove=e=>{
  if(joystick?.id!==e.pointerId)return;
  const j=joystick;j.dx=e.clientX-j.x;j.dy=e.clientY-j.y;if(Math.hypot(j.dx,j.dy)>7)j.drag=true
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(joystick?.id===e.pointerId)joystick=null};
 canvas.onpointerup=e=>{
  if(joystick?.id!==e.pointerId)return;
  const tap=!joystick.drag;joystick=null;const r=canvas.getBoundingClientRect(),x=1280*(e.clientX-r.left)/r.width,y=720*(e.clientY-r.top)/r.height;
  if(tap&&nearExit()&&exitHit(x,y)){exitStation();return}
  if(tap&&nearStaff()&&guideHit(x,y,railGuide)){askAttendant();return}
  if(tap&&atDoor()&&Math.abs(x-640)<116&&y>216&&y<460)depart()
 };
 attachWalkPad(canvas,id=>joystick?.id===id&&onPlatform()&&!paused());
 function platformTick(t){
  if(!service.open||!route||child('metroView').hidden)return;
  if(chatting()||paused()){release();railLast=t;raf=requestAnimationFrame(platformTick);return}
  const p=railPlayer,dt=clamp((t-railLast)/1000,0,.05);railLast=t;
  const held=(a,b)=>+(walkingKeys.has(a)||walkingKeys.has(b));
  let u=held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'),v=held('ArrowDown','KeyS')-held('ArrowUp','KeyW');
  if(joystick?.drag){u=joystick.dx;v=joystick.dy;if(Math.hypot(u,v)<6)u=v=0}
  const len=Math.hypot(u,v)||1;
  let x=clamp(p.x+u/len*dt*300,55,1225),y=clamp(p.y+v/len*dt*300,505,690);
  if(art[railGuide.id]&&byGuide(x,y,railGuide,46,23)<1){
   if(byGuide(p.x,y,railGuide,46,23)>=1)x=p.x;
   else if(byGuide(x,p.y,railGuide,46,23)>=1)y=p.y;
   else{x=p.x;y=p.y}
  }
  if(Math.abs(x-wayOut.x)<wayOut.foot+7&&Math.abs(y-wayOut.y)<12){
   if(Math.abs(p.x-wayOut.x)>=wayOut.foot+7)x=p.x;
   else y=p.y
  }
  const d=Math.hypot(x-p.x,y-p.y);p.walk=d>0;if(p.walk)p.dir=TravelerGait.face(p.dir,u,v);
  p.steps+=d;p.x=x;p.y=y;
  board.hidden=!atDoor();board.style.left=x/12.8+'%';board.style.top=(y-151)/7.2+'%';
  askStaff.hidden=railName.hidden=!nearStaff();
  if(!askStaff.hidden){
   const head=(railGuide.y-127*railGuide.k)/7.2;
   railName.style.top='calc('+head+'% - 7px)';
   askStaff.style.left=board.style.left;
   askStaff.style.top=board.style.top
  }
  leave.hidden=!nearExit();
  if(!leave.hidden){
   leave.style.left='clamp(max(9%, 50px), '+x/12.8+'%, 100% - max(9%, 50px))';
   leave.style.top=board.style.top
  }
  drawPlatform(g,route,p,atDoor());
  if(!atDoor()&&!nearStaff()&&!nearExit()){
   const hint=x<490?'오른쪽으로 가면 열차와 출구가 있어요.':x>820?'출구 표지판에 다가가세요.':'위쪽은 열차, 오른쪽은 출구예요.';
   platformHint(g,hint,x<460)
  }
  raf=requestAnimationFrame(platformTick)
 }
 function railLine(c,j,progress,boarding){
  c.save();c.translate(640,0);
  if(boarding&&onPlatform()){
   // Keep the route below the travel menu and above the doors.
   const width=field.clientWidth;
   c.translate(0,width<480?169:width<570?119:width<=760?104:90);
   if(width<480)c.scale(.94,.8);
   box(c,-432,2,864,80,12,'#142f41','#1d192a',5);
   box(c,-429,5,858,74,10,null,'#e3ae5c',2);
   box(c,-414,15,88,53,12,'#11785e','#92e9ac',2);
   letters(c,'3호선',-370,43,27,'#fff8da');
   const stops=[-197,46,281];
   for(let i=0;i<3;i++){
    const a=stops[i];
    letters(c,j.stations[i],a,32,28,i?'#fff9e6':'#ffda73');
    if(i<2){
     rect(c,a,58,stops[i+1]-a,5,'#59ba9c');
     const mid=(a+stops[i+1])/2;
     c.save();c.translate(mid,60);shape(c,'M-6 -9L8 0L-6 9Z','#ffdb79');c.restore()
    }
    shadow(c,a,60,9,9,'#fff3c9');shadow(c,a,60,5,5,i?'#20816e':'#f19122')
   }
   c.restore();return
  }
  box(c,-399,17,798,99,15,'#101e31','#201b28',5);
  box(c,-394,21,788,90,11,'#142f41','#f1bb5e',2);
  box(c,-375,37,90,59,15,'#11785e','#92e9ac',2);
  letters(c,'3호선',-330,69,28,'#fff8da');
  const spots=[-180,26,246];
  rect(c,-180,82,426,7,'#418179');
  const x=lerp(spots[Math.floor(progress)],spots[Math.min(2,Math.floor(progress)+1)],progress%1);
  rect(c,-180,82,x+180,7,'#f7c45e');
  for(let i=0;i<3;i++){
   const active=Math.abs(i-progress)<.06;
   letters(c,j.stations[i],spots[i],53,i===0||i===2?29:26,active?'#ffda73':'#ecfff7');
   shadow(c,spots[i],85,10,10,'#fff9de');shadow(c,spots[i],85,6,6,i<=progress?'#f6a82a':'#157663')
  }
  shadow(c,x,85,14,14,'#ffce55');shadow(c,x,85,7,7,'#784124');
  if(boarding){
   box(c,-235,120,470,49,9,'#112b3eed','#f1bb5e',2);
   letters(c,j.dest.name+' 방면',0,147,29,'#fff6d8')
  }
  c.restore()
 }
 function platformHint(c,text,right=false){
  c.save();
  const w=438,u=right?1280-w-23:23;
  box(c,u,633,w,55,25,'#102641ed','#ffd686',2);letters(c,text,u+w/2,662,25,'#fffce8');c.restore()
 }
 function drawPlatform(c,j,p,nearDoor,closing=0){
  c.drawImage(art.platform,0,0,1280,720);railLine(c,j,0,true);
  if(nearDoor){
   c.save();c.shadowBlur=reduced.matches?9:14+6*Math.sin(performance.now()*.005);c.shadowColor='#ff9e00';
   box(c,521,215,238,241,6,null,'#ffbc12',10);box(c,521,215,238,241,6,null,'#fff7b3',4);c.restore()
  }
  const waiting=service.open&&!chatting()&&!nearDoor,staff=()=>drawGuide(c,railGuide,p.x,waiting&&nearStaff(),waiting);
  const atStation=service.open&&StreetPeople.transit(c,'metro')
  if(p.y>=railGuide.y)staff();
  if(p.y>=wayOut.y)drawExit(c,waiting&&nearExit());
  shadow(c,p.x,p.y,36,9);
  c.save();c.translate(p.x,p.y);
  if(p.dir>4)c.scale(-1,1);
  const z=p.size||1;metroPerson(c,railGait,p.dir,p.steps,p.walk,126*z,144*z,3);c.restore();
  if(p.y<wayOut.y)drawExit(c,waiting&&nearExit());
  if(p.y<railGuide.y)staff();
  if(atStation)StreetPeople.speak(c,p.x,p.y);
  if(closing>0){
   c.save();c.beginPath();c.rect(520,216,240,240);c.clip();
   for(const facing of [1,-1]){
    c.save();c.translate(640+facing*120*(1-closing),216);c.scale(facing,1);
    const metal=c.createLinearGradient(0,0,118,0);
    for(const [i,tint] of [[0,'#665768'],[.07,'#b4a6a9'],[.35,'#f2dcd3'],[.8,'#b8adb5'],[1,'#746c85']])metal.addColorStop(i,tint);
    box(c,1,-3,120,244,2,metal,'#151627',4);rect(c,3,2,114,6,'#ffe2b2');
    box(c,23,39,75,94,10,'#132a48','#fef8dc',7);box(c,23,39,75,94,10,null,'#121327',4);
    shape(c,'M26 96L80 42H93L26 109ZM26 86L70 42H75L26 91Z','#819ac04a');
    rect(c,4,229,113,5,'#62586f');c.restore()
   }
   c.restore()
  }
 }
 function carriage(c,j,t){
  const first=phase(t,0,2.55),second=phase(t,3.33,5.97),progress=first+second;
  const moving=4*(first*(1-first)+second*(1-second)),distance=progress*1990;
  c.save();c.translate(0,Math.sin(t*12)*moving*1.25);
  c.drawImage(art.cabin,0,-2,1280,724);
  // Tunnel lights move only behind the four glass panes. Keep frames and handles fixed.
  c.save();c.beginPath();
  for(const [x,y,w,h,r] of [[58,230,392,140,18],[830,230,390,140,18],[539,204,73,161,17],[666,204,77,161,17]]){
   c.moveTo(x+r,y);c.roundRect(x,y,w,h,r)
  }
  c.clip();rect(c,0,190,1280,192,'#101932');
  for(let i=-1;i<8;i++){
   const u=227*i-distance%227;
   rect(c,u,194,17,190,'#172844');rect(c,u+12,194,4,200,'#253451');
   const b=c.createRadialGradient(u+79,271,2,u+79,271,86);
   b.addColorStop(0,'#ffe2927c');b.addColorStop(1,'#5380df00');rect(c,u-11,189,179,184,b);
   rect(c,u+32,264,95,8,'#fff0b9');rect(c,u+32,272,95,3,'#faa34e')
  }
  for(let k=0;k<3;k++){
   const x=1990*k-distance;
   if(Math.abs(x)>1350)continue;
   rect(c,x-62,184,1400,211,'#acbea9');rect(c,x-62,296,1400,89,'#27616a');
   for(let i=0;i<=12;i++){
    const u=x-62+i*119;
    rect(c,u,191,4,122,'#797e79');rect(c,u,199,118,10,'#ffe2a7');rect(c,u,300,118,9,'#d7b356')
   }
   for(const at of [244,1040]){
    box(c,x+at-142,241,284,66,9,'#14334c','#f7d188',4);
    letters(c,j.stations[k],x+at,277,34,'#fff6cb')
   }
  }
  c.fillStyle='#6983a126';c.fillRect(0,188,1280,200);
  for(let x=83;x<1380;x+=295)shape(c,'M'+x+' 370l147 -180h38L'+(x+38)+' 370Z','#bcdafa2a');
  c.restore();
  const outbound=j.dest.key==='khan',stand=outbound?869:411;
  shadow(c,stand,588,70,13);
  c.save();c.translate(stand+Math.sin(t*4.5)*3*moving,588);
  if(outbound)c.scale(-1,1);
  metroPerson(c,gait,1,0,false,224,256,4);c.restore();c.restore();
  // Keep both station indicators, the other window and the traveler visible.
  rideStill(c,art[j.photo],t-(outbound?.55:3.04),outbound?244:1036,373,388,outbound?-.05:.05);
  railLine(c,j,progress,false);
  driveHint(c,progress>=1.97?'도착했어요! '+j.dest.name+'으로 나가요.':first<.97?'다음 역은 아타바역이에요.':second<.04?'아타바역이에요. 한 정거장 더 가요!':'이번 역은 '+j.stations[2]+'이에요.');
  dip(c,1-phase(t,0,.22))
 }
 function coach(c,angle,door,passenger,shuttle){
  const pic=art.coach;c.drawImage(pic,0,0);
  for(const x of [385,1156]){
   c.save();c.translate(x,367);c.rotate(angle);c.beginPath();c.arc(0,0,56,0,Math.PI*2);c.clip();c.drawImage(pic,-x,-367);c.restore()
  }
  if(door>0){
   c.save();c.beginPath();c.rect(580,117,152,264);c.clip();
   rect(c,578,112,158,276,'#121e2f');rect(c,593,131,128,179,'#35475a');rect(c,598,134,119,87,'#a4d5dd');rect(c,602,136,111,84,'#437e99');
   c.drawImage(pic,376,124,120,120,602,136,111,119);
   rect(c,599,136,114,171,'#16274073');
   rect(c,602,269,111,7,'#7e9194');rect(c,602,276,111,27,'#162740');
   for(let x=615;x<704;x+=7)rect(c,x,282,4,13,'#3e5067');
   for(let i=0;i<3;i++){
    const y=309+i*25;
    rect(c,583,y,150,20,'#728293');rect(c,583,y+1,150,4,'#b9c2c3');
    rect(c,583,y+12,150,6,'#293746');rect(c,583,y+17,150,5,'#e6aa32');rect(c,583,y+17,150,2,'#ffe295')
   }
   for(const x of [604,709]){
    rect(c,x-2,121,10,200,'#3b3240');rect(c,x,124,6,197,'#eba043');rect(c,x+1,126,2,191,'#ffe692')
   }
   for(const sign of [-1,1]){
    const x=sign===1?656:580;
    c.drawImage(pic,x,117,76,266,x+sign*72*door,117,76,266)
   }
   c.restore()
  }
  if(passenger>0){
   c.save();c.globalAlpha=passenger;c.beginPath();c.rect(753,121,143,126);c.clip();
   c.drawImage(atlas,0,(girl?6:1)*160,140,160,737,120,169,193);
   rect(c,752,121,145,126,'#83c5dc30');shape(c,'M766 247L858 120H880L788 247Z','#dfefff26');c.restore()
  }
  if(shuttle){
   box(c,766,304,267,56,12,'#125179','#f7dea6',3);
   letters(c,'AIRPORT',853,334,32,'#ffefb9');
   shape(c,'M945 327H961L952 313H960L975 327H991Q1003 333 991 338H975L960 351H952L961 338H945L938 345H932L935 332L932 319H938Z','#ffe9a5')
  }
  letters(c,shuttle?'공항 셔틀':journey.dest.key==='airport'?'공항행':'도심행',1232,80,30,'#ffdd75')
 }
 function busTrip(c,t){
  const j=journey,toCity=j.dest.key==='cairo',p=clamp((t-2.33)/6.07),u=smooth(p);
  const shuttle=toCity? t<4.43 : t>=4.43;
  const sky=art['drive-cairo'];
  if(!shuttle)c.drawImage(sky,54+1240*u,0,sky.height*1280/432,sky.height,0,0,1280,432);
  else c.drawImage(art.terminal,330*u,100,1338,451,0,0,1280,432);
  pavement(c,u,j.dest.key,routes[j.dest.key]);
  const z=.68,ground=593,left=120+118*u+1180*p**(toCity?7:13),door=phase(t,.12,.48)-phase(t,1.56,2.03);
  shadow(c,left+518,ground,512,21,'#11173694');
  c.save();c.translate(left,ground-430*z+Math.sin(t*12)*p*(1-p)*4);c.scale(z,z);
  coach(c,(5950*u+left-120)/(z*61),door,phase(t,1.64,2.02),shuttle);c.restore();
  if(t<1.62){
   const a=phase(t,.25,1.23),b=phase(t,.98,1.60),x=lerp(391,566,a),y=lerp(622,ground-(430-324)*z,b);
   shadow(c,x,y,35*(1-b),8*(1-b));
   c.save();c.translate(x,y);c.globalAlpha=1-phase(t,1.34,1.59);
   const size=1-.24*b;
   gait.paint(c,atlas,girl,b>.05?4:2,176*a+b*87,t>.25,132*size,151*size,3);c.restore()
  }
  const transfer=phase(t,3.87,4.32)-phase(t,4.53,4.99);
  if(transfer>0){
   dip(c,transfer*.89);
   c.save();c.globalAlpha=transfer;
   box(c,280,262,720,196,23,'#13394f','#f4bb6f',5);
   letters(c,'공항 버스 터미널',640,323,35,'#ffdf90');
   letters(c,toCity?'공항 셔틀   →   시내버스':'시내버스   →   공항 셔틀',640,399,49,'#fff9e5');
   c.restore()
  }
  // Wait until the transfer has cleared, then show the destination outside.
  rideStill(c,art[j.photo],t-5.05,toCity?230:1050,352,378,toCity?-.05:.05);
  const end=toCity?'카이로 도심':'카이로 국제공항';
  box(c,30,29,297,69,13,'#12334bee','#ffdc83',3);letters(c,end+' 방면',179,66,30,'#fff6cf');
  driveHint(c,t<1.58?'버스에 올라타요.':t<3.53?'출발해요!':t<5.43?(toCity?'공항 셔틀에서 시내버스로 갈아타요.':'시내버스에서 공항 셔틀로 갈아타요.'):'잠시 후 '+end+'에 도착해요.');
  dip(c,1-phase(t,0,.18))
 }
 function drawTransit(c){
  c.imageSmoothingQuality='medium';
  if(journey.kind==='bus')busTrip(c,time);
  else if(time<1.91){
   const start=journey.player,p=phase(time,0,1.06),dx=586-start.x,dy=430-start.y;
   drawPlatform(c,journey,{x:start.x+dx*p,y:start.y+dy*p,dir:p>.76?4:TravelerGait.face(4,dx,dy),
    size:1-.18*p,walk:p<1,steps:start.steps+p*Math.hypot(dx,dy)},false,phase(time,1.1,1.75));
   dip(c,phase(time,1.73,1.91))
  }else carriage(c,journey,time-1.91);
  dip(c,phase(time,journey.end-.2,journey.end))
 }
 function serviceSound(before,after){
  const rail=journey.kind==='metro';
  const crossed=v=>before<v&&after>=v;
  if(crossed(rail?1.73:2.03))latch(true);
  if(crossed(rail?1.92:2.3)){
   const t=ac.currentTime,volume=ac.createGain();volume.connect(ac.destination);
   const tones=(rail?[88,177]:[52,103]).map(hz=>{
    const o=ac.createOscillator();o.type='triangle';o.connect(volume);
    o.frequency.setValueAtTime(hz,t);
    for(const [v,f] of rail?[[1,2],[2.58,1],[3.34,1],[4.5,2],[6,1]]:[[1.8,1.9],[4.9,1.89],[6,1]])o.frequency.linearRampToValueAtTime(hz*f,t+v);
    o.start(t);o.stop(t+6.5);return o
   });
   volume.gain.setValueAtTime(.0001,t);volume.gain.linearRampToValueAtTime(.013,t+.4);volume.gain.linearRampToValueAtTime(.0001,t+6.2);
   motor={volume,tones}
  }
 }

 // The airport and the three curbside bays use the same vehicle geometry.
 const rankScale=1.17,rankTop=700-cab.bottom*rankScale;
 function rankService(f,key){
  const ext=key==='cairo'?780:key==='khan'?392:0;
  const edge=2960+ext,rankLeft=edge-W*rankScale;
  const localX=u=>rankLeft+rankScale*u,localY=v=>rankTop+rankScale*v;
  const facilities=[];
  if(ext)facilities.push({id:'metro',key,x:2190,y:459,w:356});
  if(key==='cairo')facilities.push({id:'bus',key,x:2580,y:458,w:368});
  const findStop=id=>facilities.find(s=>s.id===id);
  const dx=localX(driver.x),dy=localY(driver.y);
  const sx=localX(pole.x),sy=localY(pole.y);
  const guideHere=key==='cairo';
  if(guideHere)warmGuide('mounir');
  // Geometry is measured from the same feet, post and roof anchors as drawStop.
  const labels=new Map([
   ['cab',{name:'택시 승차장',marker:[sx,localY(505*R)]}],
   ['bassem',{name:'택시기사 바셈',marker:[dx,dy-127*rankScale]}]
  ]);
  if(guideHere)labels.set('mounir',{name:'동네 어르신 무니르',marker:[cityGuide.x,cityGuide.y-127*cityGuide.k]});
  for(const stop of facilities){
   const metro=stop.id==='metro',sprite=metro?art.entrance:art.shelter;
   const rise=(metro?547:528)*stop.w/sprite.naturalWidth;
   labels.set(stop.id,{name:metro?stationName(key)+' 입구':'버스 승차장',marker:[stop.x,stop.y-rise]})
  }
  const target=(u,v)=>{
   if(guideHere&&art.mounir&&byGuide(u,v,cityGuide,91,108)<=1)return 'mounir';
   const stop=facilities.find(s=>Math.abs(u-s.x)<=150&&v<=s.y+158);
   if(stop)return stop.id;
   const a=Math.hypot((u-dx)/102,(v-dy)/74);
   if(a<=1)return 'bassem';
   return u>=sx-139&&v>=sy-158?'cab':''
  };
  function layer(c,draw){
   c.save();c.translate(rankLeft,rankTop);c.scale(rankScale,rankScale);draw();c.restore()
  }
  return {
   edge,ext,dx,dy,sx,sy,target,label:id=>labels.get(id),
   covered:()=>frameShell.hidden||service.open||chatting()||picker.open,
   guide(c,x,id,silent=false){
    if(guideHere)drawGuide(c,cityGuide,x,id==='mounir',!silent&&id!=='bus'&&id!=='metro')
   },
   walkLimit(u){return guideHere&&art.mounir&&Math.abs(u-cityGuide.x)<41?cityGuide.y+20:0},
   drop(id){return findStop(id)?.x||1972+ext},
   props(c,id){for(const s of facilities)drawStop(c,s,s.id===id)},
   hit(u,v,id){
    if(id==='mounir')return guideHere&&guideHit(u,v,cityGuide);
    const stop=findStop(id);
    if(stop)return Math.abs(u-stop.x)<stop.w*.48&&v>=stop.y-stop.w*.70&&v<=stop.y+4;
    const x=(u-rankLeft)/rankScale,y=(v-rankTop)/rankScale;
    return id==='bassem'?Math.abs(x-driver.x)<45&&y>=driver.y-130&&y<=driver.y+8:
     id==='cab'&&((Math.abs(x-pole.x)<54&&y>478&&y<=709)||(Math.abs(x-cab.center)<272&&y>=cab.bottom-202&&y<cab.bottom))
   },
   async scenery(picture){
    let far=null;
    try{far=await loadImg('drive-'+key,'cai/drive-'+key+'.webp')}catch{}
    return rankBackground(key,picture,far,ext)
   },
   host(c,x,id){
    layer(c,()=>{
     const at={...driver,left:x<dx,eye:!reduced.matches&&performance.now()%4280<137};
     shadow(c,driver.x-6,driver.y-3,31,8);actor(c,at,id==='bassem');
     if(id!=='bassem'&&id!=='cab')speechBubble(c)
    })
   },
   vehicle(c,id,player){
    layer(c,()=>{
     shadow(c,pole.x-15,pole.y-3,28,5,'#2d20395e');
     c.save();c.globalAlpha=1-.52*(1-smooth(clamp((Math.abs(player-sx)-15)/68)));
     sign(c,id==='cab');c.restore();car(c,null,id==='cab')
    })
   },
   use(id,u,v,dir,camera,capture){
    if(destFrame!==f||mode!=='visit'||picker.open||chatting()||id!==target(u,v))return;
    if(findStop(id)){openService(id,{key,frame:f});return}
    if(id==='mounir'){talkGuide('mounir',key);return}
    if(id==='bassem'){talkToBassem();return}
    if(id==='cab')openPicker({key,frame:f,capture,dir,x:(u-rankLeft)/rankScale,y:(v-rankTop)/rankScale,ox:rankLeft-camera,oy:rankTop})
   }
  }
 }
 // Build the extension once at full world scale. All interactive elements
 // are rendered later, separately from this stationary panorama.
 function rankBackground(key,pic,far,ext){
  const street=can(1100+ext,720),c=street.getContext('2d');
  const souq=key==='khan',desert=key==='giza';
  c.imageSmoothingQuality='high';
  const piece=(x,y,w,h,u,v,a,b)=>{
   c.drawImage(pic,x*pic.width/1920,y*pic.height/720,w*pic.width/1920,h*pic.height/720,u,v,a,b)
  };
  piece(1860,0,60,720,0,0,60,720);
  c.save();c.beginPath();c.rect(60,0,1040+ext,720);c.clip();
  c.save();c.translate(60,0);c.scale(-1,1);
  if(desert)piece(1430,0,490,720,-1040,0,1040,720);
  else piece(880-ext,0,1040+ext,720,-1040-ext,0,1040+ext,720);
  c.restore();
  if(far&&!desert){
   const add=ext*628/1044,left=(souq?720:545)-add,high=souq?403:415;
   c.drawImage(far,left,0,628+add,far.height,57,0,1044+ext,high);
   if(souq){
    const dusk=c.createLinearGradient(0,0,0,405);
    dusk.addColorStop(0,'#391d69a6');dusk.addColorStop(.5,'#381d51a6');dusk.addColorStop(1,'#40163288');
    rect(c,60,0,1040+ext,405,dusk);
    c.save();c.globalCompositeOperation='screen';
    for(const [x,y,r] of [[545+ext,271,90],[268+ext,334,65],[822+ext,337,80]]){
     const light=c.createRadialGradient(x,y,3,x,y,r);
     light.addColorStop(0,'#ffa72ec2');light.addColorStop(1,'#ff741500');
     rect(c,x-r,y-r,2*r,2*r,light)
    }
    c.restore()
   }
   // Continue the paving pattern below the line of shopfronts.
   piece(60,448,1040+ext,272,60,high,1040+ext,720-high);
   // Preserve the edge pattern while fading out its shadow under the corner.
   const paving=can(178,286),tiles=paving.getContext('2d');
   tiles.translate(178,0);tiles.scale(-1,1);
   tiles.drawImage(pic,pic.width*(1920-178)/1920,pic.height*434/720,pic.width*178/1920,pic.height*286/720,0,0,178,286);
   const fade=tiles.createLinearGradient(178,0,22,0);
   fade.addColorStop(0,'#fff');fade.addColorStop(.12,'#fffc');fade.addColorStop(1,'#fff0');
   tiles.fillStyle=fade;tiles.globalCompositeOperation='destination-in';tiles.fillRect(0,0,178,286);
   c.drawImage(paving,60,434);
   rect(c,60,high-2,1040+ext,5,'#43253677')
  }
  if(desert){
   if(far){
    // The plateau opens towards the skyline, with palms on the far right.
    const view=can(1040,390),sky=view.getContext('2d');
    sky.drawImage(far,1725,0,445,212,0,0,1040,465);
    const haze=sky.createLinearGradient(0,0,347,0);
    haze.addColorStop(0,'#fff0');haze.addColorStop(1,'#fff');
    sky.globalCompositeOperation='destination-in';sky.fillStyle=haze;sky.fillRect(0,0,1040,390);
    c.drawImage(view,60,0)
   }
   // Stone edging at the visitor drop-off, outside the walking trail.
   for(let i=0;i<12;i++){
    const x=42+i*95;
    rect(c,x,381,93,18,i%2?'#d9a469':'#e6b473');rect(c,x,381,93,5,'#ffe3a4');
    rect(c,x,396,93,4,'#b57c51');rect(c,x,400,95,4,'#9d593946')
   }
   for(let x=140;x<1120;x+=176){
    shape(c,'M'+x+' 341q88 63 176 0',null,'#603b32',6);
    shape(c,'M'+x+' 340q88 63 176 0',null,'#d7924e',2);
    rect(c,x-7,323,16,76,'#482d2d');rect(c,x-5,324,11,73,'#9f5634');rect(c,x-4,324,4,71,'#f6b762');
    box(c,x-10,317,22,12,3,'#c88a44','#4a2922',3);rect(c,x-7,319,13,3,'#ffe58f')
   }
   c.save();c.beginPath();c.moveTo(50,461);c.lineTo(126,401);c.lineTo(1100,401);c.lineTo(1100,720);c.lineTo(152,720);c.closePath();c.clip();
   c.drawImage(art.street,780,3,890,94,40,401,1060,145);
   c.drawImage(art.street,780,3,890,94,40,546,1060,174);
   rect(c,30,400,1070,320,'#f6ad4236');
   c.restore()
  }
  c.restore();
  if(desert){
   const curb='M125 402L53 461L154 725';
   c.save();c.lineJoin='round';
   shape(c,curb,null,'#875439',13);shape(c,curb,null,'#d39858',10);
   c.translate(2,-2);shape(c,curb,null,'#ffe09c',6);
   c.setLineDash([2,28]);shape(c,curb,null,'#bd773e',9);c.restore()
  }
  if(!desert){
   // Finish the original corner masonry. Keep shop labels and entrances clear.
   const ink=souq?'#331d2a':'#735045',shadow=souq?'#6d3e3c':'#bc7951',base=souq?'#aa6350':'#f7c479',hi=souq?'#e39668':'#fff3bc';
   rect(c,39,0,51,423,ink);
   for(let y=-16;y<421;y+=30){
    rect(c,42,y,45,28,shadow);rect(c,44,y+1,30,26,base);
    rect(c,45,y+1,31,3,hi);rect(c,46,y+2,3,23,hi);rect(c,77,y+1,4,26,base)
   }
   for(const y of [58,82,360,398,418]){
    const a=y===82||y===360?33:40;
    box(c,64-a,y,a*2,17,2,shadow,ink,3);rect(c,66-a,y+1,2*a-7,5,hi);rect(c,66-a,y+6,a*1.48,4,base)
   }
   c.drawImage(planter(souq?'#ffa54b':'#ff5097'),4,372,168,64);
   c.translate(ext,0);
   c.drawImage(planter(souq?'#ff7844':'#cf57fc'),885,355,204,67);
   streetLight(c,989,416,souq?'#ac6f2c':'#1f6256');
   if(souq){
    c.save();c.globalCompositeOperation='screen';
    for(const x of [961,1017]){
     const g=c.createRadialGradient(x,228,3,x,228,78);
     g.addColorStop(0,'#ffbf45ec');g.addColorStop(1,'#fe570000');
     rect(c,x-78,150,156,156,g)
    }c.restore()
   }
  }
  // Rounded bay, with a continuous dropped kerb where the plaza meets the road.
  const edgePath='M184 724L241 589Q261 541 323 541H1102';
  c.save();c.clip(new Path2D(edgePath+'V726Z'));
  c.drawImage(art.street,805,164,862,187,164,541,938,182);
  if(souq)rect(c,170,541,935,185,'#30182f55');
  if(desert)rect(c,171,541,935,185,'#f6a3531a');
  c.restore();
  c.save();c.lineJoin='round';
  for(const [v,w,col] of [[16,32,'#272035'],[11,25,'#f9e9c6'],[3,13,'#c39c73'],[0,11,'#ffe39f']]){
   c.save();c.translate(0,v);shape(c,edgePath,null,col,w);c.restore()
  }
  c.setLineDash([55,55]);c.lineDashOffset=-9;c.translate(0,16);
  shape(c,edgePath,null,'#312b39',20);c.setLineDash([]);c.restore();
  for(let i=0;i<4;i++){
   const u=112+i*22,v=686-i*48;
   shadow(c,u-6,v,15,4,'#2f214866');
   box(c,u-8,v-45,16,44,4,'#26445b','#1d1e2d',3);
   rect(c,u-7,v-34,14,9,'#fcbb40');rect(c,u-5,v-41,3,36,'#ffffff6e');
   rect(c,u-5,v-44,10,3,'#bbd1de')
  }
  return street
 }

 const doorShape=new Path2D('M432 347H700V490H432Z');
 function sign(c,lit){
  c.save();c.scale(R,R);
  const path=new Path2D('M938 512H1019Q1031 512 1031 525V621Q1031 634 1019 634H985V733H994V741H963V733H973V634H938Q926 634 926 621V525Q926 512 938 512Z');
  if(lit){c.save();c.lineWidth=8;c.lineJoin='round';c.shadowBlur=14;c.shadowColor='#ffe33d';c.strokeStyle='#ffdf27';c.stroke(path);c.restore()}
  c.clip(path);c.drawImage(art.terminal,0,0);c.restore()
 }
 function draw(t){
  if(!loaded||!activeRank||!cv.clientWidth||mode==='visit')return;
  const ratio=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*ratio),h=Math.round(cv.clientHeight*ratio);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  sc=cv.clientWidth/W;ox=oy=0;ctx.setTransform(w/W,0,0,h/H,0,0);
  if(mode==='boarding'&&journey.kind){ctx.save();ctx.scale(W/1280,W/1280);drawTransit(ctx);ctx.restore();return}
  const c=ctx,r=mode==='boarding'?riding():null;
  c.save();c.imageSmoothingQuality='medium';
  if(r?.drive){
   c.scale(W/1280,W/1280);
   drawRoad(c,r.roadTime);
   c.restore();return
  }
  const street=r&&journey.source;
  if(street){
   c.scale(W/1280,W/1280);c.translate(1280,720);
   const k=1+(r.zoom-1)*.37;
   c.scale(k,k);c.translate(-1280,-720);
   c.drawImage(street.backdrop,0,0);
   c.translate(street.ox,street.oy);c.scale(rankScale,rankScale)
  }else if(r){c.translate(W,H);c.scale(r.zoom,r.zoom);c.translate(-W,-H)}
  if(!street){c.drawImage(shade,0,0,W,H);drawStop(c,airportShelter,near===75)}
  if(near===72){c.save();c.scale(R,R);light(doorShape);c.restore()}
  const kid=r?.kid||{x,y,dir,steps,walk:motion},adult=r?.adult||{...driver,left:x<driver.x,eye:!reduced.matches&&t%4280<137};
  const atTerminal=!street&&!r&&mode==='idle'&&StreetPeople.transit(c,'terminal');
  const attendant=()=>drawGuide(c,busGuide,kid.x,near===76,!r&&near!==75&&near!==72);
  if(!street&&kid.y>=busGuide.y)attendant();
  if(r?.atCurb)boardingPeople(c,r);
  else{
   shadow(c,kid.x-6,kid.y-3,32,8);
   shadow(c,adult.x-6,adult.y-3,31,8);
   if(kid.y<=adult.y)traveler(c,kid,r);
   actor(c,adult,near===73);
   if(!r&&near!==73&&(Math.abs(kid.x-adult.x)>150||Math.abs(kid.y-adult.y)>135))speechBubble(c);
   if(kid.y>adult.y)traveler(c,kid,r);
  }
  if(!street&&kid.y<busGuide.y)attendant();
  if(street||(!r&&near===74)||Math.abs(kid.x-pole.x)<112)sign(c,!r&&near===74);
  car(c,r);
  if(atTerminal)StreetPeople.speak(c,kid.x,kid.y);
  if(r)dip(c,r.fade,W,H);c.restore()
 }
 // A single menu is shared with the airport, including its phone badge and passbook.
 const guidance={
  cairo:'동상 왼쪽 길은 나일강, 오른쪽 길은 극장 거리로 이어져요. 가게 앞에 다가가 안으로 들어가 보세요. 광장 오른쪽에 지하철과 버스, 택시가 있어요.',
  nile:'강가 벤치에서 노을을 감상하거나 선착장에서 펠루카를 타 보세요. 가운데 아래쪽 길을 따라 광장으로 돌아가요.',
  cinema:'포스터를 구경한 뒤 영화관에 들어가 볼 영화를 골라요. 가운데 아래쪽 길은 광장으로 이어져요.',
  bakery:'화덕 앞에 다가가 빵을 구워 보세요. 아래쪽 출구에서 광장으로 돌아가요.',
  books:'오른쪽 진열대에 다가가 엽서를 골라 보세요. 아래쪽 출구에서 광장으로 돌아가요.',
  cafe:'창가에 앉아 광장을 바라보세요. 아래쪽 출구에서 광장으로 돌아가요.',
  khan:'가게 앞에 다가가 기념품을 고르거나 파피루스 공방을 체험해 보세요. 가운데 골목에 등불이 있어요. 오른쪽에 지하철역과 택시 승차장이 있어요.',
  alley:'두 등불을 하나씩 켜고 바닥에 비친 무늬 사이에서 기념사진을 찍어 보세요. 아래쪽 길로 시장에 돌아가요.',
  giza:'피라미드와 낙타 가까이에서 머리 위에 뜨는 버튼을 눌러 보세요. 오른쪽 택시 승차장에서 다른 곳으로 떠날 수 있어요.'
 };
 function localHelp(){
  const s=destFrame?.cairoTrip;
  if(!s||mode!=='visit')return;
  if(onPlatform())return openHelp(stationName(route.origin)+' 승강장','왼쪽 역무원에게 지하철에 관해 물어볼 수 있어요. 가운데 열린 문에서 열차를 타면 '+stationName(route.dest.key)+'에 도착해요. 열차를 타지 않고 돌아가려면 오른쪽 출구 표지판으로 걸어가세요.');
  openHelp(s.label||s.title,guidance[s.room||s.place]||'가까이 다가가 머리 위에 나타나는 금색 버튼을 눌러 보세요.')
 }
 function localBar(){
  if(mode!=='visit'||!destFrame)return;
  const s=destFrame.cairoTrip,rail=onPlatform();
  field.classList.toggle('egActivity',!rail&&(!!s.covered||service.open&&route?.kind==='metro'));
  const title=rail?stationName(route.origin):s.label||s.title;
  if($('#hud b').title!==title)setPlace($('#hud b'),title,null)
 }
 // Focus returns to exactly the street or platform the player paused on.
 let blockedByMenu=false;
 function guardVisit(){
  const pause=!!paused();
  if(pause===blockedByMenu)return;
  blockedByMenu=pause;
  if(pause){release();destFrame?.cairoTrip.stopWalking?.()}
  frameShell.inert=pause||onPlatform();
  if(onPlatform())service.inert=pause;
  if(!pause&&!chatting()&&!picker.open){
   if(onPlatform())canvas.focus({preventScroll:true});
   else if(!service.open)destFrame?.contentWindow.focus()
  }
 }
 function enterVisit(){
  field.inert=false;cv.inert=true;frameShell.inert=false;
  field.classList.remove('cabRide','cabWaiting');
  field.classList.add('egWalk');blockedByMenu=false;
  localBar()
 }
 function leaveVisit(){
  field.classList.remove('egWalk','egActivity');
  cv.inert=false;frameShell.inert=false;service.inert=false;blockedByMenu=false
 }
 // Only watch field dialogs and the camel ride, never per-frame canvas updates.
 function observeStreet(f){
  if(destFrame!==f)return;
  const doc=f.contentDocument,s=f.cairoTrip;
  s.watcher?.disconnect();
  const main=doc.querySelector('main'),street=doc.querySelector('main:not(#game) > #scene');
  const update=()=>{
   s.covered=!street||main.classList.contains('active')||!!doc.querySelector('dialog[open]');
   if(f===destFrame)localBar()
  };
  update();
  if(!street){
   // The maze reuses the street iframe. Do not repaint its departed scene
   // or query the old album when the atlas pauses the maze.
   s.stopWalking=null;s.collection=null;
   return
  }
  s.watcher=new MutationObserver(update);
  s.watcher.observe(main,{attributes:true,attributeFilter:['class']});
  for(const dialog of doc.querySelectorAll('dialog'))s.watcher.observe(dialog,{attributes:true,attributeFilter:['open']})
 }

 return {localHelp,collection:()=>mode==='visit'?destFrame?.cairoTrip.collection?.():null,warm,exitHall,enterHall,update,draw,reset,skip,use,hud,walkable,
  get outside(){return activeRank},get blocked(){return busy||mode!=='idle'||serviceActive()||picker.open||chatting()},get phase(){return mode}};
})();
