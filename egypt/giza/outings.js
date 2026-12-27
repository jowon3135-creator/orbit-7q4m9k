'use strict';
const Outings=(()=>{
 // Films advertised in Le Phare d'Alexandrie, 20 Dec 1905 and 3/10 Jan 1906.
 // The drawings are new interpretations of selected moments from the tales.
 const programs=[
  ['ali','알리바바와 40인의 도둑','1906년 1월',[
   '알리바바는 나무 위에 숨어 도둑들이 외치는 주문을 들었어요.',
   '“열려라, 참깨!” 바위에 빛이 번지며 문이 열렸어요.',
   '동굴 안에는 금화와 보석이 가득했어요.',
   '알리바바는 금화를 장작으로 덮어 집으로 돌아갔어요.'
  ]],
  ['hen','황금알을 낳는 암탉','1905년 12월',[
   '장터에서 뽑기에 당첨된 농부는 하얀 암탉을 받았어요.',
   '암탉이 한 발 내딛자 낡은 닭장이 황금 궁전으로 바뀌었어요.',
   '황금알이 쩍 갈라지더니 금화가 쏟아졌어요!',
   '농부가 금화를 쌓아 두기만 하던 어느 밤, 도둑들이 몰래 가져갔답니다.'
  ]],
  ['thumb','엄지동자','1906년 1월',[
   '길을 찾으려고 떨어뜨린 빵 부스러기를 새들이 다 먹어 버렸어요.',
   '엄지동자가 나무에 오르자 멀리 불이 켜진 집이 보였어요.',
   '거인의 마법 장화를 신으니 한걸음에 산을 훌쩍 넘었어요!',
   '집에 돌아온 엄지동자가 지팡이를 휘두르자 멋진 성이 나타났어요.'
  ]]
 ];
 const films=programs.map(([id,title,date,lines])=>({
  id,title,date,poster:City.image('poster-'+id),
  shots:lines.map((line,n)=>[City.image(id+'-'+n),line])
 }));
 const details={
  ali:'알리바바가 든 금화 뒤로 보석이 반짝여요. 이 보물은 어디에 숨어 있었을까요?',
  hen:'암탉이 낳은 알이 눈부시게 빛나요. 알이 깨지면 무엇이 나올까요?',
  thumb:'엄지동자가 자기 몸만큼 커다란 장화를 신었어요. 한 걸음에 얼마나 멀리 갈까요?'
 };
 const handles=id=>['bench','felucca','posters','theater'].includes(id);
 function open(id,pop,wrap,enter,shutter){
  pop.dataset.kind=id;
  let timer;
  function layout(title,scene,caption,back){
   clearTimeout(timer);
   wrap.innerHTML='<h2 id="visitTitle">'+title+'</h2><div class="workScene">'+scene+'</div><div class="taskBar"><p id="outingLine" aria-live="polite">'+caption+'</p><button id="leaveView" class="tool">'+back+'</button></div>';
   $('leaveView').onclick=()=>pop.close()
  }
  function posterShop(){
   const thumbs=films.map(f=>'<button aria-label="'+f.title+' 포스터"><img alt="" src="'+f.poster+'"></button>').join('');
   layout('야스민의 포스터 가게',
    '<div class="printRoom"><img id="posterArt" alt=""><div class="printNote"><div aria-live="polite"><h3 id="posterTitle"></h3><small id="posterDate"></small><p id="posterDetail"></p></div><div class="posterStrip">'+thumbs+'</div></div></div>',
    '영화를 보려면 거리 오른쪽에 있는 극장으로 가세요.','거리로');
   const buttons=wrap.querySelectorAll('.posterStrip button');
   function show(index){
    const {id:filmId,title,date,poster}=films[index];
    $('posterArt').src=poster;
    $('posterTitle').textContent=title;
    $('posterDate').textContent=date+' 알렉산드리아 상영작';
    $('posterDetail').textContent=details[filmId];
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
   }
   buttons.forEach((b,i)=>b.onclick=()=>show(i));
   show(0);window.frameElement?.cairoTrip?.complete?.('posters')
  }
  function lineup(){
   const row=films.map(f=>'<button class="filmPoster" aria-label="'+f.title+' 상영하기"><img alt="" src="'+f.poster+'"><span>'+f.title+'</span></button>').join('');
   layout('오늘의 상영작','<div class="posterRow">'+row+'</div>','보고 싶은 영화를 누르면 상영이 시작돼요.','거리로');
   wrap.querySelectorAll('.filmPoster').forEach((b,i)=>b.onclick=()=>play(films[i]));
   if(pop.open)wrap.querySelector('.filmPoster').focus({preventScroll:true})
  }
  function play({title,date,shots}){
   layout(title,'<div class="projector"><div id="screenStill"></div></div>','상영 준비 중이에요.','다른 영화');
   $('leaveView').onclick=lineup;
   const screen=$('screenStill'),line=$('outingLine'),control=document.createElement('button');
   control.className='gold';control.id='replayFilm';control.textContent='잠깐 멈춤';$('leaveView').before(control);
   let viewed=0,i=0,paused=encounter.reduced.matches,finished=false,loading=false;
   const images=shots.map(([src])=>{const im=new Image();im.src=src;im.alt='';return im});
   function schedule(){
    clearTimeout(timer);
    if(!paused&&!finished&&!loading)timer=setTimeout(next,4250);
    control.textContent=finished?'다시 보기':paused?'계속 보기':'잠깐 멈춤'
   }
   async function next(){
    if(!pop.open||!screen.isConnected)return;
    if(i===shots.length){
     if(viewed===shots.length)window.frameElement?.cairoTrip?.complete?.('film');
     finished=true;line.textContent=date+' 알렉산드리아 상영작의 한 대목이에요.';schedule();return
    }
    const k=i++,im=images[k];
    loading=true;schedule();
    try{
     await im.decode();
     if(!pop.open||!screen.isConnected)return;
     viewed++;screen.replaceChildren(im);line.textContent=shots[k][1]
    }catch{
     if(!pop.open||!screen.isConnected)return;
     line.textContent='이 장면을 불러오지 못했어요.'
    }
    loading=false;schedule()
   }
   control.onclick=()=>{
    if(finished){finished=false;viewed=0;i=0;paused=false;next()}
    else{paused=!paused;schedule()}
   };
   control.focus({preventScroll:true});
   next()
  }
  if(id==='bench'||id==='felucca'){
   const boat=id==='felucca';
   layout(boat?'펠루카를 타고':'벤치에서 본 나일강','<div class="riverside"></div>',
    boat?'삼각형 돛이 바람을 받으니 배가 미끄러지듯 나아가요.':'건물 사이로 솟은 카이로 타워가 보여요. 탑 모양은 연꽃을 본떴대요.',boat?'내리기':'일어나기');
   shutter($('leaveView'),boat?'sunset':'bench')
  }else if(id==='posters')posterShop();
  else{
   pop.addEventListener('close',()=>clearTimeout(timer),{once:true});
   lineup()
  }
  enter()
 }
 return {handles,open}
})();
