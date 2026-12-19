const root = document.documentElement;
const lights = document.querySelector('.garland');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector('.winter-pause');
const canvas = document.querySelector('.village canvas');
const village = canvas.parentElement;
const newYear = root.dataset.holiday === 'new-year';

// Each scallop has its own length, sag and set of ornaments.
function hangLights(width) {
  const count = Math.max(2, Math.round(width / 310));
  const lengths = Array.from({length:count}, (_,i)=>[1.1,.79,1.24,.93,1.05][i%5]);
  const unit = width/lengths.reduce((a,b)=>a+b);
  let x = 0, shapes = '', n = 0;
  const palette = newYear ? ['#e3a02b','#4b83a6','#e9ae45','#298878'] :
    ['#ca3931','#e6a430','#20826b','#dc5541','#5c98b8','#f6b737','#20826b'];
  for (const [i,length] of lengths.entries()) {
    const w = length*unit, sag = [19,12,23,16,21][i%5];
    const bulbs = Math.max(5, Math.round(w/(width<600?26:35)));
    shapes += `<path d="M${x} 1q${w/2} ${sag*2} ${w} 0" fill="none" stroke="#547366" stroke-width="1.4"/>`;
    for (let j=0; j<bulbs; j++,n++) {
      const t = (j+.5+.09*Math.cos(n*4))/bulbs;
      const y = 1+4*sag*t*(1-t), angle = Math.atan(4*sag*(1-2*t)/w)*57.3;
      const large = j===Math.floor(bulbs*.47);
      const type = large ? (i%3===1?'ball':'star') : n%4===1?'pearl':'drop';
      const color = type==='star'?'#ecaa2c':type==='ball'?(newYear?'#437e9c':'#d33b30'):palette[(n+i*2)%palette.length];
      const swing = large ? 0 : angle+Math.sin(n*3)*8;
      shapes += `<g transform="translate(${x+t*w} ${y}) rotate(${swing})">
        <g class="pendant" style="--delay:-${n*.72}s;--period:${3.4+n%5*.54}s;color:${color}">
          <path d="M0 0v${large?10:4}" stroke="#445d4c" stroke-width="${large?1:2.6}"/>
          <g class="lit"><circle cy="${large?18:8}" r="${large?23:15}" fill="url(#warmth)"/>
          <use href="#${type}"/></g>
        </g></g>`;
    }
    x+=w;
    if(i<count-1) shapes+=`<use href="#holly" transform="translate(${x} 4) rotate(${i%2?9:-8})"/>`;
  }
  lights.setAttribute('viewBox',`0 0 ${width} 64`);
  lights.innerHTML = `<defs>
    <radialGradient id="warmth"><stop stop-color="#ffc450" stop-opacity=".76"/><stop offset="1" stop-color="#ffcc64" stop-opacity="0"/></radialGradient>
    <g id="star">
      <path d="M0 7L3 14L11 15L5 20L7 28L0 24L-7 28L-5 20L-11 15L-3 14Z" fill="#ffcb54" stroke="#dd9426"/>
      <path d="M0 8V18L-10 15L-3 14Z M0 18L6 27L0 24Z" fill="#ffed9d"/>
    </g>
    <g id="ball"><path d="M-3 9H3V14H-3Z" fill="#c08b36"/><circle cy="20" r="9" fill="currentColor"/>
      <path d="M-9 19L-6 22L-2 19L2 22L6 19L9 22M-4 16L-2 15" fill="none" stroke="#fff1c9" stroke-width="1.45"/></g>
    <g id="drop"><path d="M-2 3C-6 7-2 14 0 14S6 7 2 3Z" fill="currentColor"/><path d="M-1 5V8" stroke="white"/></g>
    <g id="pearl"><circle cy="8" r="4.7" fill="currentColor"/><circle cx="-1.5" cy="6.5" r="1.3" fill="#fff6db"/></g>
    <g id="holly">
      <path d="M0 0Q-11-5-19 6Q-9 9 0 0Q-2 5-9 14Q2 12 2 2Q7 10 19 6Q13-3 0 0" fill="#28604b"/>
      <circle cx="-3" cy="2" r="3.3" fill="#cc3026"/><circle cx="3" cy="3" r="3.6" fill="#ea4732"/><circle cy="8" r="3.1" fill="#b72e2d"/>
    </g>
  </defs>${shapes}`;
}

let lastWidth = 0;
function layout() {
  const width = root.clientWidth;
  if(width!==lastWidth) hangLights(width);
  lastWidth = width;
  // Fit the diorama below the contact links without pushing them off screen.
  const pane = village.parentElement;
  const free = innerHeight - 32 - village.offsetTop - 8;
  village.style.height = getComputedStyle(pane).position==='sticky'
    ? Math.max(70,Math.min(218,free))+'px' : '';
}
new ResizeObserver(layout).observe(document.body);
window.addEventListener("resize",layout);

let paused = motion.matches, visible = false, loading = false;
let render, frame, last = 0, time = 0, pointer = 0;
function animate(now) {
  frame = requestAnimationFrame(animate);
  if(now-last<1000/30-1) return;
  time += Math.min((now-last)/1000,.068);
  last=now;
  render(time,pointer);
}
async function sync() {
  const enabled = !paused && !document.hidden;
  root.classList.toggle('winter-still',!enabled);
  pause.setAttribute('aria-label',paused?'Play holiday animations':'Pause holiday animations');
  pause.title = pause.getAttribute('aria-label');
  cancelAnimationFrame(frame);
  if(!enabled || !visible) return;
  if(render) {
    frame = requestAnimationFrame(animate);
  } else if(!loading) {
    loading = true;
    try {
      const {buildVillage} = await import('./village.js');
      render = buildVillage(canvas);
      render(0,0);
      canvas.hidden = false;
      village.classList.add('live');
      sync();
    } catch (error) {
      console.warn('Using the still winter scene',error);
    }
  }
}
new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  sync();
}).observe(village);
village.addEventListener('pointermove', e=>{
  const box = village.getBoundingClientRect();
  pointer = 2*(e.clientX-box.left)/box.width - 1;
});
village.addEventListener('pointerleave',()=>{pointer=0;});
pause.addEventListener('click',()=>{paused=!paused;sync();});
motion.addEventListener('change',()=>{paused=motion.matches;sync();});
document.addEventListener('visibilitychange',sync);
sync();

// The cable and the car share a path in the landscape's own coordinate system.
const lift = document.querySelector('.ski-line');
const cable = 'M-34 2 Q316 93 724 24';
lift.style.setProperty('--cable',`path("${cable}")`);
function forest(trees,color) {
  return trees.map(([x,y,scale])=>`<use href="#spruce" transform="translate(${x} ${y}) scale(${scale})" fill="${color}"/>`).join('');
}
lift.innerHTML = `
  <defs>
    <g id="spruce">
      <path d="M-2 0V-10H2V0" stroke="#476356" stroke-width="2"/>
      <path d="M0-58L-11-33L-6-35L-16-17L-9-20L-20-4Q0 1 20-4L9-20L16-17L6-35L11-33Z"/>
      <path d="M0-58L-9-38L-3-41L0-39L5-42L9-38ZM-7-33L-13-22L-8-24L-3-23L3-27L12-23L7-33Q-1-28-7-33" fill="#f8fcff"/>
    </g>
    <g id="car">
      <path d="M0 0L-4 8V12H4" fill="none" stroke="#324653" stroke-width="2.7"/>
      <circle r="3.5" fill="#324653"/>
      <rect x="-22" y="12" width="44" height="34" rx="10" fill="currentColor"/>
      <rect x="-19" y="15" width="38" height="18" rx="5" fill="#273f4b"/>
      <path d="M-17 24V20Q-17 17-13 17H-7V24M-5 17H5V24H-5M7 17H13Q17 17 17 21V24H7" fill="#9bbeca"/>
      <path d="M-20 37H20" stroke="#ffe095" stroke-width="2.2"/>
      <path d="M-15 12H15" stroke="#cbdde5" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M-6 33V22L-2 25H2L6 22V33" fill="#f2b262"/>
      <path d="M-2 29H-3M2 29H3" stroke="#352920" stroke-linecap="round" stroke-width="1.5"/>
    </g>
  </defs>
  <path d="M0 89L86 52L112 65L190 24L263 76L348 48L415 74L498 18L558 58L599 39L690 86V132H0Z" fill="#e7eff4"/>
  <path d="M112 65L190 24L263 76L205 50L199 60L177 44L156 58L152 53ZM415 74L498 18L558 58L514 43L509 49L494 37L468 61L467 50" fill="#d6e5ed"/>
  <path d="M0 88Q92 64 264 85T561 80Q620 60 690 60V132H0" fill="#c7dee4"/>
  ${forest([[123,95,.74],[145,92,.51],[515,93,.53],[530,91,.88],[551,88,.64],[571,88,.79],[597,84,.61]],'#80a9ab')}
  <path d="M0 72Q250 137 690 74V132H0" fill="#edf5f8"/>
  <path d="${cable}" fill="none" stroke="#49606b" stroke-width="1.6"/>
  <g class="gondola" color="#d6432c"><use href="#car"/></g>
  <g class="gondola" color="#16816d" style="animation-delay:-15s"><use href="#car"/></g>
  ${forest([[8,109,1.52],[39,100,1.07],[63,115,1.7],[89,105,.73],[102,115,1.04],[167,118,.66],[590,109,1.03],[613,102,.75],[638,110,1.54],[664,103,1.05],[688,112,1.69]],'#386e62')}
  <path d="M0 102Q90 116 232 112T508 114Q589 109 690 98V132H0Z" fill="#d7e8ef"/>
  ${forest([[22,124,1.22],[86,130,.98],[128,129,.77],[544,129,.75],[572,129,1.16],[652,130,1.26],[680,129,.83]],'#1a5147')}
  <path d="M0 120Q116 130 274 124T511 126Q642 131 690 119V132H0" fill="#b6d4e1"/>
  <g class="flurries" fill="#99bdca">${Array.from({length:54},(_,i)=>
    `<circle cx="${(i*113)%690}" cy="${(i*79)%102-5}" r="${1+i%3*.47}"/>`).join('')}</g>`;
