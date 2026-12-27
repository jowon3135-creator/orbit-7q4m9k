'use strict';
const GizaInteractions=(()=>{
 const $=id=>document.getElementById(id);
 const talkLabel=window.frameElement?.cairoTrip?.talkLabel;
 $('talk').textContent=talkLabel;
 const panel=$('actions'),ride=$('mount'),enter=$('explore'),info=$('act');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const S=1920/2048;
 // Full artwork coordinates. The step-shaped front ruins occlude the base.
 const pyramidMark=new Path2D(`M660 305 L675 294 675 290 684 286 686 281 694 277
  695 272 704 269 705 264 712 260 715 252 721 252 721 246 728 243 731 237
  737 235 740 228 748 225 750 220 762 210 765 204 773 201 779 192 786 187
  789 182 797 179 798 174 807 170 808 165 817 160 818 155 825 153
  828 147 833 144 835 139 840 137 840 133 847 129 848 123
  855 121 857 116 863 115 866 110 878 109 885 112 888 117 896 122
  901 129 906 131 911 138 919 142 919 147 926 148 927 154 935 158
  936 164 945 167 947 171 953 176 954 180 963 184 966 190 974 193
  979 200 985 202 987 207 994 211 996 216 1005 221 1009 228 1016 230
  1018 236 1024 239 1027 245 1033 247 1035 253 1043 257 1046 263
  1054 267 1055 272 1061 275 1063 281 1072 284 1074 291 1082 295 1084 301 1094 308
  1091 315 1075 317 1070 324 1060 327 1057 336 1046 341 1040 351
  1024 356 1023 363 998 365 991 374 970 375 962 367 962 356 950 349
  946 337 934 334 931 324 913 321 909 310 897 308 890 301 868 298
  860 305 849 307 843 317 833 321 830 330 811 336 804 349 793 352
  784 365 768 369 764 378 734 378 731 366 718 362 713 352 706 346
  706 337 680 333 679 317 669 314Z`);
 function surface(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv}
 const pad=24;
 // Cache separate outer halo and cream stroke. Both use the very same mask
 // as the subject instead of scaling a second copy around its centre.
 function outline(source,left,top,points){
  const w=source.width+2*pad,h=source.height+2*pad;
  function border(radius,fill){
   const o=surface(w,h),c=o.getContext('2d');
   for(let n=0;n<32;n++){
    const a=n*Math.PI/16;
    c.drawImage(source,pad+Math.round(radius*Math.cos(a)),pad+Math.round(radius*Math.sin(a)))
   }
   c.globalCompositeOperation='source-in';c.fillStyle=fill;c.fillRect(0,0,w,h);
   c.globalCompositeOperation='destination-out';c.drawImage(source,pad,pad);
   return o
  }
  const edge=border(3,'#fffdd5'),gold=border(6,'#ffbf16');
  const glow=surface(w,h),g=glow.getContext('2d');
  for(const [r,tint] of [[15,'#ff8300'],[8,'#ffb000'],[4,'#ffe931']]){
   g.shadowColor=tint;g.shadowBlur=r;g.drawImage(gold,0,0)
  }
  g.shadowBlur=0;g.globalCompositeOperation='destination-out';g.drawImage(source,pad,pad);
  return {edge,glow,left:left-pad,top:top-pad,points}
 }
 const frames={};
 function prepare(image,camel,people){
  if(!frames.camel){
   const a=surface(camel.width,camel.height),ac=a.getContext('2d');
   ac.imageSmoothingQuality='high';ac.drawImage(image,0,0,a.width,a.height);

   const p=surface(432,276),pc=p.getContext('2d');
   pc.translate(-610,-90);pc.scale(S,S);pc.fill(pyramidMark);
   Object.assign(frames,{
    camel:outline(a,camel.left,camel.top,[[1134,329],[1342,391],[1174,559],[1258,369],[1360,480]]),
    pyramid:outline(p,610,90,[[874,108],[1007,224],[749,224],[874,300],[1047,341]].map(([x,y])=>[x*S,y*S]))
   })
  }
  registerPeople(people)
 }
 function prepareMarket(stall,people){
  if(!frames.grain){const s=Bazaar.grains;frames.grain=outline(s.surface,s.left,s.top,s.sparks)}
  if(!frames.stand){const s=Bazaar.stand;frames.stand=outline(s.surface,s.left,s.top,s.sparks)}
  if(!frames.desk)frames.desk=outline(stall.surface,stall.left,stall.top,stall.sparks);
  registerPeople(people)
 }
 function registerShape(id,path,[left,top,w,h],points,extraMask){
  if(frames[id])return;
  const s=surface(w,h),c=s.getContext('2d');
  c.translate(-left,-top);c.fill(path);extraMask?.(c);
  frames[id]=outline(s,left,top,points);
 }
 function registerPeople(people){
  for(const o of people)if(!frames[o.id]){
   frames[o.id]=o.poses.map(p=>outline(p.mask,o.left,o.drawY,p.sparks))
  }
 }
 let active='',started=0;
 function draw(c,id,pose){
  if(id!==active||!frames[id])return;
  const tex=pose===undefined?frames[id]:frames[id][pose],age=(performance.now()-started)/1000;
  const counter=id==='desk'||id==='stand'||id==='grain';
  const strength=reduced.matches ? .8 : counter ? .48+.52*Math.max(0,1-age/1.35)**2 : .5+.5*Math.cos(age*3.72);
  c.save();c.globalAlpha=.38+.58*strength;c.drawImage(tex.glow,tex.left,tex.top);
  c.globalAlpha=.73+.27*strength;c.drawImage(tex.edge,tex.left,tex.top);
  if(!reduced.matches&&(!counter||age<1.38)){
   const n=age/.69,p=n%1,r=Math.sin(Math.PI*p)**2;
   const [x,y]=tex.points[Math.floor(n)%tex.points.length];
   if(r>.04){
    c.globalAlpha=r;c.translate(x,y);c.scale(r,r);
    c.shadowBlur=7;c.shadowColor='#ffaf10';c.fillStyle='#fffede';
    c.fill(new Path2D('M0 -14Q1 -2 10 0Q1 1 0 14Q-1 1 -10 0Q-1 -2 0 -14'))
   }
  }
  c.restore()
 }
 const near=(x,a,b)=>x-Math.max(a,Math.min(b,x));
 // Distances are measured at the traveller's feet. Use separate approach
 // and departure thresholds so a small movement never toggles two actions.
 function proximity(x,y){
  const local=bayTarget(x,y);if(local)return local;
  if(City.active(place))return City.near(x,y,active);
  if(alley())return Bazaar.near(x,y,active);
  if(market())return Khan.near(x,y,active);
  const a=Math.hypot(near(x,1140,1340),(y-560)*1.65)/156;
  const p=Math.hypot(near(x,675,926),(y-478)*.91)/121;
  const dist={camel:a,pyramid:p};
  for(const npc of GizaPeople.list)dist[npc.id]=Math.hypot(x-npc.x,(y-npc.y)*1.40)/134;
  const best=Object.keys(dist).reduce((l,r)=>dist[l]<=dist[r]?l:r);
  if(active&&dist[active]<1.09&&dist[active]<dist[best]+.12)return active;
  return dist[best]<=1?best:''
 }
 function select(id){
  if(id===active)return;
  active=id;started=performance.now();Bazaar.select(id);City.select(id);
  ride.hidden=id!=='camel';info.hidden=ride.hidden;enter.hidden=id!=='pyramid';
  $('craft').hidden=id!=='desk';
  $('talk').hidden=!GizaPeople.list.some(o=>o.id===id);
  const cab=$('cabAction');cab.hidden=!['cab','bassem','metro','bus','mounir'].includes(id);
  if(!cab.hidden)cab.textContent=({cab:'택시 타기',bassem:talkLabel,mounir:talkLabel,metro:'역 들어가기',bus:'버스 타기'})[id];
  panel.hidden=!id;panel.dataset.target=id
 }
 function position(x,y,camera){
  const id=proximity(x,y);
  select(id);if(!id)return;
  const center=((x-camera)/12.8)+'%';
  // Keep the left lantern's action clear of Youssef, including on small phones.
  if(!$('cabAction').hidden)panel.style.left='clamp(max(12cqw, 70px), '+center+', 100% - max(12cqw, 70px))';
  else if(id==='flower')panel.style.left='clamp(min(16.2cqw, 73px), '+center+', min(20.5cqw, 29cqw - 59px))';
  else if(City.active(place))panel.style.left='clamp(max(12cqw, 72px), '+center+', 100% - max(12cqw, 72px))';
  else if(alley()||id==='grain')panel.style.left='clamp(max(12cqw, 72px), '+center+', 100% - max(12cqw, 72px))';
  else panel.style.left=id==='desk'?'min('+center+', 100% - var(--action-margin))':center;
  const anchor=(id==='stand'||id==='grain')?Math.min(327,y-141):id==='arch'||id==='backGate'?Math.min(253,y-197):id==='desk'?Math.min(316,y-141):y-141;
  panel.style.top=(Math.min(anchor,City.limit(id))/7.2)+'%';
  const transit=withBay()?rank.label(id):null;
  if(transit||City.active(place))City.label(id,camera,transit);
  if(id==='camel'){
   info.style.left=((1250-camera)/12.8)+'%';
   info.style.top='43.4%'
  }
 }
 return {registerShape,prepare,prepareMarket,registerPeople,draw,position,clear:()=>select(''),get active(){return active},
   get animated(){return !reduced.matches&&(!!active||((market()||alley()||City.active(place))&&!hide))},get button(){return !$('cabAction').hidden?$('cabAction'):!$('cityAction').hidden?$('cityAction'):!$('souqAction').hidden?$('souqAction'):active==='desk'?$('craft'):active==='camel'?ride:active==='pyramid'?enter:$('talk')},reduced}
})();
