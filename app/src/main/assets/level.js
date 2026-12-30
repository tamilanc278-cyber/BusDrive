// level.js - blue route, traffic light, hand brake, driver, bus stand, next level
var lvNo = 1, lvHb = false, lvOut = 0, lvDrv = null, lvView = 0, lvLast = 0, lvTime = 0;

// 1. blue route line on the map
var lvMap = drawMap;
drawMap = function(){
  lvMap();
  var g = mm.getContext('2d'), end = Math.max(0, Math.min(200, dest - s));
  g.strokeStyle = '#2979ff'; g.lineWidth = 5; g.beginPath();
  for(var d = 0; d <= end; d += 8) g.lineTo(90 + (cx(s + d) - x) * 6, 62 - d * .25);
  g.stroke();
  g.fillStyle = '#2979ff'; g.fillRect(0, 61, 180 * Math.max(0, Math.min(1, s / dest)), 5);
  g.fillStyle = '#ff1744'; g.beginPath(); g.moveTo(90, 48); g.lineTo(83, 60); g.lineTo(97, 60); g.fill();
};

// 2. traffic light
var sig = new T.Group(), sigAt = 350, sigT = -1;
var sigR = new T.MeshBasicMaterial({color:'#330000'}), sigY = new T.MeshBasicMaterial({color:'#332b00'}), sigG = new T.MeshBasicMaterial({color:'#003300'});
box(sig, .25, 6, .25, '#455a64', -5.3, 3, 0);
box(sig, 3.4, .2, .2, '#455a64', -3.7, 6, 0);
box(sig, .7, 1.8, .4, '#111111', -2.2, 5.1, 0);
add(sig, new T.SphereGeometry(.23, 12, 10), sigR, -2.2, 5.65, .2);
add(sig, new T.SphereGeometry(.23, 12, 10), sigY, -2.2, 5.1, .2);
add(sig, new T.SphereGeometry(.23, 12, 10), sigG, -2.2, 4.55, .2);
box(sig, 4.2, .02, .6, '#ffffff', -2.2, .05, 0);
scene.add(sig);
function sigColor(){
  if(sigT < 0) return 'G';
  var t = sigT % 18;
  return t < 8 ? 'R' : t < 16 ? 'G' : 'Y';
}

var lvUp = update;
update = function(dt){
  var gas = keys.A;
  if(lvHb || lvOut){ keys.A = false; speed = 0; }
  if(sigT >= 0) sigT += dt;
  else if(sigAt - s < 110) sigT = 0;
  var oldS = s, was = cars.map(function(c){ return c.s; });
  lvUp(dt);
  keys.A = gas;
  var col = sigColor();
  if(col == 'R'){
    var stopAt = sigAt - 3;
    cars.map(function(c, i){ return {c:c, b:was[i]}; })
      .filter(function(q){ return q.c.base > 0 && q.b <= sigAt - 2 && q.c.s > sigAt - 80; })
      .sort(function(a, b){ return b.b - a.b; })
      .forEach(function(q){
        if(q.c.s > stopAt) q.c.s = Math.max(q.b, stopAt);
        stopAt = Math.min(stopAt, q.c.s) - 12;
      });
  }
  if(oldS < sigAt && s >= sigAt && col == 'R' && !done){
    money = Math.max(0, money - 50); say('RED SIGNAL! -₹50');
  }
  if(s > sigAt + 30){ sigAt += 600; sigT = -1; }
};

// 3. hand brake and driver
function lvButton(id, text, right, fn){
  var b = ui('button', id, '', text);
  b.style.cssText = 'right:' + right + 'px;bottom:130px;width:56px;height:40px;font-size:18px';
  tap(b, fn);
  return b;
}
var lvP = lvButton('lvp', 'P', 84, function(){
  if(lvOut){ say('Driver must get in first'); return; }
  if(!lvHb && speed > 1){ say('Stop the bus first'); return; }
  lvHb = !lvHb;
  lvP.style.background = lvHb ? '#c62828' : '#0008';
  say(lvHb ? 'HAND BRAKE ON' : 'HAND BRAKE OFF');
});
lvButton('lvd', '🚶', 146, function(){
  if(done) return;
  if(!lvOut){
    if(!lvHb){ say('Put hand brake (P) first'); return; }
    lvView = mode; mode = 1; inside = false; lvOut = 1;
    lvDrv = person(); lvDrv.position.set(x - 1.6, 0, -s + 1);
  } else lvOut = 2;
});

// 4. bus stand, passengers get down, next level
function lvStand(){
  if(!arch) return;
  box(arch, 4, .3, 16, '#1565c0', -9, 3.6, 6);
  [-1, 6, 13].forEach(function(z){ box(arch, .25, 3.6, .25, '#eeeeee', -10.6, 1.8, z); });
  box(arch, 4, .2, 16, '#cfd8dc', -9, .05, 6);
  add(arch, new T.PlaneGeometry(4, .9), label('BUS STAND', '#ffffff', '#0d47a1'), -9, 4.25, 14);
}
var lvFinish = finish;
finish = function(){
  lvFinish();
  lvHb = false; lvP.style.background = '#0008';
  party.forEach(function(p, i){ p.position.set(x - 1.6, 0, -s + 1 + i * .6); p.goal = x - 5 - (i % 3) * 1.2; });
  again.textContent = 'NEXT LEVEL';
};
again.ontouchstart = function(e){
  e.preventDefault(); e.stopPropagation();
  party.forEach(function(p){ scene.remove(p); });
  party = []; sparks = [];
  fx.style.display = 'none'; again.style.display = 'none';
  lvNo++;
  var towns = ['SALEM', 'DHARMAPURI', 'KRISHNAGIRI', 'VELLORE', 'CHENNAI'];
  city = towns[(lvNo - 2) % towns.length];
  dest = s + 4000 + lvNo * 1000; stopS = s + 250; jamAt = s + 900; jam = false;
  sigAt = s + 350; sigT = -1;
  scene.remove(arch); arch = new T.Group();
  add(arch, new T.PlaneGeometry(10.8, 1.8), label('STOP HERE - ' + city, '#b71c1c', '#ffffff'), 0, 6.3, 0);
  box(arch, .4, 7, .4, '#eeeeee', -5.2, 3.5, 0); box(arch, .4, 7, .4, '#eeeeee', 5.2, 3.5, 0);
  box(arch, 9, .03, 3, '#ffee58', 0, .05, 3);
  lvStand(); scene.add(arch);
  done = false; mode = 0; inside = true;
  say('LEVEL ' + lvNo + ' - ERODE TRIP TO ' + city);
};

var lvHasStand = null;
var lvRender = ren.render.bind(ren);
ren.render = function(sc, c){
  var dt = Math.min(.05, (last - lvLast) / 1000); lvLast = last;
  if(arch && lvHasStand !== arch){ lvStand(); lvHasStand = arch; }
  sig.position.set(cx(sigAt), 0, -sigAt);
  var col = sigColor();
  sigR.color.set(col == 'R' ? '#ff1744' : '#330000');
  sigY.color.set(col == 'Y' ? '#ffea00' : '#332b00');
  sigG.color.set(col == 'G' ? '#00e676' : '#003300');
  if(lvOut){
    var tx = lvOut == 1 ? x - 4.5 : x - 1.6, dx = tx - lvDrv.position.x;
    if(Math.abs(dx) > .1){
      lvDrv.position.x += (dx > 0 ? 1 : -1) * 1.5 * dt;
      lvDrv.position.y = Math.abs(Math.sin(last / 100)) * .1;
      lvDrv.rotation.y = dx > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if(lvOut == 2){
      scene.remove(lvDrv); lvDrv = null; lvOut = 0; mode = lvView; inside = mode == 0;
    } else lvDrv.rotation.y = 0;
  }
  if(done) party.forEach(function(p){ if(p.position.x > p.goal) p.position.x -= 1.5 * dt; });
  lvRender(sc, c);
};
