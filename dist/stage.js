// A little paper theatre. No animation library, timers for hidden scenes or video downloads.
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
const saveData = !!navigator.connection?.saveData;
const lightMode = saveData || (navigator.deviceMemory || 8) <= 2;
const flower = '<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35">'+
  Array.from({length:8},(_,i)=>'<path d="M20 16Q11 8 20 2Q29 8 20 16" transform="rotate('+45*i+' 20 20)"/>').join('')+
  '<circle cx="20" cy="20" r="3.5"/></svg>';
// Each sprite is requested only as its chapter approaches. Frame coordinates avoid
// alloc/decode of multiple high-resolution image elements while guests scroll.
const reels = {
  0: ['morning',4,[0,1,2,3,3,2,1,0],295],
  1: ['morning',4,[4,5,6,7],355],
  3: ['sagai',2,[0,1,2,3],385],
  5: ['morning',4,[12,13,14,15],370],
  6: ['evening',3,[0,1,2,2,1,0],320],
  7: ['evening',3,[3,4,5,4,3,4,5],248],
  8: ['evening',3,[6,7,8],490],
  2: ['carnival',3,[0,1,2,3,4,5,6,7,8],175],
  4: ['sangeet',3,[0,1,2,3,4,5,6,7,8],130]
};
const animate = (node, frames, opts) => {
  if(prefersStill.matches || !node.animate) return;
  return node.animate(frames,opts);
};
function petals(node){
  if(prefersStill.matches || saveData) return;
  for(let i=0;i<(lightMode ? 5 : 12);i++){
    const el = document.createElement('i');
    el.className='petal';
    el.style.cssText='--x:'+ (i%2 ? 80+Math.random()*18 : Math.random()*17)+'%;--t:'+
      (8+i%6)+'s;--wait:-'+i*.91+'s;width:'+(5+i%5)+'px;height:'+(8+i%4)+'px';
    node.append(el);
  }
}
function burst(el,mode,x=50,y=45){
  if(prefersStill.matches || !el.animate) return;
  const colors = mode===2 ? ['#b390da','#ff7085','#f6b135','#41aa99','#fff3c9'] :
    mode===0 ? ['#ffb21a','#fff39c','#ee7309'] :
    [4,8,3].includes(mode) ? ['#fff7cd','#f8cd69','#ffac63'] : ['#fa9a8e','#ce2f48','#ffd7bd'];
  const glints = [1,3,4,8].includes(mode);
  const count=lightMode?12:32;
  for(let i=0;i<count;i++){
    const p=document.createElement('i'),a=Math.random()*Math.PI*2;
    const w=el.clientWidth, d=w*(.14+Math.random()*.49),dx=Math.cos(a)*d,dy=Math.sin(a)*d;
    const size=glints?5+Math.random()*10:6+Math.random()*9;
    p.style.cssText='position:absolute;pointer-events:none;left:'+x+'%;top:'+y+'%;width:'+size+'px;height:'+size*(glints?1:1.45)+'px;background:'+colors[i%colors.length]+';border-radius:'+(mode===2?'1px':'90% 35% 75% 30%');
    if(glints) p.style.clipPath='polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)';
    el.append(p);
    const fling=animate(p,[
      {transform:'scale(.1)',opacity:0},
      {opacity:1,offset:.13},
      {transform:'translate('+dx*.8+'px,'+(dy*.8-w*.19)+'px) rotate(150deg)',opacity:1,offset:.44},
      {transform:'translate('+dx+'px,'+(dy+(glints?-w*.16:w*.36))+'px) rotate(460deg) scale(.42)',opacity:0}
    ],{duration:1100+Math.random()*930,delay:Math.random()*420,fill:'both',easing:'ease-out'});
    if(fling) fling.onfinish=()=>p.remove(); else p.remove();
  }
}
function pinLight(scene,x,y,size,fire=false){
  const light=document.createElement('i');
  light.style.cssText='position:absolute;pointer-events:none;left:'+x+'%;top:'+y+'%;width:'+size+'%;aspect-ratio:1;transform:translate(-50%,-50%);background:radial-gradient(closest-side,#fffde3 0%,#ffca5cab 29%,transparent 98%);mix-blend-mode:screen;opacity:0';
  scene.append(light);
  const l=animate(light,[{opacity:.15,scale:'.7'},{opacity:.99,scale:'1.15'},{opacity:.35,scale:'.92'}],
    {duration:fire?390:1170,iterations:fire?11:4,direction:'alternate'});
  if(l) l.onfinish=()=>light.remove();else light.remove();
}
const anchors=[[10,66],[48,60],[49,38],[54,69],[52,17],[47,67],[50,26],[55,35],[52,83]];
function setupStages(){
  const getStage=el=>el.querySelector('.stage');
  const prep = async el=>{
    const i=+el.dataset.id,r=reels[i],node=el.querySelector('.flip');
    if(!r || node.ready) return;
    if(node.pending) return node.pending;
    node.pending=(async()=>{
    const src='art/'+r[0]+'.webp';
    const img = new Image();
    img.src=src;
    try{
      if(img.decode) await img.decode();
      else await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail});
      node.style.backgroundImage='url('+src+')';
      node.style.backgroundSize=(r[1]*100)+'% '+(r[1]*100)+'%';
      node.ready=true;
    }catch(e){node.ready=false}
    })();
    await node.pending;
    node.pending=null;
  };
  const activate = async (el,manual=false)=>{
    const i=+el.dataset.id, scene=el.querySelector('.scene'), stripe=el.querySelector('.flip');
    if(el.playing || (!manual && (saveData || prefersStill.matches))) return;
    el.playing=true;
    const version=el.version=(el.version||0)+1;
    const [x,y]=anchors[i];
    if(!prefersStill.matches){
      if(manual || !reels[i]) burst(scene,i,x,y);
      if(i===8||i===0||i===3) pinLight(scene,x,y,i===3?12:24,i!==3);
      if(i===4) [17,37,63,85].forEach(a=>pinLight(scene,a,10,15));
      if(i===6) [8,24,85,93].forEach(a=>pinLight(scene,a,84,13,true));
    }
    const label=el.querySelector('.touch span');
    const restore=()=>{
      if(version!==el.version)return;
      el.playing=false;
      label.textContent=pick(eventById.get(i).action);
    };
    if(prefersStill.matches){
      label.textContent=pick(['Your blessings are with us','आपके आशीर्वाद के लिए धन्यवाद']);
      setTimeout(restore,2000); return;
    }
    const r=reels[i];
    if(r && !stripe.ready) await prep(el);
    if(version!==el.version)return;
    if(!r || !stripe.ready){
      setTimeout(restore,950);
      return;
    }
    const [,cols,sequence,frameMs]=r;
    let last=-1, start=performance.now();
    const draw=now=>{
      if(version!==el.version)return;
      let f=Math.max(0,Math.floor((now-start)/frameMs));
      const done=f>=sequence.length;
      f=Math.min(f,sequence.length-1);
      if(f!==last){
        const id=sequence[f];
        stripe.style.backgroundPosition=(id%cols*100/(cols-1))+'% '+(Math.floor(id/cols)*100/(cols-1))+'%';
        stripe.style.opacity='1';
        if(f===Math.floor(sequence.length/2)) burst(scene,i,x,y);
        last=f;
      }
      if(done) restore();else requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };
  const chapters=document.querySelectorAll('.chapter');
  const lazy='IntersectionObserver' in window;
  const near=lazy && new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting && !saveData && !prefersStill.matches) prep(e.target);
    if(!e.isIntersecting && lightMode){
      const stripe=e.target.querySelector('.flip');
      stripe.style.backgroundImage='none';stripe.style.opacity='0';stripe.ready=false;stripe.pending=null;
    }
  }),{rootMargin:'60% 0px'});
  const inFrame=lazy && new IntersectionObserver(entries=>entries.forEach(e=>{
    const el=e.target.closest('.chapter');
    if(e.intersectionRatio>=.62 && !el.seen){el.seen=true;activate(el)}
    if(!e.isIntersecting){el.version=(el.version||0)+1;el.playing=false; el.querySelector(".touch span").textContent=pick(eventById.get(+el.dataset.id).action)}
  }),{threshold:[0,.62]});
  chapters.forEach(el=>{
    if(lazy){near.observe(el);inFrame.observe(getStage(el))}
    getStage(el).onclick=el.querySelector('.touch').onclick=()=>activate(el,true);
  });
}

