import * as T from './three.min.js';

export function buildVillage(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(768, 432, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6.4, 6.4, 3.6, -3.6, .1, 80);
  const sun = new T.DirectionalLight(0xfff2da, 2.28);
  sun.position.set(-5, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(768, 768);
  Object.assign(sun.shadow.camera, {left:-8, right:8, top:7, bottom:-7, near:1, far:26});
  sun.shadow.normalBias = .027;
  sun.shadow.bias = -.0003;
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0xb3cbf2, 1.85));
  const snow = 0xe3f0fc, red = 0xd82e22, pine = 0x11604e, gold = 0xffae23;
  const ink = 0x253446, wood = 0x91452c, ice = 0xaecce0, tau = Math.PI * 2;
  const matte = new T.MeshStandardMaterial({vertexColors:true, roughness:.85});
  const glow = new T.MeshBasicMaterial({vertexColors:true});
  const cube = new T.BoxGeometry(), sphere = new T.SphereGeometry(1, 24, 16);
  const cylinder = new T.CylinderGeometry(1,1,1,48);
  const cone = new T.CylinderGeometry(.03,1,1,12);
  function group(parent,x=0,y=0,z=0,angle=0) {
    const obj = new T.Group();
    obj.position.set(x,y,z);
    obj.rotation.y = angle;
    parent.add(obj);
    return obj;
  }

  // Bake the pieces of each rigid model into one mesh per material.
  function model(parent) {
    const parts = [];
    function add(geometry,color,x,y,z,w,h,d,spin=0,lit=false) {
      const part = new T.Mesh(geometry,lit ? glow : matte);
      part.position.set(x,y,z);
      part.rotation.z = spin;
      part.scale.set(w,h,d);
      part.updateMatrix();
      const shape = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      shape.applyMatrix4(part.matrix);
      const rgb = new T.Color(color);
      const colors = new Float32Array(shape.attributes.position.count * 3);
      for (let i=0; i<colors.length; i+=3) rgb.toArray(colors,i);
      shape.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      parts.push({shape,lit});
    }
    const box = (...args) => add(cube,...args);
    const ball = (color,x,y,z,r,h=r,d=r,lit=false) => add(sphere,color,x,y,z,r,h,d,0,lit);
    const drum = (color,x,y,z,r,h,angle=0) => add(cylinder,color,x,y,z,r,h,r,angle);
    function finish() {
      for (const lit of [false,true]) {
        const shapes = parts.filter(p=>p.lit===lit).map(p=>p.shape);
        if (!shapes.length) continue;
        const mesh = new T.Mesh(T.mergeGeometries(shapes),lit ? glow : matte);
        mesh.castShadow = mesh.receiveShadow = !lit;
        parent.add(mesh);
      }
      parts.length = 0;
    }
    return {add,box,ball,drum,finish};
  }

  const land = model(scene);
  land.add(cylinder,0x90b6cc,0,-.48,0,5.65,.23,3.43);
  land.add(cylinder,ice,0,-.28,0,5.82,.34,3.54);
  land.ball(snow,0,-.1,0,5.93,.23,3.64);
  land.ball(snow,-1,.04,-.5,3.92,.26,2.22);
  land.ball(snow,3.2,.07,-.35,1.54,.24,1.64);
  land.finish();

  const track = new T.EllipseCurve(0,0,5.04,2.76,0,tau);
  const railBed = group(scene);
  for (let i=0;i<96;i++) {
    const p = track.getPointAt(i/96), t = track.getTangentAt(i/96);
    const angle = Math.atan2(-t.y,t.x);
    const tie = group(railBed,p.x,.06,p.y,angle);
    const section = model(tie);
    if (!(i%2)) section.box(wood,0,0,0,.12,.085,.65);
    for (const side of [-.21,.21]) section.box(ink,0,.063,side,.32,.058,.063);
    section.finish();
  }

  const sections = railBed.children.map(tie=>{
    tie.updateMatrix();
    return tie.children[0].geometry.applyMatrix4(tie.matrix);
  });
  const rails = new T.Mesh(T.mergeGeometries(sections),matte);
  rails.receiveShadow = true;
  scene.remove(railBed);
  scene.add(rails);

  function fir(x,z,size,decorated=false) {
    const tree = group(scene,x,.12,z);
    tree.scale.setScalar(size);
    const {add,drum,ball,finish} = model(tree);
    drum(wood,0,.4,0,.15,.8);
    for(let i=0;i<3;i++) {
      const r = 1.05-i*.18, y=1.31+i*.82;
      add(cone,[0x0c473d,pine,0x217c5f][i],0,y,0,r,1.64,r);
      const cap = decorated ? .75 : .91;
      add(cone,snow,0,y+.22,0,r*cap,1.47,r*cap);
      if(decorated) for(let j=0;j<9;j++) {
        const a = j*tau/9+i*.51;
        ball([red,0xffce44,0xe55d35][j%3],Math.cos(a)*r*.88,y-.56+Math.sin(a*2)*.08,
          Math.sin(a)*r*.88,.109);
      }
    }
    if(decorated) {
      const star = new T.Shape();
      for(let j=0;j<10;j++) {
        const a=j*tau/10,r=j%2?.19:.4;
        star[j?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
      }
      star.closePath();
      add(new T.ExtrudeGeometry(star,{depth:.1,bevelThickness:.04,bevelSize:.035,bevelSegments:1}),
        gold,0,4.04,0,1,1,1);
    }
    finish();
  }
  fir(-4.01,-.32,.73);
  fir(-3.36,-1.18,.91);
  fir(.04,-1.82,.69);
  fir(1.35,-.53,1.13,true);
  fir(3.23,-.86,.77);
  fir(4.05,-.08,.53);

  // A gabled cabin, with two roof slopes, a chimney and warm divided windows.
  const house = group(scene,-1.49,.21,-.12,.32);
  const cabin = model(house);
  cabin.box(0xb55432,0,.91,0,2.33,1.82,1.92);
  cabin.box(0xb55432,0,1.75,0,1.64,1.64,1.91,Math.PI/4);
  for(let i=0;i<8;i++) cabin.box(wood,0,.14+i*.208,0,2.38,.042,1.96);
  for(const side of [-1,1]) {
    cabin.box(0x912222,side*.718,2.27,0,2.21,.21,2.42,-side*Math.PI/4);
    cabin.box(snow,side*.768,2.415,0,2.23,.19,2.43,-side*Math.PI/4);
    for(let j=0;j<6;j++) {
      cabin.ball(snow,side*1.52,1.66,j*.42-1.04,.17,.135,.23);
      cabin.ball(j%2 ? 0xffc639 : 0xff6243,side*(.16+j*.23),2.77-j*.23,1.226,.065,.08,.065,true);
    }
    cabin.box(0x6d3626,side*.765,.99,.99,.59,.76,.1);
    cabin.box(0xffd46c,side*.765,.99,1.05,.475,.61,.04,0,true);
    cabin.box(wood,side*.765,.99,1.08,.045,.63,.05);
    cabin.box(wood,side*.765,.99,1.08,.5,.052,.05);
    cabin.box(snow,side*.765,.61,1.04,.64,.08,.18);
  }
  cabin.box(pine,0,.645,1, .58,1.3,.13);
  cabin.ball(gold,.16,.59,1.1,.051);
  cabin.box(snow,0,.04,1.17,.83,.13,.45);
  cabin.ball(wood,0,2.06,1,.365,.365,.08);
  cabin.ball(0xffd45e,0,2.06,1.05,.28,.28,.06,true);
  cabin.box(wood,0,2.06,1.12,.05,.56,.03);
  cabin.box(wood,0,2.06,1.12,.56,.05,.03);
  cabin.box(wood,-.83,2.87,-.24,.43,1.17,.43);
  cabin.box(snow,-.83,3.48,-.24,.54,.12,.54);
  cabin.finish();

  const man = model(group(scene,2.92,.21,.73,-.24));
  man.ball(snow,0,.52,0,.56);
  man.ball(snow,0,1.21,0,.427);
  man.drum(red,0,.932,0,.425,.132);
  man.box(red,.18,.765,.464,.18,.45,.085,.16);
  man.drum(ink,0,1.55,0,.49,.082);
  man.drum(ink,0,1.77,0,.32,.425);
  man.drum(red,0,1.64,0,.33,.094);
  man.ball(0xff7816,0,1.2,.47,.082,.075,.21);
  for(const side of [-1,1]) {
    man.ball(ink,side*.154,1.317,.4,.047);
    man.drum(wood,side*.616,.785,0,.044,.69,-side*.83);
  }
  man.ball(ink,0,.62,.56,.055);
  man.ball(ink,0,.394,.54,.054);
  man.finish();

  function parcel(parent,x,y,z,w,color,ribbon) {
    const m=model(parent);
    m.box(color,x,y+w*.45,z,w,w*.9,w);
    m.box(ribbon,x,y+w*.45,z,w*.2,w*.94,w*1.03);
    m.box(ribbon,x,y+w*.45,z,w*1.03,w*.94,w*.2);
    for (const s of [-1,1]) m.ball(ribbon,x+s*w*.14,y+w,z,w*.16,w*.102,w*.09);
    m.finish();
  }
  parcel(scene,.64,.21,.81,.56,red,gold);
  parcel(scene,1.4,.21,1.02,.43,gold,red);
  parcel(scene,-3.4,.16,.66,.49,pine,gold);

  // Sample by arc length so the engine and wagons keep their spacing in bends.
  const cars = [];
  for(let i=0;i<3;i++) {
    const car = group(scene);
    cars.push(car);
    const m = model(car);
    m.box(red,0,.304,0,1.12,.152,.64);
    for(const x of [-.33,.33]) for(const z of [-.28,.28]) {
      m.ball(ink,x,.167,z,.177,.177,.093);
      m.ball(gold,x,.167,z*1.29,.084,.084,.034);
    }
    if (!i) {
      m.box(red,-.312,.705,0,.52,.68,.6);
      m.box(ink,-.32,1.083,0,.7,.113,.76);
      m.box(0xffd25a,-.316,.796,0,.314,.31,.625,0,true);
      m.drum(pine,.218,.573,0,.25,.63,Math.PI/2);
      m.drum(gold,.512,.573,0,.264,.071,Math.PI/2);
      m.drum(ink,.324,.873,0,.117,.35);
      m.drum(ink,.324,1.041,0,.171,.102);
      m.ball(0xffdf6c,.578,.573,0,.114,.114,.114,true);
    } else if (i===1) {
      m.box(0x137261,0,.61,0,1,.52,.58);
      for (const x of [-.31,0,.31]) m.box(0xffdc7a,x,.67,0,.193,.23,.601,0,true);
      m.box(red,0,.914,0,1.1,.117,.694);
      m.box(snow,0,.993,0,1.04,.052,.666);
    } else {
      parcel(car,-.25,.38,0,.41,gold,red);
      parcel(car,.205,.38,0,.495,red,gold);
    }
    m.finish();
  }

  const puffs = [];
  for (let i=0;i<12;i++) {
    const material = new T.MeshBasicMaterial({color:0xa9becc,transparent:true,depthWrite:false});
    const puff = new T.Mesh(sphere,material);
    scene.add(puff);
    puffs.push(puff);
  }
  const flakes = new Float32Array(3*130);
  for(let i=0;i<flakes.length;i+=3) {
    flakes[i]=Math.random()*12-6;
    flakes[i+1]=Math.random()*6;
    flakes[i+2]=Math.random()*7-3.5;
  }
  const snowfall = new T.BufferGeometry();
  const positions = new T.Float32BufferAttribute(flakes,3);
  snowfall.setAttribute('position',positions);
  const dot = document.createElement('canvas');
  dot.width = dot.height = 32;
  const ctx = dot.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.beginPath();
  ctx.arc(16,16,15,0,tau);
  ctx.fill();
  scene.add(new T.Points(snowfall,new T.PointsMaterial({
    map:new T.CanvasTexture(dot),color:0x8fb9d6,size:5,transparent:true,opacity:.77,depthWrite:false
  })));

  const chimney = house.localToWorld(new T.Vector3(-.83,3.5,-.24));
  let tilt = 0;
  function move(obj,phase) {
    const fraction = phase - Math.floor(phase);
    const p = track.getPointAt(fraction), t = track.getTangentAt(fraction);
    obj.position.set(p.x,.18,p.y);
    obj.rotation.y = Math.atan2(t.y,-t.x);
  }
  return (time, pointer) => {
    tilt += (pointer - tilt)*.09;
    camera.position.set(tilt*3.8+Math.sin(time*.34)*.92,9.2,20);
    camera.lookAt(0,1.68,0);
    const phase = .195 - time/14;
    cars.forEach((car,i)=>move(car,phase + i*.051));
    puffs.forEach((puff,i)=>{
      const train = i>=6;
      const age = (time/(train?1.38:2.95) + i/6)%1;
      if(train) {
        move(puff,phase + age*.078 - .012);
        puff.position.y += 1.06+age*.85;
      } else {
        puff.position.copy(chimney);
        puff.position.x += age*.73+Math.sin(age*8)*.12;
        puff.position.y += age*1.45;
      }
      puff.scale.setScalar(.095+age*.192);
      puff.material.opacity = .63*(1-age);
    });
    for(let i=0;i<flakes.length;i+=3) {
      positions.array[i] = flakes[i]+Math.sin(time*1.36+i)*.31;
      positions.array[i+1] = 6-((time*(.61+(i%13)*.057)+flakes[i+1])%6);
    }
    positions.needsUpdate = true;
    renderer.render(scene,camera);
  };
}
