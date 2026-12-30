// Zwevende video's en foto's op de "life"-pagina: ze dwarrelen rond als een plastic zakje
// in de wind. Hover (of tik) = stilstaan met geluid.
(function () {
  // Video of foto toevoegen: zet het mp4- of jpg-bestand in assets/Videos/life/ en voeg de naam
  // hieronder toe. Weghalen: de naam uit de lijst schrappen.
  var VIDEOS = [
    'float-1.mp4',
    'float-2.mp4',
    'float-3.mp4',
    'float-4.mp4',
    'foto-1.jpg',
    'foto-2.jpg'
  ];
  var layer = document.createElement('div');
  layer.className = 'floaters';
  document.body.appendChild(layer);

  var floaters = [];
  VIDEOS.forEach(function (name) {
    var path = 'assets/Videos/life/' + name;
    var isFoto = !/\.mp4$/i.test(name);
    var v = document.createElement(isFoto ? 'img' : 'video');
    v.className = 'floater';
    if (isFoto) {
      v.alt = '';
    } else {
      v.muted = v.loop = v.playsInline = true;
      v.setAttribute('playsinline', '');
      v.preload = 'none';
      v.poster = path.replace(/\.mp4$/i, '.jpg');   // optioneel stilstaand beeld
    }
    v.dataset.src = path;
    layer.appendChild(v);
    floaters.push({
      el: v, held: false,
      x: Math.random() * 0.8, y: Math.random() * 0.7,   // fractie van het scherm
      vx: 0, vy: 0,
      phase: Math.random() * 100
    });
  });

  function hold(f) {
    floaters.forEach(function (o) { if (o !== f) release(o); });
    f.held = true;
    // Vergroten naar binnen toe, zodat de video niet buiten beeld groeit.
    f.el.style.transformOrigin = (f.x * 100) + '% ' + (f.y * 100) + '%';
    f.el.classList.add('is-held');
    if (f.el.tagName !== 'VIDEO') return;   // foto's: enkel stilstaan en vergroten
    f.el.muted = false;
    // Sommige browsers weigeren geluid vóór de eerste klik: dan stil verder spelen.
    f.el.play().catch(function () { f.el.muted = true; f.el.play().catch(function () {}); });
  }
  function release(f) {
    f.held = false;
    f.el.classList.remove('is-held');
    f.el.muted = true;
  }
  function play(f) {
    if (f.el.play) f.el.play().catch(function () {});
  }

  floaters.forEach(function (f) {
    f.el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold(f); });
    f.el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') release(f); });
    f.el.addEventListener('click', function (e) {
      e.stopPropagation();
      if (f.held && !window.matchMedia('(hover: hover)').matches) release(f);
      else hold(f);
    });
  });

  var active = false, last = 0;
  function setActive(on) {
    active = on;
    layer.style.display = on ? 'block' : 'none';
    floaters.forEach(function (f) {
      if (on) {
        if (!f.el.src) f.el.src = f.el.dataset.src;   // pas laden als "life" open is
        play(f);
      } else {
        release(f);
        if (f.el.pause) f.el.pause();
      }
    });
  }

  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    var visible = $('.life').is(':visible');
    if (visible !== active) setActive(visible);
    if (active) {
      var t = now / 1000;
      floaters.forEach(function (f) {
        if (f.held) return;
        var maxX = Math.max(1, layer.clientWidth - f.el.offsetWidth);
        var maxY = Math.max(1, layer.clientHeight - f.el.offsetHeight);
        var p = f.phase;
        // Wind = trage basisstroom + snellere vlagen; luchtweerstand remt af.
        var windX = Math.sin(t * 0.23 + p) * 55 + Math.sin(t * 0.91 + p * 2) * 45;
        var windY = Math.cos(t * 0.31 + p * 3) * 45 + Math.sin(t * 1.37 + p) * 40;
        // Vlak bij een rand zachtjes terugduwen, zodat de richting vloeiend keert.
        var x = f.x * maxX, y = f.y * maxY, m = 120;
        windX += (Math.max(0, m - x) - Math.max(0, x - (maxX - m))) * 1.5;
        windY += (Math.max(0, m - y) - Math.max(0, y - (maxY - m))) * 1.5;
        f.vx += (windX - f.vx * 0.8) * dt;
        f.vy += (windY - f.vy * 0.8) * dt;
        x = Math.max(0, Math.min(maxX, x + f.vx * dt));
        y = Math.max(0, Math.min(maxY, y + f.vy * dt));
        f.x = x / maxX;
        f.y = y / maxY;
        f.el.style.translate = x + 'px ' + y + 'px';
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
