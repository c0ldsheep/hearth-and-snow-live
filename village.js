'use strict';

const village = $('village');
const villageSurface = $('wallpaper');
const villageMap = $('village-map');
const villageLane = $('village-lane');
const laneImage = villageLane.querySelector('img');
let neighborArt = $('neighbor-art');
const homes = {
  reader: ['The reader’s cottage', 'A grandfather reads aloud to a child under a quilt'],
  bakery: ['The bakery cottage', 'A family shapes star biscuits and takes bread out of a warm oven'],
  family: ['The family chalet', 'A mother tucks a blanket around two children watching television']
};
Object.assign(homes, worldRooms);
const roomImages = {};
const villagePaintings = [
  {element:villageMap,...porchDetails},
  {element:villageLane,mask:.08,...laneDetails}
];

let station, train, trainImage, trainPaint;
for (const district of districts) {
  const section = document.createElement('div');
  section.className = 'village-lane world-district';
  section.dataset.district = district.id;
  section.style.right = (94 + district.start * 100) + '%';
  section.style.width = district.width * 100 + '%';
  const art = new Image();
  art.className = 'painting';
  art.alt = district === stationDistrict ? 'A straight snowy road beneath a stone railway bridge'
    : district.id === 'grandpa' ? 'A wood cabin in the snowy firs with a vintage car parked beside it'
    : district.name + ' in the snow';
  art.src = assetURL('assets/' + district.art + '.webp');
  section.append(art);
  if (district === stationDistrict) {
    station = section;
    const rails = document.createElement('div');
    rails.className = 'station-rails';
    train = document.createElement('span');
    train.className = 'station-train';
    train.hidden = true;
    trainImage = new Image();
    trainPaint = new Image();
    trainImage.alt = trainPaint.alt = '';
    trainPaint.className = 'station-train-paint';
    train.append(trainImage,trainPaint);
    rails.append(train);
    section.append(rails);
  }
  for (const [door, center, top = .39] of district.doors) {
    const button = document.createElement('button');
    button.className = 'hotspot district-door';
    button.dataset.action = 'visit-' + door;
    button.setAttribute('aria-label','Visit ' + homes[door][0]);
    button.style.left = center * 100 + '%';
    button.style.top = top * 100 + '%';
    section.append(button);
  }
  villageMap.append(section);
  villagePaintings.push({element:section,mask:.05,roofs:district.roofs});
}
let laneWidth = 1.65;
let villagePosition = clamp(Number(settings.villagePosition) || 0,0,villageEnd);
let dragStart = null;
let leftPress = null;
const trainInterval = 30_000;
const trainCrossing = 13_000;
const trainLiveries = [
  ['Oxblood','none'],
  ['Pine green','hue-rotate(130deg) saturate(.62) brightness(.92)'],
  ['Baltic blue','hue-rotate(199deg) saturate(.58) brightness(.94)'],
  ['Aubergine','hue-rotate(-50deg) saturate(.7) brightness(.89)'],
  ['Honey ochre','hue-rotate(47deg) saturate(.85) brightness(1.27)'],
  ['Charcoal','grayscale(1) brightness(.83)'],
  ['Midnight indigo','hue-rotate(234deg) saturate(.7) brightness(.84)'],
  ['Olive','hue-rotate(73deg) saturate(.59) brightness(.92)'],
  ['Burnt copper','hue-rotate(19deg) saturate(.78) brightness(1.11)'],
  ['Petrol teal','hue-rotate(166deg) saturate(.63) brightness(.86)']
];
let trainSlot = -1;

function paintStationTrain(now = Date.now()) {
  if (!station.hasAttribute('data-in-view')) return;
  const slot = Math.floor(now / trainInterval);
  const time = now - slot * trainInterval;
  train.hidden = time >= trainCrossing;
  if (train.hidden) return;
  const alternate = slot % 2 === 1;
  if (slot !== trainSlot) {
    trainSlot = slot;
    const [livery,filter] = trainLiveries[slot % trainLiveries.length];
    const image = assetURL(alternate ? 'assets/station-train-diesel.webp' : 'assets/station-train.webp');
    if (trainImage.getAttribute('src') !== image) trainImage.src = trainPaint.src = image;
    train.dataset.model = alternate ? 'diesel' : 'electric';
    train.dataset.livery = livery;
    trainPaint.hidden = filter === 'none';
    trainPaint.style.filter = filter;
  }
  const position = (time / trainCrossing) * 360;
  train.style.setProperty('--train-x',(alternate ? -112 + position : 248 - position) + '%');
}

function panBy(distance) {
  villagePosition = clamp(villagePosition + distance, 0, villageEnd);
  settings.villagePosition = villagePosition;
  villageMap.style.translate = (villagePosition * 100) + '% 0';
  station.toggleAttribute('data-in-view',villagePosition >= stationDistrict.start + .26);
}

function sizeLane() {
  laneWidth = laneImage.naturalWidth / laneImage.naturalHeight / ART_RATIO;
  villageLane.style.width = laneWidth * 100 + '%';
  panBy(0);
}
laneImage.addEventListener('load', sizeLane);
if (laneImage.complete && laneImage.naturalWidth) sizeLane();

let panSave;
function panWithWheel(dx, dy, stepped = false) {
  const dominant = Math.abs(dx) > Math.abs(dy) ? -dx : dy;
  const distance = stepped ? dominant * .065 : dominant / village.clientWidth * 1.35;
  panBy(clamp(distance,-.85,.85));
  clearTimeout(panSave);
  panSave = setTimeout(save,300);
}

villageSurface.addEventListener('wheel', event => {
  if (event.ctrlKey || panel.open || scene !== 'village') return;
  event.preventDefault();
  const unit = event.deltaMode === 2 ? 5 : 1;
  panWithWheel(event.deltaX * unit,event.deltaY * unit,event.deltaMode !== 0);
}, {passive:false});

function beginVillageDrag(x,y,touch = false) {
  return {x,y,touch,axis:null,distance:0};
}

function dragVillage(drag,x,y) {
  const dx = x - drag.x, dy = y - drag.y;
  const vertical = !drag.touch && Math.abs(dy) > Math.abs(dx);
  if (!drag.axis && Math.abs(vertical ? dy : dx) < 7) return false;
  drag.axis ??= vertical ? 'y' : 'x';
  const current = drag.axis === 'y' ? -dy : dx;
  panBy((current - drag.distance) / village.clientWidth * (drag.touch ? 1 : 1.65));
  drag.distance = current;
  return true;
}

villageSurface.addEventListener('pointerdown', event => {
  if (scene !== 'village' || panel.open || !event.isPrimary) return;
  leftPress = null;
  if (event.target.closest('#snow-demo-window')) return;
  const touch = event.pointerType === 'touch';
  leftPress = event.button === 0 ? {x:event.clientX,y:event.clientY,pointer:event.pointerId,moved:false} : null;
  if (event.button !== 2 && !(touch && event.button === 0)) return;
  dragStart = {...beginVillageDrag(event.clientX,event.clientY,touch),pointer:event.pointerId};
});
villageSurface.addEventListener('pointermove', event => {
  if (leftPress?.pointer === event.pointerId && Math.hypot(event.clientX-leftPress.x,event.clientY-leftPress.y) >= 7) {
    leftPress.moved = true;
  }
  if (!dragStart || dragStart.pointer !== event.pointerId) return;
  if (!dragVillage(dragStart,event.clientX,event.clientY)) return;
  village.dataset.panning = '';
  if (!villageSurface.hasPointerCapture(event.pointerId)) villageSurface.setPointerCapture(event.pointerId);
});
function finishVillageDrag(event) {
  if (dragStart?.pointer !== event.pointerId) return;
  if (dragStart.axis) save();
  dragStart = null;
  delete village.dataset.panning;
}
window.addEventListener('pointerup', finishVillageDrag);
window.addEventListener('pointercancel', finishVillageDrag);
villageSurface.addEventListener('lostpointercapture', finishVillageDrag);
villageSurface.addEventListener('contextmenu', event => {
  if (scene === 'village' && !panel.open && !event.target.closest('#snow-demo-window')) event.preventDefault();
});
villageSurface.addEventListener('click', event => {
  if (!event.detail || !leftPress) return;
  if (leftPress.moved || Math.hypot(event.clientX-leftPress.x,event.clientY-leftPress.y) >= 7) event.stopImmediatePropagation();
  leftPress = null;
}, {capture:true});

document.addEventListener('keydown', event => {
  if (scene === 'village' && !panel.open && !event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'm') {
    event.preventDefault();
    openPanel('map');
  }
});
village.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    panBy(event.key === 'ArrowLeft' ? .23 : -.23);
  }
});
village.addEventListener('focusin', event => {
  const door = event.target;
  if (!door.matches('button:focus-visible')) return;
  const center = door.getBoundingClientRect().x + door.offsetWidth / 2;
  const stage = village.getBoundingClientRect();
  const edge = Math.min(innerWidth, stage.right);
  if (center < Math.max(0, stage.x) || center > edge) {
    panBy((stage.x + stage.width / 2 - center) / stage.width);
  }
});

function primeHomes() {
  for (const home of Object.keys(homes).filter(home => !worldRooms[home])) {
    if (roomImages[home]) continue;
    const image = new Image();
    image.src = assetURL('assets/house-' + home + '.webp');
    roomImages[home] = image;
  }
}

let currentVisit = 0;
document.addEventListener('click', async event => {
  const visit = event.target.closest('button[data-action^="visit-"]');
  if (!visit || scene !== 'village') return;
  const home = visit.dataset.action.slice(6);
  if (!homes[home]) return;
  const request = ++currentVisit;
  if (!roomImages[home]) {
    const image = new Image();
    image.src = assetURL('assets/house-' + home + '.webp');
    roomImages[home] = image;
  }
  const art = roomImages[home];
  try {
    await art.decode();
  } catch {
    if (roomImages[home] === art) delete roomImages[home];
    if (request === currentVisit && scene === 'village') {
      paintCaption('This room could not load. Try its door again.');
    }
    return;
  }
  if (request !== currentVisit || scene !== 'village') return;
  const [name, description] = homes[home];
  $('neighbor').dataset.home = home;
  $('neighbor').setAttribute('aria-label', name);
  if (neighborArt !== art) {
    art.id = 'neighbor-art';
    art.className = 'painting';
    neighborArt.replaceWith(art);
    neighborArt = art;
  }
  art.alt = description;
  changeScene('neighbor');
  $('neighbor-door').focus({preventScroll:true});
});

function moveClock() {
  const parent = scene === 'village' ? villageMap : $('stage');
  parent.append($('wall-clock'));
}

document.addEventListener('wallpaper-scene', ({detail}) => {
  moveClock();
  dragStart = null;
  leftPress = null;
  delete village.dataset.panning;
  if (detail.previous === 'village') currentVisit++;
  if (detail.scene === 'village') primeHomes();
  if (detail.scene === 'room') { panBy(-villagePosition); save(); }
});
if (scene === 'village') primeHomes();
moveClock();

village.addEventListener('keydown', save);
document.addEventListener('click', event => {
  const stop = event.target.closest('[data-map-stop]');
  if (!stop) return;
  const key = stop.dataset.mapStop;
  const entry = knownMap.find(place => place[1] === key);
  if (!entry) return;
  changeScene('village');
  panBy(entry[2] - villagePosition);
  save();
});
panBy(0);
