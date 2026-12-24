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
  ensurePlayerOnWalkableGround();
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

function drawObelisk(x, baseY, obeliskWidth, obeliskHeight, glyph, illuminated = false, activated = false) {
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
  context.fillStyle = illuminated || activated ? '#67ded1' : 'rgba(102, 65, 41, 0.7)';
  context.fillText(glyph, x, tipY + obeliskHeight * 0.56);
  context.strokeStyle = 'rgba(247, 212, 150, 0.4)';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(x - halfWidth * 0.38, tipY + obeliskHeight * 0.76);
  context.lineTo(x + halfWidth * 0.38, tipY + obeliskHeight * 0.76);
  context.stroke();
}

function drawTube(start, controlA, controlB, end, phase, activated = false, selected = false) {
  const { width, height, time } = scene;
  const scale = Math.max(0.62, Math.min(1, width / 700));
  const trace = () => {
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(controlA.x, controlA.y, controlB.x, controlB.y, end.x, end.y);
  };

  if (activated || selected) {
    context.beginPath();
    trace();
    context.strokeStyle = activated ? 'rgba(103, 222, 209, 0.38)' : 'rgba(255, 222, 160, 0.34)';
    context.lineWidth = 25 * scale;
    context.shadowColor = activated ? '#67ded1' : '#f0d195';
    context.shadowBlur = 12;
    context.stroke();
    context.shadowBlur = 0;
  }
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
  context.fillStyle = activated ? '#a4fff0' : '#75e2d0';
  context.shadowColor = activated ? '#a4fff0' : '#75e2d0';
  context.shadowBlur = activated ? 13 : 9;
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

function drawSelectionHalo(x, y, radius, active) {
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.strokeStyle = active ? 'rgba(103, 222, 209, 0.9)' : 'rgba(255, 222, 160, 0.9)';
  context.lineWidth = 1.5;
  context.setLineDash([3, 3]);
  context.stroke();
  context.setLineDash([]);
}

class CourtComponent {
  constructor(name) {
    this.name = name;
    this.selected = false;
    this.active = false;
  }

  hitTest() {
    return -1;
  }

  toggle() {
    this.active = !this.active;
    return `${this.name} ${this.active ? 'activated' : 'deactivated'}.`;
  }
}

class ObeliskComponent extends CourtComponent {
  constructor(name, x, baseY, width, height, glyph, illuminated = false) {
    super(name);
    this.x = x;
    this.baseY = baseY;
    this.width = width;
    this.height = height;
    this.glyph = glyph;
    this.illuminated = illuminated;
  }

  hitTest(x, y) {
    const centerX = this.x * scene.width;
    const baseY = this.baseY * scene.height;
    const centerY = baseY - this.height * scene.height * 0.52;
    const hitRadius = Math.max(14, this.width * scene.width * 1.15, this.height * scene.height * 0.2);
    return Math.hypot(x - centerX, y - centerY) <= hitRadius ? 0 : -1;
  }

  draw() {
    const x = this.x * scene.width;
    const baseY = this.baseY * scene.height;
    const obeliskWidth = this.width * scene.width;
    const obeliskHeight = this.height * scene.height;
    const centerY = baseY - obeliskHeight * 0.52;
    if (this.selected || this.active) {
      drawSelectionHalo(x, centerY, Math.max(13, obeliskWidth * 0.85), this.active);
    }
    drawObelisk(x, baseY, obeliskWidth, obeliskHeight, this.glyph, this.illuminated, this.active);
    if (this.active) {
      context.fillStyle = '#67ded1';
      context.font = '7px monospace';
      context.textAlign = 'center';
      context.fillText('ON', x, baseY + 9);
    }
  }
}

class FieldController extends CourtComponent {
  constructor() {
    super('Four-pole field controller');
    this.poles = Array.from({ length: 4 }, () => false);
  }

  positions() {
    const centerX = scene.width * 0.5;
    const centerY = scene.height * 0.68;
    const radiusX = Math.min(scene.width * 0.285, scene.height * 0.43);
    const radiusY = scene.height * 0.255;
    return [
      { x: centerX, y: centerY - radiusY * 0.72, label: 'N' },
      { x: centerX + radiusX * 0.77, y: centerY - radiusY * 0.04, label: 'E' },
      { x: centerX, y: centerY + radiusY * 0.62, label: 'S' },
      { x: centerX - radiusX * 0.77, y: centerY - radiusY * 0.04, label: 'W' },
    ];
  }

  hitTest(x, y) {
    const hitRadius = Math.max(13, scene.width * 0.025);
    return this.positions().findIndex((pole) => Math.hypot(x - pole.x, y - pole.y) <= hitRadius);
  }

  toggle(poleIndex) {
    this.poles[poleIndex] = !this.poles[poleIndex];
    const pole = this.positions()[poleIndex];
    const activeCount = this.poles.filter(Boolean).length;
    this.active = activeCount === this.poles.length;
    return `${this.name}: ${pole.label} pole ${this.poles[poleIndex] ? 'energized' : 'disconnected'} (${activeCount}/4 active).`;
  }

  draw() {
    const scale = Math.max(0.65, Math.min(1, scene.width / 700));
    this.positions().forEach((pole, index) => {
      const active = this.poles[index];
      const selected = this.selected && selectedComponentPart === index;
      const baseWidth = 16 * scale;
      const shaftHeight = 24 * scale;
      context.fillStyle = 'rgba(70, 47, 32, 0.28)';
      context.beginPath();
      context.ellipse(pole.x + 2, pole.y + 2, baseWidth * 0.9, baseWidth * 0.3, 0, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#76543a';
      context.fillRect(pole.x - baseWidth / 2, pole.y - 5 * scale, baseWidth, 6 * scale);
      context.fillStyle = '#d7ad76';
      context.fillRect(pole.x - baseWidth * 0.36, pole.y - 9 * scale, baseWidth * 0.72, 5 * scale);
      context.fillStyle = '#805a3b';
      context.fillRect(pole.x - 2.4 * scale, pole.y - shaftHeight, 4.8 * scale, shaftHeight - 8 * scale);
      context.fillStyle = active ? '#8df3df' : '#a87d51';
      context.shadowColor = active ? '#67ded1' : 'transparent';
      context.shadowBlur = active ? 12 : 0;
      context.beginPath();
      context.arc(pole.x, pole.y - shaftHeight, 3.2 * scale, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = active ? '#73e4d1' : '#ecd09a';
      context.font = `500 ${Math.max(6, 7 * scale)}px monospace`;
      context.textAlign = 'center';
      context.fillText(pole.label, pole.x, pole.y + 12 * scale);
      context.font = `500 ${Math.max(5, 6 * scale)}px monospace`;
      context.fillStyle = active ? '#73e4d1' : 'rgba(240, 209, 149, 0.72)';
      context.fillText(active ? 'ON' : 'OFF', pole.x, pole.y + 20 * scale);
      if (selected || active) {
        drawSelectionHalo(pole.x, pole.y - shaftHeight, 8 * scale, active);
      }
    });
  }
}

class QuadrupoleNetwork extends CourtComponent {
  constructor() {
    super('Two-node quadrupole network');
    this.nodes = [false, false];
    this.fieldPoles = [false, false, false, false];
  }

  updateField(poles) {
    this.fieldPoles = [...poles];
  }

  positions() {
    const centerX = scene.width * 0.5;
    const centerY = scene.height * 0.68 - scene.height * 0.02;
    const radiusX = Math.min(scene.width * 0.285, scene.height * 0.43);
    return [
      { x: centerX - radiusX * 0.29, y: centerY, label: 'N1' },
      { x: centerX + radiusX * 0.29, y: centerY, label: 'N2' },
    ];
  }

  hitTest(x, y) {
    const hitRadius = Math.max(14, scene.width * 0.025);
    return this.positions().findIndex((node) => Math.hypot(x - node.x, y - node.y) <= hitRadius);
  }

  toggle(nodeIndex) {
    this.nodes[nodeIndex] = !this.nodes[nodeIndex];
    this.active = this.nodes.every(Boolean);
    const label = nodeIndex === 0 ? 'Node one' : 'Node two';
    const connection = this.active ? ' Both nodes linked.' : '';
    return `${this.name}: ${label.toLowerCase()} ${this.nodes[nodeIndex] ? 'aligned' : 'disengaged'}.${connection}`;
  }

  draw() {
    const [first, second] = this.positions();
    const scale = Math.max(0.65, Math.min(1, scene.width / 700));
    const midpoint = (first.x + second.x) * 0.5;
    const fieldController = courtComponents.find((component) => component instanceof FieldController);
    if (fieldController && this.fieldPoles.some(Boolean)) {
      const fieldPoles = fieldController.positions();
      const centerY = (first.y + second.y) * 0.5;
      const fieldAxes = [
        { poleIndexes: [0, 2], targets: [{ x: midpoint, y: centerY }] },
        { poleIndexes: [3, 1], targets: [first, second] },
      ];

      fieldAxes.forEach(({ poleIndexes, targets }) => {
        const [startIndex, endIndex] = poleIndexes;
        const startActive = this.fieldPoles[startIndex];
        const endActive = this.fieldPoles[endIndex];
        if (!startActive && !endActive) {
          return;
        }

        const start = fieldPoles[startIndex];
        const end = fieldPoles[endIndex];
        const drawFieldLine = (pole, target, bend) => {
          context.beginPath();
          context.moveTo(pole.x, pole.y);
          context.quadraticCurveTo(midpoint + bend, centerY, target.x, target.y);
          context.strokeStyle = 'rgba(103, 222, 209, 0.74)';
          context.lineWidth = 2.2 * scale;
          context.shadowColor = '#67ded1';
          context.shadowBlur = 9;
          context.stroke();
          context.shadowBlur = 0;
        };

        if (startActive && endActive) {
          drawFieldLine(start, end, startIndex === 0 ? -12 * scale : 0);
        } else if (startActive) {
          drawFieldLine(start, targets[0], startIndex === 0 ? -12 * scale : 0);
        } else {
          drawFieldLine(end, targets[targets.length - 1], endIndex === 2 ? 12 * scale : 0);
        }
      });
    }

    context.beginPath();
    context.moveTo(first.x, first.y);
    context.bezierCurveTo(midpoint - 8 * scale, first.y - 9 * scale, midpoint + 8 * scale, second.y + 9 * scale, second.x, second.y);
    context.strokeStyle = this.active ? 'rgba(103, 222, 209, 0.85)' : 'rgba(99, 69, 45, 0.8)';
    context.lineWidth = this.active ? 3 * scale : 2 * scale;
    context.shadowColor = this.active ? '#67ded1' : 'transparent';
    context.shadowBlur = this.active ? 10 : 0;
    context.stroke();
    context.shadowBlur = 0;

    this.positions().forEach((node, index) => {
      const active = this.nodes[index];
      context.beginPath();
      context.arc(node.x, node.y, 7 * scale, 0, Math.PI * 2);
      context.fillStyle = active ? '#67ded1' : '#805b3d';
      context.fill();
      context.strokeStyle = active ? '#d2fff3' : '#e1bc83';
      context.lineWidth = 1.5 * scale;
      context.stroke();
      context.fillStyle = active ? '#183b35' : '#f0d195';
      context.font = `500 ${Math.max(6, 6.5 * scale)}px monospace`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(index === 0 ? '1' : '2', node.x, node.y);
      if ((this.selected && selectedComponentPart === index) || active) {
        drawSelectionHalo(node.x, node.y, 11 * scale, active);
      }
    });
  }
}

class IonEmitter extends CourtComponent {
  constructor() {
    super('Ion emitter');
    this.x = 0.3;
    this.y = 0.88;
  }

  position() {
    return { x: scene.width * this.x, y: scene.height * this.y };
  }

  hitTest(x, y) {
    const position = this.position();
    return Math.hypot(x - position.x, y - position.y) <= Math.max(16, scene.width * 0.04) ? 0 : -1;
  }

  draw() {
    const { x, y } = this.position();
    const scale = Math.max(0.65, Math.min(1, scene.width / 700));
    const targetX = scene.width * 0.42;
    const targetY = scene.height * 0.74;
    if (this.active) {
      const pulse = 0.65 + (Math.sin(scene.time * 0.012) + 1) * 0.12;
      context.beginPath();
      context.moveTo(x + 5 * scale, y - 10 * scale);
      context.lineTo(targetX, targetY);
      context.lineTo(x + 10 * scale, y - 5 * scale);
      context.closePath();
      context.fillStyle = `rgba(103, 222, 209, ${pulse * 0.2})`;
      context.fill();
      context.strokeStyle = 'rgba(141, 243, 223, 0.75)';
      context.lineWidth = 1.5 * scale;
      context.beginPath();
      context.moveTo(x + 7 * scale, y - 8 * scale);
      context.lineTo(targetX, targetY);
      context.stroke();
      const travel = (scene.time * 0.0004) % 1;
      context.beginPath();
      context.arc(x + (targetX - x) * travel, y - 8 * scale + (targetY - y + 8 * scale) * travel, 2.5 * scale, 0, Math.PI * 2);
      context.fillStyle = '#b7fff1';
      context.shadowColor = '#67ded1';
      context.shadowBlur = 9;
      context.fill();
      context.shadowBlur = 0;
    }
    context.fillStyle = '#725139';
    context.beginPath();
    context.ellipse(x, y + 4 * scale, 14 * scale, 5 * scale, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#c99a63';
    context.fillRect(x - 9 * scale, y - 5 * scale, 18 * scale, 8 * scale);
    context.fillStyle = '#805a3b';
    context.save();
    context.translate(x, y - 5 * scale);
    context.rotate(-Math.PI / 5);
    context.fillRect(-3 * scale, -15 * scale, 6 * scale, 13 * scale);
    context.fillStyle = this.active ? '#8df3df' : '#e1bc83';
    context.beginPath();
    context.arc(0, -15 * scale, 4 * scale, 0, Math.PI * 2);
    context.fill();
    context.restore();
    if (this.selected || this.active) {
      drawSelectionHalo(x, y - 5 * scale, 18 * scale, this.active);
    }
  }
}

class WindingTube extends CourtComponent {
  constructor(name, points, phase) {
    super(name);
    this.points = points;
    this.phase = phase;
  }

  screenPoints() {
    return this.points.map(({ x, y }) => ({ x: x * scene.width, y: y * scene.height }));
  }

  hitTest(x, y) {
    const points = this.screenPoints();
    for (let step = 0; step <= 40; step += 1) {
      const t = step / 40;
      const inverse = 1 - t;
      const pointX = inverse ** 3 * points[0].x + 3 * inverse ** 2 * t * points[1].x + 3 * inverse * t ** 2 * points[2].x + t ** 3 * points[3].x;
      const pointY = inverse ** 3 * points[0].y + 3 * inverse ** 2 * t * points[1].y + 3 * inverse * t ** 2 * points[2].y + t ** 3 * points[3].y;
      if (Math.hypot(x - pointX, y - pointY) <= Math.max(9, scene.width * 0.016)) {
        return 0;
      }
    }
    return -1;
  }

  draw() {
    const [start, controlA, controlB, end] = this.screenPoints();
    drawTube(start, controlA, controlB, end, this.phase, this.active, this.selected);
  }
}

let selectedComponentPart = 0;
const courtComponents = [
  new ObeliskComponent('West obelisk', 0.18, 0.58, 0.055, 0.24, '◇'),
  new ObeliskComponent('East obelisk', 0.82, 0.58, 0.055, 0.24, '△', true),
  new ObeliskComponent('Southwest obelisk', 0.11, 0.73, 0.04, 0.17, '✧', true),
  new ObeliskComponent('Southeast obelisk', 0.89, 0.73, 0.04, 0.17, '⌖'),
  new FieldController(),
  new QuadrupoleNetwork(),
  new IonEmitter(),
  new WindingTube('North winding tube', [{ x: 0.5, y: 0.53 }, { x: 0.42, y: 0.37 }, { x: 0.25, y: 0.4 }, { x: 0.18, y: 0.57 }], 0),
  new WindingTube('East winding tube', [{ x: 0.63, y: 0.66 }, { x: 0.76, y: 0.57 }, { x: 0.82, y: 0.47 }, { x: 0.82, y: 0.57 }], 0.23),
  new WindingTube('South winding tube', [{ x: 0.5, y: 0.78 }, { x: 0.62, y: 0.93 }, { x: 0.74, y: 0.85 }, { x: 0.86, y: 0.79 }], 0.46),
  new WindingTube('West winding tube', [{ x: 0.37, y: 0.66 }, { x: 0.24, y: 0.74 }, { x: 0.18, y: 0.73 }, { x: 0.1, y: 0.77 }], 0.69),
];

const courtBounds = { left: 0.025, right: 0.975, top: 0.31, bottom: 0.975 };
const sandstoneWalls = [
  { x: 0.025, y: 0.39, width: 0.032, height: 0.56 },
  { x: 0.943, y: 0.39, width: 0.032, height: 0.56 },
  { x: 0.055, y: 0.425, width: 0.165, height: 0.035 },
  { x: 0.78, y: 0.425, width: 0.165, height: 0.035 },
  { x: 0.22, y: 0.49, width: 0.035, height: 0.13 },
  { x: 0.745, y: 0.49, width: 0.035, height: 0.13 },
  { x: 0.055, y: 0.88, width: 0.16, height: 0.035 },
  { x: 0.785, y: 0.88, width: 0.16, height: 0.035 },
  { x: 0.055, y: 0.94, width: 0.19, height: 0.035 },
  { x: 0.755, y: 0.94, width: 0.19, height: 0.035 },
];
const staticObstacles = [
  ...sandstoneWalls.map((wall) => ({ ...wall, name: 'Sandstone wall', type: 'wall' })),
  { x: 0.27, y: 0.34, width: 0.04, height: 0.09, name: 'Northwest monolith', type: 'monolith' },
  { x: 0.69, y: 0.34, width: 0.04, height: 0.09, name: 'Northeast monolith', type: 'monolith' },
  { x: 0.035, y: 0.64, width: 0.08, height: 0.24, name: 'West colonnade', type: 'pillar' },
  { x: 0.885, y: 0.64, width: 0.08, height: 0.24, name: 'East colonnade', type: 'pillar' },
  { x: 0.15, y: 0.46, width: 0.06, height: 0.12, name: 'West obelisk plinth', type: 'obelisk' },
  { x: 0.79, y: 0.46, width: 0.06, height: 0.12, name: 'East obelisk plinth', type: 'obelisk' },
  { x: 0.09, y: 0.64, width: 0.045, height: 0.09, name: 'Southwest obelisk plinth', type: 'obelisk' },
  { x: 0.865, y: 0.64, width: 0.045, height: 0.09, name: 'Southeast obelisk plinth', type: 'obelisk' },
];
const unstableFloorTiles = Array.from({ length: 8 }, (_, index) => ({
  id: index + 1,
  x: [0.34, 0.41, 0.59, 0.66][index % 4],
  y: index < 4 ? 0.74 : 0.8,
  width: 0.07,
  height: 0.05,
  steppedAt: null,
  collapsed: false,
}));
const accessiblePaths = [
  { start: { x: 0.5, y: 0.95 }, first: { x: 0.5, y: 0.91 }, second: { x: 0.48, y: 0.86 }, end: { x: 0.5, y: 0.8 } },
  { start: { x: 0.16, y: 0.85 }, first: { x: 0.19, y: 0.81 }, second: { x: 0.22, y: 0.77 }, end: { x: 0.24, y: 0.72 } },
  { start: { x: 0.84, y: 0.85 }, first: { x: 0.81, y: 0.81 }, second: { x: 0.78, y: 0.77 }, end: { x: 0.76, y: 0.72 } },
];

function isCourtPositionBlocked(x, y, radius = 0) {
  const { width, height } = scene;
  if (width === 0 || height === 0) {
    return true;
  }
  const normalizedX = x / width;
  const normalizedY = y / height;
  const radiusX = Math.max(0, radius) / width;
  const radiusY = Math.max(0, radius) / height;
  if (
    normalizedX - radiusX < courtBounds.left
    || normalizedX + radiusX > courtBounds.right
    || normalizedY - radiusY < courtBounds.top
    || normalizedY + radiusY > courtBounds.bottom
  ) {
    return true;
  }

  if (radius === 0) {
    const overlapsRectangle = (obstacle) => (
      normalizedX >= obstacle.x
      && normalizedX <= obstacle.x + obstacle.width
      && normalizedY >= obstacle.y
      && normalizedY <= obstacle.y + obstacle.height
    );
    return staticObstacles.some(overlapsRectangle)
      || unstableFloorTiles.some((tile) => tile.collapsed && overlapsRectangle(tile));
  }

  const circleOverlapsRectangle = (obstacle) => {
    const closestX = Math.max(obstacle.x, Math.min(normalizedX, obstacle.x + obstacle.width));
    const closestY = Math.max(obstacle.y, Math.min(normalizedY, obstacle.y + obstacle.height));
    const dx = (normalizedX - closestX) * width;
    const dy = (normalizedY - closestY) * height;
    return dx * dx + dy * dy < radius * radius;
  };
  return staticObstacles.some(circleOverlapsRectangle)
    || unstableFloorTiles.some((tile) => tile.collapsed && circleOverlapsRectangle(tile));
}

function resolveCourtMovement(position, delta, radius = 8) {
  const distance = Math.max(Math.abs(delta.x), Math.abs(delta.y));
  const stepCount = Math.max(1, Math.ceil(distance / Math.max(2, radius * 0.5)));
  const stepX = delta.x / stepCount;
  const stepY = delta.y / stepCount;
  const resolved = { x: position.x, y: position.y };

  for (let step = 0; step < stepCount; step += 1) {
    const nextX = resolved.x + stepX;
    const nextY = resolved.y + stepY;
    if (!isCourtPositionBlocked(nextX, nextY, radius)) {
      resolved.x = nextX;
      resolved.y = nextY;
      continue;
    }
    if (!isCourtPositionBlocked(nextX, resolved.y, radius)) {
      resolved.x = nextX;
    }
    if (!isCourtPositionBlocked(resolved.x, nextY, radius)) {
      resolved.y = nextY;
    }
  }
  return resolved;
}

class CourtPlayer {
  constructor() {
    this.speed = 155;
    this.radius = 8;
    this.reset();
  }

  reset() {
    this.x = 0.5;
    this.y = 0.91;
    this.facingX = 0;
    this.facingY = -1;
    this.walkCycle = 0;
    this.moving = false;
  }

  update(deltaSeconds, keys) {
    let directionX = Number(keys.has('d') || keys.has('ArrowRight')) - Number(keys.has('a') || keys.has('ArrowLeft'));
    let directionY = Number(keys.has('s') || keys.has('ArrowDown')) - Number(keys.has('w') || keys.has('ArrowUp'));
    this.moving = directionX !== 0 || directionY !== 0;
    if (!this.moving || scene.width === 0 || scene.height === 0) {
      return;
    }

    const length = Math.hypot(directionX, directionY);
    directionX /= length;
    directionY /= length;
    this.facingX = directionX;
    this.facingY = directionY;

    const position = resolveCourtMovement(
      { x: this.x * scene.width, y: this.y * scene.height },
      { x: directionX * this.speed * deltaSeconds, y: directionY * this.speed * deltaSeconds },
      this.radius,
    );
    const movedX = position.x !== this.x * scene.width;
    const movedY = position.y !== this.y * scene.height;
    this.moving = movedX || movedY;
    if (this.moving) {
      this.walkCycle += deltaSeconds * 13;
    }
    this.x = position.x / scene.width;
    this.y = position.y / scene.height;
  }

  draw() {
    const x = this.x * scene.width;
    const y = this.y * scene.height;
    const scale = Math.max(1.08, Math.min(1.45, scene.width / 540));
    const idleBob = this.moving ? 0 : Math.sin(scene.time * 0.003) * 0.6;
    const stride = this.moving ? Math.sin(this.walkCycle) * 2.4 * scale : 0;
    const facingAngle = Math.atan2(this.facingY, this.facingX) + Math.PI / 2;

    context.save();
    context.translate(x, y + idleBob);
    context.fillStyle = 'rgba(57, 38, 27, 0.38)';
    context.beginPath();
    context.ellipse(1, 2 * scale, 10 * scale, 4 * scale, 0, 0, Math.PI * 2);
    context.fill();
    context.rotate(facingAngle);

    context.fillStyle = '#533c2e';
    context.beginPath();
    context.ellipse(-3 * scale, 7 * scale + stride, 2 * scale, 3 * scale, 0, 0, Math.PI * 2);
    context.ellipse(3 * scale, 7 * scale - stride, 2 * scale, 3 * scale, 0, 0, Math.PI * 2);
    context.fill();

    const robe = context.createLinearGradient(-9 * scale, 0, 9 * scale, 0);
    robe.addColorStop(0, '#6d4933');
    robe.addColorStop(0.48, '#d3a066');
    robe.addColorStop(1, '#795039');
    context.fillStyle = robe;
    context.beginPath();
    context.moveTo(0, -10 * scale);
    context.quadraticCurveTo(9 * scale, -5 * scale, 8 * scale, 4 * scale);
    context.lineTo(6 * scale, 9 * scale);
    context.lineTo(-6 * scale, 9 * scale);
    context.lineTo(-8 * scale, 4 * scale);
    context.quadraticCurveTo(-9 * scale, -5 * scale, 0, -10 * scale);
    context.closePath();
    context.fill();
    context.strokeStyle = 'rgba(247, 211, 157, 0.8)';
    context.lineWidth = 1.2 * scale;
    context.stroke();

    context.fillStyle = '#53c6b8';
    context.beginPath();
    context.moveTo(-6 * scale, 1 * scale);
    context.lineTo(6 * scale, -1 * scale);
    context.lineTo(7 * scale, 2 * scale);
    context.lineTo(-5 * scale, 4 * scale);
    context.closePath();
    context.fill();

    context.fillStyle = '#9b6946';
    context.beginPath();
    context.moveTo(-4 * scale, -5 * scale);
    context.lineTo(-8 * scale, 1 * scale + stride);
    context.lineTo(-5 * scale, 3 * scale + stride);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(4 * scale, -5 * scale);
    context.lineTo(8 * scale, 1 * scale - stride);
    context.lineTo(5 * scale, 3 * scale - stride);
    context.closePath();
    context.fill();

    context.fillStyle = '#f0c98e';
    context.beginPath();
    context.arc(0, -8 * scale, 4.5 * scale, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#755039';
    context.beginPath();
    context.arc(0, -9.1 * scale, 4.8 * scale, Math.PI, Math.PI * 2);
    context.lineTo(3.4 * scale, -7.4 * scale);
    context.lineTo(-3.4 * scale, -7.4 * scale);
    context.closePath();
    context.fill();
    context.fillStyle = '#a4fff0';
    context.beginPath();
    context.arc(0, -8 * scale, 1.35 * scale, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

const player = new CourtPlayer();
const movementKeys = new Set();

function ensurePlayerOnWalkableGround() {
  if (scene.width === 0 || scene.height === 0) {
    return;
  }

  const position = { x: player.x * scene.width, y: player.y * scene.height };
  if (!isCourtPositionBlocked(position.x, position.y, player.radius)) {
    return;
  }

  const safePosition = findNearestSafePlayerPosition(position);
  player.x = safePosition.x / scene.width;
  player.y = safePosition.y / scene.height;
}

function resetUnstableFloorTiles() {
  unstableFloorTiles.forEach((tile) => {
    tile.steppedAt = null;
    tile.collapsed = false;
  });
}

function isPlayerOverFloorTile(tile) {
  const x = player.x * scene.width;
  const y = player.y * scene.height;
  const left = tile.x * scene.width;
  const top = tile.y * scene.height;
  const closestX = Math.max(left, Math.min(x, left + tile.width * scene.width));
  const closestY = Math.max(top, Math.min(y, top + tile.height * scene.height));
  return Math.hypot(x - closestX, y - closestY) <= player.radius;
}

function findNearestSafePlayerPosition(position) {
  const maxDistance = Math.max(scene.width, scene.height);
  for (let distance = 4; distance <= maxDistance; distance += 4) {
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 12) {
      const candidate = {
        x: position.x + Math.cos(angle) * distance,
        y: position.y + Math.sin(angle) * distance,
      };
      if (!isCourtPositionBlocked(candidate.x, candidate.y, player.radius)) {
        return candidate;
      }
    }
  }
  return { x: scene.width * 0.5, y: scene.height * 0.91 };
}

function updateUnstableFloorTiles(timestamp) {
  unstableFloorTiles.forEach((tile) => {
    if (tile.collapsed) {
      return;
    }
    if (tile.steppedAt === null && isPlayerOverFloorTile(tile)) {
      tile.steppedAt = timestamp;
      componentStatus.textContent = `Unstable floor tile ${tile.id}: collapse in 2 seconds.`;
    }
    if (tile.steppedAt !== null && timestamp - tile.steppedAt >= 2000) {
      tile.collapsed = true;
      if (isPlayerOverFloorTile(tile)) {
        const safePosition = findNearestSafePlayerPosition({ x: player.x * scene.width, y: player.y * scene.height });
        player.x = safePosition.x / scene.width;
        player.y = safePosition.y / scene.height;
      }
      componentStatus.textContent = `Unstable floor tile ${tile.id} collapsed. Keep moving.`;
    }
  });
}

function drawUnstableFloorTiles() {
  unstableFloorTiles.forEach((tile) => {
    const x = tile.x * scene.width;
    const y = tile.y * scene.height;
    const width = tile.width * scene.width;
    const height = tile.height * scene.height;
    const elapsed = tile.steppedAt === null ? 0 : scene.time - tile.steppedAt;
    const remaining = Math.max(0, 2000 - elapsed);
    const warning = tile.steppedAt !== null && !tile.collapsed;
    const crumbleProgress = warning ? Math.min(1, Math.max(0, (elapsed - 1500) / 500)) : 0;
    const pulse = warning ? 0.55 + (Math.sin(scene.time * 0.018) + 1) * 0.2 : 0.24;

    context.save();
    if (tile.collapsed) {
      const pit = context.createLinearGradient(x, y, x + width, y + height);
      pit.addColorStop(0, '#30251e');
      pit.addColorStop(1, '#171512');
      context.fillStyle = pit;
      context.fillRect(x, y, width, height);
      context.strokeStyle = 'rgba(19, 17, 15, 0.9)';
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(x + width * 0.12, y + height * 0.2);
      context.lineTo(x + width * 0.45, y + height * 0.55);
      context.lineTo(x + width * 0.3, y + height * 0.92);
      context.moveTo(x + width * 0.45, y + height * 0.55);
      context.lineTo(x + width * 0.88, y + height * 0.28);
      context.moveTo(x + width * 0.45, y + height * 0.55);
      context.lineTo(x + width * 0.82, y + height * 0.84);
      context.stroke();
      context.fillStyle = '#d2a06a';
      context.fillRect(x + width * 0.12, y + height * 0.1, 2, 2);
      context.fillRect(x + width * 0.76, y + height * 0.72, 2, 2);
    } else {
      context.save();
      if (crumbleProgress > 0) {
        context.translate(x + width * 0.5, y + height * (0.5 + crumbleProgress * 0.3));
        context.rotate(Math.sin(scene.time * 0.025) * crumbleProgress * 0.08);
        context.scale(1 - crumbleProgress * 0.16, 1 - crumbleProgress * 0.48);
        context.translate(-x - width * 0.5, -y - height * 0.5);
        context.globalAlpha = 1 - crumbleProgress;
      }
      context.fillStyle = 'rgba(102, 69, 45, 0.25)';
      context.fillRect(x, y, width, height);
      context.strokeStyle = warning
        ? `rgba(255, 139, 84, ${pulse})`
        : 'rgba(91, 61, 40, 0.46)';
      context.lineWidth = warning ? 2 : 1;
      context.strokeRect(x + 1, y + 1, width - 2, height - 2);
      context.beginPath();
      context.moveTo(x + width * 0.16, y + height * 0.18);
      context.lineTo(x + width * 0.47, y + height * 0.51);
      context.lineTo(x + width * 0.34, y + height * 0.83);
      context.moveTo(x + width * 0.47, y + height * 0.51);
      context.lineTo(x + width * 0.84, y + height * 0.22);
      context.strokeStyle = warning ? `rgba(255, 187, 111, ${pulse})` : 'rgba(80, 53, 35, 0.55)';
      context.lineWidth = warning ? 1.5 : 1;
      context.stroke();
      context.restore();

      if (warning) {
        context.globalAlpha = 1;
        context.fillStyle = '#fff0cf';
        context.font = '9px monospace';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText((remaining / 1000).toFixed(1), x + width * 0.74, y + height * 0.69);
      }
      if (crumbleProgress > 0) {
        context.globalAlpha = 0.8 - crumbleProgress * 0.35;
        for (let fragment = 0; fragment < 3; fragment += 1) {
          const direction = fragment - 1;
          const fragmentX = x + width * (0.32 + fragment * 0.18) + direction * crumbleProgress * width * 0.12;
          const fragmentY = y + height * (0.38 + (fragment % 2) * 0.18) + crumbleProgress * height * (0.32 + fragment * 0.08);
          const fragmentWidth = width * 0.2;
          const fragmentHeight = height * 0.22;
          context.save();
          context.translate(fragmentX, fragmentY);
          context.rotate(direction * crumbleProgress * 0.45);
          context.fillStyle = fragment % 2 === 0 ? '#d0a06a' : '#a7794e';
          context.beginPath();
          context.moveTo(-fragmentWidth * 0.5, -fragmentHeight * 0.35);
          context.lineTo(fragmentWidth * 0.42, -fragmentHeight * 0.5);
          context.lineTo(fragmentWidth * 0.5, fragmentHeight * 0.36);
          context.lineTo(-fragmentWidth * 0.28, fragmentHeight * 0.5);
          context.closePath();
          context.fill();
          context.restore();
        }
        context.globalAlpha = 1;
      }
    }
    context.restore();
  });
}

function drawAccessPaths() {
  const { width, height } = scene;
  accessiblePaths.forEach((path) => {
    const { start, first, second, end } = Object.fromEntries(
      Object.entries(path).map(([key, point]) => [key, { x: point.x * width, y: point.y * height }]),
    );
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(first.x, first.y, second.x, second.y, end.x, end.y);
    context.strokeStyle = 'rgba(86, 56, 38, 0.3)';
    context.lineWidth = Math.max(12, width * 0.11);
    context.lineCap = 'round';
    context.stroke();
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(first.x, first.y, second.x, second.y, end.x, end.y);
    context.strokeStyle = 'rgba(232, 193, 132, 0.34)';
    context.lineWidth = Math.max(8, width * 0.09);
    context.stroke();
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.bezierCurveTo(first.x, first.y, second.x, second.y, end.x, end.y);
    context.strokeStyle = 'rgba(104, 69, 45, 0.35)';
    context.lineWidth = 1;
    context.setLineDash([3, 5]);
    context.stroke();
    context.setLineDash([]);
  });
}

function drawSandstoneWalls() {
  const { width, height } = scene;
  sandstoneWalls.forEach((wall, index) => {
    const x = wall.x * width;
    const y = wall.y * height;
    const wallWidth = wall.width * width;
    const wallHeight = wall.height * height;
    context.fillStyle = 'rgba(68, 45, 31, 0.25)';
    context.fillRect(x + 2, y + 3, wallWidth, wallHeight);
    context.fillStyle = index < 2 ? '#855d3f' : '#9a704a';
    context.fillRect(x, y, wallWidth, wallHeight);
    context.fillStyle = 'rgba(236, 195, 131, 0.48)';
    context.fillRect(x, y, wallWidth, Math.max(2, wallHeight * 0.13));
    context.fillStyle = 'rgba(83, 55, 37, 0.4)';
    context.fillRect(x, y + wallHeight * 0.84, wallWidth, Math.max(2, wallHeight * 0.16));
    context.strokeStyle = 'rgba(82, 54, 37, 0.35)';
    context.lineWidth = 1;
    const brickCount = Math.max(1, Math.floor(wallWidth / 13));
    for (let brick = 1; brick < brickCount; brick += 1) {
      const brickX = x + (wallWidth * brick) / brickCount;
      context.beginPath();
      context.moveTo(brickX, y + 1);
      context.lineTo(brickX, y + wallHeight - 1);
      context.stroke();
    }
    if (wallHeight > 18) {
      for (let course = 1; course < 4; course += 1) {
        const courseY = y + (wallHeight * course) / 4;
        context.beginPath();
        context.moveTo(x, courseY);
        context.lineTo(x + wallWidth, courseY);
        context.stroke();
      }
    }
  });

  staticObstacles.filter((obstacle) => obstacle.type === 'monolith').forEach((obstacle) => {
    const x = obstacle.x * width;
    const y = obstacle.y * height;
    const blockWidth = obstacle.width * width;
    const blockHeight = obstacle.height * height;
    context.fillStyle = 'rgba(68, 45, 31, 0.24)';
    context.fillRect(x + 3, y + 3, blockWidth, blockHeight);
    context.fillStyle = '#b78a5a';
    context.fillRect(x, y, blockWidth, blockHeight);
    context.fillStyle = 'rgba(240, 203, 143, 0.45)';
    context.fillRect(x, y, blockWidth, Math.max(2, blockHeight * 0.12));
    context.fillStyle = 'rgba(90, 60, 39, 0.25)';
    context.fillRect(x + blockWidth * 0.72, y, blockWidth * 0.28, blockHeight);
  });
}

function getCourtCollisionMap() {
  const { width, height } = scene;
  const toPixels = ({ x, y, width: rectWidth, height: rectHeight, ...metadata }) => ({
    ...metadata,
    x: x * width,
    y: y * height,
    width: rectWidth * width,
    height: rectHeight * height,
  });
  return {
    coordinateSpace: 'canvas logical pixels',
    accessibleBounds: {
      left: courtBounds.left * width,
      right: courtBounds.right * width,
      top: courtBounds.top * height,
      bottom: courtBounds.bottom * height,
    },
    accessiblePaths: accessiblePaths.map((path) => Object.fromEntries(
      Object.entries(path).map(([key, point]) => [key, { x: point.x * width, y: point.y * height }]),
    )),
    walls: sandstoneWalls.map(toPixels),
    obstacles: staticObstacles.filter((obstacle) => obstacle.type !== 'wall').map(toPixels),
    floorTiles: unstableFloorTiles.map((tile) => ({
      id: tile.id,
      x: tile.x * width,
      y: tile.y * height,
      width: tile.width * width,
      height: tile.height * height,
      state: tile.collapsed ? 'collapsed' : tile.steppedAt === null ? 'stable' : 'warning',
      remainingMs: tile.steppedAt === null ? 2000 : Math.max(0, 2000 - (scene.time - tile.steppedAt)),
    })),
    activeHazards: courtComponents
      .filter((component) => component instanceof WindingTube && component.active)
      .map((component) => ({ name: component.name, type: 'energized-tube' })),
  };
}

function getCourtHazardsAt(x, y) {
  return courtComponents
    .filter((component) => component instanceof WindingTube && component.active && component.hitTest(x, y) >= 0)
    .map((component) => component.name);
}

window.courtCollision = Object.freeze({
  isBlocked: isCourtPositionBlocked,
  isAccessible: (x, y, radius = 0) => !isCourtPositionBlocked(x, y, radius),
  move: resolveCourtMovement,
  getMap: getCourtCollisionMap,
  getHazardsAt: getCourtHazardsAt,
});
window.courtFloorTiles = Object.freeze({
  getStates: () => unstableFloorTiles.map(({ id, x, y, width, height, steppedAt, collapsed }) => ({ id, x, y, width, height, steppedAt, collapsed })),
  reset: resetUnstableFloorTiles,
});
window.courtPlayer = Object.freeze({
  getPosition: () => ({ x: player.x * scene.width, y: player.y * scene.height }),
  getFacing: () => ({ x: player.facingX, y: player.facingY }),
  getRadius: () => player.radius,
});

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
  const fieldController = courtComponents.find((component) => component instanceof FieldController);
  const quadrupoleNetwork = courtComponents.find((component) => component instanceof QuadrupoleNetwork);
  quadrupoleNetwork.updateField(fieldController.poles);
  if (!gameScreen.hidden) {
    player.update(deltaSeconds, movementKeys);
    updateUnstableFloorTiles(timestamp);
  }

  drawBackground();
  drawAccessPaths();
  drawSandstoneWalls();
  drawPillar(scene.width * 0.29, scene.height * 0.43, scene.width * 0.038, scene.height * 0.2);
  drawPillar(scene.width * 0.71, scene.height * 0.43, scene.width * 0.038, scene.height * 0.2);
  courtComponents.filter((component) => component instanceof ObeliskComponent).slice(0, 2).forEach((component) => component.draw());
  courtComponents.filter((component) => component instanceof WindingTube).forEach((component) => component.draw());
  drawCourt();
  drawUnstableFloorTiles();
  drawPillar(scene.width * 0.075, scene.height * 0.88, scene.width * 0.105, scene.height * 0.49);
  drawPillar(scene.width * 0.925, scene.height * 0.88, scene.width * 0.105, scene.height * 0.49);
  courtComponents.filter((component) => component instanceof ObeliskComponent).slice(2).forEach((component) => component.draw());
  courtComponents.filter((component) => component instanceof FieldController || component instanceof QuadrupoleNetwork || component instanceof IonEmitter)
    .forEach((component) => component.draw());
  player.draw();
  drawParticles(deltaSeconds);
  requestAnimationFrame(render);
}

const menuScreen = document.querySelector('#menu-screen');
const gameScreen = document.querySelector('#game-screen');
const activeLevel = document.querySelector('#active-level');
const componentStatus = document.querySelector('[data-component-status]');
const levelNames = {
  1: 'MATCH THE GLYPHS',
  2: 'HOLD THE PATTERN',
};
let selectedComponentIndex = -1;

function selectComponent(index, part = 0) {
  courtComponents.forEach((component, componentIndex) => {
    component.selected = componentIndex === index;
  });
  selectedComponentIndex = index;
  selectedComponentPart = part;
}

function activateComponent(index, part = 0) {
  const component = courtComponents[index];
  if (!component) {
    return;
  }
  selectComponent(index, part);
  componentStatus.textContent = component.toggle(part);
}

function interactAt(x, y) {
  for (const tubesOnly of [false, true]) {
    for (let index = courtComponents.length - 1; index >= 0; index -= 1) {
      const component = courtComponents[index];
      if ((component instanceof WindingTube) !== tubesOnly) {
        continue;
      }
      const part = component.hitTest(x, y);
      if (part >= 0) {
        activateComponent(index, part);
        return true;
      }
    }
  }
  return false;
}

canvas.addEventListener('click', (event) => {
  const bounds = canvas.getBoundingClientRect();
  interactAt(event.clientX - bounds.left, event.clientY - bounds.top);
});

canvas.addEventListener('pointerdown', () => {
  canvas.focus({ preventScroll: true });
});

canvas.addEventListener('pointermove', (event) => {
  const bounds = canvas.getBoundingClientRect();
  let hoveringComponent = false;
  for (const tubesOnly of [false, true]) {
    for (let index = courtComponents.length - 1; index >= 0; index -= 1) {
      const component = courtComponents[index];
      if ((component instanceof WindingTube) === tubesOnly && component.hitTest(event.clientX - bounds.left, event.clientY - bounds.top) >= 0) {
        hoveringComponent = true;
        break;
      }
    }
    if (hoveringComponent) {
      break;
    }
  }
  canvas.style.cursor = hoveringComponent ? 'pointer' : 'default';
});

const movementKeysByCode = new Map([
  ['KeyW', 'w'],
  ['KeyA', 'a'],
  ['KeyS', 's'],
  ['KeyD', 'd'],
  ['ArrowUp', 'ArrowUp'],
  ['ArrowLeft', 'ArrowLeft'],
  ['ArrowDown', 'ArrowDown'],
  ['ArrowRight', 'ArrowRight'],
]);

window.addEventListener('keydown', (event) => {
  const movementKey = movementKeysByCode.get(event.code);
  if (!movementKey || gameScreen.hidden || document.activeElement !== canvas) {
    return;
  }
  event.preventDefault();
  movementKeys.add(movementKey);
});

window.addEventListener('keyup', (event) => {
  const movementKey = movementKeysByCode.get(event.code);
  if (movementKey) {
    movementKeys.delete(movementKey);
  }
});

window.addEventListener('blur', () => movementKeys.clear());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    movementKeys.clear();
  }
});

canvas.addEventListener('keydown', (event) => {
  const poleIndex = Number(event.key) - 1;
  if (poleIndex >= 0 && poleIndex < 4) {
    event.preventDefault();
    const fieldControllerIndex = courtComponents.findIndex((component) => component instanceof FieldController);
    activateComponent(fieldControllerIndex, poleIndex);
    return;
  }
  if (event.key === ' ') {
    event.preventDefault();
    if (selectedComponentIndex >= 0) {
      activateComponent(selectedComponentIndex, selectedComponentPart);
    }
    return;
  }
  if (event.key === 'Enter' && selectedComponentIndex >= 0) {
    event.preventDefault();
    activateComponent(selectedComponentIndex, selectedComponentPart);
  }
});

function startLevel(level) {
  activeLevel.textContent = `LEVEL ${String(level).padStart(2, '0')} · ${levelNames[level]}`;
  movementKeys.clear();
  player.reset();
  resetUnstableFloorTiles();
  componentStatus.textContent = 'Move with WASD or arrow keys. Click a control station to interact. Press 1–4 to toggle the north, east, south, and west poles.';
  menuScreen.hidden = true;
  gameScreen.hidden = false;
  resizeCanvas();
  canvas.focus({ preventScroll: true });
}

function showMenu() {
  movementKeys.clear();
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