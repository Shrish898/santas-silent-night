/* ============ Furnished rooms ============ */
const ROOMS = {
  living: { name: "Living Room", wall: "#8a4a45", stripe: "#99584f", item: "fireplace" },
  tree: { name: "Christmas Tree Room", wall: "#2f5d4a", stripe: "#39705a", item: "sofa" },
  kids: { name: "Child's Bedroom", wall: "#4b6693", stripe: "#5a77a6", item: "bed" },
  kitchen: { name: "Kitchen", wall: "#b9a77e", stripe: "#c4b48d", item: "kitchen" },
  bath: { name: "Bathroom", wall: "#6f9aa3", stripe: "#7dabb4", item: "bath" },
  study: { name: "Study", wall: "#5d4a3a", stripe: "#6b5644", item: "desk" },
  dining: { name: "Dining Room", wall: "#7a3f52", stripe: "#894c60", item: "table" },
  library: { name: "Library", wall: "#46405f", stripe: "#534c70", item: "books" },
  bedroom: { name: "Bedroom", wall: "#75608a", stripe: "#836e99", item: "bed" }
};

/* Furniture is drawn 100 units wide, standing on y = 0. */
const FURNITURE = {
  fireplace: function () {
    box(4, -72, 92, 72, 2, "#a4523f");
    for (let r = 0; r < 8; r++) box(4, -72 + r * 9, 92, 1, 0, "#6f3128");
    box(-2, -82, 104, 11, 2, "#e6d3b3"); box(25, -48, 50, 48, [22, 22, 0, 0], "#1a0e12");
    for (let i = 0; i < 4; i++) circle(36 + i * 10, -8 - Math.abs(Math.sin(gameTime * 6 + i)) * 9, 6, i % 2 ? "#ffb347" : "#ff6b3d");
    [18, 38, 62, 82].forEach(function (x, i) { box(x - 4, -72, 9, 17, [0, 0, 5, 5], i % 2 ? "#d62f34" : "#2f7d46"); });
  },
  sofa: function () {
    box(6, -52, 88, 32, 12, "#8f2f36"); box(0, -36, 16, 30, 8, "#a63b42"); box(84, -36, 16, 30, 8, "#a63b42");
    box(12, -28, 76, 20, 6, "#b8464c"); box(49, -28, 2, 20, 0, "#8f2f36");
    box(20, -44, 20, 17, 6, "#f0d9a8"); box(8, -7, 6, 7, 1, "#3a2118"); box(86, -7, 6, 7, 1, "#3a2118");
  },
  bed: function () {
    box(0, -68, 14, 68, 5, "#6d4326"); box(90, -40, 10, 40, 3, "#6d4326");
    box(10, -34, 84, 20, 5, "#f4f1ea"); box(14, -46, 26, 15, 7, "#ffffff");
    box(40, -37, 54, 25, 6, "#c4434b"); box(40, -37, 9, 25, 3, "#f4f1ea");
  },
  kitchen: function () {
    box(0, -44, 68, 44, 2, "#e9e1d0"); box(-2, -50, 72, 7, 1, "#4b4b55");
    for (let i = 0; i < 3; i++) { box(4 + i * 22, -38, 18, 34, 2, "#d5cbb6"); circle(18 + i * 22, -22, 1.5, "#666"); }
    box(2, -92, 64, 24, 2, "#d5cbb6"); box(33, -92, 2, 24, 0, "#999");
    box(72, -94, 28, 94, 4, "#dfe6ea"); box(72, -58, 28, 2, 0, "#99a4ac"); box(76, -52, 3, 20, 1, "#8a959d");
    box(14, -60, 16, 11, 3, "#b33a3a");
  },
  bath: function () {
    box(2, -34, 96, 28, [4, 4, 18, 18], "#f7f9fb"); box(-2, -39, 104, 7, 3, "#dfe8ee");
    box(10, -7, 7, 7, 2, "#caa85a"); box(83, -7, 7, 7, 2, "#caa85a");
    box(14, -60, 4, 22, 1, "#b9c3ca"); box(14, -60, 14, 4, 1, "#b9c3ca");
    for (let i = 0; i < 9; i++) circle(24 + i * 8, -40 - (i % 3) * 2, 5, "rgba(255,255,255,0.9)");
  },
  desk: function () {
    box(0, -40, 100, 7, 2, "#8a5a32"); box(5, -34, 8, 34, 1, "#6d4326"); box(66, -34, 30, 34, 2, "#6d4326");
    box(71, -29, 20, 9, 1, "#8a5a32"); box(71, -16, 20, 9, 1, "#8a5a32");
    box(20, -68, 34, 24, 3, "#22252c"); box(23, -65, 28, 18, 1, "#7fc7e8"); box(34, -44, 6, 4, 0, "#22252c");
    box(80, -56, 3, 16, 1, "#333"); shape([[72, -54], [92, -54], [86, -68], [78, -68]], "#ffd27a");
  },
  table: function () {
    [18, 74].forEach(function (x) { box(x - 8, -62, 16, 44, 4, "#5c3820"); });
    box(4, -36, 92, 8, 3, "#9a6a3e"); box(12, -30, 7, 30, 1, "#6d4326"); box(81, -30, 7, 30, 1, "#6d4326");
    box(44, -52, 4, 16, 1, "#f4f1ea"); circle(46, -55, 3, "#ffb347"); circle(27, -39, 6, "#e8e8f0"); circle(70, -39, 6, "#e8e8f0");
  },
  books: function () {
    box(8, -104, 84, 104, 3, "#5c3820");
    const c = ["#c4434b", "#3b7bd6", "#2f9e6e", "#e8b44a", "#8e5bb5"];
    for (let r = 0; r < 4; r++) {
      box(13, -99 + r * 25, 74, 21, 0, "#2c1a10");
      for (let i = 0; i < 10; i++) box(15 + i * 7, -96 + r * 25 + (i * 3 + r) % 5, 5, 18 - (i * 3 + r) % 5, 1, c[(i + r) % 5]);
    }
  }
};

function furniture(kind, x, y, w) {
  ctx.save(); ctx.translate(x - w / 2, y); ctx.scale(w / 100, w / 100);
  ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.ellipse(50, 0, 56, 6, 0, 0, Math.PI * 2); ctx.fill();
  FURNITURE[kind]();
  ctx.restore();
}

function windowPane(x, y, w, h) {
  box(x - 4, y - 4, w + 8, h + 8, 3, "#e8dcc4");
  box(x, y, w, h, 1, "#14244d");
  for (let i = 0; i < 9; i++) circle(x + (i * 17) % w, y + (i * 23 + gameTime * 14) % h, 1.2, "#fff");
  box(x + w / 2 - 1.5, y, 3, h, 0, "#e8dcc4"); box(x, y + h / 2 - 1.5, w, 3, 0, "#e8dcc4");
  box(x - 8, y - 9, 9, h + 18, 4, "#a8323c"); box(x + w - 1, y - 9, 9, h + 18, 4, "#a8323c");
}

function woodDoor(pts, knobX, knobY) {
  ctx.save();
  ctx.shadowColor = VISUALS.doorGlowColor; ctx.shadowBlur = 12;
  shape(pts, "#7a4a2a");
  ctx.restore();
  ctx.strokeStyle = "#e8dcc4"; ctx.lineWidth = 4; ctx.stroke();
  const mix = function (u, v) {
    const top = [lerp(pts[1][0], pts[2][0], u), lerp(pts[1][1], pts[2][1], u)];
    const bot = [lerp(pts[0][0], pts[3][0], u), lerp(pts[0][1], pts[3][1], u)];
    return [lerp(top[0], bot[0], v), lerp(top[1], bot[1], v)];
  };
  [[0.08, 0.45], [0.54, 0.93]].forEach(function (row) {
    shape([mix(0.18, row[0]), mix(0.82, row[0]), mix(0.82, row[1]), mix(0.18, row[1])], "#8f5a34");
    ctx.strokeStyle = "#5c3820"; ctx.lineWidth = 2; ctx.stroke();
  });
  circle(knobX, knobY, 4.5, "#ffd166");
}

function renderRoom(room) {
  const W = viewW, H = viewH, look = ROOMS[room.kind];
  const fl = W / 2 - P.farHalfWidthRatio * W, fr = W / 2 + P.farHalfWidthRatio * W;
  const nl = W / 2 - P.nearHalfWidthRatio * W, nr = W / 2 + P.nearHalfWidthRatio * W;
  const ft = farTopY(), fb = P.farBottomRatio * H, nb = P.nearBottomRatio * H;
  const wallH = fb - ft, unit = Math.min(W, H) * P.objectBaseSizeRatio;

  /* shell */
  ctx.fillStyle = "#d9cdb6"; ctx.fillRect(0, 0, W, H);
  poly([[fl, ft], [fr, ft], [fr, fb], [fl, fb]], look.wall);
  for (let i = 1; i < 12; i += 2) box(lerp(fl, fr, i / 12), ft, (fr - fl) / 14, wallH, 0, look.stripe);
  [[nl, fl], [nr, fr]].forEach(function (s) {
    const pts = [[s[0], 0], [s[1], ft], [s[1], fb], [s[0], nb]];
    poly(pts, look.wall); poly(pts, "rgba(0,0,0,0.24)");
    poly([[s[0], nb * 0.72], [s[1], fb - wallH * 0.25], [s[1], fb], [s[0], nb]], "rgba(60,30,15,0.55)");
  });
  box(fl, fb - wallH * 0.25, fr - fl, wallH * 0.25, 0, "rgba(60,30,15,0.5)");
  box(fl, fb - wallH * 0.25, fr - fl, 4, 0, "#e8dcc4");
  box(fl, ft, fr - fl, 7, 0, "#e8dcc4"); box(fl, fb - 7, fr - fl, 7, 0, "#e8dcc4");

  /* plank floor */
  poly([[fl, fb], [fr, fb], [nr, nb], [nr, H], [nl, H], [nl, nb]], gradient(fb, H, "#6a4328", "#a06a3c"));
  ctx.strokeStyle = "rgba(40,20,8,0.45)"; ctx.lineWidth = 1.5;
  for (let i = 0; i <= 12; i++) {
    const a = projectPoint(i / 12, 1), b = projectPoint(i / 12, -0.3);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  const rug = function (inset, color) {
    poly([[0.22 + inset, 0.8 - inset], [0.78 - inset, 0.8 - inset], [0.82 - inset, 0.18 + inset], [0.18 + inset, 0.18 + inset]].map(function (c) {
      const p = projectPoint(c[0], c[1]); return [p.x, p.y];
    }), color);
  };
  rug(0, "#8e2636"); rug(0.035, "#e3bd72"); rug(0.06, "#8e2636");

  /* wall decor and furniture */
  const up = room.doors.up;
  const span = Math.min(fr - fl, H * 0.42); /* keeps furniture in proportion on desktop */
  if (up) {
    woodDoor([[W / 2 - wallH * 0.21, fb], [W / 2 - wallH * 0.21, fb - wallH * 0.74], [W / 2 + wallH * 0.21, fb - wallH * 0.74], [W / 2 + wallH * 0.21, fb]], W / 2 + wallH * 0.14, fb - wallH * 0.36);
    windowPane(fl + 12, ft + wallH * 0.24, (fr - fl) * 0.14, wallH * 0.22);
    furniture(look.item, fr - (fr - fl) * 0.13, fb + 8, span * 0.34);
  } else {
    windowPane(fl + 22, ft + wallH * 0.18, (fr - fl) * 0.24, wallH * 0.26);
    box(fr - 66, ft + wallH * 0.2, 44, 54, 3, "#caa85a"); box(fr - 61, ft + wallH * 0.2 + 5, 34, 44, 1, "#2b4a6b");
    circle(fr - 44, ft + wallH * 0.2 + 22, 8, "#f4e3b0");
    furniture(look.item, W / 2 + (room.tree ? -(fr - fl) * 0.18 : 0), fb + 10, span * (room.tree ? 0.55 : 0.72));
  }
  if (room.doors.left || room.doors.right) {
    [-1, 1].forEach(function (side) {
      if (!room.doors[side < 0 ? "left" : "right"]) return;
      const x = function (f) { return W / 2 + side * f * W; };
      const yAt = function (f) { return lerp(fb, nb, (f - P.farHalfWidthRatio) / (P.nearHalfWidthRatio - P.farHalfWidthRatio)); };
      const top = ft + H * 0.08;
      woodDoor([[x(0.34), yAt(0.34)], [x(0.34), top + H * 0.04], [x(0.49), top], [x(0.49), yAt(0.49)]], x(0.375), yAt(0.375) - H * 0.11);
    });
  }
  if (room.tree) {
    const tx = W * (up ? 0.34 : 0.66), ty = fb + H * 0.07;
    sprite("christmas_tree", tx, ty, unit * 1.45, "🎄");
    if (state === "placing" || (state === "ended" && placingT > 0)) {
      const n = Math.min(presentsCollected, Math.floor(placingT / 0.25) + 1);
      for (let i = 0; i < n; i++) gift(tx - 48 + i * 24, ty + 8 + (i % 2) * 8, 22, i);
    }
  }
  if (room.kind === "tree" || room.kind === "living") drawGarland(fl, fr, ft + 8, H * 0.018);

  /* ceiling lamp and warm light */
  box(W / 2 - 1, 0, 2, ft * 0.72, 0, "#4a3a2a");
  shape([[W / 2 - 24, ft * 0.86], [W / 2 + 24, ft * 0.86], [W / 2 + 12, ft * 0.68], [W / 2 - 12, ft * 0.68]], "#ffd27a");
  const glow = ctx.createRadialGradient(W / 2, ft, 10, W / 2, H * 0.55, H * 0.6);
  glow.addColorStop(0, "rgba(255,205,120,0.22)"); glow.addColorStop(0.55, "rgba(255,180,90,0)"); glow.addColorStop(1, "rgba(8,4,20,0.5)");
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#4a2b18"; ctx.font = "bold 19px Cafenty, Caveat, cursive"; ctx.textAlign = "center";
  ctx.fillText(look.name, W / 2, ft - 10);

  /* door markers and locks */
  if (room.doors.down) {
    const m = downMarker();
    box(m.x - 30, m.y - 14, 60, 28, 14, VISUALS.doorGlowColor);
    ctx.fillStyle = "#3a2118"; ctx.font = "bold 16px Cafenty, Caveat, cursive"; ctx.textBaseline = "middle";
    ctx.fillText("▼", m.x, m.y + 1); ctx.textBaseline = "alphabetic";
  }
  DIR_ORDER.forEach(function (d) {
    if (!room.locked[d]) return;
    const at = d === "up" ? { x: W / 2, y: fb - wallH * 0.2 } : d === "down" ? { x: downMarker().x + 44, y: downMarker().y + 14 } :
      { x: d === "left" ? W * 0.09 : W * 0.91, y: fb - H * 0.01 };
    sprite("", at.x, at.y, unit * 0.36, "🔒");
  });

  drawHazard(room);
  if (room.child) { const p = projectPoint(0.25, 0.6); sprite("sleeping_child", p.x, p.y, unit * 0.95, "🧒"); }
  if (room.present && !room.presentTaken) {
    const p = projectPoint(0.72, 0.42);
    sprite("present_item", p.x, p.y + Math.sin(gameTime * 4) * 4, unit * 0.55, "🎁");
  }
}
