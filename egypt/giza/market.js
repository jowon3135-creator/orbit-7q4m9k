'use strict';
// All positions belong to the same 1920 x 720 street as the background.
const Khan=(()=>{
 const stall={left:1582,top:311,sparks:[[1609,315],[1780,312],[1740,394],[1589,368]]};
 let ready;
 function canvas(w,h){
  const a=document.createElement('canvas');a.width=w;a.height=h;return a
 }
 async function prepare(load){
  if(ready)return ready;
  const [board,art]=await Promise.all([
   load('eg-khan-sign.webp'),load('eg-khan-counter.webp'),
   document.fonts.load('21px Jua','파피루스 공방'),document.fonts.load('24px MarketArabic','ورشة البردي')
  ]);
  const counter=stall.surface=canvas(232,129),g=counter.getContext('2d');
  g.imageSmoothingQuality='high';g.drawImage(art,0,0,counter.width,counter.height);
  await Bazaar.prepare(load,board);
  ready=stall;return stall
 }
 function draw(c){
  Bazaar.front(c);
  if(cameraX<274)return;
  c.save();
  c.fillStyle='#3314267d';c.beginPath();c.ellipse(1699,433,119,10,0,0,2*Math.PI);c.fill();
  encounter.draw(c,'desk');
  c.drawImage(stall.surface,stall.left,stall.top);
  const t=encounter.reduced.matches?0:performance.now()*.002;
  const glow=c.createRadialGradient(1781,344,3,1781,344,37);
  glow.addColorStop(0,'#ffe79299');glow.addColorStop(.45,'#ffa72d66');glow.addColorStop(1,'#ff9f2000');
  c.globalCompositeOperation='screen';c.globalAlpha=.65+.22*Math.sin(t)+.09*Math.cos(t*2.7);
  c.fillStyle=glow;c.fillRect(1744,307,74,74);c.restore()
 }
 // Keep the stalls and the vendors independently selectable.
 function near(x,y,active){
  const span=(lo,hi)=>x-Math.max(lo,Math.min(x,hi));
  const distances={
   desk:Math.hypot(span(1658,1744),(y-441)*1.09)/153,
   grain:Math.hypot(span(103,241),(y-443)*1.03)/158,
   stand:Math.hypot(span(469,612),(y-443)*1.03)/158,
   arch:Math.hypot(span(922,999),y-417)/113
  };
  for(const n of GizaPeople.list)distances[n.id]=Math.hypot(x-n.x,(y-n.y)*1.24)/143;
  return Bazaar.closest(distances,active)
 }
 function onDesk(point){
  if(!market()||!showing()||encounter.active!=='desk')return false;
  const u=point.x+cameraX-stall.left,v=point.y-stall.top;
  return u>=0&&u<stall.surface.width&&v>=0&&v<stall.surface.height
 }
 function bind(){
  const room=$('paperRoom');
  let frame,completed;
  $('craft').onclick=()=>{
   if(!market()||encounter.active!=='desk'||!showing())return;
   stop();clearHint();completed=false;
   frame=document.createElement('iframe');frame.title='파피루스 공방 · 상형문자 추리';
   frame.allowFullscreen=true;
   frame.photoSession=GizaPhoto.session;
   const wait=document.createElement('div'),status=document.createElement('p'),back=document.createElement('button');
   wait.className='paperWait';status.setAttribute('role','status');status.textContent='파피루스를 펼치고 있어요.';
   back.textContent='시장으로 돌아가기';back.className='gold';back.onclick=()=>room.close();
   wait.append(status,back);
   frame.onload=function(){
    if(frame!==this||!room.open)return;
    if(this.contentDocument?.querySelector('#actions button')){
     wait.remove();this.contentWindow.focus()
    }else{
     status.textContent='공방을 열지 못했어요. 시장으로 돌아가 다시 시도해 주세요.'
    }
   };
   frame.cairoTrip=window.frameElement?.cairoTrip;frame.src='../glyphs/?from=khan&v=0151';
   room.replaceChildren(frame,wait);room.showModal()
  };
  window.addEventListener('message',e=>{
   if(!room.open||e.source!==frame?.contentWindow||e.origin!==location.origin||e.data?.type!=='khan:leave')return;
   completed=e.data.finished===true;room.close()
  });
  room.oncancel=e=>{
   const child=frame?.contentDocument;
   if(child?.querySelector('#actions button, #solved:not([hidden]), #finish:not([hidden])')){
    e.preventDefault();
    const menu=child.querySelector('dialog[open]');
    if(menu)menu.close();else child.getElementById('exit').click()
   }
  };
  room.onclose=()=>{
   room.replaceChildren();frame=null;
   if(!market())return;
   paint();encounter.button?.focus({preventScroll:true});
   if(completed){
    $('hint').textContent='세 가지 도장으로 파피루스를 완성했어요!';
    $('hint').style.opacity=1;timer=setTimeout(clearHint,3300)
   }
  }
 }
 return {prepare,draw,near,onDesk,bind}
})();
