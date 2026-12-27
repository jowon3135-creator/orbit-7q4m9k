'use strict';
// Game coordinates are measured at the traveller's feet. All new characters
// are local to this scene. Amira reuses her original F0003 atlas unchanged.
const City=(()=>{
 const image=id=>'eg-cairo-'+id+'.webp';
 const rooms={bakery:'발라디 빵집',cafe:'광장 카페',books:'여행 서점',nile:'나일강 산책로',cinema:'극장 거리'};
 const indoor=p=>Object.hasOwn(rooms,p),active=p=>p==='cairo'||indoor(p);
 const person=(id,place,x,y,who,slides)=>({key:'eg.cairo.'+id,file:image(id),place,x,y,who,slides});
 const people={
  hana:person('hana','nile',430,536,'산책로 안내원 하나',[
   ['eg-cairo-hana','나일강 너머로 보이는 카이로 타워','저 탑에 그물 같은 무늬가 보이나요?',
    '활짝 핀 연꽃을 떠올리며 만든 카이로 타워예요. 왼쪽 벤치에 앉으면 노을과 탑이 한눈에 들어와요.']
  ]),
  tarek:person('tarek','nile',1260,541,'뱃사공 타레크',[
   ['eg-cairo-tarek','삼각형 돛을 펼친 펠루카','커다란 돛은 무엇을 받아 움직일까요?',
    '바람이에요! 펠루카는 나일강에서 볼 수 있는 전통 돛단배예요. 오른쪽에서 펠루카를 타고 기념사진도 찍어 보세요.']
  ]),
  yasmin:person('yasmin','cinema',481,535,'포스터 화가 야스민',[
   ['eg-cairo-yasmin','세 영화의 이야기를 담은 포스터','무슨 이야기인지 그림만 보고 맞혀 볼래요?',
    '금화와 달걀, 커다란 장화도 그려 넣었어요. 왼쪽 가게에서 그림을 자세히 살펴보세요. 어떤 장면이 떠오르나요?']
  ]),
  rami:person('rami','cinema',1169,535,'극장 안내원 라미',[
   ['eg-cairo-rami','무성 영화가 펼쳐질 스크린','백 년 전 이집트 어린이들은 어떤 영화를 봤을까요?',
    '알렉산드리아에서 실제로 상영한 옛 영화 세 편을 그림으로 옮겼어요. 오른쪽 극장에 들어가서 보고 싶은 영화를 골라 보세요.']
  ]),

  amira:{...person('amira','cairo',818,552,'아미라',[
   ['talaat0','카이로의 탈라트 하르브 광장','우리, 사진 속에서 길을 찾아볼까?',
    '동상이 바라보는 쪽에 빨간 지붕이 보이지? 양옆으로 길이 갈라져서 건물 끝이 배의 뱃머리처럼 뾰족해 보여.','A7med3ssam9','1وسط_البلد','4.0'],
   ['cairo31','반대편에서 본 탈라트 하르브 동상','이번에는 반대편에서 봤어!',
    '아까 안 보이던 얼굴이랑 손에 든 문서가 보이지? 나는 길을 잃으면 이 동상이 보이는 광장으로 돌아와.','Mustafa Waad Saeed','Talat_Harb_Square_-_Statue','4.0']
  ]),key:'F0003',file:'../amira.webp',leftFacing:true},
  dina:person('dina','cairo',1660,537,'주스 상인 디나',[
   ['eg-cairo-juice','사탕수수 줄기와 갓 짜낸 주스','저 긴 줄기를 한번 볼래요?',
    '마디가 있는 초록 줄기가 사탕수수예요. 단단한 줄기를 두 개의 롤러 사이로 눌러 짜면 달콤한 즙이 나와요. 오른쪽 가게에서 해 볼까요?']
  ]),
  samir:person('samir','bakery',504,502,'제빵사 사미르',[
   ['eg-cairo-pocket','속이 주머니처럼 벌어진 발라디 빵','빵에 주머니가 있대요!',
    '이집트에서 자주 먹는 에이시 발라디예요. 반으로 가르면 속이 이렇게 벌어져요. 여기에 콩으로 만든 튀김과 채소를 넣어 먹어도 맛있죠.']
  ]),
  farid:person('farid','cafe',807,498,'카페 주인 파리드',[
   ['eg-cairo-tea','광장이 보이는 창가의 민트차','찻잔에 초록 잎이 보이나요?',
    '향긋한 민트 잎이에요. 카이로에선 홍차에 민트를 넣어 마시기도 해요. 저기 창가 자리가 비었네요. 편하게 쉬다 가세요.']
  ]),
  huda:person('huda','books',860,501,'서점 주인 후다',[
   ['eg-cairo-postcards','이집트의 풍경을 담은 그림엽서','친구에게 어떤 풍경을 보여 줄까요?',
    '나는 동네 서점에 들를 때마다 엽서를 한 장씩 골라요. 뒤에 그날 본 걸 짧게 적어 두면 멋진 여행 일기가 된답니다. 오른쪽 진열대를 구경해 봐요.']
  ])
 };
 const items={};
 function object(id,scene,label,at,radius,marker,box,path,points){
  items[id]={id,scene,label,at,radius,marker,box,path:new Path2D(path),points}
 }
 // Each outline follows its own artwork. Registration crops only the occupied part.
 object('bakery','cairo','빵집 들어가기',[158,506],[143,126],[155,193],[26,195,263,249],
 'M33 201L282 234V245L265 248L259 296L273 324V429L183 431L168 435L77 435L70 420L70 379L43 377L43 320Q47 286 72 255L63 221L33 215Z',
 [[39,201],[256,301],[183,432],[75,252]]);
 object('cafe','cairo','카페 들어가기',[411,501],[114,130],[407,220],[331,240,168,191],
 'M339 245L461 264V298L492 317V327L461 323L457 378Q475 379 465 402L470 420H431L424 421H367L371 408L366 404H340V285Z',
 [[343,245],[491,319],[368,422],[459,271]]);
 object('monument','cairo','동상 살펴보기',[954,517],[100,73],[954,207],[911,226,86,162],
 'M920 382V375H926V370H931V363H934V358H936V323H934V314H938V309H944V306H948L947 281L943 279L941 265L943 254L950 250L949 247V242H959V247L960 250L965 254L967 264L965 280H962L961 306H967V310H972V315H976V323H974V358H977V363H980V369H984V375H990V382Z',
 [[944,229],[974,319],[938,347],[964,268]]);
 object('books','cairo','서점 들어가기',[1541,501],[108,128],[1540,244],[1462,260,170,176],
 'M1472 325L1508 295L1619 276L1620 311L1614 313V326L1610 329V347L1608 348V378L1601 379L1593 385L1589 393L1594 398L1593 422H1584V426H1579V422L1532 421V425H1528V420H1506V399L1512 395L1509 386L1511 379V347L1504 348V359L1497 363L1494 361V346L1491 342L1495 336Q1490 342 1486 336Q1481 342 1479 336Q1473 341 1472 337Z',
 [[1473,327],[1619,277],[1581,424],[1511,372]]);
 object('juice','cairo','주스 짜기',[1805,510],[117,125],[1760,201],[1658,222,242,224],
 'M1665 287L1736 245L1863 228L1855 269L1826 273V325L1840 375V434L1692 430V383H1686V374H1693V301L1666 304Z',
 [[1670,292],[1787,236],[1839,419],[1692,376]]);
 object('oven','bakery','빵 굽기',[292,468],[211,132],[302,143],[100,59,366,367],
 'M109 411L108 391L119 342L124 325H132V276Q132 229 151 194L163 173Q170 168 170 160Q185 106 232 82Q286 54 346 77Q401 95 411 166L421 173Q453 234 451 278V321H457V405H459V410Z',
 [[237,81],[414,168],[458,346],[126,325]]);
 object('tea','cafe','창가에 앉기',[1004,473],[171,125],[1006,225],[858,245,300,177],
 'M877 410L886 366L885 346L869 306Q861 271 898 273Q935 273 929 313L927 338L966 342L968 347L974 409H969L963 377Q947 346 941 378L936 402H931L931 379Q901 342 894 382L883 410Z M980 410L980 400L995 389L996 321L949 314L948 300L996 296L994 267L1006 252L1023 258L1017 296L1063 302V314L1012 321V386L1033 401V409ZM1040 406L1044 344L1079 338L1076 297Q1082 270 1118 274Q1150 280 1138 313L1125 348L1133 409L1126 409L1117 376Q1098 346 1086 379L1083 413H1075V383Q1052 349 1051 382L1046 406Z',
 [[870,305],[1016,264],[1033,405],[1138,299]]);
 object('cards','books','엽서 고르기',[1056,474],[163,128],[1062,153],[925,176,256,251],
 'M933 418V356H946V343H951L961 195L965 185L972 194L1158 192L1168 184L1172 198L1164 344V355H1170V418Z',
 [[965,189],[1165,215],[941,355],[1114,418]]);
 object('leave','room','광장으로',[640,681],[136,52],[640,678],[510,648,260,70],
 'M536 655L744 655L761 713H519Z',[[537,659],[742,657],[760,710]]);
 const wide=p=>p==='nile'||p==='cinema';
 for(const [id,title,u] of [['nile','나일강 산책로',673],['cinema','극장 거리',1216]]){
  object(id,'cairo','이동하기',[u,535],[109,92],[u,287],[u-48,318,96,95],'',[])
 }
 object('returnPlaza','wide','광장으로',[960,681],[138,51],[960,678],[830,648,260,70],
  'M856 655H1064L1081 713H839Z',[[857,659],[1062,657],[1080,710]]);
 object('bench','nile','벤치에 앉기',[246,495],[158,115],[244,312],[159,346,170,101],
  'M169 354L265 353L279 382Q317 375 311 400L316 430H308L301 410L225 415L220 438H212L205 418H192L188 437H180L183 412L178 404L189 394Z',
  [[172,355],[265,354],[307,392],[214,433]]);
 object('felucca','nile','펠루카 타기',[1445,515],[216,118],[1463,152],[1393,163,144,180],
  'M1404 315L1434 272L1471 215L1512 172Q1482 242 1511 293L1471 300L1451 301L1442 316L1525 311L1525 323L1510 334H1432L1412 330Z',
  [[1509,177],[1508,291],[1407,318],[1477,333]]);
 object('posters','cinema','포스터 보기',[255,494],[193,123],[248,197],[70,249,358,200],
  'M80 294L158 298L159 264L265 269L265 275L409 279L413 416L173 425L173 436L161 436L161 426L109 426V440H100Z',
  [[88,299],[161,268],[403,282],[292,422],[115,423]]);
 object('theater','cinema','극장 들어가기',[1388,500],[193,128],[1400,231],[1234,241,281,191],
  'M1248 421V379L1242 375L1247 319H1239L1243 309Q1249 290 1279 282V270H1291V282L1314 295V258H1507V419H1326V424Z',
  [[1242,317],[1317,258],[1506,343],[1500,418],[1252,410]]);
 const visible=p=>Object.values(items).filter(o=>o.scene===p||(o.scene==='room'&&indoor(p)&&!wide(p))||(o.scene==='wide'&&wide(p)));
 const start=(p,prev)=>wide(p)?{x:960,y:574,dir:4}:indoor(p)?{x:640,y:576,dir:4}:indoor(prev)?{x:items[prev].at[0],y:612,dir:0}:{x:960,y:612,dir:0};
 const hint=p=>({
  cairo:'동상 왼쪽 길은 나일강으로, 오른쪽 길은 극장 거리로 이어져요.',
  nile:'벤치에 앉아 노을을 보거나 펠루카를 타고 기념사진을 찍어 보세요.',
  cinema:'오른쪽 극장에 들어가면 옛 영화 세 편 중 하나를 고를 수 있어요.',
  bakery:'화덕 가까이 가면 빵을 구울 수 있어요.',
  books:'오른쪽 진열대에서 마음에 드는 엽서를 골라 보세요.',
  cafe:'오른쪽 창가에 앉아 광장을 바라볼 수 있어요.'
 })[p];
 let current=[];
 function prepare(p){
  current=visible(p);
  encounter.registerPeople(GizaPeople.list);
  for(const o of current)if(!wide(o.id))encounter.registerShape(o.id,o.path,o.box,o.points,o.id==='monument'?c=>statueLayer(c,true):null);
  if(p==='books')Activities.restore();
 }
 function near(x,y,old){
  const dist={};
  for(const o of current)dist[o.id]=Math.hypot((x-o.at[0])/o.radius[0],(y-o.at[1])/o.radius[1]);
  for(const n of GizaPeople.list)dist[n.id]=Math.hypot((x-n.x)/128,(y-n.y)/102);
  const best=Object.keys(dist).reduce((a,b)=>dist[a]<dist[b]?a:b);
  if(old&&dist[old]<1.04&&dist[old]-dist[best]<.10)return old;
  return dist[best]<=1?best:''
 }
 function select(id){
  const o=items[id],button=$('cityAction');
  button.hidden=!o;
  $('cityName').hidden=true;
  if(!o)return;
  button.textContent=({bakery:'들어가기',cafe:'들어가기',books:'들어가기',theater:'들어가기',felucca:'배 타기',monument:'살펴보기'})[id]||o.label;
  button.setAttribute('aria-label',wide(o.id)?names[o.id]+' 가기':o.label);
  if(indoor(id)||id==='leave'||id==='returnPlaza')button.removeAttribute('aria-haspopup');
  else button.setAttribute('aria-haspopup','dialog')
 }
 function hit(p){
  if(!showing())return '';
  const id=encounter.active,u=p.x+cameraX,v=p.y,n=GizaPeople.list.find(o=>o.id===id);
  if(n)return Math.abs(u-n.x)<=50&&v>=n.top-24&&v<=n.y+8?id:'';
  const o=items[id];
  if(!o)return '';
  const [a,b,w,h]=o.box;
  return (u>=a&&u<=a+w&&v>=b&&v<=b+h)||Math.hypot(u-o.marker[0],v-o.marker[1])<40?id:''
 }
 function bind(){
  Activities.bind();
  $('cityAction').onclick=()=>{
   const id=encounter.active;
   if(!showing()||!active(place)||!items[id])return;
   if(indoor(id))set(id);
   else if(id==='leave'||id==='returnPlaza')set('cairo');
   else if(id==='monument')$('statue').click();
   else Activities.open(id)
  };
 }

 function mat(c){
  c.save();
  c.fillStyle='#5a2d29';c.fill(items.leave.path);
  c.fillStyle='#9e3a2c';c.fill(new Path2D('M539 658H741L756 710H524Z'));
  c.strokeStyle='#ffd579';c.lineWidth=2;c.stroke(new Path2D('M544 662H736L747 705H533Z'));
  c.fillStyle='#153f50';c.fill(new Path2D('M548 666H732L740 701H540Z'));
  c.fillStyle='#ffe5a2';c.font='23px Jua';c.textAlign='center';c.fillText('광장',640,692);
  for(const t of [577,703]){
   c.save();c.translate(t,683);c.fill(new Path2D('M-13 -5L0 3L13 -5V2L0 11L-13 2Z'));c.restore()
  }
  c.restore()
 }
 const arrowPath=new Path2D('M5 43L42 22L79 43L79 54L42 34L5 54Z M13 20L42 4L71 20V29L42 14L13 29Z');
 const names={...rooms,juice:'사탕수수 주스 가게',monument:'탈라트 하르브 동상',bench:'강변 벤치',felucca:'펠루카',posters:'영화 포스터',theater:'영화관',tea:'창가 자리',cards:'그림엽서',oven:'빵 화덕'};
 function label(id,camera,transit){
  const o=transit||items[id],n=GizaPeople.list.find(p=>p.id===id);
  const el=$('cityName'),name=transit?.name||names[id]||n?.who;
  el.hidden=!name;
  if(!name)return;
  const [a,b]=o?o.marker:[n.x,n.top-9];
  if(el.textContent!==name)el.textContent=name;
  const w=stage.clientWidth/1280;
  const half=el.offsetWidth/2+5;
  el.style.left=clip((a-camera)*w,half,1280*w-half)+'px';
  el.style.top=Math.max(83*w+el.offsetHeight,b*w-7)+'px'
 }
 function roadMark(c,o,now){
  if(o.id!==encounter.active)return;
  const phase=now?(1-Math.cos(Math.PI*now/725))/2:.5;
  // As the traveller reaches a junction, follow the lane toward its vanishing point.
  const ahead=clip((552-y)/61,0,1),size=.79-.28*ahead;
  const u=o.at[0]+(o.id==='nile'?-2:9)*ahead;
  c.save();c.translate(u,382-phase*8-ahead*39);c.scale(size,size);c.translate(-42,-29);
  c.globalAlpha=.8+.2*Math.sin(Math.PI*phase);
  c.lineJoin='round';c.lineWidth=4;c.fillStyle='#ffc74899';c.strokeStyle='#fffbc8';
  c.shadowColor='#ffb126';c.shadowBlur=6;c.fill(arrowPath);c.stroke(arrowPath);c.restore()
 }
 // Keep the junction clear. The taxi is drawn separately at the side of the square.
 async function backdrop(p,picture){
  if(p!=='cairo'&&p!=='cinema')return picture;
  const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=768;
  const g=sheet.getContext('2d');g.scale(2048/1920,2048/1920);
  g.drawImage(picture,0,0,1920,720);
  if(p==='cairo'){
   const lane=await load(image('asphalt'));
   g.save();g.beginPath();g.roundRect(1152,351,103,47,7);g.clip();g.drawImage(lane,1090,272,310,182);g.restore();
   g.save();g.translate(1341,395);g.scale(.89,.89);g.translate(-1202,-392);
   g.fillStyle='#2c224976';g.beginPath();g.ellipse(1202,391,42,3,0,0,6.283);g.fill();
   g.clip(new Path2D('M1161 385V378L1165 373L1179 370L1187 363H1197L1199 357H1211L1213 362H1229L1242 373V386L1239 388H1215Q1211 396 1205 388H1177Q1171 396 1167 388Z'));
   g.drawImage(picture,0,0,1920,720);g.restore()
  }else{
   const posters=await Promise.all(['ali','hen','thumb'].map(n=>load(image('poster-'+n))));
   // Project the three programs into the gold frames and the angled easels.
   g.save();g.scale(4/3,4/3);
   const hang=(idx,x,y,w,h,skew=0,tilt=0)=>{
    g.save();g.translate(x,y);g.transform(1,tilt,skew,1,0,0);
    g.drawImage(posters[idx],0,0,w,h);g.restore()
   };
   hang(1,132,197,54,68,.05,.07);hang(2,194,214,50,52,.035,.09);
   hang(0,66,225,49,86,.15,.05);
   hang(1,140,277,23,27,.15);hang(0,174,278,32,28,.13);hang(2,214,278,30,29,.15);hang(1,257,280,27,21,.16);
   hang(0,872,207,51,77);hang(2,1152,207,51,77);
   g.restore()
  }
  return sheet
 }

 function draw(c){
  const now=encounter.reduced.matches?0:performance.now();
  if(indoor(place)){c.save();if(wide(place))c.translate(320,0);mat(c);c.restore()}
  if(place==='nile'&&now){
   c.save();c.fillStyle='#fff9c8';
   for(let i=0;i<35;i++){
    const t=i*38.13+now*.002;
    c.globalAlpha=.81*Math.max(0,Math.sin(t))**3;
    c.fillRect(1180+Math.sin(i*35.83)*74+6*Math.cos(t*.4),305+i*13%49,5+i%10,1.6)
   }
   c.restore()
  }
  if(place==='books')Activities.display(c);
  for(const o of current){
   if(wide(o.id))roadMark(c,o,now);
   else encounter.draw(c,o.id)
  }
 }
 function covered(n){
  return n.place&&encounter.active&&Math.abs(x-n.x)<170&&(Math.abs(y-n.y)<95||n.id==='dina');
 }
 const limit=id=>wide(id)?350-29*clip((552-y)/61,0,1):Infinity;
 return {label,backdrop,limit,wide,image,people,active,indoor,title:p=>rooms[p],start,hint,prepare,near,hit,select,bind,draw,covered}
})();

