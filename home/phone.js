'use strict';
const videoPhone=(()=>{
 const panel=$('handset'),feed=$('friendFace'),answers=$('replies'),words=$('speech');
 let visit,stage='idle',story,round,question,started,confirming=false;
 let ac,ringTimer,elapsedTimer,closeTimer,hintTimer,unblockTimer,lastTime=0,locked=false;
 document.addEventListener('keydown',e=>{if(e.key==='Tab')panel.classList.add('keys')},true);
 document.addEventListener('pointerdown',()=>panel.classList.remove('keys'),true);
 let memoryKey,bookKey,activeBook,episode=null,callContext={};
 function bookForCall(){
  if(inTokyo||caller!=='seojun')return null;
  try{
   const {profile,records}=journal.shelfRecords();
   bookKey=profile+'.lastCallBook';
   const id=records[0]?.id;
   return id&&read(bookKey)!==id?id:null
  }catch{return null}
 }
 function beginStory(){
  memoryKey='home.phone.story.v2.'+kid+'.'+caller;
  activeBook=episode?null:bookForCall();
  story=episode?travelStories.start(episode,returning,callContext,rows().filter(r=>r.friend===caller&&r.type==='incoming').length):conversations.start({friend:caller,jp:inTokyo,book:!!activeBook,memory:read(memoryKey),returning});
  question=story.root
 }
 function respond(node){
  if(node.options){question=node}
  else{
   question=null;
   if(!episode)store(memoryKey,node.memory);
   if(story.episode==='journal'&&activeBook)store(bookKey,activeBook)
  }
  speak(node.line,node.face)
 }
 const pad2=n=>String(n).padStart(2,'0');
 function time(){const t=new Date();return pad2(t.getHours())+':'+pad2(t.getMinutes())}
 function duration(){const s=Math.floor((Date.now()-started)/1000);return pad2(Math.floor(s/60))+':'+pad2(s%60)}
 function audio(){
  if(!window.AudioContext)return;
  try{ac??=new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
 }
 function notes(hz,vol=.032,step=.13){
  if(silent||ac?.state!=='running'||document.hidden)return;
  hz.forEach((f,i)=>{
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*step;
   voices.add(o);o.onended=()=>voices.delete(o);o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);
   g.gain.exponentialRampToValueAtTime(.0001,t+step*1.7);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+step*1.8)
  })
 }
 for(const event of ['pointerdown','keydown'])window.addEventListener(event,audio,{once:true,capture:true});
 const ringSound=()=>notes([523,659,784,659],.008,.17);
 function toast(s){
  $('callToast').textContent=s;$('callToast').hidden=false;clearTimeout(hintTimer);
  hintTimer=setTimeout(()=>$('callToast').hidden=true,2400)
 }
 const contacts={seojun:{name:'주니'},harin:{name:'로미'}};
 const menu=$('mobileMenu'),list=$('callScroll'),phoneKey=$('mobileKey');
 const desk=$('deskStatus'),phone=objs.phone;
 desk.style.left=100*(OFFSET_X+SCALE*(phone.x+phone.w/2))/W+'%';
 desk.style.top=100*(OFFSET_Y+SCALE*phone.y)/H+'%';
 const voices=new Set(),ram=new Map(),soundKey='home.phone.silent.v1';
 const key=()=>'home.phone.recent.v1.'+kid;
 let silent=read(soundKey)===true,who='any',pendingWho='any',caller,returning=false,menuTime;
 function read(k){return link.phoneStorage.read(k)}
 function store(k,v){link.phoneStorage.store(k,v)}
 function rows(){const data=read(key());return Array.isArray(data)?data.filter(r=>r&&Object.hasOwn(contacts,r.friend)):[]}
 // Checking recent calls clears the badge but preserves the return-call option.
 function canCallBack(row){return !row.calledBack&&(row.type==='missed'||row.type==='rejected')}
 function unread(row){return canCallBack(row)&&!row.seen}
 function logCall(type,length=''){
  const data=rows();data.unshift({id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),friend:caller,when:Date.now(),type,length,episode,context:callContext,topic:story?.topic||null});
  // Keep every unanswered call available. Bound the completed history.
  let n=0;store(key(),data.filter(r=>canCallBack(r)||++n<=30))
 }
 function sync(){
  const n=rows().filter(unread).length;
  link?.phoneStatus?.(n,silent);
  $('missCount').hidden=!n;$('missCount').textContent=n>99?'99+':n;
  const anchor=inTokyo?phoneKey:desk;
  if($('missCount').parentElement!==anchor)anchor.append($('missCount'),$('keySilent'));
  anchor.setAttribute('aria-label','스마트폰'+(n?', 확인하지 않은 부재중 또는 거절 전화 '+n+'건':'')+(silent?', 무음':''));
  $('keySilent').toggleAttribute('hidden',!silent);
  for(const button of document.querySelectorAll('.silence')){
   button.setAttribute('aria-pressed',silent);
   button.setAttribute('aria-label',silent?'무음 해제':'무음으로 바꾸기');
   button.querySelector('use').setAttribute('href',silent?'#offIcon':'#bellIcon');
   button.querySelector('span').textContent=silent?'무음':'소리 켜짐'
  }
 }
 function hush(){for(const o of voices){try{o.stop()}catch{}}voices.clear()}
 for(const button of document.querySelectorAll('.silence'))button.onclick=()=>{
  silent=!silent;hush();store(soundKey,silent);sync();if(!silent&&stage==='ring')ringSound()
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 window.addEventListener('storage',e=>{
  if(e.key===storageKey+'.'+soundKey){silent=read(soundKey)===true;if(silent)hush();sync()}
  if(e.key===storageKey+'.'+key()){if(menu.open)renderLog();else sync()}
 });
 function tag(t,cls,value=''){const a=document.createElement(t);a.className=cls;a.textContent=value;return a}
 function symbol(){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS(svg.namespaceURI,'use');
  use.setAttribute('href','#handIcon');svg.append(use);svg.setAttribute('aria-hidden','true');return svg
 }
 function renderLog(){
  const data=rows();list.replaceChildren();
  if(!data.length){const empty=tag('div','noRecent','아직 통화 기록이 없어요.');empty.prepend(symbol());list.append(empty)}
  for(const row of data){
   const name=contacts[row.friend].name,d=new Date(row.when),date=(d.getMonth()+1)+'월 '+d.getDate()+'일 ';
   const item=tag('article',row.calledBack?'returned':row.type),pic=tag('div','callPic'),portrait=tag('div','friend'),info=tag('div','callInfo');
   portrait.dataset.who=row.friend;pic.append(portrait);
   const title=tag('strong','',name);
   title.append(tag('time','',date+pad2(d.getHours())+':'+pad2(d.getMinutes())));
   const labels={missed:'부재중 전화',rejected:'수신 거절',incoming:'받은 전화',outgoing:'다시 건 전화',returned:'부재중 · 다시 걸기 완료'};
   const status=row.calledBack?(row.type==='rejected'?'거절 · 다시 걸기 완료':'부재중 · 다시 걸기 완료'):labels[row.type];
   info.append(title,tag('small','',status+'  '+row.length));
   if(row.topic){
    const title=row.topic.replace(/^.+의 (양말 인형|비밀 기지)$/,(_,item)=>name+'의 '+item)
    info.append(tag('small','topic',title))
   }item.append(pic,info);
   if(canCallBack(row)){
    const button=tag('button','','다시 걸기');button.prepend(symbol());
    button.setAttribute('aria-label',name+'에게 다시 걸기');
    button.onclick=()=>callback(row.id);item.append(button)
   }
   list.append(item)
  }
  if(menu.open && !document.hidden && data.some(unread)){
   for(const row of data)if(unread(row))row.seen=true;
   store(key(),data)
  }
  sync()
 }
 document.addEventListener('visibilitychange',()=>{if(menu.open&&!document.hidden)renderLog()});
 function open(){
  if(mode!=='play'||stage!=='idle')return;
  change('phone');$('callToast').hidden=true;
  const update=()=>{const d=new Date();$('phoneTime').textContent=time();$('dateStamp').textContent=(d.getMonth()+1)+'월 '+d.getDate()+'일 '+'일월화수목금토'[d.getDay()]+'요일'};
  update();menuTime=setInterval(update,1000);menu.showModal();renderLog();list.scrollTop=0
 }
 function leaveMenu(){clearInterval(menuTime);menu.close()}
 function closeMenu(){leaveMenu();play()}
 phoneKey.onclick=open;$('phoneBack').onclick=closeMenu;
 menu.oncancel=e=>{e.preventDefault();closeMenu()};outsideTap(menu,closeMenu);
 function identify(id){
  caller=id;const name=contacts[id].name;
  panel.dataset.who=id;panel.setAttribute('aria-label',name+' 영상 통화');
  $('incomingName').textContent=$('screenName').textContent=name
 }
 function callback(id){
  if(!menu.open||stage!=='idle')return;
  const data=rows(),item=data.find(r=>r.id===id&&canCallBack(r));
  if(!item){renderLog();return}
  item.calledBack=true;store(key(),data);leaveMenu();
  episode=travelStories.get(item.episode)?.friend===item.friend?item.episode:null;
  callContext=item.context||{};returning=true;identify(item.friend);stage='ring';
  $('connected').inert=false;$('hangConfirm').hidden=true;
  answer();panel.showModal()
 }
 function arrive(place='home',kind='auto'){

  const homecoming=!inTokyo&&kind==='auto'?link?.homecoming?.():null;
  visit={homecoming,expected:homecoming?.pending??(kind==='yes'||(kind==='auto'&&Math.random()<.5)),wait:kind!=='auto'?0:4000+Math.random()*4000,result:'',left:30000};
  $('callToast').hidden=true;lastTime=performance.now();
  Object.assign(player,{x:inTokyo?805:1134,y:811,face:0,stride:0});
 }
 function begin(place,kind){
  arrive(place,kind);play();
  if(kind==='yes')incoming()
 }
 function tick(now){
  const dt=Math.max(0,Math.min(120,now-lastTime));lastTime=now;
  if(!document.hidden){
   if(mode==='play'&&!link?.paused?.()&&visit.wait>0&&!heldAct&&!pad&&!goal&&!document.querySelector('dialog[open]')&&innerWidth>innerHeight){
    visit.wait=Math.max(0,visit.wait-dt);
    if(!visit.wait&&visit.expected)incoming()
   }else if(stage==='ring'){
    visit.left-=dt;if(visit.left<=0)finish('부재중 영상 통화')
   }
  }
  requestAnimationFrame(tick)
 }
 function init(){
  begin('home','auto');
  requestAnimationFrame(tick)
 }
 function incoming(){
  if(mode!=='play'||visit.result||stage!=='idle')return;
  const event=visit.homecoming;
  if(event&&!event.claim?.())return;
  episode=event?.episode||null;callContext=event?.context||{};story=null;returning=false;
  identify(episode?travelStories.get(episode).friend:who==='any'?(Math.random()<.5?'seojun':'harin'):who);
  visit.wait=0;stage='ring';change('phone');$('callToast').hidden=true;
  $('walltime').textContent=time();panel.dataset.state=stage;
  $('ring').hidden=false;$('connected').hidden=true;$('connected').inert=false;$('hangConfirm').hidden=true;
  panel.showModal();$('answer').focus({preventScroll:true});ringSound();
  ringTimer=setInterval(ringSound,2850)
 }
 function self(){
  const g=$('meCam').getContext('2d');
  if(inTokyo)g.drawImage(sprites[0],28,30,300,330,0,0,200,220);
  else g.drawImage($('room'),322,119,410,451,0,0,200,220);
  g.drawImage(sprites[2],20,kid*800,100,110,0,10,200,220)
 }
 function answer(){
  if(stage!=='ring')return;
  clearInterval(ringTimer);hush();notes([660,880],.016);stage='live';started=Date.now();round=0;
  beginStory();
  panel.dataset.state=stage;$('ring').hidden=true;$('connected').hidden=false;
  self();$('hang').hidden=false;
  const timer=()=>{$('clockBadge').lastElementChild.textContent=duration()};
  timer();elapsedTimer=setInterval(timer,500);respond(story.root)
 }
 function speak(reaction,expression){
  locked=true;clearTimeout(unblockTimer);unblockTimer=setTimeout(()=>locked=false,300);
  feed.dataset.face=expression;feed.setAttribute('aria-label',['손을 흔드는 ','미소 짓는 ','활짝 웃는 ','궁금한 표정의 '][expression]+contacts[caller].name);feed.setAttribute('role','img');
  words.textContent=reaction;
  words.classList.toggle('longLine',reaction.length>44);
  $('beats').replaceChildren();
  $('beats').setAttribute('aria-label',question?'대화 '+(round+1)+' / '+story.turns:'대화 마무리');
  for(let j=0;j<story.turns;j++){
   const b=document.createElement('i');if(j<=round)b.className='lit';$('beats').append(b)
  }
  answers.replaceChildren();
  const displayed=question;
  if(question)question.options.forEach((opt,i)=>{
   const b=document.createElement('button'),n=document.createElement('span');
   n.textContent=i+1;b.append(n,opt.answer);answers.append(b);
   b.onclick=()=>{
    if(locked||stage!=='live'||confirming||question!==displayed)return;
    notes([660,880],.022,.067);round++;
    respond(opt.next())
   }
  });
  else{
   stage='bye';panel.dataset.state=stage;$('hang').hidden=true;
   const end=document.createElement('button');end.id='bye';end.textContent='통화 마치기';end.onclick=()=>{if(!locked)finish()};answers.append(end);
   closeTimer=setTimeout(()=>finish(),6000)
  }
  if(!reduced.matches)words.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],220);
  answers.firstElementChild.focus({preventScroll:true})
 }
 function askEnd(on){
  confirming=on;$('hangConfirm').hidden=!on;$('connected').inert=on;
  (on?$('stay'):$('hang')).focus({preventScroll:true})
 }
 function finish(result){
  if(stage==='idle')return;
  clearInterval(ringTimer);clearInterval(elapsedTimer);clearTimeout(closeTimer);clearTimeout(unblockTimer);
  hush();
  logCall(returning?'outgoing':result==='수신 거절'?'rejected':result?'missed':'incoming',result?'':duration());
  const label=contacts[caller].name+'  ·  '+(result||'영상 통화 '+duration());
  if(!returning)visit.result=label;
  stage='idle';confirming=false;panel.close();if(!result)notes([620,440],.013);play();
  toast(result?label:'통화가 끝났어요.  '+duration())
 }
 $('answer').onclick=answer;$('decline').onclick=()=>finish('수신 거절');
 $('hang').onclick=()=>askEnd(true);$('stay').onclick=()=>askEnd(false);$('endCall').onclick=()=>finish();
 function back(){
  if(stage==='ring')finish('부재중 영상 통화');
  else if(stage==='bye')finish();
  else if(stage==='live')askEnd(!confirming)
 }
 panel.oncancel=e=>{e.preventDefault();back()};
 function outsideTap(box,action){
  let start=null;
  const isOut=e=>{
   const r=box.getBoundingClientRect();
   return e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
  };
  box.addEventListener('pointerdown',e=>{start=e.isPrimary&&e.button===0&&isOut(e)?e:null});
  box.addEventListener('pointercancel',()=>start=null);
  box.addEventListener('pointerup',e=>{
   const down=start;start=null;
   if(down?.pointerId===e.pointerId&&isOut(e)&&Math.hypot(down.clientX-e.clientX,down.clientY-e.clientY)<9){e.preventDefault();action()}
  })
 }
 outsideTap(panel,back);
 $('hangConfirm').onclick=e=>{if(e.target===$('hangConfirm'))askEnd(false)};
 return {init,arrive,open,sync}
})();
