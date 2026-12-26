/* ============ Santa map marker and family portraits ============ */
(function () {
  const INK = "#140d18";
  function blob(g, x, y, rx, ry, c, from, to) {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, from || 0, to || 7); g.fillStyle = c; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
  }
  function line(g, pts, w) { g.strokeStyle = INK; g.lineWidth = w || 1.6; g.lineCap = "round"; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }

  /* 0 grandpa, 1 grandma, 2 dad, 3 mum, 4 daughter, 5 son */
  window.portrait = function (i, family) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"); g.scale(2, 2);
    const kid = i > 3, old = i < 2, skin = ["#f0b793", "#c98d66", "#e8ab85", "#b97d57", "#f3c29c"][family];
    const hair = old ? "#d9d9de" : ["#4a2c20", "#1f1714", "#8a4f28", "#241a1a", "#6b3b22"][family];
    const shirt = ["#35508f", "#8a3f6d", "#2f7d5a", "#c4202e", "#e8a020", "#2f8fc0"][i];
    g.fillStyle = "#ffe9a8"; g.fillRect(0, 0, 64, 64);
    const cy = kid ? 33 : 29, r = kid ? 15 : 14; /* children: bigger head, lower, small shoulders */
    if (i === 3) blob(g, 32, cy + 4, 20, 22, hair);
    if (i === 4) [-1, 1].forEach(s => blob(g, 32 + s * 19, cy + 3, 6, 9, hair));
    blob(g, 32, 66, kid ? 17 : 26, kid ? 15 : 19, shirt);
    blob(g, 32, cy, r, kid ? r : r + 2, skin);
    blob(g, 32, cy - 4, r + 1, r - 1, hair, Math.PI, Math.PI * 2);
    if (i === 1) blob(g, 32, cy - 19, 8, 6, hair);
    if (i === 5) line(g, [[30, cy - 16], [35, cy - 22], [37, cy - 15]], 3);
    [-6, 6].forEach(d => {
      blob(g, 32 + d, cy, kid ? 2.4 : 1.7, kid ? 2.8 : 1.7, INK);
      if (old) { g.beginPath(); g.arc(32 + d, cy, 5, 0, 7); g.lineWidth = 1.4; g.stroke(); }
      if (kid) { g.fillStyle = "rgba(220,70,80,.4)"; g.beginPath(); g.arc(32 + d * 1.6, cy + 6, 3, 0, 7); g.fill(); }
    });
    if (i === 0 || i === 2) line(g, [[25, cy + 8], [32, cy + 6], [39, cy + 8]], i ? 2.5 : 4);
    line(g, [[28, cy + 9], [32, cy + 11], [36, cy + 9]]);
    return c.toDataURL();
  };

  /* Santa's face marks the current room and glides between rooms */
  let mx = null, my = null;
  const overlays = renderOverlays;
  renderOverlays = function () {
    overlays();
    const size = HUD_CFG.minimapSize, cell = size / gridCols;
    const tx = viewW - size - HUD_CFG.minimapMargin + (current.cx + .5) * cell, ty = 68 + (current.cy + .5) * cell;
    if (mx === null || Math.hypot(tx - mx, ty - my) > cell * 1.6) { mx = tx; my = ty; }
    mx += (tx - mx) * .2; my += (ty - my) * .2;
    ctx.save(); ctx.translate(mx, my + Math.sin(gameTime * 4)); ctx.scale(cell / 22, cell / 22);
    blob(ctx, 0, 0, 7.5, 7.5, "#f0b793");
    blob(ctx, 0, 5, 8.5, 6, "#fff", 0, Math.PI);
    ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(3, -13); ctx.lineTo(10, -7); ctx.lineTo(8, -4); ctx.closePath(); ctx.fillStyle = "#d1222f"; ctx.fill(); ctx.stroke();
    blob(ctx, 0, -4.5, 8.5, 2.3, "#fff"); blob(ctx, 10, -6, 2.5, 2.5, "#fff");
    blob(ctx, -3, -.5, 1, 1, INK); blob(ctx, 3, -.5, 1, 1, INK); blob(ctx, 0, 2.5, 1.8, 1.5, "#e08a76");
    ctx.restore();
  };
})();
