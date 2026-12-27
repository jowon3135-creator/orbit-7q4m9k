'use strict';
// Pose the front and rear leg pairs separately, with the feet planted on the sand.
const Rider=(()=>{
 const pi=Math.PI, sin=Math.sin, cos=Math.cos, mix=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>(t=clip(t,0,1),t*t*(3-2*t));
 const ramp=(t,a,b)=>smooth((t-a)/(b-a));
 const shoeEdge='#251d2a';
 // Render clothes, hands and head together at the traveller's native pixel
 // density. This keeps the seams and outlines consistent as the camera zooms.
 const sheet=document.createElement('canvas');
 sheet.width=160;sheet.height=184;
 const c=sheet.getContext('2d');
 function figure(x,y,z,paint){
  c.clearRect(0,0,sheet.width,sheet.height);
  c.save();c.translate(80,116);c.scale(1/z,1/z);c.translate(-x,-y);
  c.lineCap='round';c.lineJoin='round';paint();c.restore();
  ctx.drawImage(sheet,x-80*z,y-116*z,160*z,184*z)
 }
 function part(px,py,angle,fn){c.save();c.translate(px,py);c.rotate(angle);fn();c.restore()}
 function oval(x,y,rx,ry,col,stroke,sw=1.8){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,pi*2);c.fillStyle=col;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke()}
 }
 function path(d,col,stroke,sw=1.8){
  const p=new Path2D(d);if(col){c.fillStyle=col;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke(p)}
 }
 function segment(a,b,r,s,color,border,thick=1.9){
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  part(a.x,a.y,Math.atan2(dy,dx),()=>{
   c.beginPath();c.moveTo(0,-r);c.lineTo(d,-s);c.arc(d,0,s,-pi/2,pi/2);
   c.lineTo(0,r);c.arc(0,0,r,pi/2,pi*1.5);c.closePath();
   if(border){c.lineWidth=thick*2;c.strokeStyle=border;c.stroke()}
   c.fillStyle=color;c.fill()
  })
 }
 // Use the walking sheet's drawing grid and the same hems, socks and shoes
 // as the corresponding character on foot. The hip is the local origin.
 function profileLeg(k,h,x,y,pitch,far){
  TravelerGait.seated(c,far,({shin,denim,boot,twill})=>{
   if(!girl){
    shin(k,h,x,y,'side',pitch,.98);
    // The shorts end above the kneecap even with the thigh raised.
    const u=k-1,v=h-1;
    denim(
     `M-9 -4 L14 -5 Q${k+5} ${h-11} ${u+8} ${v-4} L${u+6} ${v} Q${u-1} ${v+1} ${u-6} ${v+7} L${u-9} ${v+5} Q-9 14 -10 8Z`,
     `M-10 -7L17 -3L16 0L4 3L-4 2L-4 6L${u-4} ${v+2}L${u+1} ${v+9}H-12Z`,
     `M${u-8} ${v+5}Q${u-2} ${v-2} ${u+7} ${v-2}`,
     'M-9 6L3 8L-1 6L8 7L6 11L-3 12Z',
     `M3 4L${u+3} ${v-6}L${u+5} ${v-4}L12 6Z`,'M-6 3L-5 6L0 7');
   }else{
    boot(x,y,'side',pitch);
    const hem=y-3;
    twill(
     `M-6 -5H19L${k+6} ${h-9} Q${k+12} ${h-6} ${k+9} ${h+2}L${k+7} ${h+6}L${k+8} ${h+8}L${x+9} ${hem-5}L${x+8} ${hem-1}Q${x+2} ${hem+3} ${x-8} ${hem}L${x-9} ${hem-5}L${x-8} ${hem-7}L${x-9} ${hem-10}L${x-7} ${hem-12}Q-4 15 -6 9Z`,
     `M-6 -5L20 -4L17 0H-1L0 9L${k-3} ${h+2}L${k-1} ${h+6}L${k-6} ${h+7}L${x-4} ${hem-5}L${x+3} ${hem-4}L${x-5} ${hem+2}H-10Z`,
     `M${k} ${h-6}L${k+6} ${h-6}L${k+7} ${h-2}L${k+3} ${h+2}L${k} ${h+1}ZM${k+4} ${h+7}L${k+6} ${h+9}L${x+4} ${hem-5}L${x+1} ${hem-6}Z`,
     `M${k+1} ${h+5}l5 1 2 -2M${k-9} ${h+6}l5 -1M${x-8} ${hem-7}l4 2`,
     `M${x-8} ${hem-3}q8 3 16 -1`,far?null:[k*.42+3,7,16-h*1.35,.94]);
   }
  })
 }
 function sideKid(phase,brace,settle){
  const up=ramp(phase,.1,.8),rise=sin(up*pi),over=ramp(phase,.25,.91);
  const hip={x:mix(192,172,up),y:mix(122,52,up)-rise*14+settle};
  figure(hip.x,hip.y,.9,()=>{
  const bend=mix(-.12,0,up)+brace-.09*rise;
  part(hip.x,hip.y,0,()=>{
   c.scale(-.9,.9);
   // The trailing leg folds first, then passes behind the rucksack and
   // saddle. Rotate the hip, knee and boot together during the swing.
   if(over<.79){
    const arc=ramp(over,.06,.79),fold=sin(pi*arc),away=ramp(over,.42,.79);
    // The back edge of the saddle hides the foot as it reaches the far side.
    c.save();
    const edge=51-58*ramp(over,.50,.79);
    c.beginPath();c.rect(-65,-60,130,60+edge);c.clip();
    part(0,0,.05+1.25*arc,()=>{
     profileLeg(4-2*fold,18-10*away,2-5*fold-10*away,37-7*fold-26*away,4*fold+4*arc,true)
    });c.restore()
   }
   const knee=5+16*up+5*rise,h=19-9*up-4*rise;
   profileLeg(knee,h,knee-3-3*up-7*rise,h+19+2*up,-3*rise+7*up,false)
  });
  part(hip.x,hip.y,bend,()=>{
   c.scale(-1,1);
   c.drawImage(hero,0,(girl?7:2)*160,140,girl?107:110,-63,-93.6,126,(girl?107:110)*.9)
  });
  const a={x:hip.x+24*sin(bend),y:hip.y-24*cos(bend)};
  const reach=ramp(phase,.03,.35);
  // The child uses the lower strap first and slides the hand up onto the wooden grip.
  const hand={x:mix(a.x-17,Math.max(139,a.x-34),reach),y:mix(a.y+8,Math.max(37,a.y-10),reach)};
  const elbow={x:mix(a.x,hand.x,.4)+2,y:mix(a.y,hand.y,.5)+10};
  const cloth=girl?'#209b9d':'#ffbd21';
  segment(a,elbow,7.4,6,cloth,shoeEdge,1.6);segment(elbow,hand,6.3,4.5,cloth,shoeEdge,1.6);
  oval(elbow.x,elbow.y,6.3,6.2,cloth);
  segment({x:elbow.x+1,y:elbow.y+3},{x:hand.x,y:hand.y+2},2.7,2,girl?'#147579':'#da7d17');
  segment({x:a.x-1,y:a.y-3},{x:elbow.x-2,y:elbow.y-3},2.5,1.6,girl?'#6ce1d5':'#ffe574');
  segment({x:elbow.x,y:elbow.y-3},{x:hand.x,y:hand.y-3},1.8,1.5,girl?'#53d9cc':'#ffeb83');
  oval(hand.x,hand.y,5.8,5.1,'#ffcb93',shoeEdge,1.6)
  });
 }
 function side(atX,floor,zoom,t,reverse=false){
  // Kinematics are reversible, so the same fixed handles and foot contacts hold on descent.
  const c=ctx;
  const pose=reverse?5.35-t:t;
  const f=ramp(pose,.08,1.19)-ramp(pose,4.04,5.13);
  const r=ramp(pose,.51,1.54)-ramp(pose,3.55,4.66);
  const kid=pose<1.94?-1:ramp(pose,1.94,3.35);
  c.save();c.translate(atX,floor);c.scale(zoom,zoom);c.translate(-164,-238);
  c.lineCap='round';c.lineJoin='round';
  CamelPose.draw(f,r,rot=>{
   if(kid>=0)sideKid(kid,-rot*.73+.025*sin(pose*3),.6*sin(pose*5))
  });
  if(kid<0){
   const u=ramp(pose,.08,1.74),step=pose>.08&&pose<1.66;
   c.save();c.translate(mix(27,192,u),mix(280,243,u));shadow(0,0,36,8,'#71383144');
   if(pose>1.72)c.scale(-1,1);
   gait.paint(c,hero,girl,pose>1.64&&pose<1.72?0:2,u*166,step,126,144,3);c.restore();
  }
  c.restore()
 }
 function backLeg(sign,w,phase){
  // The thighs follow the saddle. Only the free ankle is delayed a
  // little by each stride. Mirror both cuffs in the same local frame.
  part(510,491,0,()=>{
   c.scale(4.95*sign,4.95);
   const swing=sign*w*sin(phase-.6),x=41+.8*swing,y=27+swing*1.35+w*cos(2*phase-3.45);
   TravelerGait.seated(c,false,({shin,denim,boot,twill})=>{
    if(!girl){
     shin(35,10,x,y,'flatBack',-7-4*swing);
     denim('M6 -6Q17 -8 26 -5L34 -2Q40 1 42 7L39 9Q32 8 27 15L21 13L9 12Z',
      'M7 -7L25 -4L23 1L16 2L18 7L31 9L28 17H4Z',
      'M26 13Q30 6 41 6','M16 3L25 6L22 7L26 10L16 8Z','M24 -3L32 0L34 3L26 2Z','M24 -1L30 1');
    }else{
     boot(x,y,'flatBack',-7-4*swing);
     twill(
      `M7 -7Q21 -8 33 -2Q42 1 44 9L45 12L45 15L${x+8} ${y-8}L${x+7} ${y-6}L${x+8} ${y-4}Q${x+2} ${y+1} ${x-8} ${y-2}L30 19L30 17L26 14L17 13L8 11Z`,
      `M7 -8H22L20 3L25 9L34 12L34 16L37 19L35 21L${x+7} ${y-5}L${x+5} ${y+2}H6Z`,
      'M23 0L29 -1L38 3L36 7L25 5ZM39 13L43 13L46 18L42 18Z','M27 14L30 12L33 13M31 18L34 17M40 14L45 14',
      `M${x-9} ${y-6}Q${x} ${y-4} ${x+7} ${y-8}`,[36,6,-18,.90]);
    }
   })
  })
 }
 function rear(atX,atY,h,time,lean,jolt,idle){
  CamelRun.draw(atX,atY,h,time,lean,jolt,idle,({w,phase,roll})=>{
   figure(510,491,4.95,()=>{
   c.translate(0, w*(7*cos(2*phase-3.1)-5*cos(2*phase-2.15)));
   backLeg(-1,w,phase);backLeg(1,w,phase);
   part(510,491,0,()=>{
    c.scale(4.95,4.95);
    path('M-20 -5H20L22 10Q17 14 5 14L0 13L-5 14Q-17 14 -22 10Z',girl?'#ffebd1':'#454b70');
    path('M-22 10Q-17 14 -5 14L0 13L5 14Q17 14 22 10L19 8L0 9L-19 8Z',girl?'#eec6a4':'#363956');
    path('M-22 12Q-15 16 0 14Q15 16 22 12',null,'#231b26',2);
    path('M0 0V12M-15 4L-13 8L-6 9M15 4L13 8L6 9',null,girl?'#d39a78':'#303553',1.2)
   });
   part(510,491,lean*.058-roll*.43+w*.012*sin(phase-1.1),()=>{
    c.scale(4.95,4.95);
    c.drawImage(hero,0,(girl?9:4)*160+2,140,girl?104:109,-70,-107,140,girl?104:109)
   });
   });
  });
 }
 return {side,rear,ramp,mix}
})();
