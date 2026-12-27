'use strict';
const Desert=(()=>{
 const c=ctx, {ramp}=Rider;
 const TAU=Math.PI*2, {sin,cos}=Math;
 const origin=248,projection=327,span=269;
 const far=4.15;
 const sandRand=n=>{let v=sin(n*158.374+1.17)*75940.632;return v-Math.floor(v)};
 const sprites=[[19,157,484,242],[553,129,426,274],[1092,136,394,266],[78,640,365,276],[549,601,436,312],[1128,577,365,351]];
 let props,tiles,horizon;
 async function prepare(){
  const [b,p,h]=await Promise.all([load('back.png'),load('props.png'),load('ridge.png')]);
  if(tiles)return;
  CamelRun.prepare(b);props=p;horizon=h;
  tiles=sprites.map(([sx,sy,sw,sh])=>{
   const a=document.createElement('canvas');a.width=sw;a.height=sh;
   a.getContext('2d').drawImage(props,sx,sy,sw,sh,0,0,sw,sh);return a
  });
 }
 function sprite(i,x,y,w,flip=false){
  const tile=tiles[i],h=w*tile.height/tile.width;
  c.save();c.translate(x,y);if(flip)c.scale(-1,1);
  c.drawImage(tile,-w/2,-h,w,h);c.restore();
 }
 function poly(pts,fill,stroke,thick=1){
  c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=thick;c.strokeStyle=stroke;c.stroke()}
 }
 let station=0,lane=0,road;
 function map(d,u=0){
  const k=1/(1+.62*d);
  return [640+span*k*(u+road(d)),origin+projection*k,k]
 }
 const rows=[];
 function projectSurface(){
  rows.length=0;
  for(let i=0;i<=56;i++){
   const k=.10+i*.025;
   rows.push(map((1/k-1)/.62))
  }
 }
 function pathBand(left,right,color){
  c.beginPath();
  for(const [x,y,k] of rows)c.lineTo(x+left*span*k,y);
  for(let i=rows.length-1;i>=0;i--){
   const [x,y,k]=rows[i];c.lineTo(x+right*span*k,y)
  }
  c.closePath();c.fillStyle=color;c.fill()
 }
 function floor(progress){
  // A distant, slowly approaching plateau and a much faster moving sandy trail.
  const w=1570+progress*1240, h=w*3/8, y=276-h*.744;
  projectSurface();
  const left=clip(640-w*.503,1280-w,0);
  c.drawImage(horizon,left,y,w,h);
  const soil=c.createLinearGradient(0,267,0,720);
  soil.addColorStop(0,'#ffd89500');soil.addColorStop(.095,'#f8c17d');soil.addColorStop(.68,'#edac64');soil.addColorStop(1,'#db8949');
  c.fillStyle=soil;c.fillRect(0,267,1280,453);
  pathBand(-1.61,1.61,'#bc6a3880');pathBand(-1.58,1.58,'#ffd993');pathBand(-1.53,1.53,'#f5bb72');
  pathBand(-1.49,1.49,'#f9c883');
  for(const s of [-1,1]){
   pathBand(s*.515,s*.456,'#e59b557c');
   pathBand(s*.515,s*.535,'#ffe4a986');
   pathBand(s*1.36,s*1.42,'#e59b5570');
  }
  // Irregular worn ribbons in the sand mark the three choices without road paint.
  for(let j=-1;j<=1;j++){
   pathBand(j-.32,j+.32,'#ffda9748');
   pathBand(j-.15,j+.15,'#ffdf9840')
  }
  // Fixed sand patches, tracks, bushes and flags share the road coordinates.
  for(let n=Math.floor((station-.7)/.082);n*.082<station+9;n++){
   const d=n*.082-station;
   const [cx,cy,k]=map(d),w=span*k;
   if(cy>725)continue;
   for(let j=0;j<19;j++){
    const v=n*29+j*17.13,u=sandRand(v)*6.3-3.15;
    const x=cx+u*w;
    if(x<-65||x>1290)continue;
    const y=cy+(sandRand(v+.35)-.5)*k*k*20;
    c.fillStyle=Math.abs(u)>1.51?(j%2?'#ae603948':'#ffe5a48f'):(j%2?'#e0904552':'#fff1ba93');
    c.fillRect(x|0,y|0,Math.ceil((2+24*sandRand(v+3.54))*k),Math.ceil(k*k*1.5));
    if(j%8===0){c.fillRect((x+8*k)|0,(y+3*k)|0,3*k,2*k);c.fillRect((x-7*k)|0,(y-4*k)|0,4*k,2*k)}
   }
  }
  for(let n=Math.floor((station-.66)/.22);n*.22<station+8;n++){
   const d=n*.22-station;
   for(const s of [-1,1]){
    const [px,py,k]=map(d,s*.49);
    c.fillStyle='#c6824b90';c.fillRect(px-6*k,py,10*k,4*k*k);
    c.fillStyle='#ffe7ac';c.fillRect(px-6*k,py+4*k*k,11*k,2*k*k)
   }
  }
 }
 function sides(){
  const list=[];
  for(let i=Math.floor((station-1)/.53);i*.53<station+7;i++){
   for(const s of [-1,1]){
    const d=i*.53-station+(s<0?.21:0),n=(i+1)*s;
    if(d<-.63||d>7)continue;
    const u=s*(1.85+1.35*sandRand(n+7));
    if(d>7)continue;
    const [x,y,k]=map(d,u),type=sandRand(n+12)<.45?4:3;
    const w=(76+90*sandRand(n+.41))*k;
    if(x<-w||x>1280+w)continue;
    list.push({x,y,w,type});
    if(n%3===0)list.push({x:x+s*w*.66,y:y+2,w:w*.44,type:3})
   }
  }
  for(let i=0;i*1.52+.49<=GizaCourse.length+.12;i++){
   const d=i*1.52+.49-station;
   if(d<-.68||d>6.3)continue;
   for(const s of [-1,1]){
    let [x,y,k]=map(d,s*1.75);
    list.push({x,y,w:130*k,type:5,flip:s===-1});
   }
  }
  for(const a of list.sort((a,b)=>a.y-b.y)){
   shadow(a.x+(a.type===5?(a.flip?.236:-.236):0)*a.w,a.y+1,a.w*(a.type===5?.25:.46),a.w*.065,'#8d472e55');sprite(a.type,a.x,a.y,a.w,a.flip)
  }
 }
 function warning(x,y,k){
  const yy=Math.min(392,y-94*k);
  c.save();c.translate(x,yy);c.lineJoin='round';
  poly([[0,-19],[19,13],[-19,13]],'#ffe569','#6e2c1b',4);
  c.fillStyle='#a53823';c.fillRect(-2.4,-8,4.8,10);c.fillRect(-2.4,5,4.8,4);c.restore()
 }
 function rock(o,d,notice){
  const [x,y,k]=map(d,o.lane);
  if(y>875||x<-180||x>1460)return;
  let w=k*(o.type===0?151:142);
  c.save();
  c.globalAlpha=1-ramp(d,far-.65,far);
  if(o.hit)c.globalAlpha*=1-ramp(-d,0,.22);
  shadow(x+6*k,y-1,w*.61,w*.136,'#a552335e');shadow(x+1,y-2,w*.5,w*.09,'#6c342782');
  sprite(o.type,x,y,w,o.flip);
  if(notice&&d<2.14&&d>.02)warning(x,y,k);
  c.restore()
 }
 function gate(d){
  if(d>far||d<-.65)return;
  const [cx,y,k]=map(d);
  c.save();c.translate(cx,y);c.scale(k,k);
  c.globalAlpha=1-ramp(d,far-.5,far);
  for(let j=0;j<20;j++)for(let i=0;i<2;i++){
   c.fillStyle=(j+i)%2?'#a34629':'#fff1bf';c.fillRect(-418+j*41.8,i*15-15,42,15)
  }
  for(const sign of [-1,1]){
   shadow(418*sign,5,35,9,'#8d472e66');
   c.fillStyle='#6f3922';c.fillRect(418*sign-7,-353,14,355);
   c.fillStyle='#e1984d';c.fillRect(418*sign-5,-353,6,355);
   c.beginPath();c.arc(418*sign,-355,13,0,TAU);c.fillStyle='#f6bd43';c.fill();c.strokeStyle='#783e23';c.lineWidth=3;c.stroke()
  }
  c.beginPath();c.moveTo(-418,-330);c.quadraticCurveTo(0,-262,418,-330);c.lineWidth=5;c.strokeStyle='#613425';c.stroke();
  for(let i=-9;i<=9;i++){
   const x=44*i,y=-296-34*(i/9.5)**2;
   poly([[x-21,y],[x+21,y],[x+1,y+49]],['#de4d29','#ffd567','#128489','#f8efe1'][(i+12)%4],'#723925',2)
  }
  c.restore()
 }
 function paint(r){
  station=r.distance;lane=r.lane;road=GizaCourse.camera(station);
  c.save();c.imageSmoothingQuality='medium';c.lineJoin='round';
  floor(Math.min(1,station/r.end));
  // Fade the last few metres into the desert haze with a fixed horizon.
  const haze=c.createLinearGradient(0,280,0,321);
  haze.addColorStop(0,'#f9cb88');haze.addColorStop(1,'#f8c17d00');
  c.fillStyle=haze;c.fillRect(0,280,1280,41);sides();
  // The painted finish stays on the road under the feet and shadow, even during coast.
  gate(r.end-station);
  const wait=[];
  for(let i=r.rocks.length-1;i>=0;i--){
   const o=r.rocks[i],d=o.at-station;
   if(d>far||d<-.81)continue;
   if(d<-.24)wait.push([o,d]);else rock(o,d,Math.abs(o.lane-lane)<.65)
  }
  const atX=640+lane*span,atY=635+5*r.jolt;
  shadow(atX,atY-7,80,19,'#67371f36');shadow(atX,atY-7,54,12,'#64302845');
  Rider.rear(atX,atY,203,station,r.lean,r.jolt,r.idle);
  for(const [o,d] of wait)rock(o,d,false);
  if(r.burst>0){
   const a=1-r.burst,hit=r.lastHit;
   c.save();c.globalAlpha=1-a;c.fillStyle=hit?'#ffcb83':'#fff5a6';
   for(let i=0;i<14;i++){
    const ang=i*TAU/14,v=52+a*(63+26*sin(i*4));
    const u=atX+cos(ang)*v,y=atY-76+sin(ang)*v*.66-38*a;
    if(hit)c.fillRect(u,y,6+(i%3)*3,7);
    else poly([[u,y-9],[u+3,y-2],[u+9,y],[u+3,y+2],[u,y+10],[u-3,y+2],[u-9,y],[u-3,y-2]],'#ffed7e','#d88422',1.4)
   }
   c.restore()
  }
  c.restore()
 }
 return {prepare,paint}
})();
