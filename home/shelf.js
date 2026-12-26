'use strict';
const library=(()=>{
 const lib=$('library'),rack=$('rack'),shelf=rack.querySelector('.shelves'),desk=$('readingDesk'),book=$('binding'),hinge=$('hinge'),leaf=$('leaf'),front=$('hardback'),left=$('leftPage'),right=$('rightPage'),zoom=$('photoView');
 let entries=[],profile='',prefs={},loadError=false;
 const styles=[['#177681','#083e51'],['#b34239','#601e22'],['#407454','#174031'],['#435c9d','#192e60'],
  ['#9d486b','#54213e'],['#276497','#13395f'],['#aa5c2b','#60301a'],['#785799','#432957']];
 const preferences=new Map();
 function remember(change){
  const key=profile+'.shelf';
  try{
   const saved=JSON.parse((journalStops.linked||localStorage).getItem(key));
   prefs={...(saved||prefs),...change};
   (journalStops.linked||localStorage).setItem(key,JSON.stringify(prefs))
  }catch{prefs={...prefs,...change}}
  preferences.set(profile,prefs)
 }
 function refreshBooks(){
  entries=[];current=null;source=null;number=0;loadError=false;
  covers.clear();spines.clear();
  try{
   const data=journal.shelfRecords();
   profile=data.profile;
   prefs=preferences.get(profile)||{};
   try{prefs=JSON.parse((journalStops.linked||localStorage).getItem(profile+'.shelf'))||prefs}catch{}
   latest=prefs.order!=='old';
   entries=data.records.map(({saved:d,id,binding})=>{
    const [skin,dark]=styles[binding%styles.length];
    const pics=(d.pics||[]).filter(x=>Number.isInteger(x)&&catalogNames.board[x]!=null);
    const date=(d.date||'').split('-');
    return {id,binding,title:d.title.trim(),place:d.place||'',pics,skin,dark,body:d.body,
     date:date.join('. ')+(d.date?'.':''),stamp:date.slice(1).join('. ')}
   });
   featured=!!entries.length&&entries[0].id===data.frontId&&prefs.filed!==data.frontId
  }catch{loadError=true;featured=false}
  grid=layout(tall.matches);
  bay=latest?0:grid.count-1;
  $('volumeCount').textContent=loadError?'—':entries.length+'권'
 }
 function fileNewest(){
  featured=false;
  remember({filed:entries[0].id})
 }
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ko',{granularity:'grapheme'}):null;
 function letters(s){
  return segmenter?Array.from(segmenter.segment(s),part=>part.segment):Array.from(s)
 }
 function shorten(text,n){
  const chars=letters(text);
  return chars.length>n?chars.slice(0,n-1).join('')+'…':text
 }

 const tall=matchMedia('(orientation:portrait)');
 // The grid and pagination share the same dimensions. The globe occupies
 // the last few columns of the bottom row on the first shelf only.
 function layout(portrait){
  const columns=portrait?8:12,rows=portrait?2:1,decor=portrait?4:3;
  const capacity=columns*rows,first=capacity-decor;
  const count=1+Math.ceil(Math.max(0,entries.length-first)/capacity);
  const start=page=>page===0?0:first+(page-1)*capacity;
  const pageOf=position=>position<first?0:1+Math.floor((position-first)/capacity);
  return {columns,rows,decor,count,start,pageOf}
 }
 let grid=layout(tall.matches);
 let latest=true,featured=false,bay=0,zoomSource=null;
 let current=null,number=0,source=null,state='off',locked=false,gesture=null,ctxAudio=null;
 const hint=$('shelfHint');
 const make=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
 function canvas(w,h,scale=1){const n=make('canvas');n.width=Math.round(w*scale);n.height=Math.round(h*scale);const g=n.getContext('2d');g.scale(scale,scale);return g}
 function box(g,x,y,w,h,r,paint,stroke,sw=1){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=paint;g.fill();
  if(stroke){g.lineWidth=sw;g.strokeStyle=stroke;g.stroke()}
 }
 function blend(g,x,y,w,h,...colors){const a=g.createLinearGradient(x,y,x+w,y+h);colors.forEach((s,i)=>a.addColorStop(i/(colors.length-1),s));return a}
 function rand(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
 function drawShelf(side){
  const c=rack.querySelector('.timber'),g=c.getContext('2d'),r=rand(8534);
  const portrait=tall.matches,H=portrait?1490:600,cap=portrait?136:75,base=portrait?1346:522;
  c.height=Math.round(H*1.6);g.setTransform(1.6,0,0,1.6,0,0);
  function lumber(x,y,w,h,colors,radius=3,vertical=false){
   g.save();g.translate(x,y);if(vertical){g.translate(w,0);g.rotate(Math.PI/2);[w,h]=[h,w]}
   box(g,0,0,w,h,radius,blend(g,0,0,0,h,...colors),'#4c200e',2.4);g.clip();
   for(let i=0;i<w*h/162;i++){
    const a=r()*w,b=r()*h,len=7+r()*112,drift=r()*3-1.5;
    g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+len*.4,b+drift,a+len,b+drift*.75);
    g.lineWidth=.45+r()*1.35;g.strokeStyle=r()<.4?'#ffdf8833':'#5c190e29';g.stroke()
   }
   g.fillStyle='#fff2a88a';g.fillRect(1,2,w-2,1.7);g.fillStyle='#3b110e61';g.fillRect(1,h-3,w-2,2);g.restore()
  }
  const honey=['#ffdb86','#eca449','#de8028','#b65721','#86401e'];
  box(g,3,4,994,H-9,22,'#56291c','#301519',6);
  for(let i=0;i<13;i++)lumber(27+73*i,51,73,base-40,['#612818','#a85528','#ad592a','#82421e'],0,true);
  const tiers=portrait?(side?[[136,714],[741,1316]]:[[136,512],[539,914],[941,1316]]):side?[[75,509]]:[[75,279],[306,509]];
  for(const [top,bottom] of tiers){
   box(g,28,top,944,bottom-top,0,blend(g,0,top,0,bottom-top,'#260e09ee','#40150877','#43100017','#ffc15214'));
   box(g,27,top,946,bottom-top,0,blend(g,27,0,946,0,'#2b0805ac','#38150a11','#ffe5820a','#38150a11','#2b0805ac'));
   lumber(27,bottom-18,946,24,['#b46123','#e49439','#ffca72'],0);
   g.fillStyle='#4d1c0a77';g.beginPath();g.moveTo(27,top);g.lineTo(52,top);g.lineTo(52,bottom-18);g.lineTo(27,bottom);g.fill();
   g.beginPath();g.moveTo(973,top);g.lineTo(948,top);g.lineTo(948,bottom-18);g.lineTo(973,bottom);g.fill();
   lumber(22,bottom+2,956,25,honey,3)
  }
  for(const x of [9,961])lumber(x,54,30,base+4,honey,5,true);
  lumber(4,6,992,cap-2,['#ffdf91','#dd8e35','#b76327','#a24c1e','#753118'],16);
  lumber(7,base,986,H-base-6,honey,10);
  box(g,23,base+9,954,H-base-21,8,blend(g,0,base+10,0,H-base-20,'#ffdf93','#ffefc3','#ffd690'),'#632e18',3);
  for(const x of [23,976])for(const y of [cap+29,base-39]){
   box(g,x-6,y-6,12,12,6,blend(g,0,y-5,0,12,'#ffe9a0','#f9af36','#9c4c19'),'#5e2f16',1.5);
   g.fillStyle='#7d421d';g.fillRect(x-3,y-1,6,2)
  }
 }
 // A compass bookplate replaces the photograph on journals without pictures.
 function compass(w){
  const g=canvas(100,100,w/100);
  g.fillStyle=blend(g,0,0,80,100,'#0e5a72','#1d9190','#164769');
  g.fillRect(0,0,100,100);g.translate(50,50);
  const ring=(r,c,t)=>{
   g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=t;g.stroke()
  };
  ring(40,'#143951',5);ring(40,'#ffce6a',3);ring(36,'#fff2bb',1.5);
  for(let k=0;k<32;k++){
   g.fillStyle='#ffdf8b';g.fillRect(-.7,-34,1.4,k%4?2:5);g.rotate(Math.PI/16)
  }
  for(let k=0;k<8;k++){
   const h=k%2?24:39;
   for(const dir of [-1,1]){
    g.beginPath();g.moveTo(0,0);g.lineTo(0,-h);g.lineTo(dir*(k%2?4:7),-7);g.closePath();
    g.fillStyle=k===0?(dir<0?'#ff9960':'#d34330'):dir<0?'#fff5c4':'#e9a644';g.fill()
   }
   g.rotate(Math.PI/4)
  }
  g.fillStyle='#ffc44d';g.beginPath();g.arc(0,0,6,0,Math.PI*2);g.fill();ring(6,'#512b1b',1.5);
  g.fillStyle='#fff8d9';g.fillRect(-3,-3,3,3);
  return g.canvas
 }
 function photo(id,w=600){
  if(id==null)return compass(w);
  const g=canvas(w,w);drawAsset(g,'board',id,0,0,w);return g.canvas
 }
 function coverTitle(g,title){
  const chars=letters(title);
  let split=Math.min(9,Math.ceil(chars.length/2));
  if(chars.length<=18){
   for(let i=1;i<chars.length;i++){
    if(chars[i]===' '&&i<=9&&chars.length-i<=10&&Math.abs(i-chars.length/2)<2){split=i;break}
   }
  }
  const lines=chars.length<=8?[title]:[chars.slice(0,split).join('').trimEnd(),shorten(chars.slice(split).join('').trimStart(),9)];
  g.font=(lines.length===1?'19':'12.5')+'px Travel, ShelfLetter, sans-serif';
  g.textAlign='center';g.textBaseline='middle';
  lines.forEach((line,i)=>{
   const y=lines.length===1?26.6:19.5+i*13.5;
   g.fillStyle='#160b0c99';g.fillText(line,80,y+1.3,109);
   g.fillStyle='#fff2cf';g.fillText(line,80,y,109)
  })
 }
 function cover(entry){
  const {title,stamp,skin,dark:deep,pics}=entry;
  const g=canvas(150,192,4),w=150,h=192,r=rand(771);
  const gold=blend(g,0,0,w,h,'#bd792e','#ffe4a1','#f6c466','#fff0bd','#c88c41');
  box(g,1,3,148,188,6,deep,'#261514',2);
  box(g,6,5,142,183,4,'#e8cb90','#543222',1.2);
  box(g,2,1,145,185,5,blend(g,0,0,85,190,skin,skin,deep),'#291414',1.8);
  g.save();g.clip();
  for(let i=0;i<2800;i++){
   g.fillStyle=r()<.5?'#ffedb910':'#18080b15';g.fillRect(r()*147,r()*185,r()*3+.4,.55)
  }
  box(g,2,1,145,185,5,blend(g,0,0,0,30,'#ffffff2c','#ffffff04','#ffffff00'));
  box(g,2,1,14,185,2,blend(g,2,0,14,0,'#1608057d','#ffffff3d','#ffffff1f','#1e0f1077','#110d1199','#ffffff31'));
  for(const y of [13,17,169,173])box(g,2,y,11,1.6,0,gold);
  box(g,20,7,120,172,2,'#00000000',gold,1.1);
  for(const x of [20,140])for(const y of [7,179]){
   g.save();g.translate(x,y);g.scale(x===20?1:-1,y===7?1:-1);g.fillStyle=gold;g.beginPath();g.moveTo(0,0);g.lineTo(10,0);g.lineTo(0,10);g.fill();g.restore()
  }
  coverTitle(g,title);
  box(g,29,42,102,102,3,deep,'#30130b',2);
  box(g,29,41,102,102,2,'#fff5ce',gold,2);
  g.drawImage(photo(pics[0],510),32,44,96,96);
  g.fillStyle=gold;g.font='12.6px Travel';g.fillText(stamp?'✦  '+stamp+'  ✦':'✦',80,162);
  g.restore();return g.canvas
 }
 function spine(e,i){
  const {title,skin,dark,pics}=e,h=357+[7,21,0,15,-4,25,7,18][e.binding%8],g=canvas(74,h,3);
  const gold=blend(g,1,0,72,0,'#a86423','#ffeb9a','#e6a84e','#ffeaa6','#aa6225');
  box(g,1,2,72,h-4,7,skin,'#321810',2);
  box(g,3,2,68,h-5,6,blend(g,0,0,72,0,dark,skin,skin,skin,dark));
  box(g,8,35,58,h-70,3,'#20080410',gold,1.4);
  for(const y of [10,22,h-26,h-15])box(g,3,y,68,4,1,gold,dark,.8);
  box(g,13,44,48,48,2,'#fff2b8',gold,2);
  g.drawImage(photo(pics[0],150),15,46,44,44);
  const chars=letters(shorten(title.replace(/\s/g,''),8)),step=Math.min(35,(h-184)/chars.length);
  g.fillStyle='#ffefbf';g.textBaseline='middle';g.textAlign='center';g.font=Math.min(30,step*.96)+'px Travel, ShelfLetter, sans-serif';
  chars.forEach((a,k)=>g.fillText(a,37,103+(h-170)/2+(k-(chars.length-1)/2)*step));
  g.fillStyle=gold;g.font='17px Travel';g.fillText(e.stamp||'✦',37,h-53);
  box(g,2,2,70,h-4,7,blend(g,0,0,72,0,'#11060966','#fff3be33','#ffffff04','#00000000','#1808217d'));
  return g.canvas
 }
 // Reuse the two original sprite sheets. Coordinates are in native pixels.
 // Each sprite has its own silhouette, so the globe can occlude the tower.
 const ornaments=[
  {file:'shelf-5f.webp',height:720,base:[420,493],x:399,scale:1.04,
   outline:[[400,92],[439,92],[439,184],[464,289],[480,401],[514,475],[510,493],
            [332,493],[332,462],[371,376],[377,283],[399,232]]},
  {file:'shelf-globe.webp',height:540,base:[35,513],x:35,scale:1,
   outline:[[35,0],[365,0],[376,154],[386,183],[392,212],[392,250],[387,275],
            [379,300],[365,328],[345,351],[315,371],[291,425],[293,467],
            [306,472],[311,483],[327,490],[337,497],[337,513],[35,513]]}
 ];
 let shelfGlobe;
 function decoration(){
  if(!shelfGlobe){
   shelfGlobe=make('span','souvenirs');
   const width=456,height=513,left=35;
   for(const {file,height:h,base,x,scale,outline} of ornaments){
    const art=new Image(540,h);
    art.alt='';art.draggable=false;
    art.style.width=540*scale/width*100+'%';
    art.style.left=(x-left-base[0]*scale)/width*100+'%';
    art.style.top=(height-base[1]*scale)/height*100+'%';
    art.style.clipPath='polygon('+outline.map(([a,b])=>a/540*100+'% '+b/h*100+'%').join(',')+')';
    art.src='objects/'+file;
    shelfGlobe.append(art)
   }
  }
  return shelfGlobe
 }
 const covers=new Map(),spines=new Map();
 function artwork(i,side=false){
  const pool=side?spines:covers;
  if(!pool.has(i))pool.set(i,side?spine(entries[i],i):cover(entries[i]));
  return pool.get(i)
 }
 function display(){
  drawShelf(true);
  shelf.className='shelves sides';
  shelf.replaceChildren();
  const ids=entries.map((_,i)=>i);
  if(!latest)ids.reverse();
  const visible=ids.slice(grid.start(bay),grid.start(bay+1));
  shelf.style.setProperty('--columns',grid.columns);
  for(const cache of [covers,spines])for(const index of cache.keys())if(!visible.includes(index))cache.delete(index);
  if(!entries.length){
   const note=make('div','emptyShelf');
   note.setAttribute('role','status');
   note.append(journalArt.icon('book'),make('strong','',loadError?'책장을 열 수 없어요.':'첫 기행문을 기다리고 있어요.'),
    make('span','',loadError?'이 기기의 저장 공간을 확인해 주세요.':'컴퓨터에서 기행문을 쓰고\n‘책장에 저장’을 눌러 보세요.'));
   shelf.append(note)
  }
  const showCover=featured&&visible.includes(0);
  const rows=[make('div','ledge')];
  if(grid.rows===2)rows.push(make('div','ledge lower'));
  shelf.append(...rows);
  for(const [slot,i] of visible.entries()){
   const e=entries[i],isFront=i===0&&showCover;
   const n=make('button','volume'+(isFront?' faceOut':''));
   n.dataset.index=i;
   n.setAttribute('aria-label',(isFront?'새 책, ':'')+e.title+' 꺼내기');
   n.append(artwork(i,!isFront));n.onclick=()=>take(i,n);
   if(isFront)n.append(make('span','fresh','새 책'));
   const preview=()=>hint.textContent=shorten(e.title,16)+(e.place?'  ·  '+shorten(e.place,10):'');
   n.onpointerenter=ev=>{if(ev.pointerType==='mouse')preview()};n.onfocus=()=>{if(n.matches(':focus-visible'))preview()};
   n.onpointerleave=n.onblur=()=>hint.textContent='';
   const row=rows[Math.floor(slot/grid.columns)];
   if(isFront){
    const slot=make('span','reserved');
    slot.append(artwork(i,true));slot.setAttribute('aria-hidden','true');
    row.append(slot);
   }
   row.append(n);
   if(current===e&&state!=='shelf'){source=n;n.classList.add('away')}
  }
  const last=rows.at(-1);
  if(bay===0){
   const ornament=decoration();
   ornament.style.gridColumn=(grid.columns-grid.decor+1)+' / -1';
   ornament.setAttribute('aria-hidden','true');
   last.append(ornament)
  }
  // The cover sits in front of the spines. Only the final spine occupies shelf space.
  if(showCover){
   const slot=shelf.querySelector('.reserved'),face=shelf.querySelector('.faceOut');
   const row=slot.parentElement;
   const anchor=slot.offsetLeft+(latest?-slot.offsetWidth*.27:slot.offsetWidth*1.5-face.offsetWidth);
   const end=row.querySelector('.souvenirs')?.offsetLeft??row.clientWidth;
   face.style.left=Math.max(0,Math.min(anchor,end-face.offsetWidth-1))/row.clientWidth*100+'%';
  }
  $('bayCount').textContent=(bay+1)+' / '+grid.count;
  $('previousBay').disabled=bay===0;$('nextBay').disabled=bay===grid.count-1;
  $('shelve').hidden=!showCover;
  $('newFirst').setAttribute('aria-pressed',latest);
  $('oldFirst').setAttribute('aria-pressed',!latest);
  hint.textContent='';
 }
 function gotoBay(i){
  if(locked||state!=='shelf'||i===bay||i<0||i>=grid.count)return;
  const dir=Math.sign(i-bay);bay=i;display();sound('tap');
  shelf.animate([{opacity:.15,transform:'translateX('+dir*3+'%)'},{opacity:1,transform:'translateX(0)'}],{duration:duration(235),easing:'ease-out'})
 }
 function order(first){
  if(locked||state!=='shelf')return;
  latest=first;remember({order:first?'new':'old'});bay=first?0:grid.count-1;display();sound('tap')
 }
 function sound(type){
  if(!window.AudioContext)return;
  try{
   const audio=ctxAudio??=new AudioContext();
   if(audio.state==='suspended')audio.resume().catch(()=>{});
   const t=audio.currentTime,len=type==='page'?.14:.095;
   const noise=audio.createBuffer(1,Math.ceil(len*audio.sampleRate),audio.sampleRate),a=noise.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   const s=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
   s.buffer=noise;filter.type='bandpass';filter.frequency.setValueAtTime(type==='page'?2600:480,t);
   filter.frequency.exponentialRampToValueAtTime(type==='page'?750:170,t+len);
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(type==='page'?.061:.16,t+.025);
   gain.gain.exponentialRampToValueAtTime(.0001,t+len);
   s.connect(filter).connect(gain).connect(audio.destination);s.start(t)
  }catch{}
 }
 const duration=ms=>reduced.matches?1:ms;
 function animate(n,frames,ms,easing='cubic-bezier(.33,.03,.23,1)'){
  const a=n.animate(frames,{duration:duration(ms),easing,fill:'both'});
  return a.finished.catch(()=>{}).then(()=>a)
 }
 // Each spread has nine ruled lines. Measure at a fixed em size so a rotation
 // never changes the page number. Keep line breaks, spaces and graphemes intact.
 function paginate(body){
  const g=canvas(1,1),widths=new Map();
  g.font='500 100px "Noto Sans CJK KR","Malgun Gothic",sans-serif';
  const lines=[];
  let units=[],total=0;
  const flush=k=>{
   const row=units.splice(0,k);
   lines.push(row.map(u=>u.char).join(''));
   total=units.reduce((sum,u)=>sum+u.width,0)
  };
  const iter=segmenter?segmenter.segment(body):body;
  for(const part of iter){
   const char=part.segment??part;
   if(char.endsWith('\n')){
    units.push({char,width:0});flush(units.length);continue
   }
   if(!widths.has(char))widths.set(char,g.measureText(char==='\t'?'    ':char).width);
   const width=widths.get(char);
   if(units.length&&total+width>1240){
    let cut=units.length;
    for(let i=units.length-1;i>0;i--){
     if(units[i].char===' '&&i>=units.length*.62){cut=i+1;break}
    }
    flush(cut);
    if(total+width>1240&&units.length)flush(units.length)
   }
   total+=width;units.push({char,width})
  }
  if(units.length)flush(units.length);
  const pages=[];
  for(let i=0;i<lines.length;i+=9)pages.push(lines.slice(i,i+9));
  return pages
 }
 function drawPage(index,L,R){
  const {title,place,date,pics,pages}=current;
  const a=make('div','paperFace left'),b=make('div','paperFace');
  const group=make('div','journalPhotos');
  group.dataset.count=pics.length;
  if(!pics.length){
   const plate=compass(460);plate.setAttribute('aria-hidden','true');group.append(plate)
  }
  for(const id of pics){
   const print=make('button','bookPhoto');
   print.setAttribute('aria-label',catalogNames.board[id]+' 사진 크게 보기');
   print.append(photo(id,pics.length>1?410:640));
   print.onclick=()=>magnify(id,print);
   group.append(print)
  }
  const long=letters(title).length>22;
  a.classList.toggle('longTitle',long);
  a.append(group,make('h2','',title));
  if(place)a.append(make('p','where',place));
  const prose=make('p','prose');
  for(const line of pages[index])prose.append(make('span','inkLine',line));
  b.append(make('h3','chapter',date||'기행문'),prose,make('span','num','—  '+(index+1)+'  —'));
  for(const [page,dir] of [[a,-1],[b,1]]){
   if(index+dir>=0&&index+dir<pages.length){
    const turn=make('button','pageCorner');turn.setAttribute('aria-label',dir<0?'앞쪽으로 넘기기':'뒤쪽으로 넘기기');
    turn.onclick=()=>flip(dir);page.append(turn)
   }
  }
  L.replaceChildren(a);R.replaceChildren(b)
 }
 function controls(){
  const reading=state==='read';
  desk.classList.toggle('isReading',reading);
  $('readNow').textContent=reading?'책 덮기':'펼쳐 읽기';
  $('folio').textContent=(number+1)+' / '+current.pages.length;
  $('earlier').disabled=!number;$('later').disabled=number===current.pages.length-1;
  front.inert=reading;left.inert=right.inert=!reading;
  desk.setAttribute('aria-label',current.title+(reading?' 읽기':' 표지'))
 }
 function focusTo(n){n.focus({preventScroll:true})}
 function lock(on){
  locked=on;desk.classList.toggle('turning',on);book.classList.toggle('busy',on)
 }
 // The spine is the hinge at x=0. A positive Y rotation moves the
 // fore-edge into the shelf, leaving the spine facing the reader.
 async function carry(returning,fromShelf=null){
  const host=fromShelf?lib:desk;
  const a=(fromShelf||source).getBoundingClientRect(),b=(fromShelf?source:book).getBoundingClientRect(),bounds=host.getBoundingClientRect();
  const faceOut=!fromShelf&&source.classList.contains('faceOut');
  const scale=a.height/b.height,depth=faceOut?0:a.width/scale;
  const X=b.left-bounds.left,Y=b.top-bounds.top;
  const endX=a.left-bounds.left+(faceOut?0:a.width/2),endY=a.top-bounds.top+(a.height-b.height)/2;
  const body=make('div','carryBook'),face=cover(current);
  body.setAttribute('aria-hidden','true');
  Object.assign(body.style,{width:b.width+'px',height:b.height+'px'});
  body.append(face);
  if(!faceOut){
   const side=spine(current,entries.indexOf(current));
   Object.assign(side.style,{width:depth+'px',left:-depth/2+'px',transform:'rotateY(-90deg)'});
   face.style.transform='translateZ('+depth/2+'px)';
   body.append(side)
  }
  host.append(body);if(!fromShelf)book.style.visibility='hidden';
  const lens=4.8*b.width;
  const frames=(faceOut?
    [[0,0,1,0],[.34,.22,.91,9],[.8,.96,scale*1.04,1],[1,1,scale,0]]:
    [[0,0,1-depth/(2*lens),0],[.20,.09,.93,27],[.54,.6,.52+scale*.58,71],
     [.78,1,scale*1.095,90],[.96,1,scale*.994,90],[1,1,scale,90]]
  ).map(([offset,t,s,yaw])=>{
   const x=X+(endX-X)*t,y=Y+(endY-Y)*t-Math.sin(t*Math.PI)*b.height*.032;
   return {offset,transform:'translate('+x+'px,'+y+'px) scale('+s+') perspective('+lens+'px) rotateY('+yaw+'deg)'}
  });
  const anim=await animate(body,returning?frames:frames.reverse().map(f=>({...f,offset:1-f.offset})),returning?680:560,'ease-in-out');
  anim.cancel();body.remove();book.style.visibility='';
  if(returning)sound('tap')
 }
 async function shelve(){
  const slot=shelf.querySelector('.reserved');
  if(locked||state!=='shelf'||!slot)return;
  lock(true);state='shelving';current=entries[0];
  source=shelf.querySelector('.faceOut');
  source.classList.add('away');hint.textContent='';
  rack.inert=true;
  await carry(true,slot);
  fileNewest();state='shelf';display();rack.inert=false;lock(false);
  focusTo(shelf.querySelector('[data-index="0"]'));hint.textContent='';
 }
 async function take(i,n){
  if(locked||state!=='shelf')return;
  source=n;current=entries[i];number=0;
  current.pages=paginate(current.body);
  state='cover';lock(true);sound('tap');
  desk.hidden=false;rack.inert=true;source.classList.add('away');
  book.style.setProperty('--skin',current.skin);book.style.setProperty('--dark',current.dark);
  front.replaceChildren(cover(current));drawPage(0,left,right);controls();
  const animations=await Promise.all([
   carry(false),
   animate(desk,[{backgroundColor:'transparent',backdropFilter:'blur(0px)'},{backgroundColor:'#0d1228b8',backdropFilter:'blur(2px)'}],380),
   animate(desk.querySelector('nav'),[{opacity:0,offset:0},{opacity:0,offset:.68},{opacity:1}],510)
  ]);
  animations.forEach(a=>a?.cancel());
  // A book lifted from the front goes back spine-first into its reserved slot.
  if(i===0&&featured){featured=false;display()}
  lock(false);focusTo($('readNow'))
 }
 function turnFrames(){
  return [0,88,180].map(a=>({transform:tall.matches?'rotateX('+a+'deg)':'rotateY('+(-a)+'deg)'}))
 }
 async function unfold(opening){
  lock(true);sound('page');
  const axis=tall.matches?'Y':'X';
  const frames=[{transform:'translate'+axis+'(0)'},{transform:'translate'+axis+'(50%)'}];
  const arc=turnFrames();
  const animations=await Promise.all([animate(book,opening?frames:frames.reverse(),570,'ease-in-out'),animate(hinge,opening?arc:arc.reverse(),570,'ease-in-out')]);
  book.classList.toggle('open',opening);state=opening?'read':'cover';
  animations.forEach(a=>a?.cancel());controls();lock(false)
 }
 async function put(){
  if(locked||!['read','cover'].includes(state))return;
  if(state==='read')await unfold(false);
  lock(true);
  const animations=await Promise.all([
   carry(true),
   animate(desk,[{backgroundColor:'#0d1228b8',backdropFilter:'blur(2px)'},{backgroundColor:'transparent',backdropFilter:'blur(0px)'}],420),
   animate(desk.querySelector('nav'),[{opacity:1},{opacity:0}],115)
  ]);
  animations.forEach(a=>a?.cancel());source.classList.remove('away');desk.hidden=true;rack.inert=false;
  if(current===entries[0])fileNewest();
  delete current.pages;
  state='shelf';lock(false);focusTo(source);hint.textContent=''
 }
 async function flip(dir){
  if(locked||state!=='read')return;
  const next=number+dir;
  if(next<0){unfold(false);return}
  if(next>=current.pages.length)return;
  lock(true);sound('page');
  const a=leaf.firstElementChild,b=leaf.lastElementChild;
  const newLeft=make('div'),newRight=make('div');
  drawPage(next,newLeft,newRight);
  if(dir>0){
   a.replaceChildren(right.firstChild);b.replaceChildren(newLeft.firstChild);right.replaceChildren(newRight.firstChild)
  }else{
   b.replaceChildren(left.firstChild);a.replaceChildren(newRight.firstChild);left.replaceChildren(newLeft.firstChild)
  }
  // Keep a complete page under both sides throughout the turn.
  const moving=dir>0?left:right;
  const alt=dir>0?b:a;
  leaf.hidden=false;
  const arc=turnFrames();
  const anim=await animate(leaf,dir>0?arc:arc.reverse(),430,'ease-in-out');
  moving.replaceChildren(alt.firstChild);leaf.hidden=true;anim.cancel();
  a.replaceChildren();b.replaceChildren();number=next;controls();lock(false)
 }
 function magnify(id,button){
  if(locked||state!=='read')return;
  zoomSource=button;
  const btn=make('button','','사진 닫기');
  btn.onclick=back;zoom.replaceChildren(photo(id,950),btn);zoom.hidden=false;desk.inert=true;state='photo';focusTo(btn)
 }
 function back(){
  if(locked)return;
  if(state==='photo'){zoom.hidden=true;desk.inert=false;state='read';focusTo(zoomSource);zoom.replaceChildren();zoomSource=null;return}
  if(state==='read')return unfold(false);
  if(state==='cover')return put();
  if(state==='shelf'){
   lib.hidden=true;state='off';$('game').inert=false;
   covers.clear();spines.clear();shelf.replaceChildren();front.replaceChildren();left.replaceChildren();right.replaceChildren();
   current=source=null;entries=[];play()
  }
 }
 function show(){
  if(state!=='off')return;
  // The room opens the shelf on pointerup. A touch click can land on
  // the newly visible spine. Wait for a pointerdown inside the shelf.
  gesture=null;blockClick=true;refreshBooks();
  change('library');$('game').inert=true;lib.hidden=false;state='shelf';display()
 }
 rack.querySelector('.bookGlyph').append(journalArt.icon('book'));
 $('previousBay').onclick=()=>gotoBay(bay-1);
 $('nextBay').onclick=()=>gotoBay(bay+1);
 $('newFirst').onclick=()=>order(true);
 $('oldFirst').onclick=()=>order(false);
 $('shelve').onclick=shelve;
 rack.querySelector('.shutShelf').onclick=back;
 $('readNow').onclick=()=>{if(!locked)unfold(state==='cover')};
 $('putBack').onclick=put;$('earlier').onclick=()=>flip(-1);$('later').onclick=()=>flip(1);
 front.onclick=()=>{if(state==='cover'&&!locked)unfold(true)};
 let blockClick=false;
 lib.addEventListener('pointerdown',e=>{
  blockClick=false;
  if(!e.isPrimary||locked||e.button!==0){gesture=null;return}
  gesture={x:e.clientX,y:e.clientY,id:e.pointerId,target:e.target}
 },true);
 lib.addEventListener('pointercancel',()=>gesture=null);
 lib.addEventListener('pointerup',e=>{
  const s=gesture;gesture=null;
  if(locked||!s||s.id!==e.pointerId)return;
  const dx=e.clientX-s.x,dy=e.clientY-s.y;
  const swipe=tall.matches&&Math.abs(dy)>Math.abs(dx)?dy:dx;
  if(state==='shelf'&&rack.contains(s.target)&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.4){
   blockClick=true;gotoBay(bay+(dx<0?1:-1))
  }else if(book.contains(s.target)&&Math.abs(swipe)>32&&(tall.matches||Math.abs(dx)>Math.abs(dy)*1.3)){
   blockClick=true;
   if(state==='read')flip(swipe<0?1:-1);
   else if(state==='cover'){if(swipe<0)unfold(true);else put()}
  }else if(state==='shelf'&&!$('shelve').hidden&&Math.hypot(dx,dy)<9&&
           !s.target.closest('button')&&!e.target.closest('button')){
   blockClick=true;shelve()
  }else if(s.target===e.target&&[desk,zoom,lib].includes(e.target)&&Math.hypot(dx,dy)<9){
   blockClick=true;back()
  }
 },true);
 lib.addEventListener('click',e=>{if((blockClick&&e.detail)||locked){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('keydown',e=>{
  if(state==='off')return;
  if(state==='shelving'){if(e.key==='Tab')e.preventDefault();return}
  if(e.key==='Tab'){
   const parent=state==='shelf'?rack:state==='photo'?zoom:desk;
   const tabbable=[...parent.querySelectorAll('button:not(:disabled)')].filter(n=>n.offsetWidth&&!n.closest('[inert]'));
   if(!tabbable.includes(document.activeElement)||document.activeElement===(e.shiftKey?tabbable[0]:tabbable.at(-1))){e.preventDefault();focusTo(e.shiftKey?tabbable.at(-1):tabbable[0])}
   return
  }
  if(e.repeat||locked)return;
  if(e.key==='Escape'){e.preventDefault();back()}
  if(state==='shelf'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();gotoBay(bay+(e.key==='ArrowLeft'?-1:1));return}
  if(e.key==='ArrowRight'){if(state==='cover')unfold(true);else flip(1)}
  if(e.key==='ArrowLeft'){if(state==='cover')put();else flip(-1)}
 });
 tall.addEventListener('change',()=>{
  // Keep the book being read on this shelf even when rotation repaginates it.
  const reading=current&&state!=='shelf'&&state!=='off';
  const position=reading?entries.indexOf(current)*(latest?1:-1)+(latest?0:entries.length-1):
   bay===grid.count-1&&bay!==0?entries.length-1:grid.start(bay);
  grid=layout(tall.matches);
  bay=grid.pageOf(position);
  if(state!=='off')display()
 });
 document.fonts.load('20px Travel, ShelfLetter','다시 꽂기').then(()=>{covers.clear();spines.clear();if(state==='shelf')display()});
 return {show}
})();
