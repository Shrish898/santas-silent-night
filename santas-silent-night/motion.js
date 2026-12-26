/* ============ Falls, roof climb, star reveal and room physics ============ */
(function () {
  const $ = id => document.getElementById(id), INK = "#140d18";
  let fall = 0, climb = 0, shake = 0, lastRoom = null, last = 0, hit = false;
  const hang = [.12, .3, .7, .88].map((u, i) => ({ u: u, len: .08 + (i % 2) * .05, a: 0, v: 0 }));
  const balls = [.2, .36, .64, .8].map((u, i) => ({ u: u, y: 0, vy: 0, vu: 0, spin: 0, c: ["#d1222f", "#e8b53c", "#2f9fd0", "#2f9e6e"][i] }));
  function kick(power) {
    hang.forEach(h => h.v += (Math.random() - .5) * power * 5);
    balls.forEach(b => { b.vy = 120 + Math.random() * 260 * power; b.vu += (Math.random() - .5) * .5 * power; });
  }

  const start = startLevel; startLevel = function (i, s) { fall = 0; climb = 0; shake = 0; start(i, s); };

  /* slip and fall: the clock keeps running for the 4 seconds it takes to get up */
  const trip0 = trip;
  trip = function (msg, noise, sec) {
    if (msg.indexOf("Bonk") !== 0) return trip0(msg, noise, sec);
    fall = 4; hit = false; wake = Math.min(WAKE_MAX, wake + noise); jumpT = 0;
    lib.playSound("creak_sound", { volume: .9 }); showToast("Whoops! Santa slipped. Getting up...");
  };
  const move = tryMove; tryMove = function (d) { if (fall <= 0) move(d); };
  const act0 = doAction; doAction = function () { if (fall <= 0) act0(); };
  $("action-btn").removeEventListener("click", act0); $("action-btn").addEventListener("click", doAction);

  const santa = drawSanta;
  drawSanta = function () {
    if (fall <= 0) return santa();
    const t = 4 - fall, size = Math.min(viewW, viewH) * P.objectBaseSizeRatio * 1.35, p = projectPoint(.5, .5);
    const down = t < .5 ? (t / .5) ** 2 : t < 2.6 ? 1 : 1 - ease((t - 2.6) / 1.4);
    const air = t < .5 ? Math.sin(t / .5 * Math.PI) * size * .5 : t < .8 ? Math.sin((t - .5) / .3 * Math.PI) * size * .1 : 0;
    ctx.save(); ctx.translate(p.x + down * size * .35, p.y - air - down * size * .16); ctx.rotate(-down * Math.PI / 2);
    drawSantaFigure(0, 0, size, { arms: t < .8 || t > 2.6 ? "up" : null, squash: t > .5 && t < .75 ? .85 : 1 });
    ctx.restore();
    if (t > .6 && t < 2.8) for (let i = 0; i < 3; i++) {
      const a = gameTime * 5 + i * 2.1;
      ctx.font = "bold 22px Bangers, cursive"; ctx.fillStyle = "#ffd93d"; ctx.fillText("★", p.x - size * .3 + Math.cos(a) * 26, p.y - size * .45 + Math.sin(a) * 9);
    }
  };

  const garland = drawGarland;
  drawGarland = function (x0, x1, y, sag) { garland(x0, x1, y, sag * (1 + hang[0].a * .8)); };

  const room0 = renderRoom;
  renderRoom = function (room) {
    const now = performance.now(), dt = Math.min((now - last) / 1000, .033); last = now;
    const live = state !== "paused" && state !== "puzzle";
    if (room !== lastRoom) { lastRoom = room; kick(.5); }
    ctx.save();
    if (shake > 0 && live) { shake -= dt; ctx.translate(Math.sin(now / 18) * shake * 14, Math.cos(now / 23) * shake * 10); }
    room0(room);
    const unit = Math.min(viewW, viewH);
    hang.forEach(h => {
      if (live) { h.v += (-14 * Math.sin(h.a) - .7 * h.v + Math.sin(now / 900 + h.u * 9) * .5) * dt; h.a += h.v * dt; }
      const x = viewW * h.u, y = viewH * .11, L = unit * h.len, bx = x + Math.sin(h.a) * L, by = y + Math.cos(h.a) * L;
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
      circle(bx, by, unit * .022, "#e8b53c");
    });
    balls.forEach(b => {
      if (live) {
        b.vy -= 900 * dt; b.y += b.vy * dt;
        if (b.y < 0) { b.y = 0; b.vy = b.vy < -40 ? -b.vy * .55 : 0; }
        b.u += b.vu * dt; b.spin += b.vu * dt * 25; b.vu *= 1 - 1.5 * dt;
        if (b.u < .08 || b.u > .92) { b.u = clamp(b.u, .08, .92); b.vu *= -.7; }
      }
      const p = projectPoint(b.u, .8), r = unit * .02;
      ctx.save(); ctx.translate(p.x, p.y - r - b.y); ctx.rotate(b.spin);
      circle(0, 0, r, b.c); box(-r * .3, -r * 1.35, r * .6, r * .5, 1, "#e8b53c"); circle(-r * .35, -r * .35, r * .2, "#fff");
      ctx.restore();
    });
    ctx.restore();
  };

  /* roof climb after Escape */
  window.startClimb = function () { $("game-container").classList.add("climbing"); state = "climb"; climb = 0; setDeliverButtonVisible(false); lib.playSound("deliver_sound", { volume: .7 }); };
  const step = update;
  update = function (dt) {
    if (state === "climb") { climb += dt; gameTime += dt; if (climb > 6.4) finishDelivery(); return; }
    if (fall > 0 && state === "playing") {
      fall -= dt; bonkT = 1.2; /* safe while down and just after */
      if (!hit && fall < 3.5) { hit = true; shake = .45; kick(1.2); }
    }
    if (jumpT > 0 && jumpT <= dt) kick(.4);
    step(dt);
  };
  const frame = render;
  render = function () {
    if (state !== "climb") return frame();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = viewW, H = viewH, s = Math.min(W * .3, H * .17), eave = H * .58, ridge = H * .36;
    box(0, 0, W, H, 0, "#14204a"); circle(W * .82, H * .15, s * .35, "#fff1b8");
    shape([[W * .12, H], [W * .12, eave], [W * .88, eave], [W * .88, H]], "#8a4a3c");
    shape([[W * .04, eave], [W * .3, ridge], [W * .7, ridge], [W * .96, eave]], "#eef3fb");
    box(W * .6, ridge - s * .6, s * .5, s * .75, 3, "#a8433a");
    const lx = W * .2;
    ctx.strokeStyle = "#c89355"; ctx.lineWidth = 5; ctx.beginPath();
    [-1, 1].forEach(d => { ctx.moveTo(lx + d * s * .2, H); ctx.lineTo(lx + d * s * .2, eave - 8); });
    for (let y = H - 10; y > eave; y -= s * .22) { ctx.moveTo(lx - s * .2, y); ctx.lineTo(lx + s * .2, y); }
    ctx.stroke();
    /* up the ladder, across the roof, into the sleigh, away */
    const k = Math.min(s / 62, W / 300), sx = W * .38, sy = ridge - 30 * k;
    const up = ease(climb / 2.2), over = ease((climb - 2.2) / 1.2), hop = ease((climb - 3.4) / .5);
    const f = clamp((climb - 4.1) / 2.1, 0, 1), seated = hop >= 1;
    const x = sx + f * f * (W + 80), y = sy - Math.pow(f, 1.6) * H * .34 + Math.sin(climb * 5) * 3 * f;
    for (let i = 1; f > 0 && i < 18; i++) {
      const g = Math.max(0, f - i * .025);
      circle(sx + g * g * (W + 80) - 45 * k, sy - Math.pow(g, 1.6) * H * .34 + 18 * k + Math.sin(i * 7 + climb * 9) * 6, Math.max(1, 4 - i * .18), "#ffd93d");
    }
    const santaNow = drawSantaFigure;
    if (!seated) drawSantaFigure = function () {};
    cutsceneT = climb; /* drives the reindeer bob */
    ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.sin(f * Math.PI) * .18); sleigh(0, 0, k); ctx.restore();
    drawSantaFigure = santaNow;
    if (!seated) {
      let px = lerp(lx, sx - 20 * k, over), py = lerp(lerp(H * .95, eave, up), ridge, over);
      px = lerp(px, sx - 20 * k, hop); py = lerp(py, sy + 8 * k, hop) - Math.sin(hop * Math.PI) * s * .7;
      drawSantaFigure(px, py, 62 * k, { walk: climb < 3.4 ? climb * 11 : null, arms: climb < 2.2 || hop > 0 ? "up" : null, sack: true });
    }
    for (let i = 0; i < 70; i++) circle((i * 97 + Math.sin(climb + i) * 25 + W) % W, (i * 53 + climb * (30 + i % 4 * 14)) % H, 1 + i % 3, "#fff");
  };
  const pause = pauseGame; pauseGame = function () { if (state !== "climb") pause(); };
  $("pause-btn").removeEventListener("click", pause); $("pause-btn").addEventListener("click", pauseGame);

  const end = endGame;
  endGame = function (won, msg) {
    $("game-container").classList.remove("climbing");
    end(won, msg);
    if (!won) return;
    $("end-title").textContent = "Level completed!";
    const b = $("end-stats").querySelector("b");
    if (b) b.innerHTML = Array.from(b.textContent).map((c, i) => '<span class="pop" style="animation-delay:' + (.3 + i * .35) + 's">' + c + "</span>").join("");
  };
})();
