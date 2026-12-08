'use strict';

const snowPlay = $('play-snow');
const snowContext = snowPlay.getContext('2d');
snowPlay.width = 1000;
snowPlay.height = 563;
const practice = $('snow-demo-window');
const snowView = {scale:1,left:0,top:0,stageX:0,stageY:0,stageWidth:1000,stageHeight:563};
let desktopSnowWindows = [];
let snowRoofs = [];
let snowWindowKey = '';
const roofCaps = new Map();
const outsideFlakes = Array.from({length:104}, () => ({
  x:Math.random()*1000,y:Math.random()*563,speed:16+Math.random()*40,
  size:.65+Math.random()*1.65,drift:5+Math.random()*14,phase:Math.random()*7
}));

function snowPoint(clientX,clientY) {
  return [(clientX-snowView.left)*snowView.scale,(clientY-snowView.top)*snowView.scale];
}

function fitOutdoorSnow() {
  const bounds = snowPlay.getBoundingClientRect();
  const stage = village.getBoundingClientRect();
  if (!bounds.width || !stage.width) return;
  const width = 1000;
  const height = Math.round(bounds.height / bounds.width * width);
  const scale = width / bounds.width;
  if (snowPlay.width !== width || snowPlay.height !== height) {
    const ratio = height / snowPlay.height;
    for (const flake of outsideFlakes) flake.y *= ratio;
    snowPlay.width = width;
    snowPlay.height = height;
    document.dispatchEvent(new Event('outdoor-snow-resize'));
  }
  Object.assign(snowView,{scale,left:bounds.left,top:bounds.top,stageX:(stage.x-bounds.x)*scale,
    stageY:(stage.y-bounds.y)*scale,stageWidth:stage.width*scale,stageHeight:stage.height*scale});
  updateSnowRoofs();
}
window.fitOutdoorSnow = fitOutdoorSnow;

function updateSnowRoofs() {
  const geometry = desktopSnowWindows.slice();
  if (!practice.hidden) {
    const rect = practice.getBoundingClientRect();
    geometry.unshift({id:'practice',x:rect.left,y:rect.top,w:rect.width,h:rect.height});
  }
  const above = [];
  snowRoofs = [];
  for (const rect of geometry) {
    const [x,y] = snowPoint(rect.x,rect.y);
    const right = x + rect.w*snowView.scale;
    const bottom = y + rect.h*snowView.scale;
    if (![x,y,right,bottom].every(Number.isFinite) || right <= 0 || x >= snowPlay.width) continue;
    let spans = [[Math.max(0,x),Math.min(snowPlay.width,right)]];
    for (const window of above) {
      if (window.y > y || window.bottom < y-2) continue;
      spans = spans.flatMap(([from,to]) => {
        if (to <= window.x || from >= window.right) return [[from,to]];
        return [[from,Math.min(to,window.x)],[Math.max(from,window.right),to]].filter(([a,b]) => b-a >= 2);
      });
    }
    above.push({x,y,right,bottom});
    if (y > 3 && y < snowPlay.height-3) {
      snowRoofs.push({id:rect.id,x,y,right,spans,kind:rect.kind || 'window'});
    }
  }
  snowRoofs.sort((a,b) => a.y-b.y);
}

window.setDesktopSnowWindows = windows => {
  const key = JSON.stringify(windows);
  if (key === snowWindowKey) return;
  snowWindowKey = key;
  desktopSnowWindows = windows;
  updateSnowRoofs();
};

function roofMoved(previous,current) {
  return !current || Math.abs(previous.x-current.x) > 4 ||
    Math.abs(previous.y-current.y) > 4 || Math.abs(previous.right-current.right) > 4;
}

function flakesOnRoof(cap, x, size) {
  const index = clamp(Math.floor((x-cap.roof.x)/(cap.roof.right-cap.roof.x)*cap.bins.length),0,cap.bins.length-1);
  cap.bins[index] = Math.min(4.2,cap.bins[index] + size*.58);
}

function paintRoofCap(ctx,cap,roof) {
  if (!roof.spans.length || cap.age < .08) return;
  const dust = .45 + 4.9 * (1-Math.exp(-cap.age/7));
  const snow = body.dataset.time === 'night' ? '#cad8f0' : '#e4edfa';
  const edge = body.dataset.time === 'night' ? '#8fa3c9' : '#a1b6ce';
  const width = roof.right-roof.x;
  ctx.save();
  ctx.globalAlpha = Math.min(1,.42 + cap.age*.42);
  const coat = ctx.createLinearGradient(0,roof.y-11,0,roof.y);
  coat.addColorStop(0,snow);
  coat.addColorStop(.78,snow);
  coat.addColorStop(1,edge);
  ctx.fillStyle = coat;
  for (const [from,to] of roof.spans) {
    const steps = Math.max(2,Math.ceil((to-from)/13));
    ctx.beginPath();
    ctx.moveTo(from,roof.y+.15);
    for (let i=0;i<=steps;i++) {
      const x = from + (to-from)*i/steps;
      const index = clamp(Math.round((x-roof.x)/width*(cap.bins.length-1)),0,cap.bins.length-1);
      const rim = clamp(Math.min(x-from,to-x)/8,.22,1);
      const rounded = .77 + .19*Math.sin(index*2.39) + .08*Math.cos(index*4.32);
      ctx.lineTo(x,roof.y-(dust*rounded+cap.bins[index])*rim);
    }
    ctx.lineTo(to,roof.y+.15);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintOutdoorWeather(ctx,dt,releaseCap) {
  const active = new Map(snowRoofs.map(roof => [roof.id,roof]));
  if (dt) {
    for (const [id,cap] of roofCaps) {
      if (roofMoved(cap.roof,active.get(id))) {
        if (cap.age >= .9) releaseCap(cap.roof);
        roofCaps.delete(id);
      }
    }
    for (const roof of snowRoofs) {
      if (!roofCaps.has(roof.id)) {
        roofCaps.set(roof.id,{roof,age:0,bins:new Float32Array(clamp(Math.ceil((roof.right-roof.x)/16),5,64))});
      }
      roofCaps.get(roof.id).age += dt;
    }
  }
  for (const flake of outsideFlakes) {
    if (dt) {
      const previousY = flake.y;
      flake.phase += dt*.72;
      flake.x += (flake.drift+Math.sin(flake.phase)*8)*dt;
      flake.y += flake.speed*dt;
      const landing = snowRoofs.find(roof => previousY < roof.y-1 && flake.y >= roof.y-1 &&
        roof.spans.some(([left,right]) => flake.x >= left && flake.x <= right));
      if (landing) flakesOnRoof(roofCaps.get(landing.id),flake.x,flake.size);
      if (landing || flake.y > snowPlay.height+3) {
        flake.y = -2 - Math.random()*78;
        flake.x = Math.random()*snowPlay.width;
      } else if (flake.x > snowPlay.width+2) flake.x = -2;
      else if (flake.x < -2) flake.x = snowPlay.width+2;
    }
    ctx.fillStyle = 'rgba(232,241,255,' + (.42+.34*Math.sin(flake.phase)**2) + ')';
    ctx.beginPath();
    ctx.arc(flake.x,flake.y,flake.size,0,Math.PI*2);
    ctx.fill();
  }
  for (const [id,cap] of roofCaps) {
    const roof = active.get(id);
    if (roof) paintRoofCap(ctx,cap,roof);
  }
}

function showSnowPractice() {
  practice.hidden = false;
  updateSnowRoofs();
}

practice.addEventListener('click', event => {
  if (!event.target.closest('[data-snow-dismiss]')) return;
  practice.hidden = true;
  updateSnowRoofs();
  village.focus({preventScroll:true});
});

fitOutdoorSnow();
