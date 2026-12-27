'use strict';
const Grain=(()=>{
 const ingredients=[
  {name:'쌀',clue:'밥을 지을 하얗고 길쭉한 낟알을 찾아주세요.',hint:'쌀로 밥을 지어요.'},
  {name:'렌틸콩',clue:'작고 납작한 동전처럼 생긴 콩을 골라 보세요.',hint:'렌틸콩은 납작해요. 붉은색도 갈색도 있어요.'},
  {name:'병아리콩',clue:'동그랗고 노란 콩이에요. 콩 한쪽이 병아리 부리처럼 뾰족해요.',hint:'병아리콩은 동글동글해요.'}
 ];
 let box,buttons,title,message,pop,order,step;
 function ask(){
  const index=order[step];
  $('grainCount').textContent='재료 찾기  '+(step+1)+' / 3';
  title.textContent=step===0?'코샤리에 들어갈 재료를 찾아볼까요?':'다음 재료는 무엇일까요?';
  message.textContent=ingredients[index].clue
 }
 function answer(i){
  if(i!==order[step]){
   title.textContent=ingredients[i].hint;
   message.textContent=ingredients[order[step]].clue;
   return
  }
  buttons[i].classList.add('found');buttons[i].disabled=true;
  buttons[i].setAttribute('aria-label',ingredients[i].name+' 찾기 완료');
  if(++step<order.length){
   ask();title.textContent='맞아요! 다음 재료도 찾아볼까요?'
   buttons.find(b=>!b.disabled).focus({preventScroll:true})
  }else{
   $('grainCount').textContent='재료 찾기  3 / 3';
   title.textContent='코샤리 한 그릇이 완성됐어요!';
   message.textContent='밥에 마카로니와 두 가지 콩을 얹고 토마토소스와 양파튀김을 더했어요.';
   window.frameElement?.cairoTrip?.complete?.('grain');
   GizaPhoto.warmMarket('grain');
   $('grainShoot').hidden=false;$('grainShoot').focus({preventScroll:true})
  }
 }
 function bind(){
  dialogFor($('printWait'),$('cancelPrint'));
  box=$('grainBox');pop=dialogFor(box,$('closeGrain'));
  buttons=[...box.querySelectorAll('.baskets button')];
  title=$('grainLines').firstElementChild;message=title.nextElementSibling;
  buttons.forEach((button,i)=>button.onclick=()=>answer(i));
  $('grainShoot').onclick=()=>{if(step===3){box.close();GizaPhoto.marketPhotos(['grain'])}}
 }
 function open(){
  if(!showing()||!market()||encounter.active!=='grain')return;
  const face=box.querySelector('canvas').getContext('2d');
  face.clearRect(0,0,308,294);face.drawImage(GizaPeople.list.find(n=>n.id==='mariam').sheet,23,0,146,140,0,0,308,294);
  step=0;order=[0,1,2];
  for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  buttons.forEach(b=>{b.disabled=false;b.classList.remove('found');b.removeAttribute('aria-label')});
  $('grainShoot').hidden=true;ask();pop();buttons[0].focus({preventScroll:true})
 }
 return {open,bind}
})();
