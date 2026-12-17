// Project a gently undulating sheet of dots, plus sparse drifting particles.
const canvas = document.querySelector('#tide');
const ctx = canvas.getContext('2d');
const control = document.querySelector('.motion');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduce.matches;
let visible = false;
let width, height, gradient, rows, step, flecks, frame, previous = 0, seconds = 0;
let pointerX = 0, pointerY = 0, driftX = 0, driftY = 0;
const hero = canvas.parentElement;
const cursor = { x: 0, y: 0, active: false, strength: 0 };
const ripples = [];
const point = {x:0, y:0};

function track(event) {
  if (paused) return;
  const bounds = canvas.getBoundingClientRect();
  cursor.x = event.clientX - bounds.left;
  cursor.y = event.clientY - bounds.top;
  pointerX = cursor.x / width - .5;
  pointerY = cursor.y / height - .5;
  cursor.active = true;
}

function release() {
  cursor.active = false;
  pointerX = pointerY = 0;
}

hero.addEventListener('pointermove', track);
hero.addEventListener('pointerleave', release);
hero.addEventListener('pointercancel', release);
hero.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') release(); });
hero.addEventListener('pointerdown', event => {
  if (paused || event.button !== 0 || event.target.closest('button,a')) return;
  track(event);
  ripples.push({x: cursor.x, y: cursor.y, start: seconds});
  if (ripples.length > 3) ripples.shift();
});

// Reuse one output point rather than allocating an array for every dot.
function displacement(x, y) {
  point.x = x;
  point.y = y;
  if (!cursor.strength && !ripples.length) return point;
  let dx = x - cursor.x;
  let dy = y - cursor.y;
  const falloff = 1 - (dx*dx + dy*dy) / cursor.reach2;
  if (falloff > 0) {
    const force = cursor.strength * falloff * falloff;
    point.x += force * (dx * .76 - dy * .36);
    point.y += force * (dy * .76 + dx * .36);
  }
  for (const ripple of ripples) {
    dx = x - ripple.x;
    dy = y - ripple.y;
    const d2 = dx*dx + dy*dy;
    if (d2 < ripple.inner2 || d2 > ripple.outer2) continue;
    const distance = Math.sqrt(d2) || 1;
    const phase = (distance - ripple.radius) / 52;
    const push = 45 * Math.cos(phase * 2.5) * Math.exp(-phase * phase) * ripple.energy / distance;
    point.x += dx * push;
    point.y += dy * push;
  }
  return point;
}

function drawRings() {
  for (const ripple of ripples) {
    ctx.strokeStyle = '#5487ff';
    ctx.globalAlpha = .68 * ripple.energy;
    ctx.lineWidth = 1 + ripple.energy;
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI*2);
    ctx.stroke();
    ctx.strokeStyle = '#9260ff';
    ctx.setLineDash([1, 9]);
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, ripple.radius * .82, 0, Math.PI*2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  // Bound raster work on large or high-DPI displays without changing layout.
  const scale = Math.min(devicePixelRatio, 2, Math.sqrt(2400000 / (width * height)));
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.lineCap = 'round';
  cursor.reach2 = Math.min(205, width * .32) ** 2;
  gradient = ctx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0,'#1967ff');
  gradient.addColorStop(.19,'#559dff');
  gradient.addColorStop(.43,'#a6c6ff');
  gradient.addColorStop(.63,'#9492ff');
  gradient.addColorStop(.85,'#7753ff');
  gradient.addColorStop(1,'#377bff');
  const small = width < 780;
  step = Math.max(small ? 6.2 : 7.5, width / 245);
  const count = small ? 33 : 48;
  rows = Array.from({length:count}, (_,i) => {
    const z = i / (count - 1);
    return {z, layer: 2*z-1, size: ((small ? .62 : .78) + z * .7) * 1.8,
      opacity: .08 + .67*Math.sin(Math.PI*z)**1.4};
  });
  // Repeat the same arrangement on resize.
  let seed = 447;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const palette = ['#427cff','#007aff','#704bff','#86aeff','#19baff'];
  flecks = Array.from({length: Math.min(720, width * height / 2100)}, () => {
    const u = random(), v = random();
    const distance = Math.hypot((u-.5)*2, (v-.42)*1.92);
    return {
      x: u*width, y: v*height, angle: random()*6.28,
      size: 0.55 + 2.55 * random()**3, phase: random()*6.28,
      hue: palette[Math.floor(random()*5)],
      opacity: Math.min(1, (distance-(small ? .7 : .57))*3.6)
    };
  }).filter(f => f.opacity > 0);
  draw();
}

function draw() {
  const t = seconds * .47;
  while (ripples.length && seconds - ripples[0].start > 1.65) ripples.shift();
  for (const ripple of ripples) {
    const age = (seconds - ripple.start) / 1.65;
    ripple.radius = Math.min(690,width) * (1 - (1-age)**1.65);
    ripple.inner2 = Math.max(0, ripple.radius - 130)**2;
    ripple.outer2 = (ripple.radius + 130)**2;
    ripple.energy = (1-age)**2;
  }
  const small = width < 780;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = gradient;
  const lift = small ? .13 : .38;
  for (const {z,layer,size,opacity} of rows) {
    const wave = .53*Math.sin(t*.63+z*4);
    ctx.globalAlpha = opacity;
    for (let i = -10; i <= width / step + 10; i++) {
      const x = i*step + 33*Math.sin(3*z+t*.42+i*step/width*5) + driftX*layer*12;
      const u = x / width;
      const edge = Math.min(1, Math.abs((u-.5)*2));
      const coast = Math.sin(edge*Math.PI*.5);
      const y = (small ? .93 : .91) - coast*coast*coast*lift
        + (.044+.046*edge)*Math.sin(12*u + 3.5*z + t + wave)
        + .045*Math.sin(8*u - 4*z - t*.7)
        + layer*(.078+(small ? .015 : .085)*edge) + .028*Math.sin(21*u+z*5+t*.55)
        + .018*driftY*layer;
      const p = displacement(x, y*height);
      if (p.y > height+2 || p.x < -2 || p.x > width+2) continue;
      ctx.fillRect(p.x - size/2, p.y - size/2, size, size);
    }
  }
  for (const f of flecks) {
    const angle = f.angle + .6*Math.sin(t+f.phase);
    const {x,y} = displacement(
      f.x + 18*Math.sin(t*.7 + f.phase) + driftX*f.size*24,
      f.y + 16*Math.cos(t*.85 + f.angle) + driftY*f.size*24
    );
    ctx.strokeStyle = f.hue;
    ctx.globalAlpha = f.opacity*(.42 + .26*Math.cos(f.angle+t) + f.size*.08);
    ctx.lineWidth = f.size*(small ? .76 : 1);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x+f.size*1.55*Math.cos(angle), y+f.size*1.55*Math.sin(angle));
    ctx.stroke();
  }
  drawRings();
}

function tick(now) {
  if (now-previous >= 1000/30-1) {
    seconds += Math.min(60,now-previous)/1000;
    previous = now;
    driftX += (pointerX-driftX)*.07;
    driftY += (pointerY-driftY)*.07;
    cursor.strength += ((cursor.active ? 1 : 0) - cursor.strength) * .25;
    if (cursor.strength < .001) cursor.strength = 0;
    draw();
  }
  frame = requestAnimationFrame(tick);
}

function sync() {
  cancelAnimationFrame(frame);
  if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
  control.classList.toggle('paused',paused);
  control.setAttribute('aria-label',paused ? '播放动画' : '暂停动画');
}
control.hidden = false;
control.onclick = () => { paused = !paused; sync(); };
reduce.onchange = () => { paused = reduce.matches; sync(); };
document.addEventListener('visibilitychange',sync);
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
