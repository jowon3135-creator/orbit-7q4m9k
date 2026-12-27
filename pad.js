// Mirror accepted movement gestures only. Use CSS viewport pixels even on letterboxed stages.
function attachWalkPad(canvas,active){
 const ring=document.createElement('div'),knob=document.createElement('div');
 ring.className='walkPad';ring.hidden=true;ring.setAttribute('aria-hidden','true');
 ring.style.cssText='position:fixed;z-index:80;transform:translate(-50%,-50%);pointer-events:none;box-sizing:border-box;border:2px solid #ffffffa8;width:104px;height:104px;border-radius:50%;box-shadow:0 0 3px #3334';
 knob.style.cssText='position:absolute;inset:29px;background:#ffffff9e;border-radius:50%';
 ring.append(knob);document.body.append(ring);
 canvas.style.cssText+=';touch-action:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;outline:none';
 let press=null,check;
 function clear(){
  if(!press)return;
  press=null;cancelAnimationFrame(check);ring.hidden=true
 }
 function verify(){
  if(!press||!active(press.id)||document.hidden)return clear();
  check=requestAnimationFrame(verify)
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!active(e.pointerId))return;
  clear();press={x:e.clientX,y:e.clientY,id:e.pointerId};
  ring.style.left=press.x+'px';ring.style.top=press.y+'px';
  knob.style.transform='';ring.hidden=false;verify()
 });
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerId!==press?.id)return;
  const x=e.clientX-press.x,y=e.clientY-press.y,k=29/Math.max(29,Math.hypot(x,y));
  knob.style.transform='translate('+x*k+'px,'+y*k+'px)'
 });
 for(const key of ['lostpointercapture','pointercancel','pointerup'])canvas.addEventListener(key,e=>{if(e.pointerId===press?.id)clear()});
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear)
}
