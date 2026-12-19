const root = document.documentElement;
const lights = document.querySelector('.garland');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector('.winter-pause');
const newYear = root.dataset.holiday === 'new-year';

// Each scallop has its own length, sag and set of ornaments.
function hangLights(width) {
  const count = Math.max(2, Math.round(width / 430));
  const lengths = Array.from({length:count}, (_,i)=>[1.1,.79,1.24,.93,1.05][i%5]);
  const unit = width/lengths.reduce((a,b)=>a+b);
  let x = 0, shapes = '', n = 0;
  const palette = newYear ? ['#ccaa68','#7999ad','#d8b46b','#62958c'] :
    ['#c3685b','#d5a75f','#5b9180','#bd6c56','#779dad','#dcb678','#5b9180'];
  for (const [i,length] of lengths.entries()) {
    const w = length*unit, sag = [19,12,23,16,21][i%5];
    const bulbs = Math.max(3, Math.round(w/(width<600?42:58)));
    shapes += `<path d="M${x} 1q${w/2} ${sag*2} ${w} 0" fill="none" stroke="#82988e" stroke-width="1.2"/>`;
    for (let j=0; j<bulbs; j++,n++) {
      const t = (j+.5+.09*Math.cos(n*4))/bulbs;
      const y = 1+4*sag*t*(1-t), angle = Math.atan(4*sag*(1-2*t)/w)*57.3;
      const large = j===Math.floor(bulbs*.47);
      const type = large ? (i%3===1?'ball':'star') : n%4===1?'pearl':'drop';
      const color = type==='star'?'#d5a75f':type==='ball'?(newYear?'#658b9e':'#bd6154'):palette[(n+i*2)%palette.length];
      const swing = large ? 0 : angle+Math.sin(n*3)*8;
      shapes += `<g transform="translate(${x+t*w} ${y}) scale(.75 1) rotate(${swing})">
        <g class="pendant" style="--delay:-${n*2.71}s;--period:${12+n%5*1.3}s;color:${color}">
          <path d="M0 0v${large?10:4}" stroke="#445d4c" stroke-width="${large?1:2.6}"/>
          <g class="lit"><circle cy="${large?18:8}" r="${large?19:12}" fill="url(#warmth)"/>
          <use href="#${type}"/></g>
        </g></g>`;
    }
    x+=w;
    if(i<count-1) shapes+=`<use href="#holly" transform="translate(${x} 4) scale(.75 1) rotate(${i%2?9:-8})"/>`;
  }
  lights.setAttribute('viewBox',`0 0 ${width} 64`);
  lights.innerHTML = `<defs>
    <radialGradient id="warmth"><stop stop-color="#ffc450" stop-opacity=".52"/><stop offset="1" stop-color="#ffcc64" stop-opacity="0"/></radialGradient>
    <g id="star">
      <path d="M0 7L3 14L11 15L5 20L7 28L0 24L-7 28L-5 20L-11 15L-3 14Z" fill="#eac17a" stroke="#c39754"/>
      <path d="M0 8V18L-10 15L-3 14Z M0 18L6 27L0 24Z" fill="#fff0c4"/>
    </g>
    <g id="ball"><path d="M-3 9H3V14H-3Z" fill="#c08b36"/><circle cy="20" r="9" fill="currentColor"/>
      <path d="M-9 19L-6 22L-2 19L2 22L6 19L9 22M-4 16L-2 15" fill="none" stroke="#fff1c9" stroke-width="1.45"/></g>
    <g id="drop"><path d="M-2 3C-6 7-2 14 0 14S6 7 2 3Z" fill="currentColor"/><path d="M-1 5V8" stroke="white"/></g>
    <g id="pearl"><circle cy="8" r="4.7" fill="currentColor"/><circle cx="-1.5" cy="6.5" r="1.3" fill="#fff6db"/></g>
    <g id="holly">
      <path d="M0 0Q-11-5-19 6Q-9 9 0 0Q-2 5-9 14Q2 12 2 2Q7 10 19 6Q13-3 0 0" fill="#527c69"/>
      <circle cx="-3" cy="2" r="3.3" fill="#b0594f"/><circle cx="3" cy="3" r="3.6" fill="#c86b59"/><circle cy="8" r="3.1" fill="#a8514b"/>
    </g>
  </defs>${shapes}`;
}

let lastWidth = 0;
new ResizeObserver(() => {
  const width = lights.clientWidth;
  if (width && width !== lastWidth) hangLights(width);
  lastWidth = width;
}).observe(lights);

let paused = motion.matches;
function sync() {
  root.classList.toggle('winter-still', paused || document.hidden);
  pause.setAttribute('aria-label', paused ? 'Play holiday animations' : 'Pause holiday animations');
  pause.title = pause.getAttribute('aria-label');
}
pause.addEventListener('click',()=>{paused=!paused;sync();});
motion.addEventListener('change',()=>{paused=motion.matches;sync();});
document.addEventListener('visibilitychange',sync);
sync();

// Anchor a small illustration at each corner and leave the center empty.
const edge = document.querySelector('.snow-edge');
edge.innerHTML = `
  <defs>
    <g id="fir">
      <path d="M0 0V-14" stroke="#765041" stroke-width="4"/>
      <path fill="currentColor" d="M0-57L-12-32L-7-33L-16-19L-10-20L-20-5Q0-1 20-5L10-20L16-19L7-33L12-32Z"/>
      <path fill="#eef7fa" d="M0-57L-9-38L-3-41L1-38L5-42L9-38ZM-7-33L-13-24L-7-27L-4-24L4-28L12-24L7-33Q0-30-7-33Z"/>
    </g>
    <g id="snowman">
      <path d="M-10-17L-23-27M-20-24V-29M10-17L23-26M19-23L24-22" fill="none" stroke="#75523d" stroke-width="2.3" stroke-linecap="round"/>
      <g fill="#fff" stroke="#b3cedb" stroke-width="1.6">
        <circle cy="-14" r="15"/><circle cy="-36" r="11"/>
      </g>
      <path d="M-10-43H10L7-55H-7Z" fill="#2a4650"/>
      <path d="M-14-43H14" stroke="#2a4650" stroke-width="4" stroke-linecap="round"/>
      <path d="M-9-47H9" stroke="#e79631" stroke-width="3"/>
      <g fill="#283d43">
        <circle cx="-5" cy="-37" r="1.35"/><circle cx="3" cy="-37" r="1.35"/>
        <circle cy="-17" r="1.7"/><circle cy="-9" r="1.7"/>
      </g>
      <path d="M-2-36L-15-34L-2-32Z" fill="#ef8027"/>
      <path d="M-10-27Q0-24 10-27M6-24L10-15" fill="none" stroke="#b94b42" stroke-width="5.5" stroke-linecap="round"/>
    </g>
    <g id="kitten">
      <path d="M-10-1Q-19-3-17-10" fill="none" stroke="#cc833d" stroke-width="4" stroke-linecap="round"/>
      <path d="M-10 0Q-13-5-8-11L-8-22L-2-18H4L10-22V-11Q13-5 9 0Z" fill="#e6a051"/>
      <circle cx="-2" cy="-13" r="1.2"/><circle cx="6" cy="-13" r="1.2"/>
      <path d="M-8-7H10" stroke="#b94b42" stroke-width="3.4"/>
    </g>
  </defs>
  <g transform="translate(0 70)">
    <use href="#fir" x="22" color="#376d5c" transform="scale(1.12)"/>
    <use href="#fir" color="#75a396" transform="translate(46 0) scale(.67)"/>
    <use href="#snowman" transform="translate(75 -1) scale(.82)"/>
    <g class="flakes" fill="#91b6c6">
      <circle cx="7" cy="-48" r="1.6"/><circle cx="51" cy="-59" r="1.9"/><circle cx="93" cy="-38" r="1.5"/>
    </g>
  </g>
  <g class="right-corner">
    <use href="#fir" color="#75a396" transform="translate(-51 0) scale(.8)"/>
    <use href="#fir" color="#376d5c" transform="translate(-23 0) scale(1.06)"/>
    <use href="#kitten" transform="translate(-76 0) scale(1.13)"/>
    <g class="flakes" fill="#91b6c6">
      <circle cx="-90" cy="-45" r="1.6"/><circle cx="-56" cy="-60" r="1.9"/><circle cx="-6" cy="-41" r="1.5"/>
    </g>
  </g>`;

const rightCorner = edge.querySelector('.right-corner');
new ResizeObserver(([{contentRect:{width,height}}]) => {
  if (!width || !height) return;
  const units = width * 72 / height;
  edge.setAttribute('viewBox', `0 0 ${units} 72`);
  rightCorner.setAttribute('transform', `translate(${units} 70)`);
}).observe(edge);
