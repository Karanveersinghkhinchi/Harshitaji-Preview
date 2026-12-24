// Chaap Tilak. The edit starts at 01:09.890 in the supplied recording.
// The transient, plucked accent and sung entrance share the player's clock.
const cue = {hit:3.56, accent:3.80, lyric:4.54, loopIn:19.02, loopOut:65.10};
function setupMusic(){
  const audio=document.querySelector('#score');
  const button=document.querySelector('#sound');
  const AudioEngine=window.AudioContext || window.webkitAudioContext;
  const Decoder=window.OfflineAudioContext || window.webkitOfflineAudioContext;
  let buffer, ctx, source, output, origin=0;
  let active=false, muted=false, native=false, blocked=false, pass=0;
  // A local file can play directly, even when a browser disallows file:// fetch.
  const preload=()=>{audio.preload='auto'};
  if(AudioEngine && Decoder && !saveData && !audio.src.startsWith('file:')){
    fetch(audio.src).then(r=>{
      if(!r.ok)throw Error('Audio not available');
      return r.arrayBuffer();
    }).then(bytes=>new Decoder(2,1,44100).decodeAudioData(bytes))
      .then(decoded=>{buffer=decoded}).catch(preload);
  }else preload();

  function labels(){
    const on=active && !muted && !blocked;
    button.setAttribute('aria-pressed',String(on));
    button.setAttribute('aria-label',on?pick(['Mute music','संगीत बंद करें']):pick(['Play music','संगीत चलाएँ']));
    button.title=button.getAttribute('aria-label');
    document.querySelector('#enter').setAttribute('aria-label',muted?
      pick(['Open invitation','निमंत्रण खोलें']):pick(['Open invitation with music','संगीत के साथ निमंत्रण खोलें']));
  }
  function volume(){
    audio.muted=muted;
    if(output)output.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.012);
    labels();
  }
  function fail(id){
    if(id!==pass || !active || document.hidden)return;
    blocked=true;
    if(source){ source.stop();source=null }
    audio.pause();
    labels();
  }
  function playFile(){
    const id=pass;
    audio.play()?.catch(()=>fail(id));
  }
  function stop(){
    ++pass;active=false;blocked=false;
    if(source){source.stop();source.disconnect();source=null}
    audio.pause();
    if(native && audio.readyState)audio.currentTime=0;
    native=false;
    labels();
  }
  function start(offset=0){
    stop();
    active=true;
    const id=pass;
    if(buffer){
      try{
        ctx ||= new AudioEngine();
        const ready=ctx.resume();
        if(!output){
          output=ctx.createGain();
          output.connect(ctx.destination);
        }
        output.gain.value=muted?0:1;
        source=ctx.createBufferSource();
        source.buffer=buffer;
        source.loop=true;
        source.loopStart=cue.loopIn;
        source.loopEnd=Math.min(cue.loopOut,buffer.duration);
        source.connect(output);
        origin=ctx.currentTime+.035;
        source.start(origin,offset);
        ready.catch(()=>fail(id));
      }catch(e){
        if(source){source.disconnect();source=null}
      }
    }
    native=!source;
    if(native){
      audio.muted=muted;
      audio.currentTime=offset;
      playFile();
    }
    labels();
  }
  function clock(){
    if(!active || blocked)return null;
    if(native)return audio.currentTime;
    const stamp=ctx.getOutputTimestamp?.();
    const now=stamp?.contextTime>0?stamp.contextTime:ctx.currentTime-(ctx.outputLatency||0);
    return Math.max(0,now-origin);
  }
  audio.addEventListener('ended',()=>{
    if(!active || !native || blocked)return;
    audio.currentTime=cue.loopIn;
    if(!document.hidden)playFile();
  });
  audio.addEventListener('error',()=>{if(native)fail(pass)});
  button.onclick=()=>{
    if(blocked || !active){
      muted=false;
      start(cue.loopIn);
    }else{muted=!muted;volume()}
  };
  document.addEventListener('visibilitychange',()=>{
    if(!active || blocked)return;
    const id=pass;
    if(native){
      if(document.hidden)audio.pause();else playFile();
    }else if(document.hidden)ctx.suspend().catch(()=>{});
    else ctx.resume().catch(()=>fail(id));
  });
  labels();
  return {start,stop,clock,labels};
}
