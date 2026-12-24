'use strict';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = 800;
const H = 600;

// ── Input ─────────────────────────────────────────────────────────────────────
const keys = {};
const justPressed = {};

window.addEventListener('keydown', e => {
  if (!keys[e.code]) justPressed[e.code] = true;
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
    e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function pressed(code) {
  const val = justPressed[code];
  justPressed[code] = false;
  return val;
}

// ── Utils ─────────────────────────────────────────────────────────────────────
const wrap  = (v, max) => ((v % max) + max) % max;
const dist  = (a, b)   => Math.hypot(a.x - b.x, a.y - b.y);
const rand  = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));

// ── Bullet ────────────────────────────────────────────────────────────────────
class Bullet {
  constructor(x, y, angle, enemy = false) {
    this.x = x;
    this.y = y;
    this.enemy = enemy;
    const SPEED = enemy ? 220 : 520;
    this.vx = Math.cos(angle) * SPEED;
    this.vy = Math.sin(angle) * SPEED;
    this.ttl = enemy ? 3 : 1.1;
    this.radius = enemy ? 3 : 2;
    this.dead = false;
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    ctx.save();
    if (this.enemy) {
      ctx.fillStyle = '#ff7043';
      ctx.shadowColor = '#ff7043';
      ctx.shadowBlur = 8;
    } else {
      ctx.fillStyle = '#fff';
    }
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ── Asteroid ──────────────────────────────────────────────────────────────────
const RADII  = [0, 16, 30, 50];   // por tamaño 1, 2, 3
const SPEEDS = [0, 85, 55, 32];   // velocidad base por tamaño
const POINTS = [0, 100, 50, 20];  // puntos por tamaño

class Asteroid {
  constructor(x, y, size = 3) {
    this.x    = x;
    this.y    = y;
    this.size = size;
    this.radius = RADII[size];
    this.dead = false;

    const angle = rand(0, Math.PI * 2);
    const speed = SPEEDS[size] + rand(-15, 15);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.rotSpeed = rand(-1.2, 1.2);
    this.rot = rand(0, Math.PI * 2);
    this.shootCooldown = size === 3 ? rand(2.5, 5.5) : Infinity;

    // Polígono irregular
    const n = randInt(8, 13);
    this.verts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = this.radius * rand(0.6, 1.0);
      this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  update(dt) {
    this.x   = wrap(this.x + this.vx * dt, W);
    this.y   = wrap(this.y + this.vy * dt, H);
    this.rot += this.rotSpeed * dt;
  }

  split() {
    if (this.size <= 1) return [];
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth   = 1.5;
    ctx.lineJoin    = 'round';
    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++)
      ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

// ── Estrella fugaz ────────────────────────────────────────────────────────────
class ShootingStar {
  constructor() {
    const edge = randInt(0, 3);
    if (edge === 0) { this.x = 0; this.y = rand(0, H); }
    else if (edge === 1) { this.x = W; this.y = rand(0, H); }
    else if (edge === 2) { this.x = rand(0, W); this.y = 0; }
    else { this.x = rand(0, W); this.y = H; }

    const targetX = rand(W * 0.2, W * 0.8);
    const targetY = rand(H * 0.2, H * 0.8);
    const angle = Math.atan2(targetY - this.y, targetX - this.x) + rand(-0.35, 0.35);
    const speed = rand(220, 320);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;

    this.radius = 20;
    this.ttl = 4.5;
    this.dead = false;
    this.points = 150;
    this.rot = rand(0, Math.PI * 2);
    this.rotSpeed = rand(-2.5, 2.5);
    this.pulse = rand(0, Math.PI * 2);
    this.shootCooldown = rand(1.5, 3);

    const n = randInt(9, 12);
    this.verts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = this.radius * rand(0.65, 1.0);
      this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.rot += this.rotSpeed * dt;
    this.ttl -= dt;
    this.pulse += dt * 8;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const blink = 0.55 + 0.45 * (Math.sin(this.pulse) * 0.5 + 0.5);
    const glow = 10 + 14 * (Math.sin(this.pulse) * 0.5 + 0.5);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = `rgba(87, 255, 138, ${blink.toFixed(2)})`;
    ctx.fillStyle = `rgba(87, 255, 138, ${blink.toFixed(2)})`;
    ctx.lineWidth = 1.8;
    ctx.lineJoin = 'round';
    ctx.shadowColor = '#57ff8a';
    ctx.shadowBlur = glow;

    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++) ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();
    ctx.stroke();

    // Sólidos en las orillas
    for (const [vx, vy] of this.verts) {
      ctx.beginPath();
      ctx.arc(vx, vy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

// ── Skins ─────────────────────────────────────────────────────────────────────
const SKINS = [
  {
    id: 'classic',
    name: 'CLÁSICA',
    stroke: '#fff',
    flame: 'rgba(255, 130, 0, 0.85)',
    points: [[20, 0], [-12, -9], [-7, 0], [-12, 9]],
  },
  {
    id: 'dart',
    name: 'CAZA',
    stroke: '#5de6ff',
    fill: 'rgba(93, 230, 255, 0.12)',
    flame: 'rgba(93, 230, 255, 0.9)',
    glow: '#5de6ff',
    points: [[20, 0], [2, -4], [-12, -10], [-7, 0], [-12, 10], [2, 4]],
  },
  {
    id: 'delta',
    name: 'DELTA',
    stroke: '#ff6ec7',
    fill: 'rgba(255, 110, 199, 0.12)',
    flame: 'rgba(255, 110, 199, 0.9)',
    glow: '#ff6ec7',
    detail: [[10, 0], [-3, 0]],
    points: [[19, 0], [-11, -10.5], [-6, -3.5], [-6, 3.5], [-11, 10.5]],
  },
  {
    id: 'viper',
    name: 'VIPER',
    stroke: '#57ff8a',
    flame: 'rgba(170, 255, 110, 0.9)',
    glow: '#57ff8a',
    flameX: -11,
    points: [
      [20, 0], [4, -4], [-4, -10], [-11, -10], [-6, -3],
      [-10, 0], [-6, 3], [-11, 10], [-4, 10], [4, 4],
    ],
  },
  {
    id: 'shadow',
    name: 'SOMBRA',
    stroke: '#ffc978',
    fill: 'rgba(255, 201, 120, 0.14)',
    flame: 'rgba(255, 240, 180, 0.9)',
    glow: '#ffb84d',
    points: [[20, 0], [-2, -10], [-12, -6], [-8, 0], [-12, 6], [-2, 10]],
  },
];

const SKIN_STORAGE_KEY = 'asteroids.skin';

function loadSkinIndex() {
  try {
    const id = localStorage.getItem(SKIN_STORAGE_KEY);
    const index = SKINS.findIndex(s => s.id === id);
    return index === -1 ? 0 : index;
  } catch {
    return 0;
  }
}

function saveSkinIndex() {
  try {
    localStorage.setItem(SKIN_STORAGE_KEY, SKINS[skinIndex].id);
  } catch {}
}

function drawShipShape(skin, thrusting = false, lineWidth = 1.5) {
  ctx.save();
  ctx.strokeStyle = skin.stroke;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  if (skin.glow) {
    ctx.shadowColor = skin.glow;
    ctx.shadowBlur = 6;
  }

  ctx.beginPath();
  ctx.moveTo(skin.points[0][0], skin.points[0][1]);
  for (let i = 1; i < skin.points.length; i++)
    ctx.lineTo(skin.points[i][0], skin.points[i][1]);
  ctx.closePath();
  if (skin.fill) {
    ctx.fillStyle = skin.fill;
    ctx.fill();
  }
  ctx.stroke();

  if (skin.detail) {
    ctx.beginPath();
    ctx.moveTo(skin.detail[0][0], skin.detail[0][1]);
    for (let i = 1; i < skin.detail.length; i++)
      ctx.lineTo(skin.detail[i][0], skin.detail[i][1]);
    ctx.stroke();
  }

  if (thrusting && Math.random() > 0.35) {
    const flameX = skin.flameX ?? -8;
    ctx.strokeStyle = skin.flame;
    ctx.shadowColor = skin.flame;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(flameX, -4);
    ctx.lineTo(flameX - rand(6, 14), 0);
    ctx.lineTo(flameX, 4);
    ctx.stroke();
  }

  ctx.restore();
}

// ── Ship ──────────────────────────────────────────────────────────────────────
const SHIELD_DURATION = 6;
const SHIELD_RADIUS   = 22;

class Ship {
  constructor() { this.reset(); }

  get hasShield() { return this.shieldTimer > 0; }

  reset() {
    this.x      = W / 2;
    this.y      = H / 2;
    this.angle  = -Math.PI / 2;
    this.vx     = 0;
    this.vy     = 0;
    this.radius = 12;
    this.thrusting     = false;
    this.invincible    = 3;
    this.shootCooldown = 0;
    this.speedBoost    = 0;
    this.tripleShot    = 0;
    this.shieldTimer   = 0;
    this.shieldPulse   = 0;
    this.dead          = false;
  }

  update(dt) {
    if (this.dead) return;
    if (this.invincible    > 0) this.invincible    -= dt;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.speedBoost    > 0) this.speedBoost    -= dt;
    if (this.tripleShot    > 0) this.tripleShot    -= dt;
    if (this.shieldTimer   > 0) this.shieldTimer   -= dt;
    this.shieldPulse += dt * 6;

    const ROT    = 3.5;   // rad/s
    const THRUST = 260 * (this.speedBoost > 0 ? 2 : 1);  // px/s²
    const DRAG   = 0.987;

    if (keys['ArrowLeft'])  this.angle -= ROT * dt;
    if (keys['ArrowRight']) this.angle += ROT * dt;

    this.thrusting = !!keys['ArrowUp'];
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * THRUST * dt;
      this.vy += Math.sin(this.angle) * THRUST * dt;
    }

    this.vx *= DRAG;
    this.vy *= DRAG;
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
  }

  tryShoot() {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = 0.2;
    const NOSE = 21;
    const ox = this.x + Math.cos(this.angle) * NOSE;
    const oy = this.y + Math.sin(this.angle) * NOSE;
    if (this.tripleShot <= 0) return [new Bullet(ox, oy, this.angle)];

    const SPACING = 10;
    const px = -Math.sin(this.angle);
    const py =  Math.cos(this.angle);
    return [-SPACING, 0, SPACING].map(
      offset => new Bullet(ox + px * offset, oy + py * offset, this.angle)
    );
  }

  draw() {
    if (this.dead) return;
    // Parpadeo durante invencibilidad de reaparición
    if (this.invincible > 0 && Math.floor(this.invincible * 8) % 2 === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    drawShipShape(SKINS[skinIndex], this.thrusting);
    ctx.restore();

    if (this.hasShield) {
      const alpha = 0.55 + 0.25 * Math.sin(this.shieldPulse);
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.strokeStyle = `rgba(110, 220, 255, ${alpha.toFixed(2)})`;
      ctx.fillStyle = 'rgba(110, 220, 255, 0.08)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#6edcff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, SHIELD_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

// ── Partículas (explosión) ────────────────────────────────────────────────────
class Particle {
  constructor(x, y) {
    this.x  = x;
    this.y  = y;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(30, 130);
    this.vx   = Math.cos(angle) * speed;
    this.vy   = Math.sin(angle) * speed;
    this.life = rand(0.4, 1.1);
    this.ttl  = this.life;
    this.dead = false;
  }

  update(dt) {
    this.x  += this.vx * dt;
    this.y  += this.vy * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const alpha = this.ttl / this.life;
    ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05);
    ctx.stroke();
  }
}

// ── Power-up ──────────────────────────────────────────────────────────────────
const POWERUP_TTL = 9;
const POWERUP_STYLES = {
  speed:  { color: '#ffdc50', label: 'V' },
  triple: { color: '#5adcff', label: 'T' },
  shield: { color: '#6edcff', label: 'E', glow: '#6edcff' },
};

class PowerUp {
  constructor(x, y, type = 'speed') {
    this.x = x;
    this.y = y;
    this.type = type;
    this.radius = 12;
    this.ttl = POWERUP_TTL;
    this.dead = false;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(15, 35);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.pulse = rand(0, Math.PI * 2);
  }

  update(dt) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    this.pulse += dt * 4;
    if (this.ttl <= 0) this.dead = true;
  }

  draw() {
    const alpha = this.ttl < 2 ? Math.max(0.2, this.ttl / 2) : 1;
    const r = this.radius + Math.sin(this.pulse) * 1.5;
    const { color, label, glow } = POWERUP_STYLES[this.type];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(this.x, this.y);
    if (glow) {
      ctx.shadowColor = glow;
      ctx.shadowBlur = 8;
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1);
    ctx.restore();
  }
}

// ── Estado del juego ──────────────────────────────────────────────────────────
let ship, bullets, asteroids, particles, powerUps, shootingStars;
let score, lives, level;
let state;      // 'playing' | 'dead' | 'gameover'
let deadTimer;
let shootingStarTimer;
let skinIndex = loadSkinIndex();
let skinNoticeTimer = 0;

function spawnAsteroids(count) {
  const SAFE_DIST = 130;
  for (let i = 0; i < count; i++) {
    let x, y;
    do {
      x = rand(0, W);
      y = rand(0, H);
    } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);
    asteroids.push(new Asteroid(x, y, 3));
  }
}

function resetShootingStarTimer() {
  shootingStarTimer = rand(8, 14);
}

function spawnShootingStar() {
  if (shootingStars.length > 0) return;
  shootingStars.push(new ShootingStar());
  resetShootingStarTimer();
}

const MAX_ENEMY_BULLETS = 6;

function updateEnemyShots(dt) {
  let enemyCount = bullets.filter(b => b.enemy).length;
  const shooters = asteroids.filter(a => a.size === 3).concat(shootingStars);
  for (const s of shooters) {
    s.shootCooldown -= dt;
    if (s.shootCooldown > 0) continue;
    s.shootCooldown = s instanceof Asteroid ? rand(3, 6) : rand(1.5, 3);
    if (enemyCount >= MAX_ENEMY_BULLETS) continue;

    const angle = Math.atan2(ship.y - s.y, ship.x - s.x) + rand(-0.2, 0.2);
    const ox = s.x + Math.cos(angle) * (s.radius + 4);
    const oy = s.y + Math.sin(angle) * (s.radius + 4);
    bullets.push(new Bullet(ox, oy, angle, true));
    enemyCount++;
  }
}

function initGame() {
  ship         = new Ship();
  bullets      = [];
  asteroids    = [];
  particles    = [];
  powerUps     = [];
  shootingStars = [];
  score  = 0;
  lives  = 3;
  level  = 1;
  state  = 'playing';
  spawnAsteroids(4);
  resetShootingStarTimer();
}

function nextLevel() {
  level++;
  bullets       = [];
  particles     = [];
  powerUps      = [];
  shootingStars = [];
  ship.reset();
  spawnAsteroids(3 + level);
  resetShootingStarTimer();
}

function explode(x, y, count = 8) {
  for (let i = 0; i < count; i++) particles.push(new Particle(x, y));
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  lives--;
  if (lives <= 0) {
    state = 'gameover';
  } else {
    state     = 'dead';
    deadTimer = 2;
  }
}

// ── Update ────────────────────────────────────────────────────────────────────
function updateSkinSelection(dt) {
  if (skinNoticeTimer > 0) skinNoticeTimer -= dt;
  if (!pressed('KeyS')) return;
  skinIndex = (skinIndex + 1) % SKINS.length;
  skinNoticeTimer = 1.8;
  saveSkinIndex();
}

function update(dt) {
  updateSkinSelection(dt);

  if (state === 'gameover') {
    if (pressed('Space')) initGame();
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    return;
  }

  if (state === 'dead') {
    deadTimer -= dt;
    particles.forEach(p => p.update(dt));
    particles = particles.filter(p => !p.dead);
    asteroids.forEach(a => a.update(dt));
    if (deadTimer <= 0) { state = 'playing'; ship.reset(); }
    return;
  }

  // Disparar
  if (pressed('Space')) {
    bullets.push(...ship.tryShoot());
  }

  shootingStarTimer -= dt;
  if (shootingStarTimer <= 0 && shootingStars.length === 0) spawnShootingStar();

  ship.update(dt);
  bullets.forEach(b => b.update(dt));
  asteroids.forEach(a => a.update(dt));
  particles.forEach(p => p.update(dt));
  powerUps.forEach(p => p.update(dt));
  shootingStars.forEach(s => s.update(dt));
  updateEnemyShots(dt);

  bullets       = bullets.filter(b => !b.dead);
  particles     = particles.filter(p => !p.dead);
  powerUps      = powerUps.filter(p => !p.dead);
  shootingStars = shootingStars.filter(s => !s.dead);

  // Nave recoge power-up
  if (!ship.dead) {
    for (const p of powerUps) {
      if (!p.dead && dist(ship, p) < ship.radius + p.radius) {
        p.dead = true;
        if (p.type === 'speed') ship.speedBoost = 5;
        else if (p.type === 'triple') ship.tripleShot = 5;
        else if (p.type === 'shield') ship.shieldTimer = SHIELD_DURATION;
      }
    }
    powerUps = powerUps.filter(p => !p.dead);
  }

  // Bala vs asteroide
  const newAsteroids = [];
  for (const b of bullets) {
    for (const a of asteroids) {
      if (!a.dead && !b.dead && !b.enemy && dist(b, a) < a.radius) {
        b.dead = true;
        a.dead = true;
        score += POINTS[a.size];
        explode(a.x, a.y, a.size * 5);
        if (Math.random() < (a.size >= 2 ? 0.2 : 0.1)) {
          const type = ['speed', 'triple', 'shield'][randInt(0, 2)];
          powerUps.push(new PowerUp(a.x, a.y, type));
        }
        newAsteroids.push(...a.split());
      }
    }
  }
  asteroids = asteroids.filter(a => !a.dead).concat(newAsteroids);
  bullets   = bullets.filter(b => !b.dead);

  // Bala vs estrella fugaz
  for (const b of bullets) {
    for (const s of shootingStars) {
      if (!s.dead && !b.dead && !b.enemy && dist(b, s) < s.radius) {
        b.dead = true;
        s.dead = true;
        score += s.points;
        explode(s.x, s.y, 10);
      }
    }
  }
  shootingStars = shootingStars.filter(s => !s.dead);
  bullets = bullets.filter(b => !b.dead);

  // Proyectiles enemigos vs nave (el escudo los absorbe)
  if (ship.invincible <= 0) {
    const hitRadius = ship.hasShield ? SHIELD_RADIUS : ship.radius;
    for (const b of bullets) {
      if (!b.enemy || b.dead || dist(b, ship) >= hitRadius + b.radius) continue;
      b.dead = true;
      if (ship.hasShield) explode(b.x, b.y, 4);
      else { killShip(); break; }
    }
    bullets = bullets.filter(b => !b.dead);
  }

  // Nave vs asteroide / estrella fugaz
  if (ship.invincible <= 0 && !ship.hasShield) {
    for (const a of asteroids) {
      if (dist(ship, a) < ship.radius + a.radius * 0.82) {
        killShip();
        break;
      }
    }
    if (state === 'playing') {
      for (const s of shootingStars) {
        if (!s.dead && dist(ship, s) < ship.radius + s.radius * 0.82) {
          killShip();
          break;
        }
      }
    }
  }

  // Nivel completado
  if (asteroids.length === 0) nextLevel();
}

// ── Draw ──────────────────────────────────────────────────────────────────────
function drawLifeIcon(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  ctx.scale(0.45, 0.45);
  drawShipShape(SKINS[skinIndex], false, 2.6);
  ctx.restore();
}

function drawPowerBar(label, remaining, max, x, y, color, glow) {
  const ratio = Math.max(0, Math.min(1, remaining / max));
  const barW = 110;
  const barH = 7;
  const barX = x + 32;
  const barY = y - 7;

  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '12px monospace';
  ctx.fillStyle = color;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 6;
  ctx.fillText(label, x, y);

  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, barY, barW, barH);

  ctx.globalAlpha = 1;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 10;
  ctx.fillStyle = color;
  ctx.fillRect(barX + 1, barY + 1, (barW - 2) * ratio, barH - 2);
  ctx.restore();
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font = '15px monospace';

  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${score}`, 14, 26);

  ctx.textAlign = 'center';
  ctx.fillText(`NIVEL ${level}`, W / 2, 26);

  for (let i = 0; i < lives; i++)
    drawLifeIcon(W - 16 - i * 22, 18);

  let barY = 44;
  if (ship && ship.speedBoost > 0) {
    drawPowerBar('VEL', ship.speedBoost, 5, 14, barY, '#7dffcf', '#39ffb6');
    barY += 22;
  }
  if (ship && ship.tripleShot > 0) {
    drawPowerBar('T', ship.tripleShot, 5, 14, barY, '#5adcff', '#39c8ff');
    barY += 22;
  }
  if (ship && ship.hasShield)
    drawPowerBar('ESC', ship.shieldTimer, SHIELD_DURATION, 14, barY, '#6edcff', '#6edcff');

  const skin = SKINS[skinIndex];
  const active = skinNoticeTimer > 0;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '12px monospace';
  ctx.fillStyle = active ? skin.stroke : 'rgba(255, 255, 255, 0.5)';
  if (active) {
    ctx.shadowColor = skin.glow || skin.stroke;
    ctx.shadowBlur = 8;
  }
  ctx.fillText(`SKIN: ${skin.name}   [S] CAMBIAR`, 14, H - 14);
  ctx.restore();
}

function drawOverlay(title, sub) {
  ctx.textAlign   = 'center';
  ctx.fillStyle   = '#fff';
  ctx.font        = 'bold 46px monospace';
  ctx.fillText(title, W / 2, H / 2 - 18);
  ctx.font        = '18px monospace';
  ctx.fillStyle   = 'rgba(255,255,255,0.65)';
  ctx.fillText(sub, W / 2, H / 2 + 22);
}

function draw() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);

  particles.forEach(p => p.draw());
  asteroids.forEach(a => a.draw());
  shootingStars.forEach(s => s.draw());
  powerUps.forEach(p => p.draw());
  bullets.forEach(b => b.draw());
  ship.draw();

  drawHUD();

  if (state === 'gameover')
    drawOverlay('GAME OVER', `PUNTAJE: ${score}   —   ESPACIO PARA REINICIAR`);
}

// ── Loop principal ────────────────────────────────────────────────────────────
let lastTime = null;

function loop(ts) {
  const dt = lastTime === null ? 0 : Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

initGame();
requestAnimationFrame(loop);
