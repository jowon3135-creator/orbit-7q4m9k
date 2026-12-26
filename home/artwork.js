'use strict';
const journalArt=(()=>{
 function canvas(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el}
 function brushes(el){
  const c=el.getContext('2d');
  function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function dot(x,y,rad,color){
   for(let k=-rad;k<=rad;k++){const a=Math.round(Math.sqrt(rad*rad-k*k));r(x-a,y+k,2*a+1,1,color)}
  }
  function bevel(x,y,w,h,a,b,d){
   r(x+1,y,w-2,h,a);r(x,y+1,w,h-2,a);r(x+1,y+1,w-2,h-2,d);r(x+1,y+1,w-2,h-3,b)
  }
  return {r,dot,bevel}
 }
 const navy='#263050',gold='#ffbf38',sun='#fff4ab',white='#fffef4',mint='#39baac',rust='#c0602d',red='#f75952';
 function icon(kind){
  const el=canvas(18,18),{r,dot,bevel:b}=brushes(el);
  if(kind==='folder'){
   b(1,3,9,9,navy,gold,rust);b(1,5,16,11,navy,gold,rust);r(3,7,12,6,white);
   b(1,8,16,8,navy,gold,'#e6892d');r(3,9,12,1,sun)
  }else if(kind==='book'){
   b(2,1,14,16,navy,'#e47d37',rust);b(2,12,14,5,navy,white,'#e9b179');
   r(4,2,2,10,'#9d432a');r(7,4,7,5,rust);r(7,4,7,4,sun);r(8,5,5,1,'#e79b3f');r(11,13,2,5,red)
  }else if(kind==='pin'){
   for(let k=0;k<9;k++)r(3+Math.floor(k*.73),8+k,13-Math.floor(k*.73)*2,1,navy);
   dot(9,7,6,navy);dot(9,7,5,red);r(7,11,5,2,red);r(8,13,3,1,'#cc3b3c');dot(9,7,3,'#b83336');dot(9,7,2,white);r(6,4,2,1,'#ffb994')
  }else if(kind==='day'){
   b(1,3,16,14,navy,white,'#9fa8bd');r(2,4,14,3,red);
   for(let i=0;i<3;i++){r(4+i*4,9,2,2,mint);r(4+i*4,12,2,2,navy)}
   r(5,1,2,4,navy);r(11,1,2,4,navy)
  }else if(kind==='bulb'){
   b(6,10,7,7,navy,'#a0c0d6','#51618e');dot(9,7,6,navy);dot(9,7,5,gold);dot(8,6,3,sun);r(6,5,2,2,white);
   r(7,11,5,2,'#f59621');r(7,14,5,1,navy);r(1,3,1,2,rust);r(16,3,1,2,rust)
  }else{
   b(1,1,13,16,navy,white,'#9fb7de');r(3,4,7,1,'#8db0d5');r(3,7,5,1,'#8db0d5');
   for(let i=0;i<10;i++)r(4+i,12-i,4,4,navy);
   for(let i=0;i<9;i++){r(5+i,12-i,2,3,i>6?red:gold);r(5+i,12-i,1,1,i>6?'#ffc7cc':sun)}
   r(4,14,2,2,'#efad71');r(3,15,2,2,navy)
  }
  return el
 }
 function camera(){
  const el=canvas(120,120),{r,dot,bevel:b}=brushes(el);
  for(let j=0;j<120;j++)r(0,j,120,1,'hsl(192,74%,'+(80+j*.13)+'%)');
  for(let i=-100;i<120;i+=10)for(let j=0;j<120;j++)r(i+j,j,2,1,'#ffffff33');
  for(let k=0;k<3;k++)r(24+5*k,90+2*k,72-10*k,3,'#5388a548');
  b(26,32,15,7,navy,'#eb6348','#9b3740');b(80,33,10,6,navy,'#c4cfda','#7d839a');
  for(let i=0;i<11;i++)r(51-i,27+i,24+i*2,1,navy);
  for(let i=0;i<10;i++)r(52-i,29+i,22+i*2,1,i<2?white:'#b9c6d4');
  b(56,30,14,8,navy,'#505b76','#3e4660');r(59,32,8,3,'#88d9f2');
  b(17,37,86,54,navy,'#454d6a','#20283e');b(19,39,82,50,navy,'#292f46','#161e35');
  r(20,40,80,12,'#bfc5da');r(20,40,80,3,white);r(20,44,80,3,'#e4e4e6');r(20,50,80,2,'#818da6');
  r(20,84,80,3,'#9aabc6');r(21,84,78,1,white);r(20,54,80,27,'#434c65');
  for(let y=54;y<81;y+=3)for(let x=21;x<99;x+=3)r(x,y,1,1,'#707893');
  b(21,52,16,32,navy,'#754944','#59343a');r(23,54,3,26,'#a46046');r(25,54,1,25,'#d7935f');
  b(80,42,16,8,navy,'#ffedb8','#dc9854');r(82,44,12,2,white);dot(89,59,3,navy);dot(89,59,2,red);r(88,58,2,1,white);
  [navy,'#858ba3',white,'#474f68',navy,'#7188a8','#172340','#22648e','#101e43'].forEach((a,i)=>dot(61,64,[23,21,20,18,16,14,12,11,8][i],a));
  dot(56,59,4,'#61dafa');dot(55,58,2,white);dot(67,69,2,'#8995ee');dot(66,68,1,white);
  for(const [x,y,d] of [[18,21,5],[97,22,8],[108,34,3],[35,103,4]]){
   for(let k=-d;k<=d;k++){let n=Math.floor(d/(Math.abs(k)+1)*.85);r(x-n,y+k,n*2+1,1,white)}
   dot(x,y,Math.floor(d*.37),gold)
  }
  return el
 }
 function sky(){
  const el=$('scenery'),{r,dot}=brushes(el);
  let seed=254;const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let j=0;j<230;j++)r(0,j,480,1,'hsl('+(212-j*.16)+',89%,'+(57+Math.min(j,175)*.18)+'%)');
  function cloud(x,y,size){
   for(let i=0;i<13;i++){
    const a=Math.floor(size*(.32+.54*random())),tx=x+i*size*.43,ty=y-Math.sin(i*.24)*size*.68;
    dot(tx,ty,a,'#aedbff');dot(tx,ty-2,a,'#dcf4ff');dot(tx,ty-4,a-1,'#fff')
   }
   r(x-8,y,Math.ceil(size*5.3)+19,3,'#dcf4ff');r(x-15,y+4,14,1,white)
  }
  cloud(-23,39,13);cloud(94,22,8);cloud(412,70,15);cloud(-28,148,24);cloud(103,118,13);
  for(let i=0;i<480;i++){
   const h=184+Math.sin(i*.053)*4-Math.max(0,34-Math.abs(i-28)*.75)-random()*2;
   r(i,h,1,29,'#618fc8');if(i<48&&h<159)r(i,h,1,Math.floor(3+random()*6),'#eefaff');
   r(i,187+Math.sin(i*.088)*5+random()*2,1,15,'#397aa8')
  }
  for(let j=0;j<39;j++)r(0,191+j,480,1,'hsl(190,79%,'+(69-j*.6)+'%)');
  for(let i=0;i<275;i++)r(random()*480,192+random()*38,Math.ceil(random()*9),1,random()>.45?'#e7fbff':'#4bbfe1');
  for(let i=0;i<150;i++){const x=Math.floor(random()*170),h=222+Math.sin(x*.049)*5+random()*5;dot(x,h,6,'#256a77');dot(x,h-1,4,'#38a880');dot(x-1,h-2,2,'#9bd577')}
 }
 document.querySelectorAll('[data-art]').forEach(n=>n.append(icon(n.dataset.art)));sky();
 return {icon,camera}
})();
