/* ============ Realism layer: shading, light, motion ============ */
/* Delete the fx.js script tag in index.html to get the old look back. */
(function () {
  const shades = {};
  function tone(hex, k) { /* k > 0 lightens, k < 0 darkens */
    const key = hex + k;
    if (!shades[key]) {
      const n = parseInt(hex.slice(1), 16), t = k > 0 ? 255 : 0, a = Math.abs(k);
      shades[key] = "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(v + (t - v) * a); }) + ")";
    }
    return shades[key];
  }
  const solid = function (c) { return typeof c === "string" && c.length === 7 && c[0] === "#"; };
  function lit(c, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, tone(c, 0.18)); g.addColorStop(0.45, c); g.addColorStop(1, tone(c, -0.3));
    return g;
  }
  function glow(x, y, r, rgb, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(" + rgb + "," + a + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)");
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  /* 1. Volume: every solid shape is lit from the top left */
  const flatBox = box, flatCircle = circle, flatShape = shape;
  box = function (x, y, w, h, r, c) { flatBox(x, y, w, h, r, solid(c) && h >= 6 ? lit(c, x, y, x + w * 0.25, y + h) : c); };
  circle = function (x, y, r, c) {
    if (solid(c) && r >= 4) {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, tone(c, 0.28)); g.addColorStop(0.6, c); g.addColorStop(1, tone(c, -0.28));
      c = g;
    }
    flatCircle(x, y, r, c);
  };
  shape = function (pts, c) {
    if (solid(c)) {
      const ys = pts.map(function (p) { return p[1]; });
      c = lit(c, pts[0][0], Math.min.apply(null, ys), pts[0][0], Math.max.apply(null, ys));
    }
    flatShape(pts, c);
  };

  /* 2. Santa: bob, lean, blink */
  const santa = drawSantaFigure;
  drawSantaFigure = function (x, y, h, opt) {
    opt = opt || {};
    const walking = opt.walk != null;
    ctx.save();
    ctx.translate(x, y - (walking ? Math.abs(Math.cos(opt.walk)) * h * 0.035 : 0));
    if (walking) ctx.rotate(Math.sin(opt.walk) * 0.045);
    santa(0, 0, h, opt);
    if ((performance.now() % 3600) < 130) { /* eyelids */
      const k = h / 100, q = opt.squash || 1;
      [-4.5, 4.5].forEach(function (ex) { flatCircle(ex * k, -72 * k * q, 2.3 * k, "#ffcfae"); });
    }
    ctx.restore();
  };

  /* Squash on landing, dust underfoot */
  const drawStanding = drawSanta;
  let wasJumping = false, landedAt = -1;
  drawSanta = function () {
    if (wasJumping && jumpT <= 0) {
      landedAt = gameTime;
      const p = projectPoint(0.5, 0.5);
      spawnBurst(p.x, p.y, 10, [VISUALS.dustColor], 70, 3, 60);
    }
    wasJumping = jumpT > 0;
    const age = gameTime - landedAt, k = landedAt >= 0 && age >= 0 && age < 0.2 ? Math.sin(age / 0.2 * Math.PI) * 0.1 : 0;
    const p = projectPoint(0.5, 0.5);
    ctx.save();
    ctx.translate(p.x, p.y); ctx.scale(1 + k, 1 - k); ctx.translate(-p.x, -p.y);
    drawStanding();
    ctx.restore();
  };

  /* 3. Sprites: soft floor shadow and breathing */
  const flatSprite = sprite;
  sprite = function (id, x, y, size, emoji) {
    if (!id) return flatSprite(id, x, y, size, emoji);
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, 0.18); glow(0, 0, size * 0.45, "0,0,0", 0.55);
    ctx.restore();
    const breath = id === "sleeping_child" || id === "guard_patroller" ? Math.sin(gameTime * 2.2) * 0.018 : 0;
    ctx.save();
    ctx.translate(x, y); ctx.scale(1 - breath * 0.5, 1 + breath);
    flatSprite(id, 0, 0, size, emoji);
    ctx.restore();
  };

  /* 4. Real flames */
  const hearth = FURNITURE.fireplace;
  FURNITURE.fireplace = function () {
    hearth();
    flatBox(27, -44, 46, 44, [20, 20, 0, 0], "#1a0e12");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    glow(50, -8, 30, "255,120,30", 0.6);
    for (let i = 0; i < 7; i++) {
      const x = 34 + i * 5.3, h = 14 + 9 * Math.sin(gameTime * 9 + i * 2.1) + (3 - Math.abs(i - 3)) * 5;
      const sway = Math.sin(gameTime * 6 + i) * 4;
      ctx.fillStyle = i % 2 ? "rgba(255,170,40,0.55)" : "rgba(255,90,20,0.6)";
      ctx.beginPath(); ctx.moveTo(x - 6, -3);
      ctx.quadraticCurveTo(x - 6, -h * 0.6, x + sway, -h - 6);
      ctx.quadraticCurveTo(x + 6, -h * 0.6, x + 6, -3);
      ctx.fill();
    }
    for (let i = 0; i < 6; i++) {
      const q = (gameTime * 0.7 + i / 6) % 1;
      flatCircle(50 + Math.sin(i * 7 + gameTime * 2) * 14, -8 - q * 34, 1.1 * (1 - q), "#ffd27a");
    }
    ctx.restore();
    flatBox(31, -5, 38, 5, 2, "#3a2118");
  };

  /* 5. Room light: lamp flicker, firelight, tree lights, dust, vignette */
  const flatRoom = renderRoom;
  renderRoom = function (room) {
    flatRoom(room);
    const W = viewW, H = viewH, t = gameTime;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    glow(W / 2, farTopY() * 0.9, H * 0.22, "255,190,100", 0.16 + 0.015 * Math.sin(t * 7));
    if (ROOMS[room.kind].item === "fireplace")
      glow(W / 2, H * P.farBottomRatio, W * 0.6, "255,110,40", 0.13 + 0.04 * Math.sin(t * 11) * Math.sin(t * 4.3));
    if (room.tree) {
      const u = Math.min(W, H) * P.objectBaseSizeRatio * 1.45, tx = W * (room.doors.up ? 0.34 : 0.66), ty = H * (P.farBottomRatio + 0.07);
      for (let i = 0; i < 12; i++) {
        const f = (i + 1) / 13;
        glow(tx + Math.sin(i * 2.4) * u * 0.3 * (1 - f * 0.8), ty - u * (0.15 + f * 0.7), 9,
          ["255,210,100", "255,100,130", "110,220,255"][i % 3], 0.4 + 0.4 * Math.sin(t * 3 + i * 1.9));
      }
    }
    for (let i = 0; i < 22; i++) {
      const x = (i * 67 + Math.sin(t * 0.4 + i) * 25 + W) % W, y = H * 0.25 + (i * 41 + t * (4 + i % 4)) % (H * 0.55);
      flatCircle(x, y, 0.8 + (i % 3) * 0.4, "rgba(255,225,170,0.28)");
    }
    ctx.restore();
    const v = ctx.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.75);
    v.addColorStop(0, "rgba(5,2,15,0)"); v.addColorStop(1, "rgba(5,2,15,0.55)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  };

  /* 6. Snow with depth and wind (opening film) */
  snow = function () {
    for (let i = 0; i < 420; i++) { /* wide enough for desktop */
      const d = (i % 4 + 1) / 4, wind = cutsceneT * 14 * d + Math.sin(cutsceneT * 1.3 + i) * 10 * d;
      const x = (i * 97 + i * i * 13 + wind) % 1300, y = (i * 53 + cutsceneT * (20 + 60 * d)) % 700;
      flatCircle((x + 1300) % 1300 - 450, y, 0.5 + 2 * d, "rgba(255,255,255," + (0.3 + 0.55 * d) + ")");
    }
  };

  /* 7. Wide screens: the town and the living room continue past the phone frame */
  const sky = nightSky;
  nightSky = function () {
    sky();
    for (let i = 0; i < 150; i++) flatCircle((i * 211) % 1400 - 500, (i * 97) % 420, 0.6 + (i % 3) * 0.4, "rgba(255,244,210,0.6)");
    [-470, -340, -215, -100, 410, 535, 660, 780].forEach(function (x, i) { cottage(x, 500 + (i * 37) % 70, 90 + (i * 13) % 25); });
    box(-500, 668, 1400, 600, 0, "#e9eeff");
  };
  const lounge = livingRoom;
  livingRoom = function () {
    lounge();
    [-1, 1].forEach(function (side) {
      const x = 200 + side * 340;
      furniture(side < 0 ? "books" : "sofa", x, 505, 150);
      windowPane(x - 45, 190, 90, 100);
    });
  };

  /* Menu backdrop: a snowy town that covers any screen */
  const frame = render;
  render = function () {
    if (state !== "menu") return frame();
    cutsceneT += 1 / 60;
    ["hud", "dpad", "hint-bar"].forEach(function (id) { document.getElementById(id).style.visibility = "hidden"; });
    const k = Math.min(viewW / 400, viewH / 700);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.save();
    ctx.translate((viewW - 400 * k) / 2, viewH - 700 * k);
    ctx.scale(k, k);
    nightSky();
    cottage(30, 520, 110); cottage(180, 560, 90); cottage(290, 500, 100);
    box(-500, 668, 1400, 600, 0, "#e9eeff");
    snow();
    ctx.restore();
  };
})();
