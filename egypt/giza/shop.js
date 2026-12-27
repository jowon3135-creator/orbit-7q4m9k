'use strict';
const Shop=(()=>{
 const products=[
  {id:'pyramid',title:'피라미드 모형',object:'피라미드 모형을',desc:'기자의 피라미드를 작게 만들었어요. 뾰족한 꼭대기와 돌을 층층이 쌓은 모습이 보이죠?',question:'기자의 큰 피라미드는 누구의 무덤이었을까요?',choices:['고대 이집트의 왕','시장의 상인'],right:0,
   hint:'고대 이집트의 왕을 파라오라고 불러요. 쿠푸왕도 파라오였어요.',fact:'기자에서 가장 큰 피라미드는 쿠푸왕의 무덤이에요.'},
  {id:'fanous',title:'파누스 등불',object:'파누스 등불을',desc:'파누스는 이집트에서 라마단을 맞아 거는 등이에요. 색유리 사이로 따뜻한 빛이 새어 나와요.',question:'이집트에서 라마단에 거는 등을 뭐라고 할까요?',choices:['파피루스','파누스'],right:1,
   hint:'파피루스는 종이를 만드는 식물이에요. 등불 이름은 세 글자예요.',fact:'라마단이 되면 카이로의 집과 거리에 파누스를 걸어요.'},
  {id:'bottle',title:'유리 향수병',object:'유리 향수병을',desc:'뜨겁게 달군 유리관에 입으로 공기를 불어 넣으면 동그란 병이 돼요. 표면에 금빛 연꽃도 그렸어요.',question:'뜨겁게 달군 유리관을 어떻게 부풀릴까요?',choices:['공기를 불어 넣어요','찬물에 담가요'],right:0,
   hint:'풍선을 부풀릴 때를 떠올려 봐요. 유리관도 속이 비어 있어요.',fact:'유리 장인은 길쭉한 관에 공기를 불어 넣어 병의 모양을 잡아요.'}
 ];
 const key=()=> 'worldtravel.preview.egypt21.keepsakes.v1.'+(girl?'girl':'boy');
 const temporary=new Map();
 let receipt=[];
 let box,shelf,actions,title,description,owned,index,collection,pop,stored;
 function read(){
  if(temporary.has(key()))return temporary.get(key());
  try{
   const ids=JSON.parse((window.frameElement?.cairoTrip?.storage??localStorage).getItem(key())||'[]');
   if(Array.isArray(ids))return new Set(ids.filter(id=>products.some(p=>p.id===id)))
  }catch{}
  return new Set()
 }
 function collect(id){
  owned.add(id);
  try{
   (window.frameElement?.cairoTrip?.storage??localStorage).setItem(key(),JSON.stringify([...owned]));temporary.delete(key());return true
  }catch{temporary.set(key(),owned);return false}
 }
 function bind(){
  box=$('bazaar');shelf=$('shopShelf');actions=$('shopButtons');
  title=$('shopLines').firstElementChild;description=title.nextElementSibling;
  pop=dialogFor(box,$('closeBazaar'));
  $('keepsakes').onclick=()=>open(true);
  products.forEach((item,i)=>{
   const button=document.createElement('button');
   const art=new Image();art.src='eg-khan-'+item.id+'.webp';art.alt='';art.draggable=false;
   const name=document.createElement('span');name.textContent=item.title;
   const seal=document.createElement('i');seal.setAttribute('aria-hidden','true');seal.textContent='✓';
   button.type='button';button.dataset.item=item.id;
   button.append(art,name,seal);shelf.append(button);
   button.onclick=()=>{index=i;draw('see',false)}
  });
  box.onclose=()=>{
   if(receipt.length)GizaPhoto.marketPhotos(receipt.splice(0));
   else if(showing()&&encounter.active==='stand')$('souqAction').focus({preventScroll:true})
  }
 }
 function open(isCollection){
  if(!loaded||modal()||riding||(!isCollection&&(!showing()||!market()||encounter.active!=='stand')))return;
  receipt=[];collection=isCollection;owned=read();stored=!temporary.has(key());
  index=products.findIndex(p=>owned.has(p.id)===collection);if(index<0)index=0;
  box.classList.toggle('bag',collection);
  $('shopTitle').textContent=collection?'내 이집트 기념품':'카림의 기념품 가게';
  if(!collection){
   const face=$('miniFace').querySelector('canvas').getContext('2d');
   face.clearRect(0,0,308,294);face.drawImage(GizaPeople.list.find(n=>n.id==='seller').sheet,23,0,146,140,0,0,308,294)
  }
  draw('see',false);pop();
  if(!shelf.children[index].disabled)shelf.children[index].focus({preventScroll:true});
  else $('closeBazaar').focus({preventScroll:true})
 }
 function choice(label,handler,primary=true){
  const el=document.createElement('button');el.className=primary?'gold':'tool';el.textContent=label;
  el.onclick=handler;actions.append(el)
 }
 function answer(i){
  const item=products[index];
  if(item.right!==i){draw('hint');return}
  if(receipt.includes(item.id))return;
  stored=collect(item.id);receipt.push(item.id);GizaPhoto.warmMarket(item.id);draw('success')
 }
 function draw(mode,focus=true){
  actions.replaceChildren();
  box.dataset.mode=mode;
  $('myCount').textContent='수집 '+owned.size+' / '+products.length;
  const item=products[index],bought=owned.has(item.id);
  for(const [i,b] of [...shelf.children].entries()){
   const p=products[i],have=owned.has(p.id),locked=collection&&!have;
   b.setAttribute('aria-pressed',String(i===index&&(!collection||have)));
   b.setAttribute('aria-label',p.title+(have?' · 수집 완료':locked?' · 미수집':''));
   b.disabled=locked||mode!=='see';
   b.classList.toggle('locked',locked);b.classList.toggle('have',have)
  }
  if(mode==='quiz'){
   title.textContent=item.question;description.textContent='정답을 맞히면 기념품을 구입할 수 있어요.';
   choice('나중에',()=>draw('see'),false);
   item.choices.forEach((s,i)=>choice(s,()=>answer(i)));
  }else if(mode==='hint'){
   title.textContent='다시 생각해 볼까요?';description.textContent=item.hint;
   choice('돌아가기',()=>draw('see'),false);choice('다시 풀기',()=>draw('quiz'))
  }else if(mode==='success'){
   title.textContent=item.object+' 구입했어요!';
   description.textContent=stored?'나가면 이번에 산 기념품을 들고 사진을 '+receipt.length+'장 찍어요.':'이번 게임에서만 기념품을 볼 수 있어요.';
   if(receipt.length<products.length)choice('더 고르기',()=>{
    index=products.findIndex(p=>!owned.has(p.id));
    if(index<0)index=products.findIndex(p=>!receipt.includes(p.id));
    draw('see')
   },false);
   choice('나가기',()=>box.close())
  }else if(collection){
   title.textContent=bought?item.title:'아직 기념품이 없어요.';
   description.textContent=bought?item.fact:'칸 엘칼릴리 시장 왼쪽에 있는 기념품 가게를 찾아보세요.';
   choice('닫기',()=>box.close())
  }else{
   title.textContent=bought?item.title+' · 수집 완료':item.title;
   description.textContent=item.desc;
   const inCart=receipt.includes(item.id);
   choice('나가기',()=>box.close(),inCart);
   if(!inCart)choice(bought?'다시 구입하기':'구입하기',()=>draw('quiz'));
   else description.textContent='이번에 산 기념품이에요. 나가면 사진을 찍어요.'
  }
  if(focus)(mode==='see'?shelf.children[index]:actions.querySelector('.gold')).focus({preventScroll:true})
 }
 return {open,bind,collected:()=>[...read()]}
})();
