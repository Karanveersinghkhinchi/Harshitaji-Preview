'use strict';
// 24-hour local times, Asia/Kolkata. The ID stays with each scene and calendar UID, independent of the time slot. Regenerate the ICS with calendar.cjs after changing times.
// The calendar export stores start times only, as the card gives no end times.
const venue='The Maruti Nandan Grand Hotel, NH 08, Rabcha, Nathdwara, Rajasthan';
const mapURL='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(venue);
const events=[
  {id:0,date:30,at:'08:00',name:['Vinayak Sthapana','विनायक स्थापना'],palette:['#faf2da','#3d4d29'],
    line:['With folded hands, we begin.','हाथ जोड़कर करें शुभ आरम्भ।'],action:['Shower marigolds','गेंदे की पंखुड़ियाँ बरसाएँ']},
  {id:1,date:30,at:'10:30',name:['Kalash','कलश'],palette:['#e4ead9','#154133'],
    line:['A wish for our home, held in many hands.','कई हाथों में सजी एक घर की शुभकामना।'],action:['Bless the kalash','कलश पर आशीष दें']},
  {id:2,date:30,at:'11:30',name:['Carnival Party','कार्निवल पार्टी'],palette:['#ffedc3','#642842'],
    line:['A Celebration of Colour, Music & Joy.','रंग, संगीत और उमंग का उत्सव।'],action:['Toss the confetti','रंग बरसाएँ'],
    dress:{title:['Dress code · Carnival chic','ड्रेस कोड'],text:['Lavender, cream & a glint of gold','लैवेंडर, क्रीम और सुनहरी झलक']}},
  {id:3,date:30,at:'15:00',name:['Sagai Dastur','सगाई दस्तूर'],palette:['#fbe3dc','#782938'],
    line:['Two rings, and everyone leaning in.','दो अँगूठियाँ, और उन पर सबकी नज़र।'],action:['Make the ring sparkle','अँगूठी चमकाएँ']},
  {id:4,date:30,at:'19:00',name:['Sangeet','संगीत संध्या'],palette:['#132446','#ffe9bc'],
    line:['Save us a dance under the lights.','आज की शाम, एक नाच हमारे नाम।'],action:['Give us another twirl','फिर से नचाएँ']},
  {id:5,date:31,at:'11:30',name:['Mayra','मायरा'],palette:['#d8e8d7','#174536'],
    line:['Childhood comes home in the arms of family.','मायरे के संग ननिहाल का प्यार।'],action:['Replay the Mayra','फिर देखें']},
  {id:6,date:31,at:'18:00',onwards:true,name:['Blessing & Dinner','आशीर्वाद एवं स्वरुचि भोज'],palette:['#ffe6cd','#742d27'],
    line:['Come hungry. Stay for the stories.','साथ बैठेंगे, कुछ पुरानी बातें फिर छेड़ेंगे।'],action:['Shower rose petals','गुलाब की पंखुड़ियाँ बरसाएँ']},
  {id:7,date:31,at:'17:00',name:['Baraat Welcome','बारात कास्वागत'],palette:['#692638','#fff2d9'],
    line:['Let the whole courtyard hear us arrive.','ढोल की थाप पर आपका स्वागत है।'],action:['Welcome the baraat','बारात का स्वागत करें']},
  {id:8,date:31,at:'23:45',name:['Pheras','पाणिग्रहण संस्कार एवं फेरे'],palette:['#321c26','#ffdfb0'],
    line:['The last minutes of the day. The first of a lifetime.','दिन के आख़िरी पल, साथ की पहली घड़ियाँ।'],action:['Send a shower of light','रोशनी बरसाएँ']}
].sort((a,b)=>a.date-b.date || a.at.localeCompare(b.at)); // zero-padded HH:mm within January 2027
const $=s=>document.querySelector(s);
const eventById=new Map(events.map(e=>[e.id,e]));
const all=s=>document.querySelectorAll(s);
const html=document.documentElement;
const hi=()=>html.lang==='hi';
const pick=pair=>pair[hi()?1:0];
const digit=s=>hi()?String(s).replace(/\d/g,n=>'०१२३४५६७८९'[+n]):String(s);
const day=d=>pick([d===30?'Saturday, 30 January':'Sunday, 31 January',d===30?'शनिवार, ३० जनवरी':'रविवार, ३१ जनवरी']);
const time=e=>{
  const [h,m]=e.at.split(':');
  const t=((+h%12)||12)+':'+m;
  return pick([t+(h<12?' AM':' PM'),(h<12?'प्रातः ':h<17?'दोपहर ':h<21?'शाम ':'रात्रि ')+digit(t)+' बजे']);
};
const coupleName=()=>pick(['Harshita & Nikhil Ji','हर्षिता और निखिल जी']);
const photoAlt=i=>coupleName()+' · '+digit(i+1);
const photos=[3777,3809,3770,3373,3732,3727,3860,3861,1576,1555,3001,3613,3619,3730,3763,3771,3856];
const photoSize={
1555:[1536,2048],
1576:[1152,2048],
3001:[1536,2048],
3373:[2048,1365],
3613:[1536,2048],
3619:[1536,2048],
3727:[2047,1365],
3730:[1365,2048],
3732:[1365,2048],
3763:[1365,2048],
3770:[1365,2048],
3771:[1365,2048],
3777:[1365,2048],
3809:[1365,2048],
3856:[1365,2048],
3860:[2048,1365],
3861:[2048,1365],
};
const photoSrc=i=>'photos/'+photos[i]+(photos[i]===3727?'.JPEG':'.webp');
const query=new URLSearchParams(location.search);
const guest=(new URLSearchParams(location.hash.slice(1)).get('guest')||'').trim().slice(0,58);
if(query.get('lang')==='hi')html.lang='hi';
const sheet=$('#sheet'),contents=$('#contents');
function modal(title,cls=''){
  $('#sheetTitle').textContent=title;
  sheet.onkeydown=null;
  contents.className=cls;
  contents.replaceChildren();
  if(!sheet.open){
    if(sheet.showModal)sheet.showModal();
    else sheet.setAttribute('open','');
  }
  sheet.scrollTop=0;
}
const close=()=>sheet.close?sheet.close():sheet.removeAttribute('open');
$('.circle').onclick=close;
sheet.onclick=e=>{
  const r=sheet.getBoundingClientRect();
  if(e.target===sheet && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) close();
};
const go=el=>el.scrollIntoView({block:'start',behavior:prefersStill.matches?'instant':'smooth'});
function agenda(){
  modal(pick(['Wedding schedule','मांगलिक कार्यक्रम']));
  for(let d of [30,31]){
    const header=document.createElement('h3');
    header.textContent=day(d)+digit(' 2027');
    contents.append(header);
    events.forEach(e=>{
      if(e.date!==d)return;
      const row=document.createElement('button');
      row.className='row';
      row.innerHTML='<span>'+pick(e.name)+'</span><time>'+time(e)+'</time>';
      row.onclick=()=>{
        close();
        // Jump directly; smooth scrolling over many chapters would start other animations.
        const target=$('#scene'+e.id);
        target.scrollIntoView({block:'start'});
        target.querySelector('.stage').focus({preventScroll:true});
      };
      contents.append(row);
    });
  }
  contents.insertAdjacentHTML('beforeend','<p style="margin-top:18px">'+pick([venue,'द मारुति नन्दन ग्रेण्ड होटल, एन एच ०८, राबचा, नाथद्वारा, राजस्थान'])+'</p><div class="actions"><a class="seal" target="_blank" rel="noreferrer" href="'+mapURL+'">'+pick(['Find on Google Maps','गूगल मैप्स पर खोजें'])+'</a><button class="link">'+pick(['Add all events to calendar','कैलेंडर में जोड़ें'])+'</button></div>');
  contents.querySelector('.link').onclick=calendar;
}
$('#agenda').onclick=agenda;
$('.maps').href=mapURL;
$('.save').onclick=calendar;
function calendar(){
  const link=document.createElement('a');
  link.href='Harshita-Nikhil-Ji.ics';
  link.download='Harshita-Nikhil-Ji.ics';
  document.body.append(link);link.click();link.remove();
}
$('#viewFolio').onclick=()=>{
  modal(pick(['The invitation','निमंत्रण पत्र']));
  for(let i=0;i<8;i++){
    const paper=new Image();
    paper.loading='lazy';paper.alt=pick(['Hindi wedding invitation, page ','हिन्दी निमंत्रण पत्र, पृष्ठ '])+digit(i+1);
    paper.src='art/folio-00'+i+'.jpg';paper.style.aspectRatio='864/1234';
    contents.append(paper);
  }
};
const deadline=Date.parse('2027-01-31T23:45:00+05:30');
function clock(){
  const seconds=Math.max(0,Math.floor((deadline-Date.now())/1000));
  if(!seconds){
    $('#until').textContent=pick(['31 January 2027','३१ जनवरी २०२७']);
    $('#clock').textContent=pick(['With love and gratitude','सप्रेम धन्यवाद']);
    return;
  }
  const units=pick([['Days','Hours','Mins','Secs'],['दिन','घंटे','मिनट','सेकंड']]);
  $('#clock').innerHTML=[seconds/86400,seconds/3600%24,seconds/60%60,seconds%60].map((n,i)=>
    '<div><b>'+digit(String(Math.floor(n)).padStart(2,'0'))+'</b><small>'+units[i]+'</small></div>').join('');
}
setInterval(()=>{if(!document.hidden) clock()},1000);
function renderChapters(){
  $('#events').innerHTML=events.map(e=>`
  <section class="chapter" id="scene${e.id}" data-id="${e.id}" style="--color:${e.palette[1]};--ground:${e.palette[0]}">
    <div class="day"></div>
    <div><h2></h2><p class="sub"></p></div>
    <div class="time"></div>
    <button class="stage"><span class="scene"><img decoding="async" loading="lazy" width="412" height="412" src="art/${e.id}.webp" alt=""><span class="flip"></span></span></button>
    <button class="touch">${flower}<span></span></button>
    <p class="line"></p>
    ${e.dress?'<div class="attire"><img src="art/pankha.svg" alt="" width="78" height="47"><p class="dress-title"></p><p class="dress-text"></p></div>':''}
  </section>`).join('');
}
function translate(){
  all('[data-hi]').forEach(node=>{
    if(!node.dataset.en) node.dataset.en=node.innerHTML;
    node.innerHTML=hi()?node.dataset.hi:node.dataset.en;
  });
  music.labels();
  $('#openPhoto').setAttribute('aria-label',pick(['Enlarge photograph','तस्वीर बड़ी करें']));
  $('#next').setAttribute('aria-label',pick(['Next photo','अगली तस्वीर']));
  $('#prev').setAttribute('aria-label',pick(['Previous photo','पिछली तस्वीर']));
  $('.circle').setAttribute('aria-label',pick(['Close','बंद करें']));
  $('#continue').setAttribute('aria-label',pick(['Read invitation','निमंत्रण पढ़ें']));
  $('#language').textContent=pick(['हिन्दी','English']);
  $('#language').lang=pick(['hi','en']);
  if(guest){
    $('#guest').hidden=false;
    $('#guest').textContent=hi()?'प्रिय '+guest+',':'Dear '+guest+',';
  }
  all('.chapter').forEach(el=>{
    const e=eventById.get(+el.dataset.id);
    el.querySelector('h2').textContent=pick(e.name);
    el.querySelector('.day').textContent=day(e.date)+digit(' 2027');
    const sub=el.querySelector('.sub');
    sub.lang=hi()?'en':'hi';
    sub.textContent=e.name[hi()?0:1];
    el.querySelector('.time').textContent=time(e)+(e.onwards?pick([' onwards',' से']):'');
    el.querySelector('.touch span').textContent=pick(e.action);
    el.querySelector('.stage').setAttribute('aria-label',pick(e.name)+' · '+pick(e.action));
    el.querySelector('.line').textContent=pick(e.line);
    if(e.dress){
      el.querySelector('.dress-title').textContent=pick(e.dress.title);
      el.querySelector('.dress-text').textContent=pick(e.dress.text);
    }
  });
  $('#memory').alt=current===0?pick(['Harshita and Nikhil Ji by a window','खिड़की के पास हर्षिता और निखिल जी']):photoAlt(current);
  $('.crest').alt=pick(['Nikhil Ji & Harshita','निखिल जी और हर्षिता']);
  $('#photoNum').textContent=digit(current+1+' / '+photos.length);
  clock();
}
$('#language').onclick=()=>{
  const visible=[...all('header, section')].find(el=>el.getBoundingClientRect().bottom>innerHeight*.4);
  const y=visible?.getBoundingClientRect().top;
  html.lang=hi()?'en':'hi';translate();
  if(visible)window.scrollBy(0,visible.getBoundingClientRect().top-y)
};
function progress(){
  document.body.classList.toggle('scrolled',scrollY>80);
  $('.meter').style.setProperty('--read',Math.max(0,Math.min(1,scrollY/Math.max(1,html.scrollHeight-innerHeight))));
}
let tick=false;
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{progress();tick=false})}},{passive:true});
const gate=$('#enter'), cover=$('#cover');
$('#continue').onclick=()=>{
  go($('#welcome'));
  $('#welcome').focus({preventScroll:true});
};
const music=setupMusic();
$('#again').onclick=()=>{
  music.stop();
  html.classList.add('sealed');
  window.scrollTo(0,0);
  gate.focus({preventScroll:true});
};
// Scrub paused keyframes against the actual song position. Opening is still
// usable with sound blocked, missing media, or a stalled network connection.
function syncOpening(motions){
  motions.forEach(m=>{m.pause();m.currentTime=0});
  return new Promise(resolve=>{
    let previous=performance.now(), played=0, stall=0, silent=false;
    function frame(now){
      const dt=Math.min(.1,Math.max(0,(now-previous)/1000));
      previous=now;
      if(!document.hidden){
        const time=music.clock();
        if(time===null)silent=true;
        if(!silent && time>played){
          played=time;stall=0;
        }else{
          stall+=dt;
          if(stall>1.25)silent=true;
        }
        if(silent)played+=dt;
        motions.forEach(m=>{m.currentTime=1000*played});
        if(played>=cue.lyric){resolve();return}
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
}
gate.onclick=async()=>{
  if(!html.classList.contains('sealed') || cover.classList.contains('opening'))return;
  cover.classList.add('opening');
  const motions=[];
  try{
    music.start();
    if(!prefersStill.matches && gate.animate){
      const move=(el,frames,seconds=cue.lyric)=>{
        motions.push(el.animate(frames,{duration:1000*seconds,fill:'both'}));
      };
      for(const label of gate.querySelectorAll('.initials,.tap')){
        move(label,[{opacity:1},{opacity:0}],.44);
      }
      move(gate.querySelector('.wax'),[{scale:'1'},{scale:'.96',offset:.28},{scale:'1'}],.66);
      gate.querySelectorAll('.leaf').forEach((leaf,i)=>{
        const pose=(angle,seconds,easing='linear')=>({
          transform:'rotateY('+ (i?angle:-angle)+'deg)',
          filter:'brightness('+(1+angle*(i ? .0006 : -.003))+')',offset:seconds/cue.lyric,easing
        });
        // The two folds accelerate into the impact, then clear the portrait.
        move(leaf,[
          pose(0,0,'cubic-bezier(.32,.10,.67,.54)'),
          pose(71,cue.hit,'cubic-bezier(.32,.15,.62,.90)'),
          pose(88,cue.accent,'ease-out'),
          pose(96,cue.lyric)
        ]);
      });
      move(cover.querySelector('.titles'),[
        {opacity:0,transform:'translateY(12px)',offset:0},
        {opacity:0,transform:'translateY(12px)',offset:2.45/cue.lyric},
        {opacity:.42,transform:'translateY(7px)',offset:cue.hit/cue.lyric,easing:'ease-out'},
        {opacity:1,transform:'translateY(0)'}
      ]);
      await syncOpening(motions);
    }
  }finally{
    html.classList.remove('sealed');
    cover.classList.remove('opening');
    motions.forEach(m=>m.cancel());
    cover.focus({preventScroll:true});
    progress();
  }
};
// Scratchable mehndi medallion. Real photos stay on this device.
let current=0, unveiled=false;
const canvas=$('#keepsake canvas');
const brush=canvas.getContext('2d');
function drawHenna(){
  const c=brush;
  c.fillStyle='#863e33';c.fillRect(0,0,540,810);
  c.save();c.translate(270,405);
  for(let ring=0;ring<11;ring++){
    const radius=60+ring*42,N=12+ring*6;
    c.lineWidth=1.7;c.strokeStyle=ring%2?'#f3ca8a':'#fce2aa';
    c.beginPath();c.arc(0,0,radius,0,7);c.stroke();
    for(let j=0;j<N;j++){
      c.rotate(Math.PI*2/N);
      c.beginPath();c.moveTo(0,radius+3);
      c.bezierCurveTo(-22,radius+14,-7,radius+30,0,radius+37);
      c.bezierCurveTo(7,radius+30,22,radius+14,0,radius+3);
      c.stroke();c.beginPath();c.arc(0,radius+15,4,0,7);c.fillStyle=c.strokeStyle;c.fill();
    }
  }
  c.textAlign='center';c.font='italic 54px Georgia';c.fillText('NH',0,18);c.restore();
  c.globalCompositeOperation='destination-out';c.lineWidth=84;c.lineCap='round';
}
function reveal(){
  if(unveiled)return;unveiled=true;
  canvas.style.opacity=0;canvas.style.pointerEvents='none';$('#reveal').hidden=true;
  $('#keepsake').classList.add('unveiled');
  openPhoto.disabled=false;
  burst($('#keepsake'),3);
}
$('#reveal').onclick=reveal;
let last=null;const touched=new Set();
function scratch(e){
  const box=canvas.getBoundingClientRect();
  const x=(e.clientX-box.left)*540/box.width,y=(e.clientY-box.top)*canvas.height/box.height;
  brush.beginPath();brush.moveTo(...(last||[x,y]));brush.lineTo(x+.1,y+.1);brush.stroke();
  last=[x,y];
  if(x>=0 && x<=540 && y>=0 && y<=canvas.height)touched.add(Math.floor(x/54)+11*Math.floor(y/54));
  if(touched.size>22)reveal();
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);scratch(e)};
canvas.onpointermove=e=>{if(last && !unveiled)scratch(e)};
canvas.onpointercancel=canvas.onpointerup=()=>last=null;
const openPhoto=$('#openPhoto');
let requested=0;
function setPhoto(n){
  const i=requested=(n+photos.length)%photos.length;
  const incoming=new Image();
  incoming.onload=async()=>{
    if(incoming.decode)await incoming.decode().catch(()=>{});
    if(requested!==i || !incoming.naturalWidth)return;
    current=i;
    incoming.id='memory';incoming.alt=photoAlt(i);
    openPhoto.replaceChildren(incoming);
    $('#photoNum').textContent=digit(i+1+' / '+photos.length);
    animate(incoming,[{opacity:.74},{opacity:1}],{duration:280});
  };
  incoming.onerror=()=>{if(requested===i)requested=current};
  incoming.src=photoSrc(i);
}
$('#prev').onclick=()=>{reveal();setPhoto(requested-1)};
$('#next').onclick=()=>{reveal();setPhoto(requested+1)};
function swipe(node,callback){
  let x0,y0,dragged=false;
  node.addEventListener('touchstart',e=>{
    dragged=false;
    x0=e.touches[0].clientX;y0=e.touches[0].clientY;
  },{passive:true});
  node.addEventListener('touchend',e=>{
    const x=e.changedTouches[0].clientX-x0;
    if(Math.abs(x)>48 && Math.abs(x)>Math.abs(e.changedTouches[0].clientY-y0)){
      dragged=true;callback(x<0?1:-1);
    }
  },{passive:true});
  node.addEventListener('click',e=>{
    if(dragged && e.detail){e.stopImmediatePropagation();e.preventDefault()}
    dragged=false;
  },true);
}
swipe(openPhoto,step=>setPhoto(requested+step));
openPhoto.onclick=()=>zoom(current);
function zoom(i){
  if(!unveiled)reveal();
  modal(pick(['Photographs','तस्वीरें']),'zoom');
  const img=new Image();contents.append(img);
  const nav=document.createElement('div');
  nav.className='galleryNav';
  nav.innerHTML='<button aria-label="'+pick(['Previous photo','पिछली तस्वीर'])+'">‹</button><button class="link">'+pick(['All photos','सभी तस्वीरें'])+'</button><button aria-label="'+pick(['Next photo','अगली तस्वीर'])+'">›</button>';
  contents.append(nav);
  const move=step=>{
    i=(i+step+photos.length)%photos.length;
    img.src=photoSrc(i);img.alt=photoAlt(i);
    $('#sheetTitle').textContent=digit((i+1)+' / '+photos.length);
    setPhoto(i);
  };
  move(0);swipe(img,move);
  nav.children[0].onclick=()=>move(-1);
  nav.children[1].onclick=()=>album(i);
  nav.children[2].onclick=()=>move(1);
  sheet.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();move(e.key==='ArrowRight'?1:-1);
    }
  };
  $('.circle').focus({preventScroll:true});
}
function album(focusIndex=0){
  modal(pick(['Our album','हमारी तस्वीरें']),'grid');
  // Preserve the photo order. Give the wide embrace a full row and let
  // the two sunset frames sit together. Each print keeps its own ratio.
  let index=0;
  for(const count of [3,2,1,2,3,3,3]){
    const row=document.createElement('div');
    row.className='printRow';
    contents.append(row);
    for(let col=0;col<count;col++){
      const i=index++, [w,h]=photoSize[photos[i]];
      const btn=document.createElement('button');
      btn.style.flexGrow=String(w/h);
      const img=new Image(w,h);
      img.loading='lazy';img.alt=photoAlt(i);img.src=photoSrc(i);
      btn.append(img);btn.onclick=()=>zoom(i);row.append(btn);
    }
  }
  if(focusIndex){
    const target=contents.querySelectorAll('button')[focusIndex];
    target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
  }
}
$('#albumBtn').onclick=()=>album();
renderChapters();translate();setupStages();drawHenna();progress();
all('.rule').forEach(el=>el.innerHTML=flower);
petals($('.petals'));

