'use strict';
// The endpoints describe the line through the center of the blank writing area
// inside each new illustration. Scaling the paper and ink together keeps the
// imprint registered in the camera, album thumbnails, and full size pictures.
const PapyrusPrint=(()=>{
 const basis=887;
 const baselines={boy:[420,544,773,518],girl:[447,565,780,531]};
 const stamps=new Map();
 function imprint(node,order,portrait){
  const [x1,y1,x2,y2]=baselines[portrait];
  const line=Math.hypot(x2-x1,y2-y1),angle=Math.atan2(y2-y1,x2-x1);
  const canvas=node.ownerDocument.createElement('canvas');
  canvas.width=900;canvas.height=414;canvas.dataset.order=order;
  canvas.setAttribute('aria-hidden','true');
  const pct=val=>100*val/basis+'%';
  Object.assign(canvas.style,{
   position:'absolute',left:pct((x1+x2-line)/2),top:pct((y1+y2-line*canvas.height/canvas.width)/2),
   width:pct(line),height:pct(line*canvas.height/canvas.width),
   mixBlendMode:'multiply',pointerEvents:'none'
  });
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingQuality='high';
  ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(angle);
  for(const [i,id] of [...order].entries()){
   if(!stamps.has(id))stamps.set(id,Signs.draw(id,3));
   const w=id==='m'?303:253,h=w*6/7;
   ctx.save();ctx.translate((i-1)*272,0);
   ctx.rotate([-.018,.014,-.013][i]);
   ctx.drawImage(stamps.get(id),-w/2,-h/2,w,h);ctx.restore()
  }
  node.style.isolation='isolate';node.append(canvas);
 }
 return {imprint}
})();
