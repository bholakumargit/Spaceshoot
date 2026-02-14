const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");

let player={x:230,y:550,w:40,h:20,speed:6,health:3};
let bullets=[];
let enemies=[];
let boss=null;
let score=0;
let keys={};

// SOUND
const shootSound=new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
const hitSound=new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg");
const boomSound=new Audio("https://actions.google.com/sounds/v1/explosions/explosion.ogg");

// CONTROLS
document.addEventListener("keydown",e=>keys[e.code]=true);
document.addEventListener("keyup",e=>keys[e.code]=false);

document.addEventListener("keydown",e=>{
 if(e.code==="Space") shoot();
});

// MOBILE TOUCH
canvas.addEventListener("touchstart",e=>{
 let x=e.touches[0].clientX;
 let y=e.touches[0].clientY;

 if(y<300) shoot();
 else if(x<window.innerWidth/2) player.x-=40;
 else player.x+=40;
});

// SHOOT
function shoot(){
 bullets.push({x:player.x+18,y:player.y,w:4,h:10,speed:7});
 shootSound.currentTime=0;
 shootSound.play();
}

// ENEMY SPAWN
setInterval(()=>{
 if(!boss){
   enemies.push({
     x:Math.random()*460,
     y:-20,
     w:30,
     h:20,
     speed:2+Math.random()*2
   });
 }
},1000);

// BOSS SPAWN
function spawnBoss(){
 boss={x:180,y:50,w:140,h:60,health:30};
}

// UPDATE
function update(){

 if(keys["ArrowLeft"]&&player.x>0) player.x-=player.speed;
 if(keys["ArrowRight"]&&player.x<canvas.width-player.w) player.x+=player.speed;

 bullets.forEach((b,i)=>{
   b.y-=b.speed;
   if(b.y<0) bullets.splice(i,1);
 });

 enemies.forEach((e,i)=>{
   e.y+=e.speed;

   if(e.x<player.x+player.w&&e.x+e.w>player.x&&
      e.y<player.y+player.h&&e.y+e.h>player.y){
       hitSound.play();
       player.health--;
       enemies.splice(i,1);
       if(player.health<=0){
         alert("Game Over Score: "+score);
         location.reload();
       }
   }

   bullets.forEach((b,bi)=>{
     if(b.x<e.x+e.w&&b.x+b.w>e.x&&
        b.y<e.y+e.h&&b.y+b.h>e.y){
          enemies.splice(i,1);
          bullets.splice(bi,1);
          score++;
     }
   });

   if(e.y>canvas.height) enemies.splice(i,1);
 });

 if(score>=10 && !boss) spawnBoss();

 if(boss){
   boss.x+=Math.sin(Date.now()/500)*2;

   bullets.forEach((b,bi)=>{
     if(b.x<boss.x+boss.w&&b.x+b.w>boss.x&&
        b.y<boss.y+boss.h&&b.y+b.h>boss.y){
         boss.health--;
         bullets.splice(bi,1);
         hitSound.play();

         if(boss.health<=0){
           boomSound.play();
           alert("YOU DEFEATED BOSS!");
           location.reload();
         }
     }
   });
 }
}

// DRAW
function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);

 ctx.fillStyle="cyan";
 ctx.fillRect(player.x,player.y,player.w,player.h);

 ctx.fillStyle="yellow";
 bullets.forEach(b=>ctx.fillRect(b.x,b.y,b.w,b.h));

 ctx.fillStyle="red";
 enemies.forEach(e=>ctx.fillRect(e.x,e.y,e.w,e.h));

 if(boss){
   ctx.fillStyle="purple";
   ctx.fillRect(boss.x,boss.y,boss.w,boss.h);

   ctx.fillStyle="white";
   ctx.fillText("Boss HP: "+boss.health,boss.x,boss.y-10);
 }

 ctx.fillStyle="white";
 ctx.fillText("Score: "+score,10,20);
 ctx.fillText("Health: "+player.health,420,20);
}

// LOOP
function gameLoop(){
 update();
 draw();
 requestAnimationFrame(gameLoop);
}
gameLoop();
