'use strict';
// World coordinates are longitudinal distance and offset (in lane widths).
// The camera tracks the centre line and never moves when the rider changes lanes.
const GizaCourse=(()=>{
 const rocks=[];
 let along=4.2;
 for(const [index,lane] of [0,-1,1,0,1,-1,0,1,0,-1,1,0].entries()){
  rocks.push(Object.freeze({at:along,lane,type:[1,2,0,2,1,0,1,0,2,0,1,2][index],flip:index%3===1}));
  along+=2.42-index*.046
 }
 const length=along+1.05;
 // Straight, a broad left, a longer right, then left back to the finish straight.
 // Each transition has zero curvature at both joins. Integrate the heading
 // analytically so a point on the ground never depends on frame time.
 const bends=[[.125,.31,-.39],[.38,.62,.78],[.69,.875,-.39]].map(
  ([start,end,change])=>({start:start*length,span:(end-start)*length,change})
 );
 function sample(s){
  let offset=0,slope=0;
  for(const b of bends){
   const u=(s-b.start)/b.span;
   if(u<=0)break;
   if(u>=1){offset+=b.change*b.span*(u-.5);slope+=b.change}
   else{
    offset+=b.change*b.span*u*u*u*(1-u/2);
    slope+=b.change*u*u*(3-2*u)
   }
  }
  return {offset,slope}
 }
 function camera(s){
  const here=sample(s);
  return d=>sample(s+d).offset-here.offset-d*here.slope
 }
 return Object.freeze({length,rocks:Object.freeze(rocks),camera,sample})
})();
if(typeof module!=='undefined')module.exports=GizaCourse;
