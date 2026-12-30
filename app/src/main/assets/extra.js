var css = document.createElement('style');
css.textContent = '#L,#R,#wheel{display:none!important}' +
 '#sw{left:14px;bottom:8px;width:170px;height:170px;border:18px solid #1a1a1a;border-radius:50%;background:#0003;box-shadow:0 0 0 3px #888}' +
 '#sw:before{content:"";position:absolute;left:0;right:0;top:58px;height:18px;background:#1a1a1a}' +
 '#sw:after{content:"DHAYA";position:absolute;left:36px;top:46px;width:62px;line-height:42px;text-align:center;background:#333;border-radius:50%;font-size:13px}' +
 '.top{top:26px;bottom:auto;width:60px;height:48px}' +
 '.wiper{bottom:20%;width:7px;height:45%;background:#111;transform-origin:bottom;pointer-events:none;display:none}';
document.head.appendChild(css);
function ui(tag, id, cls, t){
  var e = document.createElement(tag); e.id = id; e.className = cls; e.textContent = t || '';
  document.body.appendChild(e); return e;
}
var sw = ui('div','sw',''), night = false, rain = false, lights = false, wv = 0, prev = null;
var w1 = ui('div','w1','wiper'), w2 = ui('div','w2','wiper'); w1.style.left = '38%'; w2.style.left = '68%';
function angle(t){
  var r = sw.parentNode.querySelector('#sw').getBoundingClientRect();
  return Math.atan2(t.clientY - (r.top + 85), t.clientX - (r.left + 85));
}
sw.ontouchstart = function(e){ e.preventDefault(); prev = angle(e.targetTouches[0]); };
sw.ontouchmove = function(e){
  e.preventDefault();
  var a = angle(e.targetTouches[0]), d = a - prev; prev = a;
  if(d > Math.PI) d -= 2 * Math.PI; if(d < -Math.PI) d += 2 * Math.PI;
  wv = Math.max(-1, Math.min(1, wv + d / 2.2));
};
sw.ontouchend = sw.ontouchcancel = function(){ prev = null; };

var hemi = scene.children.filter(function(o){ return o.isHemisphereLight; })[0];
var bulb = new T.MeshBasicMaterial({color:'#dddddd'});
segs.forEach(function(g, i){
  if(i % 4) return;
  [-6, 6].forEach(function(px){
    add(g, new T.CylinderGeometry(.1, .14, 6), '#78909c', px, 3, 0);
    add(g, new T.SphereGeometry(.35, 8, 6), bulb, px * .9, 6, 0);
  });
});
var far = new T.Group(); scene.add(far);
function flat(c){ return new T.MeshBasicMaterial({color:c, fog:false}); }
var rock = flat('#6d87a8'), snow = flat('#ffffff'), cloud = flat('#f5f9ff');
for(var i = 0; i < 14; i++){
  var h = 35 + Math.random() * 35, px = (i - 6.5) * 55;
  add(far, new T.ConeGeometry(45, h, 7), rock, px, h / 2 - 3, -350);
  add(far, new T.ConeGeometry(13, h * .29, 7), snow, px, h * .855 - 3, -349);
  add(far, new T.SphereGeometry(9, 8, 6), cloud, px + 20, 80 + Math.random() * 30, -340).scale.y = .4;
}
var spots = [-1, 1].map(function(side){
  var l = new T.SpotLight('#fff2c0', 0, 80, .5, .6); scene.add(l); scene.add(l.target);
  l.side = side; return l;
});
var dg = new T.BufferGeometry(), dp = new Float32Array(3600);
for(i = 0; i < 1200; i++){ dp[i*3] = Math.random() * 40 - 20; dp[i*3+1] = Math.random() * 15; dp[i*3+2] = Math.random() * -45 + 8; }
dg.setAttribute('position', new T.BufferAttribute(dp, 3));
var drops = new T.Points(dg, new T.PointsMaterial({color:'#dbe9ff', size:.12}));
drops.frustumCulled = false; scene.add(drops);
var hiss;
function sky(){
  var c = night ? '#0a1030' : rain ? '#78869a' : '#8fd0ff';
  scene.background.set(c); scene.fog.color.set(c);
  hemi.intensity = night ? .22 : rain ? .6 : .85;
  sun.intensity = night ? .05 : rain ? .2 : .6;
  bulb.color.set(night ? '#fff59d' : '#dddddd');
  rock.color.set(night ? '#1b2440' : '#6d87a8');
  snow.color.set(night ? '#56607a' : '#ffffff');
  cloud.color.set(night ? '#222b4a' : rain ? '#55606e' : '#f5f9ff');
}
function rainSound(){
  if(!audio) return;
  if(!rain){ if(hiss) hiss.stop(); hiss = null; return; }
  var b = audio.createBuffer(1, audio.sampleRate, audio.sampleRate), d = b.getChannelData(0);
  for(var i = 0; i < d.length; i++) d[i] = Math.random() * .08 - .04;
  hiss = audio.createBufferSource(); hiss.buffer = b; hiss.loop = true;
  hiss.connect(audio.destination); hiss.start();
}
['💡','🌙','🌧'].forEach(function(t, i){
  var b = ui('button', 'x' + i, 'top', t); b.style.right = (96 + i * 68) + 'px';
  b.ontouchstart = function(e){
    e.preventDefault();
    if(i == 0) lights = !lights;
    if(i == 1){ night = !night; lights = night; }
    if(i == 2){ rain = !rain; rainSound(); }
    sky();
  };
});

var people = [], madeFor = 0, boarding = false;
function person(){
  var p = new T.Group(), shirt = rnd(['#e53935','#3949ab','#00897b','#fdd835','#ec407a']);
  box(p, .16, .7, .18, '#263238', -.12, .35, 0);
  box(p, .16, .7, .18, '#263238', .12, .35, 0);
  box(p, .5, .7, .28, shirt, 0, 1.05, 0);
  add(p, new T.SphereGeometry(.2, 10, 8), '#c68642', 0, 1.62, 0);
  scene.add(p); return p;
}
function newStop(){
  people.forEach(function(p){ scene.remove(p); });
  people = []; madeFor = stopS; boarding = false;
  var n = 3 + Math.floor(Math.random() * 6);
  for(var i = 0; i < n; i++){
    var p = person(); p.position.set(cx(stopS) - 5.6 - (i % 2) * .7, 0, -(stopS + 5 + i * .7));
    people.push(p);
  }
}
var oldUpdate = update;
update = function(dt){
  if(prev === null) wv *= Math.max(0, 1 - dt * 2.5);
  keys.L = keys.R = false;
  steer = wv / (1 - Math.min(1, dt * 5));
  if(boarding) speed = 0;
  oldUpdate(dt);
  if(boarding){
    speed = 0;
    var p = people[0], tx = x - 1.6, tz = -(s + 3);
    var dx = tx - p.position.x, dz = tz - p.position.z, d = Math.hypot(dx, dz);
    if(d < .25){
      scene.remove(p); people.shift(); money += 20; say('🧍 ஏறினார் +₹20');
      if(!people.length){ stopS += 400; boarding = false; say('✅ எல்லோரும் ஏறினர். கிளம்பலாம்!'); }
    } else {
      p.position.x += dx / d * 3.5 * dt; p.position.z += dz / d * 3.5 * dt;
      p.position.y = Math.abs(Math.sin(last / 90)) * .12;
      p.rotation.y = Math.atan2(dx, dz);
    }
  } else if(Math.abs(stopS - s) < 8 && speed < .5 && x - cx(s) < -1.5){ boarding = true; speed = 0; }
  else if(s > stopS + 12){ stopS += 400; say('Bus stop தவறிவிட்டது'); }
};
var oldRender = ren.render.bind(ren);
ren.render = function(sc, c){
  if(madeFor != stopS) newStop();
  sw.style.transform = 'rotate(' + wv * 135 + 'deg)';
  far.position.set(x, 0, -s);
  spots.forEach(function(l){
    l.intensity = lights ? 1.6 : 0;
    l.position.set(x + l.side * .8, 1.6, -s - 1);
    l.target.position.set(x + l.side * 2 + steer * 6, 0, -s - 30);
  });
  drops.visible = rain; drops.position.set(x, 0, -s);
  if(rain){
    for(var i = 1; i < 3600; i += 3){ dp[i] -= .45; if(dp[i] < 0) dp[i] = 15; }
    dg.attributes.position.needsUpdate = true;
  }
  var show = rain && inside, a = Math.sin(last / 260) * 50;
  [w1, w2].forEach(function(w){ w.style.display = show ? 'block' : 'none'; w.style.transform = 'rotate(' + a + 'deg)'; });
  oldRender(sc, c);
};
