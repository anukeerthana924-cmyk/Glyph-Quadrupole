const canvas = document.querySelector('#game-canvas');
const context = canvas.getContext('2d');

const scene = {
  width: 0,
  height: 0,
  pixelRatio: 1,
  time: 0,
  particles: Array.from({ length: 44 }, (_, index) => ({
    position: (index * 0.61803398875) % 1,
    lane: index % 4,
    speed: 0.025 + ((index * 13) % 19) / 500,
    size: 1 + ((index * 7) % 3),
  })),
};

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  scene.width = bounds.width;
  scene.height = bounds.height;
  scene.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(scene.width * scene.pixelRatio);
  canvas.height = Math.round(scene.height * scene.pixelRatio);
  context.setTransform(scene.pixelRatio, 0, 0, scene.pixelRatio, 0, 0);
}

function drawBackground() {
  const { width, height } = scene;
  const horizon = height * 0.3;
  const sky = context.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#bd8552');
  sky.addColorStop(0.7, '#d7a96d');
  sky.addColorStop(1, '#e0bd7d');
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  const sunX = width * 0.79;
  const sunY = height * 0.13;
  const sunGlow = context.createRadialGradient(sunX, sunY, 2, sunX, sunY, height * 0.19);
  sunGlow.addColorStop(0, 'rgba(255, 232, 173, 0.44)');
  sunGlow.addColorStop(1, 'rgba(255, 222, 155, 0)');
  context.fillStyle = sunGlow;
  context.fillRect(sunX - height * 0.2, sunY - height * 0.2, height * 0.4, height * 0.4);
  context.beginPath();
  context.arc(sunX, sunY, Math.max(8, height * 0.027), 0, Math.PI * 2);
  context.fillStyle = 'rgba(255, 231, 173, 0.8)';
  context.fill();

  context.fillStyle = '#ba8657';
  context.beginPath();
  context.moveTo(0, horizon);
  context.quadraticCurveTo(width * 0.18, horizon - height * 0.08, width * 0.38, horizon);
  context.quadraticCurveTo(width * 0.62, horizon - height * 0.11, width, horizon - height * 0.01);
  context.lineTo(width, height * 0.39);
  context.lineTo(0, height * 0.39);
  context.closePath();
  context.fill();

  context.fillStyle = '#d1a26a';
  context.beginPath();
  context.moveTo(0, horizon + height * 0.035);
  context.quadraticCurveTo(width * 0.25, horizon - height * 0.015, width * 0.52, horizon + height * 0.04);
  context.quadraticCurveTo(width * 0.76, horizon + height * 0.08, width, horizon + height * 0.015);
  context.lineTo(width, height * 0.43);
  context.lineTo(0, height * 0.43);
  context.closePath();
  context.fill();

  const floor = context.createLinearGradient(0, horizon, 0, height);
  floor.addColorStop(0, '#c49760');
  floor.addColorStop(0.45, '#bd8a55');
  floor.addColorStop(1, '#8e6344');
  context.fillStyle = floor;
  context.fillRect(0, horizon, width, height - horizon);

  context.strokeStyle = 'rgba(91, 57, 37, 0.17)';
  context.lineWidth = 1;
  const centerX = width * 0.5;
  for (let ray = -7; ray <= 7; ray += 1) {
    context.beginPath();
    context.moveTo(centerX + ray * width * 0.008, horizon);
    context.lineTo(centerX + ray * width * 0.105, height);
    context.stroke();
  }
  const tileRows = [0.325, 0.365, 0.42, 0.5, 0.62, 0.8, 1];
  tileRows.forEach((row, rowIndex) => {
    const y = height * row;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
    const divisions = 5 + rowIndex * 2;
    for (let column = 0; column < divisions; column += 1) {
      const offset = rowIndex % 2 ? 0.5 : 0;
      const x = ((column + offset) / divisions) * width;
      context.beginPath();
      context.moveTo(x, height * tileRows[Math.max(0, rowIndex - 1)]);
      context.lineTo(x, y);
      context.stroke();
    }
  });

  context.fillStyle = 'rgba(93, 61, 40, 0.12)';
  for (let mark = 0; mark < 24; mark += 1) {
    const x = ((mark * 0.61803398875) % 1) * width;
    const y = height * (0.36 + ((mark * 0.397) % 0.62));
    context.fillRect(x, y, 1 + (mark % 3), 1);
  }
}

function drawPillar(x, baseY, pillarWidth, pillarHeight) {
  const capHeight = pillarHeight * 0.09;
  const shaftTop = baseY - pillarHeight + capHeight;
  const shaftBottom = baseY - capHeight;
  const halfWidth = pillarWidth * 0.5;

  context.fillStyle = 'rgba(69, 45, 31, 0.25)';
  context.beginPath();
  context.ellipse(x + pillarWidth * 0.16, baseY, pillarWidth * 0.72, pillarWidth * 0.15, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = '#80563b';
  context.fillRect(x - halfWidth * 1.22, baseY - capHeight * 0.48, pillarWidth * 1.44, capHeight * 0.48);
  context.fillStyle = '#d0a06a';
  context.beginPath();
  context.moveTo(x - halfWidth * 0.92, shaftBottom);
  context.lineTo(x - halfWidth * 0.78, shaftTop);
  context.lineTo(x + halfWidth * 0.78, shaftTop);
  context.lineTo(x + halfWidth * 0.92, shaftBottom);
  context.closePath();
  context.fill();
  context.fillStyle = 'rgba(255, 221, 159, 0.25)';
  context.beginPath();
  context.moveTo(x - halfWidth * 0.78, shaftTop);
  context.lineTo(x - halfWidth * 0.5, shaftTop);
  context.lineTo(x - halfWidth * 0.56, shaftBottom);
  context.lineTo(x - halfWidth * 0.92, shaftBottom);
  context.closePath();
  context.fill();
  context.fillStyle = 'rgba(101, 63, 39, 0.18)';
  context.beginPath();
  context.moveTo(x + halfWidth * 0.42, shaftTop);
  context.lineTo(x + halfWidth * 0.78, shaftTop);
  context.lineTo(x + halfWidth * 0.92, shaftBottom);
  context.lineTo(x + halfWidth * 0.42, shaftBottom);
  context.closePath();
  context.fill();

  context.fillStyle = '#e0b477';
  context.fillRect(x - halfWidth * 1.15, shaftTop - capHeight * 0.4, pillarWidth * 1.3, capHeight * 0.56);
  context.fillStyle = '#9b6b46';
  context.fillRect(x - halfWidth * 1.28, baseY - capHeight, pillarWidth * 1.56, capHeight * 0.43);
  context.fillStyle = '#d7ad76';
  context.fillRect(x - halfWidth * 1.44, baseY - capHeight * 0.58, pillarWidth * 1.88, capHeight * 0.58);
  context.fillStyle = '#775039';
  context.fillRect(x - halfWidth * 1.54, baseY - capHeight * 0.08, pillarWidth * 2.08, capHeight * 0.18);
  for (let groove = 0; groove < 3; groove += 1) {
    const grooveX = x - halfWidth * 0.4 + groove * halfWidth * 0.4;
    context.fillStyle = 'rgba(111, 73, 47, 0.17)';
    context.fillRect(grooveX, shaftTop + capHeight * 0.6, Math.max(1, pillarWidth * 0.018), shaftBottom - shaftTop - capHeight * 0.7);
  }
}

function drawObelisk(x, baseY, obeliskWidth, obeliskHeight, glyph, illuminated = false) {
  const tipY = baseY - obeliskHeight;
  const shoulderY = tipY + obeliskHeight * 0.12;
  const halfWidth = obeliskWidth * 0.5;

  context.fillStyle = 'rgba(72, 47, 31, 0.2)';
  context.beginPath();
  context.ellipse(x + obeliskWidth * 0.2, baseY, obeliskWidth * 1.05, obeliskWidth * 0.22, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = '#795238';
  context.fillRect(x - halfWidth * 1.1, baseY - obeliskHeight * 0.08, obeliskWidth * 2.2, obeliskHeight * 0.08);
  context.fillStyle = '#c99a63';
  context.beginPath();
  context.moveTo(x, tipY);
  context.lineTo(x + halfWidth, shoulderY);
  context.lineTo(x + halfWidth * 0.85, baseY);
  context.lineTo(x - halfWidth * 0.85, baseY);
  context.lineTo(x - halfWidth, shoulderY);
  context.closePath();
  context.fill();
  context.fillStyle = 'rgba(255, 220, 160, 0.28)';
  context.beginPath();
  context.moveTo(x, tipY);
  context.lineTo(x - halfWidth, shoulderY);
  context.lineTo(x - halfWidth * 0.85, baseY);
  context.lineTo(x - halfWidth * 0.08, baseY);
  context.lineTo(x - halfWidth * 0.06, shoulderY + obeliskHeight * 0.1);
  context.closePath();
  context.fill();
  context.fillStyle = 'rgba(96, 61, 39, 0.23)';
  context.beginPath();
  context.moveTo(x, tipY);
  context.lineTo(x + halfWidth, shoulderY);
  context.lineTo(x + halfWidth * 0.85, baseY);
  context.lineTo(x + halfWidth * 0.04, baseY);
  context.lineTo(x + halfWidth * 0.04, shoulderY + obeliskHeight * 0.1);
  context.closePath();
  context.fill();

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `${Math.max(9, obeliskWidth * 0.34)}px serif`;
  context.fillStyle = illuminated ? '#67ded1' : 'rgba(102, 65, 41, 0.7)';
  context.fillText(glyph, x, tipY + obeliskHeight * 0.56);
  context.strokeStyle = 'rgba(247, 212, 150, 0.4)';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(x - halfWidth * 0.38, tipY + obeliskHeight * 0.76);
  context.lineTo(x + halfWidth * 0.38, tipY + obeliskHeight * 0.76);
  context.stroke();
}

function drawTube(start, controlA, controlB, end, phase) {
  const { width, height, time } = scene;
  const scale = Math.max(0.62, Math.min(1, width / 700));
  const trace = () => {
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(controlA.x, controlA.y, controlB.x, controlB.y, end.x, end.y);
  };

  context.beginPath();
  trace();
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = 'rgba(72, 48, 34, 0.35)';
  context.lineWidth = 21 * scale;
  context.stroke();
  context.beginPath();
  trace();
  context.strokeStyle = '#805b3d';
  context.lineWidth = 15 * scale;
  context.stroke();
  context.beginPath();
  trace();
  context.strokeStyle = '#4f4437';
  context.lineWidth = 7 * scale;
  context.stroke();
  context.beginPath();
  trace();
  context.strokeStyle = 'rgba(225, 178, 113, 0.72)';
  context.lineWidth = 1.3 * scale;
  context.stroke();

  for (let collar = 1; collar <= 4; collar += 1) {
    const t = collar / 5;
    const inverse = 1 - t;
    const x = inverse ** 3 * start.x + 3 * inverse ** 2 * t * controlA.x + 3 * inverse * t ** 2 * controlB.x + t ** 3 * end.x;
    const y = inverse ** 3 * start.y + 3 * inverse ** 2 * t * controlA.y + 3 * inverse * t ** 2 * controlB.y + t ** 3 * end.y;
    context.beginPath();
    context.arc(x, y, 4 * scale, 0, Math.PI * 2);
    context.fillStyle = '#a87a4d';
    context.fill();
    context.beginPath();
    context.arc(x, y, 2.1 * scale, 0, Math.PI * 2);
    context.fillStyle = '#57483a';
    context.fill();
  }
  const flow = (time * 0.00011 + phase) % 1;
  const inverse = 1 - flow;
  const dotX = inverse ** 3 * start.x + 3 * inverse ** 2 * flow * controlA.x + 3 * inverse * flow ** 2 * controlB.x + flow ** 3 * end.x;
  const dotY = inverse ** 3 * start.y + 3 * inverse ** 2 * flow * controlA.y + 3 * inverse * flow ** 2 * controlB.y + flow ** 3 * end.y;
  context.beginPath();
  context.arc(dotX, dotY, 2.4 * scale, 0, Math.PI * 2);
  context.fillStyle = '#75e2d0';
  context.shadowColor = '#75e2d0';
  context.shadowBlur = 9;
  context.fill();
  context.shadowBlur = 0;
}

function drawCourt() {
  const { width, height, time } = scene;
  const centerX = width * 0.5;
  const centerY = height * 0.68;
  const radiusX = Math.min(width * 0.285, height * 0.43);
  const radiusY = height * 0.255;
  const scale = Math.max(0.65, Math.min(1, width / 700));
  const pulse = 1 + Math.sin(time * 0.0014) * 0.018;

  context.fillStyle = 'rgba(61, 42, 30, 0.28)';
  context.beginPath();
  context.ellipse(centerX + 5, centerY + 9, radiusX * 1.11, radiusY * 1.1, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = '#745039';
  context.beginPath();
  context.ellipse(centerX, centerY, radiusX * 1.1, radiusY * 1.09, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#ddb47a';
  context.lineWidth = 2 * scale;
  context.stroke();

  context.fillStyle = '#b9824f';
  context.beginPath();
  context.ellipse(centerX, centerY - radiusY * 0.06, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = 'rgba(255, 222, 160, 0.6)';
  context.lineWidth = 1.2 * scale;
  context.stroke();

  context.fillStyle = '#c89a63';
  context.beginPath();
  context.ellipse(centerX, centerY - radiusY * 0.08, radiusX * 0.82, radiusY * 0.79, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = 'rgba(105, 68, 42, 0.56)';
  context.lineWidth = 2 * scale;
  context.stroke();

  context.save();
  context.translate(centerX, centerY - radiusY * 0.08);
  context.scale(1, radiusY / radiusX);
  context.strokeStyle = 'rgba(92, 60, 39, 0.32)';
  context.lineWidth = 1.1 * scale;
  for (let ring = 1; ring <= 3; ring += 1) {
    context.beginPath();
    context.arc(0, 0, radiusX * (0.2 + ring * 0.15), 0, Math.PI * 2);
    context.stroke();
  }
  for (let spoke = 0; spoke < 16; spoke += 1) {
    const angle = (spoke / 16) * Math.PI * 2;
    context.beginPath();
    context.moveTo(Math.cos(angle) * radiusX * 0.68, Math.sin(angle) * radiusX * 0.68);
    context.lineTo(Math.cos(angle) * radiusX * 0.78, Math.sin(angle) * radiusX * 0.78);
    context.stroke();
  }
  context.restore();

  const pads = [
    { x: centerX, y: centerY - radiusY * 0.58, glyph: '△', color: '#67ded1' },
    { x: centerX + radiusX * 0.62, y: centerY - radiusY * 0.08, glyph: '◇', color: '#e4bd76' },
    { x: centerX, y: centerY + radiusY * 0.43, glyph: '⌖', color: '#67ded1' },
    { x: centerX - radiusX * 0.62, y: centerY - radiusY * 0.08, glyph: '✳', color: '#e4bd76' },
  ];
  pads.forEach((pad, index) => {
    const padRadius = 13 * scale;
    const padPulse = index === 0 ? pulse : 1;
    context.beginPath();
    context.ellipse(pad.x, pad.y + 2, padRadius * 1.2, padRadius * 0.78, 0, 0, Math.PI * 2);
    context.fillStyle = '#79563b';
    context.fill();
    context.beginPath();
    context.arc(pad.x, pad.y, padRadius * padPulse, 0, Math.PI * 2);
    context.fillStyle = '#775a3e';
    context.fill();
    context.strokeStyle = pad.color;
    context.lineWidth = 1.4 * scale;
    context.shadowColor = pad.color;
    context.shadowBlur = index === 0 ? 9 : 2;
    context.stroke();
    context.shadowBlur = 0;
    context.fillStyle = pad.color;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = `${Math.max(10, 14 * scale)}px serif`;
    context.fillText(pad.glyph, pad.x, pad.y + 0.5);
  });

  const coreRadius = 18 * scale;
  context.beginPath();
  context.arc(centerX, centerY - radiusY * 0.08, coreRadius, 0, Math.PI * 2);
  context.fillStyle = '#74523a';
  context.fill();
  context.strokeStyle = 'rgba(238, 199, 131, 0.75)';
  context.lineWidth = 1.5 * scale;
  context.stroke();
  context.beginPath();
  context.arc(centerX, centerY - radiusY * 0.08, coreRadius * 0.57, 0, Math.PI * 2);
  context.fillStyle = 'rgba(73, 183, 162, 0.56)';
  context.shadowColor = '#75e2d0';
  context.shadowBlur = 14;
  context.fill();
  context.shadowBlur = 0;
  context.fillStyle = '#f2d89e';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = `500 ${Math.max(7, 9 * scale)}px monospace`;
  context.fillText('GQ', centerX, centerY - radiusY * 0.08);
}

function drawParticles(deltaSeconds) {
  const { width, height, particles } = scene;
  for (const particle of particles) {
    particle.position = (particle.position + particle.speed * deltaSeconds) % 1;
    const x = particle.position * width;
    const y = ((particle.lane * 0.23 + particle.position * 0.37) % 1) * height;
    context.globalAlpha = 0.12 + (1 - particle.position) * 0.22;
    context.fillStyle = particle.lane % 2 === 0 ? '#f0d195' : '#75e2d0';
    context.fillRect(x, y, particle.size, particle.size);
  }
  context.globalAlpha = 1;
}

let previousFrame = 0;
function render(timestamp) {
  const deltaSeconds = previousFrame === 0 ? 0 : Math.min((timestamp - previousFrame) / 1000, 0.05);
  previousFrame = timestamp;
  scene.time = timestamp;

  drawBackground();
  drawPillar(scene.width * 0.29, scene.height * 0.43, scene.width * 0.038, scene.height * 0.2);
  drawPillar(scene.width * 0.71, scene.height * 0.43, scene.width * 0.038, scene.height * 0.2);
  drawObelisk(scene.width * 0.18, scene.height * 0.58, scene.width * 0.055, scene.height * 0.24, '◇');
  drawObelisk(scene.width * 0.82, scene.height * 0.58, scene.width * 0.055, scene.height * 0.24, '△', true);

  const centerX = scene.width * 0.5;
  const centerY = scene.height * 0.68;
  const routes = [
    { start: { x: centerX, y: centerY - scene.height * 0.15 }, a: { x: centerX - scene.width * 0.08, y: centerY - scene.height * 0.31 }, b: { x: scene.width * 0.25, y: scene.height * 0.4 }, end: { x: scene.width * 0.18, y: scene.height * 0.57 } },
    { start: { x: centerX + scene.width * 0.13, y: centerY - scene.height * 0.02 }, a: { x: scene.width * 0.76, y: centerY - scene.height * 0.11 }, b: { x: scene.width * 0.82, y: scene.height * 0.47 }, end: { x: scene.width * 0.82, y: scene.height * 0.57 } },
    { start: { x: centerX, y: centerY + scene.height * 0.1 }, a: { x: centerX + scene.width * 0.12, y: centerY + scene.height * 0.25 }, b: { x: scene.width * 0.74, y: scene.height * 0.85 }, end: { x: scene.width * 0.86, y: scene.height * 0.79 } },
    { start: { x: centerX - scene.width * 0.13, y: centerY - scene.height * 0.02 }, a: { x: scene.width * 0.24, y: centerY + scene.height * 0.06 }, b: { x: scene.width * 0.18, y: scene.height * 0.73 }, end: { x: scene.width * 0.1, y: scene.height * 0.77 } },
  ];
  routes.forEach((route, index) => drawTube(route.start, route.a, route.b, route.end, index * 0.23));
  drawCourt();
  drawPillar(scene.width * 0.075, scene.height * 0.88, scene.width * 0.105, scene.height * 0.49);
  drawPillar(scene.width * 0.925, scene.height * 0.88, scene.width * 0.105, scene.height * 0.49);
  drawObelisk(scene.width * 0.11, scene.height * 0.73, scene.width * 0.04, scene.height * 0.17, '✧', true);
  drawObelisk(scene.width * 0.89, scene.height * 0.73, scene.width * 0.04, scene.height * 0.17, '⌖');
  drawParticles(deltaSeconds);
  requestAnimationFrame(render);
}

const menuScreen = document.querySelector('#menu-screen');
const gameScreen = document.querySelector('#game-screen');
const activeLevel = document.querySelector('#active-level');
const levelNames = {
  1: 'MATCH THE GLYPHS',
  2: 'HOLD THE PATTERN',
};

function startLevel(level) {
  activeLevel.textContent = `LEVEL ${String(level).padStart(2, '0')} · ${levelNames[level]}`;
  menuScreen.hidden = true;
  gameScreen.hidden = false;
  resizeCanvas();
  gameScreen.querySelector('[data-menu-link]').focus();
}

function showMenu() {
  gameScreen.hidden = true;
  menuScreen.hidden = false;
  menuScreen.querySelector('[data-start-game]').focus();
}

document.querySelector('[data-start-game]').addEventListener('click', () => startLevel(1));
document.querySelectorAll('[data-level]').forEach((button) => {
  button.addEventListener('click', () => startLevel(Number(button.dataset.level)));
});
document.querySelectorAll('[data-menu-link]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showMenu();
  });
});

const resizeObserver = new ResizeObserver(resizeCanvas);
resizeObserver.observe(canvas);
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
requestAnimationFrame(render);