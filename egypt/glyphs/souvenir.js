'use strict';
const heroPref='worldtravel.preview.egypt21.camera.v1.traveler';
let paperHero='boy';
try{if(window.frameElement?.cairoTrip?.girl??((window.frameElement?.cairoTrip?.storage??localStorage).getItem(heroPref)==='girl'))paperHero='girl'}catch{}
function resetShutter(ready){
 GizaPhoto.reset();
 if(ready)GizaPhoto.preload()
}
if(previewPhoto){
 const traveler=new Image(),canvas=$('swap').querySelector('canvas'),c=canvas.getContext('2d');
 function portrait(){
  c.clearRect(0,0,78,78);c.drawImage(traveler,16,paperHero==='girl'?800:0,108,108,0,0,78,78)
 }
 traveler.onload=portrait;traveler.src='../giza/traveler.webp';
 $('swap').onclick=()=>{
  if(!finished||desk.inert)return;
  paperHero=paperHero==='girl'?'boy':'girl';
  try{(window.frameElement?.cairoTrip?.storage??localStorage).setItem(heroPref,paperHero)}catch{}
  if(traveler.naturalWidth)portrait();
  resetShutter(true)
 }
}
newRound();
if(previewPhoto)showResult();
