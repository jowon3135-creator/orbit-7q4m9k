'use strict';
// Capture the reader's layout once. Scroll position and the game's controls
// are excluded. Both output formats use the same drawing instructions.
const travelExport=(()=>{
 const paper='#fffdf5';
 function snapshot(page){
  const area=page.parentElement,style=getComputedStyle(area);
  const rect=page.getBoundingClientRect();
  const side=parseFloat(style.borderLeftWidth);
  const width=area.clientWidth+2*side,left=rect.left-parseFloat(style.paddingLeft)-side;
  const stripe=parseFloat(style.borderTopWidth),top=rect.top-stripe-parseFloat(style.paddingTop);
  const height=Math.ceil(rect.bottom-top+parseFloat(style.paddingBottom)+parseFloat(style.borderBottomWidth));
  const header=[],body=[],cards=[];
  function textLines(node,output){
   if(!node.firstChild||!node.getClientRects().length)return;
   const css=getComputedStyle(node),data=node.firstChild,range=document.createRange();
   const font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
   const step=parseFloat(css.lineHeight),pre=css.whiteSpace==='pre-wrap';
   // Read the browser's line breaks, including Korean punctuation and emoji.
   function bounds(i,j){
    range.setStart(data,i);range.setEnd(data,j);return range.getBoundingClientRect()
   }
   let start=0;
   for(const paragraph of data.data.split('\n')){
    const end=start+paragraph.length;
    while(start<end){
     const first=bounds(start,start+1);
     let lo=start,hi=Math.min(end,start+64);
     const sameRow=i=>Math.abs(bounds(i,i+1).top-first.top)<step*.5;
     while(hi<end&&sameRow(hi-1))hi=Math.min(end,start+2*(hi-start));
     while(lo+1<hi){
      const mid=(lo+hi)>>1;
      if(sameRow(mid))lo=mid;else hi=mid
     }
     const r=bounds(start,hi);
     let text=data.data.slice(start,hi);
     if(!pre)text=text.replace(/\s+/g,' ').trim();
     const y=r.top-top+r.height/2;
     output.push({font,text,color:css.color,x:r.left-left,y,size:parseFloat(css.fontSize),w:r.width,half:Math.max(step,r.height)/2});
     start=hi
    }
    start=end+1
   }
   range.detach()
  }
  for(const n of page.querySelectorAll('h3,.byline'))textLines(n,header);
  const story=page.querySelector('.storyText');
  textLines(story,body);
  for(const frame of page.querySelectorAll('figure')){
   const transform=getComputedStyle(frame).transform,old=frame.style.transform;
   frame.style.transform='none';
   try{
    const r=frame.getBoundingClientRect(),image=frame.querySelector('canvas'),p=image.getBoundingClientRect();
    const captions=[];textLines(frame.querySelector('figcaption'),captions);
    cards.push({x:r.left-left,y:r.top-top,w:r.width,h:r.height,
      matrix:new DOMMatrix(transform==='none'?undefined:transform),image,
      px:p.left-left,py:p.top-top,pw:p.width,ph:p.height,captions})
   }finally{frame.style.transform=old}
  }
  return paginate({width,height,stripe,header,body,cards,
   title:page.querySelector('h3').textContent,meta:page.querySelector('.byline').textContent,
   bodyTop:story.getBoundingClientRect().top-top,family:getComputedStyle(story).fontFamily})
 }
 function drawText(c,line){
  if(!line.text)return;
  c.font=line.font;c.fillStyle=line.color;
  const m=c.measureText(line.text);
  const baseline=((m.fontBoundingBoxAscent??line.size*.9)-(m.fontBoundingBoxDescent??line.size*.25))/2;
  c.fillText(line.text,line.x,line.y+baseline,Math.max(1,line.w))
 }
 // Keep the short letter as it appeared in the reader. Longer entries share
 // one page plan across preview, numbered PNGs and the A4 PDF.
 function paginate(layout){
  const {width:w,height,body,cards,bodyTop}=layout;
  const h=w*297/210,footer=h-w*.083,top=w*(cards.length ? 0.187 : 0.116);
  const pages=[[]];
  if(height<=h)return {...layout,pages:[body],headScale:1};
  // A long title on a very narrow screen can otherwise occupy the first sheet.
  const headScale=Math.min(1,(footer-w*.2)/Math.max(1,bodyTop));
  let cursor=bodyTop*headScale,prev=bodyTop;
  for(const line of body){
   if(!line.text.trim())continue;
   const gap=Math.max(0,line.y-line.half-prev);
   let y=cursor+gap+line.half;
   if(y+line.half>footer){
    // Empty lines crossing a page boundary need no blank sheet.
    if(pages.at(-1).length){pages.push([]);cursor=top}
    y=cursor+line.half
   }
   pages.at(-1).push({...line,y});
   prev=line.y+line.half;cursor=y+line.half
  }
  // Avoid an isolated final line when there is room to move its neighbour.
  if(pages.length>1&&pages.at(-1).length===1&&pages.at(-2).length>=3){
   const last=pages.at(-1),before=pages.at(-2).pop();
   last.unshift({...before,y:top+before.half});last[1].y=top+2*before.half+last[1].half
  }
  return {...layout,pages,headScale,height:h}
 }
 function compactHeader(c,l,scale){
  const {width:w,cards,family}=l;
  const margin=w*.055,size=w*.113,gap=w*.018;
  const start=w-margin-cards.length*(size+gap)+gap;
  const available=start-margin-w*.035;
  function label(text,y,font,color){
   c.font=font+' '+family;c.fillStyle=color;
   const chars=Array.from(text);
   if(c.measureText(text).width>available){
    while(chars.length&&c.measureText(chars.join('')+'…').width>available)chars.pop();
    text=chars.join('')+'…'
   }
   c.fillText(text,margin,w*y)
  }
  label(l.title,cards.length ? 0.082 : 0.054,'800 '+w*.029+'px','#165969');
  const metaFont='700 '+w*.021+'px',metaColor='#87542b';
  c.font=metaFont+' '+family;c.fillStyle=metaColor;
  // Keep both place names on later pages even alongside three photos.
  const parts=l.meta.split('   ·   ');
  if(cards.length&&parts.length===2&&c.measureText(l.meta).width>available){
   c.fillText(parts[0],margin,w*.114,available);
   c.fillText(parts[1],margin,w*.143,available)
  }else c.fillText(l.meta,margin,w*(cards.length?.122:.088),available);
  for(const [i,card] of cards.entries()){
   const x=start+i*(size+gap),y=w*.034,pad=size*.055;
   c.save();c.translate(x+size/2,y+size/2);c.rotate(i%2 ? 0.047 : -0.034);
   c.translate(-size/2,-size/2);
   frame(c,0,0,size,size*1.06,scale,w/850);
   c.drawImage(card.image,pad,pad,size-2*pad,size-2*pad);
   c.restore()
  }
  const rule=w*(cards.length ? 0.169 : 0.104);
  c.fillStyle='#dfd2b9';c.fillRect(margin,rule,w-2*margin,w*.0014)
 }
 function frame(c,x,y,w,h,scale,unit){
  c.fillStyle='white';c.shadowColor='#442d192e';c.shadowBlur=scale*4*unit;
  c.shadowOffsetX=scale*unit;c.shadowOffsetY=scale*3*unit;
  c.fillRect(x,y,w,h);c.shadowColor='transparent';c.strokeStyle='#ddc7b0';c.lineWidth=unit;
  c.strokeRect(x+unit/2,y+unit/2,w-unit,h-unit);c.imageSmoothingQuality='high'
 }
 // Each side starts and ends with the same ivory gap. Keep a whole number
 // of red/blue pairs on the edge so the corners meet cleanly on short letters.
 function airMail(c,w,h,band){
  c.save();
  for(const len of [w,h,w,h]){
   const steps=2*Math.max(1,Math.round(len/56)),pitch=len/steps;
   c.fillStyle='#fff6d4';c.fillRect(0,0,len,band);
   for(let i=0;i<steps;i++){
    const x=(i+.5)*pitch,half=pitch*2/7,slant=band*.288675;
    c.fillStyle=i%2?'#4987ad':'#cf6354';
    c.beginPath();c.moveTo(x-half+slant,0);c.lineTo(x+half+slant,0);
    c.lineTo(x+half-slant,band);c.lineTo(x-half-slant,band);c.fill()
   }
   c.translate(len,0);c.rotate(Math.PI/2)
  }
  c.restore()
 }
 function paint(layout,index,pixels=1890){
  const {width,height,stripe,cards,header,pages,headScale}=layout,scale=pixels/width;
  const canvas=document.createElement('canvas');
  canvas.width=pixels;canvas.height=Math.round(height*scale);
  const c=canvas.getContext('2d',{alpha:false});
  c.fillStyle=paper;c.fillRect(0,0,pixels,canvas.height);c.scale(scale,scale);
  airMail(c,width,canvas.height/scale,stripe);
  if(index===0){
   c.save();c.translate(width*(1-headScale)/2,0);c.scale(headScale,headScale);
   for(const a of cards){
    const x=a.x+a.w/2,y=a.y+a.h/2;
    c.save();c.translate(x,y);c.transform(a.matrix.a,a.matrix.b,a.matrix.c,a.matrix.d,0,0);c.translate(-x,-y);
    frame(c,a.x,a.y,a.w,a.h,scale,1);
    c.drawImage(a.image,a.px,a.py,a.pw,a.ph);a.captions.forEach(t=>drawText(c,t));c.restore()
   }
   header.forEach(t=>drawText(c,t));c.restore()
  }else compactHeader(c,layout,scale);
  pages[index].forEach(t=>drawText(c,t));
  if(pages.length>1){
   const y=height-width*.046;
   c.textAlign='center';c.textBaseline='middle';c.font='bold '+width*.025+'px '+layout.family;
   const label=(index+1)+' / '+pages.length,gap=c.measureText(label).width/2+width*.022;
   c.fillStyle='#165969';c.fillText(label,width/2,y);
   c.fillStyle='#c4b291';
   for(const dir of [-1,1])c.fillRect(width/2+dir*gap,y,width*dir*.075,width*.0016)
  }
  return canvas
 }
 function encode(canvas,type){
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('canvas')),type,.97))
 }
 async function png(layout,index){
  const canvas=paint(layout,index);
  try{return await encode(canvas,'image/png')}finally{canvas.width=canvas.height=1}
 }
 // Each PDF holds one rendered sheet. Keep the original document's index
 // for the page number, continuation header and thumbnail positions.
 async function pdf(layout,index){
  const canvas=paint(layout,index),{width,height}=canvas;
  const h=layout.pages.length>1?'841.89':(595.28*height/width).toFixed(3);
  let image;
  try{image=await encode(canvas,'image/jpeg')}finally{canvas.width=canvas.height=1}
  const offsets=[0],parts=[];let size=0;
  const append=chunk=>{parts.push(chunk);size+=typeof chunk==='string'?chunk.length:chunk.size};
  function object(id,body){
   offsets[id]=size;append(id+' 0 obj\n'+body+'\nendobj\n')
  }
  append('%PDF-1.4\n');
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  object(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
  const draw='q\n595.28 0 0 '+h+' 0 0 cm\n/Paper Do\nQ\n';
  object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 '+h+'] /Contents 4 0 R /Resources << /XObject << /Paper 5 0 R >> >> >>');
  object(4,'<< /Length '+draw.length+' >>\nstream\n'+draw+'endstream');
  offsets[5]=size;
  append('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+image.size+' >>\nstream\n');
  append(image);append('\nendstream\nendobj\n');
  const xref=size;
  append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  for(const n of offsets.slice(1))append(String(n).padStart(10,'0')+' 00000 n \n');
  append('trailer\n<< /Root 1 0 R /Size '+offsets.length+' >>\nstartxref\n'+xref+'\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'})
 }
 function baseName(title){
  return title.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g,'').trim()||'기행문';
 }
 async function pageFile(layout,title,type,index){
  const name=baseName(title);
  const suffix=layout.pages.length>1?' ('+(index+1)+')':'';
  const blob=await (type==='pdf'?pdf(layout,index):png(layout,index));
  return new File([blob],name+suffix+'.'+type,{type:blob.type})
 }
 // One ZIP per format, containing the same numbered page files as direct save.
 const crcTable=Uint32Array.from({length:256},(_,v)=>{
  for(let i=0;i<8;i++)v=v&1?0xedb88320^(v>>>1):v>>>1;
  return v
 });
 function binary(...fields){
  const bytes=[];
  for(const [size,n] of fields)for(let i=0;i<size;i++)bytes.push((n>>>(i*8))&255);
  return Uint8Array.from(bytes)
 }
 async function pack(file){
  // Some mobile browsers lack raw DEFLATE. ZIP also accepts stored entries.
  if(typeof CompressionStream==='function'&&file.stream){
   try{
    const stream=file.stream().pipeThrough(new CompressionStream('deflate-raw'));
    const packed=await new Response(stream).blob();
    if(packed.size<file.size)return packed
   }catch{}
  }
  return file
 }
 async function archive(layout,title,type,progress){
  const entries=[],directory=[],encoder=new TextEncoder(),count=layout.pages.length;
  const d=new Date(),time=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1);
  const date=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  let offset=0;
  for(let i=0;i<count;i++){
   if(!progress(i+1))return null;
   const file=await pageFile(layout,title,type,i),name=encoder.encode(file.name);
   const data=await pack(file);
   let crc=0xffffffff;
   const bytes=new Uint8Array(await file.arrayBuffer());
   for(let j=0;j<bytes.length;j++)crc=crcTable[(crc^bytes[j])&255]^(crc>>>8);
   const common=[[2,20],[2,0x800],[2,data===file?0:8],[2,time],[2,date],[4,~crc],[4,data.size],[4,file.size],[2,name.length],[2,0]];
   const local=binary([4,0x04034b50],...common);
   entries.push(local,name,data);
   directory.push(binary([4,0x02014b50],[2,20],...common,[2,0],[2,0],[2,0],[4,0],[4,offset]),name);
   offset+=local.length+name.length+data.size
  }
  const table=new Blob(directory);
  const end=binary([4,0x06054b50],[2,0],[2,0],[2,count],[2,count],[4,table.size],[4,offset],[2,0]);
  return new File([...entries,table,end],baseName(title)+' ('+type.toUpperCase()+').zip',{type:'application/zip'})
 }
 function download(file){
  const link=document.createElement('a'),url=URL.createObjectURL(file);
  link.download=file.name;link.href=url;document.body.append(link);
  try{link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
 }
 function shareable(files){
  try{return !!(navigator.share&&navigator.canShare?.({files}))}catch{return false}
 }
 return {snapshot,pageFile,download,archive,shareable,preview:(layout,index)=>paint(layout,index,630)}
})();
