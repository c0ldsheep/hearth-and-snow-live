'use strict';

const house = $('neighbor');
const houseActors = $('house-actors').getContext('2d');
const television = $('house-tv').getContext('2d');
const crt = new Image();
crt.src = assetURL('assets/village.webp');
const tvData = $('house-screen');
const lampData = $('house-lamp');
const grandpaTea = $('grandpa-tea');
const housePatches = {
  bakery: [
    ['knead',71,130,307,301,7.8,0],
    ['oven',328,52,291,260,13.7,3.1]
  ],
  family: [
    ['sofa',279,194,288,238,9.7,1],
    ['tea',29,214,200,219,14.2,6]
  ],
  reader: [['reading',126,107,351,316,13.5,1]],
  grandpa: []
};
const expandedMotions = {
  birthday: [["birthday-gesture",123,126,438,294,10.2,0.0]],
  railway: [["railway-gesture",181,203,374,281,8.3,0.8]],
  garland: [["garland-gesture",120,114,398,273,13.4,1.6]],
  paper: [["paper-gesture",263,154,238,312,9.4,2.4000000000000004]],
  piano: [["piano-gesture",78,131,577,328,5.2,3.2]],
  games: [["games-gesture",181,196,237,250,10.8,4.0]],
  sled: [["sled-gesture",120,182,444,203,7.8,4.800000000000001]],
  manga: [["manga-gesture",230,196,360,213,11.2,5.6000000000000005]],
  books: [["books-gesture",130,138,306,258,12.9,6.4]],
  ramen: [["ramen-gesture",304,76,372,310,8.7,7.2]],
  mittens: [["mittens-gesture",282,121,300,244,9.3,8.0]]
};
Object.assign(housePatches, expandedMotions);
const houseFrames = {};
let housePhase = 0;
let lastHouseFrame = -1;
let lastHouseMode = '';

function enterHouse() {
  const key = house.dataset.home;
  grandpaTea.style.opacity = '0';
  if (key === 'grandpa' && !grandpaTea.hasAttribute('src')) {
    grandpaTea.src = assetURL('assets/house-grandpa-tea.webp');
  }
  for (const [patch] of housePatches[key]) {
    if (houseFrames[patch]) continue;
    const atlas = new Image();
    const filename = worldRooms[key] ? patch : key + '-' + patch;
    atlas.src = assetURL('assets/living-' + filename + '.webp');
    atlas.onload = () => { lastHouseFrame = -1; };
    houseFrames[patch] = atlas;
  }
  housePhase = 0;
  houseActors.clearRect(0,0,940,529);
  lastHouseFrame = -1;
  lastHouseMode = '';
  syncHouseControls();
}

function syncHouseControls() {
  const key = house.dataset.home;
  const lamp = settings.houseLights[key] !== false;
  house.dataset.lights = lamp ? 'on' : 'off';
  lampData.setAttribute('aria-pressed', lamp);
  tvData.hidden = key !== 'family' || !lamp;
  house.dataset.tv = settings.television ? 'on' : 'off';
  tvData.setAttribute('aria-pressed', settings.television);
}

lampData.addEventListener('click', () => {
  const key = house.dataset.home;
  settings.houseLights[key] = settings.houseLights[key] === false;
  save();
  syncHouseControls();
});
tvData.addEventListener('click', () => {
  settings.television = !settings.television;
  save();
  syncHouseControls();
});
document.addEventListener('wallpaper-scene', ({detail}) => {
  if (detail.scene === 'neighbor') enterHouse();
});

function actorAction(time, duration, delay) {
  const offset = ((time + duration - (delay % duration)) % duration) / duration;
  // Movement comes in bouts with long holds and different recovery speeds.
  if (offset > .84) return .1 + Math.sin(offset * Math.PI * 12) * .08;
  if (offset > .59) return (1 - Math.cos((.84 - offset) / .25 * Math.PI)) * .5;
  if (offset > .46) return .87 + .13 * Math.cos((offset - .46) * Math.PI * 10);
  if (offset > .17) return (1 - Math.cos((offset - .17) / .29 * Math.PI)) * .5;
  return .09 + Math.sin(offset * 18) * .06;
}

function paintBookTurn(ctx, time) {
  const phase = ((time + 10.1) % 13.5) / 13.5;
  if (phase > .56 || phase < .35) return;
  const beat = (phase - .35) / .21;
  const swing = Math.sin(Math.PI * beat);
  const reach = Math.cos(Math.PI * beat);
  const tipX = 315 + 81 * reach;
  const tipY = 346 - 54 * swing;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(321,373);
  ctx.quadraticCurveTo(312,352,306,326);
  ctx.quadraticCurveTo(329 + 25 * reach,306 - 37 * swing,tipX - (12 + 10 * reach),tipY - 41);
  ctx.lineTo(tipX,tipY);
  ctx.quadraticCurveTo(351,354 - 36 * swing,321,373);
  ctx.clip();
  const paper = ctx.createLinearGradient(307,334,tipX,tipY);
  paper.addColorStop(0,'#927043');
  paper.addColorStop(.29,'#d2b48a');
  paper.addColorStop(.76,'#eee0b9');
  paper.addColorStop(1,'#bca477');
  ctx.fillStyle = paper;
  ctx.fillRect(227,241,180,138);
  ctx.globalAlpha = .53;
  ctx.translate(313,306 - 29 * swing);
  ctx.scale(reach, .8);
  if (neighborArt.naturalWidth) {
    const sx = neighborArt.naturalWidth / 940;
    const sy = neighborArt.naturalHeight / 529;
    ctx.drawImage(neighborArt, 321*sx, 313*sy, 70*sx, 41*sy, 1, 0, 82, 69);
  }
  ctx.restore();
}

function paintFlour(ctx, strength, time) {
  if (strength < .84) return;
  for (let i = 0; i < 12; i++) {
    const life = ((time * 1.7 + i * .132) % 1);
    ctx.fillStyle = 'rgba(255,225,180,' + ((2 * (strength - .83)) * (1 - life)) + ')';
    ctx.beginPath();
    ctx.arc(274 + Math.cos(i * 2.9) * (15 + 35 * life), 373 - (11 + i * 2.9) * life,
      .55 + (i % 3) * .23, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintTelevision(time, on) {
  const ctx = television;
  ctx.clearRect(0,0,128,140);
  if (!on) {
    ctx.fillStyle = '#101824';
    ctx.fillRect(0,0,128,140);
    const reflection = ctx.createLinearGradient(0,0,100,135);
    reflection.addColorStop(0,'#445060');
    reflection.addColorStop(.56,'#1c2731');
    reflection.addColorStop(1,'#0d1319');
    ctx.fillStyle = reflection;
    ctx.fillRect(0,0,128,140);
    return;
  }
  const scroll = (time * 12) % 640;
  if (crt.naturalWidth) {
    ctx.drawImage(crt, 460 + scroll, 155, 328,560, 0,0,128,140);
  } else {
    ctx.fillStyle = '#344c68';
    ctx.fillRect(0,0,128,140);
  }
  ctx.fillStyle = '#9fd0ff27';
  ctx.fillRect(0,0,128,140);
  const trainX = (time * 30) % 250 - 70;
  ctx.fillStyle = '#3d343e';
  ctx.fillRect(0,111,128,3);
  for (let coach = 0; coach < 3; coach++) {
    const x = trainX - coach * 28;
    ctx.fillStyle = coach === 0 ? '#a14e45' : '#674451';
    ctx.fillRect(x,98,25,12);
    ctx.fillStyle = '#ffcb85';
    for (let pane = 0; pane < 3; pane++) ctx.fillRect(x + 5 + pane * 6,100,3,5);
    ctx.fillStyle = '#202a37';
    for (let wheel = 0; wheel < 2; wheel++) {
      ctx.beginPath();
      ctx.arc(x + 5 + wheel * 14,111,3,0,Math.PI * 2);
      ctx.fill();
    }
  }
  for (let i = 0; i < 25; i++) {
    const x = (i*19 + time * (9+i%7)) % 128;
    const y = (i*13 + time * (11+i%5)) % 140;
    ctx.fillStyle = '#eaf7ffc9';
    ctx.fillRect(x,y,i%3 === 0 ? 2 : 1,1);
  }
  ctx.fillStyle = '#12193438';
  for (let y = 1; y < 140; y += 4) ctx.fillRect(0,y,128,1);
}

function paintHouse(elapsed, still) {
  const key = house.dataset.home;
  const patches = housePatches[key];
  if (!patches || house.dataset.lights === 'off') return;
  if (!still) housePhase += elapsed / 1_000;
  const mode = key + '/' + still + '/' + settings.television;
  const frameNumber = Math.floor(housePhase * 19);
  if (lastHouseFrame === frameNumber && lastHouseMode === mode) return;
  lastHouseFrame = frameNumber;
  lastHouseMode = mode;
  if (!still) {
    houseActors.clearRect(0,0,940,529);
    for (const [name,x,y,w,h,duration,delay] of patches) {
      const art = houseFrames[name];
      if (!art.naturalWidth) continue;
      const strength = actorAction(housePhase,duration,delay);
      const frame = clamp(Math.round(strength * 15),0,15);
      if (frame) houseActors.drawImage(art,frame % 4 * w,Math.floor(frame / 4) * h,w,h,x,y,w,h);
      if (name === 'knead') paintFlour(houseActors,strength,housePhase);
    }
    if (key === 'reader') paintBookTurn(houseActors,housePhase);
    if (worldRooms[key]) paintWinterDetails(houseActors,key,housePhase);
  }
  if (key === 'family') paintTelevision(housePhase, settings.television);
}

function paintWinterDetails(ctx, key, time) {
  if (key === 'grandpa') {
    // Let the illustrated tea pose settle and hold, like Grandma’s tea break.
    const moment = time % 53;
    const ramp = (from, to) => {
      const fraction = clamp((moment - from) / (to - from), 0, 1);
      return fraction * fraction * (3 - 2 * fraction);
    };
    const tea = ramp(3.5,4.1) - ramp(8.3,9.05) + ramp(25.2,25.85) - ramp(28.4,29.35);
    grandpaTea.style.opacity = grandpaTea.naturalWidth ? String(tea) : '0';
    for (let i=0;i<5;i++) {
      const lift = (time*.27+i*.22)%1;
      const x = 380 + Math.sin(lift*5+i)*7 + lift*18;
      const y = 229 - tea*15 - lift*49;
      const puff = ctx.createRadialGradient(x,y,0,x,y,3+lift*10);
      puff.addColorStop(0,'rgba(220,223,219,'+(.083*Math.sin(lift*Math.PI))+')');
      puff.addColorStop(1,'#dce1dc00');
      ctx.fillStyle = puff;
      ctx.fillRect(x-13,y-13,26,26);
    }
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const flare = ctx.createRadialGradient(581,315,1,581,315,66);
    flare.addColorStop(0,'rgba(255,123,25,'+(.16+.07*Math.sin(time*4.7)+.05*Math.sin(time*7.2))+')');
    flare.addColorStop(1,'#ff801800');
    ctx.fillStyle = flare;
    ctx.fillRect(515,249,132,132);
    ctx.restore();
  }
  if (key === 'birthday') {
    const shift = actorAction(time,10.2,0);
    for (let i=0;i<6;i++) {
      const x=294+i*15-shift*13;
      const y=284+Math.abs(i-3)*1.8-shift*9;
      const heat=.7+.3*Math.sin(time*(7+i)+i);
      const glow=ctx.createRadialGradient(x,y,0,x,y,8);
      glow.addColorStop(0,'#fff4a9bd'); glow.addColorStop(1,'#ff8b3700');
      ctx.fillStyle=glow; ctx.fillRect(x-8,y-8,16,16);
      ctx.fillStyle='#ffe4a2'; ctx.beginPath(); ctx.ellipse(x,y-1,1.25,2.8*heat,.2,0,Math.PI*2); ctx.fill();
    }
  }
  if (key === 'ramen') {
    for (let i=0;i<4;i++) {
      const lift=(time*.35+i*.29)%1;
      const x=423+Math.sin(lift*6+i)*18+i*5;
      const y=384-lift*65;
      const steam=ctx.createRadialGradient(x,y,0,x,y,9+lift*23);
      steam.addColorStop(0,'rgba(245,226,191,'+(.12*Math.sin(lift*Math.PI))+')');
      steam.addColorStop(1,'#ffe7bd00');
      ctx.fillStyle=steam; ctx.fillRect(x-35,y-35,70,70);
    }
  }
}
