const root = document.documentElement;
const lights = document.querySelector('.garland');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector('.winter-pause');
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
  </defs>${textMask("lights")}<g mask="url(#lights-mask)">${shapes}</g>`;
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

// The snowy border sits outside the two-column layout. Work in units of
// illustration height so people stay the same size as the viewport widens.
const edge = document.querySelector('.snow-edge');
edge.innerHTML = `
  <defs>
    <g id="fir">
      <path d="M0 0V-14" stroke="#765041" stroke-width="4"/>
      <path fill="currentColor" d="M0-57L-12-32L-7-33L-16-19L-10-20L-20-5Q0-1 20-5L10-20L16-19L7-33L12-32Z"/>
      <path fill="#eef7fa" d="M0-57L-9-38L-3-41L1-38L5-42L9-38ZM-7-33L-13-24L-7-27L-4-24L4-28L12-24L7-33Q0-30-7-33Z"/>
    </g>
    <g id="fence" stroke="#ac7961" stroke-width="3" stroke-linecap="round">
      <path d="M-27-10H27M-27-4H27M-22 0V-14M-7 0V-14M8 0V-14M23 0V-14"/>
      <path d="M-26-12H-13M0-12H24" stroke="#e8f3fa"/>
    </g>
    <g id="cottage">
      <path d="M11-36V-50H19V-32" fill="#854335"/>
      <path d="M10-50H20" stroke="#ccdee6" stroke-width="4" stroke-linecap="round"/>
      <path d="M-25 0V-29L0-48L25-29V0Z" fill="currentColor"/>
      <path d="M-30-27L0-50L30-27" fill="none" stroke="#633b37" stroke-width="7" stroke-linejoin="round"/>
      <path d="M-31-30L0-54L31-30" fill="none" stroke="#dfecf3" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M-5 0V-17A5 5 0 0 1 5-17V0" fill="#324e51"/>
      <path d="M-20-19H-10V-8H-20ZM10-19H20V-8H10Z" fill="#ffe39b"/>
      <path d="M-20-14H-10M-15-19V-8M10-14H20M15-19V-8" stroke="#93603b" stroke-width="1.2"/>
      <circle cy="-33" r="4.4" fill="#ffda80"/>
      <circle cx="2.5" cy="-8" r="1.1" fill="#ffc967"/>
      <path d="M-21-7H-9M9-7H21" stroke="#f0f7fa" stroke-width="2.5"/>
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
      <path d="M-10-27Q0-24 10-27M6-24L10-15" fill="none" stroke="#cc392f" stroke-width="5.5" stroke-linecap="round"/>
    </g>
    <g id="child">
      <path d="M-5-10L-6-2H-3M4-10L5-2H8" fill="none" stroke="#263d46" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M-10-9L-7-24Q0-31 7-24L10-9Z" fill="currentColor"/>
      <circle cy="-33" r="8.7" fill="#ffcc93"/>
      <path d="M-9-31Q-12-44 0-44Q9-44 10-34H-4V-29Z" fill="currentColor"/>
      <circle cy="-45" r="3.8" fill="#ffd677"/>
      <path d="M-10-36H10M-7-25H7L-7-25L-16-20" fill="none" stroke="#ffdc84" stroke-width="4" stroke-linecap="round"/>
      <circle cx="5" cy="-31.5" r="1.25" fill="#2a343c"/>
      <circle cx="0" cy="-29" r="1.7" fill="#ed896b"/>
    </g>
    <g id="kitten">
      <path d="M-10-1Q-19-3-17-10" fill="none" stroke="#dd8530" stroke-width="4" stroke-linecap="round"/>
      <path d="M-10 0Q-13-5-8-11L-8-22L-2-18H4L10-22V-11Q13-5 9 0Z" fill="#f2a142"/>
      <circle cx="-2" cy="-13" r="1.2"/><circle cx="6" cy="-13" r="1.2"/>
      <path d="M-8-7H10" stroke="#c93628" stroke-width="3.4"/>
    </g>
  </defs>
  ${textMask("snow")}<g class="landscape" mask="url(#snow-mask)"/>`;

const scenery = edge.querySelector('.landscape');
function drawEdge(width) {
  edge.setAttribute('viewBox', `0 0 ${width} 82`);
  const place = (id,x,y,size=1,color='#236454') =>
    `<use href="#${id}" transform="translate(${x} ${y}) scale(${size})" color="${color}"/>`;
  const pine = (x,size=1,color) => place('fir',x,68,size,color);
  const home = (x,color,scale=1) => `
    <g transform="translate(${x} 68) scale(${scale})">
      ${place('cottage',0,0,1,color)}
      <g transform="translate(15 -51)" fill="#aac5d1">
        <circle class="steam" r="3"/><circle class="steam" r="4.2"/>
      </g>
    </g>`;
  const builder = (x,side,color,size) => `
    <g transform="translate(${x} 69) scale(${side*size} ${size})" color="${color}">
      <use href="#child"/>
      <g transform="translate(3 -20)">
        <g class="mitten" stroke-linecap="round">
          <path d="M0 0L13-3" stroke="currentColor" stroke-width="7"/>
          <circle cx="15" cy="-3" r="3.6" fill="#304758"/>
        </g>
      </g>
    </g>`;
  const scenes = [
    x => pine(x-66,.75,'#579686')+pine(x-45,1.15)+home(x,'#c8513a')+
      place('fence',x+49,69,.88)+pine(x+76,.71),
    x => place('snowman',x,70)+builder(x-32,1,'#ce402e',1)+builder(x+31,-1,'#207b79',.85)+
      `<g stroke="#b4d1df" stroke-width="1.2" fill="#fff">
        <circle cx="${x-53}" cy="64" r="6"/><circle cx="${x-63}" cy="66" r="4"/>
      </g>`,
    x => pine(x-47,.8)+home(x-13,'#428577',.73)+home(x+24,'#df9336',1.03)+pine(x+64,.95),
    x => `<g transform="translate(${x} 68)">
      <g class="sled">
        <path d="M-42-2H-3Q3-2 3-7M-34-3V-9M-9-3V-9" stroke="#8c5032" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M-43-9H-2" stroke="#cb4033" stroke-width="4" stroke-linecap="round"/>
        <use href="#kitten" x="-24" y="-11"/>
        <path d="M-2-8Q6-7 19-16" stroke="#785638" stroke-width="1.5" fill="none"/>
        <use href="#child" x="27" color="#34758b"/>
        <path d="M26-21L18-15" stroke="#285776" stroke-width="5" stroke-linecap="round"/>
        <circle cx="17" cy="-15" r="3.6" fill="#be3c2f"/>
      </g></g>`,
    x => pine(x-63,.6)+place('fence',x-27,69)+pine(x+9,1.11)+pine(x+38,.83,'#398072')+
      place('kitten',x+59,69,.79),
    x => pine(x-53,.61,'#609287')+pine(x,1.07)+pine(x+54,.72,'#417a6b')+
      `<g transform="translate(${x} 68)">
        <path fill="#f6ad27" d="M0-69L2-64L8-63L4-59L5-53L0-56L-5-53L-4-59L-8-63L-2-64Z"/>
        <path d="M-11-30Q-1-26 10-35M-16-15Q0-10 15-21" stroke="#fdd775" stroke-width="1.8" fill="none"/>
        <g fill="#e74c37"><circle cy="-32" r="2.4"/><circle cx="-8" cy="-17" r="2.5"/><circle cx="9" cy="-20" r="2.4"/></g>
        <path fill="#ce4030" d="M-31 0V-13H-14V0Z"/><path fill="#e7a02f" d="M13 0V-10H26V0Z"/>
        <path d="M-23 0V-13" stroke="#ffd879" stroke-width="3"/><path d="M20 0V-10" stroke="#bc422a" stroke-width="3"/>
      </g>`,
    x => pine(x+56,.97)+`<g transform="translate(${x} 68)">
        <path stroke="#324e52" stroke-width="4" d="M-48 0V-43M-19 0V-11M18 0V-11"/>
        <path d="M-52-37H-44L-40-52H-56Z" stroke="#324e52" stroke-width="2.4" fill="#ffdc75"/>
        <path d="M-60-52L-48-61L-36-52Z" fill="#324e52"/>
        <circle cx="-48" cy="-46" r="20" fill="url(#warmth)"/>
        <path d="M-23-11H23M-23-20H23" stroke="#ab6441" stroke-width="5" stroke-linecap="round"/>
        <path d="M-22-23H22" stroke="#d5e8f1" stroke-width="3" stroke-linecap="round"/>
      </g>`,
    x => pine(x-45,.84)+place('snowman',x-8,69,.8)+pine(x+36,1.13)+pine(x+61,.68,'#50887a')
  ];
  // Keep the two main vignettes on narrow screens. On wide screens add
  // individual scenes instead of scaling or tiling the complete strip.
  const count = Math.max(2,Math.round(width/240));
  const gap = width/count;
  const order = count <= 3 ? [0,1,3] : count===4 ? [0,1,2,3] : [0,1,4,3,2,5,6,7];
  let strip = pine(0,1.12)+pine(width,.94);
  for (let i=0;i<count;i++) {
    strip += scenes[order[i%order.length]]((i+.5)*gap);
    if (i>0) strip += pine(i*gap,.61+i%3*.17,i%2?'#418775':'#285d55');
  }

  let flakes = '';
  for (let i=0;i<3;i++) {
    const dots=Array.from({length:Math.floor(width/52)},(_,j)=>
      `<circle cx="${(j*113+i*71)%width}" cy="${(j*37+i*11)%56-4}" r="${1+j%3*.45}"/>`).join('');
    flakes += `<g class="flakes" fill="#99bfce" style="animation-delay:-${i*1.67}s">${dots}</g>`;
  }
  scenery.innerHTML = `<g transform="translate(0 12)">${strip}</g>${flakes}`;
}

new ResizeObserver(([{contentRect:{width,height}}]) => {
  if (width && height) drawEdge(width*82/height);
}).observe(edge);

// Fade only the painted shapes passing behind a line of text. The mask
// changes the SVG's opacity; it never paints over the page or captures input.
function textMask(id) {
  return `<mask id="${id}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
    <rect width="100%" height="100%" fill="white"/>
    <path class="lines" stroke="#535353" stroke-linecap="round" style="filter:blur(7px)"/>
  </mask>`;
}

// Cache line positions at layout time. The sticky column moves independently.
const columns = ['.left-pane','.right-pane','.page-foot'].map(selector => ({
  element: document.querySelector(selector), lines: []
}));
function measureLines() {
  const range = document.createRange();
  for (const column of columns) {
    const {element} = column;
    const origin = element.getBoundingClientRect().top - element.scrollTop;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    column.lines = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.data.trim() || node.parentElement.closest('.sr-only')) continue;
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        column.lines.push({left:rect.left, right:rect.right, y:rect.top + rect.height/2 - origin});
      }
    }
  }
  scheduleMasks();
}

let maskFrame;
function scheduleMasks() {
  if (maskFrame) return;
  maskFrame = requestAnimationFrame(() => {
    maskFrame = null;
    const offsets = columns.map(({element}) => element.getBoundingClientRect().top - element.scrollTop);
    for (const svg of [lights,edge]) {
      const path = svg.querySelector('.lines');
      const box = svg.getBoundingClientRect();
      if (!path || !box.height) continue;
      const sx = svg.viewBox.baseVal.width / box.width;
      const sy = svg.viewBox.baseVal.height / box.height;
      let d = '';
      columns.forEach(({lines},i) => {
        const top = offsets[i] - box.top;
        for (const line of lines) {
          const y = line.y + top;
          if (y < -16 || y > box.height+16) continue;
          d += `M${line.left*sx} ${y*sy}H${line.right*sx}`;
        }
      });
      path.setAttribute('stroke-width',23*sy);
      path.setAttribute('d',d);
    }
  });
}
const layout = new ResizeObserver(measureLines);
for (const {element} of columns) layout.observe(element);
window.addEventListener('scroll',scheduleMasks,{passive:true,capture:true});
window.addEventListener('resize',measureLines);
document.fonts.ready.then(measureLines);
