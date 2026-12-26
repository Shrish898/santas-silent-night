/* ============ Anime style, dialogue and Bandit the gift thief ============ */
(function () {
  const INK = "#140d18";
  const touch = window.matchMedia("(pointer: coarse)").matches;

  /* ink outlines on every solid shape */
  let noInk = false;
  function outline(c) {
    if (!noInk && typeof c === "string" && c[0] === "#") { ctx.strokeStyle = "#140d18"; ctx.lineWidth = 1.4; ctx.stroke(); }
  }
  const b0 = box, c0 = circle, s0 = shape;
  box = function (x, y, w, h, r, c) { b0(x, y, w, h, r, c); if (w > 7 && h > 7 && w < 380) outline(c); };
  circle = function (x, y, r, c) { c0(x, y, r, c); if (r > 6 && r < 60) outline(c); };
  shape = function (p, c) { s0(p, c); outline(c); };

  function oval(x, y, rx, ry, fill, line, rot) {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fill();
    if (line !== 0) { ctx.strokeStyle = INK; ctx.lineWidth = line || 1.4; ctx.stroke(); }
  }
  function poly2(pts, fill) {
    ctx.fillStyle = fill; ctx.beginPath();
    pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
  }
  function arc(x, y, r, a, b, w) { ctx.strokeStyle = INK; ctx.lineWidth = w || 1.6; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(x, y, r, a, b); ctx.stroke(); }
  function star(x, y, r, c) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - r);
    [[r, 0], [0, r], [-r, 0], [0, -r]].forEach(function (p) { ctx.quadraticCurveTo(x, y, x + p[0], y + p[1]); });
    ctx.fill();
  }
  /* small inked comic eyes, same as comic.js */
  function eyes(y, gap, mood, iris) {
    const shut = mood === "sleep" || (performance.now() % 3400) < 130;
    [-1, 1].forEach(function (s) {
      const x = s * gap;
      if (shut) return arc(x, y - 2, 4, 0.15 * Math.PI, 0.85 * Math.PI, 2);
      oval(x, y, 3.6, 2.9, "#fff", 1.8); oval(x + 0.4, y + 0.2, 1.9, 1.9, "#140d18", 0);
      arc(x, y + 2, 7, 1.25 * Math.PI, 1.75 * Math.PI, 2.4);
    });
  }

  let mood = "open";
  /* Santa keeps his version 5 look: no ink outlines while he is drawn */
  const santaV5 = drawSantaFigure;
  drawSantaFigure = function (x, y, h, opt) {
    noInk = true;
    santaV5(x, y, h, opt);
    noInk = false;
  };

  /* matching anime art for the child, watchman, tree and presents */
  const s1 = sprite;
  sprite = function (id, x, y, size, emoji) {
    if (["sleeping_child", "guard_patroller", "christmas_tree", "present_item"].indexOf(id) < 0) return s1(id, x, y, size, emoji);
    const t = gameTime;
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, size / 100);
    oval(0, 0, 42, 7, "rgba(0,0,0,0.3)", 0);
    if (id === "sleeping_child") {
      oval(0, -16, 46, 17 + Math.sin(t * 2.2), "#7fa8f0"); oval(-24, -36, 22, 19, "#ffd9bd");
      oval(-25, -48, 23, 12, "#7a4a32"); ctx.translate(-24, 0); eyes(-35, 8, "sleep", "#000"); ctx.translate(24, 0);
      ctx.font = "bold 15px Cafenty, cursive"; ctx.fillStyle = "#e8f0ff"; ctx.textAlign = "center";
      for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1; ctx.fillText("z", -4 + q * 26, -52 - q * 36); }
    } else if (id === "guard_patroller") {
      const p = guardPhase();
      oval(0, -26, 21, 25, "#4866b0"); oval(0, -64, 23, 21, "#ffd9bd");
      eyes(-64, 9, p === "looking" ? "shock" : p === "turning" ? "open" : "sleep", "#7a4a32");
      oval(0, -81, 25, 8, "#2b3766"); oval(0, -88, 16, 9, "#2b3766"); star(0, -84, 6, "#ffd166");
    } else if (id === "christmas_tree") {
      b0(-7, -16, 14, 16, 2, "#8a5a32");
      [[-48, 46, "#1f8a50"], [-68, 37, "#2aa262"], [-86, 28, "#38b873"]].forEach(function (l) { poly2([[0, l[0] - 26], [l[1], l[0] + 34], [-l[1], l[0] + 34]], l[2]); });
      [[-26, -28], [14, -20], [30, -34], [-12, -52], [17, -58], [-4, -78], [7, -36]].forEach(function (p, i) { oval(p[0], p[1], 4.5, 4.5, ["#ffd166", "#ff6b8a", "#6ee7ff"][i % 3]); });
      star(0, -112, 14, "#ffe36e");
    } else {
      b0(-28, -52, 56, 50, 8, "#ff6b8a"); b0(-6, -52, 12, 50, 0, "#ffe08a");
      oval(-12, -58, 13, 8, "#ffe08a", 1.4, 0.5); oval(12, -58, 13, 8, "#ffe08a", 1.4, -0.5);
      for (let i = 0; i < 3; i++) star(Math.cos(t * 2 + i * 2.1) * 40, -32 + Math.sin(t * 2 + i * 2.1) * 30, 6 + Math.sin(t * 6 + i) * 3, "#fff7c2");
    }
    ctx.restore();
  };

  /* ---------- dialogue ---------- */
  let line = null;
  function say(who, text, face) { line = { who: who, text: text, face: face || "open", t: 0 }; }
  function panel(x, y, w, h, fill) {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = "#140d18"; ctx.lineWidth = 3; ctx.stroke();
  }
  function drawLine() {
    const w = Math.min(viewW - 24, 430), x = (viewW - w) / 2, y = Math.max(150, viewH * 0.22 + 34);
    ctx.font = "bold 19px Cafenty, cursive"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    const rows = [""];
    line.text.slice(0, Math.floor(line.t * 40)).split(" ").forEach(function (word) {
      const test = (rows[rows.length - 1] + " " + word).trim();
      if (ctx.measureText(test).width > w - 30 && rows[rows.length - 1]) rows.push(word); else rows[rows.length - 1] = test;
    });
    panel(x, y, w, 34 + rows.length * 23, "rgba(255,248,240,0.96)");
    panel(x + 12, y - 15, 90, 28, "#e8404f");
    ctx.fillStyle = "#fff"; ctx.fillText(line.who, x + 24, y + 5);
    ctx.fillStyle = INK; rows.forEach(function (r, i) { ctx.fillText(r, x + 16, y + 36 + i * 23); });
  }

  /* ---------- Bandit: tap or press Space fast to keep the gift ---------- */
  let tug = null, raids = 0, calm = 0, roomSeen = null, gifts = 0, warned = false;
  const start = startLevel;
  startLevel = function (i, story) {
    tug = null; raids = 0; calm = 0; roomSeen = null; gifts = 0; line = null; warned = false; mood = "open";
    start(i, story);
  };
  function beginTug() {
    state = "tug"; raids++; tug = { p: 0.5, t: 0 };
    setDeliverButtonVisible(false);
    document.getElementById("toast").classList.remove("show");
    say("Bandit", "Hehe! Shiny present! MINE now!", "fight");
    lib.playSound("alarm_sound", { volume: 0.5 });
  }
  function endTug(won) {
    state = "playing"; tug = null; calm = 0; touchStart.active = false;
    if (won) { timeLeft += 3; say("Santa", "Ho ho! Not today, little rascal! (+3s)", "happy"); lib.playSound("pickup_sound", { volume: 0.8 }); return; }
    presentsCollected--; gifts = presentsCollected;
    const taken = [].concat.apply([], rooms).filter(function (r) { return r.presentTaken; });
    const back = taken.filter(function (r) { return r !== currentRoom(); })[0] || taken[0];
    if (back) back.presentTaken = false;
    setHUD();
    say("Santa", "Oh no! He hid it again. I must find it!", "shock");
  }
  function mash(e) {
    if (state !== "tug") return;
    if (e.type === "keydown") { if (e.code !== "Space") return; e.preventDefault(); if (e.repeat) return; }
    if (tug.t > 0.8) tug.p += 0.075;
  }
  window.addEventListener("pointerdown", mash, true);
  window.addEventListener("keydown", mash, true);

  const step = update;
  update = function (dt) {
    step(dt);
    if (state === "paused") return;
    if (line) { line.t += dt; if (line.t > 3.6 && state !== "tug") line = null; }
    if (state === "tug") {
      tug.t += dt;
      if (tug.t > 0.8) tug.p -= (0.2 + levelIndex * 0.025) * dt;
      if (tug.p >= 1) endTug(true); else if (tug.p <= 0) endTug(false);
    }
    mood = state === "tug" ? "fight" : wake >= WAKE_WARNING ? "shock" : line && line.face === "happy" ? "happy" : "open";
    if (state !== "playing") return;
    const room = currentRoom();
    if (room !== roomSeen) {
      if (!roomSeen) say("Santa", "Five presents, one tree. Quiet as snow now!", "happy");
      else if (room.tree) say("Santa", "The tree! So pretty. Time to deliver?", "happy");
      else if (room.child) say("Santa", "Shh... the little one is fast asleep.", "open");
      else if (room.hazard === "guard") say("Guard", "Hm? Did I hear jingle bells?", "open");
      roomSeen = room; calm = 0;
    }
    if (presentsCollected > gifts) { say("Santa", "Got one! Into the sack you go.", "happy"); calm = 0; }
    gifts = presentsCollected;
    if (wake >= WAKE_WARNING && !warned) say("Santa", "Eep! I'm about to be spotted!", "shock");
    warned = wake >= WAKE_WARNING;
    calm += dt;
    /* one raid per house, two from house 3; never during a trap */
    if (gifts > (window.placedCount || 0) && raids < (levelIndex < 2 ? 1 : 2) && calm > (raids ? 9 : 2.5) && !room.hazard && !room.tree) beginTug();
  };

  function raccoon(x, y, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    for (let i = 0; i < 6; i++) oval(20 + i * 7, -18 - i * 6, 13 - i, 13 - i, i % 2 ? "#4b4a5c" : "#a7a5bb");
    oval(0, -24, 22, 24, "#a7a5bb"); oval(0, -20, 12, 16, "#e9e7f2", 0);
    [-1, 1].forEach(function (s) { poly2([[s * 9, -78], [s * 30, -90], [s * 27, -62]], "#8d8ba3"); oval(s * 10, -2, 10, 5, "#4b4a5c"); oval(s * 17 - 8, -30, 6, 6, "#4b4a5c"); });
    oval(0, -58, 30, 24, "#b9b7cc"); oval(-12, -60, 13, 10, "#3d3b4e", 0, 0.35); oval(12, -60, 13, 10, "#3d3b4e", 0, -0.35);
    eyes(-61, 11, "open", "#ffb020");
    oval(0, -47, 13, 9, "#f4f2fa"); oval(0, -51, 4, 3, "#2b1a20"); arc(0, -48, 5, 0.1 * Math.PI, 0.9 * Math.PI);
    poly2([[2, -43], [6, -43], [4, -38]], "#fff");
    ctx.restore();
  }

  const frame = render;
  render = function () {
    frame();
    if (["playing", "transition", "intro", "tug", "placing"].indexOf(state) < 0) return;
    const t = performance.now() / 1000;
    ctx.save();
    for (let i = 0; i < 14; i++) star((i * 97 + Math.sin(t + i) * 20) % viewW, (i * 131 + t * 18) % viewH, 2.5 + i % 3, "rgba(255,230,245,0.55)");
    if (tug) {
      ctx.fillStyle = "rgba(35,10,45,0.78)"; ctx.fillRect(0, 0, viewW, viewH);
      const cx = viewW / 2, cy = viewH * 0.68, k = Math.min(viewW / 390, viewH / 700, 1.5), pull = (tug.p - 0.5) * 90 * k, shake = Math.sin(t * 45) * 4;
      ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = 3;
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + t * 0.4; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 130 * k, cy - 60 * k + Math.sin(a) * 130 * k); ctx.lineTo(cx + Math.cos(a) * 500, cy - 60 * k + Math.sin(a) * 500); ctx.stroke(); }
      drawSantaFigure(cx - 105 * k - pull + shake, cy, 140 * k, {});
      raccoon(cx + 105 * k - pull - shake, cy, 1.25 * k);
      sprite("present_item", cx - pull, cy - 25 * k + shake, 90 * k, "");
      const w = Math.min(viewW - 60, 360), y = cy + 45 * k;
      panel(cx - w / 2, y, w, 26, "#2b1530");
      ctx.fillStyle = "#7ee0a0"; ctx.beginPath(); ctx.roundRect(cx - w / 2 + 3, y + 3, Math.max(6, (w - 6) * clamp(tug.p, 0, 1)), 20, 10); ctx.fill();
      ctx.fillStyle = "#fff2a8"; ctx.textAlign = "center"; ctx.font = "bold " + Math.round(34 + Math.sin(t * 16) * 4) + "px Cafenty, cursive";
      ctx.fillText(touch ? "TAP TAP TAP!" : "SPAM SPACE!", cx, y + 68);
    }
    if (line) drawLine();
    ctx.restore();
  };
})();
