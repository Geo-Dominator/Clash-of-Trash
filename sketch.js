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
const CENTER_MISS_RADIUS = 26;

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

function setup() {
  canvasSize = max(280, min(720, windowWidth - 32, windowHeight - 32));
  const gameCanvas = createCanvas(canvasSize, canvasSize);
  gameCanvas.elt.setAttribute("aria-label", "Color sorting game");
  textFont("Arial");
  highScore = loadHighScore();
  coins = loadCoins();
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
  text("COLOR SORT", 20, 18);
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
  const pad = 20;
  const s = min(TARGET_SIZE, width * 0.44);
  const targets = [
    { x: pad, y: pad + 58, color: COLORS[0] },
    { x: width - pad - s, y: pad + 58, color: COLORS[1] },
    { x: pad, y: height - pad - s, color: COLORS[2] },
    { x: width - pad - s, y: height - pad - s, color: COLORS[3] },
  ];

  for (const target of targets) {
    noStroke();
    fill(target.color.hex);
    rect(target.x, target.y, s, s);
  }
}

function updateGame() {
  const now = millis();
  const elapsed = now - gameStartedAt;

  const spawnInterval = max(140, 1800 * pow(0.55, elapsed / 35000));
  if (now - lastSpawnAt >= spawnInterval) {
    const spawnCount = min(12, 1 + floor(elapsed / 45000));
    for (let i = 0; i < spawnCount; i++) {
      spawnOrb(elapsed);
    }
    lastSpawnAt = now;
  }

  for (let i = orbs.length - 1; i >= 0; i--) {
    const orb = orbs[i];
    if (orb === draggedOrb) continue;

    const dx = orb.targetX - orb.x;
    const dy = orb.targetY - orb.y;
    const distance = sqrt(dx * dx + dy * dy);
    if (distance > 1) {
      const step = min(distance, 30 * (deltaTime / 1000));
      orb.x += (dx / distance) * step;
      orb.y += (dy / distance) * step;
    }

    if (dist(orb.x, orb.y, width / 2, height / 2) <= CENTER_MISS_RADIUS) {
      loseLife(i);
      if (gameState !== "playing") return;
    }
  }
}

function spawnOrb(elapsed) {
  const edge = min(105, width * 0.17);
  const lanes = [{ x: width / 2, y: edge }];
  if (elapsed >= 12000) lanes.push({ x: width / 2, y: height - edge });
  if (elapsed >= 26000) {
    lanes.push({ x: edge, y: height / 2 });
    lanes.push({ x: width - edge, y: height / 2 });
  }

  const lane = random(lanes);
  const c = random([...COLORS, COIN_COLOR]);
  orbs.push({
    x: lane.x,
    y: lane.y,
    targetX: width / 2,
    targetY: height / 2,
    color: c,
  });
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
  text(type === "ready" ? "COLOR SORT" : "GAME OVER", width / 2, height / 2 - 60);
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
  const pad = 20;
  const s = min(TARGET_SIZE, width * 0.44);
  const targets = [
    { x: pad, y: pad + 58, color: COLORS[0] },
    { x: width - pad - s, y: pad + 58, color: COLORS[1] },
    { x: pad, y: height - pad - s, color: COLORS[2] },
    { x: width - pad - s, y: height - pad - s, color: COLORS[3] },
  ];
  return targets.find((target) =>
    x >= target.x && x <= target.x + s && y >= target.y && y <= target.y + s
  ) || null;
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
  const interval = max(140, 1800 * pow(0.55, elapsed / 35000));
  const count = min(12, 1 + floor(elapsed / 45000));
  return count * 1800 / interval;
}

function loadHighScore() {
  try {
    return Number(localStorage.getItem("colorCurrentHighScore")) || 0;
  } catch (error) {
    console.warn("Could not load the saved high score.", error);
    return 0;
  }
}

function saveHighScore(value) {
  try {
    localStorage.setItem("colorCurrentHighScore", String(value));
  } catch (error) {
    console.warn("Could not save the high score.", error);
  }
}

function loadCoins() {
  try {
    return Number(localStorage.getItem("colorSortCoins")) || 0;
  } catch (error) {
    console.warn("Could not load saved coins.", error);
    return 0;
  }
}

function saveCoins(value) {
  try {
    localStorage.setItem("colorSortCoins", String(value));
  } catch (error) {
    console.warn("Could not save coins.", error);
  }
}

function windowResized() {
  canvasSize = max(280, min(720, windowWidth - 32, windowHeight - 32));
  resizeCanvas(canvasSize, canvasSize);
}
