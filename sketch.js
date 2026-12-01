const COLORS = [
  { name: "Red", hex: "#ef4444" },
  { name: "Green", hex: "#22a35a" },
  { name: "Blue", hex: "#3478e5" },
  { name: "Black", hex: "#000000" },
];
const COIN_COLOR = { name: "Yellow", hex: "#facc15" };

const TRASH_DATA = {
  landfill: {
    snackPlastic: {
      items: [
        {
          name: "item1",
          img: "assets/item1.png"
        },
        {
          name: "item2",
          img: "assets/item2.png"
        }
      ],
      desc: "",

    },
    singleUse: {
      items: {

      },
      desc: "",
    },
    ceramics: {
      items: {

      },
      desc: "",
    },
    sanitaryWaste: {
      items: {

      },
      desc: "",
    }
  },

  recycle: {
    plasticMetal: {
      items: {

      },
      desc: "",
    },
    paperCardboard: {
      items: {

      },
      desc: "",
    },
    glass: {
      items: {

      },
      desc: "",
    },
    aluminum: {
      items: {

      },
      desc: "",
    }
  },

  compost: {
    foodScraps: {
      items: {

      },
      desc: "",
    },
    foodPaper: {
      items: {

      },
      desc: "",
    },
    bones: {
      items: {

      },
      desc: "",
    },
    yardWaste: {
      items: {

      },
      desc: "",
    }
  },

  hazard: {
    batteries: {
      items: {

      },
      desc: "",
    },
    electronics: {
      items: {

      },
      desc: "",
    },
    flamLiqs: {
      items: {

      },
      desc: "",
    },
    flamSolids: {
      items: {

      },
      desc: "",
    },
    corrosives: {
      items: {

      },
      desc: "",
    },
    toxicChemicals: {
      items: {

      },
      desc: "",
    },
    reactiveChemicals: {
      items: {

      },
      desc: "",
    },
    pressurizedConts: {
      items: {

      },
      desc: "",
    },
    autoFluids: {
      items: {

      },
      desc: "",
    },
    medicineBeauty: {
      items: {

      },
      desc: "",
    }
  }
}

const TARGET_SIZE = 200;
const ORB_SIZE = 44;
let MAX_ORBS_ON_SCREEN = 15;
let CENTER_KILL_RADIUS = 52;
const INITIAL_SPAWN_INTERVAL = 3600;
const MIN_SPAWN_INTERVAL = 280;
const SPAWN_RAMP_DURATION = 120000;

let orbs = [];
let score = 0;
let highScore = 0;
let coins = 0;
let lives = 5;
let gameState = "ready";
let gameStartedAt = 0;
let lastSpawnAt = 0;
let draggedOrb = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let canvasSize = 720;
let stage2Timer = 12000;
let stage3Timer = 26000;

function setup() {
  canvasSize = max(280, min(720, windowWidth - 32, windowHeight - 32));
  const gameCanvas = createCanvas(canvasSize, canvasSize);
  gameCanvas.elt.setAttribute("aria-label", "Clash of Trash");
  textFont("Arial");
}

function draw() {
  background("#f4f4f4");
  drawHud();
  drawTargets();

  if (gameState === "playing") {
    updateGame();
  }

  drawOrbs();
  if (gameState === "ready") {
    drawOverlay("ready");
  } else if (gameState === "over") {
    drawOverlay("over");
  }
}

function drawHud() {
  noStroke();
  fill("#202020");
  textAlign(LEFT, TOP);
  textStyle(BOLD);
  textSize(18);
  text("Clash of Trash", 20, 18);
  textStyle(NORMAL);
  fill("#555555");
  textSize(11);
  text("Lives: " + lives, 20, 43);
  text("Coins: " + coins, 20, 59);

  fill("#202020");
  textAlign(RIGHT, TOP);
  textStyle(BOLD);
  textSize(18);
  text(score, width - 24, 19);
  fill("#555555");
  textStyle(NORMAL);
  textSize(10);
  text("SCORE", width - 24, 42);

  textAlign(CENTER, TOP);
  fill("#555555");
  textSize(11);
  text("Best: " + highScore, width / 2, 22);
  if (gameState === "playing") {
    const elapsed = millis() - gameStartedAt;
    textAlign(CENTER, TOP);
    textSize(10);
    text("Speed x" + spawnRateMultiplier(elapsed).toFixed(1), width / 2, 42);
  }
}

function drawTargets() {
  for (const target of getTargets()) {
    noStroke();
    fill(target.color.hex);
    rect(target.x, target.y, target.size, target.size);
  }
}

function updateGame() {
  const now = millis();
  const elapsed = now - gameStartedAt;

  const spawnInterval = getSpawnInterval(elapsed);
  if (now - lastSpawnAt >= spawnInterval) {
    const spawnCount = min(12, 1 + floor(elapsed / 45000));
    const availableSlots = max(0, MAX_ORBS_ON_SCREEN - orbs.length);
    for (let i = 0; i < min(spawnCount, availableSlots); i++) {
      spawnOrb(elapsed);
    }
    lastSpawnAt = now;
  }

  for (let i = orbs.length - 1; i >= 0; i--) {
    const orb = orbs[i];
    if (orb === draggedOrb) continue;

    let remainingDistance = 30 * (deltaTime / 1000);
    while (remainingDistance > 0 && orb.waypoints.length > 0) {
      const waypoint = orb.waypoints[0];
      const dx = waypoint.x - orb.x;
      const dy = waypoint.y - orb.y;
      const distance = sqrt(dx * dx + dy * dy);
      const step = min(distance, remainingDistance);
      const previousX = orb.x;
      const previousY = orb.y;

      if (distance > 0) {
        orb.x += (dx / distance) * step;
        orb.y += (dy / distance) * step;
      }
      remainingDistance -= step;

      if (distance <= step) {
        orb.x = waypoint.x;
        orb.y = waypoint.y;
        orb.waypoints.shift();
      }

      if (segmentTouchesCenter(previousX, previousY, orb.x, orb.y)) {
        loseLife(i);
        if (gameState !== "playing") return;
        break;
      }
    }
  }
}

function spawnOrb(elapsed) {
  const inset = ORB_SIZE / 2;
  const centerX = width / 2;
  const centerY = height / 2;
  const topLaneY = max(100, ORB_SIZE + 56);
  const bottomLaneY = height - inset;
  const corners = [
    {
      x: inset,
      y: topLaneY,
      routes: [
        [{ x: centerX, y: topLaneY }, { x: centerX, y: centerY }],
        [{ x: inset, y: centerY }, { x: centerX, y: centerY }],
      ],
    },
    {
      x: width - inset,
      y: topLaneY,
      routes: [
        [{ x: centerX, y: topLaneY }, { x: centerX, y: centerY }],
        [{ x: width - inset, y: centerY }, { x: centerX, y: centerY }],
      ],
    },
    {
      x: width - inset,
      y: bottomLaneY,
      routes: [
        [{ x: centerX, y: bottomLaneY }, { x: centerX, y: centerY }],
        [{ x: width - inset, y: centerY }, { x: centerX, y: centerY }],
      ],
    },
    {
      x: inset,
      y: bottomLaneY,
      routes: [
        [{ x: centerX, y: bottomLaneY }, { x: centerX, y: centerY }],
        [{ x: inset, y: centerY }, { x: centerX, y: centerY }],
      ],
    },
  ];

  const activeCorners = [corners[0]];
  if (elapsed >= stage2Timer) activeCorners.push(corners[2]);
  if (elapsed >= stage3Timer) activeCorners.push(corners[1], corners[3]);

  const corner = random(activeCorners);
  const c = random([...COLORS, COIN_COLOR]);
  orbs.push({
    x: corner.x,
    y: corner.y,
    waypoints: random(corner.routes),
    color: c,
  });
}

function segmentTouchesCenter(x1, y1, x2, y2) {
  const centerX = width / 2;
  const centerY = height / 2;
  const segmentX = x2 - x1;
  const segmentY = y2 - y1;
  const lengthSquared = segmentX * segmentX + segmentY * segmentY;
  const projection = lengthSquared === 0
    ? 0
    : constrain(((centerX - x1) * segmentX + (centerY - y1) * segmentY) / lengthSquared, 0, 1);
  const closestX = x1 + projection * segmentX;
  const closestY = y1 + projection * segmentY;
  return dist(closestX, closestY, centerX, centerY) <= CENTER_KILL_RADIUS;
}

function drawOrbs() {
  for (const orb of orbs) {
    noStroke();
    fill(orb.color.hex);
    circle(orb.x, orb.y, ORB_SIZE);
  }
  textStyle(NORMAL);
}

function drawOverlay(type) {
  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  fill("#202020");
  textSize(min(28, width * 0.075));
  text(type === "ready" ? "Clash of Trash" : "GAME OVER", width / 2, height / 2 - 60);
  textStyle(NORMAL);
  fill("#333333");
  textSize(12);
  if (type === "ready") {
    text("Drag each orb to its matching square.", width / 2, height / 2 - 30);
    text("Wrong drops and orbs reaching the center cost a life.", width / 2, height / 2 - 10);
    text("Click yellow orbs to collect coins.", width / 2, height / 2 + 10);
  } else {
    text("Score: " + score + "    Best: " + highScore, width / 2, height / 2 - 25);
  }

  const promptY = height / 2 + 48;
  fill("#202020");
  textStyle(BOLD);
  textSize(13);
  text(type === "ready" ? "CLICK TO START" : "CLICK TO PLAY AGAIN", width / 2, promptY);
}

function mousePressed() {
  if (gameState !== "playing") {
    const promptY = height / 2 + 48;
    if (mouseY >= promptY - 24 && mouseY <= promptY + 24 &&
        mouseX >= width / 2 - 150 && mouseX <= width / 2 + 150) {
      startGame();
    }
    return false;
  }

  for (let i = orbs.length - 1; i >= 0; i--) {
    const orb = orbs[i];
    if (dist(mouseX, mouseY, orb.x, orb.y) <= ORB_SIZE / 2) {
      if (orb.color === COIN_COLOR) {
        orbs.splice(i, 1);
        coins++;
        saveCoins(coins);
        return false;
      }
      draggedOrb = orb;
      dragOffsetX = orb.x - mouseX;
      dragOffsetY = orb.y - mouseY;
      return false;
    }
  }
  return false;
}

function mouseDragged() {
  if (draggedOrb) {
    draggedOrb.x = mouseX + dragOffsetX;
    draggedOrb.y = mouseY + dragOffsetY;
  }
  return false;
}

function mouseReleased() {
  if (!draggedOrb) return false;
  const target = targetAt(mouseX, mouseY);
  const index = orbs.indexOf(draggedOrb);

  if (target) {
    if (target.color.name === draggedOrb.color.name) {
      orbs.splice(index, 1);
      score++;
      if (score > highScore) {
        highScore = score;
        saveHighScore(highScore);
      }
    } else {
      loseLife(index);
    }
  } else {
    draggedOrb.x = constrain(draggedOrb.x, ORB_SIZE / 2, width - ORB_SIZE / 2);
    draggedOrb.y = constrain(draggedOrb.y, ORB_SIZE / 2, height - ORB_SIZE / 2);
  }
  draggedOrb = null;
  return false;
}

function targetAt(x, y) {
  return getTargets().find((target) =>
    x >= target.x && x <= target.x + target.size &&
    y >= target.y && y <= target.y + target.size
  ) || null;
}

function getTargets() {
  const centerX = width / 2;
  const centerY = height / 2;
  const size = min(TARGET_SIZE, width * 0.3, (height - 160) / 2);
  const gap = max(ORB_SIZE / 2 + 8, width * 0.04);
  const left = centerX - size - gap;
  const right = centerX + gap;
  const top = centerY - size - gap;
  const bottom = centerY + gap;
  return [
    { x: left, y: top, size, color: COLORS[0] },
    { x: right, y: top, size, color: COLORS[1] },
    { x: left, y: bottom, size, color: COLORS[2] },
    { x: right, y: bottom, size, color: COLORS[3] },
  ];
}

function loseLife(index) {
  orbs.splice(index, 1);
  if (draggedOrb && !orbs.includes(draggedOrb)) draggedOrb = null;
  lives--;
  if (lives <= 0) endGame();
}

function startGame() {
  score = 0;
  lives = 5;
  orbs = [];
  draggedOrb = null;
  gameStartedAt = millis();
  lastSpawnAt = gameStartedAt - 1000;
  gameState = "playing";
}

function endGame() {
  gameState = "over";
  draggedOrb = null;
}

function spawnRateMultiplier(elapsed) {
  const interval = getSpawnInterval(elapsed);
  const count = min(12, 1 + floor(elapsed / 45000));
  return count * INITIAL_SPAWN_INTERVAL / interval;
}

function getSpawnInterval(elapsed) {
  const progress = min(1, elapsed / SPAWN_RAMP_DURATION);
  return INITIAL_SPAWN_INTERVAL - (INITIAL_SPAWN_INTERVAL - MIN_SPAWN_INTERVAL) * progress;
}


function windowResized() {
  canvasSize = max(280, min(720, windowWidth - 32, windowHeight - 32));
  resizeCanvas(canvasSize, canvasSize);
}
