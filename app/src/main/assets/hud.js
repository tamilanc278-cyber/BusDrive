var opt = JSON.parse(localStorage.getItem('opt') || '{"steer":"Wheel","sens":100,"quality":"High","view":"Far","volume":100,"traffic":"High","mirrors":"On"}');
var st4 = document.createElement('style');
st4.textContent = 'button{font-weight:bold}#gear{display:none}#info{left:auto!important;right:196px;top:8px!important;background:#06121fcc;border:1px solid #4dd0e1;border-radius:10px;padding:6px 10px;font-size:13px}' +
'#mm{left:auto!important;right:8px;top:8px!important;border:1px solid #4dd0e1}' +
'#V,#x0,#x1,#x2,#wip{width:50px!important;height:44px!important;bottom:auto!important;top:82px!important;border-radius:50%}#V,#x1{right:8px!important}#x0,#x2{right:62px!important}#x2,#x1{top:130px!important}#wip{right:116px;top:130px}' +
'.hn,#haz,#pz{top:8px;bottom:auto;width:44px;height:42px;font-size:16px;border-radius:50%}#H{display:none}' +
'#A,#B{width:70px!important;bottom:6px!important;border-radius:10px;background:repeating-linear-gradient(#666 0 8px,#333 8px 16px)!important;font-size:13px}#A{right:8px!important;height:118px}#B{right:86px!important;height:84px}' +
'#gr{right:8px;bottom:130px;width:70px;height:40px;background:#e65100}' +
'#sw{width:170px!important;height:170px!important}#sw svg{width:170px;height:170px}#i0,#i1{bottom:168px!important;width:56px!important;height:40px!important}#i0{left:14px!important;right:auto!important}#i1{left:120px!important;right:auto!important}' +
'#bl,#br{bottom:30px;width:74px;height:80px;display:none}#bl{left:16px}#br{left:104px}#k{right:262px!important}#h{right:170px!important}' +
'.mir{width:76px;height:104px;border:6px solid #101214;border-radius:14px;top:58px;pointer-events:none}' +
'#pm{inset:0;background:#000a;z-index:15;display:none;text-align:center;overflow:auto;padding:10px}#pm *{position:static}#pm button{width:auto;min-width:80px;height:40px;margin:3px;font-size:15px;background:#263238}#pm button.on{background:#00838f}';
document.head.appendChild(st4);

var master = null;
sound = function(f, type, vol){
  if(!master || master.context != audio){ master = audio.createGain(); master.connect(audio.destination); }
  master.gain.value = opt.volume / 100;
  var o = audio.createOscillator(), a = audio.createGain();
  o.type = type; o.frequency.value = f; a.gain.value = vol; o.connect(a); a.connect(master); o.start(); return o;
};
function tap(b, down, upf){
  b.ontouchstart = function(e){ e.preventDefault(); e.stopPropagation(); down(); };
  if(upf) b.ontouchend = b.ontouchcancel = upf;
}
[[370],[440,554],[294,370,440]].forEach(function(n, i){
  var b = ui('button','hn' + i,'hn','📯' + (i + 1)); b.style.left = (62 + i * 50) + 'px';
  tap(b, function(){ if(audio) n.forEach(function(f){ var o = sound(f, 'square', .08); o.stop(audio.currentTime + .7); }); });
});
var hazard = false, wipe = false, rev = false, fuel = 100, btnDir = 0;
var haz = ui('button','haz','','⚠️'); haz.style.left = '212px'; tap(haz, function(){ hazard = !hazard; });
var wip = ui('button','wip','','🧹'); tap(wip, function(){ wipe = !wipe; });
var gr = ui('button','gr','','D'); tap(gr, function(){ if(speed > 1){ say('Stop the bus first'); return; } rev = !rev; gr.textContent = rev ? 'R' : 'D'; });
[['bl','◀',-1],['br','▶',1]].forEach(function(a){ var b = ui('button', a[0], '', a[1]); tap(b, function(){ btnDir = a[2]; }, function(){ btnDir = 0; }); });
var mirrors = [ui('div','ml','mir'), ui('div','mr','mir')]; mirrors[0].style.left = '10px'; mirrors[1].style.right = '176px';
var mirCam = new T.PerspectiveCamera(45, .73, .5, 150);

var pm = ui('div','pm',''), tabName = 'Steer';
var tabs = {Steer:{steer:['Wheel','Buttons'], sens:[60,100,140]}, Visual:{quality:['Low','Mid','High'], view:['Near','Far']}, Sound:{volume:[0,50,100]}, Other:{traffic:['Low','Medium','High'], mirrors:['On','Off']}};
function applyOpt(){
  localStorage.setItem('opt', JSON.stringify(opt));
  ren.setPixelRatio({Low:.8, Mid:1.1, High:1.5}[opt.quality]); W = 0;
  scene.fog.far = opt.view == 'Far' ? 270 : 150;
  if(master) master.gain.value = opt.volume / 100;
  el('sw').style.display = opt.steer == 'Wheel' ? '' : 'none';
  el('bl').style.display = el('br').style.display = opt.steer == 'Wheel' ? 'none' : 'block';
}
function btnIn(parent, text, fn, on){
  var b = document.createElement('button'); b.textContent = text; b.onclick = fn; if(on) b.className = 'on'; parent.appendChild(b);
}
function row(){ var d = document.createElement('div'); pm.appendChild(d); return d; }
function main(){
  pm.innerHTML = '<h2>PAUSED</h2>';
  btnIn(row(), 'Back', resume); btnIn(row(), 'Settings', settings); btnIn(row(), 'Paint bus', function(){ resume(); el('gear').ontouchstart(new Event('x')); }); btnIn(row(), 'Exit to routes', function(){ location.reload(); });
}
function settings(){
  pm.innerHTML = '<h2>SETTINGS</h2>';
  var top = row();
  Object.keys(tabs).forEach(function(t){ btnIn(top, t, function(){ tabName = t; settings(); }, t == tabName); });
  Object.keys(tabs[tabName]).forEach(function(k){
    var d = row(); d.textContent = k.toUpperCase() + ': ';
    tabs[tabName][k].forEach(function(v){ btnIn(d, v, function(){ opt[k] = v; applyOpt(); settings(); }, opt[k] == v); });
  });
  btnIn(row(), 'Close', main);
}
var pz = ui('button','pz','','⏸'); pz.style.left = '10px';
pm.addEventListener('touchstart', function(e){ e.stopPropagation(); });
tap(pz, function(){ if(state != 'play') return; state = 'pause'; audio.suspend(); pm.style.display = 'block'; main(); });
function resume(){ pm.style.display = 'none'; state = 'play'; audio.resume(); }

drawMap = function(){
  var g = mm.getContext('2d');
  g.clearRect(0, 0, 180, 66); g.strokeStyle = '#fff'; g.lineWidth = 12; g.beginPath();
  for(var d = 0; d <= 200; d += 8) g.lineTo(90 + (cx(s + d) - x) * 6, 62 - d * .25);
  g.stroke();
  g.fillStyle = '#ff1744'; g.beginPath(); g.moveTo(90, 50); g.lineTo(82, 64); g.lineTo(98, 64); g.fill();
  g.fillStyle = '#ffeb3b'; g.font = 'bold 12px sans-serif';
  g.fillText(city, 5, 14); g.fillText((Math.max(0, dest - s) / 1000).toFixed(1) + ' km', 130, 14);
};
var up4 = update;
update = function(dt){
  if(btnDir) wv = Math.max(-1, Math.min(1, wv + btnDir * dt * 2));
  if(rev){
    var gas = keys.A; keys.A = false; speed = 0;
    if(gas) s -= 3 * dt;
    up4(dt); keys.A = gas;
  } else up4(dt);
  x += steer * Math.min(speed, 12) * .4 * dt * (opt.sens / 100 - 1);
  var before = fuel;
  fuel = Math.max(0, fuel - speed * dt / 250);
  if(boarding) fuel = Math.min(100, fuel + 5 * dt);
  if(before > 0 && fuel == 0) say('Out of fuel - go slowly to a bus stop');
  if(fuel == 0) speed = Math.min(speed, 5);
};
var r4 = ren.render.bind(ren);
ren.render = function(sc, c){
  var limit = {Low:3, Medium:5, High:8}[opt.traffic];
  cars.forEach(function(q, i){ q.m.visible = i < limit; if(i >= limit) q.s = s + 320; });
  r4(sc, c);
  if(hazard) lamps.forEach(function(m){ m.visible = !inside && Math.floor(last / 350) % 2 == 0; });
  if(wipe && inside) [w1, w2].forEach(function(w){ w.style.display = 'block'; w.style.transform = 'rotate(' + Math.sin(last / 260) * 50 + 'deg)'; });
  el('info').textContent = (rev ? 'R  ' : 'D  ') + Math.round(speed * 3.6) + ' km/h   ❤️ ' + Math.round(Math.max(.25, 1 - hits * .1) * 100) + '%\n⛽ ' + Math.round(fuel) + '%   ₹' + money + '   🚏 ' + Math.max(0, Math.round(stopS - s)) + ' m';
  var show = inside && opt.mirrors == 'On';
  mirrors.forEach(function(m){ m.style.display = show ? 'block' : 'none'; });
  if(!show) return;
  bus.visible = true;
  ren.setScissorTest(true);
  mirrors.forEach(function(m, i){
    var side = i ? 1 : -1, b = m.getBoundingClientRect();
    mirCam.position.set(x + side * 2.3, 2.6, -s + 1); mirCam.lookAt(x + side * 2.6, 1.8, -s + 30);
    ren.setViewport(b.left + 6, H - b.bottom + 6, b.width - 12, b.height - 12);
    ren.setScissor(b.left + 6, H - b.bottom + 6, b.width - 12, b.height - 12);
    oldRender(sc, mirCam);
  });
  ren.setScissorTest(false); ren.setViewport(0, 0, W, H); bus.visible = false;
};
applyOpt();
