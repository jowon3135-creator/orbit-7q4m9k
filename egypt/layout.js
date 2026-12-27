'use strict';
const Maze=(()=>{
 // Each point is a place the player's feet can reach. The gate is above row 0.
 const W=13,H=7, dirs=[1,W,-1,-W],home=84,door=6;
 const levels=[
  {map:[
   '....#...#....',
   '.##.#.#.#.##.',
   '..#...#...#..',
   '#.###.#.###.#',
   '...#..#..#...',
   '.###.###.###.',
   '.............'
  ], gems:[26,38]},
  {map:[
   '....#.....#..',
   '###.#.###.#.#',
   '....#...#....',
   '.####.#.###.#',
   '...#..#...#..',
   '##.#.####.##.',
   '.....#.......'
  ],gems:[64,0]},
  {map:[
   '..#.......#..',
   '.###.###.###.',
   '.....#.#.....',
   '##.#.#.#.#.##',
   '...#.....#...',
   '.####.#####.#',
   '.............'
  ],gems:[0,12]}
 ];
 function free(i,d,board){
   const j=i+d;
   return j>=0 && j<W*H && board[j]==='.' && !(d===1&&i%W===12||d===-1&&i%W===0)
 }
 // Breadth-first search serves only the next-corner hint.
 function path(start,end,board){
   const prev={ [start]:null },queue=[start];
   for(const p of queue){
    if(p===end){
     const result=[];for(let i=p;i!==start;i=prev[i])result.unshift(i);
     return result
    }
    for(const d of dirs)if(free(p,d,board)&&!Object.hasOwn(prev,p+d)){prev[p+d]=p;queue.push(p+d)}
   }
   return []
 }
 function segment(p,list,turns=0){
   const part=[];let d;
   for(const q of list){
    if(d&&q-p!==d&&--turns<0)break;
    part.push(q);d=q-p;p=q
   }
   return part
 }
 const x=i=>136+(i%W)*84,y=i=>172+Math.floor(i/W)*76;
 const at=(x,y)=>x<94||x>=1186||y<134||y>=666?-1:Math.floor((x-94)/84)+Math.floor((y-134)/76)*W;
 return {levels,W,H,dirs,home,door,free,path,segment,x,y,at}
})();
if(typeof module!=='undefined')module.exports=Maze;

