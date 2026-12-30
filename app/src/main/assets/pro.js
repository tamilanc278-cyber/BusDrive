var cfg = JSON.parse(localStorage.getItem('bus') || '{"col":"#ffb300","name":"DHAYA TRAVELS","board":"ஈரோடு - சென்னை"}');
var st2 = document.createElement('style');
st2.textContent = '#frame,#dash{display:none!important}#info{top:84px}' +
'#sw{width:200px!important;height:200px!important;border:0!important;background:none!important;box-shadow:none!important;left:20px!important;bottom:-12px!important}#sw:before,#sw:after{display:none}' +
'#cab,#cab svg{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}.g{width:104px;height:104px;bottom:4px;pointer-events:none}' +
'#set{display:none;top:8%;left:15%;width:70%;max-height:84%;overflow:auto;background:#111e;padding:14px;border-radius:14px;z-index:9}' +
'#set *{position:static}#set input{width:100%;font-size:18px;margin:4px 0 10px}#set button{width:52px;height:40px;margin:4px}';
document.head.appendChild(st2);

var cab = ui('div','cab','');
cab.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' +
'<path fill="#15181c" d="M0 0H100V9Q50 4 0 9Z"/><path fill="#15181c" d="M0 0H3L8 72H0ZM100 0H97L92 72H100Z"/>' +
'<path fill="#fff" opacity=".07" d="M14 8H24L12 70H6ZM30 8H34L22 70H19Z"/>' +
'<path fill="#23272d" d="M0 72Q50 60 100 72V100H0Z"/><path fill="#111" d="M0 80Q50 71 100 80V100H0Z"/></svg>';
sw.innerHTML = '<svg viewBox="0 0 200 200" width="200" height="200"><circle cx="100" cy="100" r="88" fill="none" stroke="#17120f" stroke-width="22"/>' +
'<circle cx="100" cy="100" r="97" fill="none" stroke="#777" stroke-width="3"/><circle cx="100" cy="100" r="79" fill="none" stroke="#555" stroke-width="2"/>' +
'<path d="M20 92L80 90L120 90L180 92L178 112L120 118L112 185H88L80 118L22 112Z" fill="#2b2b2b"/><circle cx="100" cy="102" r="30" fill="#111" stroke="#999" stroke-width="3"/>' +
'<text x="100" y="107" fill="#ddd" font-size="14" text-anchor="middle">DHAYA</text></svg>';
angle = function(t){
  var r = sw.getBoundingClientRect();
  return Math.atan2(t.clientY - r.top - r.height / 2, t.clientX - r.left - r.width / 2);
};
function gauge(id, label, max, right){
  var g = ui('div', id, 'g'), ticks = '';
  for(var i = 0; i <= 6; i++) ticks += '<g transform="rotate(' + (i * 40 - 120) + ' 50 50)"><path d="M50 8V16" stroke="#fff" stroke-width="2"/></g><text x="' +
    (50 + Math.sin((i * 40 - 120) * .01745) * 27) + '" y="' + (53 - Math.cos((i * 40 - 120) * .01745) * 27) + '" fill="#ccc" font-size="8" text-anchor="middle">' + Math.round(max * i / 6) + '</text>';
  g.style.right = right + 'px';
  g.innerHTML = '<svg viewBox="0 0 100 100" width="104" height="104"><circle cx="50" cy="50" r="47" fill="#050505" stroke="#aaa" stroke-width="3"/>' + ticks +
    '<path id="n' + id + '" d="M50 50V14" stroke="#ff3d00" stroke-width="3"/><circle cx="50" cy="50" r="5" fill="#ddd"/><text x="50" y="80" fill="#fff" font-size="9" text-anchor="middle">' + label + '</text></svg>';
  return g;
}
var g1 = gauge('k', 'km/h', 120, 290), g2 = gauge('h', 'BUS %', 100, 180);
function needle(id, v){ el('n' + id).setAttribute('transform', 'rotate(' + (v * 240 - 120) + ' 50 50)'); }

function label(t, bg, fg){
  var c = document.createElement('canvas'); c.width = 512; c.height = 96;
  var g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 512, 96);
  g.fillStyle = fg; g.font = 'bold 56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 256, 50, 490);
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(c)});
}
function wheels(v, xs, zs, r){
  xs.forEach(function(a){ zs.forEach(function(z){
    add(v, new T.CylinderGeometry(r, r, .3, 16), '#111111', a, r, z).rotation.z = Math.PI / 2;
    add(v, new T.CylinderGeometry(r * .5, r * .5, .34, 10), '#cfd8dc', a, r, z).rotation.z = Math.PI / 2;
  }); });
}
function coach(col, name, board){
  var v = new T.Group();
  box(v, 2.7, 1.3, 10, col, 0, 1.3, 0);
  box(v, 2.62, 1.2, 9.9, '#1c313a', 0, 2.55, 0);
  box(v, 2.75, .45, 10.05, col, 0, 3.35, 0);
  box(v, 2.2, .2, 7, '#eceff1', 0, 3.67, .5);
  box(v, 2.73, .18, 10.02, '#ffffff', 0, 1.6, 0);
  for(var z = -5; z <= 5; z += 2) box(v, 2.72, 1.2, .12, col, 0, 2.55, z);
  box(v, 2.8, .35, .3, '#263238', 0, .75, -4.95);
  box(v, 2.8, .35, .3, '#263238', 0, .75, 4.95);
  [-1, 1].forEach(function(a){
    box(v, .45, .25, .1, '#fff59d', a * .9, 1.15, -5.02);
    box(v, .35, .35, .1, '#e53935', a * .95, 1.3, 5.02);
    box(v, .12, .6, .25, '#111111', a * 1.6, 2.4, -4.8);
    add(v, new T.PlaneGeometry(7, .65), label(name, col, '#111111'), a * 1.37, 1.15, 0).rotation.y = a * Math.PI / 2;
  });
  add(v, new T.PlaneGeometry(2.3, .45), label(board, '#000000', '#ffd600'), 0, 3.33, -5.04).rotation.y = Math.PI;
  add(v, new T.PlaneGeometry(2.4, .5), label(name, '#ffffff', '#b71c1c'), 0, 1.8, 5.04);
  wheels(v, [-1.3, 1.3], [-3.3, 3.3], .58);
  scene.add(v); return v;
}
function makeBus(){ scene.remove(bus); bus = coach(cfg.col, cfg.name, cfg.board); }
makeBus();

person = function(){
  var p = new T.Group(), shirt = rnd(['#e53935','#3949ab','#00897b','#fdd835','#ec407a','#fafafa']);
  var skin = rnd(['#c68642','#8d5524','#e0ac69']), pant = rnd(['#263238','#1a237e','#5d4037']);
  function limb(r, h, c, a, y){ return add(p, new T.CylinderGeometry(r, r * .75, h, 8), c, a, y, 0); }
  limb(.1, .8, pant, -.12, .4); limb(.1, .8, pant, .12, .4);
  limb(.25, .7, shirt, 0, 1.13).scale.z = .65;
  limb(.07, .65, skin, -.33, 1.12).rotation.z = -.15; limb(.07, .65, skin, .33, 1.12).rotation.z = .15;
  add(p, new T.SphereGeometry(.19, 14, 10), skin, 0, 1.7, 0);
  add(p, new T.SphereGeometry(.205, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#1b1b1b', 0, 1.73, 0);
  [-.07, .07].forEach(function(a){ box(p, .035, .035, .02, '#111111', a, 1.72, .185); });
  scene.add(p); return p;
};
cars.forEach(function(c, i){
  scene.remove(c.m);
  var col = rnd(['#e53935','#1e88e5','#fafafa','#43a047','#8e24aa']), type = i % 4, v;
  if(type == 0) v = coach(rnd(['#2e7d32','#c62828','#1565c0']), 'CITY BUS', 'TOWN BUS');
  else {
    v = new T.Group();
    if(type == 1){ wheels(v, [0], [-.75, .75], .38); box(v, .35, .35, 1.3, col, 0, .75, 0); var r = person(); r.position.set(0, .45, .2); r.rotation.y = Math.PI; v.add(r); }
    if(type == 2){ wheels(v, [-.65, .65], [.7], .35); wheels(v, [0], [-1], .35); box(v, 1.6, .8, 2.3, '#fbc02d', 0, .9, 0); box(v, 1.5, .8, 1.6, '#1b5e20', 0, 1.7, .3); }
    if(type == 3){ wheels(v, [-1, 1], [-1.3, 1.3], .42); box(v, 2, .7, 4, col, 0, .8, 0); box(v, 1.8, .7, 2.1, '#263238', 0, 1.45, .3); box(v, 1.85, .12, 1.7, col, 0, 1.85, .35); }
    scene.add(v);
  }
  c.base = c.lane < 0 ? 5 : -8; c.v = c.base; c.honk = 0;
  if(c.base < 0) v.rotation.y = Math.PI;
  c.m = v;
});

var mode = 0, names = ['Driver seat','பின்னால்','உயரம்','பக்கவாட்டு','முன்னால்','சுற்றும் camera'];
el('V').ontouchstart = function(e){ e.preventDefault(); mode = (mode + 1) % 6; inside = mode == 0; say('📷 ' + names[mode]); };
var up2 = update;
update = function(dt){
  cars.forEach(function(c){
    var gap = c.base > 0 ? s - c.s : c.s - s;
    var block = Math.abs(cx(c.s) + c.lane - x) < 2.3 && (c.base > 0 ? gap > 12 && gap < 24 : gap > 4 && gap < 20);
    cars.forEach(function(o){
      var d = (o.s - c.s) * (c.base > 0 ? 1 : -1);
      if(o != c && o.lane == c.lane && o.v == 0 && d > 0 && d < 12) block = true;
    });
    c.v = block ? 0 : c.base;
    c.honk -= dt;
    if(block && c.honk < 0 && Math.abs(gap) < 30 && audio){
      var h = sound(520, 'square', .07); h.stop(audio.currentTime + .35); c.honk = 2; say('📯 வழி விடுங்கள்!');
    }
  });
  var before = money;
  up2(dt);
  if(state == 'over') state = 'play';
  hits = Math.min(8, hits);
  if(money > before && !boarding) hits = Math.max(0, hits - 2);
  speed = Math.min(speed, 28 * Math.max(.25, 1 - hits * .1));
};

var panel = ui('div','set','');
var gear = ui('button','gear','top','⚙️'); gear.style.right = '300px';
panel.innerHTML = 'பஸ் நிறம்<div id="sc"></div>பஸ் பெயர்<input id="sn">முன் board<input id="sb"><button id="ok" style="width:100%;background:#1b5e20">சேமி</button>';
var pick = cfg.col;
['#ffb300','#d32f2f','#1976d2','#388e3c','#7b1fa2','#f5f5f5','#212121','#ec407a'].forEach(function(c){
  var b = document.createElement('button'); b.style.background = c; b.onclick = function(){ pick = c; say('நிறம் தேர்வு'); b.parentNode.querySelectorAll('button').forEach(function(q){ q.textContent = ''; }); b.textContent = '✔'; };
  el('sc').appendChild(b);
});
panel.addEventListener('touchstart', function(e){ e.stopPropagation(); });
gear.ontouchstart = function(e){ e.preventDefault(); e.stopPropagation(); el('sn').value = cfg.name; el('sb').value = cfg.board; panel.style.display = 'block'; };
el('ok').onclick = function(){
  cfg = {col:pick, name:el('sn').value, board:el('sb').value};
  localStorage.setItem('bus', JSON.stringify(cfg)); makeBus(); panel.style.display = 'none';
};

var r2 = ren.render.bind(ren);
ren.render = function(sc, c){
  var z = -s + 5, a = last / 2500;
  var views = [
    [x + .6, 2.8, -s + .3, x + .6 + steer * 2, 2.1, -s - 14],
    [x, 6, -s + 21, x, 2, -s - 8],
    [x, 18, -s + 26, x, 0, -s - 10],
    [x + 15, 4, z, x, 2, z],
    [x - 3, 3, -s - 11, x, 2, z],
    [x + Math.sin(a) * 15, 6, z + Math.cos(a) * 15, x, 2, z]
  ][mode];
  cam.position.set(views[0], views[1], views[2]); cam.lookAt(views[3], views[4], views[5]);
  [cab, g1, g2].forEach(function(e){ e.style.display = inside ? 'block' : 'none'; });
  var hp = Math.max(.25, 1 - hits * .1);
  needle('k', speed * 3.6 / 120); needle('h', hp);
  el('info').textContent = Math.round(speed * 3.6) + ' km/h  ₹' + money + '  🚏 ' + Math.max(0, Math.round(stopS - s)) + ' m  ❤️ ' + Math.round(hp * 100) + '%';
  r2(sc, c);
};
