'use strict';
const $=id=>document.getElementById(id),show=(id,yes)=>$(id).hidden=!yes;
const assets={},c=$('scene').getContext('2d'), gait=TravelerGait.create(105);
const {x,y,W,home,door}=Maze;
const {disk,shape,glow,seals,sparkle}=Art;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const types=['wave','owl'],titles={wave:'물결',owl:'올빼미'},storeKey='worldtravel.preview.egypt21.maze.v1.',whoKey='worldtravel.preview.egypt21.camera.v1.traveler';
const mem={}, read=k=>{try{return (window.frameElement?.cairoTrip?.storage??localStorage).getItem(k)??mem[k]}catch{return mem[k]}};
function write(k,v){mem[k]=v;try{(window.frameElement?.cairoTrip?.storage??localStorage).setItem(k,v);return true}catch{return false}}
let female=window.frameElement?.cairoTrip?.girl??(read(whoKey)==='girl'),muted=read(storeKey+'mute')==='true',mode='loading',statusTimer=0,state,ground,map,gems;
let step=null,face=4,stride=0,pressed=[],finger=null,guide=[],clock=0,last=0,entry=0;
const actor=()=>female?'girl':'boy',profile=()=>storeKey+actor(),count=()=>state.found.filter(Boolean).length;
let sound;
function audio(){
 if(muted)return;
 try{if(!sound)sound=new AudioContext();if(sound.state==='suspended')sound.resume().catch(()=>{})}catch{}
}
function fx(hz,end,ms,gain,noise=false){
 if(muted||!sound||sound.state!=='running')return;
 const t=sound.currentTime,span=ms/1000,g=sound.createGain();
 let o;
 if(noise){
  o=sound.createBufferSource();const b=sound.createBuffer(1,Math.ceil(sound.sampleRate*span),sound.sampleRate);
  const data=b.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1;
  const f=sound.createBiquadFilter();f.type='lowpass';f.frequency.value=hz;f.frequency.exponentialRampToValueAtTime(end,t+span);o.buffer=b;o.connect(f);f.connect(g)
 }else{
  o=sound.createOscillator();o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+span);o.connect(g)
 }
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(gain,t+Math.min(.05,span*.15));g.gain.exponentialRampToValueAtTime(.0001,t+span);
 g.connect(sound.destination);o.start(t);o.stop(t+span)
}
function chime(){fx(970,1470,380,.07);fx(2450,2520,180,.022)}
function resetControls(){pressed=[];finger=null}
const paused=()=>!$('sheet').hidden;
function change(m){
 resetControls();mode=m;entry=clock;$('game').dataset.mode=m;
 for(const [id,ok] of Object.entries({loading:m==='loading',hud:['intro','play','won'].includes(m),albumButton:['intro','won'].includes(m),dialogue:m==='intro',swap:false,backField:m==='intro',pause:m==='play',bookButton:m==='play',strip:m==='play',hint:m==='play',puzzle:m==='puzzle',success:m==='won',unlock:m==='play'&&state?.pos===door&&count()===2}))show(id,ok);
 if(document.activeElement.matches('button'))document.activeElement.blur();
}
const previewPhoto=false;
function saved(){
 try{
  const s=JSON.parse(read(profile())),level=Maze.levels[s.level];
  if(!level||level.map.join('')[s.pos]!=='.'||!Array.isArray(s.found)||s.found.length!==2||!Array.isArray(s.trail)||s.trail.length!==91)return null;
  return s
 }catch{return null}
}
function save(){return write(profile(),JSON.stringify(state))}
function startScene(){
 change('intro');
 let s=saved(),resume=s&&!s.complete&&(s.trail.some(v=>v!=null)||s.found.some(Boolean));
 $('speech').innerHTML=resume?'수첩에 네가 걸어온 길을 표시해 뒀어.\n'+(s.found.some(Boolean)?'그림 단서를 <em>'+s.found.filter(Boolean).length+'개</em> 찾았어. ':'')+'이어서 가 볼까?':'내 수첩에 <em>피라미드 속 상상 미로</em>를 그렸어!\n그림 단서 두 개를 찾아 저 문을 열어 볼래?';
 $('start').querySelector('span').textContent=resume?'이어서 탐험':s?.complete?'다른 미로 도전':'탐험 시작';
 show('fresh',resume);
 paintPortrait()
}
function paintPortrait(){
 const portrait=$('swap').querySelector('canvas').getContext('2d');
 portrait.clearRect(0,0,88,88);portrait.drawImage(assets.traveler,16,female?800:0,108,108,0,0,88,88);
}
function start(newRun=false){
 audio();fx(1700,190,180,.15,true);
 let s=saved();
 if(!newRun&&s&&!s.complete)state=s;
 else {
  if(s?.complete)window.frameElement?.cairoTrip?.complete?.('maze');
  const level=(s?.complete||newRun&&mode==='won')?((s?.level??-1)+1)%3:(s?.level||0);
  state={level,found:[false,false],pos:home,trail:Array(91).fill(null),placed:0,flip:level===1,complete:false};
 }
 let layout=Maze.levels[state.level];map=layout.map.join('');gems=layout.gems;
 ground=Art.board(assets,map);step=null;guide=[];face=4;stride=0;gait.reset();
 change('play');refresh();save();notice('화면을 누른 채 밀거나 방향키로 걸어 보세요.',4)
}
function stamp(el,name){
 const a=Art.canvas(144,144);a.getContext('2d').drawImage(seals[name],0,0);el.replaceChildren(a)
}
function refresh(){
 $('count').textContent=count()+' / 2';
 for(let n=0;n<2;n++){
  const name=types[n],has=state.found[n];
  for(const el of document.querySelectorAll('#bookButton i[data-icon='+name+'],#notes i[data-icon='+name+']')){
   el.className=has?'found':'missing';el.title=titles[name]+(has?' 찾음':' 찾기 전')
  }
  $('notes').children[n].querySelector('b').textContent=has?'찾음':'찾는 중'
 }
 $('bookButton').setAttribute('aria-label','탐험 수첩, 단서 두 개 중 '+count()+'개 찾음');
 show('unlock',mode==='play'&&state.pos===door&&!step&&count()===2)
}
function notice(msg,seconds=3){
 statusTimer=seconds?clock+seconds:Infinity;
 $('strip').classList.toggle('hot',!!seconds);$('strip').textContent=msg
}
function instruction(){
 if(count()===2)return '가운데 위쪽에 있는 석문으로 가세요.';
 if(count()===1)return (state.found[0]?'올빼미':'물결')+' 모양의 단서를 찾아보세요.';
 return '물결과 올빼미 모양의 단서를 찾아보세요.'
}
function walk(d){
 if(step||!Maze.free(state.pos,d,map))return false;
 face=d===1?2:d===-1?6:d===W?0:4;
 step={from:state.pos,to:state.pos+d,t:0};show('unlock',false);return true
}
function flight(n,to){
 if(reduced.matches||!Element.prototype.animate)return;
 const icon=$('bookButton').querySelectorAll('i')[n];
 const box=$('scene').getBoundingClientRect(),goal=icon.getBoundingClientRect();
 const X=x(to),Y=y(to)-16,dx=(goal.left+goal.width/2-box.left)/box.width*1280-X;
 const dy=(goal.top+goal.height/2-box.top)/box.height*720-Y;
 const token=Art.canvas(144,144);
 token.getContext('2d').drawImage(seals[types[n]],0,0);
 token.className='flight';
 token.style.left=((X-33)/12.8)+'%';token.style.top=((Y-33)/7.2)+'%';
 $('game').append(token);
 const fly=(d,e,s)=>'translate('+(d/12.8)+'cqw,'+(e/12.8)+'cqw) scale('+s+')';
 const motion=token.animate([
    {transform:fly(0,0,1)},
    {transform:fly(dx*.12,Math.max(-76,dy*.14),1.34),offset:.32},
    {transform:fly(dx,dy,.67)}
 ],{duration:710,easing:'ease-in-out'});
 motion.onfinish=()=>{token.remove();icon.animate([{scale:1.3},{scale:1}],{duration:260})}
}
function finishStep(){
 const {to,from}=step;state.pos=to;state.trail[from]=Math.atan2(y(to)-y(from),x(to)-x(from));step=null;
 if(guide[0]===to)guide.shift();else guide=[];
 const n=gems.indexOf(to);
 if(n>=0&&!state.found[n]){
  state.found[n]=true;chime();refresh();flight(n,to);
  notice(titles[types[n]]+' 단서를 찾았어요! '+(count()===2?'이제 위쪽 석문으로 가세요.':'하나 더 찾아볼까요?'),3)
 }else fx(880,280,92,.049,true);
 if(to===door){
  face=4;refresh();
  if(count()===2)openLock();
  else notice('문을 열려면 '+(count()===0?'그림 단서 두 개가':(state.found[0]?'올빼미':'물결')+' 단서가')+' 더 필요해요.')
 }
 save()
}
function advance(dt){
 if(step){const t0=step.t;step.t=Math.min(1,t0+dt*4.3);stride+=(step.t-t0)*(step.from%W===step.to%W?76:84);if(step.t===1)finishStep()}
 if(mode!=='play'||step)return;
 const d=finger?.dir||pressed.at(-1);
 if(d)walk(d)
}
function pulse(){
 if(mode!=='play'||paused())return;
 const p=step?step.to:state.pos;
 if(p===door&&count()===2){if(!step)openLock();return}
 const goals=count()<2?gems.filter((_,n)=>!state.found[n]):[door];
 const paths=goals.map(g=>Maze.path(p,g,map)).sort((a,b)=>a.length-b.length);
 resetControls();guide=Maze.segment(p,paths[0]);
 if(step)guide.unshift(p);
 notice('반짝이는 길을 따라 다음 모퉁이까지 가 보세요.');fx(460,760,190,.07)
}
function point(e){
 const r=$('scene').getBoundingClientRect();return {X:(e.clientX-r.left)*1280/r.width,Y:(e.clientY-r.top)*720/r.height}
}
$('scene').onpointerdown=e=>{
 if(mode!=='play'||paused()||!e.isPrimary||e.button!==0)return;
 audio();const a=point(e);
 finger={...a,id:e.pointerId,cx:a.X,cy:a.Y};$('scene').setPointerCapture(e.pointerId)
};
$('scene').onpointermove=e=>{
 if(!finger||finger.id!==e.pointerId)return;
 const a=point(e),dx=a.X-finger.X,dy=a.Y-finger.Y,l=Math.hypot(dx,dy);
 if(l<22){finger.cx=finger.X;finger.cy=finger.Y;finger.dir=null;return}
 finger.drag=true;finger.dir=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):W*Math.sign(dy);
 finger.cx=finger.X+dx/l*Math.min(38,l);finger.cy=finger.Y+dy/l*Math.min(38,l);
 if(l>76){finger.X=a.X-64*dx/l;finger.Y=a.Y-64*dy/l}
 pressed=[];if(!step)walk(finger.dir)
};
$('scene').onpointerup=e=>{
 if(!finger||finger.id!==e.pointerId)return;
 if(!finger.drag&&state.pos===door&&!step&&count()===2){
  const {X,Y}=point(e);
  if(Y<154&&Math.abs(X-640)<112)openLock()
 }
 finger=null
};
$('scene').onlostpointercapture=$('scene').onpointercancel=()=>finger=null;
function openLock(){
 if(mode!=='play'||state.pos!==door||count()<2||step)return;
 change('puzzle');fx(400,145,440,.135,true);setupLock()
}
const order=()=>state.flip?['owl','wave']:types;
function setupLock(){
 $('clue').innerHTML='해가 맨 앞에 있어요.<br>'+(state.flip?'<em>올빼미</em> 바로 뒤에 <em>물결</em>이 와요.':'<em>물결</em> 바로 뒤에 <em>올빼미</em>가 와요.');
 for(let k=0;k<2;k++){
  const slot=k?$('third'):$('second'),full=k<state.placed;
  slot.className='slot '+(full?'known':k===state.placed?'next':'');slot.textContent=full?'':'?';
  if(full){let i=document.createElement('i');stamp(i,order()[k]);slot.append(i)}
 }
 $('reply').className='';$('reply').textContent=['두 번째 자리에 올 그림을 고르세요.','맞았어요! 마지막 그림은 무엇일까요?','그림을 모두 맞췄어요!'][state.placed];
 for(const b of $('choices').children)b.disabled=order().indexOf(b.dataset.choice)<state.placed
}
function choose(k){
 if(mode!=='puzzle'||paused()||state.placed>=2)return;
 if(order()[state.placed]!==k){
  fx(230,154,190,.092);const a=$('second');a.classList.remove('no');void a.offsetWidth;a.classList.add('no');
  $('reply').textContent=titles[k]+(k==='wave'?'은':'는')+' 맨 끝에 와요. 앞에 올 그림을 찾아보세요.';$('reply').className='wrong';return
 }
 state.placed++;chime();setupLock();
 if(state.placed<2)save();
 else{change('solved');show('puzzle',true);$('toBoard').hidden=true}
}
function unlock(){
 if(mode!=='solved')return;
 GizaPhoto.preload();change('opening');$('toBoard').hidden=false;
 fx(390,75,1700,.32,true);fx(82,45,1510,.08)
}
function won(preview=false){
 if(!preview){window.frameElement?.cairoTrip?.complete?.('maze');state.complete=true;state.placed=0;save();chime()}
 change('won');GizaPhoto.reset();GizaPhoto.preload();paintPortrait()
}


// The letterboxing is also outside the panel on wider tablets and phones.
let marginTap;
const margin=e=>e.target===document.body||e.target===document.documentElement;
window.addEventListener('pointerdown',e=>{marginTap=margin(e)&&e.isPrimary?e:null});
window.addEventListener('click',e=>{
 if(marginTap&&margin(e)&&Math.hypot(e.clientX-marginTap.clientX,e.clientY-marginTap.clientY)<9){
  if(paused())closeMenu();
  else if(mode==='puzzle')backPuzzle()
 }
 marginTap=null
});
let previousFocus;
function menu(book=false){
 if(mode!=='play'||paused())return;
 previousFocus=document.activeElement;
 resetControls();save();show('sheet',true);show('notes',book);
 $('title').textContent=book?'아미라의 탐험 수첩':'잠시 멈춤';
 $('instructions').textContent=book?instruction()+'\n지나온 길에는 발자국이 남아요.':'화면을 누른 채 가고 싶은 쪽으로 밀어요.\n방향키로도 움직일 수 있어요.\n입구로 돌아가도 찾은 단서는 남아요.';
 for(const id of ['hud','unlock','scene'])$(id).inert=true;
 $('resume').focus({preventScroll:true})
}
function closeMenu(){
 if(!paused())return;
 show('sheet',false);for(const id of ['hud','unlock','scene'])$(id).inert=false;
 if(previousFocus?.matches('button'))previousFocus.focus({preventScroll:true});
}
function backPuzzle(){change('play');notice('위쪽의 문 열기를 눌러 퍼즐을 이어갈 수 있어요.')}
function outside(name,fn){
 let p;const el=$(name);
 el.onpointerdown=e=>p=e.target===el&&e.isPrimary?e:null;
 el.onpointercancel=()=>p=null;
 el.onclick=e=>{if(p&&e.target===el&&Math.hypot(e.clientX-p.clientX,e.clientY-p.clientY)<9)fn();p=null}
}
outside('sheet',closeMenu);outside('puzzle',()=>{if(mode==='puzzle')backPuzzle()});
function muteButton(){$('sound').dataset.off=muted;$('sound').setAttribute('aria-label',muted?'소리 켜기':'소리 끄기')}
muteButton();
$('sound').onclick=()=>{muted=!muted;write(storeKey+'mute',String(muted));muteButton();audio();fx(520,750,80,.05)};
show('wide',document.fullscreenEnabled);
$('wide').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{show('wide',false)}};
$('swap').onclick=()=>{female=!female;write(whoKey,actor());if(mode==='won')won(true);else startScene()};
$('leave').onclick=$('backField').onclick=()=>location.href='giza/?from=maze&v=0152';
$('start').onclick=()=>start();$('fresh').onclick=$('replay').onclick=()=>start(true);
$('bookButton').onclick=()=>menu(true);$('pause').onclick=()=>menu(false);
$('resume').onclick=$('close').onclick=closeMenu;
$('quit').onclick=()=>{closeMenu();startScene()};
$('toBoard').onclick=backPuzzle;$('hint').onclick=pulse;$('unlock').onclick=openLock;
for(const b of $('choices').children)b.onclick=()=>choose(b.dataset.choice);
const keys={KeyW:-W,ArrowUp:-W,ArrowLeft:-1,KeyA:-1,ArrowDown:W,KeyS:W,ArrowRight:1,KeyD:1};
window.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
 const d=keys[e.code],enter=e.code==='Enter'||e.code==='Space';
 if(e.repeat&&d){e.preventDefault();return}
 if(e.repeat)return;
 if(paused()){
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();closeMenu()}
  if(e.code==='Tab'){
   const ids=['close','quit','resume'],i=ids.indexOf(document.activeElement.id);
   e.preventDefault();$(ids[(i+(e.shiftKey?2:1))%3]).focus()
  }
  return
 }
 if(enter&&e.target.matches('button:focus-visible'))return;
 if(mode==='intro'&&enter){e.preventDefault();start()}
 else if(mode==='play'){
  if(d){
   e.preventDefault();document.activeElement.blur();audio();finger=null;
   pressed=pressed.filter(k=>k!==d);pressed.push(d);if(!step)walk(d)
  }else if(e.code==='Escape'||e.code==='KeyP')menu();
  else if(e.code==='KeyH')pulse();
  else if(enter){e.preventDefault();if(state.pos===door&&count()===2)openLock();else pulse()}
 }else if(mode==='puzzle'){
  if(e.code==='Escape')backPuzzle();
  if(e.code==='Digit1'||e.code==='Digit2')$('choices').children[e.code==='Digit1'?0:1].click()
 }
});
window.addEventListener('keyup',e=>pressed=pressed.filter(k=>k!==keys[e.code]));
window.addEventListener('blur',resetControls);
document.addEventListener('visibilitychange',()=>{resetControls();last=0});
function hero(X,Y,h,dir=0,walk=false,dist=0){
 disk(c,X,Y,h*.25,'#32112166',h*.052);
 c.save();c.translate(Math.round(X),Math.round(Y));if(dir>4)c.scale(-1,1);
 gait.paint(c,assets.traveler,female,dir,dist,walk,h*.875,h,2);c.restore()
}
function amira(X,Y,h,lookRight=true){
 disk(c,X,Y,h*.25,'#32112166',h*.054);
 c.save();c.translate(X,Y);c.scale(lookRight?-1:1,1);c.drawImage(assets.amira,0,0,190,256,-h*.37,-h,h*.74,h);c.restore()
}
function drawPlay(t){
 c.drawImage(ground,0,0);
 for(let k=0;k<state.trail.length;k++)if(state.trail[k]!=null)Art.foot(c,k,state.trail[k]);
 for(let n=0;n<guide.length;n++){
  const q=guide[n],X=x(q),Y=y(q);
  disk(c,X,Y,23+3*Math.sin(t*5-n),'#fffde474');
  glow(c,X,Y,37,'#fff582e1');sparkle(c,X,Y,17,'#984314');sparkle(c,X,Y,12)
 }
 if(count()===2){
  glow(c,640,99,112,'#fff98374');for(let j=0;j<9;j++)sparkle(c,640+Math.sin(j*9+t)*61,136-(t*23+j*82)%99,6)
 }
 for(const side of [50,1230])for(const v of [191,445,616])Art.torch(c,side,v,t,1.14,assets.gate);
 for(const X of [451,829])Art.torch(c,X,110,t,1.1,assets.gate);
 for(const [j,i] of [[3,3],[3,9],[3,4],[3,8]])if(map[j*W+i]==='#'&&map[j*W+i-1]==='#'&&map[j*W+i+1]==='#')Art.torch(c,x(j*W+i),y(j*W+i)-8,t,.82,assets.gate);
 for(let n=0;n<2;n++)Art.beacon(c,x(gems[n]),y(gems[n]),types[n],t,state.found[n]);
 let X=x(state.pos),Y=y(state.pos);
 if(step){X+=(x(step.to)-X)*step.t;Y+=(y(step.to)-Y)*step.t}
 hero(X,Y+18,87,face,!!step,stride);
 if(finger){
  const {X,Y,cx,cy}=finger;
  disk(c,X,Y,51,'#1a294083');disk(c,X,Y,47,'#ffebbe66');disk(c,cx,cy,25,'#28233ba1');disk(c,cx,cy,20,'#fff8d4dc')
 }
}
function paint(){
 const t=reduced.matches?0:clock,a=clock-entry;
 if(mode==='play')drawPlay(t);
 else if(mode==='won'){
  if(assets.outdoor)c.drawImage(assets.outdoor,320,0,1280,720,0,0,1280,720);
  else Art.room(c,assets,1,t);
  hero(810,593,216,0);amira(1001,593,226,false);
  for(let k=0;k<25;k++)sparkle(c,326+(k*109)%628,350-((t*55+k*29)%300),5+3*Math.sin(t*3+k))
 }else{
  const opening=mode==='opening',p=Math.min(1,a/1.28),go=opening?(reduced.matches?1:p*p*(3-2*p)):0;
  Art.room(c,assets,go,t);
  if(mode==='intro'){amira(504,510,173);hero(770,510,164,7)}
  if(opening){
   const z=reduced.matches?1:Math.min(1,Math.max(0,(a-.88)/1.36));
   c.save();c.globalAlpha=Math.min(1,(1-z)*4);hero(640,645-195*z,176-70*z,4,z>0,222*z);c.restore();
   if(!reduced.matches&&a>2.07)Art.rect(c,0,0,1280,720,'rgba(255,245,180,'+Math.min(1,(a-2.07)*3)+')')
  }
 }
}
function loop(ms){
 const dt=last?Math.min(.065,(ms-last)/1000):0;last=ms;
 if(!paused()&&!document.hidden&&!document.querySelector('dialog[open]')){
  clock+=dt;
  if(mode==='play'){
   advance(dt);if(statusTimer<=clock)notice(instruction(),0)
  }
  if(mode==='solved'&&clock-entry>.7)unlock();
  if(mode==='opening'&&clock-entry>(reduced.matches?.65:2.42))won();
  paint()
 }
 requestAnimationFrame(loop)
}
async function load(key,url){
 const pic=new Image();pic.src=url;await pic.decode();assets[key]=pic
}
async function init(){
 try{
  show('retry',false);
  await Promise.all(['gate','atlas','traveler','amira'].map(k=>load(k,k+'.webp')));
  for(const i of document.querySelectorAll('i[data-icon]'))stamp(i,i.dataset.icon);
  const outside=load('outdoor','giza/giza.png').catch(()=>{});
  if(previewPhoto){await outside;won(true)}else startScene();
  paint();requestAnimationFrame(loop);
 }catch(e){console.error(e);$('loading').querySelector('span').textContent='풍경을 불러오지 못했어요.';show('retry',true)}
}
$('retry').onclick=init;init();


if(window.frameElement?.cairoTrip)$('swap').hidden=true;

window.frameElement?.cairoTrip?.visit('maze');
