const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const peso = n => '₱' + n.toLocaleString();

const builds = [
  {name:'RUSI',type:'Sport',color:'#e8460f',hp:420,nm:450,et:7.8,price:850000,desc:'Turbo sport bike na pang-quarter mile.'},
  {name:'YAMAHA',type:'Cruiser',color:'#2b2b2b',hp:310,nm:330,et:8.6,price:620000,desc:'Low-slung drag cruiser na may built engine.'},
  {name:'HONDA',type:'Sport',color:'#8d8a86',hp:650,nm:700,et:6.9,price:1400000,desc:'Pinakamalakas na halimaw sa lineup.'},
  {name:'SUZUKI',type:'Cruiser',color:'#b9361a',hp:350,nm:380,et:8.2,price:720000,desc:'Mabilis mag-spool, malinis mag-launch.'}
];
function car(color, type, cls='', name=''){
  const w = x => `<g transform="translate(${x} 140)"><circle r="40" fill="#0b0b0f" stroke="#3b3350" stroke-width="7"/><circle r="22" fill="#c9c2da"/><path d="M-22 0H22M0-22V22" stroke="#e8460f" stroke-width="4"/></g>`;
  const tank = type==='Sport' ? 'M170 98Q190 52 265 60L320 84L290 104Z' : 'M160 100Q185 66 250 70L300 92L275 106Z';
  const mark = {'RUSI':'R','YAMAHA':'Y','HONDA':'H','SUZUKI':'S'}[name]||'IB';
  const detail = name==='HONDA'
    ? '<path d="M180 119L290 119" stroke="#f4f4f4" stroke-width="6" stroke-linecap="round"/>'
    : name==='YAMAHA'
      ? '<path d="M175 126L325 126" stroke="#aaa" stroke-width="7" stroke-linecap="round"/>'
      : name==='SUZUKI'
        ? '<path d="M180 118L282 118" stroke="#f28b62" stroke-width="5" stroke-linecap="round"/>'
        : '<path d="M188 110L276 110" stroke="#fff" stroke-width="4" stroke-linecap="round"/>';
  return `<svg class="${cls}" viewBox="0 0 480 190" role="img" aria-label="${type} motorcycle">
    <path d="M95 140L180 100L290 104L385 140M290 104L335 62L352 60" stroke="#444" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M60 132L175 126" stroke="#bbb" stroke-width="9" stroke-linecap="round"/>
    <rect x="170" y="108" width="125" height="30" rx="8" fill="#555" stroke="#111" stroke-width="3"/>
    <path d="${tank}" fill="${color}" stroke="#111" stroke-width="3"/>
    ${detail}<text x="242" y="96" fill="#fff" stroke="#111" stroke-width="1" font-size="15" font-weight="900">${mark}</text>
    <path d="M110 92L185 86L200 100L120 106Z" fill="#14101f"/>
    <path d="M205 88L250 52L292 42M262 48L336 64" stroke="#222" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="302" cy="30" r="16" fill="#111"/>
    ${w(95)}${w(385)}</svg>`;
}

let toastTimer;
function toast(msg){
  $('#toast').textContent = msg; $('#toast').classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>$('#toast').classList.remove('show'),2000);
}
function openModal(html){ $('#modalBody').innerHTML = html; $('#modal').showModal(); }
$('#close').onclick = () => $('#modal').close();
const load = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const save = (k,v) => { try { localStorage.setItem(k,JSON.stringify(v)) } catch {} };

/* Hero slider */
let slide = 0;
function showSlide(i){
  slide = i; const b = builds[i];
  $('#heroName').textContent = b.name;
  $('#heroDesc').textContent = `${b.desc} ${b.hp} HP • ${b.et}s quarter mile`;
  $('#stage').innerHTML = car(b.color,b.type,'',b.name);
  $$('#dots button').forEach((d,n)=>d.classList.toggle('on',n===i));
}
$('#dots').innerHTML = builds.map((b,i)=>`<button aria-label="${b.name}" data-i="${i}"></button>`).join('');
$('#dots').onclick = e => { if(e.target.dataset.i) showSlide(+e.target.dataset.i) };
showSlide(0);
let revving = false, rpm = 800;
setInterval(()=>{ if(!revving) showSlide((slide+1)%builds.length) },6000);

/* Rev, smoke, sound */
let audio, osc, gain, soundOn = false;
$('#sound').onclick = () => {
  soundOn = !soundOn;
  if(soundOn && !audio){
    audio = new AudioContext(); osc = audio.createOscillator(); gain = audio.createGain();
    const filter = audio.createBiquadFilter(); filter.frequency.value = 400;
    osc.type = 'sawtooth'; gain.gain.value = 0;
    osc.connect(filter).connect(gain).connect(audio.destination); osc.start();
  }
  if(audio) audio.resume();
  $('#sound').textContent = soundOn ? '🔊 SOUND ON' : '🔇 SOUND OFF';
};
const revBtn = $('#rev');
revBtn.onpointerdown = () => revving = true;
['pointerup','pointercancel'].forEach(ev=>addEventListener(ev,()=>revving=false));
revBtn.onkeydown = e => { if(e.code==='Space'||e.code==='Enter'){ e.preventDefault(); revving = true } };
revBtn.onkeyup = () => revving = false;
setInterval(()=>{
  rpm = revving ? Math.min(5500,rpm+260) : Math.max(800,rpm-200);
  $('#rpm').textContent = rpm + ' RPM';
  $('#rpmBar').style.width = rpm/55 + '%';
  $('#stage').classList.toggle('shake',revving);
  if(revving){
    const s = document.createElement('div'); s.className = 'smoke';
    s.style.cssText = `left:${30+Math.random()*4}%;top:15%`;
    $('#stage').append(s); setTimeout(()=>s.remove(),1100);
  }
  if(gain){
    osc.frequency.value = 30 + rpm/50;
    gain.gain.value = soundOn && rpm>800 ? .15 : 0;
  }
},80);

/* Builds, filter, favorites */
let favs = load('ib_favs',[]), filter = 'All';
function renderCards(){
  $('#cards').innerHTML = builds.map((b,i)=>({...b,i}))
    .filter(b => filter==='All' || (filter==='Favorites' ? favs.includes(b.i) : b.type===filter))
    .map(b=>`<article class="card">
      <button class="heart ${favs.includes(b.i)?'on':''}" data-fav="${b.i}" aria-label="Favorite">♥</button>
      ${car(b.color,b.type,'',b.name)}<h3>${b.name}</h3><b style="color:var(--v2)">${peso(b.price)}</b>
      <div class="specs"><span><b>${b.hp}</b>HP</span><span><b>${b.nm}</b>Nm</span><span><b>${b.et}s</b>1/4 MI</span></div>
      <button class="btn" data-view="${b.i}">VIEW SPECS</button></article>`).join('')
    || '<p class="mut">Wala ka pang favorite. Pindutin ang ♥ sa isang build.</p>';
  $('#favN').textContent = favs.length;
  $('#chips').innerHTML = ['All','Sport','Cruiser','Favorites'].map(c=>`<button class="${c===filter?'on':''}">${c}</button>`).join('');
}
$('#chips').onclick = e => { if(e.target.tagName==='BUTTON'){ filter = e.target.textContent; renderCards() } };
$('#cards').onclick = e => {
  const {fav,view} = e.target.dataset;
  if(fav!==undefined){
    const n = +fav;
    favs = favs.includes(n) ? favs.filter(x=>x!==n) : [...favs,n];
    save('ib_favs',favs); renderCards();
  }
  if(view!==undefined){
    const b = builds[view];
    openModal(`<h2>${b.name}</h2>${car(b.color,b.type,'',b.name)}<p class="mut">${b.desc}</p><p>${b.hp} HP • ${b.nm} Nm • ${b.et}s • ${peso(b.price)}</p>`);
  }
};
$('#favBtn').onclick = () => { filter='Favorites'; renderCards(); $('#builds').scrollIntoView() };
renderCards();

/* 3D tilt (desktop) */
$('#cards').onpointermove = e => {
  const c = e.target.closest('.card'); if(!c || e.pointerType!=='mouse') return;
  const r = c.getBoundingClientRect();
  c.style.transform = `perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*8}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*8}deg)`;
};
$('#cards').onpointerout = e => { const c = e.target.closest('.card'); if(c && !c.contains(e.relatedTarget)) c.style.transform = '' };

/* Gearbox garage and multiplayer drag race */
(()=>{
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const DIST = 1207.01, IDLE = 1000, LIMIT = 9000, GREEN = 250, BLUE_WINDOW = 150;
  const REDLINE = LIMIT*.9, GREEN_CLEARANCE = 150;
  const BLUE_MIN = 3000, BLUE_MAX = 5700;
  const DEFAULT = {ratios:[2.3,1.8,1.4,1.1,.9,.75],final:3.3};
  const ranges = [[2.3,3.8,.1],[1.8,2.7,.1],[1.4,2.2,.1],[1.1,1.8,.1],[.9,1.5,.1],[.75,1.25,.05],[2.5,4,.1]];
  const bikes = builds;
  const presets = [
    DEFAULT,
    {ratios:[2.7,2.1,1.7,1.35,1.05,.9],final:3.55},
    {ratios:[2.4,1.9,1.5,1.15,.95,.8],final:3.1},
    {ratios:[2.5,2,1.55,1.25,1,.85],final:3.4}
  ];
  const validBox = b => b && Array.isArray(b.ratios) && b.ratios.length===6 &&
    b.ratios.every((n,i)=>Number.isFinite(+n)&&+n>=ranges[i][0]&&+n<=ranges[i][1]) &&
    Number.isFinite(+b.final)&&+b.final>=ranges[6][0]&&+b.final<=ranges[6][1];
  const copyBox = b => ({ratios:b.ratios.map(Number),final:Number(b.final)});
  let selected = load('ib2_pick',[0,1]);
  if(!Array.isArray(selected)||selected.length!==2) selected=[0,1];
  selected=selected.map((n,i)=>Number.isInteger(+n)&&+n>=0&&+n<bikes.length?+n:i);
  const validBoxSet = value => Array.isArray(value)&&value.length===2&&
    value.every(player=>Array.isArray(player)&&player.length===bikes.length&&player.every(validBox));
  const freshBoxes = () => [0,1].map(()=>presets.map(copyBox));
  let boxes=load('ib2_build_boxes',null);
  if(validBoxSet(boxes)) boxes=boxes.map(player=>player.map(copyBox));
  else{
    boxes=freshBoxes();
    const legacy=load('ib2_box',null);
    if(Array.isArray(legacy)&&legacy.length===2&&legacy.every(validBox))
      legacy.forEach((box,i)=>boxes[i][selected[i]]=copyBox(box));
  }
  const boxFor = i => boxes[i][selected[i]];
  const saveBoxes = () => save('ib2_build_boxes',boxes);
  let images=load('ib2_imgs',[null,null]);
  if(!Array.isArray(images)||images.length!==2) images=[null,null];
  let mode='bot', screen='race', state='idle', riders=[], readyPlayers=[false,false], timers=[], wheelieTimers=[null,null], launchFireTimers=[null,null], last=0;
  let raceFrame=0;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const gearFactors=[1,.82,.68,.56,.47,.4], rpmRates=[3300,3000,2700,2400,2100,1900];
  const torque=r=>Math.max(.35,1-((r-4800)/4500)**2*.7);
  const gearPull=(box,gear)=>box.ratios[gear]/DEFAULT.ratios[gear]*box.final/DEFAULT.final;
  const randomZone=(prev,box,gear)=>{
    const min=4600,max=REDLINE-GREEN/2-GREEN_CLEARANCE;
    const center=clamp(6200+(Math.sqrt(gearPull(box,gear))-1)*1800,5100,7300);
    const low=Math.max(min,center-1100),high=Math.min(max,center+1100);
    let n;do{n=low+Math.random()*(high-low)}while(prev&&Math.abs(n-prev)<700);
    return n;
  };
  const randomBlueTargets=()=>{
    const segment=(BLUE_MAX-BLUE_MIN)/3;
    return [0,1,2].map(n=>BLUE_MIN+segment*(n+.2+Math.random()*.6));
  };
  function bikeArt(i,cls='bike-art'){
    const b=bikes[selected[i]];
    return images[i]?`<img class="${cls}" src="${images[i]}" alt="${b.name} motorcycle">`:
      car(b.color,b.type,cls,b.name);
  }
  function updatePerformance(i){
    const b=boxFor(i), avg=b.ratios.reduce((a,n)=>a+n,0)/6;
    const accel=Math.round((avg*b.final)/(DEFAULT.ratios.reduce((a,n)=>a+n,0)/6*DEFAULT.final)*100);
    const top=Math.round(280*DEFAULT.ratios[5]/b.ratios[5]*DEFAULT.final/b.final);
    const out=$('#perf'+i);
    if(out) out.textContent=`Acceleration ${accel}% · estimated top speed ${top} mph`;
  }
  function gearRows(i){
    const box=boxFor(i);
    return [...box.ratios,box.final].map((v,n)=>{
      const [min,max,step]=ranges[n], label=n===6?'Final drive':`Gear ${n+1}`, key=n===6?'final':`g${n+1}`;
      return `<label class="gear"><b>${label}</b><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" data-ratio="${n}" aria-label="${label} ratio"><span>${key}</span><span id="ratio${i}_${n}">${(+v).toFixed(2)}</span></label>`;
    }).join('');
  }
  function gearboxCard(i){
    const player=i?'Player 2':'Player 1', pick=selected[i];
    return `<article class="game-card gearbox-card" data-player="${i}">
      <h2>${player}<small>${bikes[pick].name} PRESET</small></h2>
      <div class="picks">${bikes.map((b,n)=>`<button class="pick ${pick===n?'on':''}" data-pick="${i}:${n}">${b.name}</button>`).join('')}</div>
      <div class="art">${bikeArt(i,'art-bike')}</div>
      <div class="image-tools">
        <label class="btn ghost upload-control"><span>${images[i]?'CHANGE BIKE IMAGE':'UPLOAD BIKE IMAGE'}</span><input type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" data-upload="${i}" aria-label="Upload Player ${i+1} motorcycle image"></label>
        ${images[i]?`<button class="btn ghost" data-clear="${i}">REMOVE IMAGE</button>`:''}
      </div>
      <div class="gearbox-actions"><b>GEARBOX RATIOS</b><button class="btn ghost" data-reset="${i}">RESET BUILD TUNE</button></div>
      ${gearRows(i)}
      <p class="info" id="perf${i}"></p>
    </article>`;
  }
  function renderGearboxes(){
    $('#gearboxes').innerHTML=gearboxCard(0)+gearboxCard(1);
    [0,1].forEach(updatePerformance);
  }
  function renderGarage(){
    $('#modeToggle').textContent=mode==='multi'?'SWITCH TO BOT MODE':'PLAY MULTIPLAYER';
    $('#modeToggle').setAttribute('aria-label',mode==='multi'?'Switch to bot mode':'Switch to multiplayer mode and open gearbox');
    $('#level').style.display=mode==='bot'?'':'none';
    const active=state==='countdown'||state==='go';
    $('#modeToggle').disabled=active;
    $('#level').disabled=active;
    $('#gearbox').hidden=active;
    renderRacePanels();
    paintTrack();
  }
  function toggleMode(){
    if(state==='countdown'||state==='go') return;
    mode=mode==='multi'?'bot':'multi';
    if(state==='ready'||state==='done') resetRace();
    renderGarage();
  }
  function paintTrack(){
    [0,1].forEach(i=>{
      const lane=$('#lane'+i);
      lane.classList.remove('leader','boost','boost-blue','fire-to-finish','miss');
      lane.querySelector('small').textContent=mode==='bot'?(i?'BOT':'PLAYER 1'):`PLAYER ${i+1}`;
      const bike=lane.querySelector('.bike');
      bike.classList.remove('wheelie','fallen');
      bike.style.left='0';
      lane.querySelectorAll('.race-smoke').forEach(puff=>puff.remove());
      bike.innerHTML=bikeArt(i);
    });
  }
  function ratioChange(e){
    const input=e.target.closest('[data-ratio]');
    if(!input) return;
    const i=+input.closest('.game-card').dataset.player;
    const n=+input.dataset.ratio, value=+input.value;
    const box=boxFor(i);
    if(n===6) box.final=value; else box.ratios[n]=value;
    $('#ratio'+i+'_'+n).textContent=value.toFixed(2);
    saveBoxes();
    updatePerformance(i);
  }
  $('#gearboxes').addEventListener('input',ratioChange);
  $('#gearboxes').addEventListener('click',e=>{
    const pick=e.target.closest('[data-pick]'), reset=e.target.closest('[data-reset]'), clear=e.target.closest('[data-clear]');
    if(clear){images[+clear.dataset.clear]=null;save('ib2_imgs',images);renderGearboxes();return}
    if(reset){
      const i=+reset.dataset.reset;
      boxes[i][selected[i]]=copyBox(presets[selected[i]]);
      saveBoxes();renderGearboxes();return;
    }
    if(pick){
      const [i,n]=pick.dataset.pick.split(':').map(Number);
      selected[i]=n;save('ib2_pick',selected);renderGearboxes();renderGarage();
    }
  });
  $('#gearboxes').addEventListener('change',e=>{
    const input=e.target.closest('[data-upload]'), file=input&&input.files[0];
    if(!file) return;
    if(!/^image\/(png|jpe?g)$/i.test(file.type)){toast('Choose a PNG or JPG image.');input.value='';return}
    const reader=new FileReader();
    reader.onerror=()=>toast('Could not read that motorcycle image.');
    reader.onload=()=>{
      images[+input.dataset.upload]=reader.result;
      save('ib2_imgs',images);renderGearboxes();renderGarage();
    };
    reader.readAsDataURL(file);
  });
  $('#modeToggle').onclick=toggleMode;
  $('#nav a[href="#gearbox"]').addEventListener('click',e=>{
    if(state==='countdown'||state==='go') return;
    e.preventDefault();
    if(mode!=='multi') mode='multi';
    if(state==='done') resetRace();
    renderGarage();
    $('#gearbox').open=true;
    $('#gearbox').scrollIntoView({behavior:'smooth'});
  });
  function polar(ratio,radius=78){
    const a=(135+270*ratio)*Math.PI/180;
    return [180+radius*Math.cos(a),180+radius*Math.sin(a)];
  }
  function arc(from,to,radius=145){
    const [x1,y1]=polar(from,radius),[x2,y2]=polar(to,radius);
    return `M${x1} ${y1} A${radius} ${radius} 0 ${to-from>.5?1:0} 1 ${x2} ${y2}`;
  }
  function gaugeSvg(i){
    let ticks='';
    for(let n=0;n<=18;n++){
      const ratio=n/18, major=n%2===0;
      const [x1,y1]=polar(ratio,132),[x2,y2]=polar(ratio,major?116:124);
      ticks+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-width="${major?2.5:1.2}"/>`;
      if(major){
        const [tx,ty]=polar(ratio,96);
        ticks+=`<text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="central" fill="#fff" font-size="16">${n/2}</text>`;
      }
    }
    const player=mode==='bot'&&i?'BOT':`PLAYER ${i+1}`;
    return `<svg class="g" viewBox="0 0 360 360" role="img" aria-label="${player} RPM gauge">
      <circle cx="180" cy="180" r="150" fill="#050505" stroke="#444" stroke-width="4"/>
      <path d="${arc(0,1)}" fill="none" stroke="#242424" stroke-width="4"/>
      <path d="${arc(REDLINE/LIMIT,1)}" fill="none" stroke="#e11d2e" stroke-width="9"/>
      <path id="zone${i}" d="" fill="none" stroke="#4ade80" stroke-width="20" stroke-linecap="butt"/>
      ${ticks}
      ${[0,1,2].map(n=>`
        <g id="booster${i}_${n}" class="gauge-booster" aria-hidden="true">
          <rect x="169" y="36" width="22" height="14" rx="1"/>
          <circle cx="180" cy="18" r="10"/>
        </g>`
      ).join('')}
      <g id="needle${i}" class="gauge-needle"><line x1="180" y1="186" x2="180" y2="42" stroke="#ff2a2a" stroke-width="4" stroke-linecap="round"/></g>
      <circle cx="180" cy="180" r="11" fill="#222" stroke="#666" stroke-width="3"/>
      <text id="rpm${i}" x="180" y="235" text-anchor="middle" fill="#ff8a1c" font-size="30">1.0</text>
      <text x="180" y="255" text-anchor="middle" fill="#ddd" font-size="12">RPM x1000</text>
    </svg>`;
  }
  function renderRacePanels(){
    $('#panels').classList.toggle('one',mode==='bot');
    $('#panels').innerHTML=mode==='bot'?panel(0):panel(0)+panel(1);
    [0,1].forEach(i=>{
      if(riders[i]) paintGauge(i,riders[i]);
    });
  }
  function panel(i){
    const player=mode==='bot'&&i?'BOT':`PLAYER ${i+1}`;
    const bikeName=bikes[selected[i]].name;
    const readyState=state==='idle'||state==='ready';
    const shiftLabel=mode==='bot'&&i?'BOT AUTO':
      readyState?(readyPlayers[i]?'READY ✓':`${i?'ENTER':'SPACE'} · READY`):`${i?'ENTER':'SPACE'} · SHIFT`;
    return `<article class="panel">
      <div class="phead"><span>${player} · ${bikeName}</span><div class="thumb">${bikeArt(i,'thumb-bike')}</div></div>
      <div class="gauge-layout">
        <div class="gauge-side"><b id="speed${i}">0</b><small>KM/H</small></div>
        <div class="gauge-dial">${gaugeSvg(i)}</div>
        <div class="gauge-side"><b id="gear${i}">N</b><small>GEAR (1-6)</small></div>
      </div>
      <div class="msg" id="msg${i}">Ready at the line</div>
      <button class="btn shift" data-shift="${i}" ${mode==='bot'&&i?'disabled':''}>${shiftLabel}</button>
    </article>`;
  }
  function paintGauge(i,r){
    if(!r||!$('#needle'+i)) return;
    const angle=-135+270*r.displayRpm/LIMIT;
    $('#needle'+i).style.transform=`rotate(${angle}deg)`;
    $('#rpm'+i).textContent=`${(r.displayRpm/1000).toFixed(2)}`;
    $('#speed'+i).textContent=`${Math.round(r.v*1.60934)}`;
    const gear=$('#gear'+i), shownGear=r.g<0?'N':String(r.g+1);
    if(gear.textContent!==shownGear){
      const hadGear=gear.textContent!=='N';
      gear.textContent=shownGear;
      if(hadGear){
        const rpm=$('#rpm'+i);
        [gear,rpm].forEach(value=>{
          value.classList.remove('gauge-pulse');
          void value.getBoundingClientRect();
          value.classList.add('gauge-pulse');
        });
      }
    }
    const path=$('#zone'+i);
    const targetWindow=r.g>=5?BLUE_WINDOW:GREEN;
    path.setAttribute('d',Number.isFinite(r.zone)?
      arc(clamp((r.zone-targetWindow/2)/LIMIT,0,1),clamp((r.zone+targetWindow/2)/LIMIT,0,1),145):'');
    path.setAttribute('stroke',r.g>=5?'#38bdf8':'#4ade80');
    path.setAttribute('stroke-width',r.g>=5?'16':'20');
    for(let n=0;n<3;n++){
      const marker=$('#booster'+i+'_'+n), target=r.blueTargets[n];
      if(!marker) continue;
      const ratio=Number.isFinite(target)?target/LIMIT:(n+1)/4;
      const angle=135+270*ratio,[x,y]=polar(ratio,145),[cx,cy]=polar(ratio,168);
      const bar=marker.querySelector('rect'),dot=marker.querySelector('circle');
      bar.setAttribute('x',x-11);bar.setAttribute('y',y-7);
      bar.setAttribute('transform',`rotate(${angle+90} ${x} ${y})`);
      dot.setAttribute('cx',cx);dot.setAttribute('cy',cy);
      marker.classList.toggle('visible',r.g===5&&Number.isFinite(target));
      marker.classList.toggle('current',r.g===5&&n===r.boosterStep);
      marker.classList.toggle('missed',r.g===5&&r.missedBoosters[n]===true);
      marker.classList.toggle('lit',r.g===5&&n<r.boosterStep&&r.missedBoosters[n]!==true);
    }
  }
  function makeRider(i,isBot=false){
    const bike=bikes[selected[i]], power=clamp(bike.hp/420,.55,2.2), box=copyBox(boxFor(i));
    return {i,box,power,isBot,phase:'wait',falseStart:0,reaction:0,smokeTime:0,
      v:0,d:0,t:0,g:0,rpm:IDLE,displayRpm:IDLE,cut:0,boost:0,boostType:null,boosterStep:0,blueTargets:[],missedBoosters:[],
      fireToFinish:false,penalty:0,fall:0,
      zone:randomZone(null,box,0),et:Infinity,total:Infinity};
  }
  function showWheelie(i,holdToFinish=false,duration=3000){
    const bike=$('#lane'+i+' .bike');
    clearTimeout(wheelieTimers[i]);
    bike.classList.remove('wheelie');
    void bike.offsetWidth;
    bike.classList.add('wheelie');
    emitRaceSmoke(i,4);
    if(holdToFinish){wheelieTimers[i]=null;return}
    wheelieTimers[i]=setTimeout(()=>{
      bike.classList.remove('wheelie');
      wheelieTimers[i]=null;
    },duration);
  }
  function showLaunchWheelie(i){
    showWheelie(i,false,3000);
    const lane=$('#lane'+i);
    clearTimeout(launchFireTimers[i]);
    lane.classList.add('launch-fire');
    launchFireTimers[i]=setTimeout(()=>{
      lane.classList.remove('launch-fire');
      launchFireTimers[i]=null;
    },3000);
  }
  function stopRaceEffects(i,r){
    r.fireToFinish=false;r.boost=0;r.boostType=null;
    clearTimeout(wheelieTimers[i]);wheelieTimers[i]=null;
    clearTimeout(launchFireTimers[i]);launchFireTimers[i]=null;
    $('#lane'+i+' .bike').classList.remove('wheelie');
    $('#lane'+i).classList.remove('boost','boost-blue','fire-to-finish','launch-fire');
  }
  function emitRaceSmoke(i,count){
    for(let n=0;n<count;n++) timers.push(setTimeout(()=>{
      if(state!=='go') return;
      spawnRaceSmoke(i,false);
    },n*120));
  }
  function spawnRaceSmoke(i,exhaust){
    const lane=$('#lane'+i),bike=lane.querySelector('.bike'),puff=document.createElement('i');
    puff.className=exhaust?'race-smoke exhaust-smoke':'race-smoke';
    puff.style.left=`${bike.offsetLeft+(exhaust?1:4)}px`;
    puff.style.top=`${bike.offsetTop+bike.offsetHeight*(exhaust ? .76 : .62)}px`;
    puff.addEventListener('animationend',()=>puff.remove(),{once:true});
    lane.append(puff);
  }
  function showSuperman(i){
    const bike=$('#lane'+i+' .bike');
    bike.classList.add('fallen');
    timers.push(setTimeout(()=>{
      bike.classList.remove('fallen');
    },1200));
  }
  function step(r,dt){
    r.cut=Math.max(0,r.cut-dt);
    r.fall=Math.max(0,r.fall-dt);
    if(r.cut===0){
      const pull=gearPull(r.box,r.g);
      const rpmPenalty=r.penalty>0?.58:1, boosterRate=r.g===5?.62:1;
      r.rpm=Math.min(LIMIT,r.rpm+rpmRates[r.g]*boosterRate*rpmPenalty*Math.sqrt(pull)*dt);
      const limit=280*DEFAULT.ratios[5]/r.box.ratios[r.g]*DEFAULT.final/r.box.final;
      const acceleration=17*gearFactors[r.g]*pull*torque(r.rpm)*r.power*(r.boost>0||r.fireToFinish?1.45:1)*(r.penalty>0?.5:1);
      r.v=Math.min(limit,r.v+acceleration*dt);
    }
    r.boost=Math.max(0,r.boost-dt);
    if(r.boost===0) r.boostType=null;
    r.penalty=Math.max(0,r.penalty-dt);
    r.d+=r.v*.44704*dt;r.t+=dt;
  }
  function shift(r){
    if(r.cut>0) return null;
    const overRev=r.displayRpm>=REDLINE;
    if(r.g>=5){
      const stage=r.boosterStep;
      if(stage>=3) return null;
      const hit=Math.abs(r.displayRpm-r.blueTargets[stage])<=BLUE_WINDOW/2;
      if(hit){
        const fireToFinish=stage===2&&!r.missedBoosters.some(Boolean);
        r.boosterStep++;
        r.boost=stage===2?1.3:1.1;
        r.boostType=fireToFinish?'fire':'blue';
        r.zone=r.boosterStep<3?r.blueTargets[r.boosterStep]:null;
        if(fireToFinish){
          r.fireToFinish=true;
          showWheelie(r.i,true);
        }else if(stage===2) showWheelie(r.i,false,3000);
        return {hit:true,blue:true,stage:stage+1,boosted:true,fireToFinish};
      }
      r.missedBoosters[stage]=true;
      r.boosterStep++;
      r.zone=r.boosterStep<3?r.blueTargets[r.boosterStep]:null;
      r.v*=.82;r.penalty=overRev?1.5:1;r.boost=0;r.boostType=null;
      if(overRev){r.fall=1.2;showSuperman(r.i)}
      return {hit:false,blue:true,stage:stage+1};
    }
    const hit=Math.abs(r.displayRpm-r.zone)<=GREEN/2;
    r.g++;r.rpm=IDLE;
    if(r.g===5){r.blueTargets=randomBlueTargets();r.boosterStep=0;r.zone=r.blueTargets[0]}
    else r.zone=randomZone(r.zone,r.box,r.g);
    if(hit){
      r.cut=.035;r.boost=1.3;r.boostType='gear';
      return {hit:true,boosted:true};
    }
    r.v*=.82;r.cut=.2;r.penalty=overRev?1.5:1;r.boost=0;r.boostType=null;
    if(overRev){r.fall=1.2;showSuperman(r.i)}
    return {hit:false,blue:false};
  }
  function action(i){
    const r=riders[i];
    if((state==='idle'||state==='ready')&&!readyPlayers[i]){
      readyPlayers[i]=true;
      if(mode==='bot') readyPlayers[1]=true;
      state='ready';
      renderRacePanels();
      [0,1].forEach(n=>{
        const msg=$('#msg'+n);
        if(msg) msg.textContent=readyPlayers[n]?(mode==='bot'&&n?'Bot ready':'Ready · waiting for opponent'):'Waiting to ready up';
      });
      $('#lead').textContent=readyPlayers[0]&&readyPlayers[1]?'Both riders ready · countdown starting':'Ready up with your shift key';
      if(readyPlayers[0]&&readyPlayers[1]) startRace();
      return;
    }
    if(!r||r.isBot||!['countdown','go'].includes(state)) return;
    if(state==='countdown'){r.falseStart+=1;$('#msg'+i).textContent='False start · +1.0s';return}
    if(r.phase!=='run') return;
    const result=shift(r);
    if(result&&result.hit) $('#msg'+i).textContent=result.blue?
      `BLUE BOOST ${result.stage}/3 · ${result.fireToFinish?'WHEELIE + FIRE UNTIL FINISH!':result.stage===3?'3S WHEELIE · ALL 3 REQUIRED':'RPM KEEPS CLIMBING'}`:
      `KAMOTE! Perfect shift · Gear ${r.g+1} · BOOST!`;
    else if(result&&!result.hit) $('#msg'+i).textContent=r.fall>0?'Crash! Superman slide · recover!':
      result.blue?'Missed BLUE · NO FIRE · SLOWDOWN':
      `Missed GREEN shift · Gear ${r.g+1} · SLOWDOWN`;
  }
  function updateLane(i,r,dt){
    const lane=$('#lane'+i),bike=lane.querySelector('.bike');
    bike.style.left=`calc((100% - 140px) * ${clamp(r.d/DIST,0,1)})`;
    lane.classList.toggle('boost',r.fireToFinish);
    lane.classList.toggle('boost-blue',r.boost>0&&r.boostType==='blue');
    lane.classList.toggle('fire-to-finish',r.fireToFinish);
    lane.classList.toggle('miss',r.penalty>0);
    if(r.phase==='run'){
      r.smokeTime+=dt;
      if(r.smokeTime>=.16){r.smokeTime-=.16;spawnRaceSmoke(i,true)}
    }
    const ahead=riders[1-i];
    lane.classList.toggle('leader',!!ahead&&r.d>ahead.d);
    r.displayRpm+=(r.rpm-r.displayRpm)*(1-Math.exp(-dt/.04));
    paintGauge(i,r);
    const msg=$('#msg'+i);
    if(msg) msg.textContent=r.phase==='done'?`Finished · ${r.total.toFixed(2)}s`:
      r.phase==='wait'&&state==='go'?'Launch!':msg.textContent;
  }
  function startRace(){
    if(state==='countdown'||state==='go'||!readyPlayers[0]||!readyPlayers[1]) return;
    timers.forEach(clearTimeout);timers=[];
    wheelieTimers.forEach(clearTimeout);wheelieTimers=[null,null];
    launchFireTimers.forEach(clearTimeout);launchFireTimers=[null,null];
    [0,1].forEach(i=>$('#lane'+i).classList.remove('launch-fire'));
    state='countdown';screen='race';
    $('#result').hidden=true;
    renderGarage();
    $('#race').focus();
    riders=[makeRider(0),makeRider(1,mode==='bot')];
    renderRacePanels();
    $('#count').textContent='3';$('#lead').textContent='Three-quarter mile · get ready';
    $('#result').textContent='';paintTrack();
    [0,1].forEach(i=>{
      paintGauge(i,riders[i]);
      const msg=$('#msg'+i);
      if(msg) msg.textContent='Ready at the line';
    });
    const lamps=$$('#tree i');
    lamps.forEach(lamp=>lamp.className='');
    [0,1,2].forEach(n=>timers.push(setTimeout(()=>{
      $('#count').textContent=['2','1','GO!'][n];
      lamps[n].classList.add('y');
    },700*(n+1))));
    timers.push(setTimeout(()=>{
      lamps[3].classList.add('g');
      $('#count').textContent='';state='go';last=performance.now();
      riders.forEach((r,i)=>{
        r.phase='run';r.reaction=r.falseStart;r.t=0;
        showLaunchWheelie(i);
        const msg=$('#msg'+i);
        if(msg) msg.textContent=r.falseStart?'False start · +1.0s':'Launched together!';
      });
      raceFrame=requestAnimationFrame(frame);
    },2400));
  }
  function frame(now){
    if(state!=='go') return;
    const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
    riders.forEach((r,i)=>{
      if(r.phase==='run'){
        let left=dt;
        while(left>0&&r.phase==='run'){
          const d=Math.min(1/120,left);
          const botError=(1-(+$('#level').value))*440;
          if(r.isBot&&r.cut<=0&&Number.isFinite(r.zone)&&r.rpm>=r.zone+(Math.random()-.5)*botError) shift(r);
          step(r,d);left-=d;
          if(r.d>=DIST){
            r.phase='done';r.et=r.t-(r.d-DIST)/(r.v*.44704||1);r.total=r.reaction+r.et;
            r.d=DIST;stopRaceEffects(i,r);
          }else if(r.t>90){r.phase='done';r.total=Infinity;stopRaceEffects(i,r)}
        }
      }
      updateLane(i,r,dt);
    });
    $('#lead').textContent=`${Math.min(100,Math.floor(Math.max(...riders.map(r=>r.d))/DIST*100))}% · 1,207 m`;
    if(riders.every(r=>r.phase==='done')){finish();return}
    raceFrame=requestAnimationFrame(frame);
  }
  function finish(){
    state='done';cancelAnimationFrame(raceFrame);
    riders.forEach((r,i)=>stopRaceEffects(i,r));
    const [a,b]=riders, winner=a.total<=b.total?0:1;
    const time=r=>Number.isFinite(r.total)?`${r.total.toFixed(2)}s`:'DNF';
    const head=a.total===Infinity&&b.total===Infinity?'No winner this time.':
      mode==='multi'?`🏆 PLAYER ${winner+1} WINS!`:winner===0?'🏆 YOU WIN!':'The bot wins. Try again!';
    $('#result').hidden=false;
    $('#result').innerHTML=`<h3>${head}</h3><p>Player 1: ${time(a)} · ${Math.round(a.v)} mph &nbsp; | &nbsp; ${mode==='bot'?'Bot':'Player 2'}: ${time(b)} · ${Math.round(b.v)} mph</p>`;
    renderGarage();
  }
  function resetRace(){
    timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raceFrame);
    wheelieTimers.forEach(clearTimeout);wheelieTimers=[null,null];
    launchFireTimers.forEach(clearTimeout);launchFireTimers=[null,null];
    [0,1].forEach(i=>{
      $('#lane'+i).classList.remove('launch-fire');
      $('#lane'+i+' .bike').classList.remove('wheelie');
    });
    state='idle';screen='race';riders=[];readyPlayers=[false,false];
    $('#count').textContent='';$('#lead').textContent='Three-quarter mile · ready to race';
    $('#result').hidden=true;$('#result').textContent='';
    $$('#tree i').forEach(lamp=>lamp.className='');
    renderGarage();
  }
  $('#panels').addEventListener('click',e=>{
    const b=e.target.closest('[data-shift]');
    if(b) action(+b.dataset.shift);
  });
  $('#resetRace').onclick=resetRace;
  function gameVisible(){
    const r=$('#race').getBoundingClientRect();
    return r.bottom>0&&r.top<innerHeight;
  }
  addEventListener('keydown',e=>{
    if(e.code==='Escape'&&screen==='race'&&gameVisible()){resetRace();return}
    const target=e.target;
    if(!gameVisible()||!['Space','Enter'].includes(e.code)||e.repeat||
      !(target instanceof Element)||target.matches('input,textarea,select,[contenteditable="true"]')) return;
    if(state==='idle'||state==='ready'||state==='countdown'||state==='go'){
      e.preventDefault();action(e.code==='Space'?0:1);
    }
  });
  renderGearboxes();renderGarage();
})();

/* Menu and scroll effects */
$('#menu').onclick = () => {
  const open = $('#nav').classList.toggle('open');
  $('#menu').setAttribute('aria-expanded',String(open));
};
$('#nav').onclick = () => {
  $('#nav').classList.remove('open');
  $('#menu').setAttribute('aria-expanded','false');
};
addEventListener('scroll',()=>{
  $('#progress').style.width = scrollY/(document.body.scrollHeight-innerHeight)*100 + '%';
  let current = 'home';
  $$('section[id]').forEach(s=>{ if(s.getBoundingClientRect().top<200) current=s.id });
  $$('#nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+current));
});
const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('in') }),{threshold:.1});
$$('.reveal').forEach(el=>io.observe(el));
document.documentElement.classList.add('motion-ready');
const counter = new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting) return;
  counter.unobserve(e.target);
  const end = +e.target.dataset.count; let t = 0;
  const id = setInterval(()=>{ t++; e.target.textContent = Math.round(end*t/40).toLocaleString()+'+'; if(t===40) clearInterval(id) },30);
}));
$$('[data-count]').forEach(el=>counter.observe(el));
