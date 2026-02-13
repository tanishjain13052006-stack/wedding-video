const video = document.getElementById("mainVideo");
const music = document.getElementById("bgMusic");
const overlay = document.getElementById("overlay");
const sections = document.querySelectorAll(".section");

let started = false;

/* TAP TO START */
overlay.addEventListener("pointerdown", ()=>{
  if(started) return;
  started = true;

  overlay.style.display="none";

  video.currentTime = 0;
  video.play();

  music.play().catch(()=>{});
});

/* SCROLL CONTROL */
window.addEventListener("scroll", ()=>{
  if(!started) return;

  let closest = null;
  let minDist = Infinity;

  sections.forEach(sec=>{
    const rect = sec.getBoundingClientRect();
    const dist = Math.abs(rect.top);

    if(dist < minDist){
      minDist = dist;
      closest = sec;
    }
  });

  if(closest){
    const t = parseFloat(closest.dataset.time);
    if(Math.abs(video.currentTime - t) > 0.3){
      video.currentTime = t;
      video.play();
    }
  }
});


/* SCRATCH SYSTEM */
document.querySelectorAll(".scratch").forEach(section=>{
  
  const canvas = document.createElement("canvas");
  section.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  function setup(){
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const img = new Image();
    img.src = "assets/scratch-texture.png";

    img.onload = ()=>{
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.globalCompositeOperation="source-over";
      ctx.drawImage(img,0,0,canvas.width,canvas.height);

      ctx.font="bold 26px serif";
      ctx.fillStyle="#5c3a00";
      ctx.textAlign="center";
      ctx.textBaseline="middle";
      ctx.fillText("Scratch to Reveal",canvas.width/2,canvas.height/2);
    };
  }

  setup();
  window.addEventListener("resize",setup);

  let scratching=false;

  canvas.addEventListener("pointerdown",()=>{
    scratching=true;
    document.body.style.overflow="hidden";
  });

  window.addEventListener("pointerup",()=>{
    scratching=false;
    document.body.style.overflow="auto";
  });

  canvas.addEventListener("pointermove",(e)=>{
    if(!scratching) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.globalCompositeOperation="destination-out";
    ctx.beginPath();
    ctx.arc(x,y,40,0,Math.PI*2);
    ctx.fill();

    checkReveal(canvas,ctx);
  });

});

function checkReveal(canvas,ctx){
  const imgData = ctx.getImageData(0,0,canvas.width,canvas.height).data;
  let clear=0;

  for(let i=3;i<imgData.length;i+=4){
    if(imgData[i]===0) clear++;
  }

  const percent = clear/(imgData.length/4);

  if(percent>0.3){
    canvas.style.transition="opacity 0.6s";
    canvas.style.opacity=0;
  }
}
