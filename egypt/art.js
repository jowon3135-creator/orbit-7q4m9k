'use strict';
const Art=(()=>{
 const {W,H,x,y}=Maze, TAU=2*Math.PI;
 function canvas(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el}
 function grad(c,y1,y2,...colors){
  const g=c.createLinearGradient(0,y1,0,y2);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
 }
 function disk(c,X,Y,r,fill,ry=r){c.beginPath();c.ellipse(X,Y,r,ry,0,0,TAU);c.fillStyle=fill;c.fill()}
 function glow(c,X,Y,r,color){
  const g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g;c.fillRect(X-r,Y-r,r*2,r*2)
 }
 function shape(c,d,fill,stroke,w=1){
  const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
 }
 function rect(c,x,y,w,h,v){c.fillStyle=v;c.fillRect(x,y,w,h)}
 function sparkle(c,X,Y,r,fill='#fffbd3'){
  c.save();c.translate(Math.round(X),Math.round(Y));c.scale(r,r);
  shape(c,'M0 -1Q.12 -.15 .8 0Q.12 .15 0 1Q-.12 .15 -.8 0Q-.12 -.15 0 -1',fill);c.restore()
 }
 function noise(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
 function makeSeal(name){
  const tile=canvas(144,144),c=tile.getContext('2d');c.translate(72,72);
  c.lineJoin='round';c.lineCap='round';
  const ink='#3d2022',dark='#0f223e',yellow='#fff5ad',metal=grad(c,-58,51,'#fff79e','#db8425','#ffe888','#b15617','#ffe784'),
    gold=grad(c,-40,40,'#fffde2','#ffdf60','#f08a22','#ffcf51'),sky=grad(c,-40,40,'#caffff','#32eeea','#008194','#28ddcc');
  for(const [r,p] of [[66,ink],[62,metal],[57,'#813911'],[54,'#ffdf6a'],[51,dark],[47,grad(c,-48,42,'#071429','#183c60','#125173')]])disk(c,0,0,r,p);
  for(let k=0;k<32;k++){c.rotate(TAU/32);rect(c,-1,-62,2,5,'#722812aa');rect(c,0,-62,1,4,'#fffba977')}
  for(let k=0;k<4;k++){
   c.rotate(Math.PI/2);
   shape(c,'M-9 -58L0 -66L9 -58L0 -50Z',metal,ink,2);
   shape(c,'M-5 -58L0 -62L5 -58L0 -54Z','#12dec8','#76412d',1.5);
  }
  c.shadowColor='#140d29';c.shadowOffsetY=2;c.shadowBlur=1;
  if(name==='sun'){
   for(let j=0;j<12;j++){c.rotate(TAU/12);shape(c,'M-4 -31L0 -43L4 -31Z',gold,'#bf5413',1)}
   disk(c,0,0,29,'#9e4a12');disk(c,0,-1,26,gold);disk(c,0,0,20,grad(c,-23,20,'#ed4b19','#ffc327','#fb8120'));disk(c,0,0,7,'#ffe373');
   shape(c,'M-16 -9Q-11 -18 0 -18',null,'#fff7b3',4)
  }else if(name==='wave'){
   for(let j=-1;j<=1;j++){
    const b=j*18+1, n=j===0?36:29;
    const d='M-'+n+' '+b+' L-22 '+(b-6)+' L-11 '+b+' L0 '+(b-6)+' L11 '+b+' L22 '+(b-6)+' L'+n+' '+b;
    shape(c,d,null,'#081b30',12);shape(c,d,null,j===0?'#5affef':'#64deff',8);
    c.save();c.translate(0,-2);shape(c,d,null,'#ddfffc',2.6);c.restore()
   }
  }else{
   shape(c,'M-21 -5Q-29 19 -7 30H7Q27 18 20 -6Z',gold,ink,3);
   shape(c,'M-18 12Q-10 25 0 27Q13 24 18 8L11 1H-13Z','#fff4bd');
   for(const s of [1,-1]){
    c.save();c.scale(s,1);
    shape(c,'M12 -12Q6 2 14 18L25 26Q32 1 19 -11Z',sky,ink,2.5);
    shape(c,'M17 5L21 17M22 4L23 10',null,'#fff490',2.5);
    shape(c,'M2 30L4 25L10 25L12 30Z',gold,ink,2);c.restore()
   }
   shape(c,'M0 -29Q-12 -29 -24 -35L-21 -21C-34 -7 -15 10 0 6C18 10 34 -8 21 -21L24 -35Q13 -29 0 -29Z',gold,ink,3);
   for(const s of [-1,1]){
    disk(c,s*11,-11,11.5,'#fff7cd');disk(c,s*11,-10,8,dark);disk(c,s*11-2,-13,3,'#fffce6');
    shape(c,'M'+s*6+' 9L'+s*3+' 12L0 9',null,'#b76523',2.5)
   }
   shape(c,'M-5 -4L0 4L5 -4L0 -8Z','#ff8c1a','#984310',2);
   shape(c,'M-22 -32L0 -21L22 -32',null,'#fef5a1',3)
  }
  return tile
 }
 const seals={sun:makeSeal('sun'),wave:makeSeal('wave'),owl:makeSeal('owl')};
 function board(assets,map){
  const paper=canvas(1280,720),c=paper.getContext('2d'),tile=assets.atlas,rand=noise(412);
  const walls=(i,j)=>i<0||i>=W||j<0||j>=H||map[j*W+i]==='#';
  const crop=(sx,sy,sw,sh,dx,dy,dw,dh)=>c.drawImage(tile,sx,sy,sw,sh,dx,dy,dw,dh);
  const strip=(X,Y,width,h)=>{for(let u=0;u<width;u+=142){const t=Math.min(142,width-u);crop(627,1064,t/142*626,185,X+u,Y,t+.4,h)}};
  // Faint worn flagstones. Deep contact shadows under the front lip mark impassable walls.
  rect(c,0,0,1280,720,'#582d25');
  for(let j=0;j<6;j++)for(let i=0;i<9;i++)crop(0,0,626,626,30+i*156,66+j*134,156,134);
  rect(c,0,0,1280,720,'#77362e29');
  for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!walls(i,j)){
   const X=x(j*W+i)-42,Y=y(j*W+i)-38;
   for(let m=0;m<4;m++){
    if(!walls(i+[1,0,-1,0][m],j+[0,1,0,-1][m]))continue;
    c.save();c.translate(X+42,Y+38);c.rotate((m-1)*Math.PI/2);
    const h=m%2?38:42,w=m%2?42:38;
    rect(c,-w,h-24,w*2,30,grad(c,h-23,h+2,'#32172400','#65272233','#390e2077'));c.restore()
   }
   for(let p=0;p<6;p++){
    const u=X+rand()*82,v=Y+rand()*73;
    rect(c,u,v,1+rand()*3,2,'#83342448');rect(c,u,v+2,3,1,'#ffebb05c')
   }
  }
  c.save();c.shadowColor='#22081ecc';c.shadowOffsetY=7;c.shadowOffsetX=2;c.shadowBlur=11;
  c.beginPath();for(let j=-1;j<=H;j++)for(let i=-1;i<=W;i++)if(walls(i,j))c.rect(94+84*i,134+76*j-18,84,94);c.fillStyle='#260e16';c.fill();c.restore();
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   if(!walls(i,j))continue;
   const X=94+84*i,Y=134+76*j-18,under=walls(i,j+1),wide=walls(i-1,j)||walls(i+1,j);
   if(!under){
    crop(5+~~(rand()*300),760,276,225,X,Y+71,84,23);
    rect(c,X,Y+70,84,24,grad(c,Y+70,Y+95,'#401323ab','#55132065','#2c1021aa'));
    rect(c,X,Y+74,84,2,'#2b131c');rect(c,X,Y+92,84,2,'#38131e');
    if(!walls(i-1,j))rect(c,X,Y+70,3,24,'#341320');if(!walls(i+1,j))rect(c,X+81,Y+70,3,24,'#341320')
   }
   const t=~~(rand()*360),v=~~(rand()*340);
   crop(630+t,4+v,225,246,X,Y,84,76);
   rect(c,X,Y,84,76,'#36133473');
   rect(c,X,Y,84,76,grad(c,Y,Y+76,'#2a132539','#41192a22','#310e1e89'));
   c.strokeStyle='#210d1db8';c.lineWidth=2;c.strokeRect(X+1,Y+1,82,74);
   for(let k=0;k<4;k++){
    c.save();c.translate(X+42,Y+38);c.rotate(k*Math.PI/2);
    const open=!walls(i+[0,1,0,-1][k],j+[-1,0,1,0][k]),u=k%2?38:42,h=k%2?42:38;
    if(open){
     rect(c,-u,-h,u*2,3,'#361527');rect(c,-u+3,-h+3,u*2-6,5,k===0?'#efab54':'#ae613c');
     rect(c,-u+3,-h+3,u*2-6,2,k===0?'#ffdb7b':'#ed9856');
     rect(c,-u+6,-h+8,u*2-12,2,'#441926');rect(c,-u+6,-h+11,u*2-12,1,'#ffc4617a')
    }else rect(c,-u+8,-h+2,u*2-16,1,'#ffb97655');
    c.restore()
   }
   // Glazed lotus capstones at intervals, never on the path.
   if(!under&&(!wide||(!walls(i-1,j)&&j%4===1))){
    crop(627,655,211,188,X+18,Y+15,48,44);c.strokeStyle='#48202c';c.strokeRect(X+18,Y+15,48,44)
   }
  }
  for(const s of [0,1]){
   c.save();c.translate(1280*s,0);c.scale(s?-1:1,1);
   for(let i=0;i<6;i++)crop(4,632,290,615,0,i*122,94,122);
   rect(c,0,0,94,720,'#26143099');
   rect(c,81,0,13,720,'#32101f');rect(c,83,0,6,720,'#e49240');rect(c,85,0,2,720,'#ffdd7b');
   for(let j=0;j<5;j++){
    const Y=96+120*j;
    crop(635,629,199,228,16,Y+26,56,64);
    rect(c,10,Y+20,68,76,'#15072a5b')
   }
   c.restore()
  }
  for(let k=0;k<5;k++)crop(4,628,620,616,280*k,0,280,134);
  rect(c,0,0,1280,134,'#21112c94');
  strip(0,98,1280,18);rect(c,0,99,1280,17,'#220e22a1');
  rect(c,0,116,1280,19,grad(c,115,135,'#ffbf72','#ac603c','#67352a','#2f1120'));
  rect(c,0,648,1280,72,'#351326');
  for(let i=0;i<6;i++)crop(0,629,622,214,i*218,651,218,69);
  rect(c,0,651,1280,69,'#1c1029b0');rect(c,0,650,1280,3,'#ec9a50');strip(0,690,1280,27);
  // Gate recess is a miniature of the large door in the chamber.
  c.drawImage(assets.gate,234,0,1204,685,505,0,270,151);
  rect(c,501,0,5,128,'#492026');rect(c,774,0,5,128,'#492026');
  const shade=c.createRadialGradient(640,370,144,640,370,720);
  shade.addColorStop(0,'#54244116');shade.addColorStop(.68,'#2b113a1c');shade.addColorStop(1,'#150d2cb5');
  rect(c,0,0,1280,720,shade);
  return paper
 }


 function torch(c,X,Y,t,size=1,bronze){
  c.save();c.translate(X,Y);c.scale(size,size);
  const f=Math.sin(t*6+X)*.5+.5;
  c.globalCompositeOperation='screen';glow(c,0,-12,110,'#ff741074');glow(c,0,-22,54+6*f,'#ff9708dc');c.globalCompositeOperation='source-over';
  disk(c,0,14,23,'#190c2199',9);
  c.save();
  c.translate(0,-14);
  c.scale(.326,.326);c.translate(-159,-438);
  c.clip(new Path2D('M82 441Q156 422 237 441L234 454L226 457Q222 490 182 497L186 512H134L134 496Q102 489 96 458L83 454Z'));
  c.drawImage(bronze,77,424,163,92,77,424,163,92);
  c.restore();
  disk(c,0,10,12,'#2e1623',4);
  rect(c,-10,8,20,4,'#723526');rect(c,-8,9,16,2,'#f5b451');
  const a=5*Math.sin(t*5+X),b=8*Math.sin(t*7+Y);
  shape(c,'M-13 -9Q-23 -21 -9 -34Q-10 -26 -6 -27Q2 -34 '+a+' '+(-54+9*f)+' Q13 -40 9 -26Q15 -29 14 -35Q24 -22 13 -9Z',grad(c,-45,-10,'#ff5b08','#ffd640','#ffffb0'));
  shape(c,'M-9 -10Q-12 -17 -4 -23L-2 -19Q3 -22 '+b+' -37Q11 -23 9 -10Z','#ffffdf');
  rect(c,-20,-14,40,2,'#fff4a0');
  for(let i=0;i<4;i++){let h=(t*28+i*19+Y)%47;rect(c,Math.sin(Y+i*9+h*.14)*13,-28-h,2,3,'#fff9a4')}
  c.restore()
 }
 function room(c,assets,progress,t){
  const g=assets.gate;
  c.drawImage(g,0,0,1280,720);
  if(progress>0){
   // Recess behind two solid, independently sliding stone doors.
   c.save();c.scale(1280/1672,720/941);c.beginPath();c.rect(620,202,440,432);c.clip();
   if(assets.outdoor)c.drawImage(assets.outdoor,560,0,740,720,590,200,495,438);
   else rect(c,619,200,442,437,'#ffdb72');
   rect(c,620,202,440,432,grad(c,200,635,'#ffe39150','#ffeb897e','#fffbccdc'));
   const dx=222*progress;
   c.drawImage(g,620,202,218,432,620-dx,202,218,432);
   c.drawImage(g,838,202,222,432,838+dx,202,222,432);
   glow(c,838,420,340,'#fffec968');c.restore();
   c.save();c.globalCompositeOperation='screen';
   glow(c,643,394,400*progress,'#ffe2647f');
   shape(c,'M'+(642-165*progress)+' 483L'+(642+165*progress)+' 483L'+(642+305*progress)+' 721H'+(642-305*progress)+'Z',grad(c,483,725,'#ffffcbbe','#fff19917'));c.restore()
  }
  c.save();c.globalCompositeOperation='screen';
  for(const X of [125,1152])glow(c,X,313,124+8*Math.sin(5*t+X),'#ff861780');
  glow(c,641,76,113+10*Math.sin(t*2),'#ffe96c66');
  const rand=noise(31);
  for(let j=0;j<70;j++){
   const h=rand(),X=rand()*1280+10*Math.cos(t+h*21),Y=720-((rand()*720+t*(10+10*h))%720);
   c.globalAlpha=.48+.42*Math.sin(h*37+t*1.4);if(j%12===0)sparkle(c,X,Y,4);else rect(c,X,Y,1+2*h,1+2*h,'#fffab8')
  }
  c.restore()
 }
 function beacon(c,X,Y,name,time,done){
  if(done){
   disk(c,X,Y+6,20,'#3e292873',16);
   c.save();c.translate(X,Y+6);shape(c,'M-10 0l7 7 13 -15',null,'#fce58f',5);c.restore();return
  }
  const f=Math.sin(time*3+X);
  disk(c,X,Y+16,32,'#61232990',12);disk(c,X,Y+16,28,'#ffec7d',8);disk(c,X,Y+16,24,'#cf782f',6);
  glow(c,X,Y-5,59,'#fffc9bbf');
  c.drawImage(seals[name],X-34,Y-49+3*f,68,68);
  for(let j=0;j<3;j++){const p=time*1.7+j*TAU/3;sparkle(c,X+32*Math.sin(p),Y-16+Math.cos(p)*32,6+2*f)}
  c.save();c.translate(X,Y-58+3*f);
  shape(c,'M-11 -8L0 1L11 -8',null,'#552423',8);shape(c,'M-11 -8L0 1L11 -8',null,'#fffe9b',4);c.restore()
 }
 function foot(c,i,angle){
  c.save();c.translate(x(i),y(i)+4);c.rotate(angle);
  for(const s of [1,-1]){
   const X=s*5,Y=s*4;
   disk(c,X,Y,4,'#863e27aa',5);disk(c,X,Y+6,3,'#863e27aa',2)
  }
  c.restore()
 }
 return {canvas,disk,rect,shape,glow,sparkle,seals,torch,room,board,foot,beacon}
})();

