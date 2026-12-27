'use strict';
// All Egypt activities share this album. The trial has its own traveler profiles.
const GizaPhoto=(()=>{
 const root=new URL('.',document.currentScript.src),url=p=>new URL(p,root).href;
 const scene=document.currentScript.dataset.activity;
 const maze=scene==='maze',paper=scene==='papyrus',key='worldtravel.preview.egypt21.camera.v1.';
 const owner=paper?window.frameElement?.photoSession:null;
 function subject(){
  if(paper)return owner?.subject()??paperHero;
  return (maze?female:girl)?'girl':'boy'
 }
 if(!owner)window.addEventListener('storage',e=>{
  for(const sex of ['boy','girl'])if(!e.key||e.key===key+sex)local.delete(sex)
 });
 // Fixed order of IDs. Only the three symbols are printed, never the lesson's
 // transliteration or an invented translation.
 const orders=['rnm','rmn','nrm','nmr','mrn','mnr'];
 function currentId(){
  if(!paper)return maze?18:17;
  const index=orders.indexOf(letters.join(''));
  return index<0?-1:index+19
 }
 const catalog={
  25:{activity:'pyramid',title:'피라미드 모형',desc:'손바닥 위에 작은 피라미드를 올렸어요.'},
  26:{activity:'fanous',title:'파누스 등불',desc:'빨간 파누스를 들고 불빛을 바라봐요.'},
  27:{activity:'bottle',title:'유리 향수병',desc:'금빛 연꽃이 그려진 유리 향수병을 들고 있어요.'},
  28:{activity:'grain',title:'코샤리 한 그릇',desc:'병아리콩이 듬뿍 올라간 코샤리를 들었어요.'},
  29:{activity:'lanterns',title:'등불 골목',desc:'등불 골목에서 알록달록한 불빛을 받으며 활짝 웃고 있어요.'},
  17:{activity:'camel',title:'낙타 타기',desc:'낙타를 타고 피라미드 앞에서 웃고 있어요.'},
  18:{activity:'maze',title:'피라미드 미로 탐험',desc:'아미라와 함께 미로를 펼쳐 들고 있어요.'}
 };
 // Stable camera IDs per direction and mode. Existing taxi IDs and favorites
 // remain valid for travelers who played a previous Egypt preview.
 const rideShots={
  39:['taxi','cairo','카이로 도심','카이로 도심 가는 길','창밖으로 둥근 발코니가 있는 건물을 바라봐요.'],
  40:['taxi','khan','칸 엘칼릴리 시장','칸 엘칼릴리 시장 가는 길','창밖으로 보이는 오래된 성문을 살펴봐요.'],
  41:['taxi','giza','기자 피라미드','기자 피라미드 가는 길','택시 창밖에 펼쳐진 피라미드를 보고 활짝 웃어요.'],
  42:['bus','cairo','카이로 도심','버스에서 본 카이로','버스 창밖으로 보랏빛 꽃과 카이로 타워를 바라봐요.'],
  43:['bus','airport','카이로 국제공항','공항행 버스 창가','공항으로 가는 버스에서 하늘로 떠오르는 비행기를 바라봐요.'],
  44:['metro','khan','칸 엘칼릴리 시장','지하철 노선도','시장으로 가는 지하철에서 불이 켜진 노선도를 올려다봐요.'],
  45:['metro','cairo','카이로 도심','터널을 달리는 지하철','도심으로 돌아가는 지하철 창밖으로 스치는 불빛을 바라봐요.']
 };
 for(const [id,[mode,dest,location,title,desc]] of Object.entries(rideShots)){
  catalog[id]={title,activity:mode+'-'+dest,type:'이동',location,desc}
 }
 function ridePhoto(id,sex){
  const [mode,dest,location]=rideShots[id];
  const label={taxi:'택시 창가',bus:'버스 창가',metro:'지하철 3호선'}[mode];
  const file=mode==='taxi'?dest:mode+'-'+dest;
  return {...catalog[id],id,place:'place.eg.'+dest,c:'EG',country:'EG',
   photo:'photo.eg.'+mode+'.'+dest,src:url('../../cai/window-'+file+'-'+sex+'.webp'),caption:location+' · '+label}
 }
 if(!maze&&!paper&&window.frameElement?.cairoTrip){
  addEventListener('cai:print',e=>{
   const {mode,dest}=e.detail,place=window.frameElement.cairoTrip.place;
   // Airport arrivals use the still-mounted downtown album just before exit.
   if(dest!==place&&!(dest==='airport'&&place==='cairo'&&mode==='bus'))return;
   const entry=Object.entries(rideShots).find(([,shot])=>shot[0]===mode&&shot[1]===dest);
   if(entry)collect(subject(),Number(entry[0]))
  })
 }

 const cityShots=[];
 for(const [id,activity,title,location,type,desc] of [
  [38,'monument','탈라트 하르브 동상','탈라트 하르브 광장','관광','동상의 자세를 흉내 내며 뒷짐을 지고 있어요.'],
  [30,'baladi','갓 구운 발라디 빵','발라디 빵집','음식','화덕에서 갓 구운 빵을 들고 있어요.'],
  [31,'sugar','사탕수수 주스','주스 가게','음식','직접 짠 사탕수수 주스를 빨대로 마셔요.'],
  [32,'mint','민트차와 창밖 풍경','광장 카페','음식','창가에 앉아 광장을 바라봐요.'],
  [33,'post-cairo','광장 엽서','여행 서점','체험','탈라트 하르브 광장 엽서를 골랐어요.'],
  [34,'post-khan','시장 엽서','여행 서점','체험','칸 엘칼릴리 시장 엽서 위로 눈을 빼꼼 내밀었어요.'],
  [35,'post-giza','피라미드 엽서','여행 서점','체험','기자 피라미드 엽서를 얼굴 옆에 들고 웃고 있어요.'],
  [37,'bench','벤치에서 본 카이로 타워','나일강 산책로','관광','벤치에 앉아 노을 물든 강 건너를 바라봐요.'],
  [36,'sunset','펠루카를 타고','나일강 산책로','관광','구명조끼를 입고 펠루카에 앉아 나일강의 노을을 즐겨요.']
 ]){
  cityShots.push(id);catalog[id]={activity,title,location,type,desc}
 }

 const marketIds=Object.fromEntries([25,26,27,28,29,...cityShots].map(id=>[catalog[id].activity,id]));
 orders.forEach((order,i)=>{
  const names=[...order].map(k=>Signs.info[k].name);
  catalog[19+i]={activity:'papyrus',order,title:'상형문자 추리',
   desc:names.join(', ')+' 순서로 도장을 찍은 파피루스를 들고 있어요.'}
 });
 function photo(id,sex){
  if(rideShots[id])return ridePhoto(id,sex);
  const {activity,title,desc,order}=catalog[id];
  if(cityShots.includes(id))return {...catalog[id],id,c:'EG',country:'EG',place:'place.eg.cairo',photo:'photo.eg.cairo.'+activity,src:url('eg-cairo-'+activity+'-'+sex+'.webp'),caption:'카이로 도심 · '+catalog[id].location};
  const place=order||marketIds[activity]?'khan':'giza';
  const food=activity==='grain';
  const stall=order?'파피루스 공방':food?'곡식 가게':activity==='lanterns'?'등불 골목':'기념품 가게';
  const item={id,c:'EG',country:'EG',title,desc,type:food?'음식':'체험',place:'place.eg.'+place,
   photo:'photo.eg.'+place+'.'+activity+(order?'.'+order:''),
   src:url((place==='khan'?'eg-khan-':'giza-')+activity+'-'+sex+'.webp'),
   caption:place==='khan'?'칸 엘칼릴리 시장 · '+stall:'기자 피라미드 · '+(id===18?'미로 탐험':'낙타 타기')};
  if(order)item.imprint=node=>PapyrusPrint.imprint(node,order,sex);
  return item
 }

 const local=new Map(),pics=new Map(),album=$('albumDialog'),print=$('snapshot'),shoot=$('shoot');
 const finish=$(maze?'success':'finish');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const done=()=>paper?finished:maze?mode==='won':Ride.mode==='finish';
 const open=()=>!!document.querySelector('dialog[open]');
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 let busy=false,shown=false;
 function get(sex){
  if(owner)return owner.get(sex);
  if(!local.has(sex)){
   let data={};
   try{data=JSON.parse((window.frameElement?.cairoTrip?.storage??localStorage).getItem(key+sex))||{}}catch{}
   const valid=a=>Array.isArray(a)?Array.from(new Set(a.filter(Number.isInteger))):[];
   const pictures=valid(data.pictures),stars=valid(data.stars).filter(n=>pictures.includes(n));
   local.set(sex,{pictures,stars,pictureOrigins:{...data.pictureOrigins},last:'EG'})
  }
  return local.get(sex)
 }
 function save(sex){
  if(owner)return owner.save(sex);
  try{(window.frameElement?.cairoTrip?.storage??localStorage).setItem(key+sex,JSON.stringify(get(sex)));return true}catch{return false}
 }
 function collect(sex,current){
  const data=get(sex);
  if(!data.pictures.includes(current))data.pictures.push(current);
  data.pictureOrigins[current]='EG';return save(sex)
 }
 function prepared(n,sex){
  const {src}=photo(n,sex);
  if(!pics.has(src)){
   const pic=new Image();pic.src=src;
   let timer;
   const task=Promise.race([pic.decode().then(()=>pic),new Promise((_,bad)=>timer=setTimeout(()=>bad(Error('timeout')),8000))])
    .catch(e=>{pics.delete(src);throw e}).finally(()=>clearTimeout(timer));
   pics.set(src,task)
  }
  return pics.get(src)
 }
 function preload(){prepared(currentId(),subject()).catch(()=>{})}
 function reset(){
  shown=false;$('shootLabel').textContent='기념사진 찍기';note('');shoot.classList.remove('collected');
  finish.inert=false;finish.classList.remove('posing')
 }
 function note(msg){$('shotNote').textContent=msg;$('shotNote').hidden=!msg}
 const STILL_MS=2600;
 let advanceTimer,fadeTimer;
 function cancelStill(){
  clearTimeout(advanceTimer);clearTimeout(fadeTimer);print.classList.remove('closing')
 }
 print.addEventListener('close',cancelStill);
 function present(pic,n,sex,fresh,stored=true,sequence=null){
  cancelStill();
  const {title,desc,caption,imprint}=photo(n,sex);
  pic.alt=(sex==='girl'?'여자':'남자')+'아이 주인공이 '+desc;
  pic.draggable=false;
  $('printArt').replaceChildren(pic);
  imprint?.($('printArt'));
  const tag=sequence? (sequence.i+1)+' / '+sequence.total+'　':'';
  $('shotTitle').textContent=tag+title+(stored?'':' · 이번에만 볼 수 있어요');
  $('printed').setAttribute('aria-label',caption+' · '+title+' · '+(sequence&&sequence.i+1<sequence.total?'다음 사진':'닫기'));
  const advance=()=>{if(!print.open)return;cancelStill();if(sequence&&sequence.i+1<sequence.total)sequence.show(sequence.i+1);else print.close()};
  $('printed').onclick=advance;
  print.onkeydown=e=>{
   if(!sequence||!['ArrowRight','ArrowLeft'].includes(e.key))return;
   e.preventDefault();const i=sequence.i+(e.key==='ArrowLeft'?-1:1);
   if(i>=0&&i<sequence.total)sequence.show(i)
  };
  if(!print.open){print.showModal();$('printed').focus({preventScroll:true})}
  if(fresh){
   if(!reduced.matches){
    if(!sequence||sequence.i===0)$('printArt').animate([{filter:'brightness(1.42)'},{filter:'brightness(1)'}],{duration:170});
    fadeTimer=setTimeout(()=>{if(print.open)print.classList.add('closing')},STILL_MS-300)
   }
   advanceTimer=setTimeout(advance,STILL_MS)
  }
 }

 function warmMarket(name){prepared(marketIds[name],subject()).catch(()=>{})}
 async function marketPhotos(names){
  const ids=[...new Set(names.map(name=>marketIds[name]).filter(Boolean))];
  const city=cityShots.includes(ids[0]);
  const monument=ids[0]===marketIds.monument;
  const source=city?$(monument?'photos':'cityVisit'):null;
  if(!ids.length||busy||(open()&&!(source?.open&&document.querySelectorAll('dialog[open]').length===1)))return;
  const sex=subject(),wait=$('printWait'),button=$('printed');
  const lanterns=ids[0]===marketIds.lanterns;
  const finder=$('alleyFinder');
  function clearFinder(){
   wait.classList.remove('focusing','exposed');finder.querySelector('img')?.remove()
  }
  busy=true;stop();clearHint();
  const status=wait.querySelector('p'),retry=$('retryPrint');
  status.textContent='기념사진을 준비하고 있어요.';retry.hidden=true;
  clearFinder();wait.showModal();const run={};wait.attempt=run;
  const currentAttempt=()=>wait.open&&wait.attempt===run;
  wait.addEventListener('close',()=>{
   if(wait.attempt===run){clearFinder();busy=false}
  },{once:true});
  try{
   const images=await Promise.all(ids.map(id=>prepared(id,sex)));
   if(!currentAttempt())return;
   if((lanterns||city)&&!reduced.matches){
    finder.prepend(images[0]);wait.classList.add('focusing');
    await sleep(510);
    if(!currentAttempt())return;
    Ride.snap();wait.classList.add('exposed');
    await sleep(115);
    if(!currentAttempt())return
   }else Ride.snap();
   wait.close();busy=false;
   const saved=ids.map(id=>collect(sex,id)).every(Boolean);
   const show=i=>present(images[i],ids[i],sex,true,saved,ids.length>1?{i,total:ids.length,show}:null);
   print.addEventListener('close',()=>{
    if(source?.open)$(monument?'monumentShoot':'cityShoot')?.focus({preventScroll:true});
    else if(showing())(lanterns?$('alleyShoot'):encounter.button)?.focus({preventScroll:true})
   },{once:true});
   show(0)

  }catch(error){
   if(!currentAttempt())return;
   clearFinder();status.textContent='사진을 불러오지 못했어요.';retry.hidden=false;
   retry.onclick=()=>{wait.close();busy=false;marketPhotos(names)}
  }
 }
 async function take(shutter){
  if(busy||open()||!done()||finish.hidden)return;
  const sex=subject(),fresh=!shown,current=currentId();
  if(!catalog[current])return;
  busy=true;finish.inert=true;if(paper)$('desk').inert=true;if(maze)$('hud').inert=true;
  note('');const wait=setTimeout(()=>note('사진을 준비하고 있어요…'),400);
  try{
   const pic=await prepared(current,sex);clearTimeout(wait);note('');
   if(!done()||subject()!==sex)return;
   if(fresh){
    finish.classList.add('posing');$('exposure').hidden=false;
    if(paper){
     const view=$('viewfinder');view.replaceChildren(pic);photo(current,sex).imprint(view)
    }
    if(maze)$('game').classList.add('taking');
    await sleep(reduced.matches?60:paper?690:460);shutter();
    if(!reduced.matches)$('exposure').classList.add('flash');
    await sleep(reduced.matches?30:140);shown=true;
    $('shootLabel').textContent='기념사진 보기';shoot.classList.add('collected')
   }
   present(pic,current,sex,fresh,!fresh||collect(sex,current))
  }catch{note('사진을 불러오지 못했어요. 다시 눌러 주세요.')}
  finally{
   clearTimeout(wait);busy=false;$('exposure').hidden=true;$('exposure').classList.remove('flash');
   finish.classList.remove('posing');finish.inert=false;
   if(paper){$('viewfinder').replaceChildren();$('desk').inert=false}
   if(maze){$('hud').inert=false;$('game').classList.remove('taking')}
  }
 }
 function dismiss(dialog,close){
  let tap;
  const outside=e=>dialog===print?!e.target.closest('#printCard,#printed'):e.target===dialog;
  dialog.onpointerdown=e=>tap=e.isPrimary&&outside(e)?e:null;
  dialog.onpointercancel=()=>tap=null;
  dialog.onclick=e=>{
   if(tap&&outside(e)&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<10)dialog.close();
   tap=null
  };
  $(close).onclick=()=>dialog.close()
 }
 dismiss(print,'printed');dismiss(album,'leaveAlbum');
 print.onclose=()=>{if(album.open)album.querySelector('iframe')?.focus();else if(done())shoot.focus({preventScroll:true})};
 function openAlbum(){
  if(busy||open()||(paper?!finished:maze?!['intro','won'].includes(mode):riding))return;
  if(!maze&&!paper){stop();clearHint()}
  const sex=subject(),data=get(sex),frame=document.createElement('iframe');
  frame.title='여행 사진첩';frame.src=url('album.html');
  frame.onload=()=>{
   if(!album.open||!frame.isConnected||!frame.contentWindow.boot)return;
   frame.contentWindow.boot({
    data,photos:Object.fromEntries(data.pictures.filter(n=>catalog[n]).map(n=>[n,photo(n,sex)])),save:()=>save(sex),
    exit:()=>{if(album.open&&!print.open)album.close()},
    view:async n=>{
     if(!data.pictures.includes(n)||busy||print.open)return;
     busy=true;
     try{
      const pic=await prepared(n,sex);
      if(album.open&&frame.isConnected)present(pic,n,sex,false)
     }catch{
      if(frame.isConnected)frame.contentWindow.document.querySelector('#camLCD').textContent='사진을 불러오지 못했어요. 사진첩을 다시 열어 주세요.'
     }finally{busy=false}
    }
   });frame.focus()
  };
  album.append(frame);album.showModal()
 }
 album.onclose=()=>{album.querySelector('iframe')?.remove();$('albumButton').focus({preventScroll:true})};
 $('albumButton').onclick=openAlbum;
 if(paper){
  shoot.onclick=()=>take(()=>fx('shutter'))
 }else if(!maze){
  try{girl=window.frameElement?.cairoTrip?.girl??((window.frameElement?.cairoTrip?.storage??localStorage).getItem(key+'traveler')==='girl')}catch{}
  $('swap').addEventListener('click',()=>{try{(window.frameElement?.cairoTrip?.storage??localStorage).setItem(key+'traveler',subject())}catch{}})
 }else{
  shoot.onclick=()=>{audio();take(()=>{fx(1770,630,57,.26,true);setTimeout(()=>fx(930,230,75,.19,true),78)})}
 }
 return {reset,preload,take,marketPhotos,warmMarket,session:{get,save,subject}}
})();
