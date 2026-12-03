'use strict';
const $ = (id) => document.getElementById(id);
const sceneIds = ['inicio','casualidad','constelacion','recuerdos','juego','deseos','carta'];
let currentScene='inicio', soundOn=true, toastTimer;
const PAGE_SONG = 'coqueta.mp3';
const FINAL_SONG = 'reina-pepiada.mp3';
const GAME_AUDIO = 'premio-waffer.mp4';
let pageAudio, finalAudio, gameAudio, pageSongPausedForReward=false;
const PREVIEW=new URLSearchParams(location.search).has('preview');
const UNLOCK_AT=PREVIEW?0:new Date('2026-12-03T00:00:00-05:00').getTime();
let lockTimer,siteLocked=false;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function updateCountdown(){
  const remaining=Math.max(0,UNLOCK_AT-Date.now());
  const days=Math.floor(remaining/86400000);
  const hours=Math.floor((remaining%86400000)/3600000);
  const minutes=Math.floor((remaining%3600000)/60000);
  const seconds=Math.floor((remaining%60000)/1000);
  $('lock-days').textContent=String(days).padStart(2,'0');
  $('lock-hours').textContent=String(hours).padStart(2,'0');
  $('lock-minutes').textContent=String(minutes).padStart(2,'0');
  $('lock-seconds').textContent=String(seconds).padStart(2,'0');
  if(remaining===0)unlockSite();
}
function unlockSite(){
  if(!siteLocked)return;
  siteLocked=false;clearInterval(lockTimer);document.body.classList.remove('site-locked');
  const lock=$('lock-screen');lock.classList.add('unlocking');
  setTimeout(()=>{lock.hidden=true;lock.setAttribute('aria-hidden','true');$('start').focus();},380);
}
function initLock(){
  const lock=$('lock-screen');
  if(Date.now()>=UNLOCK_AT){lock.hidden=true;lock.setAttribute('aria-hidden','true');document.body.classList.remove('site-locked');return;}
  siteLocked=true;
  if(location.hash&&location.hash!=='#inicio')window.history.replaceState(null,'','#inicio');
  updateCountdown();lockTimer=setInterval(updateCountdown,1000);
}

function initAudio(){return true;}
function tone(){return;}
function stopMelody(){return;}
function playMood(){return;}
function updateSound(){const b=$('sound-toggle');b.setAttribute('aria-pressed',String(soundOn));b.setAttribute('aria-label',soundOn?'Desactivar sonido':'Activar sonido');b.querySelector('.sound-state').textContent=soundOn?'on':'off';}
const pageSongScenes=new Set(['casualidad','constelacion','recuerdos','juego','deseos']);
function enableSound(){soundOn=true;updateSound();if(pageSongScenes.has(currentScene))playPageSong();else if(currentScene==='carta')playFinalSong(true);}
$('sound-toggle').addEventListener('click',()=>{
  if(soundOn){stopPageSong();stopGameAudio();stopFinalSong();soundOn=false;}else enableSound();updateSound();
});
function chime(){return;}
function toast(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),4200);}
function hearts(x=innerWidth/2,y=innerHeight/2,count=12){
  if(reducedMotion){toast('Un abracito de los que se sienten bonito ♡');return;}
  for(let i=0;i<count;i++){const p=document.createElement('span');p.className='particle';p.textContent=i%3?'♡':'✦';p.style.left=x+'px';p.style.top=y+'px';p.style.setProperty('--dx',(Math.random()-.5)*220+'px');p.style.setProperty('--dy',-60-Math.random()*220+'px');p.style.setProperty('--rot',(Math.random()-.5)*100+'deg');p.style.fontSize=14+Math.random()*20+'px';$('particles').append(p);setTimeout(()=>p.remove(),2100);}
}
function confetti(){
  if(reducedMotion){hearts();return;}
  for(let i=0;i<55;i++){const p=document.createElement('i');p.className='confetti';p.style.left=Math.random()*100+'%';p.style.top='-20px';p.style.background=['#f3b6cc','#d6bbdf','#f1d291','#fcdfdc'][i%4];p.style.animationDelay=Math.random()*.7+'s';p.style.animationDuration=2.5+Math.random()*1.5+'s';$('particles').append(p);setTimeout(()=>p.remove(),5000);}
}
function showScene(id,history=true){
  if(!sceneIds.includes(id))id='inicio';
  const keepPageSong=pageSongScenes.has(id);
  if(!keepPageSong)stopPageSong();
  if(id!=='juego')stopGameAudio();
  stopFinalSong();currentScene=id;
  document.querySelectorAll('.scene').forEach(s=>{s.hidden=s.id!==id;s.classList.toggle('active',s.id===id);});
  document.querySelectorAll('[data-scene]').forEach(b=>{if(b.dataset.scene===id)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  if(history&&location.hash!=='#'+id)window.history.pushState(null,'','#'+id);
  window.scrollTo({top:0,behavior:'instant'});
  $(id).querySelector('h1,h2').focus({preventScroll:true});
  if(id==='juego'){prepareGameAudio();resetGame();}
  if(keepPageSong&&(!pageAudio||pageAudio.paused))playPageSong();
  if(id==='carta')playFinalSong(true);
}
$('start').addEventListener('click',()=>{enableSound();showScene('casualidad');});
document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>{if(!b.disabled)showScene(b.dataset.next);}));
document.querySelector('.wordmark').addEventListener('click',e=>{e.preventDefault();showScene('inicio');});
window.addEventListener('popstate',()=>showScene(location.hash.slice(1)||'inicio',false));
let pets=0;
document.querySelectorAll('.cat-button').forEach(b=>b.addEventListener('click',e=>{pets++;const r=b.getBoundingClientRect();hearts(r.x+r.width/2,r.y+r.height/2,9);chime();toast(['Miau. Me encargaron cuidarte este ratito ♡','Confirmado: eres la cumpleañera más bonita de este universo.','Un gatito, un abrazo y cero tareas pendientes hoy.','Este gatito también te quiere, Waffer ♡'][(pets-1)%4]);}));
const openedCards=new Set();
document.querySelectorAll('.flip-card').forEach((b,i)=>{b.querySelector('.card-back').setAttribute('aria-hidden','true');b.addEventListener('click',()=>{const isOpen=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!isOpen));b.querySelector('.card-front').setAttribute('aria-hidden',String(!isOpen));b.querySelector('.card-back').setAttribute('aria-hidden',String(isOpen));if(!isOpen){openedCards.add(i);chime();}$('cards-progress').textContent=openedCards.size===3?'Tres recuerdos. Y tantas razones para sonreír.':`${openedCards.size} de 3 recuerdos descubiertos. Toca los que faltan ♡`;if(openedCards.size===3)$('casualidad-next').disabled=false;});});
const discoveredStars=new Set();
const starLines={a:'La forma random en que nos conocimos todavía me hace sonreír.',b:'Tus ocurrencias podían convertir cualquier conversación en nuestro mundo.',c:'Tu manera de cuidarme llegó justo cuando más necesitaba sentirme acompañado.',d:'Aunque hoy haya distancia, lo bonito que vivimos no desaparece.'};
document.querySelectorAll('.constellation-star').forEach(star=>star.addEventListener('click',()=>{
  const key=star.dataset.star;discoveredStars.add(key);star.classList.add('lit');$('star-message').textContent=starLines[key];$('star-progress').textContent=`${discoveredStars.size} de 4 estrellas encendidas.`;chime();
  const r=star.getBoundingClientRect();hearts(r.x+r.width/2,r.y+r.height/2,6);
  if(discoveredStars.size===4){$('constellation-next').disabled=false;$('star-message').textContent='Ya están todas. Qué bonito mapa hicimos sin darnos cuenta.';}
}));
const constellationBoard=$('constellation-board');
const tiltConstellation=(event)=>{if(reducedMotion)return;const rect=constellationBoard.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width-.5;const y=(event.clientY-rect.top)/rect.height-.5;const rx=(-y*5).toFixed(2);const ry=(x*7).toFixed(2);constellationBoard.style.transform=`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;};
const resetConstellation=()=>{constellationBoard.style.transform='perspective(900px) rotateX(0deg) rotateY(0deg)';};
constellationBoard.addEventListener('pointermove',tiltConstellation);constellationBoard.addEventListener('pointerleave',resetConstellation);
$('memory-heart').addEventListener('click',()=>{
  $('hospital-copy').hidden=false;$('hospital-teaser').hidden=true;$('memory-heart').setAttribute('aria-expanded','true');$('heart-hint').textContent='Hay cosas que se quedan para siempre.';
  $('recuerdos-next').disabled=false;
  const r=$('memory-heart').getBoundingClientRect();hearts(r.x+r.width/2,r.y+r.height/2);chime();
  if(innerWidth<701)$('hospital-note').scrollIntoView({behavior:reducedMotion?'instant':'smooth',block:'center'});
});
let heartsFound=0;
function resetGame(){
  stopGameAudio();
  heartsFound=0;
  const cards=[...document.querySelectorAll('.game-card')],values=[true,true,true,false,false,false];
  for(let i=values.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[values[i],values[j]]=[values[j],values[i]];}
  cards.forEach((card,i)=>{card.dataset.good=String(values[i]);card.classList.remove('revealed','good','empty');card.querySelector('span').textContent='?';card.setAttribute('aria-label',`Tarjeta misteriosa ${i+1}`);});
  $('game-progress').textContent='0 de 3 corazones encontrados.';$('game-result').hidden=true;$('game-next').disabled=true;$('game-audio-button').classList.remove('playing');$('game-audio-button').setAttribute('aria-pressed','false');$('game-audio-status').textContent='Toca para reproducir tu recompensa.';
}
document.querySelectorAll('.game-card').forEach(card=>card.addEventListener('click',()=>{
  if(card.classList.contains('revealed'))return;
  const good=card.dataset.good==='true';
  card.classList.add('revealed');card.querySelector('span').textContent=good?'♡':'·';card.setAttribute('aria-label',good?'Corazón encontrado':'Tarjeta vacía');
  const r=card.getBoundingClientRect();
  if(good){heartsFound++;card.classList.add('good');hearts(r.x+r.width/2,r.y+r.height/2,6);chime();}
  else{card.classList.add('empty');toast('Casi… busca otro corazoncito ♡');}
  $('game-progress').textContent=`${heartsFound} de 3 corazones encontrados.`;
  if(heartsFound===3){$('game-progress').textContent='Tu recompensa está lista ♡';$('game-result').hidden=false;$('game-next').disabled=false;hearts(innerWidth/2,innerHeight*.45,16);}
}));
$('game-audio-button').addEventListener('click',playGameReward);
const wishes=[
  'Que encuentres una calma que no tengas que ganarte. También mereces estar bien.',
  'Que nunca te falten gatitos cerca ni personas que te cuiden bonito.',
  'Que puedas empezar de nuevo todas las veces que lo necesites.',
  'Que vuelvas a reír hasta que te duela la pancita.',
  'Que este año te sorprenda con cosas que hoy ni siquiera imaginas.',
  'Que tus días difíciles sean más suaves y puedas compartir lo que te pesa.',
  'Que no olvides lo especial que eres, incluso cuando tú no lo veas.',
  'Que tengas muchos más cumpleaños que sí se sientan especiales.',
  'Que no tengas que cargar con todo tú sola.',
  'Que te rodee un cariño con el que puedas sentirte tranquila.',
  'Que encuentres ratitos para hacer lo que te hace feliz.',
  'Que tus sueños crezcan contigo, a tu ritmo.',
  'Que puedas mirar atrás con ternura y hacia adelante con ilusión.',
  'Que tengas canciones que te abracen y recuerdos que te saquen sonrisas.',
  'Que te trates con la misma dulzura con la que sabes cuidar.',
  'Que los días bonitos lleguen sin avisar y se queden un buen rato.',
  'Que siempre haya alguien dispuesto a escucharte de verdad.',
  'Que encuentres valor para seguir, y permiso para descansar.',
  'Que tus veinte estén llenos de primeras veces bonitas.',
  'Que hoy te sientas querida. Porque lo eres, Waffer. Muchísimo.'
];
let wishIndex=0;
let fxAudioContext;
function celebrationSound(){
  if(!soundOn)return;
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  fxAudioContext??=new Ctx();
  const ctx=fxAudioContext;ctx.resume?.();
  const now=ctx.currentTime;
  [523.25,659.25,783.99,1046.5].forEach((frequency,index)=>{
    const oscillator=ctx.createOscillator(),gain=ctx.createGain();
    oscillator.type='sine';oscillator.frequency.value=frequency;
    gain.gain.setValueAtTime(0,now+index*.11);gain.gain.linearRampToValueAtTime(.075,now+index*.11+.025);gain.gain.exponentialRampToValueAtTime(.001,now+index*.11+.42);
    oscillator.connect(gain).connect(ctx.destination);oscillator.start(now+index*.11);oscillator.stop(now+index*.11+.45);
  });
}
$('blow').addEventListener('click',()=>{
  if($('cake-stage').classList.contains('blown'))return;
  $('cake-stage').classList.add('blown');$('blow').textContent='Deseo enviado al universo ♡';$('blow').disabled=true;
  $('wish-status').textContent='Felices 20, Waffer. Que se te cumpla bonito.';
  $('wish-reveal').hidden=false;$('wish-text').textContent=wishes[0];confetti();celebrationSound();
  setTimeout(()=>$('wish-reveal').scrollIntoView({behavior:reducedMotion?'instant':'smooth',block:'center'}),600);
});
$('another-wish').addEventListener('click',()=>{wishIndex=(wishIndex+1)%wishes.length;$('wish-text').textContent=wishes[wishIndex];chime();});
$('open-letter').addEventListener('click',()=>{
  $('open-letter').setAttribute('aria-expanded','true');$('open-letter').hidden=true;$('letter-paper').hidden=false;$('letter-after').hidden=false;
  $('letter-paper').scrollIntoView({behavior:reducedMotion?'instant':'smooth',block:'start'});
});
$('final-hug').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();hearts(r.x+r.width/2,r.y,25);chime();toast('Un abracito, de esos que dicen mucho sin decir nada. Te quiero, Waffer ♡');});

function fadeIn(audio,target=.32,duration=900){
  audio.volume=0;
  const started=performance.now();
  const step=(now)=>{const p=Math.min(1,(now-started)/duration);audio.volume=target*p;if(p<1&&!audio.paused)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
function fadeTo(audio,target,duration=700){
  if(!audio)return;
  const start=audio.volume,started=performance.now();
  const step=(now)=>{const p=Math.min(1,(now-started)/duration);audio.volume=start+(target-start)*p;if(p<1&&!audio.paused)requestAnimationFrame(step);};
  requestAnimationFrame(step);
}
function playPageSong(){
  if(!PAGE_SONG||!soundOn)return;
  if(!pageAudio){pageAudio=new Audio(PAGE_SONG);pageAudio.preload='auto';pageAudio.loop=true;}
  pageAudio.currentTime=0;pageAudio.play().then(()=>fadeIn(pageAudio,.32,1100)).catch(()=>{toast('Toca «Tengo algo para ti» para activar la música ♡');});
}
function stopPageSong(){if(pageAudio){pageAudio.pause();pageAudio.currentTime=0;}}
function pausePageSongForReward(){if(pageAudio&&!pageAudio.paused){pageSongPausedForReward=true;pageAudio.pause();}}
function resumePageSongAfterReward(){if(!pageSongPausedForReward||!soundOn||currentScene!=='juego'||!pageAudio)return;pageSongPausedForReward=false;pageAudio.play().then(()=>fadeIn(pageAudio,.32,1200)).catch(()=>{});}
function prepareGameAudio(){
  if(gameAudio||!GAME_AUDIO)return;
  gameAudio=new Audio(GAME_AUDIO);gameAudio.preload='auto';gameAudio.volume=.95;
  gameAudio.addEventListener('ended',()=>{const button=$('game-audio-button'),status=$('game-audio-status');button.classList.remove('playing');button.setAttribute('aria-pressed','false');status.textContent='Puedes volver a escucharlo cuando quieras ♡';resumePageSongAfterReward();});
  gameAudio.load();
}
function playGameReward(){
  if(!GAME_AUDIO||!soundOn)return;
  const button=$('game-audio-button'),status=$('game-audio-status');
  prepareGameAudio();
  if(!gameAudio.paused&&!gameAudio.ended){gameAudio.pause();button.classList.remove('playing');button.setAttribute('aria-pressed','false');status.textContent='Audio en pausa.';resumePageSongAfterReward();return;}
  pausePageSongForReward();
  gameAudio.currentTime=0;button.classList.add('playing');button.setAttribute('aria-pressed','true');status.textContent='Reproduciendo tu recompensa…';gameAudio.play().catch(()=>{button.classList.remove('playing');button.setAttribute('aria-pressed','false');status.textContent='Toca de nuevo para reproducirlo.';resumePageSongAfterReward();});
}
function stopGameAudio(){if(gameAudio){gameAudio.pause();gameAudio.currentTime=0;}if($('game-audio-button')){$('game-audio-button').classList.remove('playing');$('game-audio-button').setAttribute('aria-pressed','false');}if($('game-audio-status'))$('game-audio-status').textContent='Toca para reproducir tu recompensa.';resumePageSongAfterReward();pageSongPausedForReward=false;}
function playFinalSong(restart=false){
  if(!FINAL_SONG||!soundOn)return;
  stopPageSong();
  if(!finalAudio){finalAudio=new Audio(FINAL_SONG);finalAudio.preload='auto';finalAudio.loop=false;finalAudio.volume=.3;}
  if(restart)finalAudio.currentTime=0;
  if(finalAudio.ended)return;
  finalAudio.play().then(()=>fadeIn(finalAudio,.3,1300)).catch(()=>toast('Toca la carta para activar la música ♡'));
}
function stopFinalSong(){if(finalAudio){finalAudio.pause();finalAudio.currentTime=0;}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPageSong();stopGameAudio();if(finalAudio)finalAudio.pause();}else if(pageSongScenes.has(currentScene))playPageSong();else if(currentScene==='carta')playFinalSong(false);});
updateSound();
initLock();
if(!siteLocked&&sceneIds.includes(location.hash.slice(1)))showScene(location.hash.slice(1),false);
