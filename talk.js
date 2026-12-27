'use strict';
window.JapanTalk=(()=>{
 const mount=document.createElement('div'); mount.id='jpTalk';document.body.append(mount);
 const ui=mount.attachShadow({mode:'open'});ui.append(document.getElementById('talkTemplate').content.cloneNode(true));
 const get=id=>ui.getElementById(id), modal=get('conversation'), zoom=get('enlarge');
 const pic=get('localThumb'), prev=get('prevPic'), next=get('nextPic'), counter=get('whichPic');
 let current=null, page=0, finish, pressedInside=false;
 // A field action activates on pointerup. Its trailing click must never hit a new button.
 ui.addEventListener('pointerdown',e=>{if(e.isPrimary)pressedInside=true},true);
 ui.addEventListener('pointercancel',()=>pressedInside=false,true);
 ui.addEventListener('click',e=>{
  if(e.detail&&!pressedInside){e.preventDefault();e.stopImmediatePropagation()}
  pressedInside=false;
 },true);
 function draw(canvas,person,headOnly=true){
  const ctx=canvas.getContext('2d'), [x,y,w,h]=person.crop;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  canvas.dataset.sprite=person.src+'#'+x+'-'+y;
  const key=canvas.dataset.sprite;
  const image=new Image();
  image.onload=()=>{
   if(canvas.dataset.sprite!==key)return;
   const scale=Math.min(canvas.width*.965/w,canvas.height*(headOnly?1.30:1.05)/h);
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(image,x,y,w,h,Math.round((canvas.width-w*scale)/2),Math.round(canvas.height*.03),Math.round(w*scale),Math.round(h*scale));
  };
  image.src=person.src;
 }
 function update(){
  const {slides}=current, s=slides[page];
  get('retryPhoto').hidden=true;
  get('localPic').disabled=false;
  pic.classList.toggle('whole',s.ratio<1.29||s.ratio>1.8);
  pic.style.visibility='hidden';
  pic.alt=s.caption;pic.src=s.src;
  if(pic.complete&&pic.naturalWidth)pic.style.visibility='visible';
  if(page===0&&slides[1]){
   const upcoming=new Image();upcoming.fetchPriority='low';upcoming.src=slides[1].src;
  }
  get('localPic').style.setProperty('--thumb','url("'+s.src+'")');
  get('picCaption').textContent=s.caption;
  get('question').textContent=s.q;get('answer').textContent=s.body;
  prev.hidden=counter.hidden=slides.length===1;
  prev.disabled=page===0;
  counter.textContent=(page+1)+' / '+slides.length;
  next.textContent=page===slides.length-1?'대화 마치기':'다음';
  modal.scrollTop=0;
 }
 pic.onload=()=>{pic.style.visibility='visible'};
 pic.onerror=()=>{get('retryPhoto').hidden=false;get('localPic').disabled=true};
 get('retryPhoto').onclick=()=>{get('retryPhoto').hidden=true;get('localPic').disabled=false;pic.src=current.slides[page].src+'?retry='+Date.now()};
 get('localPic').onclick=()=>{
  const s=current.slides[page];
  get('original').src=pic.src;get('original').alt=s.caption;
  get('author').textContent=s.author+' · Wikimedia Commons';get('author').href=s.source;
  get('licence').textContent=s.lic==='CC0'?'CC0 1.0':s.lic;get('licence').href=s.licenseURL;
  get('conversion').textContent=current.id==='EG'?'':' · 크기 조정 및 WebP 변환';
  zoom.showModal();
 };
 get('fullPic').onclick=get('closePic').onclick=()=>zoom.close();
 prev.onclick=()=>{if(page>0){page--;update()}};
 next.onclick=()=>{if(!current)return;if(page===current.slides.length-1)dismiss(modal);else{page++;update()}};
 get('endTalk').onclick=()=>dismiss(modal);
 function complete(){
  if(modal.open||!current)return;
  const f=finish;finish=null;current=null;f?.();
 }
 function dismiss(dlg){
  dlg.close();
  if(dlg===modal)complete();
 }
 modal.onclose=complete;
 for(const dlg of [modal,zoom]){
  let start=null,blocked=false;
  const outside=e=>{const r=dlg.getBoundingClientRect();return e.target===dlg&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};
  dlg.addEventListener('pointerdown',e=>{
   if(!e.isPrimary){blocked=true;return}
   blocked=false;start=outside(e)&&e.button===0?e:null;
  });
  dlg.addEventListener('pointercancel',()=>start=null);
  dlg.addEventListener('click',e=>{
   if(start&&!blocked&&outside(e)&&Math.hypot(start.clientX-e.clientX,start.clientY-e.clientY)<9)dismiss(dlg);
   start=null;
  });
 }
 window.addEventListener('keydown',e=>{
  if(!modal.open)return;
  e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)dismiss(zoom.open?zoom:modal);return}
  if(zoom.open)return;
  if(e.key==='ArrowLeft'&&page){e.preventDefault();prev.click()}
  if(e.key==='ArrowRight'&&page+1<current.slides.length){e.preventDefault();next.click()}
 },true);
 function has(id){return Object.hasOwn(window.jpStories,id)}
 function open(id,done){
  if(!has(id)||current||modal.open)return false;
  pressedInside=false;current=window.jpStories[id];page=0;finish=done;
  get('speaker').textContent=current.name;
  get('speaker').classList.toggle('long',current.name.length>6);
  draw(get('face'),current.person);
  const bg=ui.querySelector('.face');
  bg.style.backgroundImage='linear-gradient(#ffedbd10,#f39f4838),url("'+current.bg+'")';
  update();modal.showModal();next.focus({preventScroll:true});
  return true;
 }
 return {open,has,draw,get active(){return modal.open}}
})();
