'use strict';
// Photo ids 0..15 match the game's snap() calls. In the backpack id 3 is the pouch.
// The unused flower sprite is kept separately as sample gift 12.
const catalogNames={
 cabinet:['도쿄 타워 모형','단풍 부채','후지산 미니어처','복주머니','금붕어 장식','붉은 등','에펠탑 모형','향수','피라미드 모형','고양이 조각상','삼바 가면','축구공','벚꽃 꽃병'],
 board:['도미빵','주먹밥','멜론빵','도쿄 타워','도쿄 타워 모형','타코야키','사과사탕','단풍 부채','오층탑','말차','꽃 화과자','금붕어 세 마리','버스 창가','후지산','후지산 모형','복주머니','공항버스 창가']
};
// Existing room IDs stay unchanged. Egypt camera IDs begin at 17.
const travelExhibits=(()=>{
 const resources=window.frameElement?.journey?.egypt;
 const images={board:new Map(),cabinet:new Map()},requests=new Map();
 const jobs=[];
 function register(kind,id,entry){
  catalogNames[kind][id]=entry.title;
  const load=async()=>{
   const pic=new Image();pic.decoding='async';pic.src=entry.src;
   await pic.decode();
   if(!entry.imprint)return pic;
   // Composite the three signs at the same position as in the camera album.
   const tile=document.createElement('canvas'),size=887;
   tile.width=tile.height=size;const c=tile.getContext('2d');
   c.drawImage(pic,0,0,size,size);
   const holder=document.createElement('div');entry.imprint(holder);
   const ink=holder.querySelector('canvas');
   const v=attr=>parseFloat(ink.style[attr])*size/100;
   c.globalCompositeOperation='multiply';
   c.drawImage(ink,v('left'),v('top'),v('width'),v('height'));
   return tile
  };
  jobs.push(async()=>{
   if(!requests.has(entry.src))requests.set(entry.src,load().catch(()=>load()));
   const image=await requests.get(entry.src);
   images[kind].set(id,image)
  })
 }
 if(resources){
  for(const p of resources.photos)register('board',p.id,p);
  resources.items.forEach((item,i)=>{if(item.got)register('cabinet',13+i,item)})
 }
 const ready=Promise.all(Array.from({length:Math.min(jobs.length,4)},async()=>{
  while(jobs.length)await jobs.shift()()
 }));
 function show(c,kind,id,x,y,side){
  const img=images[kind].get(id);
  if(!img)return false;
  const w=img.width,h=img.height;
  if(kind==='board'){
   const square=Math.min(w,h);
   c.drawImage(img,(w-square)/2,(h-square)/2,square,square,x,y,side,side)
  }else{
   const k=side/Math.max(w,h);
   c.drawImage(img,x+(side-w*k)/2,y+(side-h*k)/2,w*k,h*k)
  }
  return true
 }
 return {ready,show}
})();

const practiceInventory=window.frameElement?.journey?.items||{
 cabinet:[0,1,2,3,4,5,6,7,8,9,10,11,12],
 board:[3,13,5,11,15,8,0,1,2,4,6,7,9,10,12,14]
};
const samples=[
 {board:Array(10).fill(null),cabinet:Array(12).fill(null)},
 {board:[3,null,null,13,null,null,5,null,null,11],cabinet:[2,null,null,0,null,1,null,null,null,null,4,null]},
 {board:[3,13,5,11,1,4,12,0,6,2],cabinet:[2,0,3,1,4,5,6,7,8,9,10,11]}
];
const pins=['#ef302d','#1387d6','#09ab74','#ffb711'];
const angles=[-7,4,-5,5,-6,5,-5,7,-3,6];
const positions={board:[],cabinet:[]};
for(let i=0;i<10;i++)positions.board.push({x:848+(i%5-2)*84+(i<5?-3:3),y:143+(i<5?-49+(i%2)*5:45-(i%2)*6)});
for(let i=0;i<12;i++)positions.cabinet.push({x:1151+i%4*76,y:[248,352,457][Math.floor(i/4)]-38});

let exhibit,displayPage,slot,picked,lastMove,popupFocus,gesture,skipClick=false;
const layouts=new Map(),changes=new Map();
function layoutKey(kind){return 'exhibition.'+kid+'.'+kind}
function arrangement(kind){
 const key=layoutKey(kind);
 if(!layouts.has(key)){
  let saved=null;
  try{saved=JSON.parse(link.getItem(key))}catch{}
  const initial=samples[demo][kind];
  const list=Array.isArray(saved)&&saved.length===initial.length?saved:initial;
  layouts.set(key,list.map((id,i)=>practiceInventory[kind].includes(id)&&list.indexOf(id)===i?id:null));
  changes.set(key,[]);
 }
 return layouts.get(key)
}
function historyFor(){return changes.get(layoutKey(exhibit))}
function persist(list){
 const key=layoutKey(exhibit);
 layouts.set(key,list);
 try{link.setItem(key,JSON.stringify(list));return true}catch{return false}
}
function drawAsset(c,kind,id,x,y,side){
 if(travelExhibits.show(c,kind,id,x,y,side))return;
 if(id==null)return;
 if(kind==='cabinet'){
  if(id===3){c.drawImage(sprites[17],x,y,side,side);return}
  const item=id===12?3:id;
  c.drawImage(sprites[3],item%4*315,Math.floor(item/4)*315,315,315,x,y,side,side);return
 }
 let source,col=0,cols=1;
 if(id<3){source=5;col=id;cols=3}
 else if(id<7){source=4;col=id-3;cols=4}
 else if(id<11){source=12;col=id-7;cols=4}
 else source=[8,10,6,13,15,18][id-11]+kid;
 const pic=sprites[source],size=pic.naturalWidth/cols,top=cols===1?0:kid*size;
 c.drawImage(pic,col*size+3,top+3,size-6,size-6,x,y,side,side)
}
function printPhoto(c,id,i){
 c.save();c.translate(50,50);c.rotate(angles[i]*Math.PI/180);
 c.shadowColor='#4c1a0aac';c.shadowBlur=4;c.shadowOffsetX=2;c.shadowOffsetY=4;
 c.fillStyle='#fffbee';c.fillRect(-40,-39,80,81);c.shadowColor='transparent';
 drawAsset(c,'board',id,-35,-34,70);
 c.fillStyle='#42110780';c.beginPath();c.arc(2,-33,8,0,7);c.fill();
 const g=c.createRadialGradient(-3,-39,1,0,-36,8);g.addColorStop(0,'#ffffee');g.addColorStop(.4,pins[i%4]);g.addColorStop(.82,pins[i%4]);g.addColorStop(1,'#773619');
 c.fillStyle=g;c.beginPath();c.arc(0,-36,8,0,7);c.fill();c.restore()
}
function paintCollection(kind){
 arrangement(kind).forEach((id,i)=>{
  if(id==null)return;
  const {x,y}=positions[kind][i];ctx.save();ctx.translate(x,y);
  if(kind==='board'){ctx.scale(.91,.91);ctx.translate(-50,-50);printPhoto(ctx,id,i)}
  else{shade(0,32,40,10,'#330d06cf');drawAsset(ctx,kind,id,-38,-38,76)}
  ctx.restore()
 })
}
function thumbnail(id,i=null){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=300;
 const c=canvas.getContext('2d');c.scale(3,3);
 if(exhibit==='board'&&i!==null)printPhoto(c,id,i);
 else drawAsset(c,exhibit,id,0,0,100);
 return canvas
}
function makeButton(cls,name,click){
 const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',name);b.onclick=click;return b
}
function nameFor(id){return catalogNames[exhibit][id]}
// A touch released on the action button can produce a click on the newly opened panel.
// Only accept pointer clicks after a fresh pointerdown in the editor.
function openDisplay(kind){
 exhibit=kind;displayPage=0;slot=picked=lastMove=null;gesture=null;skipClick=true;
 change('display');$('display').dataset.kind=kind;
 $('displayName').textContent=objs[kind].name;
 $('owned').textContent=kind==='board'?'내 사진첩':'내 기념품';
 $('game').inert=true;renderEditor();$('leaveEditor').focus({preventScroll:true})
}
function leaveDisplay(){
 if(!$('inspect').hidden){closeInspect();return}
 cancelDrag();$('game').inert=false;play()
}
function renderEditor(message=''){
 const list=arrangement(exhibit),photo=exhibit==='board',inventory=practiceInventory[exhibit];
 const filled=list.filter(id=>id!==null).length, numPages=Math.max(1,Math.ceil(inventory.length/6));
 $('counter').textContent=filled+' / '+list.length;
 const mount=$('mount');mount.replaceChildren();
 list.forEach((id,i)=>{
  const tile=makeButton('cell '+(id==null?'vacant':'placed'),(i+1)+'번 자리 · '+(id==null?'빈자리':nameFor(id)),()=>selectSlot(i));
  tile.dataset.slot=i;
  tile.style.setProperty('--angle',angles[i]+'deg');
  if(id!=null)tile.append(thumbnail(id,i));
  else{const plus=document.createElement('i');plus.className='plus';tile.append(plus)}
  tile.classList.toggle('land',i===lastMove&&!reduced.matches);
  mount.append(tile)
 });
 lastMove=null;
 $('catalog').replaceChildren();
 inventory.slice(6*displayPage,6*displayPage+6).forEach(id=>{
  const i=list.indexOf(id),name=nameFor(id);
  const b=makeButton('sample',name+(i<0?'':' · '+(i+1)+'번에 전시 중'),()=>selectItem(id));
  b.dataset.item=id;b.append(thumbnail(id));
  const label=document.createElement('span');label.textContent=name;b.append(label);
  if(i>=0){const tag=document.createElement('b');tag.textContent='✓';tag.title='전시 중';b.append(tag)}
  $('catalog').append(b)
 });
 if(!inventory.length){const n=document.createElement('span');n.style.cssText='grid-column:1/-1;color:#66412d;align-self:center;text-align:center';n.textContent=photo?'아직 찍은 사진이 없어요.':'아직 모은 기념품이 없어요.';$('catalog').append(n)}
 $('pageNo').textContent=inventory.length+(photo?'장':'개');
 $('pagePrev').disabled=displayPage===0;$('pageNext').disabled=displayPage>=numPages-1;
 $('pages').textContent=(displayPage+1)+' / '+numPages;
 refresh(message)
}
function refresh(message=''){
 const list=arrangement(exhibit),hasSlot=slot!==null,current=hasSlot?list[slot]:picked;
 for(const b of $('mount').children)b.setAttribute('aria-pressed',slot===+b.dataset.slot);
 for(const b of $('catalog').children)b.setAttribute('aria-pressed',picked===+b.dataset.item||list[slot]===+b.dataset.item);
 $('removeOne').hidden=!hasSlot||current==null;
 $('zoom').hidden=current==null;
 $('undo').disabled=historyFor().length===0;
 if(!message){
   if(hasSlot)message=(slot+1)+'번  ·  '+(current==null?(exhibit==='board'?'붙일 사진을 골라 주세요.':'놓을 기념품을 골라 주세요.'):nameFor(current));
   else if(picked!=null)message=nameFor(picked)+'  ·  전시할 자리를 골라 주세요.';
   else message=exhibit==='board'?'자리를 누르고 사진을 골라 주세요.':'자리를 누르고 기념품을 골라 주세요.'
 }
 $('helpLine').textContent=message;
 if(hasSlot&&current!=null){
   const hint=document.createElement('small');
   hint.textContent=exhibit==='board'?'다른 사진을 골라 바꿔 보세요.':'다른 기념품을 골라 바꿔 보세요.';
   $('helpLine').append(hint)
 }
}
function selectSlot(i){
 if(picked!=null){put(i,picked);return}
 if(slot===i&&arrangement(exhibit)[i]!=null){inspect();return}
 slot=slot===i?null:i;refresh()
}
function selectItem(id){
 if(slot!=null){
  if(arrangement(exhibit)[slot]===id){inspect();return}
  put(slot,id);return
 }
 if(picked===id){inspect();return}
 picked=id;refresh()
}
function commit(next,message,i){
 const h=historyFor();h.push(arrangement(exhibit).slice());if(h.length>50)h.shift();
 const ok=persist(next);slot=picked=null;lastMove=i;world();
 renderEditor(ok?message:'저장 공간이 부족해 이번에만 유지됩니다.')
}
function put(i,id){
 const list=arrangement(exhibit),before=list[i],from=list.indexOf(id);
 if(from===i){slot=i;picked=null;refresh();return}
 const next=list.slice();next[i]=id;if(from>=0)next[from]=before;
 const msg=from>=0?(before==null?'자리를 옮겼습니다.':'두 자리를 맞바꿨습니다.'):before==null?'전시했습니다.':'교체했습니다.';
 commit(next,(i+1)+'번  ·  '+msg,i)
}
function removeItem(i=slot){
 const next=arrangement(exhibit).slice();
 if(next[i]==null)return;
 next[i]=null;
 commit(next,exhibit==='board'?'사진첩에 원본이 남아 있습니다.':'기념품은 소장 목록에 남아 있습니다.',null)
}
function undoMove(){
 if(!historyFor().length)return;
 const ok=persist(historyFor().pop());slot=picked=null;world();
 renderEditor(ok?'마지막 변경을 되돌렸습니다.':'저장할 수 없어 이번에만 유지됩니다.')
}
function turnPage(by){
 const end=Math.ceil(practiceInventory[exhibit].length/6)-1;
 const p=clamp(displayPage+by,0,end);if(p===displayPage)return;
 displayPage=p;renderEditor()
}
function inspect(){
 const id=slot==null?picked:arrangement(exhibit)[slot];if(id==null)return;
 const c=$('magnified').getContext('2d');c.clearRect(0,0,840,840);
 drawAsset(c,exhibit,id,0,0,840);
 $('caption').textContent=nameFor(id);
 popupFocus=document.activeElement;
 $('display').inert=true;$('inspect').hidden=false;$('shut').focus({preventScroll:true})
}
function closeInspect(){
 skipClick=true;$('inspect').hidden=true;$('display').inert=false;
 if(popupFocus&&popupFocus.isConnected)popupFocus.focus({preventScroll:true})
}
// Only a release commits a move or removal. Crossing the edge is reversible.
function cancelDrag(){
 if(!gesture)return;
 gesture.ghost?.remove();gesture.over?.classList.remove('over');
 gesture.src.classList.remove('lifting');
 $('dragHint').hidden=true;gesture=null
}
function track(e){
 if(!gesture||e.pointerId!==gesture.pointer)return;
 const {x,y,id}=gesture;
 if(!gesture.ghost&&Math.hypot(x-e.clientX,y-e.clientY)>9){
   gesture.ghost=thumbnail(id);gesture.ghost.className='floating '+exhibit;document.body.append(gesture.ghost)
 }
 if(!gesture.ghost)return;
 gesture.ghost.style.left=e.clientX+'px';gesture.ghost.style.top=e.clientY+'px';
 const hit=document.elementFromPoint(e.clientX,e.clientY);
 const over=hit?.closest('[data-slot]');
 if(over!==gesture.over){gesture.over?.classList.remove('over');over?.classList.add('over');gesture.over=over}
 if(!gesture.owned){
   const outside=!$('mount').contains(hit);
   if(outside!==gesture.outside){
    gesture.outside=outside;
    gesture.src.classList.toggle('lifting',outside);
    $('dragHint').hidden=!outside
   }
 }
}
window.addEventListener('DOMContentLoaded',()=>{
 const root=$('display');
 $('pagePrev').onclick=()=>turnPage(-1);$('pageNext').onclick=()=>turnPage(1);
 $('undo').onclick=undoMove;$('removeOne').onclick=()=>removeItem();$('zoom').onclick=inspect;
 $('shut').onclick=closeInspect;
 let shadeDown=false;
 $('inspect').onpointerdown=e=>shadeDown=e.isPrimary&&e.target===$('inspect');
 $('inspect').onpointerup=e=>{if(shadeDown&&e.target===$('inspect'))closeInspect();shadeDown=false};
 root.addEventListener('pointerdown',e=>{
  skipClick=false;
  if(!e.isPrimary||e.button!==0||gesture)return;
  const src=e.target.closest('[data-item],[data-slot]');if(!src)return;
  const owned='item' in src.dataset;
  const id=owned?+src.dataset.item:arrangement(exhibit)[+src.dataset.slot];if(id==null)return;
  gesture={pointer:e.pointerId,x:e.clientX,y:e.clientY,id,owned,src};
  src.setPointerCapture(e.pointerId)
 });
 root.addEventListener('pointermove',track);
 root.addEventListener('pointerup',e=>{
  if(e.pointerId!==gesture?.pointer)return;
  track(e);
  const {id,x,y,over,ghost,owned,src,outside}=gesture;cancelDrag();
  // After a quick drag some touch browsers omit the next synthesized click.
  if(!ghost){
    if(e.pointerType==='touch'){
     skipClick=true;
     if(owned)selectItem(id);else selectSlot(+src.dataset.slot)
    }
    return
  }
  skipClick=true;e.preventDefault();
  if(over)put(+over.dataset.slot,id);
  else if(outside)removeItem(+src.dataset.slot);
  else if(owned&&Math.abs(e.clientX-x)>45&&Math.abs(e.clientY-y)<Math.abs(e.clientX-x)*.65)turnPage(e.clientX<x?1:-1)
 });
 root.addEventListener('click',e=>{if(skipClick&&e.detail){e.preventDefault();e.stopImmediatePropagation()}skipClick=false},true);
 root.addEventListener('click',e=>{
  if(e.target.closest('button')||!e.target.closest('.spread'))return;
  slot=picked=null;refresh()
 });
 for(const event of ['pointercancel','lostpointercapture'])root.addEventListener(event,e=>{if(gesture?.pointer===e.pointerId)cancelDrag()});
 window.addEventListener('blur',cancelDrag);
 document.addEventListener('keydown',e=>{
   if(mode!=='display'||!$('inspect').hidden||gesture)return;
   if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();turnPage(e.code==='ArrowRight'?1:-1)}
   if(e.code==='Delete'&&slot!=null&&arrangement(exhibit)[slot]!=null){e.preventDefault();removeItem()}
   if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();undoMove()}
 })
});
