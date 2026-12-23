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
  context.fillStyle = '#11191c';
  context.fillRect(0, 0, width, height);

  context.strokeStyle = 'rgba(147, 177, 163, 0.055)';
  context.lineWidth = 1;
  const gridSize = 32;
  for (let x = 0; x < width; x += gridSize) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }
}

function drawConduits() {
  const { width, height, time } = scene;
  const centerX = width * 0.5;
  const centerY = height * 0.51;
  const radius = Math.min(width * 0.29, height * 0.37);
  const colors = ['#62d9d4', '#c8f169', '#ff9a5c', '#62d9d4'];

  for (let lane = 0; lane < 4; lane += 1) {
    const angle = -Math.PI / 2 + lane * Math.PI / 2;
    const startX = centerX + Math.cos(angle) * radius * 0.66;
    const startY = centerY + Math.sin(angle) * radius * 0.66;
    const endX = centerX + Math.cos(angle) * radius * 1.42;
    const endY = centerY + Math.sin(angle) * radius * 1.42;

    context.beginPath();
    context.moveTo(startX, startY);
    context.lineTo(endX, endY);
    context.strokeStyle = 'rgba(123, 151, 145, 0.24)';
    context.lineWidth = 14;
    context.lineCap = 'square';
    context.stroke();
    context.beginPath();
    context.moveTo(startX, startY);
    context.lineTo(endX, endY);
    context.strokeStyle = 'rgba(138, 176, 163, 0.2)';
    context.lineWidth = 1;
    context.stroke();

    for (let segment = 0; segment < 4; segment += 1) {
      const progress = 0.79 + segment * 0.065;
      const x = centerX + Math.cos(angle) * radius * progress;
      const y = centerY + Math.sin(angle) * radius * progress;
      context.fillStyle = segment === 0 ? '#39494a' : 'rgba(105, 127, 123, 0.25)';
      context.fillRect(x - 2, y - 2, 4, 4);
    }

    const flow = (time * 0.00016 + lane * 0.24) % 1;
    const particleX = startX + (endX - startX) * flow;
    const particleY = startY + (endY - startY) * flow;
    context.beginPath();
    context.arc(particleX, particleY, 2.5, 0, Math.PI * 2);
    context.fillStyle = colors[lane];
    context.shadowColor = colors[lane];
    context.shadowBlur = 12;
    context.fill();
    context.shadowBlur = 0;
  }
}

function drawCore() {
  const { width, height, time } = scene;
  const centerX = width * 0.5;
  const centerY = height * 0.51;
  const radius = Math.min(width * 0.17, height * 0.22);
  const pulse = 1 + Math.sin(time * 0.0015) * 0.035;

  const glow = context.createRadialGradient(centerX, centerY, radius * 0.25, centerX, centerY, radius * 1.85);
  glow.addColorStop(0, 'rgba(98, 217, 212, 0.18)');
  glow.addColorStop(0.55, 'rgba(80, 196, 179, 0.045)');
  glow.addColorStop(1, 'rgba(80, 196, 179, 0)');
  context.fillStyle = glow;
  context.fillRect(centerX - radius * 2, centerY - radius * 2, radius * 4, radius * 4);

  context.save();
  context.translate(centerX, centerY);
  context.rotate(time * 0.00012);
  context.strokeStyle = 'rgba(200, 241, 105, 0.58)';
  context.lineWidth = 1;
  context.setLineDash([5, 8]);
  context.beginPath();
  context.arc(0, 0, radius * 1.3 * pulse, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);
  context.restore();

  context.beginPath();
  context.arc(centerX, centerY, radius * pulse, 0, Math.PI * 2);
  context.fillStyle = '#182729';
  context.fill();
  context.strokeStyle = 'rgba(98, 217, 212, 0.75)';
  context.lineWidth = 2;
  context.shadowColor = '#62d9d4';
  context.shadowBlur = 20;
  context.stroke();
  context.shadowBlur = 0;

  const coreGlow = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 0.72);
  coreGlow.addColorStop(0, 'rgba(200, 241, 105, 0.75)');
  coreGlow.addColorStop(0.25, 'rgba(98, 217, 212, 0.38)');
  coreGlow.addColorStop(1, 'rgba(98, 217, 212, 0)');
  context.beginPath();
  context.arc(centerX, centerY, radius * 0.68, 0, Math.PI * 2);
  context.fillStyle = coreGlow;
  context.fill();

  context.fillStyle = '#e4f2dc';
  context.font = '500 9px monospace';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('A—07', centerX, centerY);
}

function drawParticles(deltaSeconds) {
  const { width, height, particles } = scene;
  for (const particle of particles) {
    particle.position = (particle.position + particle.speed * deltaSeconds) % 1;
    const x = particle.position * width;
    const y = ((particle.lane * 0.23 + particle.position * 0.37) % 1) * height;
    context.globalAlpha = 0.2 + (1 - particle.position) * 0.42;
    context.fillStyle = particle.lane % 2 === 0 ? '#62d9d4' : '#c8f169';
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
  drawParticles(deltaSeconds);
  drawConduits();
  drawCore();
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