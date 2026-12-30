var st3 = document.createElement('style');
st3.textContent = '#menu{inset:0;background:#0b1c2e;z-index:20;text-align:center;overflow:auto;padding:14px}#menu *{position:static}' +
'#menu button{width:30%;height:110px;margin:1%;font-size:18px;background:#1565c0}#mm{left:14px;top:110px;background:#0009;border-radius:10px;pointer-events:none}' +
'.ind{right:176px;bottom:112px;width:70px;height:50px}#fx{left:0;top:0;pointer-events:none;z-index:8;display:none}#again{display:none;left:40%;bottom:30px;width:20%;z-index:12;background:#2e7d32}';
document.head.appendChild(st3);
var dest = 5000, city = 'SALEM', done = false, ind = 0, side = -1, jamAt = 900, jam = false, arch = null, party = [];

var menu = ui('div','menu','');
menu.innerHTML = '<h2>SELECT YOUR ROUTE</h2><svg width="320" height="80" viewBox="0 0 320 80"><path d="M10 60Q80 0 160 40T310 20" stroke="#ffd600" stroke-width="6" fill="none"/>' +
'<circle cx="10" cy="60" r="8" fill="#4caf50"/><circle cx="160" cy="40" r="7" fill="#fff"/><circle cx="310" cy="20" r="8" fill="#f44336"/></svg><div id="routes"></div>';
menu.addEventListener('touchstart', function(e){ e.stopPropagation(); });
[['PERUNDURAI',5000,5],['SALEM',12000,10],['CHENNAI',24000,20]].forEach(function(r){
  var b = document.createElement('button');
  b.innerHTML = 'ERODE → ' + r[0] + '<br>' + r[1] / 1000 + ' km<br>about ' + r[2] + ' min';
  b.onclick = function(){
    city = r[0]; dest = r[1]; menu.style.display = 'none';
    arch = new T.Group();
    box(arch, .4, 7, .4, '#eeeeee', -5.2, 3.5, 0); box(arch, .4, 7, .4, '#eeeeee', 5.2, 3.5, 0);
    add(arch, new T.PlaneGeometry(10.8, 1.8), label('STOP HERE - ' + city, '#b71c1c', '#ffffff'), 0, 6.3, 0);
    box(arch, 9, .03, 3, '#ffee58', 0, .05, 3);
    scene.add(arch);
  };
  el('routes').appendChild(b);
});

var lamps = [];
[-1, 1].forEach(function(a){ [0, 10].forEach(function(dz){
  var m = new T.Mesh(new T.BoxGeometry(.3, .3, .3), new T.MeshBasicMaterial({color:'#ff9100'}));
  m.a = a; m.dz = dz; scene.add(m); lamps.push(m);
}); });
['⬅️','➡️'].forEach(function(t, i){
  var b = ui('button', 'i' + i, 'ind', t); if(i) b.style.right = '96px';
  b.ontouchstart = function(e){ e.preventDefault(); var d = i ? 1 : -1; ind = ind == d ? 0 : d; };
});
var mm = ui('canvas','mm',''); mm.width = 180; mm.height = 66;
var fx = ui('canvas','fx',''), again = ui('button','again','','NEW TRIP'), sparks = [], boomT = 0;
again.ontouchstart = function(){ location.reload(); };

function traffic(){
  if(!jam && s > jamAt){
    jam = true; var n = 0;
    cars.forEach(function(c){ if(c.lane < 0){ c.s = s + 55 + n++ * 14; c.base = 1.5; } });
    say('TRAFFIC AHEAD - indicate and overtake');
  }
  if(jam && s > jamAt + 250){
    jam = false; jamAt += 1500;
    cars.forEach(function(c){ if(c.lane < 0) c.base = 5; });
  }
}
function finish(){
  done = true; mode = 5; inside = false; ind = 0;
  fx.width = innerWidth; fx.height = innerHeight; fx.style.display = 'block'; again.style.display = 'block';
  for(var i = 0; i < 10; i++){
    var p = person(); p.position.set(x - 3 - (i % 3), 0, -s + i); p.rotation.y = -Math.PI / 2; party.push(p);
  }
}
var up3 = update;
update = function(dt){
  if(done){ speed = 0; keys.A = false; return; }
  traffic();
  up3(dt);
  var now = x - cx(s) < 0 ? -1 : 1;
  if(now != side && speed > 2){
    if(ind == now){ money += 10; say('Good lane change +₹10'); }
    else { money = Math.max(0, money - 10); say('Use your indicator! -₹10'); }
  }
  side = now;
  if(Math.abs(dest - s) < 25 && speed < .5) finish();
  else if(s > dest + 30){ dest = s + 150; say('You passed the stop! New stop ahead'); }
};
function fireworks(){
  var g = fx.getContext('2d');
  g.clearRect(0, 0, fx.width, fx.height);
  if(--boomT < 0){
    boomT = 18;
    var px = Math.random() * fx.width, py = Math.random() * fx.height * .5, c = rnd(['#ff1744','#ffea00','#00e5ff','#76ff03','#e040fb']);
    for(var i = 0; i < 50; i++){ var a = i / 50 * 6.283, v = 1 + Math.random() * 3; sparks.push({x:px, y:py, dx:Math.cos(a) * v, dy:Math.sin(a) * v, t:55, c:c}); }
    if(audio){ var o = sound(70 + Math.random() * 60, 'triangle', .3); o.stop(audio.currentTime + .15); }
  }
  sparks = sparks.filter(function(p){
    p.x += p.dx; p.y += p.dy; p.dy += .04; g.fillStyle = p.c; g.fillRect(p.x, p.y, 4, 4); return --p.t > 0;
  });
}
function drawMap(){
  var g = mm.getContext('2d'), f = Math.min(1, s / dest);
  function pt(t){ return [12 + t * 156, 36 + Math.sin(t * 9) * 10]; }
  g.clearRect(0, 0, 180, 66); g.strokeStyle = '#ffd600'; g.lineWidth = 4; g.beginPath();
  for(var t = 0; t <= 1.001; t += .05) g.lineTo(pt(t)[0], pt(t)[1]);
  g.stroke();
  [[0,'#4caf50'],[1,'#f44336'],[f,'#00e5ff']].forEach(function(d){ g.fillStyle = d[1]; g.beginPath(); g.arc(pt(d[0])[0], pt(d[0])[1], 6, 0, 7); g.fill(); });
  g.fillStyle = '#fff'; g.font = '12px sans-serif';
  g.fillText(city + '  ' + Math.max(0, (dest - s) / 1000).toFixed(1) + ' km left', 8, 14);
}
var tick = 0, r3 = ren.render.bind(ren);
ren.render = function(sc, c){
  var blink = Math.floor(last / 350) % 2 == 0;
  lamps.forEach(function(m){ m.visible = !inside && blink && ind == m.a; m.position.set(x + m.a * 1.42, 1.5, -s + m.dz); });
  el('i0').style.background = ind == -1 && blink ? '#ff9100' : '#0008';
  el('i1').style.background = ind == 1 && blink ? '#ff9100' : '#0008';
  if(ind && blink != tick && audio){ var o = sound(1200, 'square', .03); o.stop(audio.currentTime + .03); }
  tick = blink;
  if(arch) arch.position.set(cx(dest), 0, -dest);
  drawMap();
  var left = dest - s;
  el('msg').textContent = done ? '🎉 DESTINATION REACHED! Everybody get down and enjoy! ₹' + money :
    noteT > 0 ? note : state != 'play' ? 'TAP TO START' : left < 150 ? 'STOP HERE - brake now' :
    stopS - s < 60 && stopS > s ? 'BUS STOP - keep left and stop' : '';
  if(done){
    fireworks();
    party.forEach(function(p, i){ p.position.y = Math.abs(Math.sin(last / 180 + i)) * .5; });
  }
  r3(sc, c);
};
