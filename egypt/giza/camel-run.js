'use strict';
// The same rear artwork supplies the standing pose and all four moving limbs.
// Positions below are attachment points in the 1024 x 1536 illustration.
const CamelRun=(()=>{
 const {sin,cos,PI,hypot,sqrt,atan2}=Math, tau=PI*2, c=ctx;
 const ease=x=>(x=clip(x,0,1),x*x*(3-2*x));
 const mix=(x,y,t)=>x+(y-x)*t, wrap=x=>x-Math.floor(x);
 const cycles=t=>t*10.8/tau;
 const step=t=>Math.floor(2*cycles(t));
 const stance=.375, cx=508, cy=866;
 const body=new Path2D('M185 305H470V412L505 417L554 410L577 399L599 396L589 348L607 331L633 322H672V366H807V962H706L668 974L620 998L578 986L550 985L528 949L488 949L465 985L444 987L410 997L334 977H185Z');
 const head=new Path2D('M475 0H814V319L747 380H673L672 338L655 325L612 325L592 338L592 362L603 391L587 401L562 416L490 423Z');
 const tail=new Path2D('M487 897L531 897L531 943L540 980L566 1049L549 1108L544 1160H467L465 1073L453 1058L469 1029L462 989L488 943Z');
 function limb(sign,front,root,knee,ankle,base,thigh,shin,foot){
  return {sign,front,root,knee,ankle,base,thigh:new Path2D(thigh),shin:new Path2D(shin),foot:new Path2D(foot)}
 }
 const legs=[
  limb(-1,true,[438,969],[429,1127],[429,1258],1335,
   'M437 969H460L460 1027L450 1052L459 1090L465 1138L425 1150Z',
   'M426 1111H465L468 1261H426Z',
   'M400 1242L470 1240L481 1341H395L391 1320L391 1300Z'),
  limb(1,true,[578,969],[586,1127],[586,1258],1335,
   'M579 969H552L560 991L563 1041L564 1076L551 1120L553 1138L590 1150Z',
   'M589 1111H549L543 1261H589Z',
   'M552 1242H616L623 1300L623 1318L620 1341H537Z'),
  limb(-1,false,[383,937],[371,1174],[362,1390],1504,
   'M291 899L466 922L446 979L431 1027L405 1093L403 1125H326Z',
   'M319 1206H411L396 1248L389 1284V1328L396 1350H302Z',
   'M306 1342H418L435 1522H283Z'),
  limb(1,false,[633,937],[643,1174],[650,1390],1504,
   'M723 899L551 922L575 978L589 1023L611 1088L612 1126H690Z',
   'M606 1206H705L717 1350H618L624 1327V1288L617 1251Z',
   'M592 1342H708L725 1523H575Z')
 ];
 const hocks=[
  new Path2D('M320 1107H404L403 1125L415 1151L417 1196L405 1224H311Z'),
  new Path2D('M611 1107H708V1224H607L597 1196L600 1154L613 1124Z')
 ];
 // In the original view one edge of each foreleg is hidden by a hind
 // leg. Reflect only the visible inner coat across the foreleg's axis.
 const mirrors=new Map([
  [legs[0].thigh,[438,969,426,1150]],[legs[0].shin,[427,1111,427,1261]],
  [legs[1].thigh,[578,969,589,1150]],[legs[1].shin,[588,1111,588,1261]]
 ]);
 // Clip once at native resolution. The frame loop only transforms small
 // cached pieces, even on devices without hardware acceleration.
 const cache=new Map();
 function prepare(im){
  if(cache.has(body))return;
  function piece(path,left,top,width,height){
   const tile=document.createElement('canvas');
   tile.width=width;tile.height=height;
   const g=tile.getContext('2d');g.translate(-left,-top);
   if(mirrors.has(path)){
    const [x,y,u,v]=mirrors.get(path);
    g.save();g.translate(x,y);g.rotate(-2*atan2(u-x,v-y));g.scale(-1,1);g.translate(-x,-y);
    g.clip(path);g.drawImage(im,0,0);g.restore()
   }
   g.clip(path);g.drawImage(im,0,0);
   cache.set(path,{tile,left,top})
  }
  for(const l of legs){
   const x=l.knee[0]-105;
   piece(l.thigh,x,892,210,264);piece(l.shin,x,1103,210,260);
   piece(l.foot,x,1230,210,298)
  }
  piece(hocks[0],305,1100,120,130);piece(hocks[1],590,1100,124,130);
  piece(head,461,0,359,435);piece(tail,440,885,145,282);piece(body,181,296,638,714)
 }
 function stamp(path){
  const {tile,left,top}=cache.get(path);c.drawImage(tile,left,top)
 }
 function turn(x,y,angle){
  c.translate(x,y);c.rotate(angle);c.translate(-x,-y)
 }
 function motion(time,lean,jolt,idle){
  const t=idle?0:cycles(time),phase=t*tau,w=idle?0:ease(t/.42);
  // Camel pace: support changes from side to side. The saddle compresses
  // after impact and rebounds before that side leaves the ground.
  const load=cos(phase-1.09);
  const x=w*(-14*load+3*sin(phase*2-.36))+lean*14;
  const y=w*(16*cos(phase*2-2.15)+3*cos(phase*4-2.95)-5)+jolt*18;
  const roll=w*(-.028*load)+lean*.065;
  return {t,phase,w,x,y,roll,lean}
 }
 function socket([x,y],m){
  return [cx+m.x+(x-cx)*cos(m.roll)-(y-cy)*sin(m.roll),cy+m.y+(x-cx)*sin(m.roll)+(y-cy)*cos(m.roll)]
 }
 function solve(l,m){
  const {front,sign,base,ankle,knee}=l,{w,t,lean}=m;
  const hip=socket(l.root,m),u=wrap(t-(sign>0?.5:0)-(front?.089:0));
  // Forward reach, support, toe-off and recovery. The two ends of the
  // cycle have the same velocity. Forefeet touch a little after hindfeet.
  const swing=clip((u-stance)/(1-stance),0,1),lift=sin(PI*swing)**2;
  const travel=(2*u/stance-1-2*ease(swing)/stance);
  const z=travel*(front?105:154)*w, rise=lift*(front?84:126)*w;
  const depth=front?.285:.316,ground=base+depth*z;
  const rollOff=ease(swing/.35)*(1-ease((swing-.38)/.5))*w;
  const scale=1+z*.00034, pad=scale*(1-.235*rollOff);
  const arc=(front?7:23)*lift*(1+.33*sin(tau*swing));
  const fx=ankle[0]+sign*(5.8*travel+arc)*w+lean*(24*lift*w-5);
  const fy=ground-rise;
  const joint=[fx,fy-(base-ankle[1])*pad];
  // Solve the two links in the sagittal plane. Project the bent joint
  // toward the camera at the hock, away from it at the front knee.
  const upper=front?170:249,lower=front?145:237;
  const dy=joint[1]-hip[1]-depth*z, d=hypot(dy,z);
  const a=(d*d+upper*upper-lower*lower)/(2*d), b=sqrt(Math.max(0,upper*upper-a*a))*(front?-1:1);
  const by=hip[1]+(a*dy-b*z+depth*(a*z+b*dy))/d;
  const bx=knee[0]+(hip[0]-l.root[0])*.63+(fx-ankle[0])*.3+sign*w*(front?-6:9)*lift;
  // Share foreshortening between the links so a raised foot cannot
  // hide the hock in the small, rear-facing game sprite.
  const middle=mix(hip[1],joint[1],front?.54:.51);
  const bend=[bx,mix(knee[1],mix(middle,by,front?.46:.27),w)];
  return {l,hip,bend,joint,scale,pad,ground,rise,u,rollOff,fx,fy}
 }
 function link(mask,a,b,p,q,width){
  const theta=atan2(q[1]-p[1],q[0]-p[0]);
  c.save();c.translate(...p);c.rotate(theta);
  c.scale(hypot(q[1]-p[1],q[0]-p[0])/hypot(b[1]-a[1],b[0]-a[0]),width);
  c.rotate(-atan2(b[1]-a[1],b[0]-a[0]));c.translate(-a[0],-a[1]);
  stamp(mask);c.restore()
 }
 function drawLeg({l,hip,bend,joint,scale,pad,rollOff}){
  const {knee,ankle,root,sign}=l;
  c.save();c.translate(...joint);c.rotate(-sign*.092*rollOff);c.scale(scale,pad);c.translate(-ankle[0],-ankle[1]);
  stamp(l.foot);c.restore();
  if(l.front){
   link(l.shin,knee,ankle,bend,joint,scale);
   link(l.thigh,root,knee,hip,bend,1)
  }else{
   // The hock and the padded foot retain their own contours while
   // only the lengths visible above and below them change in perspective.
   const point=([x,y],d)=>[x,y+d];
   link(l.shin,point(knee,39),point(ankle,-44),point(bend,39),point(joint,-44*pad),scale);
   link(l.thigh,root,point(knee,-57),hip,point(bend,-57),1);
   c.save();c.translate(...bend);c.rotate(sign*rollOff*.034);c.translate(-knee[0],-knee[1]);
   stamp(hocks[sign<0?0:1]);c.restore()
  }
 }
 function contact(p,m){
  const {l,fx,ground,rise,u}=p;
  c.save();c.globalAlpha=1-.86*clip(rise/107,0,1);
  shadow(fx+4,ground,l.front?56:74,l.front?12:15,'#7b422763');
  shadow(fx,ground-3,l.front?38:55,9,'#54261970');c.restore();
  if(!m.w||l.front||m.t<stance)return;
  // A small fan of grains comes from the foot that just pushed off.
  const age=wrap(u-stance);
  if(age>.54||age>m.t-stance)return;
  c.save();
  for(let i=0;i<8;i++){
   const a=(age-i*.008)/(.30+.21*(i%3)/2);
   if(a<=0||a>=1)continue;
   const x=l.ankle[0]+l.sign*(5+(i-3)*10+a*(74+95*sin(i*61)));
   const y=l.base+42+225*a-(83+45*cos(i*53))*sin(a*PI);
   const r=12+(i%4)*4;
   c.globalAlpha=.8*m.w*(1-a*a);
   c.fillStyle=['#fff0b2','#eea552','#fff3cb'][i%3];c.fillRect(x,y,r,r*.79)
  }
  c.restore()
 }
 function draw(x,y,height,time,lean,jolt,idle,rider){
  const m=motion(time,lean,jolt,idle),{phase,w}=m,poses=legs.map(l=>solve(l,m));
  c.save();c.translate(x,y);c.scale(height/1500,height/1500);c.translate(-cx,-1504);
  c.lineJoin='round';c.lineCap='round';
  for(const p of poses)contact(p,m);
  for(const p of poses)drawLeg(p);
  c.translate(m.x,m.y);turn(cx,cy,m.roll);
  c.save();turn(548,409,.14+w*.027*sin(phase*2-.74)+lean*.032);
  stamp(head);c.restore();
  c.save();turn(509,901,w*.19*sin(phase-.62)+lean*.18);
  stamp(tail);c.restore();
  stamp(body);
  if(rider)rider(m);
  c.restore()
 }
 return {prepare,draw,step}
})();
