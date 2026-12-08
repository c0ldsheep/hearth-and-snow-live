'use strict';

const dialogueAudio = new Audio();
dialogueAudio.preload = 'none';
const dialogueText = $('chat-caption');
const talkFigures = {granny:$('granny-chat'), guest:$('visitor-chat')};
const talkArt = {};
const talkSizes = {granny:[421,477], iris:[375,506], mabel:[269,386]};
let currentTalk = null;
let lastTalkFrame = '';
let talkSequence = 0;

function stopConversation() {
  talkSequence++;
  dialogueAudio.pause();
  currentTalk = null;
  dialogueText.hidden = true;
  delete body.dataset.speaking;
  delete body.dataset.chatting;
}
dialogueAudio.addEventListener('ended', stopConversation);

function playConversation(name) {
  stopConversation();
  for (const canvas of Object.values(talkFigures)) canvas.classList.remove('face-ready');
  const stories = Object.keys(dialogueCues).filter(key => key.startsWith(name + '-'));
  const savedCount = settings.visits[name];
  const count = Number.isSafeInteger(savedCount) && savedCount >= 0 ? savedCount : 0;
  const story = stories[count % stories.length];
  settings.visits[name] = count + 1;
  save();
  for (const person of ['granny',name]) {
    if (talkArt[person]) continue;
    const art = new Image();
    art.src = assetURL('assets/talk-' + person + '.webp');
    talkArt[person] = art;
  }
  currentTalk = {story, name, quietSince:publicPreview ? performance.now() : 0};
  lastTalkFrame = '';
  if (publicPreview) return;
  dialogueAudio.src = assetURL('assets/chat-' + story + '.mp3');
  dialogueAudio.volume = .72;
  const request = talkSequence;
  dialogueAudio.play().catch(() => {
    if (request === talkSequence && currentTalk) currentTalk.quietSince = performance.now();
  });
}

function paintConversation(time, still) {
  if (!currentTalk) return;
  const cues = dialogueCues[currentTalk.story];
  const position = currentTalk.quietSince ? (time - currentTalk.quietSince) / 1_000 : dialogueAudio.currentTime;
  if (position > cues.at(-1)[1] + .8) {
    stopConversation();
    return;
  }
  const line = cues.find(([start,end]) => position >= start && position <= end);
  const speaker = line?.[2] ?? '';
  body.dataset.chatting = 'yes';
  body.dataset.speaking = speaker === 'granny' ? 'granny' : speaker ? 'guest' : '';
  if (line && dialogueText.textContent !== line[3]) dialogueText.textContent = line[3];
  dialogueText.hidden = !line || settings.chatCaptions === false;
  for (const person of ['granny',currentTalk.name]) {
    const image = talkArt[person];
    if (!image.naturalWidth) continue;
    const canvas = talkFigures[person === 'granny' ? 'granny' : 'guest'];
    const syllable = .57 + Math.sin(position * 27) * .26 + Math.sin(position * 43) * .17;
    const frame = speaker !== person || still ? 0 : clamp(Math.round(syllable * 7),0,7);
    const frameKey = person + '/' + frame;
    if (canvas.dataset.frame !== frameKey || lastTalkFrame !== currentTalk.story) {
      useFrame(canvas,image,frame,4,...talkSizes[person]);
      canvas.dataset.frame = frameKey;
    }
    canvas.classList.add('face-ready');
  }
  lastTalkFrame = currentTalk.story;
}

const bowl = $('cat-bowl').getContext('2d');
const bowlArt = new Image();
bowlArt.src = assetURL('assets/cat-bowl.webp');
let previousBowl = '';

function paintBowl() {
  if (!bowlArt.naturalWidth) return;
  const {food,amount} = settings.catFood;
  const key = food + '/' + amount;
  if (key === previousBowl) return;
  previousBowl = key;
  bowl.clearRect(0,0,123,59);
  bowl.drawImage(bowlArt,0,0);
  bowl.fillStyle = '#502e1c';
  bowl.beginPath();
  bowl.ellipse(60,12,53,4.2,0,0,Math.PI*2);
  bowl.fill();
  bowl.save();
  bowl.clip();
  const pieces = amount * (food === 'fish' ? 3 : 8);
  for (let i = 0; i < pieces; i++) {
    const x = 11 + ((i * 17 + 4) % 100);
    const y = 10 + (i * 2.6 % 5);
    const colors = food === 'fish' ? ['#e8987a','#d57557','#ffb478'] : ['#ab6736','#ce8850','#a95a30'];
    bowl.fillStyle = colors[i%3];
    bowl.beginPath();
    bowl.ellipse(x,y,food === 'fish' ? 4.8 : 2.25,1.45,(i%3-1)*.2,0,Math.PI*2);
    bowl.fill();
  }
  bowl.restore();
}

function feedCat(food, call = true) {
  if (food) settings.catFood = {food,amount:4};
  if (!settings.catFood.amount) return;
  save();
  if (call) {
    act('eat', 'Marmalade heads over for ' + (settings.catFood.food === 'fish' ? 'fish.' : 'her kibble.'), guest ? 'granny-tea' : 'granny', 25_000);
    panel.close();
  } else {
    paintCaption('Marmalade’s bowl is full.');
    renderPanel(false);
  }
}

document.addEventListener('wallpaper-scene', ({detail}) => {
  if (detail.previous === 'room' && detail.scene !== 'room') stopConversation();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopConversation();
});
