const COLORS = [
  { name: "Red", hex: "#ef4444" },
  { name: "Green", hex: "#22a35a" },
  { name: "Blue", hex: "#3478e5" },
  { name: "Black", hex: "#000000" },
];

let conveyorImage;
let dangerOrbImage;
let targetImages = [];
let trashItemImages = {};

const TRASH_DATA = {
  landfill: {
    label: "Landfill",
    color: COLORS[3],
    bin: "img/Asset/asset_landfill.png",
    lid: "img/Asset/asset_landfilllid.png",
    zone: {
      x: 0.61,
      y: 0.585,
      width: 0.205,
      height: 0.27,
    },

    categories: {
      snackPlastic: {
        label: "Landfill - Snack Plastics",
        desc: "Mixed-material wrappers are difficult to separate and recycle.",
        items: [
          {
            name: "Candy wrapper",
            img: "img/Landfill/Candy_wrapper.PNG",
          },
          {
            name: "Chip bag",
            img: "img/Landfill/Chip_bag.PNG",
          },
        ],
      },

      singleUse: {
        label: "Landfill - Single-Use Plastics",
        desc: "These plastics are not accepted in regular recycling.",
        items: [],
      },

      ceramics: {
        label: "Landfill - Ceramics",
        desc: "Ceramics can break and contaminate glass recycling.",
        items: [],
      },

      sanitaryWaste: {
        label: "Landfill - Sanitary Waste",
        desc: "Sanitary products are not recyclable or compostable.",
        items: [],
      },
    },
  },

  recycle: {
    label: "Recycling",
    color: COLORS[2],
    bin: "img/Asset/asset_recycling.png",
    lid: "img/Asset/asset_recyclinglid.png",
    zone: {
      x: 0.185,
      y: 0.575,
      width: 0.21,
      height: 0.28,
    },

    categories: {
      plasticMetal: {
        label: "Recycling - Plastic and Metal",
        desc: "Empty, clean plastic and metal containers can be processed into new materials.",
        items: [
          {
            name: "Water bottle",
            img: "img/Recycle/Water_bottle.PNG",
          },
        ],
      },

      paperCardboard: {
        label: "Recycling - Paper and Cardboard",
        desc: "Clean, dry paper and cardboard can become new paper products.",
        items: [
          {
            name: "Cardboard box",
            img: "img/Recycle/Cardboard_box.PNG",
          },
          {
            name: "Paper",
            img: "img/Recycle/Paper.PNG",
          },
          {
            name: "Paper bag",
            img: "img/Recycle/Paper_bag.PNG",
          },
        ],
      },

      glass: {
        label: "Recycling - Glass",
        desc: "Glass containers can be melted down and made into new glass products.",
        items: [],
      },

      aluminum: {
        label: "Recycling - Aluminum",
        desc: "Aluminum cans can be melted and remade repeatedly.",
        items: [
          {
            name: "Soda can",
            img: "img/Recycle/Soda_can.PNG",
          },
        ],
      },
    },
  },

  compost: {
    label: "Compost",
    color: COLORS[1],
    bin: "img/Asset/asset_compost.png",
    lid: "img/Asset/asset_compostlid.png",
    zone: {
      x: 0.61,
      y: 0.145,
      width: 0.205,
      height: 0.28,
    },

    categories: {
      foodScraps: {
        label: "Compost - Food Scraps",
        desc: "Food scraps break down into useful organic matter.",
        items: [
          {
            name: "Apple",
            img: "img/Compost/asset_apple.png",
          },
          {
            name: "Banana",
            img: "img/Compost/asset_banana.png",
          },
        ],
      },

      foodPaper: {
        label: "Compost - Food-Soiled Paper",
        desc: "Food-soiled paper can break down with other compost materials.",
        items: [
          {
            name: "Pizza box",
            img: "img/Compost/asset_pizzabox.png",
          },
        ],
      },

      bones: {
        label: "Compost - Bones",
        desc: "Bones are organic material that can break down in compost.",
        items: [
          {
            name: "Bone",
            img: "img/Compost/asset_bone.png",
          },
        ],
      },

      yardWaste: {
        label: "Compost - Yard Waste",
        desc: "Leaves and yard waste can decompose into nutrient-rich compost.",
        items: [
          {
            name: "Leaves",
            img: "img/Compost/asset_leaves.png",
          },
        ],
      },
    },
  },

  hazard: {
    label: "Hazardous Waste",
    color: COLORS[0],
    bin: "img/Asset/asset_hazard.png",
    lid: "img/Asset/asset_hazardlid.png",
    zone: {
      x: 0.185,
      y: 0.145,
      width: 0.2,
      height: 0.28,
    },

    categories: {
      batteries: {
        label: "Hazardous Waste - Batteries",
        desc: "",
        items: [
          {
            name: "Battery",
            img: "img/Hazard/asset_batteries.png",
            explanation:
              "Batteries can leak chemicals or cause fires if damaged.",
          },
        ],
      },

      electronics: {
        label: "Hazardous Waste - Electronics",
        desc: "",
        items: [],
      },

      flamLiqs: {
        label: "Hazardous Waste - Flammable Liquids",
        desc: "",
        items: [],
      },

      flamSolids: {
        label: "Hazardous Waste - Flammable Solids",
        desc: "",
        items: [],
      },

      corrosives: {
        label: "Hazardous Waste - Corrosives",
        desc: "",
        items: [
          {
            name: "Bleach",
            img: "img/Hazard/asset_bleach.png",
            explanation:
              "Bleach is corrosive and can harm people or contaminate water.",
          },
        ],
      },

      toxicChemicals: {
        label: "Hazardous Waste - Toxic Chemicals",
        desc: "",
        items: [],
      },

      reactiveChemicals: {
        label: "Hazardous Waste - Reactive Chemicals",
        desc: "",
        items: [],
      },

      pressurizedConts: {
        label: "Hazardous Waste - Pressurized Containers",
        desc: "",
        items: [],
      },

      autoFluids: {
        label: "Hazardous Waste - Automotive Fluids",
        desc: "",
        items: [],
      },

      medicineBeauty: {
        label: "Hazardous Waste - Medicine and Beauty Products",
        desc: "",
        items: [
          {
            name: "Medical capsule",
            img: "img/Hazard/asset_medicalcapsule.png",
            explanation:
              "Medical products may contain chemicals and need special disposal.",
          },
          {
            name: "Perfume",
            img: "img/Hazard/asset_perfume.png",
            explanation:
              "Perfume contains flammable chemicals and should not go down a drain.",
          },
        ],
      },
    },
  },
};

const NEEDLE_FEEDBACK = {
  name: "Loose needle",
  correctPlace: "Sharps disposal",
  explanation:
    "Never touch a loose needle. Keep away and report it for safe disposal.",
};

function getTrashItems() {
  const trashItems = [];

  for (const destination of Object.values(TRASH_DATA)) {
    for (const category of Object.values(destination.categories)) {
      for (const item of category.items) {
        trashItems.push({
          ...item,
          color: destination.color,
          correctPlace: category.label,
          categoryDescription: category.desc,
        });
      }
    }
  }

  return trashItems;
}

const ORB_SIZE = 64;
let MAX_ORBS_ON_SCREEN = 15;
let CENTER_KILL_RADIUS = 52;
const INITIAL_SPAWN_INTERVAL = 3600;
const MIN_SPAWN_INTERVAL = 280;
const SPAWN_RAMP_DURATION = 120000;

let orbs = [];
let missedItems = [];
let score = 0;
let highScore = 0;
let lives = 5;
let gameState = "menu";
let gameStartedAt = 0;
let lastSpawnAt = 0;
let draggedOrb = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let stage2Timer = 12000;
let stage3Timer = 26000;

async function setup() {
  const trashItems = getTrashItems();

  const [loadedConveyor, loadedDangerOrb, loadedTargets, loadedTrashImages] =
    await Promise.all([
      loadImage("img/Asset/asset_conveyorbelt.png"),
      loadImage("img/Danger/asset_syringe.png"),
      Promise.all(
        Object.values(TRASH_DATA).map(async (target) => ({
          bin: await loadImage(target.bin),
          lid: target.lid ? await loadImage(target.lid) : null,
        })),
      ),
      Promise.all(
        trashItems.map(async (item) => [item.img, await loadImage(item.img)]),
      ),
    ]);
  conveyorImage = loadedConveyor;
  dangerOrbImage = loadedDangerOrb;
  targetImages = loadedTargets;
  trashItemImages = Object.fromEntries(loadedTrashImages);
  const savedHighScore = Number(
    localStorage.getItem("clash-of-trash-high-score"),
  );
  highScore =
    Number.isFinite(savedHighScore) && savedHighScore >= 0 ? savedHighScore : 0;

  const gameCanvas = createCanvas(720, 720);
  gameCanvas.elt.setAttribute("aria-label", "Clash of Trash");
  gameCanvas.parent("game");
  textFont("Arial");
}

function draw() {
  background("#f4f4f4");
  drawMap();
  updateHud();

  if (gameState === "menu") {
    drawMenu();
    return;
  }

  if (gameState === "playing") {
    updateGame();
  }

  drawOrbs();
  if (gameState === "ready") {
    drawOverlay("ready");
  } else if (gameState === "over") {
    drawOverlay("over");
  } else if (gameState === "feedback") {
    drawFeedbackWindow();
  }
}

function drawMenu() {
  noStroke();
  fill(255, 255, 255, 230);
  rectMode(CENTER);
  rect(width / 2, height / 2, 360, 260);

  fill("#202020");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(28);
  text("CLASH OF TRASH", width / 2, height / 2 - 65);

  fill("#202020");
  rect(width / 2, height / 2 + 25, 150, 50);

  fill("white");
  textSize(16);
  text("PLAY", width / 2, height / 2 + 25);

  rectMode(CORNER);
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
    if (
      lid &&
      (gameState !== "playing" || !pointInTarget(mouseX, mouseY, target))
    ) {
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

      if (
        !orb.isDanger &&
        segmentTouchesCenter(previousX, previousY, orb.x, orb.y)
      ) {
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
        [
          { x: centerX, y: topLaneY },
          { x: centerX, y: centerY },
        ],
        [
          { x: leftLaneX, y: centerY },
          { x: centerX, y: centerY },
        ],
      ],
    },
    {
      x: rightLaneX,
      y: topLaneY,
      routes: [
        [
          { x: centerX, y: topLaneY },
          { x: centerX, y: centerY },
        ],
        [
          { x: rightLaneX, y: centerY },
          { x: centerX, y: centerY },
        ],
      ],
    },
    {
      x: rightLaneX,
      y: bottomLaneY,
      routes: [
        [
          { x: centerX, y: bottomLaneY },
          { x: centerX, y: centerY },
        ],
        [
          { x: rightLaneX, y: centerY },
          { x: centerX, y: centerY },
        ],
      ],
    },
    {
      x: leftLaneX,
      y: bottomLaneY,
      routes: [
        [
          { x: centerX, y: bottomLaneY },
          { x: centerX, y: centerY },
        ],
        [
          { x: leftLaneX, y: centerY },
          { x: centerX, y: centerY },
        ],
      ],
    },
  ];

  const activeCorners = [corners[0]];
  if (elapsed >= stage2Timer) activeCorners.push(corners[2]);
  if (elapsed >= stage3Timer) activeCorners.push(corners[1], corners[3]);

  const corner = random(activeCorners);
  const isDanger = random() < 0.05;
  const trashItems = getTrashItems();
  const item = isDanger ? null : random(trashItems);

  const waypoints = random(corner.routes).map((waypoint) => ({
    ...waypoint,
  }));

  const orb = {
    x: corner.x,
    y: corner.y,
    waypoints,
    color: isDanger ? null : item.color,
    image: isDanger ? dangerOrbImage : trashItemImages[item.img],
    rotation: random(TWO_PI),
    isDanger,
    item,
  };

  orbs.push(orb);
}

function segmentTouchesCenter(x1, y1, x2, y2) {
  const centerX = width / 2;
  const centerY = height / 2;
  const segmentX = x2 - x1;
  const segmentY = y2 - y1;
  const lengthSquared = segmentX * segmentX + segmentY * segmentY;
  const projection =
    lengthSquared === 0
      ? 0
      : constrain(
          ((centerX - x1) * segmentX + (centerY - y1) * segmentY) /
            lengthSquared,
          0,
          1,
        );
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
      image(orb.image, -ORB_SIZE / 2, -ORB_SIZE / 2, ORB_SIZE, ORB_SIZE);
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
  const windowWidth = 400;
  const windowHeight = type === "ready" ? 240 : 280;

  stroke("#202020");
  strokeWeight(1);
  fill("white");
  rectMode(CENTER);
  rect(width / 2, height / 2, windowWidth, windowHeight);

  noStroke();
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  fill("#202020");
  textSize(28);

  text(
    type === "ready" ? "CLASH OF TRASH" : "GAME OVER",
    width / 2,
    height / 2 - 60,
  );

  textStyle(NORMAL);
  fill("#333333");
  textSize(12);

  if (type === "ready") {
    text("Drag waste to its matching bin.", width / 2, height / 2 - 30);

    text("Misdrops and missed waste cost a life.", width / 2, height / 2 - 10);

    text(
      "Ignore the syringe; touching it costs a life.",
      width / 2,
      height / 2 + 10,
    );

    fill("#202020");
    textStyle(BOLD);
    textSize(13);
    text("CLICK TO START", width / 2, height / 2 + 48);
  } else {
    text(
      "Score: " + score + "    Best: " + highScore,
      width / 2,
      height / 2 - 25,
    );

    fill("#202020");
    rectMode(CENTER);
    rect(width / 2, height / 2 + 25, 240, 46);

    fill("white");
    textStyle(BOLD);
    textSize(12);
    text("SEE WHAT YOU MISSED", width / 2, height / 2 + 25);

    fill("#202020");
    textSize(13);
    text("CLICK TO PLAY AGAIN", width / 2, height / 2 + 85);
  }

  rectMode(CORNER);
}

function drawFeedbackWindow() {
  fill("white");
  stroke("#202020");
  rectMode(CENTER);
  rect(width / 2, height / 2, 600, 520);

  noStroke();
  fill("#202020");

  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(22);
  text("WHAT YOU MISSED", width / 2, height / 2 - 205);

  if (missedItems.length === 0) {
    textStyle(NORMAL);
    textSize(12);
    text("Great job! You did not miss any items.", width / 2, height / 2 - 150);
  } else {
    textAlign(LEFT, TOP);

    let y = height / 2 - 170;

    for (const item of missedItems) {
      textStyle(BOLD);
      textSize(20);

      const itemLabel = item.name + " → " + item.correctPlace;
      const labelHeight = drawWrappedText(itemLabel, 90, y, 520, 22);

      y += labelHeight + 8;

      textStyle(NORMAL);
      textSize(16);

      const explanationHeight = drawWrappedText(
        item.explanation || item.categoryDescription,
        90,
        y,
        520,
        20,
      );

      y += explanationHeight + 25;
    }
  }

  function drawWrappedText(message, x, y, maxWidth, lineHeight) {
    const words = message.split(" ");
    const lines = [];
    let currentLine = "";

    for (const word of words) {
      const testLine = currentLine ? currentLine + " " + word : word;

      if (textWidth(testLine) > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    for (let i = 0; i < lines.length; i++) {
      text(lines[i], x, y + i * lineHeight);
    }

    return lines.length * lineHeight;
  }

  fill("#202020");
  rectMode(CENTER);
  rect(width / 2, height / 2 + 215, 120, 36);

  fill("white");
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(12);
  text("CLOSE", width / 2, height / 2 + 215);

  rectMode(CORNER);
}

function mousePressed() {
  if (gameState === "menu") {
    const playButtonY = height / 2 + 25;

    if (
      mouseX >= width / 2 - 75 &&
      mouseX <= width / 2 + 75 &&
      mouseY >= playButtonY - 25 &&
      mouseY <= playButtonY + 25
    ) {
      gameState = "ready";
    }

    return false;
  }
  if (gameState === "over") {
    const feedbackButtonY = height / 2 + 25;
    const playAgainY = height / 2 + 85;

    if (
      mouseX >= width / 2 - 120 &&
      mouseX <= width / 2 + 120 &&
      mouseY >= feedbackButtonY - 23 &&
      mouseY <= feedbackButtonY + 23
    ) {
      gameState = "feedback";
      return false;
    }

    if (
      mouseX >= width / 2 - 150 &&
      mouseX <= width / 2 + 150 &&
      mouseY >= playAgainY - 24 &&
      mouseY <= playAgainY + 24
    ) {
      startGame();
      return false;
    }

    return false;
  }

  if (gameState === "feedback") {
    const closeButtonY = height / 2 + 215;

    if (
      mouseX >= width / 2 - 60 &&
      mouseX <= width / 2 + 60 &&
      mouseY >= closeButtonY - 18 &&
      mouseY <= closeButtonY + 18
    ) {
      gameState = "over";
      return false;
    }

    return false;
  }
  if (gameState === "ready") {
    const promptY = height / 2 + 48;
    if (
      mouseY >= promptY - 24 &&
      mouseY <= promptY + 24 &&
      mouseX >= width / 2 - 150 &&
      mouseX <= width / 2 + 150
    ) {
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
      if (
        orb.isDanger &&
        dist(draggedOrb.x, draggedOrb.y, orb.x, orb.y) <= ORB_SIZE
      ) {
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
  return getTargets().find((target) => pointInTarget(x, y, target)) || null;
}

function pointInTarget(x, y, target) {
  return (
    x >= target.x &&
    x <= target.x + target.width &&
    y >= target.y &&
    y <= target.y + target.height
  );
}

function getTargets() {
  return Object.values(TRASH_DATA).map((destination) => ({
    x: destination.zone.x * width,
    y: destination.zone.y * height,
    width: destination.zone.width * width,
    height: destination.zone.height * height,
    color: destination.color,
  }));
}

function recordMissedItem(item) {
  if (!item) return;

  const alreadyRecorded = missedItems.some(
    (missedItem) => missedItem.name === item.name,
  );

  if (!alreadyRecorded) {
    missedItems.push(item);
  }
}

function loseLife(index) {
  const missedOrb = orbs[index];

  if (missedOrb) {
    if (missedOrb.isDanger) {
      recordMissedItem(NEEDLE_FEEDBACK);
    } else {
      recordMissedItem(missedOrb.item);
    }
  }

  orbs.splice(index, 1);

  if (draggedOrb && !orbs.includes(draggedOrb)) {
    draggedOrb = null;
  }

  lives--;

  if (lives <= 0) {
    endGame();
  }
}

function startGame() {
  score = 0;
  lives = 5;
  orbs = [];
  missedItems = [];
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
  return (count * INITIAL_SPAWN_INTERVAL) / interval;
}

function getSpawnInterval(elapsed) {
  const progress = min(1, elapsed / SPAWN_RAMP_DURATION);
  return (
    INITIAL_SPAWN_INTERVAL -
    (INITIAL_SPAWN_INTERVAL - MIN_SPAWN_INTERVAL) * progress
  );
}

function saveHighScore(value) {
  localStorage.setItem("clash-of-trash-high-score", String(value));
}
