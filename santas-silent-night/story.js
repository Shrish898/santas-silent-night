/* ============ Full-body Santa (vector) ============ */
function circle(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function box(x, y, w, h, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); }
function shape(pts, c) {
  ctx.fillStyle = c; ctx.beginPath();
  pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
  ctx.closePath(); ctx.fill();
}
/* (x, y) is between the boots. opt: walk (phase), arms: "up" | "carry", sack */
function drawSantaFigure(x, y, h, opt) {
  opt = opt || {};
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(h / 100, (h / 100) * (opt.squash || 1));
  if (opt.flip) ctx.scale(-1, 1);
  const s = opt.walk != null ? Math.sin(opt.walk) * 5 : 0;
  if (opt.sack) { circle(-23, -46, 18, "#8a5a32"); box(-28, -68, 10, 9, 3, "#8a5a32"); box(-29, -61, 12, 3, 1, "#ffd166"); }
  [[-13, s], [3, -s]].forEach(function (l) {
    const lift = Math.max(0, l[1]);
    box(l[0], -24 - lift, 10, 18, 3, "#9e1c23");
    box(l[0] - 2, -9 - lift, 15, 9, 4, "#1c1420");
  });
  shape([[-16, -58], [16, -58], [24, -19], [-24, -19]], "#d62f34");
  box(-25, -23, 50, 7, 3, "#fff8ee");
  box(-3.5, -56, 7, 34, 2, "#fff8ee");
  box(-20, -39, 40, 8, 2, "#241a22");
  box(-6, -40, 12, 10, 2, "#ffd166"); box(-3, -37, 6, 4, 1, "#241a22");
  [-1, 1].forEach(function (side) {
    const end = opt.arms === "up" ? [side * 31, -73] : opt.arms === "carry" ? [side * 9, -36] : [side * 27, -32 + side * s * 0.6];
    ctx.strokeStyle = "#c4272d"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(side * 14, -53); ctx.lineTo(end[0], end[1]); ctx.stroke();
    circle(end[0], end[1], 6, "#fff8ee"); circle(end[0] + side * 2, end[1] + 3, 4.5, "#2f7d46");
  });
  circle(0, -69, 13, "#ffcfae");
  [[-10, -64, 7], [10, -64, 7], [-6, -57, 8], [6, -57, 8], [0, -53, 8]].forEach(function (b) { circle(b[0], b[1], b[2], "#fffdf8"); });
  circle(-4.5, -72, 1.8, "#2b1a20"); circle(4.5, -72, 1.8, "#2b1a20");
  circle(-8, -68, 2.5, "rgba(230,90,90,0.55)"); circle(8, -68, 2.5, "rgba(230,90,90,0.55)");
  circle(0, -67, 3, "#f09a86");
  circle(-4, -63, 4, "#fff"); circle(4, -63, 4, "#fff");
  shape([[-13, -79], [13, -79], [10, -92], [24, -88], [2, -100]], "#d62f34");
  circle(24, -87, 5, "#fff8ee");
  box(-15, -82, 30, 7, 3.5, "#fff8ee");
  ctx.restore();
}

/* ============ Opening story film (drawn on a 400 x 700 stage) ============ */
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function span(a, b) { return clamp((cutsceneT - a) / (b - a), 0, 1); }

function gift(x, y, s, i) {
  const c = ["#e0433f", "#2f9e6e", "#3b7bd6", "#b454c4", "#e8892f"][i % 5];
  box(x - s / 2, y - s, s, s, 3, c);
  box(x - s * 0.09, y - s, s * 0.18, s, 0, "#ffe08a");
  box(x - s / 2, y - s * 0.62, s, s * 0.16, 0, "#ffe08a");
  circle(x - s * 0.16, y - s - 3, s * 0.13, "#ffe08a"); circle(x + s * 0.16, y - s - 3, s * 0.13, "#ffe08a");
}

function snow() {
  for (let i = 0; i < 90; i++) {
    const x = (i * 97 + Math.sin(cutsceneT + i) * 14 + 400) % 400;
    const y = (i * 53 + cutsceneT * (18 + (i % 5) * 9)) % 700;
    circle(x, y, 1 + (i % 3) * 0.7, "rgba(255,255,255,0.75)");
  }
}

function nightSky() {
  const g = ctx.createLinearGradient(0, 0, 0, 700);
  g.addColorStop(0, "#0b1538"); g.addColorStop(0.6, "#35316b"); g.addColorStop(1, "#7a5a8e");
  ctx.fillStyle = g; ctx.fillRect(-500, -500, 1400, 1700);
  for (let i = 0; i < 70; i++) circle((i * 73) % 400, (i * 131) % 420, 0.6 + (i % 3) * 0.5,
    "rgba(255,244,210," + (0.45 + 0.4 * Math.sin(cutsceneT * 3 + i)) + ")");
  circle(320, 90, 46, "rgba(255,240,190,0.18)"); circle(320, 90, 32, "#fff2c4");
}

function cottage(x, y, w) {
  box(x, y, w, 700 - y, 4, "#4a2a45");
  shape([[x - 14, y + 6], [x + w / 2, y - w * 0.42], [x + w + 14, y + 6]], "#f1f4ff");
  for (let i = 0; i < 2; i++) box(x + w * (0.14 + i * 0.5), y + 36, w * 0.22, 34, 3, "#ffcf6b");
}

function chimneyStack() {
  box(252, 318, 58, 110, 2, "#a4463a");
  for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) box(254 + c * 19 - (r % 2) * 4, 326 + r * 17, 15, 2, 1, "#70291f");
  box(244, 306, 74, 16, 7, "#f4f7ff");
}

function roofScene() {
  nightSky();
  box(40, 500, 320, 250, 4, "#5a2f4e");
  shape([[10, 510], [200, 330], [390, 510]], "#e9eeff");
  chimneyStack();
  for (let i = 0; i < 3; i++) {
    box(74 + i * 102, 550, 48, 58, 6, "#ffd27a");
    box(96 + i * 102, 550, 4, 58, 0, "#5a2f4e"); box(74 + i * 102, 577, 48, 4, 0, "#5a2f4e");
  }
  box(-20, 660, 440, 60, 30, "#f1f4ff");
}

function sleigh(x, y, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  [78, 128].forEach(function (rx, i) {
    const b = Math.sin(cutsceneT * 9 + i * 2) * 4;
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(rx, b); ctx.stroke();
    box(rx, b - 8, 34, 17, 8, "#8b5a34");
    for (let l = 0; l < 4; l++) box(rx + 3 + l * 8, b + 6, 3, 14, 1, "#6d4326");
    circle(rx + 36, b - 12, 8, "#8b5a34"); circle(rx + 44, b - 11, 3, "#ff4d4d");
    ctx.strokeStyle = "#e8c690"; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(rx + 34, b - 19); ctx.lineTo(rx + 28, b - 32); ctx.moveTo(rx + 38, b - 19); ctx.lineTo(rx + 44, b - 32); ctx.stroke();
  });
  drawSantaFigure(-20, 8, 62, { arms: "up", sack: true });
  shape([[-55, -20], [-42, 18], [22, 18], [32, -6], [8, 0], [-35, 0]], "#b3232b");
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-52, 28); ctx.quadraticCurveTo(10, 32, 36, 14); ctx.stroke();
  ctx.restore();
}

function livingRoom() {
  box(-500, -500, 1400, 1700, 0, "#8a4a45");
  for (let i = -6; i < 18; i++) box(i * 34, -500, 13, 1000, 0, "#99584f");
  box(-500, 385, 1400, 115, 0, "rgba(60,30,15,0.5)"); box(-500, 385, 1400, 6, 0, "#e8dcc4");
  box(-500, 500, 1400, 700, 0, "#8a5a32");
  for (let i = -8; i <= 16; i++) shape([[200 + (i - 4) * 46, 500], [202 + (i - 4) * 46, 500], [200 + (i - 4) * 110, 900], [197 + (i - 4) * 110, 900]], "#5c3820");
  box(-500, 494, 1400, 9, 0, "#e8dcc4");
  windowPane(185, 190, 90, 100);
  furniture("fireplace", 95, 505, 135);
  [["#1d7841", 0, 70], ["#258a4d", 55, 60], ["#2f9a58", 105, 48]].forEach(function (t) {
    shape([[325, 270 + t[1] - 40], [325 + t[2] + 5, 400 + t[1]], [325 - t[2] - 5, 400 + t[1]]], t[0]);
  });
  box(314, 500, 22, 22, 2, "#6d4326");
  const c = ["#ffd166", "#ff6b8a", "#6ee7ff", "#c9a7ff"];
  for (let i = 0; i < 16; i++) circle(325 + Math.sin(i * 2.3) * (8 + i * 2.6), 270 + i * 13, 4, c[(i + Math.floor(cutsceneT * 3)) % 4]);
  circle(325, 228, 9, "#ffe08a");
  shape([[70, 560], [330, 560], [370, 660], [30, 660]], "#8e2636");
}

function renderCutscene() {
  const t = cutsceneT;
  const k = Math.min(viewW / 400, viewH / 700);
  ctx.save();
  ctx.translate((viewW - 400 * k) / 2, (viewH - 700 * k) / 2);
  ctx.scale(k, k);
  let caption = "";

  if (t < 3.5) {
    nightSky();
    cottage(30, 520, 110); cottage(180, 560, 90); cottage(290, 500, 100);
    const p = span(0, 3.5);
    sleigh(lerp(-180, 470, p), 260 - Math.sin(p * Math.PI) * 70, 1);
    snow();
    caption = "Christmas Eve. Santa is flying over a sleeping town...";
  } else if (t < 6.5) {
    roofScene();
    const p = span(3.5, 6.5);
    sleigh(lerp(-80, 520, p), 180 + Math.sin(p * 9) * 8, 0.85);
    for (let i = 0; i < 5; i++) {
      const q = span(4.2 + i * 0.25, 5.6 + i * 0.25);
      if (q > 0 && q < 1) gift(lerp(lerp(-80, 520, span(3.5, 6.5) * 0 + 0.3 + i * 0.05), 281, q), lerp(200, 340, q * q), 30, i);
    }
    chimneyStack();
    snow();
    caption = "Oops! The sack slips, and the gifts tumble down a chimney!";
  } else if (t < 9.5) {
    roofScene();
    if (t < 7.8) {
      const p = span(6.5, 7.8);
      drawSantaFigure(lerp(90, 180, p), lerp(462, 420, p), 110, { walk: t * 12 });
    } else {
      const p = span(7.8, 8.9);
      ctx.save();
      ctx.beginPath(); ctx.rect(-500, -500, 1400, p > 0.6 ? 808 : 1700); ctx.clip();
      drawSantaFigure(lerp(180, 281, p), lerp(420, 420, p) - Math.sin(p * Math.PI) * 190 + (p > 0.8 ? (p - 0.8) * 550 : 0), 110, { arms: "up" });
      ctx.restore();
      if (t > 8.8) for (let i = 0; i < 9; i++) circle(281 + Math.cos(i * 1.7) * (t - 8.8) * 90, 302 - Math.abs(Math.sin(i)) * (t - 8.8) * 90, 9 * (9.5 - t), "rgba(90,80,90,0.7)");
    }
    snow();
    caption = "Ho ho... here I go! Santa leaps into the chimney.";
  } else {
    livingRoom();
    const land = span(9.5, 10.4);
    const exits = [[-70, 470], [470, 430], [-70, 640], [470, 620], [200, -80]];
    for (let i = 0; i < 5; i++) {
      const out = span(9.7 + i * 0.1, 10.5 + i * 0.1), away = span(11 + i * 0.25, 12 + i * 0.25);
      const hx = 70 + i * 65, hy = 585 + (i % 2) * 45;
      const x = lerp(lerp(95, hx, out), exits[i][0], away), y = lerp(lerp(440, hy, out), exits[i][1], away) - Math.sin(away * Math.PI) * 90;
      if (away < 1) gift(x, y - Math.sin(out * Math.PI) * 70, 32, i);
    }
    drawSantaFigure(lerp(95, 200, ease(span(10.4, 11))), lerp(360, 600, land * land), 165, { arms: land < 1 || t > 12.6 ? "up" : null, flip: t > 11.6 && t < 12.3 });
    if (t > 12.2) { ctx.font = "bold 46px Cafenty, Caveat, cursive"; ctx.textAlign = "center"; ctx.fillStyle = "#ffe08a"; ctx.fillText("?", 252, 440); }
    caption = t < 11 ? "Thump! Santa lands in the living room." :
      t < 12.4 ? "Oh no! The gifts slide away into the other rooms!" : "Help Santa find the gifts and take them to the tree!";
  }
  ctx.restore();

  const fade = Math.max(0, 1 - Math.min(Math.abs(t - 3.5), Math.abs(t - 6.5), Math.abs(t - 9.5), t, CUTSCENE_TOTAL - t) / 0.3);
  if (fade > 0) { ctx.fillStyle = "rgba(8,4,16," + fade + ")"; ctx.fillRect(0, 0, viewW, viewH); }
  drawCutsceneCaption(caption);
}

function drawCutsceneCaption(text) {
  const size = Math.round(Math.min(viewW * 0.045, 22));
  ctx.font = "bold " + size + "px Cafenty, Caveat, cursive";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const lines = [""];
  text.split(" ").forEach(function (w) {
    const test = lines[lines.length - 1] ? lines[lines.length - 1] + " " + w : w;
    if (ctx.measureText(test).width > viewW - 56 && lines[lines.length - 1]) lines.push(w);
    else lines[lines.length - 1] = test;
  });
  const lh = size * 1.35, top = viewH * 0.09;
  box(14, top - lh, viewW - 28, lh * lines.length + lh, 18, "rgba(14,6,24,0.74)");
  ctx.fillStyle = "#ffe6b0";
  lines.forEach(function (l, i) { ctx.fillText(l, viewW / 2, top + i * lh); });
  if (state === "cutscene" || state === "paused") {
    ctx.font = "bold 13px Cafenty, Caveat, cursive"; ctx.textAlign = "right";
    ctx.fillText("Tap to skip ▸", viewW - 16, viewH - 16);
  }
  ctx.textBaseline = "alphabetic";
}
