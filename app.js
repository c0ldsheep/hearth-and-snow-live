'use strict';

const $ = id => document.getElementById(id);
const assetURL = path => window.wallpaperAssets?.[path] ?? path;
const body = document.body;
const panel = $('panel');
const content = $('panel-content');
const DAY = 86_400_000;
const HOUR = DAY / 24;
const PROJECT_LENGTH = 4 * DAY;
const STORAGE = 'hearth-and-snow-v1';
const ART_RATIO = 1672 / 941;
const wantsStill = matchMedia('(prefers-reduced-motion: reduce)');
const colors = [
  ['Mulberry','#a26686'], ['Cranberry','#b14d46'], ['Pumpkin','#c67a42'],
  ['Honey','#c9a15c'], ['Oatmeal','#ddd0b1'], ['Blush','#d49395'],
  ['Moss','#899357'], ['Pine','#507566'], ['Glacier','#91aeb5'],
  ['Indigo','#5574a4'], ['Heather','#807299'], ['Cocoa','#86604e']
];
const projects = [
  {name:'Winter scarf', rows:132, width:.5},
  {name:'Patchwork throw', rows:164, width:.86},
  {name:'Hearth shawl', rows:112, width:.69},
  {name:'Ribbed cowl', rows:92, width:.62}
];
const guests = {mabel:'Mabel', iris:'Iris'};
const defaults = {
  fire:true, lamp:true, motion:'system', fit:'auto', time:'auto', autoProject:true,
  houseLights:{}, television:true, visits:{}, chatCaptions:true, catFood:{food:'kibble',amount:4},
  project:{kind:0, yarn:0, since:Date.now()}, finished:0, awake:null, history:{}, nextMoment:Date.now() + 95_000
};
let stored;
try { stored = JSON.parse(localStorage.getItem(STORAGE)) } catch {}
if (window.nativeWallpaperState?.project) stored = window.nativeWallpaperState;
const preferenceRecord = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const saved = preferenceRecord(stored);
const savedProject = preferenceRecord(saved.project);
const savedBowl = preferenceRecord(saved.catFood);
const validIndex = (value,length) => Number.isInteger(value) && value >= 0 && value < length ? value : 0;
const settings = {...defaults, ...saved,
  project:{
    kind:validIndex(savedProject.kind,projects.length),
    yarn:validIndex(savedProject.yarn,colors.length),
    since:Number.isSafeInteger(savedProject.since) && savedProject.since >= 0 ? savedProject.since : defaults.project.since
  },
  catFood:{
    food:savedBowl.food === 'fish' ? 'fish' : defaults.catFood.food,
    amount:Number.isInteger(savedBowl.amount) ? Math.min(4,Math.max(0,savedBowl.amount)) : defaults.catFood.amount
  },
  history:preferenceRecord(saved.history),
  houseLights:preferenceRecord(saved.houseLights),
  visits:preferenceRecord(saved.visits)
};
const publicPreview = document.documentElement.dataset.release === 'web-preview';
const save = () => {
  const snapshot = JSON.stringify(settings);
  try { localStorage.setItem(STORAGE, snapshot) } catch {}
  window.webkit?.messageHandlers?.wallpaperState?.postMessage(snapshot);
};
let scene = 'room';
let screenAwake = true;
let currentPanel = '';
let month = new Date();
let night = false;
let asleep = false;
let grannyPose = 'granny';
let grannyPoseStart = performance.now();
let pendingYarn = settings.project.yarn;
let guest = null;
let guestTimer;
let momentTimer;
let captionTimer;


const timeFormatter = new Intl.DateTimeFormat(undefined, {hour:'numeric', minute:'2-digit', hour12:true});
const monthFormatter = new Intl.DateTimeFormat(undefined, {month:'long', year:'numeric'});
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

function fitStage() {
  const {clientWidth: width, clientHeight: height} = $('wallpaper');
  const relative = width / height / ART_RATIO;
  const cover = (settings.fit === 'cover' && relative >= .85 && relative <= 1.33) ||
    (settings.fit === 'auto' && Math.abs(relative - 1) < .13);
  const stageWidth = (cover ? Math.max : Math.min)(width, height * ART_RATIO);
  $('stage').style.width = stageWidth + 'px';
  $('stage').style.height = stageWidth / ART_RATIO + 'px';
  window.fitOutdoorSnow?.();
}

function paintCaption(message) {
  clearTimeout(captionTimer);
  $('caption').textContent = message || defaultCaption();
  if (message) captionTimer = setTimeout(() => paintCaption(), 14_000);
}

function defaultCaption() {
  if (scene === 'village') return 'Snow is settling over the village.';
  if (scene === 'neighbor') return '';
  if (asleep) return 'Grandma is tucked in for the night.';
  if (guest) return guests[guest] + ' is staying for a cup of tea.';
  return 'Grandma is crocheting a ' + projects[settings.project.kind].name.toLowerCase() + '.';
}

function applySettings() {
  body.dataset.fire = settings.fire ? 'on' : 'off';
  body.dataset.lamp = settings.lamp ? 'on' : 'off';
  body.dataset.fit = settings.fit;
  body.dataset.motion = settings.motion === 'still' || (settings.motion === 'system' && wantsStill.matches) ? 'still' : 'live';
  document.querySelector('[data-action="fire"]').setAttribute('aria-pressed', settings.fire);
  document.querySelector('[data-action="lamp"]').setAttribute('aria-pressed', settings.lamp);
  fitStage();
  window.syncDesktopSnowMode?.();
}

const catFeedingAnchor = 75.5;
const catHomeAnchor = 39.4;
const bowlBaseline = 86.3;
let catFloorX = catHomeAnchor;
let catAction = {pose:'sit', at:performance.now()};
function setCat(pose) {
  const now = performance.now();
  const returning = pose === 'sit' && Math.abs(catFloorX - catHomeAnchor) > .7;
  const from = catFloorX;
  const distance = Math.abs((returning ? catHomeAnchor : catFeedingAnchor) - from);
  const walkFor = distance < .7 ? 0 : .42 + distance * .169;
  catAction = {pose, at:now, returning, from, walkFor, bites:0};
  if (pose !== 'eat' && !returning) catFloorX = catHomeAnchor;
  $('cat').dataset.pose = pose;
  body.dataset.cat = pose;
  const file = pose === 'pet' ? 'sit' : pose;
  const src = assetURL('assets/cat-' + file + '.webp');
  if ($('cat').getAttribute('src') !== src) $('cat').src = src;
}

function setGranny(pose) {
  grannyPoseStart = performance.now();
  grannyPose = pose;
  const src = assetURL('assets/' + pose + '.webp');
  if ($('granny').getAttribute('src') !== src) $('granny').src = src;
  $('granny').dataset.pose = pose;
  $('granny-motion').hidden = asleep || pose !== 'granny';
  $('granny-pause').hidden = true;
  delete body.dataset.grannyPause;
  $('granny').classList.toggle('motion-source', !asleep && pose === 'granny');
  $('crochet').hidden = asleep || pose !== 'granny';
}

let clockDay;
function updateClock() {
  if (!screenAwake) return;
  const now = new Date();
  const today = now.toDateString();
  if (clockDay && clockDay !== today && panel.open && currentPanel === 'calendar') renderPanel(false);
  clockDay = today;
  const timeLabel = timeFormatter.format(now);
  $('clock').textContent = timeLabel;
  $('clock').dateTime = now.toISOString();
  const hour = now.getHours();
  const minutes = now.getMinutes() + now.getSeconds() / 60;
  $('hour-hand').style.rotate = (hour * 30 + minutes / 2) + 'deg';
  $('minute-hand').style.rotate = (minutes * 6) + 'deg';
  const nextNight = settings.time === 'auto' ? hour >= 21 || hour < 7 : settings.time === 'night';
  const nextLight = nextNight ? 'night' : settings.time === 'day' || hour < 16 ? 'day' : 'dusk';
  if (body.dataset.time !== nextLight) {
    if (settings.lightPhase && settings.lightPhase !== nextLight) settings.awake = null;
    settings.lightPhase = nextLight;
    save();
    night = nextNight;
    body.dataset.time = nextLight;
    if (night && scene === 'room') paintCaption('It’s getting late. Click Grandma or the bed to tuck her in.');
  }

  const automaticSleep = settings.time === 'auto' && (hour >= 23 || hour < 7);
  const nextSleep = settings.awake === null ? automaticSleep : !settings.awake;
  if (nextSleep !== asleep) {
    asleep = nextSleep;
    $('granny').hidden = asleep;
    $('sleeping-granny').hidden = !asleep;
    setGranny('granny');
    clearTimeout(momentTimer);
    if (asleep) {
      sendGuestHome(false);
      setCat('sleep');
    } else setCat('sit');
    paintCaption();
    if (panel.open && (currentPanel === 'granny' || currentPanel === 'friends')) renderPanel(false);
  }

  const elapsed = now.getTime() - settings.project.since;
  if (settings.autoProject && elapsed >= PROJECT_LENGTH) {
    const steps = Math.floor(elapsed / PROJECT_LENGTH);
    settings.finished += steps;
    settings.project = {
      kind:(settings.project.kind + steps) % projects.length,
      yarn:(settings.project.yarn + steps * 5) % colors.length,
      since:settings.project.since + steps * PROJECT_LENGTH
    };
    pendingYarn = settings.project.yarn;
    save();
    if (scene === 'room' && !asleep) paintCaption('Grandma picked fresh yarn for a new ' + projects[settings.project.kind].name.toLowerCase() + '.');
    if (panel.open && currentPanel === 'projects') renderPanel(false);
  }
  const progress = $('project-progress');
  if (progress) {
    progress.value = projectProgress(now.getTime());
    $('project-rows').textContent = projectRows(progress.value);
  }
}

function projectProgress(now = Date.now()) {
  return clamp((now - settings.project.since) / PROJECT_LENGTH, 0, 1);
}
function projectRows(progress) {
  return Math.max(1, Math.floor(progress * projects[settings.project.kind].rows));
}

function startProject(kind) {
  if (projectProgress() >= 1) settings.finished++;
  settings.project = {kind, yarn:pendingYarn, since:Date.now()};
  if (asleep) settings.awake = true;
  save();
  updateClock();
  setGranny('granny');
  paintCaption('Grandma pulled down ' + colors[pendingYarn][0].toLowerCase() + ' yarn for her new ' + projects[kind].name.toLowerCase() + '.');
  panel.close();
}

function sendGuestHome(announce = true) {
  if (!guest) return;
  const previous = guest;
  guest = null;
  clearTimeout(guestTimer);
  $('visitor').hidden = true;
  delete body.dataset.guest;
  stopConversation();
  if (announce) paintCaption(guests[previous] + ' wraps up her scarf and heads home.');
}

function invite(name) {
  if (asleep) { settings.awake = true; save(); updateClock() }
  guest = name;
  body.dataset.guest = name;
  $('visitor').src = assetURL('assets/visitor-' + name + '.webp');
  $('visitor').hidden = false;
  setGranny('granny-tea');
  paintCaption(guests[name] + ' has come in for tea and a chat.');
  clearTimeout(guestTimer);
  guestTimer = setTimeout(() => { sendGuestHome(); setGranny('granny') }, 12 * 60_000);
  panel.close();
  playConversation(name);
}

// These events have separate cooldowns so consecutive visits offer different moments.
const moments = [
  ['pet','Grandma pauses to rub Marmalade’s head.', 'granny-pet'],
  ['play','Marmalade stalks the loose end of the yarn.'],
  ['eat','Marmalade finally notices her breakfast.'],
  ['sleep','Marmalade tucks her paws under her chin.'],
  ['sit','Marmalade watches the snow from beside Grandma.'],
  ['sit','Grandma takes a quiet sip of tea.', 'granny-tea'],
  ['play','A stray loop sends Marmalade pouncing across the rug.'],
  ['eat','Marmalade heads for her bowl after patrolling the cabin.'],
  ['sleep','The warmth from the hearth puts Marmalade to sleep.'],
  ['sit','Marmalade sits very still and listens to the wind.'],
  ['pet','Marmalade leans into Grandma’s hand.', 'granny-pet'],
  ['sit','Grandma sets her hook down to warm her hands around her mug.', 'granny-tea'],
  ['play','Marmalade gives the wool a suspicious stare before pouncing.'],
  ['sleep','Marmalade claims a sunny patch of rug for a nap.'],
  ['sit','Marmalade keeps an eye on the door while Grandma counts stitches.'],
  ['eat','Marmalade stops by for a little supper.']
];

function act(cat, message, granny = 'granny', duration = 26_000) {
  clearTimeout(momentTimer);
  setCat(cat);
  if (!asleep) setGranny(granny);
  paintCaption(message);
  momentTimer = setTimeout(() => {
    setCat(asleep ? 'sleep' : 'sit');
    setGranny(guest ? 'granny-tea' : 'granny');
    paintCaption();
  }, duration);
}

function ambient() {
  const now = Date.now();
  if (!screenAwake || document.hidden || body.dataset.motion === 'still' || scene !== 'room' || asleep || guest || panel.open || now < settings.nextMoment) return;
  const available = moments.map((_, index) => index).filter(index =>
    (moments[index][0] !== 'eat' || settings.catFood.amount > 0) && now - (settings.history[index] ?? 0) > 2 * DAY);
  if (!available.length) return;
  const index = available[Math.floor(Math.random() * available.length)];
  settings.history[index] = now;
  settings.nextMoment = now + (4.25 + Math.random() * 1.25) * HOUR;
  save();
  act(...moments[index]);
}

function changeScene(next) {
  if (panel.open) panel.close();
  const previous = scene;
  scene = next;
  body.dataset.scene = scene;
  for (const id of ['room','village','neighbor']) $(id).inert = scene !== id;
  settings.scene = scene === 'neighbor' ? 'village' : scene;
  save();
  document.dispatchEvent(new CustomEvent('wallpaper-scene', {detail:{previous, scene}}));
  if (scene === 'village') $('village').focus({preventScroll:true});
  paintCaption();
}

const option = (value, label, current) => '<option value="' + value + '"' + (value === current ? ' selected' : '') + '>' + label + '</option>';
const row = (key, label, choices) => '<label class="control-row">' + label + '<select data-setting="' + key + '">' +
  choices.map(([value, name]) => option(value, name, settings[key])).join('') + '</select></label>';
const action = (command, label, note = '') => '<button type="button" class="action" data-action="' + command + '">' +
  label + (note ? '<small>' + note + '</small>' : '') + '</button>';
const paragraph = text => '<p class="panel-copy">' + text + '</p>';

function renderCalendar() {
  const now = new Date();
  const year = month.getFullYear(), monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1).getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const sameMonth = now.getFullYear() === year && now.getMonth() === monthIndex;
  return '<div class="calendar-head"><button type="button" class="calendar-nav" data-action="previous" aria-label="Previous month">‹</button>' +
    '<strong>' + monthFormatter.format(month) + '</strong><button type="button" class="calendar-nav" data-action="next" aria-label="Next month">›</button></div>' +
    '<div class="month" aria-label="' + monthFormatter.format(month) + '">' +
    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day => '<span class="weekday">' + day + '</span>').join('') +
    '<span aria-hidden="true"></span>'.repeat(first) +
    Array.from({length:days}, (_, i) => '<span' + (sameMonth && now.getDate() === i + 1 ? ' class="today" aria-current="date"' : '') + '>' + (i + 1) + '</span>').join('') +
    '</div>';
}

function renderPanel(focus = true) {
  const focused = content.contains(document.activeElement) ? document.activeElement.dataset.action : null;
  let title;
  let html;
  switch (currentPanel) {
    case 'projects': {
      title = 'The yarn shelf';
      const progress = projectProgress();
      html = paragraph(projects[settings.project.kind].name + ' · Row <span id="project-rows">' + projectRows(progress) +
        '</span> of ' + projects[settings.project.kind].rows + ' · ' + colors[settings.project.yarn][0]) +
        '<progress class="progress" id="project-progress" aria-label="Current project progress" max="1" value="' + progress + '"></progress>' +
        paragraph('Pick a color and a new project.') +
        '<div class="palette" aria-label="Yarn colors">' + colors.map(([name, hex], index) =>
          '<button type="button" class="swatch" title="' + name + '" aria-label="' + name + '" aria-pressed="' + (index === pendingYarn) +
          '" style="--yarn:' + hex + '" data-action="yarn-' + index + '">' + (index === pendingYarn ? '✓' : '') + '</button>'
        ).join('') + '</div><div class="actions">' +
        projects.map((item, index) => action('project-' + index, 'Start ' + item.name.toLowerCase())).join('') +
        '</div><div class="corner-note">' +
        row('autoProject','New project every four days', [[true,'On'],[false,'Off']]) + '</div>';
      break;
    }
    case 'cat':
      title = 'Marmalade';
      html = paragraph(settings.catFood.amount ? (settings.catFood.food === 'fish' ? 'Fish in the bowl' : 'Kibble in the bowl') + ' · ' + settings.catFood.amount + ' of 4 portions' : 'The bowl is empty') +
        '<div class="actions">' + (settings.catFood.amount ? action('cat-eat','Call her to the bowl') : '') +
        action('serve-kibble','Serve kibble') + action('serve-fish','Serve fish') + action('refill-bowl','Refill the bowl') +
        action('cat-sleep','Let her nap') + action('cat-play','Play with yarn') +
        action('cat-pet','Ask Grandma to pet her') + '</div>';
      break;
    case 'granny':
      title = 'Grandma';
      html = '<div class="actions">' + action('projects','Choose a crochet project') + action('tea','Take a tea break') +
        action('friends','Invite a friend') +
        (night || asleep ? action('sleep', asleep ? 'Wake Grandma' : 'Tuck Grandma in') :
          paragraph('Bedtime appears at 9 PM.')) + '</div>';
      break;
    case 'friends':
      title = 'Invite a friend';
      html = '<div class="actions">' + action('invite-mabel','Invite Mabel', guest === 'mabel' ? 'Visiting now' : 'Teal shawl') +
        action('invite-iris','Invite Iris', guest === 'iris' ? 'Visiting now' : 'Red headscarf') +
        (guest ? action('guest-chat','Listen to another story') + action('guest-home','Say goodnight to ' + guests[guest]) : '') + '</div>' +
        row('chatCaptions','Conversation captions',[[true,'On'],[false,'Off']]);
      break;
    case 'map':
      title = 'Village map';
      html = renderWorldMap();
      break;
    case 'guide':
      title = 'Around the cabin';
      html = paragraph('Click the door latch to go outside. Roll the mouse wheel or hold the right button and drag to travel along the street. Lit doors and windows lead into homes and shops. The porch door brings you back here.') +
        paragraph('Left-click the sky or a snowy roof to make a snowball. Three close clicks build a snowman.') +
        paragraph('Use the plant pot for settings, the iron lever for the fire, the brass switch for the lamp, and the plant pot’s Calendar to see the month.') +
        paragraph('Click the yarn shelf, Grandma, or Marmalade to spend time with them. Click the bowl to serve food. In the other homes, click the lamp or the television.') +
        (publicPreview ? paragraph('<a href="privacy.html">Preview privacy and storage</a>') : '');
      break;
    case 'calendar':
      title = 'Calendar';
      html = renderCalendar();
      break;
    case 'lock-screen': {
      title = 'Lock Screen picture';
      const platform = document.documentElement.dataset.native;
      if (platform) {
        html = paragraph(platform === 'mac'
          ? 'Choose a still picture for the system wallpaper and Lock Screen on this display. Your live wallpaper keeps running on the desktop.'
          : 'Save a still picture, then choose it under Personalization → Lock screen → Picture.') +
          '<div class="actions">' + action('lock-cabin','Grandma’s cabin') + action('lock-village','Snowy village') + '</div>';
      } else {
        const download = (scene, label) => '<a class="action" download href="' +
          assetURL('assets/lock-' + scene + '.jpg') + '">' + label + '</a>';
        html = paragraph('Download a still picture. On Mac, choose it in Wallpaper settings. On Windows, choose it in Lock screen → Picture.') +
          '<div class="actions">' + download('cabin','Grandma’s cabin') + download('village','Snowy village') + '</div>';
      }
      break;
    }
    default:
      title = 'Room settings';
      html = '<div class="actions">' +
        (scene === 'room' ? action('projects','Yarn shelf') + action('cat','Marmalade') +
          action('friends','Invite a friend') + action('granny','Grandma', night ? 'Bedtime available' : '') +
          action('fire','Fireplace',settings.fire ? 'Lit' : 'Out') + action('lamp','Lantern',settings.lamp ? 'On' : 'Off') : '') +
        '</div><div class="corner-note">' +
        row('fit','Screen fit',[['auto','Automatic'],['whole','Show whole scene'],['cover','Fill screen']]) +
        row('time','Light cycle',[['auto','Local time'],['day','Day'],['night','Night']]) +
        row('motion','Animation',[['system','System setting'],['live','Gentle motion'],['still','Still']]) +
        '</div>' +
        '<div class="actions corner-note">' + action('calendar','Calendar') + action('lock-screen','Lock Screen picture') + action('map','Village map') + action('guide','How to explore') + action('snow-test','Practice snowballs') +
        (document.documentElement.dataset.native ? '' : action('fullscreen', document.fullscreenElement ? 'Leave full screen' : 'Enter full screen')) + '</div>';
  }
  panel.dataset.panel = currentPanel;
  $('panel-title').textContent = title;
  content.innerHTML = html;
  if (focus && !panel.open) panel.showModal();
  else if (focused) content.querySelector('[data-action="' + CSS.escape(focused) + '"]')?.focus({preventScroll:true});
}

function openPanel(name) {
  if (name === 'projects' && currentPanel !== 'projects') pendingYarn = settings.project.yarn;
  if (name === 'calendar') month = new Date();
  currentPanel = name;
  renderPanel();
}

document.addEventListener('click', async event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const command = button.dataset.action;
  if (['projects','granny','cat','room-menu','friends','calendar','guide','map','lock-screen'].includes(command)) {
    openPanel(command);
    return;
  }
  if (command.startsWith('yarn-')) {
    pendingYarn = Number(command.slice(5));
    renderPanel(false);
    return;
  }
  if (command.startsWith('project-')) {
    startProject(Number(command.slice(8)));
    return;
  }
  if (command.startsWith('invite-')) {
    invite(command.slice(7));
    return;
  }
  switch (command) {
    case 'lock-cabin':
    case 'lock-village':
      window.webkit?.messageHandlers?.wallpaperLockScreen?.postMessage(command.slice(5));
      break;
    case 'snow-test':
      changeScene('village');
      showSnowPractice();
      break;
    case 'village': changeScene('village'); break;
    case 'home': changeScene('room'); break;
    case 'fire':
    case 'lamp': {
      settings[command] = !settings[command];
      save();
      applySettings();
      paintCaption(command === 'fire'
        ? (settings.fire ? 'Flames catch on the logs.' : 'The flames fall to embers.')
        : (settings.lamp ? 'The lantern warms the cabin.' : 'Grandma’s lantern goes dark.'));
      if (panel.open) renderPanel(false);
      break;
    }
    case 'sleep':
      settings.awake = asleep;
      save(); updateClock(); panel.close();
      break;
    case 'tea':
    case 'cat-pet':
      if (asleep) { settings.awake = true; save(); updateClock() }
      if (command === 'tea') act('sit','Grandma takes a break for tea.', 'granny-tea');
      else act('pet','Grandma rests her hook and strokes Marmalade’s head.', 'granny-pet');
      panel.close();
      break;
    case 'cat-eat': feedCat(null); break;
    case 'serve-kibble': feedCat('kibble'); break;
    case 'serve-fish': feedCat('fish'); break;
    case 'refill-bowl': feedCat(settings.catFood.food, false); break;
    case 'guest-chat': if (guest) { panel.close(); playConversation(guest) } break;
    case 'cat-sleep': act('sleep','Marmalade curls up on the rug.', 'granny', 180_000); panel.close(); break;
    case 'cat-play': act('play','Marmalade pounces on the end of the yarn.'); panel.close(); break;
    case 'guest-home': sendGuestHome(); setGranny('granny'); panel.close(); break;
    case 'previous':
    case 'next':
      month = new Date(month.getFullYear(), month.getMonth() + (command === 'next' ? 1 : -1), 1);
      renderPanel(false);
      break;
    case 'fullscreen':
      panel.close();
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch { paintCaption('Full screen is available from your browser’s View menu.') }
      break;
  }
});

function changeSetting(setting,value) {
  if (setting === 'time') settings.awake = null;
  settings[setting] = ['autoProject','chatCaptions'].includes(setting) ? value === 'true' : value;
  save();
  applySettings();
  updateClock();
}

content.addEventListener('change', event => {
  const {setting} = event.target.dataset;
  if (setting) changeSetting(setting,event.target.value);
});
window.setWallpaperSetting = (setting,value) => {
  const choices = {fit:['auto','whole','cover'], time:['auto','day','night'], motion:['system','live','still']};
  if (!Object.hasOwn(choices,setting) || !choices[setting].includes(value)) return;
  changeSetting(setting,value);
  if (panel.open) renderPanel(false);
};
$('close-panel').addEventListener('click', () => panel.close());
panel.addEventListener('click', event => {
  if (event.target !== panel) return;
  const bounds = panel.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) panel.close();
});
panel.addEventListener('close', () => { currentPanel = '' });
document.addEventListener('fullscreenchange', fitStage);
wantsStill.addEventListener('change', applySettings);
window.addEventListener('resize', fitStage);

for (const name of ['granny-pet','granny-tea','granny-sleep','cat-sleep','cat-play','cat-eat','visitor-mabel','visitor-iris']) {
  const image = new Image();
  image.src = assetURL('assets/' + name + '.webp');
}
for (let hour = 1; hour <= 12; hour++) {
  const mark = document.createElement('span');
  mark.textContent = hour;
  const angle = hour * Math.PI / 6;
  mark.style.left = (50 + 38 * Math.sin(angle)) + '%';
  mark.style.top = (50 - 38 * Math.cos(angle)) + '%';
  $('clock-numbers').append(mark);
}
window.setWallpaperScreenAwake = awake => {
  screenAwake = awake;
  body.toggleAttribute('data-screen-asleep', !awake);
  if (awake) updateClock();
  else if (guest) stopConversation();
};
window.addEventListener('pageshow', updateClock);
window.addEventListener('focus', updateClock);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateClock();
});
applySettings();
updateClock();
setGranny('granny');
if (settings.scene === 'village') changeScene('village');
else if (!night || asleep) paintCaption();
setInterval(updateClock, 5_000);
setInterval(ambient, 20_000);
