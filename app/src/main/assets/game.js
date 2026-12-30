var T = THREE, scene = new T.Scene(), cam = new T.PerspectiveCamera(65, 1, .1, 400);
var ren = new T.WebGLRenderer({antialias:true});
document.body.prepend(ren.domElement);
scene.background = new T.Color('#8fd0ff');
scene.fog = new T.Fog('#8fd0ff', 90, 270);
scene.add(new T.HemisphereLight('#ffffff', '#556b2f', .85));
var sun = new T.DirectionalLight('#fff3d0', .6); sun.position.set(30, 60, 10); scene.add(sun);
var mats = {};
function mat(c){ return mats[c] || (mats[c] = new T.MeshLambertMaterial({color:c})); }
function add(p, geo, m, x, y, z){ var o = new T.Mesh(geo, typeof m == 'string' ? mat(m) : m); o.position.set(x, y, z); p.add(o); return o; }
function box(p, w, h, d, c, x, y, z){ return add(p, new T.BoxGeometry(w, h, d), c, x, y, z); }
function cx(s){ return Math.sin(s / 90) * 6; }
function rnd(a){ return a[Math.floor(Math.random() * a.length)]; }
function windows(col){
  var c = document.createElement('canvas'); c.width = c.height = 64;
  var g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 64, 64);
  for(var y = 6; y < 60; y += 15) for(var x = 6; x < 60; x += 15){ g.fillStyle = '#b3e5fc'; g.fillRect(x, y, 9, 9); }
  return new T.MeshLambertMaterial({map:new T.CanvasTexture(c)});
}
var walls = ['#c97b5a','#d9c7a0','#7e93a8','#b56576'].map(windows);

var segs = [];
for(var i = 0; i < 56; i++){
  var g = new T.Group(); g.s = i * 5 - 20;
  box(g, 80, .2, 5.6, '#4c8c2b', 0, -.25, 0);
  box(g, 12, .2, 5.6, '#bdbdbd', 0, -.15, 0);
  box(g, 9, .2, 5.6, '#3a3a3a', 0, -.1, 0);
  box(g, .15, .02, 5.6, '#ffffff', -4.2, .02, 0);
  box(g, .15, .02, 5.6, '#ffffff', 4.2, .02, 0);
  box(g, .18, .02, 2.6, '#ffd600', 0, .02, 0);
  [-1, 1].forEach(function(side){
    if(i % 3 == 0){
      var h = 4 + Math.random() * 9;
      box(g, 6, h, 8, rnd(walls), side * (13 + Math.random() * 5), h / 2, 0);
      box(g, 6.4, .5, 8.4, '#6d4c41', g.children[g.children.length - 1].position.x, h + .2, 0);
    } else {
      add(g, new T.CylinderGeometry(.2, .3, 2), '#6d4c41', side * 7.5, 1, 0);
      add(g, new T.SphereGeometry(1.4, 8, 6), rnd(['#2e7d32','#388e3c','#558b2f']), side * 7.5, 2.8, 0);
    }
  });
  scene.add(g); segs.push(g);
}
function place(g){ g.position.set(cx(g.s), 0, -g.s); g.rotation.y = -Math.atan(Math.cos(g.s / 90) * 6 / 90); }
segs.forEach(place);

function vehicle(col, len, tall){
  var v = new T.Group();
  box(v, 2.3, 1, len, col, 0, .95, 0);
  box(v, 2.2, tall, len * .65, col, 0, 1.45 + tall / 2, len * .1);
  box(v, 2.34, tall * .55, len * .6, '#263238', 0, 1.5 + tall / 2, len * .1);
  [-1.1, 1.1].forEach(function(x){
    [-len * .33, len * .33].forEach(function(z){
      add(v, new T.CylinderGeometry(.5, .5, .35, 14), '#111111', x, .5, z).rotation.z = Math.PI / 2;
    });
  });
  [-.75, .75].forEach(function(x){
    box(v, .4, .25, .1, '#fff59d', x, 1.1, -len / 2);
    box(v, .4, .25, .1, '#e53935', x, 1.1, len / 2);
  });
  scene.add(v); return v;
}
var bus = vehicle('#ffb300', 10, 2);
var cars = [];
for(i = 0; i < 8; i++){
  var big = i % 4 == 0, m = vehicle(rnd(['#e53935','#1e88e5','#fafafa','#43a047','#8e24aa']), big ? 7 : 4, big ? 1.8 : .8);
  var same = i % 2 == 0;
  if(!same) m.rotation.y = Math.PI;
  cars.push({m:m, lane:same ? -2.2 : 2.2, v:same ? 7 : -11, s:60 + i * 45});
}
var stop = new T.Group();
box(stop, 2.5, .2, 6, '#d32f2f', 0, 3, 0);
box(stop, .15, 3, 6, '#90caf9', -1.2, 1.5, 0);
for(i = 0; i < 3; i++){ box(stop, .4, 1.1, .3, rnd(['#3949ab','#00897b']), 0, .8, i * 1.6 - 1.6); add(stop, new T.SphereGeometry(.25), '#c68642', 0, 1.6, i * 1.6 - 1.6); }
var zone = box(stop, 3.6, .02, 12, '#ffee58', 4.3, .03, 0);
scene.add(stop);

var s = 0, x = -2.2, speed = 0, steer = 0, stopS = 250, money = 0, hits = 0, inside = true;
var state = 'start', keys = {}, audio, engine, note = '', noteT = 0;
function el(id){ return document.getElementById(id); }
function say(t){ note = t; noteT = 2.5; }
function sound(freq, type, vol){
  var o = audio.createOscillator(), a = audio.createGain();
  o.type = type; o.frequency.value = freq; a.gain.value = vol;
  o.connect(a); a.connect(audio.destination); o.start(); return o;
}
['L','R','A','B','H','V'].forEach(function(k){
  el(k).ontouchstart = function(e){
    e.preventDefault(); keys[k] = true;
    if(k == 'V') inside = !inside;
    if(k == 'H' && audio){ var h = sound(370, 'square', .15); h.stop(audio.currentTime + .6); }
  };
  el(k).ontouchend = el(k).ontouchcancel = function(){ keys[k] = false; };
});
document.body.addEventListener('touchstart', function(){
  if(state == 'play') return;
  if(state == 'over'){ location.reload(); return; }
  state = 'play';
  audio = new (window.AudioContext || window.webkitAudioContext)();
  engine = sound(45, 'sawtooth', .04);
});
function update(dt){
  if(keys.A) speed += 6 * dt; else speed -= 1.5 * dt;
  if(keys.B) speed -= 14 * dt;
  speed = Math.max(0, Math.min(28, speed));
  var want = keys.L ? -1 : keys.R ? 1 : 0;
  steer += (want - steer) * Math.min(1, dt * 5);
  x += steer * Math.min(speed, 12) * .4 * dt;
  s += speed * dt;
  var off = x - cx(s);
  if(Math.abs(off) > 4.5){ speed = Math.min(speed, 8); say('⚠️ சாலையில் ஓட்டுங்கள்'); }
  x = cx(s) + Math.max(-6, Math.min(6, off));
  cars.forEach(function(c){
    c.s += c.v * dt;
    var d = c.s - s;
    if(d > -12 && d < 3 && Math.abs(cx(c.s) + c.lane - x) < 2.2){
      hits++; speed = 0; c.s = s + 200; say('💥 மோதல்!');
      if(hits >= 4) state = 'over';
    }
    if(c.s < s - 30 || c.s > s + 330) c.s = s + 120 + Math.random() * 180;
  });
  if(Math.abs(stopS - s) < 7 && speed < .5 && x - cx(s) < -1.5){
    var n = 3 + Math.floor(Math.random() * 8);
    money += n * 20; stopS += 400; say('🧍 ' + n + ' பயணிகள் ஏறினர் +₹' + n * 20);
  } else if(s > stopS + 12){ stopS += 400; say('Bus stop தவறிவிட்டது'); }
  engine.frequency.value = 45 + speed * 4;
}
var last = 0, W = 0, H = 0;
function loop(t){
  requestAnimationFrame(loop);
  if(W != innerWidth || H != innerHeight){
    W = innerWidth; H = innerHeight;
    ren.setPixelRatio(Math.min(devicePixelRatio, 1.5)); ren.setSize(W, H);
    cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  var dt = Math.min(.05, (t - last) / 1000); last = t;
  if(state == 'play') update(dt);
  segs.forEach(function(g){ if(g.s < s - 25){ g.s += segs.length * 5; place(g); } });
  cars.forEach(function(c){ c.m.position.set(cx(c.s) + c.lane, 0, -c.s); });
  stop.position.set(cx(stopS) - 6.5, 0, -stopS);
  bus.position.set(x, 0, -s + 5);
  bus.rotation.y = -steer * .12;
  bus.visible = !inside;
  ['frame','dash','wheel'].forEach(function(id){ el(id).style.display = inside ? '' : 'none'; });
  el('wheel').style.transform = 'rotate(' + steer * 110 + 'deg)';
  if(inside){ cam.position.set(x, 3, -s); cam.lookAt(x + steer * 2, 2.2, -s - 14); }
  else { cam.position.set(x, 7, -s + 20); cam.lookAt(x, 2, -s - 8); }
  noteT -= dt;
  var togo = Math.max(0, Math.round(stopS - s));
  el('info').textContent = Math.round(speed * 3.6) + ' km/h   ₹' + money + '\n🚏 ' + togo + ' m   சேதம் ' + hits + '/4';
  if(state == 'play') el('msg').textContent = noteT > 0 ? note : togo < 60 ? 'இடது ஓரத்தில் மஞ்சள் கோட்டில் நிறுத்துங்கள்' : '';
  if(state == 'over') el('msg').textContent = 'GAME OVER  ₹' + money + ' - மீண்டும் தொடவும்';
  ren.render(scene, cam);
}
requestAnimationFrame(loop);
