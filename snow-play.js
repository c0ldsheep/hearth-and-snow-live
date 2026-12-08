'use strict';

const roofStackSeconds = 120;
const roofFadeSeconds = 4;
const crushedSnowSeconds = 1.65;
const snowLife = item => item.id || item.house ? roofStackSeconds : item.count === 3 ? 8 : 5;
let fallingSnowballs = [];
let snowmen = [];
let powder = [];
let crushedSnow = [];
window.syncDesktopSnowMode = () => window.webkit?.messageHandlers?.wallpaperSnow?.postMessage(scene === 'village' && body.dataset.motion !== 'still');

const snowCameraX = () => villagePosition * snowView.stageWidth;
const visibleSnowX = item => item.x + (item.id ? 0 : snowCameraX());

function dropFromRoof(item) {
  item.x -= snowCameraX();
  item.id = '';
  item.color = roadSnowColor(visibleSnowX(item),item.ground);
}

function supportingRoof(item) {
  const roof = snowRoofs.find(roof => roof.id === item.id);
  return roofMoved(item.support,roof) ? null : roof;
}

function roadLanding(y) {
  return Math.min(snowPlay.height-7, Math.max(y+38,snowView.stageY+snowView.stageHeight*.807));
}

function villageRoofAt(x,y) {
  for (let index = villagePaintings.length-1; index >= 0; index--) {
    const painting = villagePaintings[index];
    const bounds = painting.element.getBoundingClientRect();
    const [left,top] = snowPoint(bounds.left,bounds.top);
    const width = bounds.width*snowView.scale;
    const u = (x-left)/width;
    const v = (y-top)/snowView.stageHeight;
    if (u < 0 || u > 1 || v < 0 || v > 1) continue;
    for (const [id,ridge] of painting.roofs) {
      for (let i = 1; i < ridge.length; i++) {
        const [a,above] = ridge[i-1];
        const [b,below] = ridge[i];
        if (u < a || u > b) continue;
        const height = above + (below-above)*(u-a)/(b-a);
        if (v >= height-.09 && v <= height+.067) {
          const base = top+(height+.012)*snowView.stageHeight;
          if (base >= 9 && base < snowPlay.height) return {id,base};
        }
        break;
      }
    }
    if (!painting.mask || u < 1-painting.mask) return null;
  }
  return null;
}

function releaseRoofCap(roof) {
  for (const [from,to] of roof.spans) {
    const chunks = clamp(Math.ceil((to-from)/34),1,12);
    for (let i=0;i<chunks;i++) {
      const x = from + (to-from)*(i+.25+.5*Math.random())/chunks;
      const life = 1.3 + Math.random()*1.1;
      powder.push({x:x-snowCameraX(),y:roof.y-1,floor:roadLanding(roof.y),
        vx:(Math.random()-.5)*20,vy:4+Math.random()*25,radius:1.2+Math.random()*2.9,
        color:'#cbdaf0',life,duration:life,fallingCap:true});
    }
  }
}

function scatterSnow(item,y,amount,force,lifeLimit) {
  for (let i=0;i<amount;i++) {
    const life = Math.min(lifeLimit,.26+Math.random()*.7);
    powder.push({x:item.x+(Math.random()-.5)*13,y:y-2,id:item.id,floor:y,
      vx:(Math.random()-.5)*force,vy:-12-Math.random()*force*.65,radius:.6+Math.random()*(force >= 105 ? 2.45 : 1.45),
      color:snowColor(item.color,17+Math.random()*37),life,duration:life});
  }
}

function snowLandingAt(x,y) {
  let roof = snowRoofs.find(roof => y <= roof.y+1 &&
    roof.spans.some(([left,right]) => x >= left+3 && x <= right-3));
  let houseRoof = villageRoofAt(x,y);
  if (roof && houseRoof) {
    if (roof.y <= houseRoof.base) houseRoof = null;
    else roof = null;
  }
  const base = roof?.y ?? houseRoof?.base ?? roadLanding(y);
  const id = roof?.id ?? '';
  const house = houseRoof?.id ?? '';
  const localX = id ? x : x - snowCameraX();
  const width = house ? 18 : 34;
  const reachable = item => item.id === id && item.house === house &&
    Math.abs((item.aimX ?? item.x)-localX) < width && Math.abs((item.base ?? item.y)-base) < 35;
  const nearby = snowmen.find(man => reachable(man) && !man.drop && man.count < 3 && man.remaining > .75);
  const pending = fallingSnowballs.find(reachable);
  const targetX = nearby?.x ?? pending?.aimX ?? localX;
  const targetY = nearby?.y ?? pending?.base ?? base;
  return {x:targetX,aimX:targetX,base:targetY,id,house,ground:roof ? roadLanding(roof.y) : targetY,
    color:roof ? [156,177,202] : houseRoof ? [135,145,177] : roadSnowColor(x,targetY),support:roof};
}

function addSnowball(clientX,clientY) {
  if (scene !== 'village' || !screenAwake || panel.open || body.dataset.motion === 'still') return;
  const [x,y] = snowPoint(clientX,clientY);
  if (x < 0 || y < 0 || x >= snowPlay.width || y >= snowPlay.height) return;
  const target = snowLandingAt(x,y);
  fallingSnowballs.push({...target,y:Math.min(y+11,target.base-3),vy:-52});
  fallingSnowballs = fallingSnowballs.slice(-24);

  // The click sends a little powder off at the pointer even when stacking near another ball.
  scatterSnow({x:x-snowCameraX(),color:target.color},y+4,7,48,.52);
}

villageSurface.addEventListener('click', event => {
  if (event.detail && !event.target.closest('button, #snow-demo-window, dialog')) {
    addSnowball(event.clientX,event.clientY);
  }
});
window.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.target !== village) return;
  event.preventDefault();
  const rect = snowPlay.getBoundingClientRect();
  addSnowball(rect.left + rect.width*.49,rect.top + rect.height*.78);
});

function paintSnowShadow(ctx,color,width = 15) {
  const shadow = ctx.createRadialGradient(0,0,2,0,0,width);
  shadow.addColorStop(0,snowColor(color,-41));
  shadow.addColorStop(1,'transparent');
  ctx.save();
  ctx.scale(1,.27);
  ctx.globalAlpha *= .62;
  ctx.fillStyle = shadow;
  ctx.fillRect(-width,-width,width*2,width*2);
  ctx.restore();
}

function paintSnowClump(ctx,x,y,radius,color,flatten = 1) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(1,flatten);
  const light = ctx.createRadialGradient(-radius*.31,-radius*.39,1,0,0,radius);
  light.addColorStop(0,snowColor(color,37));
  light.addColorStop(.48,snowColor(color,22));
  light.addColorStop(.83,snowColor(color,3));
  light.addColorStop(1,snowColor(color,-17));
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.arc(0,0,radius,0,Math.PI*2);
  ctx.fill();
  for (let grain = 0; grain < 17; grain++) {
    const angle = grain*2.39996;
    const distance = Math.sqrt((grain+1)/18)*radius*.91;
    ctx.fillStyle = grain%3 ? '#fff1dc19' : '#25344d24';
    ctx.fillRect(Math.cos(angle)*distance,Math.sin(angle)*distance,.78,.62);
  }
  ctx.restore();
}

function paintSnowStack(ctx,item,opacity = 1) {
  const x = visibleSnowX(item);
  if (x < -25 || x > snowPlay.width+25) return;
  ctx.save();
  ctx.translate(x,item.y);
  if (item.drop) ctx.rotate(Math.sin(item.drop.age*4)*.12);
  const impact = Math.max(0,1-(item.impactAge ?? 1)/.22);
  ctx.scale(.91 + opacity*.09 + impact*.18,.87 + opacity*.13 - impact*.26);
  ctx.globalAlpha = opacity;
  if (item.count && !item.drop) paintSnowShadow(ctx,item.color);
  if (item.count && item.count < 3 && !item.id && !item.house && !item.drop) {
    paintPackedSnow(ctx,item);
    ctx.restore();
    return;
  }
  const balls = [[0,-11,11.6],[.4,-27,8.7],[.7,-39,6.1]];
  for (const [offset,up,radius] of balls.slice(0,item.count || 1)) paintSnowClump(ctx,offset,up,radius,item.color);
  if (item.count === 3) {
    ctx.strokeStyle = '#92514f';
    ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(-5.5,-33.1); ctx.lineTo(6.2,-33.1); ctx.lineTo(7.5,-29); ctx.stroke();
    ctx.fillStyle = '#493d40';
    for (const [dx,dy,radius] of [[-1.5,-40.1,.8],[3.2,-40.2,.8],[.7,-25.5,1.1],[.5,-20.5,1]]) {
      ctx.beginPath();ctx.arc(dx,dy,radius,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle = '#b67a59';
    ctx.beginPath();ctx.moveTo(1,-38.5); ctx.lineTo(7.5,-37); ctx.lineTo(1,-36.8); ctx.fill();
  }
  ctx.restore();
}

function crushOnRoad(item,duration = crushedSnowSeconds) {
  const count = item.count || 1;
  const color = roadSnowColor(visibleSnowX(item),item.ground);
  crushedSnow.push({x:item.x,y:item.ground,count,color,remaining:duration,duration});
  scatterSnow({...item,color},item.ground,9+count*6,160,duration);
  crushedSnow = crushedSnow.slice(-24);
}

function paintPackedSnow(ctx,pile) {
  paintSnowClump(ctx,-5,-4,pile.count === 1 ? 8 : 10,pile.color,.62);
  paintSnowClump(ctx,6,-3,pile.count === 1 ? 6 : 8,pile.color,.57);
  if (pile.count >= 2) paintSnowClump(ctx,1,-10,6,pile.color,.76);
  if (pile.count === 3) paintSnowClump(ctx,-1,-15,4.3,pile.color,.71);
}

function paintCrushedSnow(ctx,pile) {
  const x = visibleSnowX(pile);
  if (x < -26 || x > snowPlay.width+26) return;
  ctx.save();
  ctx.translate(x,pile.y);
  ctx.globalAlpha = Math.min(1,pile.remaining/Math.min(pile.duration,1.05));
  paintSnowShadow(ctx,pile.color,21);
  const spring = clamp((pile.duration-pile.remaining)/.19,0,1);
  ctx.scale(1.16-spring*.16,.62+spring*.38);
  paintPackedSnow(ctx,pile);
  ctx.restore();
}

function advanceSnowStack(man, dt) {
  man.impactAge += dt;
  if (man.id) {
    const roof = supportingRoof(man);
    if (roof) man.y = roof.y;
    else {
      dropFromRoof(man);
      man.drop = {age:0,vy:21};
    }
  }
  if (man.drop) {
    man.drop.age += dt;
    man.drop.vy += dt*790;
    man.y += man.drop.vy*dt;
    if (man.y < man.ground) return true;
    crushOnRoad(man);
    return false;
  }
  man.remaining -= dt;
  if (!man.id && !man.house && man.remaining > 0 && man.remaining <= .72) {
    crushOnRoad(man,man.remaining);
    return false;
  }
  return man.remaining > 0;
}

function advanceFallingBall(ball,dt) {
  if (ball.id && !supportingRoof(ball)) {
    dropFromRoof(ball);
    ball.aimX = ball.x;
    ball.base = ball.ground;
    ball.vy = 45;
    ball.released = true;
  }
  const target = snowmen.find(man => man.id === ball.id && man.house === ball.house && Math.abs(man.x-ball.aimX) < 18 &&
    Math.abs(man.y-ball.base) < 8 && !man.drop && man.count < 3 && man.remaining > .72);
  const supported = ball.id || ball.house;
  const stackTop = target ? (supported ? [0,20,35] : [0,8,15])[target.count] : 0;
  ball.vy += dt*680;
  ball.y += ball.vy*dt;
  if (ball.y < ball.base-stackTop) return true;
  if (ball.released) {
    crushOnRoad(ball);
    return false;
  }
  if (target) {
    target.count++;
    target.impactAge = 0;
    target.remaining = snowLife(target);
  } else {
    const settled = {x:ball.aimX,y:ball.base,id:ball.id,house:ball.house,count:1,ground:ball.ground,impactAge:0,
      color:ball.color,support:ball.support};
    settled.remaining = snowLife(settled);
    snowmen.push(settled);
  }
  scatterSnow(ball,ball.base-stackTop,supported ? 8 : 22,supported ? 56 : 151,.78);
  return false;
}

function paintSnowPlay(elapsed,still) {
  const ctx = snowContext;
  ctx.clearRect(0,0,snowPlay.width,snowPlay.height);
  const dt = still ? 0 : Math.min(.06,elapsed/1_000);
  paintOutdoorWeather(ctx,dt,releaseRoofCap);
  if (dt) {
    snowmen = snowmen.filter(man => advanceSnowStack(man,dt));
    fallingSnowballs = fallingSnowballs.filter(ball => advanceFallingBall(ball,dt));
    snowmen = snowmen.slice(-32);
    for (const pile of crushedSnow) pile.remaining -= dt;
    crushedSnow = crushedSnow.filter(pile => pile.remaining > 0);
    powder = powder.slice(-200).filter(dust => {
      dust.life -= dt;
      if (dust.life <= 0) return false;
      dust.vy += (dust.fallingCap ? 535 : 320)*dt;
      dust.x += dust.vx*dt;
      dust.y += dust.vy*dt;
      if (dust.y >= dust.floor) {
        dust.y = dust.floor;
        dust.vy *= -.21;
        dust.vx *= .62;
      }
      return true;
    });
  }
  for (const pile of crushedSnow) paintCrushedSnow(ctx,pile);
  for (const man of snowmen) {
    const fade = man.id || man.house ? clamp(man.remaining/roofFadeSeconds,0,1) : 1;
    paintSnowStack(ctx,man,man.drop ? Math.max(.78,1-man.drop.age*.2) : fade);
  }
  for (const ball of fallingSnowballs) paintSnowStack(ctx,ball);
  for (const dust of powder) {
    ctx.globalAlpha = Math.min(.78,dust.life/dust.duration);
    ctx.fillStyle = dust.color;
    ctx.beginPath();
    ctx.arc(visibleSnowX(dust),dust.y,dust.radius,0,Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function clearOutdoorSnow() {
  practice.hidden = true;
  fallingSnowballs.length = 0;
  snowmen.length = 0;
  powder.length = 0;
  crushedSnow.length = 0;
  roofCaps.clear();
  updateSnowRoofs();
  snowContext.clearRect(0,0,snowPlay.width,snowPlay.height);
}
document.addEventListener('outdoor-snow-resize',clearOutdoorSnow);
document.addEventListener('wallpaper-scene', event => {
  if (event.detail.scene !== 'village') clearOutdoorSnow();
  window.syncDesktopSnowMode();
});
window.syncDesktopSnowMode();
