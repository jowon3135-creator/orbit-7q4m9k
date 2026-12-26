function ink(i,...args){const pic=sprites[i];if(pic.naturalWidth)ctx.drawImage(pic,...args)}
function shade(x,y,w,h,color){
ctx.save();ctx.translate(x,y);ctx.scale(w,h);const brush=ctx.createRadialGradient(0,0,0,0,0,1);brush.addColorStop(0,color);brush.addColorStop(1,'rgba(35,11,7,0)');ctx.fillStyle=brush;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function paintBurst(f){
 const g=glowContext
 g.clearRect(0,0,280,280)
 let h=1-(1-f)**2.45,rad=6+62*h,alpha=Math.min(1,(1-f)*1.55)
 act.style.background='radial-gradient(ellipse '+(9+88*h)+'px '+(7+51*h)+'px at center,rgba(255,255,238,'+(.98*(1-f)**2+0.01)+'),rgba(255,251,167,'+(.78*(1-f))+') 45%,transparent 100%),linear-gradient(#fff5b1e6,#ffd05de6 55%,#ffbf44e6)'
 g.save();g.translate(140,140)
 let halo=g.createRadialGradient(0,0,0,0,0,rad+18)
 halo.addColorStop(0,'#ffffcd');halo.addColorStop(.49,'#ffea68ac');halo.addColorStop(1,'#ffc72800')
 g.globalAlpha=alpha;g.fillStyle=halo;g.fillRect(-140,-140,280,280)
 g.shadowColor='#ffae00';g.shadowBlur=8
 function ring(r,w,color){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.lineWidth=w;g.strokeStyle=color;g.stroke()}
 ring(rad,8*(1-f)+1,'#ffce3c70');ring(rad,3.5*(1-f)+.4,'#ffffdd')
 ring(rad*.82,1.5*(1-f),'#fffdddb0')
 for(let i=0;i<14;i++){
 let a=i*2*Math.PI/14+.16+.067*Math.sin(i*74),r=rad+(6+10*(.5+.5*Math.sin(i*43)))*h,s=(2.4+1.6*Math.sin(2*i))*(1-f**1.5)
 g.save();g.rotate(a);g.translate(r,0);g.shadowBlur=6;g.fillStyle='#fffef0';g.beginPath()
 if(i%3){g.ellipse(0,0,1.5*s,s,0,0,Math.PI*2)}
 else {let q=s*2.4;g.moveTo(-q,0);g.quadraticCurveTo(0,0,0,-q);g.quadraticCurveTo(0,0,q,0);g.quadraticCurveTo(0,0,0,q);g.quadraticCurveTo(0,0,-q,0)}
 g.fill();g.restore()
 }
 g.restore()
}
function outline(ctx,[x,y,path,,,z=1]){
 ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.lineJoin='round'
 ctx.shadowColor='#ffb20c';ctx.shadowBlur=10;ctx.strokeStyle='#ffdb4299';ctx.lineWidth=7/z;ctx.stroke(path)
 ctx.strokeStyle='#fff8b3';ctx.lineWidth=2.7/z;ctx.stroke(path);ctx.restore()
}
