'use strict';
const $=id=>document.getElementById(id), W=1672,H=941,ctx=$('room').getContext('2d'),actor=$('player').getContext('2d');
const glowContext=$('glow').getContext('2d'),act=$('act'),stick=$('stick'),layer=$('layer');
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const link=window.frameElement?.journey,storageKey='worldtravel.phone.v1.'+link.profile,held=new Set();
const files=['room.webp',null,'traveler.webp','items.webp','memories.webp','snacks.webp','fuji-lake-boy.webp','fuji-lake-girl.webp','goldfish-boy.webp','goldfish-girl.webp','fuji-window-boy.webp','fuji-window-girl.webp','kcards.webp','fuji-gift-boy.webp','fuji-gift-girl.webp','pouch-boy.webp','pouch-girl.webp','pouch.webp','../ride/boy.webp','../ride/girl.webp'];
const imageOf=src=>{let a=new Image();a.src=src;return a};
const sprites=files.map(f=>f&&imageOf(f));
const objs=Object.fromEntries(models.map(o=>{
 o.src=imageOf('objects/'+o.id+(['bed','rug'].includes(o.id)?'.webp':'.png'));o.shape=new Path2D(o.d);
 o.path=new Path2D();o.path.addPath(o.shape,new DOMMatrix().translate(-o.x,-o.y));
 return [o.id,o]
}));
// Logical furniture coordinates remain shared with the display and photo layouts.
const SCALE=.8, OFFSET_X=166, OFFSET_Y=98;
const heroHeight=248, heroWidth=heroHeight*140/160;
const placements={bed:[16,340,390,490],case:[174,711,128,243],bag:[297,803,135,150],rug:[552,628,565,340]};
for(const [id,[x,y,w,h]] of Object.entries(placements))Object.assign(objs[id],{x,y,w,h});
const actions=[
 ['pc','컴퓨터',846,710,'컴퓨터에서는 여행 사진을 넣어 기행문을 쓸 수 있습니다.', ''],
 ['book','책장',568,624,'책장에서는 이 기기에 저장한 기행문을 다시 읽을 수 있습니다.', ''],
 ['board','타공판',706,655,'타공판에는 여행 사진을 최대 10장까지 붙일 수 있습니다.', '사진을 골라 붙이거나 바꿀 수 있습니다.'],
 ['cabinet','진열장',1175,657,'진열장에는 기념품을 골라 전시하거나 다른 기념품으로 바꿀 수 있습니다.', '한 줄에 네 개씩 기념품을 최대 12개까지 전시할 수 있습니다.'],
 ['phone','스마트폰',978,710,'스마트폰으로 친구와 영상 통화를 할 수 있습니다.', '아직 걸려 온 전화가 없습니다.'],
 ['door','나가기',1410,603,'현관문으로 나가면 공항버스를 타고 인천공항에 갈 수 있습니다.', '공항버스를 타고 인천공항으로 갈까요?']
].map(([id,verb,ax,ay,tip,desc])=>Object.assign(objs[id],{verb,ax,ay,tip,desc}));
const inTokyo=false;
// Keep the game's original four-frame rhythm in every direction. The upper cell
// stays registered to the standing sprite so its face, hair and bag never flip.
const TravelerGait=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function face(old,dx,dy){
  if(!dx&&!dy)return old
  const a=Math.atan2(dx,dy)*4/Math.PI
  if(Number.isFinite(old)&&Math.abs((a-old+20)%8-4)<.612)return old
  return (Math.round(a)+8)%8
 }
 // All ten character views share the same 140 x 160 drawing grid.
 // Draw the four key poses at native size and reflect only at display time.
 function drawSteps(c,row,frame){
  const edge='#231b26'
  let far=false
  const value=(lit,shade)=>far?shade:lit
  function fill(d,color,border,width=2){
   const p=new Path2D(d)
   if(color){c.fillStyle=color;c.fill(p)}
   if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke(p)}
  }
  const line=(d,color,width=1.2)=>fill(d,null,color,width)
  function inside(d,paint){
   c.save();c.clip(new Path2D(d));paint();c.restore()
  }
  function at(x,y,angle,scale,paint){
   c.save();c.translate(x,y);c.rotate(angle*Math.PI/180);c.scale(scale,scale)
   paint();c.restore()
  }
  c.lineJoin='round';c.lineCap='round'

  // Local origin is the centre of the ankle. The instep faces away
  // at the top-right. The heel counter overlaps the back of the sock.
  function shoe(x,y,view,pitch=0,zoom=1){
   const white=value('#fffdf9','#d5cfd4'),light=value('#fff','#e6dfe0')
   const panel=value('#e1d9db','#b7adb7'),rubber=value('#b5a8ae','#8d8292')
   const stitch=value('#8f828b','#6e6374'),tread=value('#756877','#5b5062')
   at(x,y,pitch,zoom*(far?.955:1),()=>{
    if(view==='toeDown'||view==='roll'||view==='flatFront'){
     // The foot reaching towards the viewer rolls from heel to toe.
     const roll=view==='roll',raised=view==='toeDown'
     const shape=roll?
      'M-7 0Q-1 -3 7 -1L10 6Q13 12 8 17Q1 20 -8 17Q-12 15 -11 8Z':
      raised?'M-7 0Q-2 -2 7 0L9 8L8 14Q5 18 -5 17Q-10 16 -9 10Z':
       'M-7 0Q0 -3 7 0L10 7Q12 14 7 16L-6 16Q-12 15 -10 8Z'
     fill(shape,white,edge)
     inside(shape,()=>{
      fill('M-12 -2H10V10L6 8L1 6L-7 10L-9 13H-12Z',panel)
      fill('M-6 -3H6L5 7H-5Z',rubber)
      line('M-4 1L4 1M-4 4H4',light,1.75)
      line('M-9 8L-7 5L-6 1M8 8L6 4L6 1',stitch,1)
      const cap=raised?'M-9 12Q-5 7 0 8Q6 7 9 12':'M-10 10Q-7 6 0 6Q8 6 10 10'
      fill(cap+'V18H-11Z',white)
      line(cap,stitch,1.1)
      line(raised?'M-4 11L1 10H4':'M-5 9L0 8H3',light,1.7)
      if(roll){
       fill('M-12 12Q-1 9 12 12V21H-12Z',panel)
       fill('M-11 14Q0 10 11 14V21H-11Z',rubber)
       line('M-10 13Q-1 9 10 13M-7 16Q-2 14 7 16',tread,1.15)
       line('M-5 16L-4 18M1 15L1 18M6 16L6 18',stitch)
      }else{
       fill('M-12 12Q0 15 12 12V19H-12Z',panel)
       line(raised?'M-9 15Q1 17 9 15':'M-10 12Q0 15 10 12',stitch)
       line('M-5 14H0',light,1.15)
      }
     })
     line(shape,edge,2.05)
    }else if(view==='heel'||view==='liftHeel'||view==='flatBack'){
     // Rear view. Only the lifted heel reveals the tread.
     const lift=view==='liftHeel',push=view==='heel'
     const shape=lift?'M-8 -1L7 -1Q11 3 10 9Q9 16 6 18Q-1 21 -7 18Q-10 16 -10 10Q-11 3 -8 -1Z':
      push?'M-8 -1Q0 1 8 -1L10 5Q12 14 7 17Q1 19 -7 17Q-12 14 -10 5Z':
       'M-8 -1Q0 1 8 -1L9 5L9 12Q8 16 5 16H-6Q-10 15 -10 11L-9 4Z'
     fill(shape,white,edge)
     inside(shape,()=>{
      fill('M-10 -4H10L10 4L2 6L-6 5L-11 3Z',panel)
      fill('M-7 0H7V2L2 4L-6 3Z',rubber)
      fill('M-2 -1H2V5H-2Z',stitch)
      line('M-1 2H1',light,1.3)
      line('M-9 4Q0 7 9 4',stitch,1.2)
      if(lift||push){
       const sole=lift?'M-11 8Q-4 3 5 5Q8 5 11 8':'M-11 11Q-7 8 0 8Q7 8 11 11'
       fill(sole+'V22H-11Z',rubber)
       line(sole,tread,1.1)
       if(lift){
        fill('M-8 10L-5 9L-3 12L-8 13ZM8 10L5 9L3 12L8 13Z',tread)
        fill('M-6 15L0 13L6 15L4 18H-4Z',stitch)
        line('M-5 16L0 15L5 16',rubber,1.3)
       }
       line(lift?'M-6 9Q0 6 6 9M-3 12L0 10L3 12':'M-7 12Q0 10 7 12M-5 15H5',stitch,1.15)
       line('M-8 12L-7 13M8 12L7 13M-4 15V17M4 15V17',tread,1.2)
       line(lift?'M-4 10H1':'M-5 13L2 12.5',panel,1.05)
      }else{
       fill('M-10 5L-6 6L-7 9L-5 12H-10ZM9 6L6 7L7 12H10Z',panel)
       fill('M-11 11Q0 13 11 11V17H-11Z',panel)
       line('M-11 11Q0 13 11 11',stitch,1.2)
       line('M-5 8H4M-5 14H1',light,1.45)
      }
     })
     line(shape,edge,2.1)
    }else if(view==='out'||view==='push'){
     const lifting=view==='push'
     // Viewed from behind, the toe cap disappears behind the instep.
     const shape=lifting?
      'M-9 -1Q-4 1 2 -2L8 -5Q16 -6 17 -1L17 3Q16 7 9 10L3 14Q-3 16 -9 12Q-12 8 -9 -1Z':
      'M-8 -1Q-4 1 3 -2L8 -5Q15 -8 16 -2L16 1Q16 5 10 9L3 14Q-3 16 -9 13Q-11 10 -10 6Z'
     fill(shape,white,edge,2.2)
     inside(shape,()=>{
      fill('M-13 -5H3L6 0L5 5L-1 10L-12 12Z',panel)
      fill('M-10 2L-3 3L3 1L5 4L3 7L-2 9L-10 8Z',white)
      fill('M-9 0L-5 1L2 -1L4 2L-1 4H-9Z',rubber)
      fill('M-7 0H-2V5H-7Z',stitch)
      line('M-6 2H-2',light,1.4)
      line('M-9 5Q-3 7 2 4L4 1M7 1L9 -1L13 0M8 -3L10 -2',stitch,1.2)
      fill('M3 7L8 2L10 3L6 7L3 8Z',panel)
      line('M10 -3Q14 -4 14 -1',light,1.6)
      const lip=lifting?'M-11 6Q-5 10 1 8Q11 4 18 -1':'M-11 9Q-5 13 2 10L11 5Q15 4 19 0'
      fill(lip+'L20 15L-12 18Z',panel)
      line(lip,stitch,1.15)
      if(lifting){
       fill('M-11 9Q-6 13 1 11L18 3L19 7L-8 19Z',rubber)
       line('M-6 12L-6 14M-1 12L0 14M4 10L5 12M10 7L11 10',tread,1.1)
      }else line('M-6 12L-2 12M5 9L10 6',light,1.4)
     })
     line(shape,edge,2)
    }else if(view==='in'||view==='tip'){
     const contact=view==='in'
     const shape='M-8 0L-5 -2Q-1 0 4 -2Q9 -3 10 2L15 5Q20 10 16 15Q10 20 1 17L-5 13Q-9 10 -9 6Z'
     fill(shape,white,edge)
     inside(shape,()=>{
      fill('M-10 -3H0L5 6L-1 12L-10 9Z',panel)
      fill('M-6 -2L-1 0L8 -2L11 6L3 8L-2 5Z',rubber)
      line('M0 2L6 1M2 5L8 3',light,1.8)
      line('M-7 4Q-4 6 -3 9M0 11Q3 6 12 5',stitch,1.2)
      fill('M4 10L8 7L14 7L15 10Z',light)
      const welt=contact?'M-10 9L-3 12Q8 17 18 9':'M-10 9L-3 12Q8 16 19 12'
      fill(welt+'V22H-10Z',panel)
      line(welt,stitch,1.15)
      if(contact){
       fill('M-7 13Q6 18 18 11L17 18H0Z',rubber)
       line('M3 16V18M8 16V18M13 15L14 17',stitch)
      }
     })
     line(shape,edge,2.05)
    }else{
     const shape='M-8 -1Q-2 3 4 -1L7 -2L12 2L16 3Q21 4 20 10L19 12Q16 15 6 14L-5 14Q-10 14 -10 10L-10 4Z'
     fill(shape,white,edge)
     inside(shape,()=>{
      fill('M-11 -4H8L12 4L6 9L-10 10Z',panel)
      fill('M-9 0L-4 1L3 0L1 4L-4 5H-10Z',rubber)
      fill('M-9 4L-5 5L-1 4L1 6L-3 9L-10 8Z',white)
      line('M2 0L7 6L5 9M5 9Q9 3 16 4',stitch,1.15)
      line('M3 2L8 1M6 4L10 3',light,1.6)
      fill('M10 8L13 6H18V8Z',light)
      const welt='M-11 10Q11 13 22 8'
      fill(welt+'V16H-11Z',panel)
      line(welt,stitch)
      line('M-7 12H-3M1 13H9L16 12',light,1.1)
     })
     line(shape,edge,2.1)
    }
   })
  }

  // Draw a tapered shin and a sock right through the shoe opening.
  // Knee and ankle positions are specific to each pose.
  function stocking(x,y,view,pitch,z,tilt){
   const a=Math.max(-4.4,Math.min(4.4,tilt))
   at(x,y,0,1,()=>{
    const top='M'+(a-6.3)+' '+(-6.6-a*.53)+'Q'+a+' -4 '+(a+6.3)+' '+(-6.6+a*.53)
    fill(top+'L6 2L-5 3Z',value('#fffaf4','#dfd6da'),edge,1.8)
    line('M'+(a-4.7)+' '+(-4.5-a*.5)+'Q'+a+' -2.1 '+(a+4.7)+' '+(-4.5+a*.5),value('#c4b9bc','#a397a0'),1.2)
   })
   shoe(x,y,view,pitch,z)
  }
  function shin(x,y,u,v,view,pitch,z=1){
   const n=Math.hypot(u-x,v-y)
   at(x,y,Math.atan2(x-u,v-y)*180/Math.PI,1,()=>{
    const d='M-6.6 -3Q-1 -9 5 -5Q8 -3 6.3 4L5.2 '+(n+2)+'L-5.3 '+(n+2)+'L-6.6 6Z'
    fill(d,value('#ffe2ba','#dcaf90'),edge,2.1)
    inside(d,()=>{
     fill('M-9 -7H6L8 0L-2 2L-4 7L-4 18H-8Z',value('#f7bd8f','#c38870'))
     fill('M-8 -6L7 -5V-2L-3 1L-8 3Z',value('#ed9677','#a26556'))
     fill('M1 3L5 2L4 11L1 12Z',value('#fff2d7','#ebc8ac'))
    })
   })
   stocking(u,v,view,pitch,z,5.5*(x-u)/(v-y))
  }
  function denim(body,lap,hem,folds,glow,detail){
   fill(body,'#454b70',edge,2.2)
   inside(body,()=>{
    fill('M40 106H101V111L79 112L74 114L56 112L40 114Z','#323653')
    fill(lap,'#363956')
    fill(folds,'#303553')
    fill(glow,'#585f88')
    line(detail,'#70799e',1.05)
    line(hem,'#27263c',1.8)
   })
   line(body,edge,2.15)
  }
  // A bent knee partly hides the inner edge of the forward hem.
  function knee(outer,shade,glow,lip){
   fill(outer,value('#ffe5bf','#ddaf91'))
   fill(shade,value('#f5b78b','#c58d73'))
   fill(glow,value('#fff0d1','#f0c9a6'))
   line(lip,edge,1.9)
  }
  function facingIn(){
   switch(frame){
    case 1:
     far=true;shin(71,121,55,131,'tip',12,.95)
     far=false;shin(76,122,84,140,'in',-6)
     denim('M55 107L87 107Q90 115 84 122L81 126Q78 128 73 127L69 125Q65 128 60 125Q52 121 53 115Z',
      'M75 107H91V129H71L79 117Z','M77 112Q82 117 85 119M65 125Q70 118 81 117',
      'M54 109L63 113L58 119L54 120ZM81 122L85 119L84 126H76ZM65 122L68 120L65 126L61 125Z',
      'M59 115L65 112L75 113L78 116L69 117L62 122L57 120Z','M58 118L64 114L69 114')
     knee('M67 125Q71 117 78 118Q82 119 83 124L86 129L74 133Z','M68 125Q72 117 80 119L75 120L71 126L74 133Z','M75 122L79 121L81 125L77 127Z','M74 133L67 125Q71 117 78 118Q82 119 83 124')
     break
    case 2:
     far=true;shin(88,121,85,131,'tip',8,.94)
     far=false;shin(63,125,61,141,'tip',-2,.99)
     denim('M55 107L86 107Q92 110 94 116L93 119Q87 124 78 124L74 122L72 125Q64 128 54 125Q51 121 53 114Z',
      'M76 107H98V129H72Z','M78 110Q74 115 74 122M78 122Q82 116 92 116',
      'M53 110H58L56 118L58 123L68 124L71 122L72 127H53ZM75 111L80 113L75 121Z',
      'M58 114L72 113L70 121L57 122ZM83 112L90 113L85 115L80 117Z','M59 119L60 115L65 114')
     break
    case 3:
     far=true;shin(87,123,95,141,'in',-5,.95)
     far=false;shin(54,123,40,138,'tip',10,.97)
     denim('M55 107H86Q89 109 91 113L94 120Q87 126 80 126L75 123L71 119L66 125Q61 129 54 125L47 120Q46 118 50 114Z',
      'M76 107H99V129L68 128L71 117Z','M77 111L71 119M74 121Q80 116 91 116',
      'M52 115L54 117L51 121L47 119ZM62 125L70 116L72 116L66 128ZM80 124L91 121L91 126L79 128Z',
      'M57 113H70L65 119L60 123L52 118ZM81 112L88 113L89 115L80 116Z','M54 117L58 114H63')
     break
    case 4:
     far=true;shin(81,125,79,141,'tip',-1,.96)
     far=false;shin(75,120,65,133,'tip',11,.98)
     denim('M55 107H87Q90 114 89 121L88 124Q82 127 75 125L70 121L67 124Q63 127 60 124L53 120Q51 114 55 107Z',
      'M81 107H93V130H68L75 119Z','M80 111L83 117M64 125Q68 116 77 115Q81 115 83 117',
      'M53 110H57L56 119L60 123L62 126L53 123ZM78 119L84 116L84 122L76 124Z',
      'M57 114L68 112H76L70 115L63 121L57 119Z','M59 117L66 113')
     knee('M66 124L70 119Q79 111 82 120Q82 124 77 128L74 130Z','M67 123L71 119L77 117L72 123L68 125Z','M73 121L78 119L79 123L75 125Z','M66 124L70 119Q79 111 82 120Q82 124 77 128L74 130')
   }
  }
  function facingOut(){
   switch(frame){
    case 1:
     far=true;shin(54,122,43,144,'push',3,1)
     far=false;shin(85,121,95,135,'out',-4,.96)
     denim('M52 107H86L91 113Q94 117 93 119Q91 123 83 125L78 125L70 119Q67 125 63 127Q56 122 46 120Q46 117 49 114Z',
      'M68 109L73 118L66 130H41V112Z','M68 112Q68 117 73 121M48 118Q57 117 64 125',
      'M51 110L56 112L52 118L47 119ZM63 114L68 118L66 123L62 121ZM72 118L83 123L92 119L89 126H77Z',
      'M72 111L83 112L90 116L87 119L80 121L74 117ZM53 113L60 115L55 116L51 115Z',
      'M76 114L81 114L86 117M55 114L58 115')
     break
    case 2:
     far=true;shin(66,119,56,134,'out',9,.9)
     far=false;shin(78,125,76,144,'out',3)
     denim('M52 107H87L89 117Q90 122 87 125Q80 128 69 125L67 122Q60 123 53 120L51 116Z',
      'M66 107L69 127H48V107Z','M69 112L68 120L70 125M53 118Q58 116 66 120',
      'M53 110L60 112L55 116L53 116ZM68 113L73 117L72 123L86 123L86 127H67Z',
      'M75 113L85 112L87 119L82 122L74 121ZM54 114L61 113L63 116H57Z',
      'M77 115L84 114L85 118')
     break
    case 3:
     far=true;shin(72,120,82,132,'out',-3,.92)
     far=false;shin(67,125,55,143,'push',-2)
     denim('M52 107H87Q90 112 87 119Q84 123 79 123L76 122L75 126Q72 130 69 129Q61 123 54 124Q51 122 51 119Z',
      'M84 110Q79 114 76 125H94V110Z','M80 113L76 121M54 121Q67 120 72 127',
      'M52 110L61 112L58 115L55 120L52 120ZM71 126L76 115L79 113L76 126L72 130ZM82 119L88 116L86 124H79Z',
      'M62 114L74 112L72 121L66 120L56 118Z','M60 117L64 115L70 115')
     break
    case 4:
     far=true;shin(62,125,60,144,'out',2,.96)
     far=false;shin(87,119,79,135,'out',8,.95)
     denim('M52 107H87Q94 112 94 118Q93 121 88 123L82 125L72 121L70 125Q60 127 52 124Q50 116 52 107Z',
      'M68 107L74 119L71 126H48V107Z','M67 112Q68 119 75 122M82 123Q86 117 93 117',
      'M51 116L55 118L56 123H66L69 117L71 123L68 127H50ZM71 116L80 120L88 116L84 124L76 122Z',
      'M71 112L85 111L91 116L83 118L76 117ZM54 113L62 114L65 117L61 119L55 119Z','M74 114H82L86 115')
     knee('M76 127L82 120Q92 111 94 121Q93 125 89 129L85 132Z','M77 127L83 120L91 117L85 122L79 128Z','M85 122L90 119L91 123L87 126Z','M76 127L82 120Q92 111 94 121Q93 125 89 129L85 132')
   }
  }
  // Each pant leg has its own contour from seat to cuff. Creases,
  // taper, bunching and the pocket stay with the same leg at crossover.
  function twill(d,shade,light,fold,cuff,pocket){
   const base=value('#ffebd1','#dfc7b4'), creases=value('#d39a78','#b78774')
   fill(d,base,edge,2.15)
   inside(d,()=>{
    fill(shade,value('#eec6a4','#c09c8b'))
    fill(light,value('#fff7e6','#edd9c6'))
    line(fold,creases,1.05)
    line(cuff,creases,1.3)
    if(pocket){
     const [x,y,r,w]=pocket
     at(x,y,r,1,()=>{
      c.scale(w,1)
      const flap='#895947'
      fill('M-5 0L5 0L5 6L3 8H-3L-5 6Z','#ffebd4',flap,1.35)
      fill('M-5 2H5L4 4H-3V6L-4 5Z','#ecc09c')
      line('M3 4V6M-2 5V6','#f0c4a9',1.1)
      fill('M-5.5 -4H5.5V.5L1 2L-5.5 1Z','#fff4dc',flap,1.35)
      line('M-4 -2H3','#fff',1.3)
      fill('M-1 -1H1V.5H-1Z','#b57c58')
     })
    }
   })
   line(d,edge,2.05)
  }
  function boot(x,y,view,angle,z=1){
   // The rolled hem hides the top of the sock, never the heel.

   at(x,y,0,1,()=>{
    fill('M-5 -9L6 -9L6 2L0 5L-6 3Z',value('#fffafa','#d0c4c7'),edge,1.85)
    line('M-4 -2L1 -1L5 -3',value('#cdc2c5','#a5979e'),1.4)
   })
   shoe(x,y,view,angle,view==='side'?z*.97:z)
  }
  function profile(){
   switch(frame){
    case 1:
     far=true;boot(56,140,'side',21,.97)
     twill('M69 104H90L82 118L69 129L66 134L61 138Q56 140 50 133L49 130L53 125L58 122L62 116Z',
      'M85 109L81 122L70 130L63 137L61 134L65 128L64 126L72 121ZM50 131L58 134L61 138L55 140Z',
      'M54 128L68 115L73 116L61 129L56 130Z','M59 123L61 123L63 125M65 128L67 126','M51 129Q54 134 62 135')
     far=false;boot(101,143,'side',-10)
     twill('M69 104H91L93 111L99 118Q103 122 102 125L107 133L108 136Q105 141 96 142L93 139L92 136L87 131L87 128L80 122L76 117Z',
      'M69 106H87L86 111L78 112L82 118L90 125L90 129L97 137L106 134L104 140L94 143L86 133L79 123Z',
      'M92 115L98 121L99 124L96 128L92 128L95 125ZM94 130L99 127L104 133L98 134Z',
      'M94 126L98 124L102 125M91 132L96 133M96 136L101 134','M94 138Q101 138 106 133',[86,115,-35,1.03])
     break
    case 2:
     far=true;boot(86,131,'side',21,.95)
     twill('M76 105H91L99 112Q104 116 100 122L96 126L95 129Q91 132 84 128L79 122L76 120Z',
      'M77 106L83 111L90 115L89 120L85 124L96 127L92 132L79 129Z',
      'M92 112L98 115L98 118L94 119L92 117L87 116Z',
      'M91 118L96 119M91 124L94 122','M82 121L91 126L95 126')
     far=false;boot(75,144,'side',0)
     twill('M67 104H91L87 116L85 123L84 127L85 131L83 136L84 138Q82 143 71 141L68 139L67 134L68 129L67 126L68 119L66 113Z',
      'M64 106H90L86 111L70 110L71 127L70 131L71 136L75 139L83 137L81 143H65Z',
      'M76 128H82V132L78 134H73ZM74 135L81 134L79 137H75Z',
      'M68 130L72 128L76 129M80 133L84 131M71 135L74 136','M69 138Q75 140 83 137',[77,116,6,1.02])
     break
    case 3:
     far=true;boot(100,144,'side',-3,.97)
     twill('M72 104H91L98 116L100 122L104 129L106 136L105 139Q101 142 94 141L91 136L90 133L86 130L85 126L79 121Z',
      'M74 106L88 114L89 122L95 134L98 138L104 136L100 143H88L80 120Z',
      'M91 114L97 120L98 126L95 131L92 126L94 124Z','M94 124H100M92 132L98 132','M93 138Q101 139 105 136')
     far=false;boot(54,140,'side',19)
     twill('M67 105H89Q88 112 84 117L76 124L72 126L66 133L63 134L60 138Q53 139 47 131L48 127L54 121L58 120L64 112Z',
      'M64 106L87 106L82 111L69 111L62 119L60 123L56 124L51 130L55 134L61 135L58 141L45 135L46 122Z',
      'M80 113L84 111L82 116L73 124L68 125L68 121ZM56 127L62 124L66 127L62 132L56 131Z',
      'M57 122L60 122L63 124M64 131L68 128M52 128L54 126','M50 128Q53 134 61 135',[71,116,39,1.05])
     break
    case 4:
     far=true;boot(78,144,'side',0,.98)
     twill('M66 105H89L87 117L85 125L86 130L85 136Q87 141 81 142L73 141L70 138L69 133L70 129L69 125L70 120Z',
      'M67 106H81V119L74 125L72 134L76 139L86 137V144H67Z',
      'M78 127L82 128V134L78 135L76 133Z','M72 132L75 130M80 135L83 134','M71 138L79 139L85 137')
     far=false;boot(78,132,'side',27,.96)
     twill('M67 105H91L96 111Q102 117 97 124L93 127L88 133Q82 134 74 125L75 121L79 118L72 115L67 111Z',
      'M68 105L89 107L73 110L81 114L85 118L80 122L79 126L86 131L92 127L86 136L71 126Z',
      'M91 111L97 116L96 120L91 121L87 119ZM85 122L92 123L87 128L82 125Z',
      'M82 118L86 118L89 121M91 124L95 123M83 125L86 126','M76 122Q81 128 89 130',[84,113,-53,.86])
   }
  }
  function backQuarter(){
   switch(frame){
    case 1:
     far=true;boot(49,144,'push',3,.99)
     twill('M59 105H79L76 116L70 123L65 128L62 130L58 137L55 141Q50 143 42 136L43 132L46 129L49 123L54 119Z',
      'M60 106H78L72 116L66 124L58 129L57 133L52 137L46 135L50 141L56 144L82 123Z',
      'M54 121L63 113L66 114L62 120L54 127L49 130Z',
      'M49 126L55 125L57 126M55 134L61 130','M44 133Q48 138 56 138')
     far=false;boot(100,136,'out',-4,.97)
     twill('M66 105H91L94 111L100 117L101 121L106 127L106 130Q102 136 94 135L89 130L88 128L84 127L79 122L75 121L69 118L66 114Z',
      'M65 106H89L85 111L74 111L76 117L84 121L88 125L93 126L98 132L105 129L104 136H92L63 118Z',
      'M94 116L99 120L98 123L94 123L91 120ZM92 127L98 125L102 128L99 131L96 131Z',
      'M90 125L95 123L99 123M91 128L95 129M80 120L82 121',
      'M92 131Q99 133 104 127',[87,115,-37,.85])
     break
    case 2:
     far=true;boot(63,132,'out',10,.92)
     twill('M59 105H76L80 116L75 122L69 129Q64 132 56 125L56 122L60 116L57 113Z',
      'M57 106L77 108L72 118L64 120L61 125L68 128L63 132L52 128Z',
      'M60 112L67 112L69 116L62 119L58 119Z',
      'M60 117L65 117L68 119','M58 122Q62 127 70 127')
     far=false;boot(82,144,'out',4)
     twill('M72 105H92L93 114L92 119L91 124L90 127L92 131L90 139Q86 143 76 141L74 138L74 132L75 129L73 125L73 120L70 116Z',
      'M71 106H92L91 110L78 111L77 119L79 125L77 131L78 136L82 139L90 137L89 143H72Z',
      'M80 115L85 113L84 119L80 122ZM78 130L83 128H87L89 133L86 136L80 136Z',
      'M76 129L82 127L85 128M86 133L90 132M77 136L81 137',
      'M75 138Q82 140 90 137',[87,116,4,.87])
     break
    case 3:
     far=true;boot(87,133,'out',-3,.93)
     twill('M72 106H91L94 119L95 124L94 128Q90 133 82 131L79 128L76 124L73 122L70 114Z',
      'M77 106L88 108L90 120L85 125L89 130L85 134L73 129Z',
      'M88 113L91 116L92 122L88 125L85 122Z',
      'M88 124L91 123L93 124','M80 127Q88 131 94 125')
     far=false;boot(60,143,'push',-1)
     twill('M59 105H91L91 111Q91 116 86 120L80 125L76 127L73 132L69 135L68 139Q63 143 54 137L53 134L56 127L58 126L62 119L60 116L58 112Z',
      'M59 106L89 106L86 110L69 111L65 115L67 119L65 124L60 130L59 135L65 139L59 141L50 137L55 125L57 112Z',
      'M68 112H78L75 117L69 118L67 116ZM65 126L72 122L77 123L73 128L67 133L60 132Z',
      'M64 117L69 118M58 127L63 126L65 127M67 133L72 130',
      'M55 133Q59 139 68 136',[81,115,32,.89])
     break
    case 4:
     far=true;boot(65,145,'out',2,.96)
     twill('M59 105H80L76 119L75 126L73 131L74 137Q73 143 60 141L57 137L58 129L57 126L59 118L57 113Z',
      'M57 106H77L67 112L62 122L62 129L60 136L65 139L73 137V144H55Z',
      'M65 123H72L71 131L64 135L61 131Z',
      'M58 128L64 126L68 128M68 134L72 133','M59 138Q65 140 73 137')
     far=false;boot(83,134,'out',8,.96)
     twill('M71 105H92L97 111L99 115Q100 119 96 123L91 127L88 131Q83 132 76 126L76 123L80 118L75 117Q70 114 71 105Z',
      'M70 106H90L88 109L77 110L79 115L85 117L83 120L80 124L82 128L88 129L83 134L73 129L74 118Z',
      'M90 112L95 115L95 119L89 122L86 120ZM84 124L90 122L92 124L89 127L83 127Z',
      'M81 118L86 119L88 121M91 124L94 122',
      'M77 123Q83 128 90 128',[89,114,-42,.84])
   }
  }
  function boyFront(contact){
   if(contact){
    far=true;shin(79,120,82,131,'toeDown',-4,.88)
    far=false;shin(60,121,57,139,'roll',5,1)
    denim('M53 106H87L89 117L88 121Q82 124 74 122L70 120L67 125Q60 127 51 124L50 119Z',
     'M72 109L92 111V127L75 126L69 118Z',
     'M70 113L70 120M52 123Q58 114 67 120M74 120Q80 122 87 119',
     'M51 111H56L54 118L51 123ZM65 115L69 114L70 123L67 124ZM74 118L82 120L87 117V120L77 121Z',
     'M55 112L67 113L64 116H58L54 118ZM76 114L84 113V118L79 117Z',
     'M56 115L61 114M82 115H84')
    knee('M52 133L53 123Q54 117 60 117Q66 117 67 123L65 133Z',
     'M53 124Q56 116 63 118L57 122L56 132L53 132Z',
     'M59 120Q65 119 65 124L62 127L59 124Z',
     'M52 132L53 123Q54 117 60 117Q66 117 67 123L65 133')
   }else{
    far=true;shin(79,119,80,136,'toeDown',-3,1.02)
    far=false;shin(61,125,60,142,'flatFront',2)
    denim('M53 107H87L89 115L90 119L88 121Q80 124 73 120L70 119L69 125Q60 128 51 125L51 118Z',
     'M74 108H92L92 122H70Z',
     'M70 112L70 120M53 123Q61 125 68 123M72 120Q80 112 88 119',
     'M52 111H56L55 117L54 123H67L69 121V126H50ZM70 115L77 113L73 119L70 120Z',
     'M57 114H67L66 121L56 122ZM76 113H84L86 116L78 115L73 117Z',
     'M57 117L61 115H65M77 115L82 114')
    far=true
    knee('M73 128L73 120Q78 113 84 118L86 121L86 128Z',
     'M74 127L74 120L79 116L77 120L76 126Z','M79 121H83L83 124H79Z',
     'M73 128L73 120Q78 113 84 118L86 121L86 128')
   }
  }
  function boyBack(contact){
   if(contact){
    far=true;shin(79,121,80,133,'flatBack',-2,.95)
    far=false;shin(60,125,58,140,'heel',3,1.01)
    denim('M52 108H88L90 117L89 121Q83 123 76 123L71 120L69 125L66 127Q59 123 51 126Q49 123 50 118Z',
     'M72 108H93V125H72L70 119Z',
     'M70 111Q69 117 72 121M51 123Q59 120 68 125M77 120Q83 120 88 118',
     'M50 114H54L53 120L50 122ZM67 114L70 117L70 122L65 121ZM78 118L88 116L86 121H76Z',
     'M55 113L65 114L66 120L62 119L54 120ZM74 114L86 113L85 116L75 117Z',
     'M56 115H62L64 116M76 115H81')
   }else{
    far=true;shin(60,122,58,128,'liftHeel',4,.98)
    far=false;shin(79,124,80,142,'flatBack',-2,1)
    denim('M52 107H88L89 118L89 125Q81 127 72 125L70 120L68 123Q61 120 51 123Q49 120 51 114Z',
     'M50 108H70L69 125L48 126Z',
     'M70 112V120M52 120Q61 118 68 121M73 123Q82 125 88 122',
     'M52 113L54 119L64 118L68 119L68 123H50ZM71 115L74 118L73 123H88V126H70Z',
     'M54 114L65 113L66 117L55 118ZM75 113L86 114L87 121L76 122Z',
     'M55 115H61M77 115H84L85 118')
   }
  }

  function boySide(){
   switch(frame){
    case 1:
     far=true;shin(60,122,49,140,'side',20,.98)
     far=false;shin(84,123,94,142,'side',-11)
     denim('M62 107H84L91 116Q94 119 92 121Q86 126 78 128L72 122L68 127Q61 123 53 120L54 117Z',
      'M62 107H70L78 122L66 130L51 122Z',
      'M64 112Q66 117 74 124M55 118L68 124M78 125Q86 123 91 118',
      'M56 116L60 114L60 118L64 121L53 119ZM68 115L72 118L78 124L86 122L79 128L72 123Z',
      'M69 112L82 112L89 118L81 122L76 121L70 116ZM60 115L62 113L65 118Z',
      'M74 114H81L85 117')
     break
    case 2:
     far=true;shin(88,119,82,131,'side',21,.95)
     far=false;shin(70,124,69,144,'side',0)
     denim('M61 108H85L92 114L91 117Q84 118 82 123L80 122L79 126Q69 128 59 125L59 118Z',
      'M80 108H92L95 119L78 124Z',
      'M81 111L80 122M82 120Q86 116 91 116M61 123Q70 125 78 123',
      'M59 110H65L62 118L62 123L70 124L78 122V126H58ZM80 114L83 114L81 122Z',
      'M64 113H76L78 120L73 122H63ZM84 112L89 114L84 116Z',
      'M65 118L67 115H73')
     break
    case 3:
     far=true;shin(84,123,94,144,'side',-5,.97)
     far=false;shin(59,123,47,140,'side',19)
     denim('M61 108H85L92 118L92 121L84 125L77 127L72 122L67 128Q59 122 51 120L52 118Z',
      'M81 107H94V130H74L70 123Z',
      'M80 111Q78 116 71 123M54 118Q62 120 67 125M80 124L90 119',
      'M52 116L60 111L57 117L52 120ZM74 117L71 124L67 128L65 125ZM76 120L80 123L90 118V122L77 127Z',
      'M63 112H75L73 117L66 123L59 119ZM83 113L86 114L89 117L82 119L78 118Z',
      'M61 117L65 114H72')
     break
    case 4:
     far=true;shin(70,124,68,145,'side',0)
     far=false;shin(87,120,80,130,'side',24,.96)
     denim('M61 107H86L92 114L91 117Q83 118 81 124L77 122L76 125Q66 127 59 124L59 115Z',
      'M59 108H67L79 122L76 127L58 125Z',
      'M61 112Q63 118 78 122M62 122L74 123M80 122Q84 116 90 116',
      'M61 114L67 119L72 120L76 125L62 124ZM76 119L84 116L80 123Z',
      'M66 112H83L88 115L81 116L78 119L70 117ZM62 118L66 121L62 121Z',
      'M69 114L75 115L82 114')
     knee('M76 125L81 118Q86 114 91 117Q96 120 91 125L86 130Z',
      'M77 125L82 118L88 116L83 121L80 126Z','M84 120L89 119L91 121L86 125L82 125Z',
      'M76 125L81 118Q86 114 91 117Q96 120 91 125L86 130')
   }
  }
  // Front and back views share the same shoe stages as the shorts.
  // The outer pockets follow the thighs, leaving the knee folds visible.
  function girlFront(contact){
   if(contact){
    far=true;boot(82,130,'toeDown',-4,.88)
    twill('M66 102H87L89 111L90 117L89 122L89 125Q84 129 76 126L73 123L73 120L70 117L67 112Z',
     'M68 105H89V111H74L75 119L74 122L78 126L87 124L86 130L70 131Z',
     'M75 112L81 111L82 117L78 120L75 119ZM79 122L85 121L84 124L79 125Z',
     'M75 120L79 120L81 121M85 123L88 122','M75 123Q81 126 89 123',[85,114,-6,.71])
    far=false;boot(57,139,'roll',4)
    twill('M53 103H71L72 112L70 119L69 126L67 130L67 134Q65 139 53 137L50 134L49 129L50 126L49 122L50 115Z',
     'M50 105H73V109L61 111H54L55 120L52 125L54 131L56 134L65 133L63 138H46Z',
     'M59 112L68 110L68 117L64 121H60L57 118ZM56 126L60 124L65 125L62 130L55 131Z',
     'M55 124L59 122L64 123M51 129L55 130M64 130L67 129',
     'M51 133Q58 136 66 133',[54,115,8,.78])
   }else{
    far=true;boot(80,136,'toeDown',-3,1.01)
    twill('M68 102H87L89 113L90 118L89 121L90 127L87 132Q82 135 74 132L72 127L72 123L70 119Z',
     'M68 102H90L89 111L75 110L73 116L75 122L74 125L79 129L88 127L87 133L69 131Z',
     'M74 113L82 111L82 118L78 119L74 117ZM76 122L84 121L87 125L79 128Z',
     'M72 120L77 119L80 120M84 124L88 123','M74 129Q81 132 89 128',[85,114,-3,.74])
    far=false;boot(60,142,'flatFront',1)
    twill('M53 102H71L70 116L69 122L68 127L69 131L68 137Q66 141 54 140L51 137L51 132L50 129L51 125L50 120Z',
     'M49 105L70 106V109L59 111H55L55 125L54 130L55 134L59 137L67 136L66 141L49 140Z',
     'M61 113L68 111L66 122H60ZM55 130L60 128L65 129L66 133L61 135L55 134Z',
     'M53 127L57 126L63 127M63 133L68 131M53 135H56','M52 137Q59 139 67 136',[55,117,4,.78])
   }
  }

  function girlBack(contact){
   if(contact){
    far=true;boot(80,134,'flatBack',-2,.95)
    twill('M66 103H87L89 112L89 118L88 123L89 126L86 130Q80 132 74 130L72 127L73 124L70 119L68 117Z',
     'M67 104H90V111L77 111L74 115L77 121L75 127L81 129L89 126L86 132H69Z',
     'M77 112H82L81 119H77ZM78 122L84 121L86 124L80 126L76 124Z',
     'M74 120L78 119L82 120M84 125L88 123','M74 127Q78 130 88 127',[85,115,-4,.71])
    far=false;boot(59,140,'heel',2)
    twill('M52 103H71L71 117L69 121L69 126L67 131L67 135Q63 139 52 137L50 133L51 129L49 125L50 121L49 118L50 112Z',
     'M49 105H71L70 110L55 111L56 123L53 126L55 129L55 134L65 134L62 139H47Z',
     'M58 112L68 111L68 117L63 120L58 118ZM57 126L63 124L67 126L64 131L58 132Z',
     'M59 117L65 118M53 125L59 124L63 125M62 130L67 129',
     'M52 134Q59 132 66 135',[54,117,4,.75])
   }else{
    far=true;boot(58,128,'liftHeel',4,.98)
    twill('M52 102H74L69 118L67 121L67 125L64 127Q57 125 51 127L50 124L51 122L50 118L51 110Z',
     'M51 106H73L71 111L56 111L57 118L54 121L55 126L66 124V129H47Z',
     'M61 111H68V117L62 119L60 116ZM58 121L65 120L66 123L61 124Z',
     'M56 119L61 120L65 119M54 123L57 122','M52 124Q59 122 66 124',[55,114,0,.71])
    far=false;boot(80,143,'flatBack',-2)
    twill('M69 102H88L89 113L90 119L89 124L90 128L88 132L89 136L86 140Q80 142 73 139L71 136L72 130L71 127L71 122L69 118Z',
     'M69 104H89V110L74 111L75 117L74 124L76 130L75 135L80 138L87 136L85 143H69Z',
     'M75 112H82L81 122L76 123ZM76 130L83 128L87 130L85 135L77 134Z',
     'M74 118L80 119M73 128L77 126H83M84 133L88 132',
     'M73 137Q80 140 88 136',[85,118,-4,.78])
   }
  }
  function girlQuarter(){
   switch(frame){
    case 1:
     far=true;boot(62,132,'tip',11,.95)
     twill('M78 102H95L95 112L89 119L82 121L75 126L72 126L67 130L62 130Q55 128 55 121L59 118L65 117L76 110Z',
      'M94 106L95 115L76 129L63 132L57 127L65 127L72 122L82 115Z',
      'M62 120L71 117L76 118L72 122L62 125Z','M64 118L68 120M71 125L76 122',
      'M58 120Q59 127 68 128')
     far=false;boot(93,140,'in',-6)
     twill('M63 102H84L87 109L92 114L95 119L96 123L101 130L100 134Q95 139 87 137L80 131L77 130L73 124L68 122L63 115L62 111Z',
      'M61 104H86L85 109L71 111L69 116L76 119L81 126L85 127L86 132L92 134L97 131L95 139L79 138L62 121Z',
      'M78 112L85 111L90 115L91 121L85 123L81 119ZM86 126L92 125L95 131L89 132Z',
      'M81 124L85 122L90 123M83 130L86 130M92 131L96 129','M85 134Q93 136 99 131',[73,115,-34,.96])
     break
    case 2:
     far=true;boot(91,131,'tip',10,.93)
     twill('M77 102H95L100 110L103 115L103 119L100 122L99 127Q96 131 85 127L80 120L78 116Z',
      'M79 106H96L95 109L85 112L89 117L86 121L90 126L97 125L96 132L79 128Z',
      'M91 112L96 111L101 116L99 120L91 119Z','M88 117L94 119M96 122L101 120','M85 124Q93 128 99 124')
     far=false;boot(68,141,'tip',-3,.99)
     twill('M63 102H84L85 111L81 118L79 125L78 129L78 134L75 138Q69 141 60 137L59 132L60 128L59 123L61 119Z',
      'M61 104H85L83 109L69 110L65 117L65 125L62 130L65 135L75 135L74 141H57Z',
      'M73 113H81L77 123L73 124ZM68 128L75 127L76 131L70 134L65 132Z',
      'M63 126L69 125L73 126M72 132L78 130M64 133L67 134','M61 135Q67 139 76 135',[67,116,12,.94])
     break
    case 3:
     far=true;boot(102,141,'in',-5,.95)
     twill('M79 103H95L100 111L105 118L106 124L110 131L110 136Q105 140 96 139L92 134L91 131L86 128L82 121L77 118Z',
      'M77 106H96L94 111L87 114L94 126L98 128L99 134L103 136L109 133L105 140L91 138L78 122Z',
      'M95 111L98 113L103 120L102 125L98 122ZM99 129L104 126L107 133L102 134Z',
      'M96 125L101 124L105 124M95 132L99 133','M95 136Q104 138 109 133')
     far=false;boot(45,138,'tip',10,.97)
     twill('M63 102H85L83 112L77 119L69 124L65 126L53 134L49 136Q42 135 38 127L41 123L49 118L53 118L59 112Z',
      'M60 105H86L83 110L67 111L61 115L58 119L54 123L48 124L46 128L51 132L55 132L50 138L40 133L40 120Z',
      'M66 122L74 115L79 115L69 122ZM53 125L61 122L62 126L54 132L50 130Z',
      'M49 120L53 120L58 122M57 130L62 128M46 126L49 125','M41 124Q43 132 51 133',[62,115,44,.99])
     break
    case 4:
     far=true;boot(86,141,'tip',-1,.96)
     twill('M78 103H95L96 116L95 125L96 128L94 135L92 138Q85 141 79 137L77 132L78 127L77 123L75 115Z',
      'M75 106L94 106L92 114L84 115L81 125L80 132L83 136L94 134L90 140L74 139Z',
      'M88 113H94L92 125L86 124ZM84 129L92 127L92 131L87 134L82 132Z',
      'M79 126L84 125L89 126M90 133L94 131','M79 135Q87 139 94 135')
     far=false;boot(71,133,'tip',10,.97)
     twill('M63 103H85L90 110Q92 114 89 119L84 124L81 128L76 132Q65 131 63 122L66 117L62 113Z',
      'M61 104H86L84 110L72 111L70 116L73 120L68 123L72 128L79 127L76 133L61 127Z',
      'M79 111L86 111L88 115L86 119L81 120ZM75 122L82 121L80 125L75 127L71 125Z',
      'M74 120L78 118L83 119M81 123L85 122','M65 120Q67 128 79 129',[71,113,-22,.85])
   }
  }
  if(row===0||row===4||row===5||row===9){
   // Keep the waist centred, switching the stepping foot on beats 3 and 4.
   const center=[70,0,0,0,70,76,0,0,0,67][row]
   c.save();c.translate(center,0);c.scale(frame>2?-1:1,1);c.translate(-70,0)
   const contact=frame===1||frame===3
   if(row===0)boyFront(contact)
   if(row===4)boyBack(contact)
   if(row===5)girlFront(contact)
   if(row===9)girlBack(contact)
   c.restore()
  }else if(row===1)facingIn()
  else if(row===2)boySide()
  else if(row===3)facingOut()
  else if(row===6)girlQuarter()
  else if(row===7)profile()
  else if(row===8)backQuarter()
 }

 // Use the original standing pose only for stills and the fixed upper body.
 // No walking legs or footwear are read from the old sheet.
 const hems=[110,110,110,110,111,106,106,107,108,107]
 const cache=new WeakMap()
 function step(ctx,im,row,frame){
  const y=row*160
  if(!frame){ctx.drawImage(im,0,y,140,160,0,0,140,160);return}
  if(!cache.has(im))cache.set(im,[])
  const frames=cache.get(im),id=4*row+frame-1
  if(!frames[id]){
   const cell=document.createElement('canvas')
   cell.width=140;cell.height=160
   const cc=cell.getContext('2d'),cut=hems[row]
   cc.drawImage(im,0,y,140,cut,0,0,140,cut)
   cc.save()
   cc.beginPath();cc.rect(0,cut,140,160-cut);cc.clip()
   drawSteps(cc,row,frame)
   cc.restore()
   frames[id]=cell
  }
  ctx.drawImage(frames[id],0,0)
 }
 function create(period){
  let surface,ctx,lastImage=null,previous=-1,oldShade,walking=false
  function reset(){walking=false;previous=-1}
  function paint(c,im,girl,dir,stride,moving,w,h,sole,shade=null){
   const row=(girl?5:0)+Math.min(dir,8-dir)
   const frame=moving?1+Math.floor(4*stride/period)%4:0
   const key=row*5+frame
   walking=moving
   if(!surface){
    surface=document.createElement('canvas');surface.width=140;surface.height=160
    ctx=surface.getContext('2d')
   }
   if(previous!==key||oldShade!==shade||lastImage!==im){
    ctx.clearRect(0,0,140,160)
    step(ctx,im,row,frame)
    if(shade){
     ctx.globalCompositeOperation='source-atop'
     ctx.fillStyle=shade;ctx.fillRect(0,0,140,160)
     ctx.globalCompositeOperation='source-over'
    }
    previous=key;oldShade=shade;lastImage=im
   }
   const lift=frame&&!reduced.matches&&frame%2===0?h/160:0
   c.drawImage(surface,-w/2,sole-h-lift,w,h)
  }
  return {paint,reset,active:()=>walking}
 }
 return {create,face}
})()
const roomWalk=TravelerGait.create(152);
const player={x:1220,y:856,face:0,stride:0,moving:false};
let mode='load',progress=0,kid=0,demo=1,target=null,heldAct=null,burst=null,pad=null,goal=null;
let touch=navigator.maxTouchPoints>0;
function save(){link.advance(progress)}
kid=link.kid;progress=link.progress;demo=0;
function drawPiece(o,shadow=true){
 ctx.save();if(shadow){ctx.shadowColor='#53180066';ctx.shadowBlur=o.w>150?10:5;ctx.shadowOffsetX=o.w>150?6:3;ctx.shadowOffsetY=o.w>150?8:4}
 ctx.drawImage(o.src,o.x,o.y,o.w,o.h);ctx.restore();
 if(o.id==='board'||o.id==='cabinet')paintCollection(o.id)
}
function highlightObject(o){
 ctx.save();ctx.translate(o.x,o.y);ctx.lineJoin='round';
 ctx.shadowColor='#ffbe13';ctx.shadowBlur=18;ctx.strokeStyle='#ffb5299c';ctx.lineWidth=10;ctx.stroke(o.path);
 ctx.restore();outline(ctx,[o.x,o.y,o.path,0,0,1])
}
function world(){
 ctx.drawImage(sprites[0],0,0,W,H);

 ctx.save();ctx.translate(OFFSET_X,OFFSET_Y);ctx.scale(SCALE,SCALE);
 for(const o of models){

  drawPiece(o)
 }
 if(mode==='tour'&&progress>0){
  const o=actions[progress-1];
  ctx.fillStyle='rgba(10,19,40,.64)';ctx.fillRect(-OFFSET_X/SCALE,-OFFSET_Y/SCALE,W/SCALE,H/SCALE);
  drawPiece(o,false);highlightObject(o)
 }else if(mode==='play'&&target)highlightObject(target)
 ctx.restore()
}
function drawPlayer(){
 actor.clearRect(0,0,W,H);
 if(mode==='outside'||(mode==='tour'&&progress>0))return;
 const {x,y,face,moving,stride}=mode==="tour"?{...player,x:1412,y:658}:player;
 actor.save();actor.translate(x,y);actor.fillStyle='#321a2347';actor.beginPath();actor.ellipse(0,-3,75,16,0,0,7);actor.fill();
 actor.scale(face>4?-1:1,1);
 roomWalk.paint(actor,sprites[2],kid,face,stride,moving,heroWidth,heroHeight,4);actor.restore()
}
function preview(canvas,o){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 c.clearRect(0,0,w,h);c.save();c.shadowColor='#562e2855';c.shadowOffsetY=3;c.shadowBlur=5;
 if(!o)c.drawImage(sprites[2],20,kid*800,100,105,0,6,w,h*1.05);
 else{
  const k=Math.min(w*.84/o.w,h*.86/o.h);
  c.drawImage(o.src,(w-o.w*k)/2,(h-o.h*k)/2,o.w*k,o.h*k);
  if(o.id==='board'||o.id==='cabinet'){
   c.shadowColor='transparent';
   c.drawImage($('room'),OFFSET_X+o.x*SCALE,OFFSET_Y+o.y*SCALE,o.w*SCALE,o.h*SCALE,(w-o.w*k)/2,(h-o.h*k)/2,o.w*k,o.h*k)
  }
 }
 c.restore()
}
function release(){heldAct=null;delete act.dataset.held}
function endBurst(){burst=null;$('glow').hidden=true;act.style.background=''}
function reset(){
 held.clear();pad=null;goal=null;stick.hidden=true;player.moving=false;target=null;release();act.hidden=true;endBurst()
}
function change(m){
 reset();mode=m;if(link)link.playing=m==='play';

 $('mobileKey').hidden=m!=='play'||!inTokyo;
 $('deskStatus').hidden=m!=='play'||inTokyo;$('tokyoLabel').hidden=!inTokyo;
 layer.hidden=!['tour','peek','display','journal'].includes(m);
 $('display').hidden=m!=='display';
 layer.classList.toggle('tour',m==='tour');
 $('story').hidden=m!=='tour';$('peek').hidden=m!=='peek';
 $('outside').hidden=m!=='outside';
 world();drawPlayer()
}
function showTour(){
 change('tour');
 const o=actions[progress-1];
 $('heading').textContent=o?o.name:'나';
 $('line').textContent=o?o.tip:'휴, 여행도 좋지만 집이 최고야~';
 $('dots').replaceChildren();
 if(o)actions.forEach((_,i)=>{const n=document.createElement('i');n.className=i+1===progress?'now':i<progress?'done':'';$('dots').append(n)});
 $('dots').setAttribute('aria-label',o?actions.length+'개 중 '+progress+'번째':'도착');
 preview($('icon'),o)
}
function advance(){
 if(mode!=='tour')return;
 progress++;save();if(progress<=actions.length)showTour();else play()
}
function play(){change('play');videoPhone.sync();select();position(performance.now())}
function enter(){
 roomWalk.reset();Object.assign(player,{x:1220,y:856,face:0,stride:0});
 if(progress<=actions.length)showTour();else play()
}
$('next').onclick=advance;
$('return').onclick=()=>{videoPhone.arrive();enter()};
$('exit').onclick=()=>{if(mode==='peek'){if(link)link.back();else change('outside')}};
function dismiss(){if(mode==='journal'){journal.back();return}if(mode==='display'){leaveDisplay();return}if(mode==='peek')play()}
document.querySelectorAll('.close').forEach(n=>n.onclick=dismiss);
let outside=null;
layer.addEventListener('pointerdown',e=>{if(outside||!e.isPrimary||e.button!==0||e.target!==layer){outside=null;return}outside={id:e.pointerId,x:e.clientX,y:e.clientY}});
layer.onpointercancel=()=>outside=null;
layer.onpointerup=e=>{
 const a=outside;outside=null;
 if(!a||a.id!==e.pointerId||e.target!==layer||Math.hypot(e.clientX-a.x,e.clientY-a.y)>9)return;
 e.preventDefault();if(mode==='tour')advance();else dismiss()
};
function use(o){
 if(!o||target!==o||mode!=='play')return;
 if(o.id==='phone'){videoPhone.open();return}
 if(o.id==='book'){library.show();return}
 if(o.id==='pc'){journal.open(o.id);return}
 if(o.id==='board'||o.id==='cabinet'){openDisplay(o.id);return}
 change('peek');$('label').textContent=o.name;$('extra').textContent=o.desc;
 $('exit').hidden=o.id!=='door';preview($('large'),o);
}
function dist(o){
 const reach=o.id==='cabinet'?45:o.id==='door'?23:0;
 const dy=player.y-o.ay;
 return Math.hypot(Math.max(0,Math.abs(player.x-o.ax)-reach),dy*(dy<0?.85:1.15))
}
function select(){
 if(inTokyo)return;
 if(heldAct&&target===heldAct.o&&dist(target)<=156)return;
 if(heldAct)release();
 let best=actions.reduce((a,b)=>dist(a)<dist(b)?a:b);
 if(target&&dist(target)<dist(best)+16&&dist(target)<156)best=target;
 if(dist(best)>(target===best?156:139))best=null;
 act.querySelector('small').hidden=touch;
 if(target===best)return;
 target=best;endBurst();act.hidden=!best;world();
 if(best){act.querySelector('b').textContent=best.verb;act.setAttribute('aria-label',best.name+' 살펴보기');if(!reduced.matches)burst=performance.now()}
}
function position(t){
 if(!target)return;
 if(!heldAct){
  const w=$('game').clientWidth,h=$('game').clientHeight;
  const left=clamp(player.x*w/W-50,7,w-107),top=clamp((player.y-heroHeight+4)*h/H-64,6,h-56);
  act.style.left=left+'px';act.style.top=top+'px';
  if(burst!==null){$('glow').style.left=left-90+'px';$('glow').style.top=top-117+'px'}
 }
 if(burst!==null){
  const f=clamp((t-burst)/600,0,1);
  if(f>=1||reduced.matches)endBurst();else{$('glow').hidden=false;paintBurst(f)}
 }
}
act.onpointerdown=e=>{
 if(heldAct||!target||e.button!==0)return;
 heldAct={id:e.pointerId,o:target};act.setPointerCapture(e.pointerId);act.dataset.held='';
};
act.onpointerup=e=>{
 if(heldAct?.id!==e.pointerId)return;
 const r=act.getBoundingClientRect(),o=heldAct.o;release();
 if(e.clientX>=r.left-6&&e.clientX<=r.right+6&&e.clientY>=r.top-7&&e.clientY<=r.bottom+7)use(o)
};
act.onpointercancel=act.onlostpointercapture=e=>{if(heldAct?.id===e.pointerId)release()};
act.onclick=e=>{if(e.detail===0)use(target)};
// Feet travel over the exposed floor, including the front corners of the room.
function topEdge(x){return x<635?549:x<1053?590:x<1320?562:x<1450?527:Math.max(535,x-890)}
function bound(x,y){if(inTokyo)return {x:clamp(x,120,1550),y:clamp(y,661,888)};x=clamp(x,514,1570);y=clamp(y,topEdge(x),902);return {x,y}}
function tap(e){
 const r=$('room').getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
 if(inTokyo){goal=bound(x,y);return}
 const ax=(x-OFFSET_X)/SCALE,ay=(y-OFFSET_Y)/SCALE;
 const onStatus=!$('deskStatus').hidden&&[...$('deskStatus').children].some(b=>{
  if(b.hidden)return false;
  const box=b.getBoundingClientRect();
  return e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom
 });
 const obj=onStatus?objs.phone:actions.find(o=>ctx.isPointInPath(o.path,ax-o.x,ay-o.y,'evenodd')) ||
  (Math.abs(ax-966)<40&&Math.abs(ay-350)<48 ? objs.phone : null);
 if(obj){
  // On short screens, leave extra room between the action and the monitor.
  const desk=obj.id==='phone'||obj.id==='pc';
  goal={x:obj.ax,y:desk?clamp(684+64*H/r.height,760,823):obj.id==='board'&&r.height<480?598:obj.ay+60};
  return
 }
 if(x>=505&&y>topEdge(x))goal=bound(x,y)
}
const floor=$('room');
floor.onpointerdown=e=>{
 if(mode!=='play'||pad||e.button!==0||!e.isPrimary)return;
 touch=e.pointerType!=='mouse';goal=null;pad={id:e.pointerId,x:e.clientX,y:e.clientY,a:0,b:0,moved:false};
 const r=floor.getBoundingClientRect();
 stick.style.left=e.clientX-r.left-52+'px';stick.style.top=e.clientY-r.top-52+'px';stick.firstChild.style.transform='';
 stick.hidden=false;floor.setPointerCapture(e.pointerId)
};
floor.onpointermove=e=>{
 if(pad?.id!==e.pointerId)return;
 const x=e.clientX-pad.x,y=e.clientY-pad.y,l=Math.hypot(x,y),f=clamp((l-9)/25,0,1)/Math.max(l,1),k=29/Math.max(29,l);
 if(l>9){pad.moved=true;stick.hidden=false}
 pad.a=x*f;pad.b=y*f;stick.firstChild.style.transform='translate('+x*k+'px,'+y*k+'px)'
};
floor.onpointerup=floor.onpointercancel=floor.onlostpointercapture=e=>{
 if(pad?.id!==e.pointerId)return;
 if(e.type==='pointerup'&&!pad.moved&&Math.hypot(e.clientX-pad.x,e.clientY-pad.y)<9)tap(e);
 pad=null;stick.hidden=true
};
const motion=/^(Arrow(Up|Left|Down|Right)|Key[WASD])$/;
window.addEventListener('keydown',e=>{
 if(mode==='phone'||mode==='lab'||mode==='library'||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.keyCode===229)return;
 if(mode==='tour'&&['Enter','Space'].includes(e.code)){e.preventDefault();if(!e.repeat)advance();return}
 if(e.code==='Escape'){if(!e.repeat&&mode!=='tour')dismiss();return}
 if(mode!=='play')return;
 if(motion.test(e.code)){touch=false;goal=null;held.add(e.code);e.preventDefault()}
 if(e.code==='Space'&&document.activeElement!==$('mobileKey')){e.preventDefault();if(!e.repeat)use(target)}
});
window.addEventListener('keyup',e=>held.delete(e.code));
function move(dt){
 const key=(a,b)=>+(held.has('Key'+a)||held.has('Arrow'+b));
 let u=pad?.a??key('D','Right')-key('A','Left'),v=pad?.b??key('S','Down')-key('W','Up');
 const speed=365*dt,auto=!!goal;
 if(auto){
  let gx=goal.x,gy=goal.y;
  u=gx-player.x;v=gy-player.y
 }
 const d=Math.hypot(u,v),rate=auto?Math.min(1,speed/Math.max(.001,d)):speed/Math.max(1,d);
 const {x,y}=bound(player.x+rate*u,player.y+rate*v);
 const dl=Math.hypot(player.x-x,player.y-y),was=player.moving;
 player.x=x;player.y=y;player.moving=dl>.02;
 if(player.moving){player.stride+=dl;player.face=TravelerGait.face(player.face,u,v)}
 if(auto&&Math.hypot(goal.x-x,goal.y-y)<1){goal=null;player.moving=false;drawPlayer()}
 if(player.moving||was||roomWalk.active())drawPlayer()
}
let last=0;
function loop(t){
 if(mode==='play'){
  if(goal||pad||held.size||player.moving||roomWalk.active()){move(Math.min(.045,(t-last)/1000));select();position(t)}
  else if(burst!==null)position(t)
 }
 last=t;requestAnimationFrame(loop)
}
if(link){link.openPhone=()=>videoPhone.open();link.stop=stop}
function stop(){if(mode==='play'){pad=null;stick.hidden=true;goal=null;held.clear();release();player.moving=false;roomWalk.reset();drawPlayer();position(performance.now())}}
window.addEventListener('blur',stop);window.addEventListener('resize',stop);document.addEventListener('visibilitychange',stop);
window.addEventListener('DOMContentLoaded',()=>Promise.all([travelExhibits.ready,...[...sprites.filter(Boolean),...models.map(o=>o.src)].map(a=>a.decode())]).then(()=>{
 const start=()=>{$('loading').hidden=true;videoPhone.init();enter();requestAnimationFrame(loop)};
 if(link)link.ready(start);else start()
}).catch(e=>{console.error(e);if(link)link.failed();$('loading').textContent='방 그림을 불러오지 못했어요. 화면을 새로 고쳐 주세요.'}));
