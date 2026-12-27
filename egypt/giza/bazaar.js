'use strict';
const Bazaar=(()=>{
 const stand={left:425,top:339,sparks:[[488,356],[556,341],[628,354],[432,393],[676,435]]};
 const grains={left:49,top:332,sparks:[[108,342],[181,341],[268,338],[52,396],[308,432]]};
 const labels={grain:'전통음식',stand:'기념품 가게',arch:'등불 골목',backGate:'시장으로',flower:'꽃무늬 비추기',stars:'별무늬 비추기'};
 const lamps={flower:{x:210,y:260,floor:351,light:'#ffad27'},stars:{x:1058,y:253,floor:916,light:'#7ae5ff'}};
 const lit=new Map();
 // Same twin chevrons and period as the exits in Tokyo's cherry blossom street.
 const arrow=new Path2D('M5 43L42 22L79 43L79 54L42 34L5 54Z M13 20L42 4L71 20V29L42 14L13 29Z');

 // Mount the three plaques in their actual wall planes. Project the bilingual
 // lettering with the board just once, before the street starts scrolling.
 const plaques=[];
 function mount(board,arabic,korean,left,right){
  const src=makeSign(board,arabic,korean);
  const [x0,y0,h0,hook0]=left,[x1,y1,h1,hook1]=right;
  const top=Math.floor(Math.min(hook0,hook1,y0,y1))-5;
  const h=Math.ceil(Math.max(y0+h0,y1+h1))-top+11,w=x1-x0;
  const face=sheet(w*2,h*2),g=face.getContext('2d');
  const pix=src.getContext('2d').getImageData(0,0,src.width,src.height);
  const dst=g.createImageData(face.width,face.height);
  const from=new Uint32Array(pix.data.buffer),to=new Uint32Array(dst.data.buffer);
  const lerp=(a,b,t)=>a+(b-a)*t;
  for(let x=0;x<face.width;x++){
   const t=(x+.5)/face.width,z=lerp(h0,h1,t);
   const u=Math.floor(src.width*t*h1/z),v0=2*(lerp(y0,y1,t)-top);
   for(let y=Math.ceil(v0);y<v0+2*z;y++){
    const v=Math.floor(src.height*(y-v0)/(2*z));
    to[y*face.width+x]=from[v*src.width+u]
   }
  }
  g.putImageData(dst,0,0);
  const whole=sheet((w+20)*2,h*2),c=whole.getContext('2d');
  c.scale(2,2);c.translate(10,0);
  // Plumb suspension rods attach to the local lintel, not the screen edge.
  for(const f of [.21,.79]){
   const t=f*h0/lerp(h1,h0,f),a=w*t,b=lerp(hook0,hook1,t)-top;
   const length=lerp(y0,y1,t)-top-b+16;
   c.fillStyle='#301c28';c.fillRect(a-3,b,6,length);
   c.fillStyle='#c48037';c.fillRect(a-1.5,b,1.8,length);
   c.fillStyle='#38202b';c.fillRect(a-6,b-3,12,7);
   c.fillStyle='#ebb14e';c.fillRect(a-4,b-2,8,2)
  }
  c.shadowColor='#160c25db';c.shadowBlur=10;c.shadowOffsetY=8;
  c.drawImage(face,0,0,w,h);
  plaques.push({image:whole,x:x0-10,y:top,w:w+20,h})
 }
 function hangSigns(c){
  for(const p of plaques)if(p.x<cameraX+1280&&p.x+p.w>cameraX)c.drawImage(p.image,p.x,p.y,p.w,p.h)
 }


 function sheet(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv}
 async function prepare(load,board){
  const [art,food]=await Promise.all([load('eg-khan-stand.webp'),load('eg-khan-grains.webp'),document.fonts.load('24px MarketArabic','هدايا تذكارية حبوب وبقول')]);
  for(const [counter,picture] of [[stand,art],[grains,food]]){
   const surface=counter.surface=sheet(265,444-counter.top);
   const g=surface.getContext('2d');g.imageSmoothingQuality='high';
   g.drawImage(picture,0,0,surface.width,surface.height)
  }
  plaques.length=0;
  mount(board,'حبوب وبقول','곡식 가게',[44,79,78,58],[314,77,77,55]);
  mount(board,'هدايا تذكارية','기념품 가게',[457,93,82,78],[706,137,63,124]);
  mount(board,'ورشة البردي','파피루스 공방',[1604,77,77,57],[1873,80,78,60]);
 }
 function makeSign(board,arabic,korean){
  const sign=sheet(600,166);
  const c=sign.getContext('2d');c.scale(2,2);c.imageSmoothingQuality='high';
  c.drawImage(board,0,0,300,83);c.textAlign='center';
  c.shadowColor='#141926';c.shadowOffsetY=2;c.shadowBlur=2;
  c.font='25px MarketArabic';c.direction='rtl';c.fillStyle='#ffe093';c.fillText(arabic,150,34);
  c.font='26px Jua';c.direction='ltr';c.fillStyle='#ffffda';c.fillText(korean,150,62);return sign
 }
 function closest(d,active){
  const best=Object.keys(d).reduce((a,b)=>d[a]<=d[b]?a:b);
  if(d[active]<1.075&&d[active]<d[best]+.09)return active;
  return d[best]<=1?best:''
 }
 function near(x,y,active){
  return closest({lampSeller:Math.hypot(x-408,(y-490)*1.24)/137,flower:Math.hypot(x-229,y-476)/172,stars:Math.hypot(x-1050,y-476)/172,backGate:Math.hypot(x-640,y-431)/115},active)
 }
 function hit(p){
  if(!showing()||(!market()&&!alley()))return '';
  const u=p.x+cameraX,v=p.y,id=encounter.active;
  if(id==='desk'&&Khan.onDesk(p))return id;
  const counter=id==='stand'?stand:id==='grain'?grains:null;
  if(counter&&u>=counter.left&&u<counter.left+265&&v>=counter.top&&v<=444)return id;
  if(id==='arch'&&u>841&&u<1076&&v>138&&v<401)return id;
  if(id==='backGate'&&u>545&&u<735&&v>214&&v<445)return id;
  if(lamps[id]&&Math.hypot(u-lamps[id].x,v-lamps[id].y)<96)return id;
  return ''
 }
 function select(id){
  const action=$('souqAction');action.hidden=!labels[id];
  if(action.hidden)return;
  action.textContent=lit.has(id)?'불빛 거두기':labels[id];
  if(id==='stand'||id==='grain')action.setAttribute('aria-haspopup','dialog');else action.removeAttribute('aria-haspopup')
 }
 const clock=()=>encounter.reduced.matches?0:performance.now();
 function direction(c,x,y,id){
  if(encounter.active!==id)return;
  const t=clock(),a=t?(1-Math.cos(Math.PI*t/725))/2:.5;
  c.save();c.translate(x,y-a*14);c.translate(-42,-29);c.globalAlpha=.78+.22*a;
  c.lineJoin='round';c.lineWidth=4;c.fillStyle='#ffc748d8';c.strokeStyle='#fffbc8';
  c.shadowColor='#ffb126';c.shadowBlur=12;c.fill(arrow);c.stroke(arrow);c.restore()
 }
 function glow(c,x,y,r,color,a){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
 }
 function front(c){
  direction(c,960,Math.min(323,y-159),'arch');
  hangSigns(c);
  shadow(181,438,139,11,'#26173299');
  encounter.draw(c,'grain');c.drawImage(grains.surface,grains.left,grains.top);
  shadow(557,438,139,11,'#26173299');
  encounter.draw(c,'stand');c.drawImage(stand.surface,stand.left,stand.top);
  glow(c,559,362,27,'#ffae28',.34+.11*Math.sin(clock()/570))
 }
 function rosette(type){
  const star=type==='stars',im=sheet(500,500),c=im.getContext('2d');
  c.translate(250,250);c.fillStyle=star?'#9af8ff':'#ffcb58';c.strokeStyle=star?'#c7fcff':'#ffed98';
  c.lineWidth=5;c.lineJoin='round';c.shadowColor=lamps[type].light;c.shadowBlur=7;
  const facet=(points)=>{
   c.beginPath();for(const p of points)c.lineTo(...p);
   c.closePath();c.fill()
  };
  function ring(r){c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke()}
  const n=star?8:12;
  if(star){
   for(const r of [1,.78,.34]){
    c.beginPath();
    for(let i=0;i<16;i++){
     const d=(i%2?101:198)*r,a=Math.PI*i/8;
     c.lineTo(Math.cos(a)*d,Math.sin(a)*d)
    }
    c.closePath();c.lineWidth=r===1?12:5;c.stroke();
    if(r===.34)c.fill()
   }
  }
  for(let i=0;i<n;i++){
   if(star){
    facet([[63,0],[86,-12],[120,0],[86,12]]);
   }else{
    c.beginPath();c.moveTo(28,0);
    c.quadraticCurveTo(92,-39,153,0);c.quadraticCurveTo(92,39,28,0);c.fill()
   }
   c.rotate(Math.PI/n);
   if(star)facet([[129,0],[164,-24],[199,0],[164,24]]);
   else{
    c.beginPath();c.arc(178,0,14,0,Math.PI*2);c.fill()
   }
   c.rotate(Math.PI/n);
  }
  if(!star){ring(18);ring(208)}
  c.lineWidth=9;c.setLineDash([2,12]);ring(223);
  return im
 }
 // Keep the shutter between the projected patterns. When the traveller
 // walks across that gap, lower it only enough to keep the face clear.
 const shutterX=(lamps.flower.floor+lamps.stars.floor)/2,shutterY=591;
 function positionShutter(){
  const button=$('alleyShoot');
  button.style.left=shutterX/12.8+'%';
  if(button.hidden)return;
  const crossing=clip((207-Math.abs(x-shutterX))/75,0,1);
  const shift=Math.round(crossing*clip(y+40-shutterY,0,65));
  if(button.shift===shift)return;
  button.style.top=(shutterY+shift)/7.2+'%';button.shift=shift
 }
 function court(c){
  positionShutter();

  const t=clock();
  direction(c,640,Math.min(339,y-159),'backGate');
  for(const [id,l] of Object.entries(lamps)){
   const phase=t/677+l.x*.1,active=encounter.active===id,pattern=lit.get(id);
   glow(c,l.x,l.y,active||pattern?124:81,l.light,(pattern?.58:active?.49:.21)+.095*Math.sin(phase));
   if(active&&!pattern){
    for(let i=0;i<3;i++){
     const r=phase+i*2.094;c.save();c.translate(l.x+49*Math.cos(r),l.y+58*Math.sin(r));c.fillStyle='#fff9cb';
     c.shadowColor=l.light;c.shadowBlur=7;
     c.fill(new Path2D('M0 -10 L2 -2 L8 0 L2 2 L0 10 L-2 2 L-8 0 L-2 -2Z'));c.restore()
    }
   }
   if(!pattern)continue;
   const appear=t?Math.min(1,(t-pattern.start)/420):1;
   glow(c,l.floor,589,189,l.light,.24*appear);
   c.save();c.globalCompositeOperation='screen';
   c.globalAlpha=appear*(.74+.06*Math.sin(phase));
   c.translate(l.floor,591);c.scale(1,.53);c.rotate(Math.sin(t/2870)*.036);
   c.drawImage(pattern.art,-203,-203,406,406);c.restore()
  }
 }
 // Both floor projections must still be lit at the instant of capture.
 function canShoot(){return loaded&&alley()&&!hide&&lit.has('flower')&&lit.has('stars')}
 function updateCamera(){
  const button=$('alleyShoot');
  button.hidden=!canShoot();
  if(!button.hidden)GizaPhoto.warmMarket('lanterns')
 }
 function bind(){
  $('alleyShoot').onclick=()=>{
   if(showing()&&canShoot())GizaPhoto.marketPhotos(['lanterns'])
  };
  $('souqAction').onclick=()=>{
   const id=encounter.active;
   if(!showing()||!labels[id])return;
   if(market()&&id==='grain'){Grain.open();return}
   if(market()&&id==='stand'){Shop.open(false);return}
   if((market()&&id==='arch')||(alley()&&id==='backGate')){
    set(market()?'alley':'khan');return
   }
   if(!alley()||!lamps[id])return;
   stop();clearHint();
   if(lit.has(id))lit.delete(id);else lit.set(id,{art:rosette(id),start:clock()});
   select(id);updateCamera();paint();
   if(lit.size===2)window.frameElement?.cairoTrip?.complete?.('lanterns');
   if(lit.size===1){
    $('hint').textContent=lit.has('flower')?'오른쪽 등불로 별무늬도 비춰 보세요.':'왼쪽 등불로 꽃무늬도 비춰 보세요.';
    $('hint').style.opacity=1;timer=setTimeout(clearHint,3400)
   }
  };
 }
 return {stand,grains,updateCamera,prepare,closest,near,hit,select,front,court,bind}
})();
