/* ============ Constants & config references ============ */
const TRANSITION_DURATION = config.movement.transitionDuration;
const INTRO_DURATION = config.movement.introDuration;
const SWIPE_THRESHOLD = config.movement.swipeThreshold;
const CUT_FLIGHT = config.cutscene.flightDuration;
const CUT_DROP = config.cutscene.dropDuration;
const CUT_ROOF = config.cutscene.roofDuration;
const CUT_CHIMNEY = config.cutscene.chimneyDuration;
const CUTSCENE_TOTAL = 14;
const CHILD_WAKE_RATE = config.stealth.childWakeRate;
const WAKE_DECAY = config.stealth.wakeMeterDecay;
const WAKE_MAX = config.stealth.wakeMeterMax;
const WAKE_WARNING = config.stealth.wakeWarningThreshold;
const P = config.perspective;
const HUD_CFG = config.hud;
const VISUALS = config.visuals;
const LEVELS = config.levels;
const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
};
const DIR_ORDER = ["up", "down", "left", "right"];

/* ============ Global game state ============ */
let canvas, ctx, dpr = 1;
let viewW = 0, viewH = 0;
let images = {};
let state = "loading";
let levelIndex = 0;
let levelCfg = null;
let gridCols = 0, gridRows = 0;
let rooms = [];
let current = { cx: 0, cy: 0 };
let timeLeft = 0;
let wake = 0;
let presentsCollected = 0;
let totalPresents = 0;
let introT = 0;
let transition = null;
let particles = [];
let rafId = 0;
let lastTs = 0;
let toastTimer = 0;
let gameTime = 0;
let ambientTimer = 0;
let alarmPlayed = false;
let cutsceneT = 0;
let cutsceneGifts = [];
let giftsDropped = false;
let cutsceneDust = false;
let levelStars = [];
let unlockedLevel = 0;
const touchStart = { x: 0, y: 0, active: false };

/* ============ Asset references ============ */
const IMAGE_IDS = [
  "player_santa", "sleeping_child", "christmas_tree", "present_item",
  "house_interior_background", "chimney_entry", "exit_door",
  "christmas_wreath", "timer_ui_icon", "present_ui_icon",
  "snowy_house_exterior", "santa_sleigh", "guard_patroller", "creaky_floor_obstacle"
];

/* ============ Utility functions ============ */
function randInt(n) { return Math.floor(Math.random() * n); }
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function pickColor(list) { return list[randInt(list.length)]; }
function roomKey(cx, cy) { return cx + "," + cy; }
function inGrid(cx, cy) { return cx >= 0 && cy >= 0 && cx < gridCols && cy < gridRows; }
function oppositeDir(dirName) {
  if (dirName === "up") return "down";
  if (dirName === "down") return "up";
  if (dirName === "left") return "right";
  return "left";
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  toastTimer = 1.8;
}

function formatTime(secs) {
  const s = Math.max(0, Math.ceil(secs));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m + ":" + (r < 10 ? "0" : "") + r;
}

/* ============ Particle effects ============ */
function addParticle(p) {
  if (particles.length >= VISUALS.particleCap) particles.shift();
  particles.push(p);
}

function spawnBurst(px, py, count, colors, speed, size, gravity) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = speed * (0.35 + Math.random() * 0.85);
    const life = 0.5 + Math.random() * 0.6;
    addParticle({
      x: px, y: py,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: life, maxLife: life,
      color: pickColor(colors),
      size: size * (0.7 + Math.random() * 0.7),
      gravity: gravity,
      twinkle: Math.random() * Math.PI * 2
    });
  }
}

function spawnConfetti() {
  for (let i = 0; i < 80; i++) {
    const life = 1.6 + Math.random() * 1.4;
    addParticle({
      x: Math.random() * viewW,
      y: -20 - Math.random() * viewH * 0.35,
      vx: (Math.random() - 0.5) * 40,
      vy: 70 + Math.random() * 110,
      life: life, maxLife: life,
      color: pickColor(VISUALS.sparkleColors),
      size: 4 + Math.random() * 5,
      gravity: 30,
      twinkle: Math.random() * Math.PI * 2
    });
  }
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.twinkle += dt * 8;
  }
}

function renderParticles() {
  if (!particles.length) return;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const t = p.life / p.maxLife;
    const flicker = 0.65 + 0.35 * Math.sin(p.twinkle);
    ctx.globalAlpha = clamp(t, 0, 1) * flicker;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/* ============ UI visibility management ============ */
function showUI(id) {
  const layers = document.querySelectorAll(".ui-layer");
  for (let i = 0; i < layers.length; i++) layers[i].classList.remove("active");
  if (id) document.getElementById(id).classList.add("active");
  if (id === "menu-ui") renderRoadmap();
}
function hideAllUI() { showUI(null); }

function setHUD() {
  document.getElementById("level-pill").textContent = "House " + (levelIndex + 1);
  document.getElementById("timer-text").textContent = formatTime(timeLeft);
  const timerPill = document.getElementById("timer-pill");
  if (timeLeft <= HUD_CFG.warningTime) timerPill.classList.add("warning");
  else timerPill.classList.remove("warning");
  document.getElementById("present-text").textContent = presentsCollected + "/" + totalPresents;
}

function setDeliverButtonVisible(visible) {
  document.getElementById("deliver-btn").style.display = visible ? "flex" : "none";
}

function renderRoadmap() {
  const container = document.getElementById("roadmap");
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < LEVELS.length; i++) {
    const node = document.createElement("button");
    const unlocked = i <= unlockedLevel;
    const stars = levelStars[i] || 0;
    node.className = "road-node" + (unlocked ? "" : " locked");
    node.setAttribute("aria-label", unlocked ? "House " + (i + 1) : "Locked house " + (i + 1));
    const house = document.createElement("span");
    house.className = "road-house";
    house.textContent = "House " + (i + 1);
    const starsEl = document.createElement("span");
    starsEl.className = "road-stars";
    starsEl.textContent = unlocked ? (starString(stars) || "☆☆☆") : "☆☆☆";
    const lock = document.createElement("span");
    lock.className = "road-lock";
    lock.textContent = unlocked ? "" : "🔒";
    node.appendChild(house);
    node.appendChild(starsEl);
    if (!unlocked) node.appendChild(lock);
    if (unlocked) {
      node.addEventListener("click", function () {
        startLevel(i);
      });
    }
    container.appendChild(node);
  }
}

function starString(count) {
  let out = "";
  for (let i = 0; i < 3; i++) out += i < count ? "★" : "☆";
  return out;
}

/* ============ House / room generation ============ */
function generateHouse(idx) {
  const cfg = LEVELS[idx];
  levelCfg = cfg;
  gridCols = cfg.gridCols;
  gridRows = cfg.gridRows;
  rooms = [];
  for (let y = 0; y < gridRows; y++) {
    const row = [];
    for (let x = 0; x < gridCols; x++) {
      row.push({
        cx: x, cy: y,
        child: false,
        present: false,
        presentTaken: false,
        tree: false,
        start: false,
        visited: false,
        mazeVisited: false,
        doors: { up: false, down: false, left: false, right: false }
      });
    }
    rooms.push(row);
  }

  const startCx = Math.floor(gridCols / 2);
  const startCy = Math.floor(gridRows / 2);
  const startRoom = rooms[startCy][startCx];
  startRoom.start = true;
  startRoom.visited = true;
  startRoom.mazeVisited = true;

  const mazeStack = [startRoom];
  while (mazeStack.length) {
    const room = mazeStack[mazeStack.length - 1];
    const options = [];
    for (let i = 0; i < DIR_ORDER.length; i++) {
      const dir = DIR_ORDER[i];
      const d = DIRS[dir];
      const next = getRoom(room.cx + d.x, room.cy + d.y);
      if (next && !next.mazeVisited) options.push({ dir: dir, room: next });
    }
    if (!options.length) {
      mazeStack.pop();
      continue;
    }
    const choice = options[randInt(options.length)];
    room.doors[choice.dir] = true;
    choice.room.doors[oppositeDir(choice.dir)] = true;
    choice.room.mazeVisited = true;
    mazeStack.push(choice.room);
  }

  let treeRoom = startRoom;
  let bestDist = -1;
  const mazeQueue = [{ room: startRoom, dist: 0 }];
  const seen = {};
  seen[roomKey(startCx, startCy)] = true;
  while (mazeQueue.length) {
    const item = mazeQueue.shift();
    const room = item.room;
    if (item.dist > bestDist || (item.dist === bestDist && Math.random() < 0.35)) {
      bestDist = item.dist;
      treeRoom = room;
    }
    for (let i = 0; i < DIR_ORDER.length; i++) {
      const dir = DIR_ORDER[i];
      if (!room.doors[dir]) continue;
      const d = DIRS[dir];
      const next = getRoom(room.cx + d.x, room.cy + d.y);
      const key = roomKey(next.cx, next.cy);
      if (!seen[key]) {
        seen[key] = true;
        mazeQueue.push({ room: next, dist: item.dist + 1 });
      }
    }
  }
  treeRoom.tree = true;

  const freeRooms = [];
  for (let y = 0; y < gridRows; y++) {
    for (let x = 0; x < gridCols; x++) {
      const r = rooms[y][x];
      if (!r.start && !r.tree) freeRooms.push(r);
    }
  }
  for (let i = freeRooms.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    const tmp = freeRooms[i]; freeRooms[i] = freeRooms[j]; freeRooms[j] = tmp;
  }

  let cursor = 0;
  for (let i = 0; i < cfg.children && cursor < freeRooms.length; i++, cursor++) {
    freeRooms[cursor].child = true;
  }
  totalPresents = 0;
  for (let i = 0; i < cfg.presents && cursor < freeRooms.length; i++, cursor++) {
    freeRooms[cursor].present = true;
    totalPresents++;
  }

  current = { cx: startCx, cy: startCy };
}

function getRoom(cx, cy) {
  if (!inGrid(cx, cy)) return null;
  return rooms[cy][cx];
}

function currentRoom() {
  return rooms[current.cy][current.cx];
}

function neighborRoom(cx, cy, dirName) {
  const d = DIRS[dirName];
  const next = getRoom(cx + d.x, cy + d.y);
  if (!next || !getRoom(cx, cy).doors[dirName]) return null;
  return next;
}

/* ============ Star rating & delivery ============ */
function computeStars(collected, total) {
  if (collected >= total) return 3;
  if (collected >= 3) return 2;
  return 1;
}

function deliverGifts() {
  if (state !== "playing") return;
  const room = currentRoom();
  if (!room.tree) return;
  setDeliverButtonVisible(false);
  placingT = 0;
  state = "placing";
  lib.playSound("pickup_sound", { volume: 0.8 });
}

/* ============ Game object setup ============ */
function startLevel(idx, story) {
  levelIndex = idx;
  generateHouse(idx);
  clearPuzzle();
  addExtras();
  placingT = 0;
  document.getElementById("toast").classList.remove("show");
  toastTimer = 0;
  jumpT = hideT = hideCool = hazardT = 0;
  timeLeft = levelCfg.timeLimit;
  wake = 0;
  presentsCollected = 0;
  particles = [];
  gameTime = 0;
  ambientTimer = 0;
  introT = 0;
  transition = null;
  alarmPlayed = false;
  cutsceneT = 0;
  cutsceneGifts = [];
  giftsDropped = false;
  cutsceneDust = false;
  setDeliverButtonVisible(false);
  state = "cutscene";
  hideAllUI();
  const skipStory = storySeen && !story;
  storySeen = true;
  setHUD();
  lib.playMusic("background_music", { volume: 0.45 });
  lib.playSound("footstep_sound", { volume: 0.5 });
  lastTs = 0;
  if (skipStory) beginIntro();
}

let storySeen = false;

/* ============ Input handling ============ */
function tryMove(dirName) {
  if (state !== "playing") return;
  const nr = neighborRoom(current.cx, current.cy, dirName);
  if (!nr) {
    showToast("A solid decorated wall — no door this way.");
    lib.playSound("creak_sound", { volume: 0.35 });
    return;
  }
  if (currentRoom().locked[dirName]) { openPuzzle(dirName); return; }
  if (!canLeave()) return;
  transition = {
    dir: dirName,
    t: 0,
    fromCx: current.cx,
    fromCy: current.cy,
    toCx: nr.cx,
    toCy: nr.cy
  };
  state = "transition";
  setDeliverButtonVisible(false);
  lib.playSound("door_sound", { volume: 0.7 });
}

function finishTransition() {
  current.cx = transition.toCx;
  current.cy = transition.toCy;
  const room = currentRoom();
  const firstVisit = !room.visited;
  room.visited = true;
  transition = null;
  state = "playing";
  const special = room.hazard || room.cookie;
  enterRoom();
  if (special) return;
  if (room.tree) {
    showToast("You found the Christmas tree! Press Deliver Gifts when ready.");
  } else if (firstVisit) {
    if (room.child) showToast("A child is waiting here... leave quickly!");
    else if (room.present && !room.presentTaken) showToast("A present glints in the corner!");
    else showToast("An empty decorated room. Keep searching.");
  }
}

function tryCollectPresent() {
  const room = currentRoom();
  if (room.present && !room.presentTaken) {
    room.presentTaken = true;
    presentsCollected++;
    lib.playSound("pickup_sound", { volume: 0.75 });
    const pos = projectPoint(0.72, 0.42);
    spawnBurst(pos.x, pos.y, 16, VISUALS.pickupColors, 95, 4, 14);
    showToast("Present swiped! (" + presentsCollected + " total)");
    setHUD();
  }
}

function canvasPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return { x: clientX - rect.left, y: clientY - rect.top };
}

function doorDirAtPoint(pt) {
  const fx = pt.x / viewW;
  const fy = pt.y / viewH;
  const horizon = P.horizonRatio;
  if (fy > horizon + 0.05 && fy < P.farBottomRatio + 0.12 && Math.abs(fx - 0.5) < P.farHalfWidthRatio - 0.08) return "up";
  if (fy > horizon && fy < 0.9 && fx < 0.46 - P.farHalfWidthRatio) return "left";
  if (fy > horizon && fy < 0.9 && fx > 0.54 + P.farHalfWidthRatio) return "right";
  if (fy > 0.84 && Math.abs(fx - 0.5) < 0.28) return "down";
  return null;
}

function setupInput() {
  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    const pt = canvasPoint(e.clientX, e.clientY);
    touchStart.x = pt.x; touchStart.y = pt.y; touchStart.active = true;
  });
  canvas.addEventListener("pointercancel", function () { touchStart.active = false; });
  canvas.addEventListener("pointerup", function (e) {
    if (!touchStart.active) return;
    touchStart.active = false;
    if (state === "cutscene") { beginIntro(); return; }
    if (state !== "playing") return;
    const pt = canvasPoint(e.clientX, e.clientY);
    const dx = pt.x - touchStart.x, dy = pt.y - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > SWIPE_THRESHOLD) {
      if (Math.abs(dx) > Math.abs(dy)) tryMove(dx > 0 ? "right" : "left");
      else tryMove(dy > 0 ? "down" : "up");
      return;
    }
    const room = currentRoom();
    if (room.present && !room.presentTaken) {
      const p = projectPoint(0.72, 0.42);
      if (Math.hypot(pt.x - p.x, pt.y - p.y + 25) < 55) { tryCollectPresent(); return; }
    }
    const m = downMarker();
    if (room.doors.down && Math.hypot(pt.x - m.x, pt.y - m.y) < 36) { tryMove("down"); return; }
    const dir = doorDirAtPoint(pt);
    if (dir) tryMove(dir);
  });

  DIR_ORDER.forEach(function (dir) { onClick("btn-" + dir, function () { tryMove(dir); }); });
  onClick("deliver-btn", deliverGifts);
  onClick("pause-btn", pauseGame);
  onClick("action-btn", doAction);
  onClick("puzzle-close", closePuzzle);
  onClick("story-btn", function () { startLevel(0, true); });
  onClick("resume-btn", resumeGame);
  onClick("restart-pause-btn", function () { startLevel(levelIndex); });
  onClick("quit-pause-btn", goToMenu);
  onClick("end-secondary-btn", goToMenu);
  onClick("end-primary-btn", function () { startLevel(nextLevelAfterEnd); });
  onClick("start-btn", function () {
    let idx = 0;
    while (idx < unlockedLevel && levelStars[idx]) idx++;
    startLevel(idx);
  });

  window.addEventListener("keydown", function (e) {
    const keys = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key; /* Caps Lock / Shift */
    if (keys[key]) { e.preventDefault(); tryMove(keys[key]); }
    else if (e.key === "Escape") { if (state === "puzzle") closePuzzle(); else if (state === "paused") resumeGame(); else pauseGame(); }
    else if (e.key === " " && state === "playing" && currentRoom().hazard) { e.preventDefault(); doAction(); }
    else if (e.key === "Enter" || e.key === " ") {
      if (state === "cutscene") { e.preventDefault(); beginIntro(); }
      else if (state === "playing" && currentRoom().tree) { e.preventDefault(); deliverGifts(); }
    }
  });
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", function () { if (document.hidden) { pauseGame(); stopMusic(); }
    else if (state === "puzzle" || state === "placing") lib.playMusic("background_music", { volume: 0.45 });
  });
}

function onClick(id, fn) { document.getElementById(id).addEventListener("click", fn); }

/* ============ Pause, menu, end of round ============ */
let pausedFrom = "playing";
let nextLevelAfterEnd = 0;
let roomTime = 0;
const SAVE_KEY = "santasSilentNight";

function stopMusic() { if (typeof lib.stopMusic === "function") lib.stopMusic(); }

function pauseGame() {
  if (["playing", "transition", "intro", "cutscene"].indexOf(state) < 0) return;
  pausedFrom = state;
  state = "paused";
  stopMusic();
  showUI("pause-ui");
}

function resumeGame() {
  if (state !== "paused") return;
  state = pausedFrom;
  hideAllUI();
  lib.playMusic("background_music", { volume: 0.45 });
}

function goToMenu() {
  state = "menu";
  particles = [];
  setDeliverButtonVisible(false);
  stopMusic();
  showUI("menu-ui");
}

function endGame(won, message) {
  state = "ended";
  transition = null;
  setDeliverButtonVisible(false);
  stopMusic();
  nextLevelAfterEnd = levelIndex;
  document.getElementById("toast").classList.remove("show");
  if (won) {
    unlockedLevel = Math.max(unlockedLevel, Math.min(levelIndex + 1, LEVELS.length - 1));
    nextLevelAfterEnd = Math.min(levelIndex + 1, LEVELS.length - 1);
    saveProgress();
    lib.playSound("deliver_sound", { volume: 0.8 });
    lib.playSound("win_sound", { volume: 0.7 });
    spawnConfetti();
  } else {
    lib.playSound("lose_sound", { volume: 0.7 });
  }
  const last = levelIndex === LEVELS.length - 1;
  document.getElementById("end-title").textContent = won ? (last ? "Christmas Saved!" : "House Cleared!") : "Oh no!";
  document.getElementById("end-message").textContent = message;
  document.getElementById("end-stats").innerHTML =
    (won ? "<div><b>" + starString(computeStars(presentsCollected, totalPresents)) + "</b></div>" : "") +
    "Gifts: <b>" + presentsCollected + "/" + totalPresents + "</b> &middot; Time left: <b>" + formatTime(timeLeft) + "</b>";
  document.getElementById("end-primary-btn").textContent = !won ? "Try Again" : (last ? "Play Again" : "Next House");
  showUI("end-ui");
}

function saveProgress() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ stars: levelStars, unlocked: unlockedLevel })); } catch (e) {}
}

function loadProgress() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (d) { levelStars = d.stars || []; unlockedLevel = clamp(d.unlocked || 0, 0, LEVELS.length - 1); }
  } catch (e) {}
}

/* ============ Update ============ */
function beginIntro() {
  state = "intro";
  introT = 0;
  gameTime = 0;
  cutsceneGifts = [];
  particles = [];
  const p = projectPoint(0.5, 0.5);
  spawnBurst(p.x, p.y, 30, [VISUALS.dustColor], 110, 5, 20);
}

let placingT = 0;

function finishDelivery() {
  const stars = computeStars(presentsCollected, totalPresents);
  levelStars[levelIndex] = Math.max(stars, levelStars[levelIndex] || 0);
  endGame(true, "Presents delivered under the tree! You earned " + stars + " star" + (stars === 1 ? "" : "s") + ".");
}

function update(dt) {
  if (state === "paused") return;
  gameTime += dt;
  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) document.getElementById("toast").classList.remove("show");
  }
  updateParticles(dt);

  updateActionButton();
  if (state === "placing") {
    placingT += dt;
    if (placingT > 2) finishDelivery();
    return;
  }
  if (state === "cutscene") {
    cutsceneT += dt;
    if (cutsceneT >= CUTSCENE_TOTAL) beginIntro();
    return;
  }
  if (state === "intro") {
    introT += dt;
    if (introT >= INTRO_DURATION) { state = "playing"; roomTime = 0; showToast("Find the gifts and the tree. Hush!"); }
    return;
  }
  if (state !== "playing" && state !== "transition") return;

  timeLeft = Math.max(0, timeLeft - dt);
  if (state === "transition") {
    transition.t += dt / TRANSITION_DURATION;
    if (transition.t >= 1) { finishTransition(); roomTime = 0; }
  } else {
    roomTime += dt;
  }

  updateHazards(dt);
  const room = currentRoom();
  if (state === "playing" && room.child) wake = Math.min(WAKE_MAX, wake + CHILD_WAKE_RATE * dt);
  else wake = Math.max(0, wake - WAKE_DECAY * dt);

  if (wake >= WAKE_WARNING && !alarmPlayed) {
    alarmPlayed = true;
    lib.playSound("alarm_sound", { volume: 0.6 });
    showToast("Shh! You're about to be spotted!");
  } else if (wake < WAKE_WARNING * 0.6) {
    alarmPlayed = false;
  }

  if (state === "playing" && roomTime > 0.5) tryCollectPresent();
  setDeliverButtonVisible(state === "playing" && room.tree);
  setHUD();
  document.getElementById("hint-bar").style.opacity = gameTime > 8 ? 0 : 1;

  if (Math.random() < VISUALS.ambientSparkleRate * dt * 6) {
    spawnBurst(Math.random() * viewW, viewH * (0.2 + Math.random() * 0.4), 1, VISUALS.sparkleColors, 8, 2.5, 6);
  }

  if (wake >= WAKE_MAX) endGame(false, room.child ? "A child spotted Santa! Don't linger where children wait." :
    room.hazard === "guard" ? "The watchman spotted Santa! Hide while he looks." : "Too much noise! The house woke up.");
  else if (timeLeft <= 0) endGame(false, "Time ran out before the gifts reached the tree.");
}

/* ============ Room rendering ============ */
/* u: 0 = left edge of floor, 1 = right. depth: 0 = near, 1 = far wall. */
function projectPoint(u, depth) {
  const half = lerp(P.nearHalfWidthRatio, P.farHalfWidthRatio, depth) * viewW;
  return { x: viewW / 2 + (u - 0.5) * 2 * half, y: lerp(P.nearBottomRatio, P.farBottomRatio, depth) * viewH };
}

function farTopY() {
  return (P.horizonRatio - (P.farBottomRatio - P.horizonRatio) * P.ceilingLiftRatio) * viewH;
}

function downMarker() { return { x: viewW / 2, y: viewH * 0.9 }; }

function poly(points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  points.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
  ctx.closePath();
  ctx.fill();
}

function gradient(y0, y1, c0, c1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  return g;
}

/* Draws an asset anchored at its bottom centre, or an emoji if it failed to load. */
function sprite(id, x, y, size, emoji) {
  if (images[id]) { ctx.drawImage(images[id], x - size / 2, y - size, size, size); return; }
  ctx.font = Math.round(size * 0.8) + "px Cafenty, Caveat, cursive";
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.fillStyle = "#fff";
  ctx.fillText(emoji, x, y);
  ctx.textBaseline = "alphabetic";
}

function drawGarland(x0, x1, y, sag) {
  ctx.strokeStyle = VISUALS.garlandColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
  ctx.stroke();
  const colors = VISUALS.garlandLightColors;
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(gameTime * 3 + i * 1.7);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(lerp(x0, x1, t), y + 4 * sag * t * (1 - t) + 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawSanta() {
  const unit = Math.min(viewW, viewH) * P.objectBaseSizeRatio;
  const home = currentRoom().tree ? { u: 0.3, d: 0.55 } : { u: 0.5, d: 0.5 };
  let p = projectPoint(home.u, home.d);
  let size = unit * 1.35, alpha = 1;
  if (state === "intro" || (state === "paused" && pausedFrom === "intro")) {
    const t = clamp(introT / INTRO_DURATION, 0, 1);
    p.y = lerp(viewH * 0.3, p.y, t * t);
    alpha = clamp(t * 2, 0, 1);
  } else if (transition) {
    const t = transition.t;
    const goal = { up: [0.5, 1], down: [0.5, 0], left: [0, 0.5], right: [1, 0.5] }[transition.dir];
    const q = projectPoint(goal[0], goal[1]);
    p = { x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t) };
    if (transition.dir === "up") size *= lerp(1, 0.6, t);
    alpha = 1 - t * 0.6;
  }
  const lift = Math.sin(Math.PI * (1 - jumpT / 0.6)) * (jumpT > 0 ? unit * 0.75 : 0);
  const hiding = hideT > 0;
  ctx.globalAlpha = alpha * (hiding ? 0.75 : 1);
  box(p.x - size * 0.22, p.y - 5, size * 0.44, 9, 5, "rgba(0,0,0,0.3)");
  drawSantaFigure(p.x, p.y - lift, size, {
    walk: transition ? gameTime * 16 : null, arms: jumpT > 0 ? "up" : null,
    squash: hiding ? 0.55 : 1 + Math.sin(gameTime * 3) * 0.012, sack: presentsCollected > 0
  });
  if (hiding) { box(p.x - size * 0.4, p.y - size * 0.36, size * 0.8, size * 0.38, 14, "#5d7f4a"); box(p.x - size * 0.4, p.y - size * 0.36, size * 0.8, 10, 5, "#75995f"); }
  ctx.globalAlpha = 1;
}

/* ============ Overlays: wake meter & minimap ============ */
function renderOverlays() {
  const top = 68, m = HUD_CFG.minimapMargin, size = HUD_CFG.minimapSize;
  const barW = Math.min(150, viewW * 0.4);
  ctx.fillStyle = VISUALS.wakeBarBg;
  ctx.beginPath(); ctx.roundRect(m, top, barW, 14, 7); ctx.fill();
  if (wake > 0) {
    ctx.fillStyle = wake >= WAKE_WARNING ? VISUALS.wakeBarColor : VISUALS.wakeBarSafeColor;
    ctx.beginPath(); ctx.roundRect(m, top, barW * wake / WAKE_MAX, 14, 7); ctx.fill();
  }
  ctx.fillStyle = "#ffe6b0"; ctx.font = "bold 15px Cafenty, Caveat, cursive"; ctx.textAlign = "left";
  ctx.fillText("Spotted meter", m + 2, top + 28);

  const x0 = viewW - size - m, cell = size / gridCols;
  ctx.fillStyle = "rgba(14,6,24,0.7)";
  ctx.beginPath(); ctx.roundRect(x0 - 4, top - 4, size + 8, size + 8, 10); ctx.fill();
  rooms.forEach(function (row) {
    row.forEach(function (r) {
      const x = x0 + r.cx * cell, y = top + r.cy * cell;
      const here = r.cx === current.cx && r.cy === current.cy;
      ctx.fillStyle = here ? VISUALS.minimapCurrent : !r.visited ? VISUALS.minimapUnknown :
        r.tree ? VISUALS.minimapTree : VISUALS.minimapVisited;
      ctx.fillRect(x + 3, y + 3, cell - 6, cell - 6);
      if (!r.visited) return;
      if (r.doors.right) ctx.fillRect(x + cell - 3, y + cell / 2 - 2, 6, 4);
      if (r.doors.down) ctx.fillRect(x + cell / 2 - 2, y + cell - 3, 4, 6);
      if (r.child) {
        ctx.fillStyle = "#7b1fa2";
        ctx.beginPath(); ctx.arc(x + cell / 2, y + cell / 2, 3.5, 0, Math.PI * 2); ctx.fill();
      }
    });
  });
}

function render() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, viewW, viewH);
  const shown = state === "paused" ? pausedFrom : state;
  const hidden = shown === "cutscene" ? "hidden" : "";
  document.getElementById("dpad").style.visibility = hidden;
  document.getElementById("hud").style.visibility = hidden;
  document.getElementById("hint-bar").style.visibility = hidden;
  if (shown === "cutscene") renderCutscene();
  else if (rooms.length) {
    renderRoom(currentRoom());
    drawSanta();
    drawBall(currentRoom());
    if (transition) {
      ctx.fillStyle = "rgba(10,4,18," + (Math.sin(transition.t * Math.PI) * 0.6) + ")";
      ctx.fillRect(0, 0, viewW, viewH);
    }
    if (wake >= WAKE_WARNING) {
      ctx.fillStyle = "rgba(255,40,40," + (0.1 + 0.07 * Math.sin(gameTime * 10)) + ")";
      ctx.fillRect(0, 0, viewW, viewH);
    }
    renderOverlays();
  }
  renderParticles();
}

/* ============ Boot ============ */
function loop(ts) {
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
  lastTs = ts;
  update(dt);
  render();
  rafId = requestAnimationFrame(loop);
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = rect.width; viewH = rect.height;
  /* fit the room to the screen shape: phones unchanged, wide screens get longer side walls */
  P.farHalfWidthRatio = Math.min(0.26, 0.3 * viewH / viewW);
  P.nearHalfWidthRatio = viewW > viewH ? 0.52 : 0.66;
  P.objectBaseSizeRatio = 0.3 * Math.min(viewW, viewH * 0.55) / Math.min(viewW, viewH);
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
}

function loadImage(id) {
  return new Promise(function (resolve) {
    const img = new Image();
    const timer = setTimeout(resolve, 8000);
    img.onload = function () { images[id] = img; clearTimeout(timer); resolve(); };
    img.onerror = function () { clearTimeout(timer); resolve(); };
    img.src = assets[id].url;
  });
}

function init() {
  canvas = document.getElementById("game-canvas");
  ctx = canvas.getContext("2d");
  if (!ctx.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  }
  resize();
  setupInput();
  loadProgress();
  ["timer-icon", "present-icon"].forEach(function (id) {
    document.getElementById(id).onerror = function () { this.style.display = "none"; };
  });
  document.getElementById("timer-icon").src = assets.timer_ui_icon.url;
  document.getElementById("present-icon").src = assets.present_ui_icon.url;
  const art = Promise.all(IMAGE_IDS.map(loadImage));
  const cap = new Promise(function (resolve) { setTimeout(resolve, 2000); });
  Promise.race([art, cap]).then(function () {
    state = "menu";
    showUI("menu-ui");
    rafId = requestAnimationFrame(loop);
  });
}

init();
