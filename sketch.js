const COLORS = [
  { name: "Red", hex: "#ef4444" },
  { name: "Green", hex: "#22a35a" },
  { name: "Blue", hex: "#3478e5" },
  { name: "Black", hex: "#000000" },
];
const TARGET_CONFIG = [
  {
    color: COLORS[0],
    bin: "img/Asset/asset_hazard.png",
    lid: "img/Asset/asset_hazardlid.png",
    zone: { x: 0.185, y: 0.145, width: 0.2, height: 0.28 },
  },
  {
    color: COLORS[1],
    bin: "img/Asset/asset_compost.png",
    lid: "img/Asset/asset_compostlid.png",
    zone: { x: 0.61, y: 0.145, width: 0.205, height: 0.28 },
  },
  {
    color: COLORS[2],
    bin: "img/Asset/asset_recycling.png",
    lid: "img/Asset/asset_recyclinglid.png",
    zone: { x: 0.185, y: 0.575, width: 0.21, height: 0.28 },
  },
  {
    color: COLORS[3],
    bin: "img/Asset/asset_landfill.png",
    lid: "img/Asset/asset_landfilllid.png",
    zone: { x: 0.61, y: 0.585, width: 0.205, height: 0.27 },
  },
];

const ORB_IMAGE_PATHS = {
  Red: [
    "img/Hazard/asset_batteries.png",
    "img/Hazard/asset_bleach.png",
    "img/Hazard/asset_medicalcapsule.png",
    "img/Hazard/asset_perfume.png",
  ],
  Green: [
    "img/Compost/asset_apple.png",
    "img/Compost/asset_banana.png",
    "img/Compost/asset_bone.png",
    "img/Compost/asset_leaves.png",
    "img/Compost/asset_pizzabox.png",
  ],
  Blue: [
    "img/Recycle/Cardboard_box.PNG",
    "img/Recycle/Paper.PNG",
    "img/Recycle/Paper_bag.PNG",
    "img/Recycle/Soda_can.PNG",
    "img/Recycle/Water_bottle.PNG",
  ],
  Black: [
    "img/Landfill/Candy_wrapper.PNG",
    "img/Landfill/Chip_bag.PNG",
  ],
};

let conveyorImage;
let dangerOrbImage;
let targetImages = [];
let orbImages = {};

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

const ORB_SIZE = 52;
let MAX_ORBS_ON_SCREEN = 15;
let CENTER_KILL_RADIUS = 52;
const INITIAL_SPAWN_INTERVAL = 3600;
const MIN_SPAWN_INTERVAL = 280;
const SPAWN_RAMP_DURATION = 120000;

let orbs = [];
let score = 0;
let highScore = 0;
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

async function setup() {
  const [loadedConveyor, loadedDangerOrb, loadedTargets, loadedOrbImages] = await Promise.all([
    loadImage("img/Asset/asset_conveyorbelt.png"),
    loadImage("img/Danger/asset_syringe.png"),
    Promise.all(TARGET_CONFIG.map(async (target) => ({
      bin: await loadImage(target.bin),
      lid: target.lid ? await loadImage(target.lid) : null,
    }))),
    Promise.all(Object.entries(ORB_IMAGE_PATHS).map(async ([color, paths]) => [
      color,
      await Promise.all(paths.map((path) => loadImage(path))),
    ])),
  ]);
  conveyorImage = loadedConveyor;
  dangerOrbImage = loadedDangerOrb;
  targetImages = loadedTargets;
  orbImages = Object.fromEntries(loadedOrbImages);
  const savedHighScore = Number(localStorage.getItem("clash-of-trash-high-score"));
  highScore = Number.isFinite(savedHighScore) && savedHighScore >= 0 ? savedHighScore : 0;

  canvasSize = getCanvasSize();
  const gameCanvas = createCanvas(canvasSize, canvasSize);
  gameCanvas.elt.setAttribute("aria-label", "Clash of Trash");
  gameCanvas.parent("game");
  textFont("Arial");
}

function draw() {
  background("#f4f4f4");
  drawMap();
  updateHud();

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

function updateHud() {
  document.getElementById("lives").textContent = lives;
  document.getElementById("score").textContent = score;
  document.getElementById("best-score").textContent = highScore;
  const speedStat = document.getElementById("speed-stat");
  speedStat.hidden = gameState !== "playing";
  if (gameState === "playing") {
    const elapsed = millis() - gameStartedAt;
    document.getElementById("speed").textContent =
      "x" + spawnRateMultiplier(elapsed).toFixed(1);
  }
}

function drawMap() {
  image(conveyorImage, 0, 0, width, height);

  const targets = getTargets();
  for (const target of targetImages) {
    image(target.bin, 0, 0, width, height);
  }
  for (let i = 0; i < targets.length; i++) {
    const target = targets[i];
    const lid = targetImages[i].lid;
    if (lid && (gameState !== "playing" || !pointInTarget(mouseX, mouseY, target))) {
      image(lid, 0, 0, width, height);
    }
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

      if (!orb.isDanger && segmentTouchesCenter(previousX, previousY, orb.x, orb.y)) {
        loseLife(i);
        if (gameState !== "playing") return;
        break;
      }
    }
    if (orb.isDanger && orb.waypoints.length === 0) {
      orbs.splice(i, 1);
    }
  }
}

function spawnOrb(elapsed) {
  const centerX = width / 2;
  const centerY = height / 2;
  const leftLaneX = width * 0.12;
  const rightLaneX = width * 0.88;
  const topLaneY = height * 0.08;
  const bottomLaneY = height * 0.92;
  const corners = [
    {
      x: leftLaneX,
      y: topLaneY,
      routes: [
        [{ x: centerX, y: topLaneY }, { x: centerX, y: centerY }],
        [{ x: leftLaneX, y: centerY }, { x: centerX, y: centerY }],
      ],
    },
    {
      x: rightLaneX,
      y: topLaneY,
      routes: [
        [{ x: centerX, y: topLaneY }, { x: centerX, y: centerY }],
        [{ x: rightLaneX, y: centerY }, { x: centerX, y: centerY }],
      ],
    },
    {
      x: rightLaneX,
      y: bottomLaneY,
      routes: [
        [{ x: centerX, y: bottomLaneY }, { x: centerX, y: centerY }],
        [{ x: rightLaneX, y: centerY }, { x: centerX, y: centerY }],
      ],
    },
    {
      x: leftLaneX,
      y: bottomLaneY,
      routes: [
        [{ x: centerX, y: bottomLaneY }, { x: centerX, y: centerY }],
        [{ x: leftLaneX, y: centerY }, { x: centerX, y: centerY }],
      ],
    },
  ];

  const activeCorners = [corners[0]];
  if (elapsed >= stage2Timer) activeCorners.push(corners[2]);
  if (elapsed >= stage3Timer) activeCorners.push(corners[1], corners[3]);

  const corner = random(activeCorners);
  const isDanger = random() < 0.05;
  const waypoints = random(corner.routes).map((waypoint) => ({ ...waypoint }));
  const orb = {
    x: corner.x,
    y: corner.y,
    waypoints,
    color: isDanger ? null : random(COLORS),
    image: isDanger ? dangerOrbImage : null,
    rotation: random(TWO_PI),
    isDanger,
  };
  if (!isDanger) orb.image = random(orbImages[orb.color.name]);
  orbs.push(orb);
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
    if (orb.image) {
      push();
      translate(orb.x, orb.y);
      rotate(orb.rotation);
      image(
        orb.image,
        -ORB_SIZE / 2,
        -ORB_SIZE / 2,
        ORB_SIZE,
        ORB_SIZE
      );
      pop();
    } else {
      noStroke();
      fill(orb.color.hex);
      circle(orb.x, orb.y, ORB_SIZE);
    }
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
    text("Drag waste to its matching bin.", width / 2, height / 2 - 30);
    text("Misdrops and missed waste cost a life.", width / 2, height / 2 - 10);
    text("Ignore the syringe; touching it costs a life.", width / 2, height / 2 + 10);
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
      if (orb.isDanger) {
        loseLife(i);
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
    for (let i = orbs.length - 1; i >= 0; i--) {
      const orb = orbs[i];
      if (orb.isDanger && dist(draggedOrb.x, draggedOrb.y, orb.x, orb.y) <= ORB_SIZE) {
        loseLife(i);
        break;
      }
    }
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
    pointInTarget(x, y, target)
  ) || null;
}

function pointInTarget(x, y, target) {
  return x >= target.x && x <= target.x + target.width &&
    y >= target.y && y <= target.y + target.height;
}

function getTargets() {
  return TARGET_CONFIG.map((config) => ({
    x: config.zone.x * width,
    y: config.zone.y * height,
    width: config.zone.width * width,
    height: config.zone.height * height,
    color: config.color,
  }));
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
  canvasSize = getCanvasSize();
  resizeCanvas(canvasSize, canvasSize);
}

function getCanvasSize() {
  return max(200, min(720, windowWidth - 32, windowHeight - 104));
}

function saveHighScore(value) {
  localStorage.setItem("clash-of-trash-high-score", String(value));
}
