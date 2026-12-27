'use strict';
// Local camera coordinates for the oven and the rolling press.
const CairoTools=(()=>{
 const tau=Math.PI*2, clamp=n=>Math.min(1,Math.max(0,n)),ease=t=>(1-Math.cos(Math.PI*clamp(t)))/2;
 function oval(c,x,y,a,b,ink,stroke,w=1){
  c.beginPath();c.ellipse(x,y,a,b,0,0,tau);
  if(ink){c.fillStyle=ink;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 }
 function grad(c,x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
 }
 function line(c,x,y,u,v,color,w){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function path(c,d,fill,edge,w=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
 }
 function setup(node,w,h){
  node.width=w*1.5;node.height=h*1.5;
  const c=node.getContext('2d',{alpha:false});
  c.scale(1.5,1.5);c.lineJoin='round';c.lineCap='round';
  return c
 }
 // The peel, handle, bread and contact shadow travel in the same frame.
 function oven(canvas,images){
  const c=setup(canvas,750,375),[hearth,peel,dough,puff,bread]=images;
  return (depth,progress,clock)=>{
   c.drawImage(hearth,0,0,750,375);
   c.save();
   const size=1.18-.48*depth, center=322-72*depth;
   c.translate(375,center);
   c.scale(size,size);c.translate(-375,-273);
   c.shadowColor='#340c04dc';c.shadowBlur=15;c.shadowOffsetY=6;
   oval(c,375,294,159,38,'#451707b0');
   c.shadowBlur=0;c.shadowOffsetY=0;
   c.drawImage(peel,109,216,532,324);
   const rise=ease((progress-.12)/.52),toast=ease((progress-.57)/.4);
   oval(c,375,270,129,32,'#59220bb0');
   const h=70+97*rise,w=257-13*rise;
   function layer(img,alpha){
    if(alpha<=0)return;
    c.globalAlpha=alpha;c.drawImage(img,375-w/2,298-h,w,h)
   }
   if(rise<1)layer(dough,1);
   layer(puff,rise);layer(bread,toast);
   c.globalAlpha=1;
   if(rise>.4&&!encounter.reduced.matches){
    for(let i=0;i<3;i++){
     const f=(clock/1100+i/3)%1;
     c.globalAlpha=.55*Math.sin(f*Math.PI);
     c.save();c.translate(339+34*i,312-h-70*f);c.scale(.75+f,.7+f);
     path(c,'M0 0Q-12 -9 0 -19T1 -42',null,'#ffefc9',2.8);c.restore()
    }
   }
   c.restore()
  }
 }
 // Rollers turn in opposite directions. The thin ribs on each drum follow
 // its cylindrical surface, so the spacing compresses at the tangent.
 function rollers(c,angle){
  for(let j=0;j<2;j++){
   const y=j?191:112,l=j?87:97,r=j?217:227;
   c.save();c.beginPath();c.roundRect(l,y-31,r-l,63,12);c.clip();
   const t=j?-angle:angle;
   for(let i=0;i<14;i++){
    const phase=t+i*tau/14;
    if(Math.cos(phase)<=0)continue;
    const v=y+34*Math.sin(phase),w=Math.cos(phase);
    line(c,l,v,r,v+1,'#40283877',3*w);
    line(c,l,v+1.7,r,v+2.7,'#fffdf099',1.7*w)
   }
   c.restore()
  }
 }
 // A pivoted flywheel is projected in its side plane. The shaft on its
 // crank pin points toward the viewer as the pin completes a full turn.
 function flywheel(c,angle){
  c.save();c.translate(347,159);c.transform(.54,-.024,-.076,1,0,0);
  const red=grad(c,0,-112,0,112,['#ff8d46','#f13820','#810d11','#bd1d13','#6e1719']);
  for(let n=5;n>=0;n--){
   c.save();c.translate(-5*n,-1*n);
   oval(c,0,0,102,102,null,n===5?'#341b11':n?'#991d1c':'#3d1517',n===5?26:23);
   if(n>0)oval(c,0,0,103,103,null,grad(c,0,-112,0,112,['#f55e34','#d63121','#761417','#551414']),16);
   c.restore()
  }
  for(let i=0;i<6;i++){
   const a=angle+i*tau/6,dx=95*Math.cos(a),dy=95*Math.sin(a);
   line(c,-8,0,dx-7,dy,'#4b161a',22);line(c,-7,0,dx-7,dy,'#9b1715',17);
   line(c,0,0,dx,dy,'#53101a',21);line(c,0,0,dx,dy,red,16);
   line(c,0,-5,dx,dy-5,'#ff855088',3)
  }
  oval(c,0,0,102,102,null,'#521311',24);oval(c,0,0,102,102,null,red,18);
  oval(c,0,0,110,110,null,'#ffce7b',2);oval(c,0,0,94,94,null,'#ff7d44',2);
  for(let i=0;i<3;i++){
   c.beginPath();c.arc(0,0,104,3.4+i*.43,3.68+i*.43);c.strokeStyle='#ffd2a6';c.lineWidth=3;c.stroke()
  }
  for(let i=0;i<6;i++)oval(c,97*Math.cos(angle+i*tau/6),97*Math.sin(angle+i*tau/6),4,4,'#ffca70','#922418',2);
  oval(c,0,0,26,26,'#d52f18','#501917',4);
  oval(c,6,0,22,22,'#ec8619','#68270b',3);oval(c,10,0,15,15,'#ffd141','#663114',3);oval(c,14,0,8,9,'#ab4c0e','#ffe385',2);
  c.restore();
  const a=angle+.77,x=347+50.3*Math.cos(a)-7*Math.sin(a),y=159+93*Math.sin(a);
  c.save();c.translate(x,y);c.rotate(.058);
  line(c,0,0,20,0,'#341918',30);line(c,0,0,20,0,'#ffb928',23);
  oval(c,17,0,9,16,'#84390f','#40191a',3);
  path(c,'M16 -13Q34 -11 67 -19Q88 -17 88 1Q87 20 69 21Q41 14 16 13Q7 0 16 -13Z',
    grad(c,0,-18,0,20,['#9e370c','#ffbb34','#ffe09d','#d76a0e','#863207','#4e1a05']),'#421806',3);
  oval(c,72,0,11,15,'#d77915','#873401',2);oval(c,74,-3,5,8,'#ffce6c');
  c.restore()
 }
 // A stalk travels along the feed axis. Its nodes and cut end move with
 // it, and successive cross-sections flatten in the nip between rollers.
 function cane(c,progress){
  const length=(1-progress)*478;
  if(length<.8)return;
  c.save();c.translate(162,151);c.rotate(-.292);
  const radius=17, tip=Math.min(length,65);
  c.save();c.beginPath();c.moveTo(2,-2);c.quadraticCurveTo(-21,-14,-65,-radius);
  c.lineTo(-500,-radius);c.lineTo(-500,radius);c.lineTo(-65,radius);
  c.quadraticCurveTo(-21,14,2,2);c.closePath();c.clip();
  c.fillStyle=grad(c,0,-17,0,17,['#63531f','#c3ce2e','#fffbb4','#cae03b','#84a41c','#425d1b','#45201b']);
  c.fillRect(-length,-18,length+2,36);
  for(let i=0;i<15;i++){
   const yy=14*Math.sin(44*i),offset=(i*81)%155;
   for(let j=offset;j<length;j+=158)line(c,-length+j,yy,Math.min(0,-length+j+89),yy,i%2?'#fffbe667':'#83401666',.9)
  }
  for(let d=61;d<length;d+=94){
   const node=d-length;
   for(const [dx,col,w] of [[-3,'#804d16',9],[-2,'#efb953',6],[-3,'#fff1b4',2],[4,'#70671a',3]]){
    c.save();c.translate(node+dx,0);path(c,'M0 -20Q11 0 0 20',null,col,w);c.restore()
   }
  }
  c.restore();
  const r=Math.min(1,tip/52+.04);
  if(length>3){
   oval(c,-length,0,11*r,17*r,'#b5992d','#52330e',2);
   oval(c,-length-1,0,9*r,15*r,'#ffe4a2','#fff7bf',1.6);
   for(let i=0;i<16;i++)oval(c,-length-1+5*r*Math.sin(4.74*i),10*r*Math.cos(2.3*i),r,1.2*r,'#c08b49')
  }
  c.restore()
 }


 function fillGlass(c,amount,flow,t){
  c.save();c.translate(126,308);
  oval(c,12,140,67,11,'#531c1780');
  path(c,'M-51 0L-42 131Q-38 146 0 146Q38 146 42 131L51 0Z',
   grad(c,-52,0,52,0,['#896558ba','#fffbd866','#bcebee45','#ace4f636','#f6ede7a6','#473a3066']),'#532a20',3);
  oval(c,0,0,51,12,'#f6fbff45','#55362b',3.5);
  oval(c,0,0,49,11,null,'#fff3e6',2.8);
  const y=129-112*amount, r=37+(129-y)*.067;
  if(amount>.001){
   // The liquid shares the tapered wall profile, with elliptical top and bottom.
   c.beginPath();c.moveTo(-r,y);c.lineTo(-37,129);c.bezierCurveTo(-33,140,33,140,37,129);c.lineTo(r,y);c.closePath();
   c.fillStyle=grad(c,-r,0,r,0,['#92920e','#eff646','#d7cd0c','#e7d628','#aea512','#989733']);c.fill();
   for(let i=0;i<24;i++){
    const by=128-((i*93+t*.029)%108);
    if(by>y+3)oval(c,Math.sin(i*1.1)*31,by,i%2?.9:1.5,1.4,'#fffba5aa')
   }
   const ripple=flow*Math.sin(t/53)*1.5;
   oval(c,0,y+1,r,9.4+ripple,'#d1b023');
   oval(c,0,y-1,r,9.4+ripple,'#fff7a9','#fff0ac',2);
   for(let i=0;i<50;i++){
    const a=i*3.883,rad=Math.sqrt(i/50);
    oval(c,rad*Math.cos(a)*(r-2),y-2+Math.sin(a)*rad*8,1+i%3,1.25+i%2,i%3?'#fffacf':'#f6d741',i%2?'#f9dc66':'#fff',.7)
   }
  }
  if(flow>.001){
   c.save();c.globalAlpha=Math.min(1,flow*5);
   const width=2+flow*6;
   line(c,-1,-29,0,y,'#af8314',width+2);
   line(c,-1,-30,0,y,'#fbe932',width);
   line(c,-3,-29,-2,y,'#fffed0',1.9);
   oval(c,0,y-1,13*flow,4*flow,null,'#fffede',2);
   for(let i=0;i<7;i++){
    const f=(t/360+i*.371)%1;
    oval(c,(i%2?-1:1)*(6+f*(14+i)),y-3-45*f*(1-f)*flow,1.2,2.1,'#fff8ae')
   }
   c.restore()
  }
  c.beginPath();c.ellipse(0,0,50,12,0,0,Math.PI);c.strokeStyle='#fffcf2';c.lineWidth=3;c.stroke();
  for(const s of [-1,1]){
   line(c,s*49,3,s*40,130,'#fffdf1b8',2.5);
   line(c,s*40,10,s*32,123,'#ffffff94',3.8)
  }
  line(c,-34,21,-31,57,'#fffff0db',4);
  path(c,'M-39 133Q0 149 39 133',null,'#fff6e2',4);c.restore()
 }
 function press(canvas,images){
  const c=setup(canvas,1100,516),[wall,frame]=images;
  const body=new Path2D('M0 0H273L273 219L292 252L313 288L374 306V405H0Z');
  return (angle,progress,amount,flow,t)=>{
   c.drawImage(wall,0,0,1100,516);
   c.save();c.translate(421,9);
   oval(c,188,372,208,21,'#5a210aa1');
   c.save();c.clip(body);c.drawImage(frame,0,0,444,396);c.restore();
   rollers(c,angle);flywheel(c,angle);
   cane(c,progress);fillGlass(c,amount,flow,t);
   c.restore()
  }
 }
 return {press,oven,ease}
})();

