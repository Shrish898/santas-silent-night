/* ============ Puzzle locks, traps, treats ============ */
const EXTRAS = [ /* per house: locked doors, traps, cookies */
  { locks: 3, traps: 4, cookies: 2 }, { locks: 4, traps: 5, cookies: 1 }, { locks: 5, traps: 6, cookies: 1 },
  { locks: 5, traps: 6, cookies: 1 }, { locks: 6, traps: 7, cookies: 1 }
];
let jumpT = 0, hideT = 0, hideCool = 0, hazardT = 0, puzzleTimers = [], puzzleDoor = null, puzzleBag = [];
let jumpCounted = false, bonkT = 0;

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

function addExtras() {
  const cfg = EXTRAS[levelIndex], all = [].concat.apply([], rooms);
  const edges = [];
  all.forEach(function (r) {
    r.locked = {}; r.hazard = null; r.cookie = false;
  });
  all.forEach(function (r) { ["right", "down"].forEach(function (d) { if (r.doors[d]) edges.push([r, d]); }); });
  shuffle(edges).slice(0, cfg.locks).forEach(function (e) {
    const d = DIRS[e[1]];
    e[0].locked[e[1]] = true;
    getRoom(e[0].cx + d.x, e[0].cy + d.y).locked[oppositeDir(e[1])] = true;
  });
  const open = shuffle(all.filter(function (r) { return !r.start && !r.tree && !r.child; }));
  const kinds = shuffle(["ball", "guard", "board"]);
  open.slice(0, cfg.traps).forEach(function (r, i) { r.hazard = kinds[i % 3]; });
  shuffle(all.filter(function (r) { return !r.start && !r.tree && !r.child && !r.present && !r.hazard; })).slice(0, cfg.cookies)
    .forEach(function (r) { r.cookie = true; });
  const spare = shuffle(["kitchen", "bath", "study", "dining", "library", "bedroom"]);
  let n = 0;
  all.forEach(function (r) {
    r.kind = r.tree ? "tree" : r.start ? "living" : r.child ? "kids" : spare[n++ % spare.length];
    r.jumpsDone = 0;
  });
  puzzleBag = [];
}

/* ---------- traps ---------- */
function jumpsNeeded() { return levelIndex < 2 ? 2 : 3; }

function enterRoom() {
  jumpT = 0; hideT = 0; hideCool = 0; hazardT = 0; bonkT = 0;
  const room = currentRoom();
  room.jumped = false;
  if (room.cookie) {
    room.cookie = false;
    timeLeft += 5; wake = Math.max(0, wake - 0.3);
    lib.playSound("pickup_sound", { volume: 0.7 });
    showToast("🍪 Milk and cookies! +5 seconds, calmer house");
  } else if (room.hazard === "ball") showToast("Rolling toys! Clear " + jumpsNeeded() + " jumps to get out");
  else if (room.hazard === "guard") showToast("Watchman! Time your HIDE, don't leave while he looks");
  else if (room.hazard === "board") showToast("Creaky boards! JUMP before you leave");
}

/* Later houses have two toys rolling at once. */
function ballUs(t) {
  const speed = 3 + levelIndex * 0.25;
  const list = [0.5 + 0.42 * Math.cos(t * speed)];
  if (levelIndex >= 2) list.push(0.5 + 0.42 * Math.cos(t * speed - 0.45));
  return list;
}
function guardPhase() { const t = hazardT % 3.9; return t < 1.95 ? "away" : t < 2.5 ? "turning" : "looking"; }

function trip(message, noise, seconds) {
  wake = Math.min(WAKE_MAX, wake + noise);
  timeLeft = Math.max(0, timeLeft - seconds);
  lib.playSound("creak_sound", { volume: 0.8 });
  showToast(message);
}

function updateHazards(dt) {
  jumpT = Math.max(0, jumpT - dt);
  hideT = Math.max(0, hideT - dt);
  if (hideT <= 0) hideCool = Math.max(0, hideCool - dt);
  if (state !== "playing") return;
  const before = ballUs(hazardT);
  hazardT += dt;
  bonkT = Math.max(0, bonkT - dt);
  const room = currentRoom();
  if (room.hazard === "ball" && hazardT > 0.7) {
    ballUs(hazardT).forEach(function (u, i) {
      if ((before[i] - 0.5) * (u - 0.5) > 0) return; /* not crossing Santa */
      if (jumpT > 0.06) {
        if (jumpCounted) return; /* one jump counts once, even over two toys */
        jumpCounted = true;
        if (++room.jumpsDone >= jumpsNeeded()) { room.hazard = null; showToast("Clear! The toys rolled away"); }
        else showToast("Nice jump " + room.jumpsDone + "/" + jumpsNeeded());
      } else if (bonkT <= 0) { /* two toys together only hurt once */
        bonkT = 0.5;
        room.jumpsDone = 0;
        trip("Bonk! Start your jumps again. -5s", 0.3, 5);
      }
    });
  }
  if (room.hazard === "guard" && guardPhase() === "looking" && hideT <= 0) wake = Math.min(WAKE_MAX, wake + 1.1 * dt);
}

/* Returns false when a trap stops Santa from leaving. */
function canLeave() {
  const room = currentRoom();
  if (room.hazard === "ball") { showToast("Toys block the way! " + room.jumpsDone + "/" + jumpsNeeded() + " jumps"); return false; }
  if (room.hazard === "guard" && guardPhase() === "looking") trip("He saw you leave!", 0.4, 0);
  if (room.hazard === "board" && !room.jumped) trip("CREEEAK! Jump next time", 0.4, 3);
  return true;
}

function doAction() {
  if (state !== "playing") return;
  const h = currentRoom().hazard;
  if (h === "guard") { if (hideCool <= 0 && hideT <= 0) { hideT = 1.8; hideCool = 1; } }
  else if (h && jumpT <= 0) { jumpT = 0.6; jumpCounted = false; currentRoom().jumped = true; lib.playSound("footstep_sound", { volume: 0.6 }); }
}

function updateActionButton() {
  const b = document.getElementById("action-btn");
  const h = state === "playing" ? currentRoom().hazard : null;
  b.style.display = h ? "flex" : "none";
  if (h) b.textContent = h === "guard" ? "🙈 HIDE" : "⤴ JUMP";
  b.style.opacity = h === "guard" && hideT <= 0 && hideCool > 0 ? 0.4 : 1;
}

function drawHazard(room) {
  const unit = Math.min(viewW, viewH) * P.objectBaseSizeRatio;
  if (room.cookie) { const c = projectPoint(0.3, 0.4); sprite("", c.x, c.y, unit * 0.4, "🍪"); }
  if (room.hazard === "board") {
    const p = projectPoint(0.5, 0.36);
    if (images.creaky_floor_obstacle) ctx.drawImage(images.creaky_floor_obstacle, p.x - unit * 0.6, p.y - unit * 0.3, unit * 1.2, unit * 0.6);
    else { for (let i = 0; i < 3; i++) box(p.x - 60, p.y - 18 + i * 13, 120, 10, 3, i % 2 ? "#9a6a3e" : "#7d5230"); }
  }
  if (room.hazard === "guard") {
    const p = projectPoint(0.78, 0.82), phase = guardPhase();
    if (phase === "looking") {
      const s = projectPoint(0.5, 0.5);
      shape([[p.x - 14, p.y - unit * 0.55], [s.x - 80, s.y + 30], [s.x + 70, s.y + 50]], "rgba(255,240,150,0.3)");
    }
    sprite("guard_patroller", p.x, p.y, unit, "💂");
    if (phase !== "away") sprite("", p.x, p.y - unit, unit * 0.4, phase === "turning" ? "❗" : "👀");
  }
}

function drawBall(room) {
  if (room.hazard !== "ball") return;
  const r = Math.min(viewW, viewH) * 0.045;
  ballUs(hazardT).forEach(function (u, i) {
    const p = projectPoint(u, 0.48);
    ctx.save(); ctx.translate(p.x, p.y - r); ctx.rotate(u * 14);
    circle(0, 0, r, i ? "#2f9e6e" : "#3b9ce0"); box(-r, -r * 0.22, r * 2, r * 0.44, 0, "#ffd166"); circle(0, 0, r * 0.3, "#e0433f");
    ctx.restore();
  });
}

/* ---------- puzzles ---------- */
function openPuzzle(dirName) {
  state = "puzzle";
  puzzleDoor = dirName;
  document.getElementById("toast").classList.remove("show");
  setDeliverButtonVisible(false);
  updateActionButton();
  if (!puzzleBag.length) puzzleBag = shuffle(["lights", "sum", "order", "pairs"]);
  const kind = puzzleBag.pop();
  showUI("puzzle-ui");
  const area = document.getElementById("puzzle-area");
  area.innerHTML = ""; area.className = "";
  ({ lights: lightsPuzzle, sum: sumPuzzle, order: orderPuzzle, pairs: pairsPuzzle })[kind](area);
}

function puzzleText(title, help) {
  document.getElementById("puzzle-title").textContent = title;
  document.getElementById("puzzle-help").textContent = help;
}

function tile(area, label, fn) {
  const b = document.createElement("button");
  b.className = "tile"; b.textContent = label;
  b.addEventListener("click", function () { if (state === "puzzle") fn(b); });
  area.appendChild(b);
  return b;
}

function later(fn, ms) { puzzleTimers.push(setTimeout(fn, ms)); }
function clearPuzzle() { puzzleTimers.forEach(clearTimeout); puzzleTimers = []; }

function wrong(message) {
  timeLeft = Math.max(1, timeLeft - 4);
  setHUD();
  lib.playSound("creak_sound", { volume: 0.5 });
  document.getElementById("puzzle-help").textContent = message + " (-4s)";
}

function solved() {
  clearPuzzle();
  const d = DIRS[puzzleDoor], next = getRoom(current.cx + d.x, current.cy + d.y);
  currentRoom().locked[puzzleDoor] = false;
  next.locked[oppositeDir(puzzleDoor)] = false;
  hideAllUI();
  state = "playing";
  lib.playSound("pickup_sound", { volume: 0.8 });
  tryMove(puzzleDoor);
}

function closePuzzle() { clearPuzzle(); hideAllUI(); state = "playing"; }

function lightsPuzzle(area) {
  puzzleText("🔔 Jingle Lights", "Watch the lights, then tap them in the same order.");
  const seq = [], len = 4 + Math.floor(levelIndex / 2);
  for (let i = 0; i < len; i++) seq.push(randInt(4));
  let step = 0, ready = false;
  area.className = "two";
  const pads = ["🔴", "🟢", "🔵", "🟡"].map(function (c, i) {
    return tile(area, c, function (b) {
      if (!ready) return;
      flash(b);
      if (i !== seq[step]) { wrong("Not that one. Watch again"); step = 0; ready = false; later(show, 900); }
      else if (++step === seq.length) { ready = false; later(solved, 300); }
    });
  });
  function flash(b) { b.classList.add("lit"); later(function () { b.classList.remove("lit"); }, 320); }
  function show() {
    seq.forEach(function (n, i) { later(function () { flash(pads[n]); }, i * 450); });
    later(function () { ready = true; }, seq.length * 450);
  }
  later(show, 600);
}

function sumPuzzle(area) {
  const sacks = 3 + randInt(3), each = 4 + randInt(5), extra = 3 + randInt(7), gone = 5 + randInt(7);
  const answer = sacks * each + extra - gone;
  puzzleText("🧮 Elf Sum", sacks + " sacks hold " + each + " gifts each. Elves add " + extra + " more, then Santa delivers " + gone + ". How many are left?");
  area.className = "two";
  shuffle([answer, answer + 1, answer - 2, answer + sacks]).forEach(function (n) {
    tile(area, n, function () { if (n === answer) solved(); else wrong("Count again"); });
  });
}

function orderPuzzle(area) {
  const count = levelIndex < 2 ? 9 : 12, down = levelIndex >= 3;
  puzzleText("❄️ Snowflake Order", "Tap the numbers from " + (down ? count + " down to 1." : "1 to " + count + "."));
  let next = 1;
  shuffle(Array.from({ length: count }, function (_, i) { return i + 1; })).forEach(function (n) {
    tile(area, n, function (b) {
      const want = down ? count + 1 - next : next;
      if (n !== want) return wrong("Find " + want);
      b.classList.add("done");
      if (next++ === count) later(solved, 200);
    });
  });
}

function pairsPuzzle(area) {
  puzzleText("🎄 Ornament Pairs", "Find all four matching pairs.");
  let first = null, busy = false, found = 0;
  area.className = "four";
  shuffle(["🎁", "🔔", "⭐", "🍬", "🎁", "🔔", "⭐", "🍬"]).forEach(function (face) {
    tile(area, "❔", function (b) {
      if (busy || b.textContent !== "❔") return;
      b.textContent = face;
      if (!first) { first = b; return; }
      if (first.textContent === face) { first = null; if (++found === 4) later(solved, 350); return; }
      busy = true;
      const other = first; first = null;
      later(function () { b.textContent = other.textContent = "❔"; busy = false; }, 500);
    });
  });
}
