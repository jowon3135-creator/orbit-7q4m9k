'use strict';
// Independent scenery actors. They have no target, dialog, collision box,
// pointer handler, mission, profile, or album entry. All coordinates are soles.
const StreetPeople=(()=>{
 const cellW=192,cellH=256,foot=252
 let sheet=null,scene='',current=[],elapsed=0,previous=0
 const id={reader:0,camera:1,bread:2,basket:3,tea:4,child:5,hiker:6,souk:7}
 const visitors=["mint","novel","loaf","fanous","shutter","flask","popcorn","draw","luggage","flowers","ticket","point","pack","stroll","trek"]
 visitors.forEach((role,index)=>{id[role]=index})
 const main=document.currentScript.hasAttribute('data-airport')
 const game=main||!window.frameElement?.cairoTrip?window:window.parent
 const asset=new URL('visitors.webp',document.currentScript.src)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const cycle=(t,period)=>((t%period)+period)%period
 const idle=(role,u,v,scale,flip,period,duration,offset=0)=>t=>({
  role,u,v,scale,flip,pose:cycle(t+offset,period)<duration?1:0
 })
 // A walker turns only after shifting weight onto both feet. Footfall depends
 // on distance, so a small figure farther down the street takes smaller steps.
 function stroll(role,left,right,v0,v1,scale,speed,holdLeft,holdRight,offset,steps=[2,3,4,1]){
  const length=Math.hypot(right-left,v1-v0),duration=length/speed
  const strides=Math.max(1,Math.round(length/(137*scale*1.03)))
  const period=2*duration+holdLeft+holdRight
  return t=>{
   let sec=cycle(t+offset,period)
   const back=sec>=duration+holdRight
   if(back)sec-=duration+holdRight
   let z=Math.min(sec/duration,1)
   const stance=sec>=duration
   // Ease in/out for the first and last part of each stride at the kerb.
   const ease=Math.min(.12,.21/duration)
   const ramp=(a)=>a<ease?(a*a/(2*ease))/(1-ease):a>1-ease?1-(1-a)*(1-a)/(2*ease*(1-ease)):(a-ease/2)/(1-ease)
   const p=back?1-ramp(z):ramp(z)
   const pose=stance||z<.035||z>.965?0:steps[Math.floor(ramp(z)*strides*4)%4]
   return {role,u:left+(right-left)*p,v:v0+(v1-v0)*p,scale,flip:back,pose}
  }
 }
 const layouts={
  // Keep each place's usable zone free. The transit and in-room groups
  // use the same foot coordinates as their host scenes.
  hall:[idle('luggage',1355,630,.85,true,5.3,.24,1.2)],
  terminal:[
   idle('flowers',750,493,.84,true,6.9,.36,2.7),
   stroll('pack',1038,1446,475,487,.79,78,2.7,2.2,1.55)
  ],
  metro:[idle('ticket',889,528,.88,true,5.5,.3,1.6)],
  giza:[
   idle('shutter',402,493,.88,false,5.2,.32,1.2),
   stroll('trek',676,968,454,443,.73,69,2.8,2.35,1.1),
   idle('flask',1567,492,.92,true,6.7,1.1,1.2)
  ],
  cafe:[idle('mint',317,477,.95,false,6.2,.84,.7)],
  books:[idle('novel',313,480,.94,false,7.8,.72,2.5)],
  bakery:[idle('loaf',935,484,.785,true,5.9,.8,1.35)],
  alley:[idle('fanous',815,479,.91,false,6.4,.56,2.2)],
  nile:[
   idle('draw',679,480,.93,false,5.7,.4,.7),
   stroll('stroll',853,1114,464,477,.85,69,1.9,2.7,2.8)
  ],
  cinema:[
   idle('point',826,480,.74,false,6.5,.6,3.1),
   idle('popcorn',935,485,.77,false,5.4,.62,.4)
  ],

  cairo:[
   idle('tea',379,424,.49,false,8.2,1.55,-2.3),
   stroll('bread',244,582,476,461,.80,80,2.4,2.1,3.55),
   idle('hiker',1086,449,.71,false,7.2,2.25,.3),
   stroll('reader',1318,1544,470,481,.88,91,1.55,3.6,.82)
  ],
  khan:[
   idle('basket',464,504,.91,false,9.2,2.1,.5),
   idle('child',552,512,.72,false,9.2,2.3,1.2),
   stroll('souk',914,999,289,282,.302,29,1.1,1.75,.4),
   stroll('camera',1168,1408,493,471,.91,93,1.6,3.2,.95)
  ]
 }
 function enter(key,img){
  scene=key;sheet=img;current=layouts[key]||[]
  elapsed=previous=0;poses=[];resetSpeech()
 }
 function loadSheet(key,loader){
  if(!Object.hasOwn(layouts,key))return null
  // A missing ornamental sprite must not prevent a street from opening.
  return loader(key==='cairo'||key==='khan'?'street.webp':asset.href).catch(()=>null)
 }
 // The porter is beyond the arch. Everyone else stands in front of the
 // storefront, including the glow, sparkles and counter that belong to it.
 let poses=[],speaker=null,balloon=null
 function person(c,{role,u,v,scale,flip,pose}){
  const ratio=scale*150/cellH,w=cellW*ratio
  c.save()
  c.translate(Math.round(u),Math.round(v))
  c.fillStyle=scene==='giza'?'#71383147':['khan','alley','cinema'].includes(scene)?'#30153255':'#68363243'
  c.beginPath();c.ellipse(0,0,scale*(role==='tea'?44:32),scale*7,0,0,Math.PI*2);c.fill()
  if(flip)c.scale(-1,1)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality=scale<.6?'high':'low'
  if(scene.startsWith('jp/')){
   // Native pair104 / hosts cell size and foot position.
   const h=Math.round(scale*140)
   c.drawImage(sheet,pose*168,id[role]*176,168,176,-h*21/44,-h,h*21/22,h)
  }else c.drawImage(sheet,pose*cellW,id[role]*cellH,cellW,cellH,-w/2,-foot*ratio,w,cellH*ratio)
  c.restore()
 }
 function begin(c,scroll){
  balloon=null
  if(!current.length||!sheet){
   previous=0;resetSpeech();return false
  }
  const now=performance.now()
  const paused=document.hidden||(!main&&(!showing()||journey?.rank?.covered()||window.frameElement?.parentElement.inert))
  if(previous&&!paused&&!reduced.matches)elapsed+=Math.min(.13,(now-previous)*.001)
  previous=paused?0:now
  poses=[]
  for(const actor of current){
   const p=actor(elapsed)
   // Retain offscreen positions for the leave threshold and line timer.
   if(p.role==='souk'){if(inView(p,scroll))person(c,p)}
   else poses.push(p)
  }
  poses.sort((a,b)=>a.v-b.v)
  return true
 }
 const inView=(p,scroll)=>main||(p.u>=scroll-84&&p.u<=scroll+1364)
 function front(c,scroll){for(const p of poses)if(inView(p,scroll))person(c,p)}

 // A line belongs to one approach. Its clock is independent of walking,
 // distance to the player, camera scroll and the reduced-motion setting.
 const remarks={
  luggage:['내 가방은 빨강이라 금방 찾지.','바퀴가 돌돌 잘 굴러가네.','창가 자리가 남았을까?','여권은 안주머니에 넣었지.'],
  flowers:['우리 손녀가 오늘 돌아와요.','분홍 꽃을 제일 좋아하거든.','저 문으로 나오려나?','꽃다발이 먼저 보이겠지?'],
  pack:['배낭끈을 좀 더 조여야지.','버스 정류장이 저쪽이네.','이 노래, 여행이랑 딱이야.','야자수 그늘이 반갑네!'],
  ticket:['표는 잘 챙겼고…','내릴 사람이 먼저야.','오늘은 창가에 앉고 싶다.','노선도에서 역을 세어 볼까?'],
  shutter:['세 개가 다 담길까?','두 걸음 더 물러서 볼까?','구름이 살짝 지나갔네.','찰칵! 이번엔 잘 나왔어.'],
  trek:['쌍안경으로 보니 돌이 다 보여!','저 위까지 어떻게 쌓았을까?','모자 날아갈 뻔했네!','신발에 모래가 들어갔어.'],
  flask:['물 한 모금 마시고 가야지.','저 낙타, 속눈썹이 참 길어!','발자국이 금세 지워지네.','여기서 보니 꼭 계단 같아.'],
  mint:['찻잔에 민트 잎이 떠 있네.','후후, 아직 뜨거워.','저 창가로 광장이 보여.','설탕은 한 숟갈이면 돼.'],
  novel:['어? 이 길, 아까 걸어왔는데!','다음 쪽에는 뭐가 있을까?','그림 속에 고양이가 숨어 있어.','이 책은 동생도 좋아하겠다.'],
  loaf:['봉투까지 따끈해!','집에 가서 반으로 갈라 봐야지.','이 빵엔 뭘 넣어 먹을까?','한 장은 동생 거야.'],
  fanous:['유리에 꽃이 새겨져 있어.','손을 비추니 울긋불긋해!','별무늬도 참 곱네.','우리 집 창가에 걸어야지.'],
  draw:['물결은 짧은 선으로 그려 볼까?','노을빛이 또 바뀌네.','강 위에도 탑이 하나 더 있네!','이 그림은 친구에게 보내야지.'],
  stroll:['강바람이 살랑살랑 부네.','해 지기 전에 한 바퀴 더!','하얀 돛이 저만큼 갔네.','저 벤치에서 잠깐 쉴까?'],
  point:['봐, 간판에 불이 들어왔어!','저 포스터에 장화가 있어!','저 문으로 들어가나 봐.','어떤 영화부터 볼까?'],
  popcorn:['영화 시작 전에 다 먹겠어!','가운데 자리가 좋겠다.','팝콘은 같이 나눠 먹자.','나도 저 포스터 그려 볼래.'],

  tea:['민트 향 좋구나.','한 잔 더 마실까?','여기 앉으니 시원하네.','찻잔이 아직 뜨겁군.'],
  bread:['아직 따끈하네!','빵 냄새 좋다!','하나만 먼저 먹을까?','오늘은 빵이 잘 부풀었네.'],
  hiker:['동상도 나올까?','조금만 뒤로…','저 건물도 담아야지.','파란 하늘이 멋지네!'],
  reader:['다음 장이 궁금해!','어디서 읽을까?','벌써 반이나 읽었네.','이 그림, 꼭 우리 동네야!'],
  basket:['어떤 등이 좋니?','이 등은 어때?','우리 집 창가에 달까?','저 별무늬 좀 보렴.'],
  child:['엄마, 저거 봐!','난 파란 게 좋아!','별이 반짝반짝해!','내 방에도 달고 싶어!'],
  camera:['저 무늬 좀 봐!','한 장 더 찍자!','알록달록한 게 예쁘다!','등불이 켜지면 또 와야지.']
 }
 const visits=game.streetRemarkCounts??=new Map()
 const enterRadius=138,leaveRadius=176,holdMs=3200,fadeMs=800
 const nearby=new Set()
 let pending=null,lastX,lastY,repaintTimer=0
 function resetSpeech(){
  nearby.clear()
  lastX=lastY=undefined
  speaker=pending=balloon=null
  clearTimeout(repaintTimer);repaintTimer=0
 }
 const distance=(p,px,py)=>Math.hypot(px-p.u,1.08*(py-p.v))
 function approaches(px,py,now){
  // Passing walkers cannot make a stationary player hear a loop of lines.
  const moved=px!==lastX||py!==lastY
  lastX=px;lastY=py
  if(speaker&&now-speaker.at>=holdMs+fadeMs)speaker=null
  let next=null,closest=Infinity
  for(const p of poses){
   if(!remarks[p.role])continue
   const d=distance(p,px,py)
   if(d>=leaveRadius){
    nearby.delete(p.role)
    if(pending===p.role)pending=null
   }else if(moved&&d<=enterRadius&&!nearby.has(p.role)){
    nearby.add(p.role)
    if(p.role!==speaker?.role&&d<closest){closest=d;next=p.role}
   }
  }
  // Never cut short a line when the player walks on to another person.
  // If several enter at once only the nearest gets a turn, not the group.
  if(next)pending=next
  if(speaker||!pending)return
  const role=pending
  pending=null
  const p=poses.find(q=>q.role===role)
  if(!p||distance(p,px,py)>enterRadius)return
  const lines=remarks[role],count=visits.get(role)||0
  speaker={role,line:lines[count%lines.length],at:now}
  visits.set(role,count+1)
 }
 // Ambient remarks always sit above the speaker. The player and other
 // interface elements never change this anchor, even during a walk.
 const remarkBackground='rgba(255,250,222,.70)'
 function bubble(c,p,alpha){
  c.save()
  c.font='25px Jua, sans-serif'
  const text=speaker.line,half=Math.ceil(c.measureText(text).width/2)+15,w=2*half,h=43
  const head=Math.round(p.v)-Math.round(p.scale*(p.role==='child'?128:139))
  const left=Math.round(p.u)-half,top=head-h-16
  balloon={left,top,w,h}
  c.translate(left,top)
  c.globalAlpha=alpha;c.lineWidth=2.4;c.lineJoin='round'
  c.beginPath();c.moveTo(15,0);c.lineTo(w-15,0)
  c.quadraticCurveTo(w,0,w,15)
  c.lineTo(w,h-15);c.quadraticCurveTo(w,h,w-15,h)
  c.lineTo(half+9,h);c.lineTo(half,h+14);c.lineTo(half-9,h)
  c.lineTo(15,h);c.quadraticCurveTo(0,h,0,h-15)
  c.lineTo(0,15);c.quadraticCurveTo(0,0,15,0);c.closePath()
  c.fillStyle=remarkBackground;c.strokeStyle='rgba(40,34,55,.54)'
  c.fill();c.stroke()
  c.textAlign='center';c.textBaseline='middle'
  c.lineWidth=2.7;c.strokeStyle='rgba(255,251,226,.70)'
  c.strokeText(text,w/2,h/2+1)
  c.fillStyle='#163348';c.fillText(text,w/2,h/2+1);c.restore()
 }
 function speak(c,px,py){
  if(!previous)return
  const now=performance.now()
  approaches(px,py,now)
  if(!speaker)return
  const p=poses.find(q=>q.role===speaker.role)
  if(!p)return
  const age=now-speaker.at
  const f=Math.max(0,Math.min(1,(age-holdMs)/fadeMs))
  const alpha=(1-f*f*(3-2*f))*(reduced.matches?1:Math.min(1,.32+age/155))
  bubble(c,p,alpha)
  // Without ambient animation there is no idle game loop. Wake it just
  // for the fade, including a final paint to remove the last faint frame.
  if(!main&&reduced.matches&&!repaintTimer){
   repaintTimer=setTimeout(()=>{
    repaintTimer=0
    if(showing()&&!document.hidden&&speaker)paint()
   },age<holdMs?holdMs-age:40)
  }
 }
 // The first paint of the destination may be in a hidden frame. Honor
 // reduced motion by repainting once when the map is actually visible.
 if(!main)window.addEventListener('cai:shown',()=>{if(current.length)requestAnimationFrame(()=>paint())})
 // The airport hall, curb and metro platform are rendered by the parent.
 // Their own game loops already refresh the canvas while the player is idle.
 let transitArt,loading=false
 function warm(){
  if(!main||transitArt||loading)return
  loading=true
  const image=new Image()
  image.fetchPriority='low'
  image.src=asset.href
  image.decode().then(()=>{transitArt=image}).catch(()=>{}).finally(()=>{loading=false})
 }
 function transit(c,key){
  if(!transitArt)return false
  if(scene!==key)enter(key,transitArt)
  if(!begin(c,0))return false
  front(c,0)
  return true
 }
 // An incidental line is not a shop entrance. Ignore taps through it,
 // keeping normal joystick movement and the explicit action button intact.
 function coversShop(u,v){
  if(!current.length||!sheet)return false
  if(balloon&&u>=balloon.left&&u<=balloon.left+balloon.w&&v>=balloon.top&&v<=balloon.top+balloon.h)return true
  if(!encounter.active)return false
  return poses.some(p=>Math.abs(u-p.u)<31*p.scale&&v>=p.v-(p.role==='child'?128:139)*p.scale&&v<=p.v)
 }
 // Register an outdoor set without creating interaction targets or save data.
 function district(makeRows){
  const rooms=new Map()
  for(const [row,[n,role,act,lines]] of makeRows({idle,stroll}).entries()){
   const key='jp/'+n
   id[role]=row;remarks[role]=lines
   ;(layouts[key]??=[]).push(act)
   rooms.set(n,key)
  }
  return {
   has:n=>rooms.has(n),
   visit(n,img){enter(rooms.get(n)||'',img)},
   frame(c,scroll){
    if(!sheet?.naturalWidth||!current.length)return false
    return begin(c,scroll)
   },
   draw(c,y,frontLayer,scroll){
    c.save();c.translate(-scroll,0)
    for(const p of poses)if((p.v>y)===frontLayer&&inView(p,scroll))person(c,p)
    c.restore()
   },
   say(c,x,y,scroll){
    c.save();c.translate(-scroll,0);speak(c,x,y);c.restore()
   }
  }
 }
 return {district,load:loadSheet,enter,begin,front,speak,coversShop,transit,warm,clear:()=>enter('',null)}
})()
