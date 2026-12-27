'use strict';
// All attachment points and silhouettes are in the original 1344 x 1170 camel atlas.
// A limb has its own two hinges, outline, coat highlights, ankle and split toes.
const CamelPose=(()=>{
 const sx=camel.width/1344, sy=camel.height/1170;
 const pivot=[172/sx,136/sy], travel=73/sy;
 const blend=(a,b,t)=>a+(b-a)*t;
 const ease=t=>(t=clip(t,0,1),t*t*(3-2*t));
 const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
 const angle=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
 const body=new Path2D('M0 0H1344V810H1164L1134 690L1133 551L1113 633Q1103 684 1045 690Q987 692 956 612L922 636L885 656L854 670L830 711H655L626 659Q598 703 521 668L507 650L469 642L438 619L419 607L381 602H0Z');
 const sockets=new Path2D('M431 590L550 589L534 688Q472 679 431 618ZM849 662L891 594L984 582L984 690Q917 707 857 669Z');
 const shoulder=new Path2D('M627 657Q613 680 574 683');
 function limb(front,far,root,knee,ankle,thigh,shin,paw,ground,crease){
  return {front,far,root,knee,ankle,thigh:new Path2D(thigh),shin:new Path2D(shin),paw:new Path2D(paw),crease:new Path2D(crease),
    top:dist(root,knee),bottom:dist(knee,ankle),ground}
 }
 // Start each mask inside the adjacent bone. This keeps the connection covered
 // as the wrist swings forward or the hock swings back, without changing the fur.
 const legs=[
  limb(true,true,[462,662],[463,827],[435,1004],
   'M394 599L420 601L440 615L475 638L512 647L524 674L517 731L527 794L515 844L491 857Q461 887 430 856L396 828Z',
   'M417 842Q459 783 507 840L510 897L481 1007Q450 1053 386 1008Z',
   'M317 1003L396 982Q438 956 489 988L485 1128H317Z',1095,'M494 850Q469 891 432 857'),
  limb(false,true,[915,658],[949,823],[907,1002],
   'M860 673Q893 638 952 636L976 671L978 725L1012 808L976 845Q946 889 911 848L898 838L887 751Z',
   'M893 842Q947 790 999 837L1004 909L963 1013Q911 1047 850 1016Z',
   'M804 1000L860 978Q931 957 951 988L963 1110H791Z',1091,'M977 841Q946 889 914 851'),
  limb(true,false,[572,638],[589,830],[596,1006],
   'M500 620Q559 583 626 618L630 659L636 759L652 828L615 864Q590 893 558 862L534 823L531 733L523 673L506 650Z',
   'M536 840Q585 787 647 839L653 1012Q598 1044 548 1011Z',
   'M502 1004L557 986Q592 962 640 983L671 1119H488Z',1108,'M618 860Q590 894 561 863'),
  limb(false,false,[1037,635],[1092,824],[1098,1009],
   'M964 624Q1009 590 1116 608L1118 679L1157 801L1126 851Q1097 894 1061 858L1003 777L984 689L971 667Z',
   'M1030 840Q1075 793 1150 825L1160 1018Q1100 1049 1041 1025Z',
   'M1006 1006L1067 981Q1107 967 1145 986L1166 1120H997Z',1104,'M1126 851Q1097 894 1061 858')
 ];
 // Same contact points as camelShadow in the plaza, in atlas display pixels.
 const contact=[[88,236],[192,235],[126,239],[234,238]];
 function solve(l,rot,drop){
  const [cx,cy]=pivot,dx=l.root[0]-cx,dy=l.root[1]-cy;
  const root=[cx+dx*Math.cos(rot)-dy*Math.sin(rot),cy+drop+dx*Math.sin(rot)+dy*Math.cos(rot)];
  const fall=root[1]-l.root[1],q=clip(fall/travel,0,1),fold=ease(fall/31);
  const sign=l.front?-1:1;
  // Knees move down first, then settle just above the ground. The toes
  // stay planted during weight transfer and tuck under at the end.
  const ky=l.knee[1]+fall*blend(.485,(l.ground-48-l.knee[1])/travel,q);
  const ay=l.ankle[1]+3*ease((q-.52)/.48);
  const upper=Math.sqrt(Math.max(0,l.top*l.top-(ky-root[1])**2));
  const lower=Math.sqrt(Math.max(0,l.bottom*l.bottom-(ay-ky)**2));
  const fromHip=root[0]+sign*upper,ax=blend(l.ankle[0],fromHip-sign*lower,ease((q-.21)/.79));
  const kx=blend(l.knee[0]+(root[0]-l.root[0])*.5,(fromHip+ax+sign*lower)/2,fold);
  return {l,root,knee:[kx,ky],ankle:[ax,ay],q}
 }
 function stamp(mask){
  ctx.save();ctx.clip(mask);ctx.drawImage(animal,0,0);ctx.restore()
 }
 function bone(mask,a,b,start,end,l,q){
  ctx.save();ctx.translate(...start);ctx.rotate(angle(start,end));
  ctx.scale(dist(start,end)/dist(a,b),1);ctx.rotate(-angle(a,b));ctx.translate(-a[0],-a[1]);
  if(l){
   ctx.save();ctx.globalAlpha=ease(q*7);ctx.strokeStyle='#432125';ctx.lineWidth=10;ctx.stroke(l.crease);ctx.restore()
  }
  stamp(mask);ctx.restore()
 }
 function paintLeg({l,root,knee,ankle,q}){
  ctx.save();ctx.translate(...ankle);ctx.rotate(.045*q);ctx.translate(-l.ankle[0],-l.ankle[1]);
  stamp(l.paw);ctx.restore();
  bone(l.shin,l.knee,l.ankle,knee,ankle);
  bone(l.thigh,l.root,l.knee,root,knee,l,q)
 }
 function draw(f,r,drawRider){
  const drop=travel*(f+r)*.5,rot=Math.atan2(73*(r-f),108);
  const poses=legs.map(l=>solve(l,rot,drop));
  shadow(172,239,113+f*8,14,'#76382b26');shadow(167,239,93,10+f*5,'#7033322e');
  for(const [i,{l,ankle,knee,q}] of poses.entries()){
   const x=contact[i][0]+(ankle[0]-l.ankle[0])*sx,y=contact[i][1];
   shadow(x+7,y,22,5,'#86372340');shadow(x,y,14,3.5,'#58253566');
   if(q>.56){
    ctx.save();ctx.globalAlpha*=ease((q-.56)/.44);
    shadow(knee[0]*sx,y,27,4,'#75392146');ctx.restore()
   }
  }
  ctx.save();
  if(!f&&!r)ctx.drawImage(animal,0,0,camel.width,camel.height);
  else{
   ctx.scale(sx,sy);
   const turn=()=>{
    ctx.translate(pivot[0],pivot[1]+drop);ctx.rotate(rot);ctx.translate(-pivot[0],-pivot[1])
   };
   ctx.save();turn();stamp(sockets);ctx.restore();
   for(const l of poses)paintLeg(l);
   turn();
   ctx.save();ctx.strokeStyle='#472520';ctx.globalAlpha=ease(f*4);ctx.lineWidth=10;ctx.stroke(shoulder);ctx.restore();
   stamp(body);
   ctx.scale(1/sx,1/sy)
  }
  drawRider(rot);
  ctx.restore()
 }
 return {draw}
})();
