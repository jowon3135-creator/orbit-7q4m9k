'use strict';
const Activities=(()=>{
 const cards=[
  ['cairo','카이로 도심','카페 창가에 앉아 동상을 봤어. 그 뒤로 뾰족한 건물이 배처럼 생겼더라. 저 양쪽 길은 어디로 이어질까?'],
  ['khan','칸 엘칼릴리 시장','시장 안쪽으로 걸어가니 발밑에 별이 가득했어. 등불 틈으로 새어 나온 빛이 바닥에 무늬를 그린 거야.'],
  ['giza','기자 피라미드','멀리서 볼 땐 피라미드 세 개만 눈에 띄었어. 가까이 가 보니 옆에 작은 피라미드도 있더라!']
 ];
 const key=()=> 'dgt.cairo.trial.postcard.'+(girl?'girl':'boy');
 const saved=new Map(),cardArt=new Map();
 const cardSrc=i=>City.image('card-'+cards[i][0]);
 let pop,enter,wrap,art,rev=0,at=0;
 const getChoice=()=>{
  const k=key();
  if(!saved.has(k))try{
   const n=cards.findIndex(([id])=>id===(window.frameElement?.cairoTrip?.storage??localStorage).getItem(k));
   if(n>=0)saved.set(k,n);
  }catch{}
  return saved.get(k)
 };
 function restore(){
  const idx=getChoice();
  if(idx===undefined||cardArt.has(idx))return;
  load(cardSrc(idx)).then(im=>{cardArt.set(idx,im);if(place==='books')paint()}).catch(()=>{});
 }
 function display(c){
  const img=cardArt.get(getChoice());
  if(!img)return;
  c.save();c.translate(672,286);c.rotate(-.045);
  c.fillStyle='#45232c7a';c.fillRect(-59,38,128,6);
  c.fillStyle='#613a20';c.fillRect(-65,-44,130,86);
  c.fillStyle='#fff7da';c.fillRect(-63,-42,126,82);
  c.drawImage(img,-58,-37,116,69);
  c.fillStyle='#743623';c.fillRect(-11,39,22,7);c.restore()
 }
 function bind(){
  pop=$('cityVisit');wrap=$('visitContents');
  enter=dialogFor(pop,$('visitClose'));
  pop.addEventListener('close',()=>{
   if(pop.open)return;
   rev++;wrap.replaceChildren();art=null;paint()
  })
 }
 function open(id){
  if(Outings.handles(id)){Outings.open(id,pop,wrap,enter,shutter);return}
  const n=++rev;
  pop.dataset.kind=id;
  wrap.innerHTML='<h2 id="visitTitle">풍경을 준비하고 있어요.</h2>';
  enter();
  const needed={
   tea:[City.image('vista')],
   oven:['hearth','peel','dough','puff','bread'].map(City.image).concat('eg-cairo-pocket.jpg'),
   juice:['counter','press'].map(City.image).concat('eg-cairo-juice.jpg'),
   cards:cards.map((_,i)=>cardSrc(i))
  };
  Promise.all(needed[id].map(load)).then(assets=>{
   if(!pop.open||rev!==n)return;
   art=assets;
   if(id==='cards')assets.forEach((img,i)=>cardArt.set(i,img));
   ({tea,oven,juice,cards:postcards})[id]();
   wrap.querySelector('#doTask,#turnOver,#standUp')?.focus({preventScroll:true})
  }).catch(err=>{
   if(!pop.open||rev!==n)return;
   console.error(err);
   wrap.innerHTML='<h2 id="visitTitle">그림을 불러오지 못했어요.</h2><button class="gold" id="tryVisit">다시 보기</button>';
   $('tryVisit').onclick=()=>open(id)
  })
 }
 function tea(){
  wrap.innerHTML='<h2 id="visitTitle" class="offscreen">카페 창가</h2><div class="windowView"><img alt="민트차 한 잔과 창밖으로 보이는 카이로 광장" src="'+City.image('vista')+'"><i></i><i></i><i></i></div><button id="standUp" class="gold">일어나기</button>';
  shutter($('standUp'),'mint');$('standUp').onclick=()=>pop.close()
 }
 function shell(title,visual,help,action){
  wrap.innerHTML='<h2 id="visitTitle">'+title+'</h2><div class="workScene">'+visual+'</div><div class="taskBar"><p aria-live="polite" id="taskText">'+help+'</p><button class="gold" id="doTask">'+action+'</button></div>';
 }
 function result(title,src,caption,detail,retry){
  shell(title,'<img class="resultPic" src="'+src+'" alt="'+caption+'">',detail,'마치기');
  $('doTask').onclick=()=>pop.close();
  $('doTask').insertAdjacentHTML('beforebegin','<button class="again tool" id="redoVisit">다시 하기</button>');
  $('redoVisit').onclick=retry;
  $('doTask').focus({preventScroll:true})
 }
 function shutter(anchor,name){
  if(typeof name==='string')window.frameElement?.cairoTrip?.complete?.(name);
  const b=document.createElement('button');b.className='gold memory';b.id='cityShoot';
  b.innerHTML='<svg viewBox="0 0 76 60" aria-hidden="true"><use href="#lens"/></svg>기념사진 찍기';
  anchor.before(b);
  const subject=()=>typeof name==='function'?name():name;
  b.onclick=()=>GizaPhoto.marketPhotos([subject()]);
  GizaPhoto.warmMarket(subject())
 }
 // Keep input and animation on the same clock, also when the dialog closes.
 function tween(ms,frame){
  const version=rev;
  return new Promise(resolve=>{
   const start=performance.now();
   function tick(now){
    if(!pop.open||version!==rev){resolve(false);return}
    const t=Math.max(0,Math.min(1,(now-start)/ms));
    frame(t,now);
    if(t===1)resolve(true);else requestAnimationFrame(tick)
   }
   tick(start)
  })
 }
 function oven(){
  shell('발라디 빵 굽기','<button class="toolCanvas" id="breadPeel" aria-label="반죽을 화덕에 넣기"><canvas></canvas></button>',
   '빵판에 올린 반죽을 화덕에 넣어 보세요.','화덕에 넣기');
  const peel=$('breadPeel'),act=$('doTask'),txt=$('taskText'),render=CairoTools.oven(peel.firstChild,art);
  const fast=encounter.reduced.matches;
  render(0,0,0);
  async function put(){
   if(peel.disabled)return;
   peel.disabled=act.disabled=true;
   act.textContent='굽는 중';
   if(!await tween(fast?100:820,(t,now)=>render(CairoTools.ease(t),0,now)))return;
   txt.textContent='반죽 속의 물이 수증기로 변해요.';
   if(!await tween(fast?1350:2040,(t,now)=>{
    if(t>.4)txt.textContent='수증기가 빵을 안에서 밀어 올려요!';
    render(1,t,now)
   }))return;
   txt.textContent='노릇노릇하게 익었어요. 빵판을 꺼내 볼까요?';
   peel.disabled=act.disabled=false;
   act.textContent='꺼내 보기';peel.setAttribute('aria-label','빵 꺼내 보기');
   peel.onclick=act.onclick=async()=>{
    if(peel.disabled)return;
    peel.disabled=act.disabled=true;act.textContent='꺼내는 중';
    if(!await tween(fast?190:1080,(t,now)=>render(1-CairoTools.ease(t*1.33),1,now)))return;
    result('주머니가 생겼어요!','eg-cairo-pocket.jpg','발라디 빵과 콩 튀김을 넣은 샌드위치','빵 속에 콩 튀김과 채소를 쏙 넣어요.',oven);
    shutter($('doTask'),'baladi')
   }
  }
  peel.onclick=act.onclick=put
 }
 function juice(){
  shell('사탕수수 주스 짜기','<canvas class="toolCanvas" id="juicer" aria-hidden="true"></canvas><button id="machine" aria-label="착즙기 손잡이 돌리기"></button>',
   '빨간 바퀴의 손잡이를 세 번 눌러 보세요.','');
  let queued=0,running=false,steps=0;
  $('doTask').remove();
  const count=document.createElement('span');count.className='pressCount';count.textContent='0 / 3';$('taskText').after(count);
  const m=$('machine'),txt=$('taskText'),render=CairoTools.press($('juicer'),art),ease=CairoTools.ease;
  render(0,0,0,0,0);m.focus({preventScroll:true});
  async function squeeze(){
   if(queued===3)return;
   queued++;
   if(queued===3)m.disabled=true;
   if(running)return;
   running=true;
   while(steps<queued){
    txt.textContent=['롤러가 줄기를 꾹 눌러요.','줄기 속에서 연둣빛 즙이 나와요.','마지막 한 방울까지 짜 볼까요?'][steps];
    count.textContent=(steps+1)+' / 3';
    const fast=encounter.reduced.matches;
    if(!await tween(fast?400:1210,(t,now)=>{
     const turn=fast?Math.round(t):ease(t/.87),level=ease((t-.14)/.84);
     render(turn*2*Math.PI,(steps+turn)/3,(steps+level)/3,fast?0:ease((t-.09)/.14)*ease((.98-t)/.17),now);
    }))return;
    steps++
   }
   running=false;
   if(steps===3){
    txt.textContent='주스가 한 잔 가득 찼어요!';
    if(!await tween(700,()=>{}))return;
    result('사탕수수 주스 완성!','eg-cairo-juice.jpg','사탕수수 주스 한 잔','줄기에 당분이 들어 있어 달콤해요.',juice);
    shutter($('doTask'),'sugar')
   }
  }
  m.onclick=squeeze
 }

 function postcards(){
  at=getChoice()??0;
  wrap.innerHTML='<h2 id="visitTitle">여행 서점의 그림엽서</h2><div class="paperView"><button class="tool cardArrow" id="earlier" aria-label="이전 엽서">‹</button><button id="flipCard" aria-label="엽서 뒤집기"><span class="paper"><span class="front"><img id="illustration" alt=""><span id="caption"></span></span><span class="back"><span id="letter"></span><span class="postStamp">EGYPT</span><span class="sign">아미라가</span></span></span></button><button class="tool cardArrow" id="later" aria-label="다음 엽서">›</button></div><div class="taskBar"><p id="cardInfo" aria-live="polite"></p><button class="tool" id="turnOver">뒤집기</button><button class="gold" id="pinCard">책상에 놓기</button></div>';
  const card=$('flipCard'),pin=$('pinCard');
  function read(i){
   at=(i+cards.length)%cards.length;
   const [,title,note]=cards[at],onDesk=at===getChoice();
   card.classList.remove('turned');$('turnOver').textContent='뒤집기';
   $('illustration').src=cardSrc(at);$('illustration').alt=title;
   $('caption').textContent=title;$('letter').textContent=note;
   $('cardInfo').textContent=(at+1)+' / '+cards.length+'　'+title;
   pin.textContent=onDesk?'책상에서 빼기':'책상에 놓기'
  }
  $('earlier').onclick=()=>read(at-1);$('later').onclick=()=>read(at+1);
  card.onclick=$('turnOver').onclick=()=>{$('turnOver').textContent=card.classList.toggle('turned')?'앞면 보기':'뒤집기'};
  pin.onclick=()=>{
   const k=key(),put=getChoice()!==at;
   if(put)window.frameElement?.cairoTrip?.complete?.('postcard');
   saved.set(k,put?at:undefined);
   try{if(put)(window.frameElement?.cairoTrip?.storage??localStorage).setItem(k,cards[at][0]);else (window.frameElement?.cairoTrip?.storage??localStorage).removeItem(k)}catch{}
   pop.close();paint();
   $('hint').textContent=put?'서점 책상에 엽서를 세워 두었어요.':'엽서를 다시 진열대에 꽂았어요.';
   $('hint').style.opacity=1;timer=setTimeout(clearHint,2900)
  };
  read(at);
  shutter(pin,()=> "post-"+cards[at][0]);
 }
 return {open,bind,display,restore}
})();

