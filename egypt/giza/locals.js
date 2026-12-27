'use strict';
const GizaPeople=(()=>{
 const list=[];
 const facts={
  "guide": {
    "key": "eg.giza.heritage-guide",
    "file": "eg-giza-nadia.webp",
    "x": 537,
    "y": 535,
    "who": "유적 해설사 나디아",
    "slides": [
      [
        "giz10",
        "기자 대지의 피라미드들",
        "큰 피라미드 옆을 살펴볼까요?",
        "작은 피라미드도 보이나요? 큰 피라미드 세 개는 고대 이집트 왕들의 무덤이에요. 그 곁에는 왕비를 위해 지은 작은 피라미드도 있어요.",
        "Ricardo Liberato",
        "All_Gizah_Pyramids",
        "2.0"
      ],
      [
        "sphinx0",
        "대스핑크스와 피라미드",
        "스핑크스의 몸은 어떤 동물일까요?",
        "얼굴은 사람, 몸은 사자예요! 밤에는 이 스핑크스가 피라미드 이야기를 들려주는 ‘빛과 소리’ 공연이 열려요. 게임 속 공연도 볼까요?",
        "Hesham Ebaid",
        "Sphinx_with_the_third_pyramid",
        "CC0"
      ]
    ]
  },
  "keeper": {
    "key": "eg.giza.camel-guide",
    "file": "eg-giza-hassan.webp",
    "x": 1478,
    "y": 541,
    "who": "낙타 안내인 하산",
    "slides": [
      [
        "camels19",
        "다리를 접고 앉은 단봉낙타",
        "낙타의 혹에는 뭐가 들었을까요?",
        "사진 속 낙타는 혹이 하나라서 단봉낙타라고 해요. 혹에 지방을 모아 뒀다가 먹이를 구하기 힘들 때 에너지로 쓴답니다.",
        "comedian44",
        "Camel_and_Pyramids",
        "4.0"
      ],
      [
        "camels11",
        "기자 대지에서 바라본 카이로",
        "모래에 발이 푹 빠지지 않을까요?",
        "낙타가 걸을 때 발을 잘 보세요. 땅을 디딜 때마다 푹신한 발바닥이 넓게 퍼져요. 몸무게가 고루 퍼지니까 모래에 덜 빠지죠.",
        "Frédéric Julien Rey",
        "A_look_at_Cairo",
        "4.0"
      ]
    ]
  }
};
 facts.merchant={key:'eg.khan.papyrus-merchant',file:'eg-khan-layla.webp',x:1524,y:477,who:'공방 주인 라일라',
  slides:[['eg-khan-making','파피루스 줄기에서 두루마리까지','연꽃을 그린 이 종이는 뭘까요?',
    '파피루스 줄기 속을 얇게 잘라 가로세로로 겹치고 꾹 눌러 말리면 종이가 돼요. 오른쪽 작업대에서 상형문자 도장을 찍어 볼 수 있어요.']]};
 facts.seller={key:'eg.khan.keepsake-seller',file:'eg-khan-karim.webp',x:736,y:478,who:'기념품 상인 카림',
  slides:[['eg-khan-bazaar','칸 엘칼릴리 시장의 아치와 등불','알록달록한 등불이 보이나요?',
    '이집트에서는 라마단에 파누스라는 등을 걸어요. 왼쪽 진열대에 작은 파누스도 있답니다. 저 아치 너머로 가면 등불 골목이 나와요.',
    'Heba otefy','خان_الخليلي_1','4.0']]};
 facts.mariam={key:'eg.khan.grain-seller',file:'eg-khan-mariam.webp',x:365,y:477,who:'곡식 상인 마리암',
  slides:[['eg-khan-koshari','이집트의 한 끼, 코샤리','한 그릇에 뭐가 들었을까요?',
    '쌀밥과 마카로니에 렌틸콩과 병아리콩을 얹어요. 토마토소스를 붓고 바삭한 양파튀김도 올리죠. 왼쪽 가게에서 재료를 찾아볼래요?',
    'Dina Said','Egyptian_food_Koshary','4.0']]};
 facts.lampSeller={key:'eg.khan.lantern-maker',file:'eg-khan-youssef.webp',x:408,y:490,who:'등불 상인 유세프',
  slides:[['eg-khan-light','등불에서 쏟아지는 별빛','불빛이 어떻게 별 모양이 됐을까요?',
    '등불을 감싼 금속은 빛을 막지만, 별 모양 구멍으로는 빛이 곧게 나아가요. 왼쪽 등불과 오른쪽 등불은 어떤 무늬를 만들까요?']]};
 Object.assign(facts,City.people);
 let person,page,idleTimer;
 const width=112,height=150,anchor=148;
 // Fixed-location staff use the two 192 × 256 idle cells of the guide layout.
 // NPC identities, sprite files and dialogue are independent of friendCatalog.
 function loadSheets(fetchImage,place){
  return Promise.all(Object.entries(facts).filter(([id,n])=>(n.place||{merchant:'khan',seller:'khan',mariam:'khan',lampSeller:'alley'}[id]||'giza')===place).map(async([id,n])=>{
   return {id,...n,sheet:await fetchImage(n.file)}
  }))
 }
 function sprite(c,n,pose,x,y){
  c.save();c.translate(x,y);c.scale((pose&2?-1:1)*(n.leftFacing?-1:1),1);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low';
  c.drawImage(n.sheet,0,0,192,256,-width/2,-anchor,width,height);
  if(pose&1){
   const [u,v,w,h]=n.id==='mariam'?[91,35,34,18]:n.id==='lampSeller'?[84,40,34,21]:n.id==='seller'?[90,43,34,21]:n.id==='merchant'?[96,36,37,18]:n.id==='guide'?[91,47,32,19]:[85,46,37,17];
   c.beginPath();c.rect(-width/2+u*width/192,-anchor+v*height/256,w*width/192,h*height/256);
   c.clip();c.drawImage(n.sheet,192,0,192,256,-width/2,-anchor,width,height)
  }
  c.restore()
 }
 function silhouette(n,pose){
  const mask=document.createElement('canvas');mask.width=width;mask.height=height;
  const c=mask.getContext('2d');
  sprite(c,n,pose,width/2,anchor);
  const rgba=c.getImageData(0,0,width,height),d=rgba.data;
  let first=height;
  for(let i=3;i<d.length;i+=4){
   if(d[i]<32)d[i]=0;
   if(d[i]>128&&first===height)first=Math.floor(i/(4*width))
  }
  c.putImageData(rgba,0,0);
  const sparks=[[.16,1],[.47,-1],[.9,1],[.66,-1]].map(([f,dir])=>{
   const row=first+Math.round((anchor-first)*f);
   let col=dir>0?0:width-1;
   while(col>=0&&col<width&&d[(row*width+col)*4+3]<128)col+=dir;
   return [n.left+col-dir*3,n.drawY+row]
  });
  return {mask,sparks,first}
 }
 function prepare(people){
  list.length=0;
  for(const n of people){
   if(!n||list.some(o=>o.key===n.key))continue;
   n.left=n.x-width/2;n.drawY=n.y-anchor;
   n.poses=[0,1,2,3].map(i=>silhouette(n,i));
   n.top=n.drawY+Math.min(...n.poses.map(p=>p.first));
   list.push(n)
  }
 }
 function shadows(c){
  update();
  for(const n of list){
   c.fillStyle='#71383147';c.beginPath();c.ellipse(n.x,n.y,34,8,0,0,Math.PI*2);c.fill()
  }
 }
 // Each guide has an independent eyelid cycle. Stay still during conversations.
 const cycles=[[4260,1790],[5190,3870]],blinkLength=139;
 function blink(n,now){
  if(n.place||encounter.reduced.matches||riding||modal())return {index:0,next:Infinity};
  const [duration,offset]=cycles[n.id==='guide'||n.id==='seller'?0:1];
  const t=(now+offset)%duration;
  return t<blinkLength?{index:1,next:blinkLength-t}:{index:0,next:duration-t}
 }
 function tick(){
  idleTimer=0;
  if(showing()&&hasLocals()&&!document.hidden&&!encounter.animated&&!frame)paint()
 }
 function update(){
  const t=performance.now();
  let next=Infinity;
  for(const n of list){
   const state=blink(n,t);n.pose=state.index;next=Math.min(next,state.next)
  }
  if(idleTimer){clearTimeout(idleTimer);idleTimer=0}
  if(isFinite(next)&&showing()&&hasLocals()&&!document.hidden&&!encounter.animated&&!frame&&!moving)
   idleTimer=setTimeout(tick,Math.ceil(next)+2);
 }
 function draw(c,filter){
  for(const n of list)if(filter(n)){
   if(x>n.x+12)n.flip=0;
   if(x<n.x-12)n.flip=2;
   const index=(riding?0:n.pose||0)|(n.flip||0);
   if(!riding)encounter.draw(c,n.id,index);
   sprite(c,n,index,n.x,n.y)
  }
 }
 function behind(c){shadows(c);draw(c,()=>true)}
 function mark(c){
  for(const n of list){
   if(encounter.active===n.id||City.covered(n)||((n.id==='mariam'&&encounter.active==='grain')||(n.id==='merchant'&&encounter.active==='desk')||(n.id==='seller'&&encounter.active==='stand')))continue;
   c.save();c.translate(n.x,n.top-28);
   c.fillStyle='#fff9d9';c.strokeStyle='#282237';c.lineJoin='round';c.lineWidth=3.4;
   const bubble=new Path2D('M-13-14H13Q24-14 24-3V2Q24 13 13 13H5L-3 21V13H-13Q-24 13-24 2V-3Q-24-14-13-14Z');
   c.shadowColor='#631f1d60';c.shadowOffsetY=3;c.stroke(bubble);c.shadowOffsetY=0;c.fill(bubble);
   c.fillStyle='#1a6074';for(let i=-1;i<2;i++){c.beginPath();c.arc(10*i,-1,3.1,0,Math.PI*2);c.fill()}
   c.restore()
  }
 }
 function render(){
  const [path,caption,q,answer,author,source,cc]=person.slides[page];
  const th=$('localThumb');th.src=path+'.jpg';th.alt=caption;
  $('conversation').dataset.person=person.id;
  const shop=!author,single=person.slides.length===1;
  $('conversation').dataset.seller=String(person.id==='seller');
  $('conversation').dataset.shop=String(shop);
  for(const id of ['prevPic','whichPic'])$(id).hidden=single;
  $('credits').hidden=shop;
  const media=shop?'그림':'사진';
  $('localPic').setAttribute('aria-label',media+' 크게 보기');
  $('enlarge').setAttribute('aria-label',media+' 크게 보기');
  $('fullPic').setAttribute('aria-label',media+' 줄이기');
  $('closePic').setAttribute('aria-label',media+' 닫기');
  if(!shop){
  $('author').textContent=author+' · Wikimedia Commons';
  $('author').href='https://commons.wikimedia.org/wiki/File:'+source+'.jpg';
  $('licence').textContent=cc==='CC0'?'CC0 1.0':'CC BY-SA '+cc;
  $('licence').href='https://creativecommons.org/'+(cc==='CC0'?'publicdomain/zero/1.0/':'licenses/by-sa/'+cc+'/');
  }
  $('picCaption').textContent=caption;$('question').textContent=q;$('answer').textContent=answer;
  $('whichPic').textContent=(page+1)+' / '+person.slides.length;
  $('prevPic').disabled=page===0;
  $('showNight').hidden=person.id!=='guide'||page===0;
  $('nextPic').textContent=page+1<person.slides.length?'다음':'대화 마치기';
  if(page===0&&person.slides.length>1)load(person.slides[1][0]+'.jpg').catch(()=>{});
  else if(person.id==='guide')Night.prepare()
 }
 function bind(){
  const talk=$('conversation'),large=$('enlarge');
  const open=dialogFor(talk,$('endTalk'));
  dialogFor(large,$('closePic'));
  $('talk').onclick=()=>{
   if(!showing())return;
   person=list.find(o=>o.id===encounter.active);
   if(!person)return;
   page=0;$('speaker').textContent=person.who;
   const f=$('face').getContext('2d');
   f.clearRect(0,0,408,246);
   // The dialogue portrait is a crop of the same original idle frame.
   const sy=person.id==="amira"?30:3;
   f.save();
   if(person.id==='keeper'||person.id==='amira'){f.translate(408,0);f.scale(-1,1)}
   f.drawImage(person.sheet,0,sy,192,150,46,0,315,246);
   f.restore();
   render();open();paint();$('nextPic').focus({preventScroll:true})
  };
  $('prevPic').onclick=()=>{page=0;render();$('nextPic').focus({preventScroll:true})};
  $('nextPic').onclick=()=>{if(page+1<person.slides.length){page++;render();if(!$('showNight').hidden)$('showNight').focus({preventScroll:true})}else talk.close()};
  $('localPic').onclick=()=>{
   $('original').src=$('localThumb').src;$('original').alt=$('localThumb').alt;large.showModal()
  };
  $('fullPic').onclick=()=>large.close();
  $('showNight').onclick=()=>Night.start();
  Night.bind()
 }
 return {list,loadSheets,prepare,draw,shadows,behind,bind,mark}
})();


// A short original game interpretation of the Giza evening performance.
const Night=(()=>{
 const lines=[
  '나는 스핑크스야. 내 커다란 두 앞발이 보이니?',
  '기자에서 가장 큰 피라미드는 쿠푸왕을 위해 지었어.',
  '돌을 쌓던 사람들도 우리처럼 이 별들을 봤겠지?'
 ];
 const duration=16;
 let box,audio,ctx2,animation=0,base=0,elapsed=0,line=-1,done=false,mute=false,waiting=false,token=0;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const stars=Array.from({length:60},(_,i)=>[Math.round((387*i+73)%1650),Math.round((i*i*13+39*i)%183)+5,i*.711]);
 function prepare(){
  const pic=$('stageArt');if(!pic.hasAttribute('src'))pic.src='night.webp';
  if(!audio.getAttribute('src')){audio.preload='auto';audio.src='giza-night.mp3'}
 }
 const unit=v=>Math.max(0,Math.min(1,v));
 function light(t){
  const c=ctx2;
  c.setTransform(1280/1672,0,0,720/941,0,0);c.clearRect(0,0,1672,941);
  if(motion.matches)return;
  function halo(x,y,r,col,amount){
   c.globalAlpha=amount;
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  function sparkle(x,y,size){
   c.save();c.translate(x,y);c.scale(size,size);c.fillStyle='#fffbdf';c.globalAlpha=.98;
   c.fill(new Path2D('M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11'));c.restore()
  }
  for(const [x,y,phase] of stars){
   if(x>1070&&x<1450&&y>78)continue;
   c.globalAlpha=.42+.4*Math.sin(phase+t*2.2);c.fillStyle='#e3efff';c.fillRect(x,y,2.8,2.8)
  }
  // Narrow fans stop at the skyline, while the coloured wash lights the stone faces.
  c.save();c.beginPath();c.moveTo(0,485);for(const [x,y] of [[265,259],[320,264],[585,493],[719,377],[944,565],[969,560],[1016,0],[0,0]])c.lineTo(x,y);
  c.closePath();c.clip();
  for(const [origin,y,col,d] of [[109,576,'#51d9ff',1],[501,581,'#f1a5ff',-1],[821,568,'#73c8ff',1]]){
   c.save();c.translate(origin,y);c.rotate(d*(.24+.45*Math.sin(.51*t+origin*.013)));
   const fan=c.createLinearGradient(0,0,0,-680);fan.addColorStop(0,col);fan.addColorStop(1,col+'00');
   c.globalAlpha=.26;c.fillStyle=fan;c.beginPath();c.moveTo(0,0);c.lineTo(-77,-680);c.lineTo(77,-680);c.fill();c.restore()
  }
  c.restore();
  halo(1135,263,350,'#ff9f37',.12+.23*(1+Math.sin(t*1.4))/2);
  halo(93+390*(1+Math.cos(t*.66))/2,535,300,'#9e6dff',.49);
  halo(759,525,200,'#55edff',.2+.23*unit(Math.sin(t)));
  // Trace the two illuminated edges of the large pyramid toward its cap.
  const progress=unit((t-5.2)/5),fade=1-unit((t-10.35)/2.24);
  for(const [ax,ay,bx,by] of [[1,485,265,259],[688,582,320,264]]){
   if(progress===0||fade===0)continue;
   const x=ax+(bx-ax)*progress,y=ay+(by-ay)*progress;
   c.save();c.globalAlpha=fade;c.shadowBlur=13;c.shadowColor='#ffac1b';
   c.strokeStyle='#ffd36c';c.lineWidth=4;c.beginPath();c.moveTo(ax,ay);c.lineTo(x,y);c.stroke();
   halo(x,y,76,'#ffca40',.84*fade);sparkle(x,y,1.7*fade);c.restore()
  }
  const p=unit((t-10.25)/4.95);
  if(p&&p<1){
   const x=290+665*p,y=260-197*Math.sin(Math.PI*p)+15*p;
   for(let n=1;n<16;n++){
    const a=Math.max(0,p-n*.008);halo(290+665*a,260-197*Math.sin(Math.PI*a)+15*a,16-n*.7,'#ffbb53',.49-n*.03)
   }
   halo(x,y,63,'#ffd773',.78);sparkle(x,y,2.15*Math.sin(Math.PI*p)+.4)
  }
  c.globalAlpha=1
 }
 function draw(){
  if(!box.open||document.hidden||done)return;
  const t=Math.min(duration,elapsed+(performance.now()-base)/1000);
  light(t);
  const pos=t<5.15?0:t<10.27?1:2;
  if(pos!==line){line=pos;$('tale').textContent=lines[pos]}
  $('watchProgress').style.transform='scaleX('+t/duration+')';
  if(t>=duration){
   done=true;audio.pause();box.classList.add('ended');box.querySelector('.nightEnd').hidden=false;
   $('skipNight').hidden=true;$('return').focus({preventScroll:true});return
  }
  animation=requestAnimationFrame(draw)
 }
 function label(){
  $('music').dataset.mute=String(mute);$('music').setAttribute('aria-label',mute?'음악 켜기':'음악 끄기');audio.muted=mute
 }
 function restart(){
  cancelAnimationFrame(animation);waiting=false;
  box.classList.remove('ended');box.querySelector('.nightEnd').hidden=true;$('skipNight').hidden=false;
  $('skipNight').focus({preventScroll:true});done=false;line=-1;elapsed=0;base=performance.now();
  audio.currentTime=0;audio.volume=.66;label();
  audio.play().catch(()=>{if(audio.paused&&box.open&&!done){mute=true;label()}});
  draw()
 }
 async function start(){
  prepare();const id=++token;
  mute=Ride.muted;label();
  box.showModal();box.classList.add('preparing');
  try{await $('stageArt').decode()}catch{
   if(token===id&&box.open){box.close();$('stageArt').removeAttribute('src');$('answer').textContent='야경을 불러오지 못했어요. 공연 보기 버튼을 다시 눌러 주세요.'}
   return
  }
  if(id!==token||!box.open)return;box.classList.remove('preparing');restart()
 }
 function bind(){
  box=$('showroom');audio=new Audio();
  ctx2=$('beams').getContext('2d');
  dialogFor(box,$('skipNight'));$('return').onclick=()=>box.close();$('replay').onclick=restart;
  box.addEventListener('close',()=>{token++;cancelAnimationFrame(animation);audio.pause();waiting=false});
  $('music').onclick=()=>{
   mute=!mute;label();if(!mute&&audio.paused&&!done){audio.currentTime=elapsed+(performance.now()-base)/1000;audio.play().catch(()=>{mute=true;label()})}
  };
  document.addEventListener('visibilitychange',()=>{
   if(!box.open||done||box.classList.contains('preparing'))return;
   if(document.hidden){elapsed+=(performance.now()-base)/1000;cancelAnimationFrame(animation);audio.pause();waiting=true}
   else if(waiting){waiting=false;base=performance.now();audio.play().catch(()=>{mute=true;label()});draw()}
  })
 }
 return {prepare,start,bind}
})();
