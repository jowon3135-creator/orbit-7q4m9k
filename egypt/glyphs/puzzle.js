'use strict';
const $=id=>document.getElementById(id);
const {info,icon}=Signs,desk=$('desk'),sheet=$('sheet'),mobileReduced=matchMedia('(prefers-reduced-motion: reduce)');
const pref='worldtravel.preview.egypt21.maze.v1.mute';
let muted=false,audio;
try{muted=(window.frameElement?.cairoTrip?.storage??localStorage).getItem(pref)==='true'}catch{}
function syncSound(){
 $('sound').dataset.off=muted;
 $('sound').setAttribute('aria-label',muted?'효과음 켜기':'효과음 끄기')
}
syncSound();
function fx(kind){
 if(muted)return;
 try{
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  function hit(a,b,volume,decay,offset=0){
   const now=audio.currentTime+offset;
   const g=audio.createGain(),o=audio.createOscillator();o.type='sine';
   o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(b,now+decay);
   g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.005);g.gain.exponentialRampToValueAtTime(.0001,now+decay);
   o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+decay+.02)
  }
  if(kind==='shutter'){hit(1800,290,.17,.049);hit(530,100,.1,.05);hit(1460,240,.115,.062,.079);hit(460,150,.08,.052,.08)}
  if(kind==='stamp'){hit(294,57,.21,.19);hit(1300,227,.072,.052);hit(1160,1210,.045,.24,.085)}
  if(kind==='no')hit(277,132,.093,.19);
  if(kind==='page'){hit(514,206,.08,.092);hit(398,324,.039,.09,.03)}
  if(kind==='reward'){hit(765,796,.109,.55);hit(1530,1592,.044,.84);hit(2200,2320,.032,.69,.078)}
 }catch{}
}
$('sound').onclick=()=>{muted=!muted;try{(window.frameElement?.cairoTrip?.storage??localStorage).setItem(pref,String(muted))}catch{}syncSound();fx('page')};
$('wide').hidden=!document.fullscreenEnabled;
$('wide').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('wide').hidden=true}};
document.onfullscreenchange=()=>$('wide').setAttribute('aria-label',document.fullscreenElement?'전체 화면 닫기':'전체 화면');
const element=(tag,cl,txt)=>{
 const n=document.createElement(tag);n.className=cl||'';
 if(txt!=null)n.textContent=txt;return n
};
function shuffle(a){
 const list=[...a];
 for(let n=list.length-1;n>0;n--){
  const i=Math.floor(Math.random()*(n+1));[list[n],list[i]]=[list[i],list[n]]
 }
 return list
}
const ph=k=>'<b class="phonic">'+k+'</b>';
const sounds=['m','n','r'];
const topic=['읽는 방향','같은 소리','도장 찍기'];
let turn=-1,level=0,found=0,done=false,finished=false,facingRight,strip,pairs,target,letters,answers,errors=0;
const previewPhoto=false;
function newRound(){
 $('bookButton').hidden=false;$('swap').hidden=$('albumButton').hidden=true;
 if(typeof resetShutter==='function')resetShutter(false);
 turn++;
 const old=target,previous=letters?.join('');
 facingRight=turn%2===0;
 const edge=turn===0?['sun','n']:shuffle(['sun','n','r']).slice(0,2);
 strip=[edge[0],'bird',edge[1]];
 target=turn?shuffle(sounds.filter(k=>k!==old))[0]:'n';
 const [a,b]=shuffle(sounds.filter(k=>k!==target));
 pairs=turn%2?[[target,a],[b,target]]:[[a,target],[target,b]];
 letters=turn===0?['r','n','m']:shuffle(sounds);
 if(letters.join('')===previous)letters.push(letters.shift());
 finished=false;$('ending').hidden=$('finish').hidden=true;
 $('paper').hidden=false;$('hint').hidden=false;start(0)
}
function rune(k,flip=false){
 const slot=element('div','rune');slot.dataset.sign=k;
 slot.append(icon(k,flip));return slot
}
function glyphRow(row){
 const bits=element('div','bits'),codes=element('div','sounds'),pair=element('div','row');
 for(const k of row){
  bits.append(rune(k));if(codes.children.length)codes.append(element('i','','·'));
  const item=element('span','',k);item.dataset.phonic=k;codes.append(item)
 }
 pair.append(bits,element('div','eq','='),codes);return pair
}
function progress(){
 const el=$('progress');el.replaceChildren();
 el.append(document.createTextNode(topic[level]+'　'+(level+1)+' / 3'));
 el.setAttribute('aria-label','세 문제 중 '+(level+1)+'번째, '+topic[level]);
 for(let i=0;i<3;i++)el.append(element('i',i<level||i===level&&done?'got':i===level?'active':'empty'))
}
function helpLine(){
 return ['아래에서 그림을 골라 보세요.','두 줄에 모두 있는 그림을 골라 보세요.', '도장을 누르거나 물음표 칸으로 끌어 보세요.'][level]
}
function start(n){
 clearDrag();level=n;found=errors=0;done=false;$('hint').hidden=false;
 $('paper').classList.remove('enter');void $('paper').offsetWidth;$('paper').classList.add('enter');
 progress();
 const stage=$('clues');stage.replaceChildren();stage.className=['direction','pairs','final'][n];
 $('solved').hidden=true;$('actions').hidden=false;$('actions').replaceChildren();
 $('response').hidden=false;say(helpLine());
 $('question').innerHTML=['가장 <b>먼저</b> 읽는 그림은 무엇일까요?', '‘'+ph(target)+'’ 소리를 적은 그림은 무엇일까요?', '<b>소리 순서</b>에 맞게 도장을 찍어 봐요.'][n];
 $('guide').innerHTML=['새의 부리가 향한 쪽 끝부터 읽어요.','같은 그림은 두 줄에서 같은 소리를 나타내요.','왼쪽부터 한 칸씩, 아래 글자에 맞는 그림을 골라요.'][n];
 if(n===0){
  const word=element('div','word');
  word.setAttribute('role','img');word.setAttribute('aria-label',strip.map(k=>k==='bird'?(facingRight?'오른':'왼')+'쪽을 보는 메추라기':info[k].name).join(', '));
  for(const k of strip)word.append(rune(k,k==='bird'&&facingRight));
  stage.append(word);answers=[strip[facingRight?2:0]];
 }else if(n===1){
  stage.append(...pairs.map(glyphRow));answers=[target]
 }else{
  letters.forEach((k,i)=>{
   const box=element('div','box'+(i===0?' target':''));box.dataset.place=i;box.setAttribute('aria-label',(i+1)+'번째 칸 '+k);
   box.append(element('div','letter',k));stage.append(box)
  });
  answers=[...letters]
 }
 let pool=shuffle(n===0?strip:sounds);
 if(n===0&&pool.join()===strip.join())pool.push(pool.shift());
 if(n===2&&pool.join()===letters.join())pool.push(pool.shift());
 for(const [i,k] of pool.entries()){
  const button=element('button','stamp'),seal=element('span','seal');
  button.dataset.choice=k;button.setAttribute('aria-label',info[k].name+' 도장');button.setAttribute('aria-keyshortcuts',''+(i+1));
  button.style.setProperty('--delay',i*52+'ms');
  seal.append(icon(k,k==='bird'&&facingRight));button.append(seal,element('span','label',info[k].name));
  button.onclick=ev=>{if(ev.detail&&performance.now()<blockClick)return;choose(k,button)};
  if(n===2)dragStamp(button,k);
  $('actions').append(button)
 }
}
function say(msg,wrong=false){$('response').innerHTML=msg;$('response').className=wrong?'try':''}
function sparkAt(node,count=13){
 if(mobileReduced.matches)return;
 const d=desk.getBoundingClientRect(),rect=node.getBoundingClientRect();
 for(let i=0;i<count;i++){
  const angle=i/count*2*Math.PI+Math.random()*.2;
  const x=Math.cos(angle),y=Math.sin(angle),r=2+Math.random()*4;
  const s=element('i','','✦');s.style.left=((rect.left+rect.width*(.5+.43*x)-d.x)/d.width*100)+'%';
  s.style.top=((rect.top+rect.height*(.5+.43*y)-d.y)/d.height*100)+'%';
  s.style.fontSize=(1.15+Math.random()*1.25)+'cqw';$('flare').append(s);
  const a=s.animate([{opacity:0,transform:'scale(.1)'},{opacity:1,offset:.25},{opacity:0,transform:'translate('+x*r+'cqw,'+y*r+'cqw) scale(.12) rotate(90deg)'}],{duration:520+Math.random()*400,delay:Math.random()*110,fill:'both'});
  a.onfinish=()=>s.remove()
 }
}
function pointStart(){
 const word=$('clues').querySelector('.word');if(!word||word.querySelector('.indicate'))return;
 word.append(element('span','indicate '+(facingRight?'r':'l'),facingRight?'◀':'▶'))
}
function feedback(k,button){
 errors++;fx('no');button.classList.remove('no');void button.offsetWidth;button.classList.add('no');
 if(level===0){
  pointStart();say('부리가 '+(facingRight?'오른':'왼')+'쪽을 향해요. 그쪽 끝의 그림을 찾아보세요.',true)
 }else if(level===1){
  for(const letter of document.querySelectorAll('[data-phonic="'+target+'"]'))letter.classList.add('marked');
  say(info[k].name+' 그림은 한 줄에만 있어요. 두 줄을 다시 비교해 봐요.',true)
 }else{
  const aim=letters[found];
  say(info[k].name+' 그림은 ‘'+ph(k)+'’ 소리예요. '+(errors===1?'‘'+ph(aim)+'’ 소리를 찾아봐요.':'이번에는 '+info[aim].name+' 도장을 써 봐요.'),true)
 }
}
function choose(k,button){
 if(sheet.open||done||finished||button.disabled||gesture)return;
 if(answers[found]!==k){feedback(k,button);return}
 fx('stamp');errors=0;
 if(level===2){
  const box=$('clues').children[found];box.className='box done';box.prepend(icon(k));sparkAt(box);
  button.classList.add('used');button.disabled=true;
  if(found+1<3){
   $('clues').children[found+1].classList.add('target');
   say('맞았어요! 다음은 ‘'+ph(letters[found+1])+'’ 소리예요.')
  }
 }else{
  for(const slot of document.querySelectorAll('.rune[data-sign="'+k+'"]')){slot.classList.add('pick');sparkAt(slot,9)}
  if(level===0){
   const list=[...document.querySelectorAll('.word .rune')];
   if(facingRight)list.reverse();
   list.forEach((slot,i)=>slot.append(element('span','order',i+1)))
  }
  if(level===1)for(const code of document.querySelectorAll('[data-phonic="'+k+'"]'))code.classList.add('marked')
 }
 found++;
 if(found<answers.length)return;
 done=true;progress();$('hint').hidden=true;$('actions').hidden=true;$('response').hidden=true;
 $('explain').innerHTML=level===0?'맞았어요! '+(facingRight?'오른쪽에서 왼쪽':'왼쪽에서 오른쪽')+'으로 읽어요.<br>'+info[k].name+' 그림이 첫 번째예요.':level===1?'두 줄에서 같은 그림을 찾았어요!<br>'+info[k].name+' 그림으로 ‘'+ph(k)+'’ 소리를 적을 수 있어요.':'도장 세 개를 모두 찍었어요!<br>파피루스에 마지막 장식을 얹어 볼까요?';
 $('next').querySelector('span').textContent=level===2?'장식 붙이기':'다음 단서';
 $('solved').hidden=false;$('next').focus({preventScroll:true})
}
function advance(){
 if(!done||finished||sheet.open)return;
 if(level<2){fx('page');start(level+1);return}
 window.frameElement?.cairoTrip?.complete?.('papyrus');
 fx('reward');showResult()
}
function showResult(){
 finished=true;$('actions').hidden=$('response').hidden=true;$('bookButton').hidden=true;$('albumButton').hidden=false;$('swap').hidden=!previewPhoto;
 resetShutter(true);
 $('hint').hidden=$('paper').hidden=$('solved').hidden=true;
 $('ending').hidden=$('finish').hidden=false;
 $('imprint').replaceChildren();
 for(const k of letters){
  const pair=element('span');pair.append(icon(k),element('b','',k));$('imprint').append(pair)
 }
 sparkAt(document.querySelector('.halo'),30)
}
let gesture=null,blockClick=0;
function clearDrag(){
 if(!gesture)return;gesture.ghost?.remove();gesture.box.classList.remove('over');gesture=null
}
function dragStamp(b,k){
 b.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||done||sheet.open||gesture||b.disabled)return;
  gesture={id:e.pointerId,button:b,x:e.clientX,y:e.clientY,box:$('clues').children[found]};b.setPointerCapture(e.pointerId)
 };
 b.onpointermove=e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const g=gesture;
  if(!g.ghost&&Math.hypot(g.x-e.clientX,g.y-e.clientY)<8)return;
  if(!g.ghost){g.ghost=icon(k);g.ghost.className='held';desk.append(g.ghost)}
  const r=desk.getBoundingClientRect();
  g.ghost.style.left=e.clientX-r.x+'px';g.ghost.style.top=e.clientY-r.y+'px';
  g.box.classList.toggle('over',hit(e,g.box))
 };
 function hit(e,node){
  const r=node.getBoundingClientRect();
  return e.clientX>=r.left-4&&e.clientX<=r.right+4&&e.clientY>=r.top-4&&e.clientY<=r.bottom+4
 }
 b.onpointerup=e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const {ghost,box}=gesture;clearDrag();if(!ghost)return;
  blockClick=performance.now()+160;
  if(hit(e,box))choose(k,b);else say('물음표 칸에 놓거나 아래 도장을 한 번 눌러요.',true)
 };
 b.onpointercancel=b.onlostpointercapture=e=>{if(gesture?.id===e.pointerId)clearDrag()}
}
window.addEventListener('blur',clearDrag);
$('next').onclick=advance;$('again').onclick=()=>{fx('page');newRound()};
function leave(){
 if(parent!==window&&new URLSearchParams(location.search).get('from')==='khan')parent.postMessage({type:'khan:leave',finished},location.origin);
 else location.href='../giza/?place=khan&v=0151'
}
$('leave').onclick=$('confirm').onclick=leave;

function popup(type){
 if(sheet.open)return;
 clearDrag();fx('page');
 $('confirm').hidden=type!=='exit';
 const title=$('sheetTitle'),desc=$('sheetContent');desc.replaceChildren();
 if(type==='exit'){
  title.textContent='공방을 나갈까요?';desc.textContent='다시 들어오면 첫 번째 단서부터 시작해요.'
 }else if(type==='book'){
  title.textContent='라일라의 상형문자 수첩';
  desc.innerHTML='옛 이집트 사람들은 그림으로 <b>뜻</b>도 <b>소리</b>도 나타냈어요.<br>우리 도장과 그 아래 실제 상형문자를 비교해 봐요!';
  const group=element('div');group.id='bookRow';
  for(const k of ['sun','bird','m','n','r']){
   const entry=element('div'),glyph=element('span','',info[k].glyph);
   glyph.setAttribute('aria-label',info[k].name+' 상형문자');entry.append(icon(k),document.createTextNode(info[k].name),glyph);group.append(entry)
  }
  const note=element('p','reference');note.innerHTML='올빼미는 '+ph('m')+', 물결은 '+ph('n')+', 입은 '+ph('r')+' 소리를 적을 때 쓰여요.<br>공방의 그림 순서는 소리를 연습하려고 제가 만들었어요.';
  desc.append(group,note)
 }else{
  title.textContent='라일라의 힌트';
  if(level===0){
   const row=element('div','sample');row.append(icon('bird',facingRight),element('span','',facingRight?'오른쪽을 봐요 →':'← 왼쪽을 봐요'));
   desc.append('새가 바라보는 쪽의 맨 끝에서 읽기 시작해 봐요.',row,'그쪽 끝에 어떤 그림이 있나요?')
  }else if(level===1){
   desc.innerHTML='첫 줄의 그림을 하나씩 살펴봐요.<br>둘째 줄에도 같은 그림이 있나요?<br>그게 바로 두 줄에 모두 있는 ‘'+ph(target)+'’ 소리예요.'
  }else{
   desc.innerHTML='같은 그림은 같은 소리를 내요. 앞에서 본 짝을 떠올려 봐요.';
   const sample=element('div','sample');for(const k of sounds)sample.append(icon(k),element('strong','',k));
   desc.append(sample,done?'세 가지 소리를 모두 찾았어요!':'다음 칸에는 ‘'+letters[found]+'’ 소리가 들어가요.')
  }
 }
 $('resume').textContent=type==='book'?'수첩 덮기':'계속하기';sheet.showModal();$('resume').focus({preventScroll:true})
}
$('exit').onclick=()=>finished?leave():popup('exit');$('hint').onclick=()=>popup('hint');$('bookButton').onclick=()=>popup('book');
$('resume').onclick=$('close').onclick=()=>sheet.close();
let outside;
// Tapping the empty margins uses the same exit confirmation as the button.
let marginPress;
function margin(e){return e.target===document.body||e.target===document.documentElement||e.target.id==='rotate'}
document.addEventListener('pointerdown',e=>{marginPress=!sheet.open&&e.isPrimary&&margin(e)?e:null});
document.addEventListener('click',e=>{
 if(marginPress&&!document.querySelector('dialog[open]')&&!desk.inert&&margin(e)&&Math.hypot(e.clientX-marginPress.clientX,e.clientY-marginPress.clientY)<9)$('exit').click();
 marginPress=null
});
function beyond(e){
 const r=sheet.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom
}
sheet.onpointerdown=e=>outside=e.isPrimary&&beyond(e)?e:null;
sheet.onpointercancel=()=>outside=null;
sheet.onclick=e=>{if(outside&&beyond(e)&&Math.hypot(outside.clientX-e.clientX,outside.clientY-e.clientY)<10)sheet.close();outside=null};
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||document.querySelector('dialog[open]')||desk.inert||gesture)return;
 if(e.code==='Escape'){e.preventDefault();$('exit').click();return}
 if(e.code==='KeyB'){popup('book');return}
 if(finished)return;
 if(e.code==='KeyH'&&!done){popup('hint');return}
 if(done&&['Enter','Space'].includes(e.code)&&!e.target.closest('button')){e.preventDefault();advance();return}
 if(!done&&['1','2','3'].includes(e.key))$('actions').children[+e.key-1].click()
});
if(!mobileReduced.matches){
 for(let i=0;i<24;i++){
  const speck=element('i','','✦');speck.style.cssText='left:'+(i%2?3+Math.random()*15:82+Math.random()*16)+'%;top:'+(8+Math.random()*87)+'%;font-size:'+(Math.random()*.64+.3)+'cqw;animation-delay:-'+Math.random()*6+'s;animation-duration:'+(3+Math.random()*4)+'s';$('dust').append(speck)
 }
}
// Startup follows the shared album script, so the live and test paths use the same result screen.

window.frameElement?.cairoTrip?.visit('papyrus');
