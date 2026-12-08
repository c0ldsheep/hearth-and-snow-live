'use strict';

// Effects are painted in image coordinates so resizing preserves their alignment.
const fireCanvas = $('fire');
const fireContext = fireCanvas.getContext('2d');
const windowCanvas = $('room-weather');
const windowContext = windowCanvas.getContext('2d');
const clothCanvas = $('crochet');
const clothContext = clothCanvas.getContext('2d');
fireCanvas.width = 240;
fireCanvas.height = 245;
windowCanvas.width = 1170;
windowCanvas.height = 658;
clothCanvas.width = 180;
clothCanvas.height = 273;

const flakes = Array.from({length:106}, () => ({
  x: Math.random(), y: Math.random(), speed:.014 + Math.random() * .044,
  size:.65 + Math.random() * 1.7, phase:Math.random() * 7
}));
const heatCanvas = document.createElement('canvas');
heatCanvas.width = 144;
heatCanvas.height = 140;
const heatContext = heatCanvas.getContext('2d');
const heatPixels = heatContext.createImageData(144, 140);
const heatSources = [
  [-.74,.57,.18],[-.51,.73,.25],[-.28,.63,.22],[-.09,1,.22],
  [.15,.81,.23],[.35,.94,.19],[.52,.63,.24],[.77,.55,.18]
];
const flow = Array.from({length:512}, () => Math.random());
function noise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let u = x - ix, v = y - iy;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  const i = (ix + iy * 27) & 511;
  const lower = flow[i] * (1 - u) + flow[(i + 1) & 511] * u;
  const upper = flow[(i + 27) & 511] * (1 - u) + flow[(i + 28) & 511] * u;
  return lower * (1 - v) + upper * v;
}

function paintHeat(seconds) {
  const {width, height, data} = heatPixels;
  const sources = heatSources.map(([x, size, broad], i) => {
    const phase = i * 1.66;
    return [x + .04 * Math.sin(seconds * 3 + phase), broad,
      size * (.79 + .21 * Math.sin(seconds * (2.8 + i * .15) + phase))];
  });
  for (let iy = 0; iy < height; iy++) {
    const up = 1 - iy / (height - 1);
    const base = Math.min(1, up * 6.5);
    for (let ix = 0; ix < width; ix++) {
      const x = ix / (width - 1) * 2 - 1;
      const swish = (noise(x * 2.3 + 10, up * 5 - seconds * 3.2) - .5) * (.17 + up * .61);
      const wisp = noise(x * 9.1 + 38, up * 10 - seconds * 7);
      let heat = -2;
      for (const [center, breadth, reach] of sources) {
        const side = Math.abs(x - center + swish) / (breadth * (1 - .57 * up));
        const tongue = (1 - up / reach) - side * .52 + (wisp - .48) * .35;
        heat = Math.max(heat, tongue);
      }
      const ember = (noise(x * 21 + 27, up * 11 - seconds * 1.6) - .5) * .22;
      const edgeFade = Math.max(0, Math.abs(x) - .77) * 2.7;
      const density = heat + ember - edgeFade;
      const alpha = clamp(density * 3.7, 0, 1) * base * (.37 + .62 * (1 - up));
      const yellow = clamp(density * 1.25 + .16, 0, 1);
      const white = clamp((density - .52) * 2.4, 0, .9);
      const i = (iy * width + ix) * 4;
      data[i] = 255;
      data[i + 1] = 66 + 124 * yellow + 63 * white;
      data[i + 2] = 9 + 39 * yellow + 137 * white;
      data[i + 3] = 255 * alpha;
    }
  }
  heatContext.putImageData(heatPixels, 0, 0);
}
const sparks = Array.from({length:36}, () => ({
  x:65 + Math.random() * 104, offset:Math.random(), speed:.21 + Math.random() * .22,
  radius:.55 + Math.random() * 1.15, sway:Math.random() * 21
}));

function paintFire(seconds) {
  const ctx = fireContext;
  ctx.clearRect(0, 0, fireCanvas.width, fireCanvas.height);
  if (!settings.fire) return;

  ctx.globalCompositeOperation = 'screen';
  const glow = ctx.createRadialGradient(117, 193, 2, 119, 181, 92);
  glow.addColorStop(0, '#ffae4967');
  glow.addColorStop(.52, '#fa5e2228');
  glow.addColorStop(1, '#bd3e1200');
  ctx.fillStyle = glow;
  ctx.fillRect(28, 58, 192, 163);
  ctx.globalCompositeOperation = 'lighter';
  paintHeat(seconds);
  ctx.drawImage(heatCanvas, 48, 83, 132, 128);
  ctx.globalCompositeOperation = 'source-over';
  for (const spark of sparks) {
    const life = (spark.offset + seconds * spark.speed) % 1;
    const x = spark.x + Math.sin(life * 5 + spark.offset) * life * spark.sway;
    const y = 201 - 159 * life;
    ctx.fillStyle = 'rgba(255,166,72,' + ((1 - life) * .79) + ')';
    ctx.beginPath();
    ctx.ellipse(x, y, spark.radius, spark.radius * 1.28, .34, 0, Math.PI * 2);
    ctx.fill();
  }
}

function roundedPane(ctx, bounds) {
  const [x,y,w,h] = bounds;
  ctx.rect(x * 1170, y * 658, w * 1170, h * 658);
}
function paintCabinSnow(ctx, seconds) {
  const {width, height} = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.beginPath();
  for (const pane of [
    [.216,.132,.065,.393], [.311,.129,.232,.067], [.311,.207,.23,.307], [.561,.129,.043,.362]
  ]) roundedPane(ctx, pane);
  ctx.clip();
  for (const flake of flakes) {
    const y = ((flake.y + seconds * flake.speed) % 1) * height;
    const drift = seconds * flake.speed * .31 + .015 * Math.sin(seconds * .68 + flake.phase);
    const x = (((flake.x + drift) % 1 + 1) % 1) * width;
    ctx.fillStyle = 'rgba(228,238,255,' + .56 * (.5 + .43 * Math.sin(flake.phase + y * .007) ** 2) + ')';
    ctx.beginPath();
    ctx.arc(x, y, flake.size * .64, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintCloth() {
  const ctx = clothContext;
  ctx.clearRect(0, 0, 180, 273);
  if (asleep || grannyPose !== 'granny') return;
  const progress = projectProgress();
  if (progress < .075) return;
  const pattern = projects[settings.project.kind];
  const width = 47 + pattern.width * 57;
  const length = 20 + progress * 218;
  const end = 45 + length * .26;
  ctx.beginPath();
  ctx.moveTo(24, 9);
  ctx.quadraticCurveTo(59, 6, 24 + width, 21);
  ctx.quadraticCurveTo(24 + width + 9, length * .68, end + width * .94, length);
  ctx.quadraticCurveTo(end + width * .52, length + 6, end, length - 4);
  ctx.quadraticCurveTo(29, length * .62, 24, 9);
  ctx.closePath();
  ctx.fillStyle = colors[settings.project.yarn][1];
  ctx.fill();
  ctx.save();
  ctx.clip();
  const shading = ctx.createLinearGradient(18, 0, end + width, 20);
  shading.addColorStop(0, '#211013b0');
  shading.addColorStop(.28, '#2a11181f');
  shading.addColorStop(.52, '#fff2b72c');
  shading.addColorStop(.83, '#100b168f');
  shading.addColorStop(1, '#211013bf');
  ctx.fillStyle = shading;
  ctx.fillRect(0, 0, 180, 273);
  ctx.lineWidth = 1.9;
  for (let y = 10; y < length + 6; y += 5) {
    for (let x = 14; x < end + width + 8; x += 5) {
      ctx.strokeStyle = (y + x) % 3 === 0 ? '#fbe1b264' : '#27101b9c';
      ctx.beginPath();
      const curve = y + 3 * Math.sin(x / 35 + y / 50) + .0013 * x * x;
      ctx.moveTo(x - 2, curve);
      ctx.quadraticCurveTo(x + 4, curve + 2, x + 2, curve + 5);
      ctx.stroke();
    }
  }
  ctx.restore();
}

let lastFrame = 0;
let lastCloth = 0;
let lastMode = '';
let liveTime = 0;
function film(timestamp) {
  requestAnimationFrame(film);
  if (!screenAwake || document.hidden || timestamp - lastFrame < 31) return;
  const still = body.dataset.motion === 'still';
  const mode = [scene, settings.fire, still].join('/');
  const elapsed = Math.min(timestamp - lastFrame, 65);
  lastFrame = timestamp;
  if (still && mode === lastMode && timestamp - lastCloth < 280) return;
  lastMode = mode;
  if (!still) liveTime += elapsed / 1_000;
  if (scene === 'room') {
    grannyPerformance(timestamp, still);
    paintConversation(timestamp, still);
    catPerformance(timestamp, still);
    paintBowl();
    paintFire(liveTime);
    paintCabinSnow(windowContext, liveTime);
    if (timestamp - lastCloth > 275) {
      paintCloth();
      lastCloth = timestamp;
    }
  } else if (scene === 'village') {
    if (!still) paintStationTrain();
    paintSnowPlay(elapsed, still);
    lastCloth = timestamp;
  } else if (scene === 'neighbor') {
    paintHouse(elapsed, still);
    lastCloth = timestamp;
  }
}
requestAnimationFrame(film);

const grannyMotion = $('granny-motion');
const catMotion = $('cat-motion');
const grannyStitches = new Image();
const catWalk = new Image();
const catMeal = new Image();
grannyStitches.src = assetURL('assets/granny-stitches.webp');
catWalk.src = assetURL('assets/cat-walk.webp');
catMeal.src = assetURL('assets/cat-eating-pose.webp');
const countArt = new Image();
countArt.src = assetURL('assets/granny-count.webp');

const stitches = [
  [0,.16],[1,.14],[2,.13],[3,.21],[4,.12],[5,.14],[6,.22],[7,.15],
  [0,.18],[1,.11],[2,.21],[3,.14],[4,.22],[5,.12],[6,.26],[7,.17],
  [0,.73],[19,.43],[20,.7],
  [8,.27],[9,.31],[10,.17],[11,.34],[12,.19],[11,.49],[10,.15],[13,.6],
  [0,.17],[1,.16],[2,.18],[3,.12],[4,.18],[5,.21],[6,.14],[7,.14],
  [0,.15],[1,.11],[2,.2],[3,.17],[4,.19],[5,.15],[6,.16],[7,.25],
  [14,.27],[15,.27],[16,.77],[17,.55],[18,.65],[19,.29],[20,.56],[21,.51],[19,.44]
];
const stitchLength = stitches.reduce((sum, [,duration]) => sum + duration, 0);
let previousStitch = '';
let previousCatFrame = '';

function useFrame(canvas, image, frame, columns, width, height) {
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(image, frame % columns * width, Math.floor(frame / columns) * height,
    width, height, 0, 0, width, height);
}

const grannyPause = $('granny-pause');
const pauseArt = {
  'watch':new Image(), 'inspect':new Image(), 'tea':new Image()
};
for (const [name,image] of Object.entries(pauseArt)) {
  image.src = assetURL('assets/granny-' + name + '.webp');
}

let grannyRoutine;
let previousPause;
let workBouts = 0;

function beginStitching(at, still = false) {
  const duration = workBouts === 0 ? 5_700 : 8_300 + Math.random() * 7_800;
  grannyRoutine = {
    from:at, until:at + duration, tempo:.96 + Math.random() * .44, pause:null,
    startedFor:grannyPoseStart, still
  };
  delete body.dataset.grannyPause;
}

function restOrWork(at, still) {
  if (grannyRoutine?.startedFor !== grannyPoseStart || grannyRoutine.still !== still) {
    beginStitching(at, still);
  }
  if (at < grannyRoutine.until || still) return;
  if (grannyRoutine.pause) {
    beginStitching(at);
  } else {
    const canSip = workBouts > 3 && workBouts % 5 === 0;
    const choice = canSip ? 'tea' : previousPause === 'inspect' ? 'watch' : 'inspect';
    const image = pauseArt[choice];
    if (image.naturalWidth) {
      grannyRoutine.pause = choice;
      grannyRoutine.pauseFrom = at;
      grannyRoutine.until = at + (choice === 'watch' ? 5_100 + Math.random() * 3_500 : 3_700 + Math.random() * 2_000);
      grannyPause.src = image.src;
      grannyPause.hidden = false;
      body.dataset.grannyPause = choice;
      previousPause = choice;
      workBouts++;
    } else beginStitching(at);
  }
}

function grannyPerformance(now, still) {
  if (grannyMotion.hidden || !grannyStitches.naturalWidth) return;
  restOrWork(now, still);
  let position = (now - grannyRoutine.from) / 1_000 / grannyRoutine.tempo % stitchLength;
  let frame = 0;
  if (grannyRoutine.pause === 'inspect' && countArt.naturalWidth) {
    const p = clamp((now - grannyRoutine.pauseFrom) / 1_000, 0, 4);
    const count = clamp(Math.round(p * 2.15 + .65 * Math.sin(p * 9)),0,7);
    const key = 'count/' + count;
    if (key !== previousStitch) {
      useFrame(grannyMotion,countArt,count,4,421,477);
      previousStitch = key;
    }
    body.dataset.grannyArt = 'ready';
    return;
  }
  if (grannyRoutine.pause) frame = grannyRoutine.pause === 'inspect' ? 10 : 19;
  else if (!still) {
    for (const [next,duration] of stitches) {
      frame = next;
      position -= duration;
      if (position < 0) break;
    }
  }
  const yarn = settings.project.yarn;
  const frameKey = frame + '/' + yarn;
  if (frameKey !== previousStitch) {
    useFrame(grannyMotion, grannyStitches, frame, 6, 370, 420);
    if (yarn !== 0) tintSwatch(grannyMotion.getContext('2d'), colors[yarn][1]);
    previousStitch = frameKey;
    const fabricTilt = [0,1,2,2,1,-1,-2,-1][frame] ?? -.65;
    clothCanvas.style.rotate = fabricTilt + 'deg';
  }
  body.dataset.grannyArt = 'ready';
}

function tintSwatch(ctx, color) {
  ctx.save();
  ctx.scale(.88, .88);
  ctx.beginPath();
  ctx.moveTo(252, 195);
  ctx.lineTo(266, 182);
  ctx.lineTo(271, 192);
  ctx.lineTo(271, 217);
  ctx.lineTo(289, 222);
  ctx.lineTo(305, 248);
  ctx.lineTo(282, 260);
  ctx.lineTo(244, 265);
  ctx.lineTo(239, 251);
  ctx.closePath();
  ctx.globalCompositeOperation = 'color';
  ctx.globalAlpha = .69;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

const mealRhythm = [
  [0,.42],[1,.23],[2,.31],[3,.2],[2,.25],[4,.23],[5,.28],[4,.58],
  [6,.16],[7,.2],[8,.18],[7,.35],[9,.51],[0,.23],
  [4,.29],[5,.25],[5,1.15],[3,.25],[2,.43],[3,.29],[4,.54],[0,.7]
];
const mealLength = mealRhythm.reduce((sum, [,duration]) => sum + duration, 0);
function easeStep(value) {
  return value * value * (3 - 2 * value);
}

function catPerformance(now, still) {
  const {pose,at,returning,from,walkFor} = catAction;
  const seconds = Math.max(0, now - at) / 1_000;
  const eating = pose === 'eat';
  const home = returning && seconds < walkFor && !still;
  const going = eating && seconds < walkFor && catWalk.naturalWidth && !still;
  if ((!eating && !home) || !catMeal.naturalWidth) {
    if (returning) catFloorX = catHomeAnchor;
    revealCat(false);
    return;
  }
  revealCat(true);
  if (home || going) {
    const goal = home ? catHomeAnchor : catFeedingAnchor;
    const fraction = clamp(seconds / walkFor,0,1);
    const along = fraction * .8 + .2 * easeStep(fraction);
    catFloorX = from + (goal - from) * along;
    const track = clamp((catFloorX - catHomeAnchor)/(catFeedingAnchor - catHomeAnchor),0,1);
    const rhythm = Math.abs(catFloorX - from) / 5.15;
    const footfall = Math.sin(rhythm * Math.PI * 2);
    const floor = 82 + 3.02 * track - Math.sin(Math.PI * track) * .75 + .098 * footfall;
    const phase = Math.floor(rhythm * 4) % 4;
    positionCat(catFloorX,floor,11.1,goal > from ? 1 : -1);
    if (previousCatFrame !== 'walk' + phase) {
      useFrame(catMotion, catWalk, phase, 4, 264, 211);
      previousCatFrame = 'walk' + phase;
    }
    return;
  }

  catFloorX = catFeedingAnchor;
  positionCat(catFeedingAnchor,bowlBaseline,11.8,-1);
  const mealAge = Math.max(0,seconds - walkFor);
  const bites = [2.9,5.3,8.6,12.7].filter(bite => mealAge > bite).length;
  if (bites > catAction.bites) {
    settings.catFood.amount = Math.max(0, settings.catFood.amount - (bites - catAction.bites));
    catAction.bites = bites;
    save();
  }
  let position = mealAge % mealLength;
  let frame = 2;
  if (!still && settings.catFood.amount) {
    for (const [next,duration] of mealRhythm) {
      frame = next;
      position -= duration;
      if (position < 0) break;
    }
  }
  if (previousCatFrame !== 'meal' + frame) {
    useFrame(catMotion, catMeal, frame, 5, 306, 202);
    previousCatFrame = 'meal' + frame;
  }
}

function positionCat(x, floor, size, facing) {
  catMotion.style.setProperty('--cat-x', x + '%');
  catMotion.style.setProperty('--cat-floor', floor + '%');
  catMotion.style.setProperty('--cat-size', size + '%');
  catMotion.style.setProperty('--cat-facing', facing);
}

function revealCat(visible) {
  catMotion.hidden = !visible;
  $('cat').classList.toggle('motion-source', visible);
  if (!visible) previousCatFrame = '';
}
