/* ============ Comic book layer: one ink style for everyone ============ */
(function () {
  const INK = "#140d18", SKIN = "#f0b793";
  /* cel shaded shape: lit top left, hard shadow lower right, ink line */
  function cel(path, color, w) {
    ctx.save(); ctx.beginPath(); path(); ctx.fillStyle = color; ctx.fill(); ctx.clip();
    const g = ctx.createLinearGradient(-30, -90, 30, 0);
    g.addColorStop(0, "rgba(255,244,214,.38)"); g.addColorStop(.42, "rgba(255,255,255,0)");
    g.addColorStop(.62, "rgba(30,8,50,0)"); g.addColorStop(.63, "rgba(30,8,50,.3)"); g.addColorStop(1, "rgba(30,8,50,.45)");
    ctx.fillStyle = g; ctx.fillRect(-200, -200, 400, 400); ctx.restore();
    ctx.beginPath(); path(); ctx.strokeStyle = INK; ctx.lineWidth = w || 1.8; ctx.lineJoin = "round"; ctx.stroke();
  }
  const oval = (x, y, rx, ry, c, r) => cel(() => ctx.ellipse(x, y, rx, ry, r || 0, 0, 7), c);
  const rect = (x, y, w, h, r, c) => cel(() => ctx.roundRect(x, y, w, h, r), c);
  const poly = (p, c) => cel(() => { p.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); }, c);
  function limb(pts, w, c) {
    ctx.lineCap = ctx.lineJoin = "round";
    [[w + 3.5, INK], [w, c]].forEach(s => { ctx.lineWidth = s[0]; ctx.strokeStyle = s[1]; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); });
  }
  function line(x1, y1, x2, y2, w) { limbLine(x1, y1, x2, y2, w || 1.6); }
  function limbLine(x1, y1, x2, y2, w) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  function eye(x, y, shut) {
    if (shut) return line(x - 3, y, x + 3, y + .8);
    oval(x, y, 3, 2.4, "#fff"); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + .4, y + .2, 1.6, 0, 7); ctx.fill();
  }

  /* damped spring for belly, beard, hat and sack */
  let jig = 0, vel = 0, last = 0;
  function spring(push) {
    const now = performance.now(), dt = Math.min((now - last) / 1000, .033); last = now;
    vel += ((push - jig) * 220 - vel * 11) * dt; jig += vel * dt;
  }

  drawSantaFigure = function (x, y, h, opt) {
    opt = opt || {};
    const walking = opt.walk != null, a = walking ? opt.walk * .6 : 0;
    const bob = walking ? Math.abs(Math.cos(a)) * 3 : Math.sin(performance.now() / 500) * .6;
    spring(bob * 1.6);
    const j = clamp(jig - bob, -4, 4);
    ctx.save(); ctx.translate(x, y); ctx.scale(h / 100 * (opt.flip ? -1 : 1), h / 100 * (opt.squash || 1));
    if (opt.sack) { oval(-25, -45 - bob + j, 17, 19 - j * .5, "#8b6a3e", -.3); rect(-28, -69 - bob + j, 10, 9, 3, "#8b6a3e"); line(-30, -61 - bob + j, -16, -61 - bob + j, 2.5); }
    /* two bone legs: the foot lifts only while swinging forward */
    [-1, 1].forEach(side => {
      const p = a + (side > 0 ? Math.PI : 0), swing = walking ? Math.sin(p) : 0, lift = walking ? Math.max(0, Math.cos(p)) * 8 : 0;
      const hip = [side * 9, -28 - bob], foot = [side * 10 + swing * 9, -5 - lift], knee = [(hip[0] + foot[0]) / 2 + lift * .7, (hip[1] + foot[1]) / 2 - lift * .25];
      limb([hip, knee, foot], 9, "#8f1620");
      oval(foot[0] + 2, foot[1] + 1, 10, 5.5, "#2a1d24");
    });
    ctx.translate(0, -bob);
    const swing = walking ? Math.sin(a) * 9 : 0;
    function arm(side) {
      const end = opt.arms === "up" ? [side * 30, -76] : opt.arms === "carry" ? [side * 9, -37] : [side * 25 + swing, -34 - Math.abs(swing) * .3];
      const elbow = [(side * 15 + end[0]) / 2 + side * 6, (-54 + end[1]) / 2 + 3];
      limb([[side * 15, -54], elbow, end], 9, "#c4202e"); oval(end[0], end[1], 6, 6, "#245c43"); oval(end[0] - side * 2, end[1] - 5, 6, 3.5, "#f6efe2");
    }
    arm(-1);
    cel(() => { ctx.moveTo(-15, -59); ctx.quadraticCurveTo(-29 - j, -38 + j, -23, -21); ctx.lineTo(23, -21); ctx.quadraticCurveTo(29 + j, -38 + j, 15, -59); ctx.closePath(); }, "#d1222f", 2.2);
    line(0, -54, j * .5, -24, 1);
    rect(-24 - j * .5, -38 + j, 48 + j, 8, 2, "#2a1d24"); rect(-6, -40 + j, 12, 11, 2, "#e8b53c"); rect(-2.5, -36.5 + j, 5, 4, 1, "#2a1d24");
    rect(-25, -23, 50, 7, 3.5, "#f6efe2");
    arm(1);
    oval(0, -70, 12.5, 13, SKIN);
    cel(() => { ctx.moveTo(-13, -68); ctx.quadraticCurveTo(-20, -52 + j, -7, -51 + j); ctx.quadraticCurveTo(0, -42 + j * 1.5, 7, -51 + j); ctx.quadraticCurveTo(20, -52 + j, 13, -68); ctx.quadraticCurveTo(0, -57, -13, -68); }, "#f4f1ec");
    const blink = performance.now() % 3600 < 120;
    eye(-5, -73, blink); eye(5, -73, blink); line(-9, -77, -3, -76.5, 2.4); line(3, -76.5, 9, -77, 2.4);
    oval(0, -68.5, 3.2, 3, "#e08a76"); oval(-5, -64 + j * .3, 6.5, 3, "#fff", .25); oval(5, -64 + j * .3, 6.5, 3, "#fff", -.25);
    poly([[-13, -79], [13, -79], [9, -92], [23 + j, -86 + j * 2], [2, -100]], "#d1222f");
    oval(23 + j, -84 + j * 2, 5, 5, "#f6efe2"); rect(-15, -83, 30, 7, 3.5, "#f6efe2");
    ctx.restore();
  };

  const older = sprite;
  sprite = function (id, x, y, size, emoji) {
    if (["sleeping_child", "guard_patroller", "christmas_tree", "present_item"].indexOf(id) < 0) return older(id, x, y, size, emoji);
    ctx.save(); ctx.translate(x, y); ctx.scale(size / 100, size / 100);
    ctx.fillStyle = "rgba(10,4,20,.35)"; ctx.beginPath(); ctx.ellipse(0, 0, 44, 7, 0, 0, 7); ctx.fill();
    const breath = Math.sin(gameTime * 2.2);
    if (id === "sleeping_child") {
      /* child proportions: large head, small body */
      rect(-48, -46, 8, 46, 3, "#7a4b30"); rect(-44, -18, 92, 16, 4, "#8d5a38");
      oval(-25, -31, 18, 8, "#f4f1ec"); oval(-21, -37, 13, 12.5, SKIN);
      cel(() => { ctx.moveTo(-35, -36); ctx.quadraticCurveTo(-36, -55, -19, -51); ctx.quadraticCurveTo(-6, -50, -8, -39); ctx.quadraticCurveTo(-18, -46, -35, -36); }, "#4a2c20");
      eye(-25, -36, true); eye(-16, -36, true); line(-22, -30, -19, -30);
      cel(() => { ctx.moveTo(-10, -18); ctx.quadraticCurveTo(-6, -35 - breath, 14, -30 - breath); ctx.quadraticCurveTo(46, -30, 46, -16); ctx.closePath(); }, "#3565b8");
      ctx.font = "bold 14px Bangers, cursive"; ctx.fillStyle = "#fff"; ctx.fillText("z", -4 + (gameTime * 9) % 20, -52 - (gameTime * 12) % 28);
    } else if (id === "guard_patroller") {
      const p = guardPhase();
      [-9, 9].forEach(s => { limb([[s, -28], [s, -5]], 9, "#232c4f"); oval(s + 2, -4, 9, 5, "#2a1d24"); });
      rect(-20, -60 - breath, 40, 36, 12, "#35508f"); line(0, -56, 0, -26, 1);
      oval(0, -73, 13, 14, SKIN); eye(-5, -74, p === "away"); eye(5, -74, p === "away"); oval(0, -66, 9, 3, "#6a4a3a");
      rect(-15, -91, 30, 10, 5, "#232c4f"); rect(-18, -83, 36, 4, 2, "#2a1d24"); oval(0, -87, 3.5, 3.5, "#e8b53c");
    } else if (id === "christmas_tree") {
      rect(-7, -18, 14, 18, 2, "#7a4b30");
      [[-14, 46], [-38, 38], [-62, 29]].forEach(l => poly([[0, l[0] - 46], [l[1], l[0]], [l[1] * .5, l[0] - 4], [0, l[0] + 4], [-l[1] * .5, l[0] - 4], [-l[1], l[0]]], "#1d7049"));
      [[-24, -24], [18, -20], [8, -44], [-14, -52], [12, -70], [-4, -86], [30, -18]].forEach((p, i) => oval(p[0], p[1], 4.5, 4.5, ["#e8b53c", "#d1222f", "#2f9fd0"][i % 3]));
      poly([[0, -120], [4, -110], [14, -109], [6, -102], [9, -92], [0, -98], [-9, -92], [-6, -102], [-14, -109], [-4, -110]], "#ffd93d");
    } else {
      rect(-28, -48, 56, 46, 4, "#d1222f"); rect(-32, -58, 64, 13, 3, "#e23a43"); rect(-6, -58, 12, 56, 1, "#e8b53c");
      oval(-11, -64, 12, 6, "#e8b53c", .5); oval(11, -64, 12, 6, "#e8b53c", -.5); oval(0, -60, 5, 5, "#e8b53c");
    }
    ctx.restore();
  };

  drawCutsceneCaption = function (text) {
    ctx.save(); ctx.font = "20px Bangers, Cafenty, cursive"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const max = Math.min(viewW - 44, 520), rows = [""];
    text.split(" ").forEach(w => { const t = (rows[rows.length - 1] + " " + w).trim(); if (ctx.measureText(t).width > max && rows[rows.length - 1]) rows.push(w); else rows[rows.length - 1] = t; });
    const hh = rows.length * 24 + 18, x = (viewW - max - 20) / 2, y = viewH - hh - 34;
    ctx.fillStyle = INK; ctx.fillRect(x + 5, y + 5, max + 20, hh); ctx.fillStyle = "#ffe35c"; ctx.fillRect(x, y, max + 20, hh);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y, max + 20, hh);
    ctx.fillStyle = INK; rows.forEach((r, i) => ctx.fillText(r, viewW / 2, y + 21 + i * 24)); ctx.restore();
  };

  /* ---------- family tree: each gift is asked once, progress is saved per house ---------- */
  const FAMILIES = [["Joe", "Rose", "Sam", "Lily", "Mia", "Leo"], ["Raman", "Lakshmi", "Vinod", "Anita", "Diya", "Arjun"],
    ["George", "Annie", "Thomas", "Maria", "Neha", "Kevin"], ["Hassan", "Amina", "Farid", "Sara", "Zoya", "Imran"], ["Peter", "Grace", "John", "Ruth", "Tara", "Noel"]];
  const ROLES = ["Grandpa", "Grandma", "Dad", "Mum", "Daughter", "Son"];
  const place = deliverGifts, begin = startLevel;
  let wanted = [];
  window.placedCount = 0;
  startLevel = function (i, story) { window.placedCount = 0; wanted = []; begin(i, story); };
  const el = id => document.getElementById(id);

  deliverGifts = function () {
    if (state !== "playing" || !currentRoom().tree) return;
    if (!wanted.length) wanted = shuffle([0, 1, 2, 3, 4, 5]).slice(0, totalPresents);
    state = "puzzle"; setDeliverButtonVisible(false); showUI("puzzle-ui");
    showTree();
  };

  /* "Excellent!" first, then the next question zooms in */
  let busy = false;
  function cheer() {
    busy = true;
    const panel = el("puzzle-area").parentNode, word = document.createElement("div");
    word.className = "excellent"; word.textContent = "Excellent!"; panel.parentNode.appendChild(word);
    setTimeout(function () {
      word.remove(); busy = false;
      if (state !== "puzzle") return;
      showTree(); panel.scrollTop = 0;
      const q = el("puzzle-help");
      q.classList.remove("zoom"); void q.offsetWidth; q.classList.add("zoom");
    }, 900);
  }

  function showTree() {
    const n = FAMILIES[levelIndex], area = el("puzzle-area"), help = el("puzzle-help"), buttons = [];
    const clues = [n[4] + "’s grandfather", n[2] + "’s mother", n[1] + "’s son", n[2] + "’s wife", n[5] + "’s sister", n[4] + "’s brother"];
    const asking = window.placedCount < presentsCollected;
    area.className = "family"; area.innerHTML = "";
    el("puzzle-help").classList.remove("zoom");
    el("puzzle-title").textContent = asking ? "Whose gift is this?" : "Under the tree";
    [[0, 1], [2, 3], [4, 5]].forEach(pair => {
      const row = document.createElement("div"); row.className = "gen"; area.appendChild(row);
      pair.forEach(i => {
        const at = wanted.indexOf(i), done = at >= 0 && at < window.placedCount;
        const status = done ? "Gift placed" : asking || at < 0 ? ROLES[i] : "Gift missing";
        const b = document.createElement("button"); b.className = "tile" + (done ? " got" : "");
        b.innerHTML = '<img alt="" src="' + portrait(i, levelIndex) + '">' + n[i] + "<small>" + status + "</small>"; b.disabled = !asking || done;
        row.appendChild(b); buttons[i] = b;
        b.onclick = function () {
          if (state !== "puzzle" || busy) return;
          const answer = wanted[window.placedCount];
          if (i !== answer) {
            b.disabled = true; timeLeft = Math.max(1, timeLeft - 3); setHUD();
            buttons[answer].classList.add("lit");
            help.textContent = "Not " + n[i] + " (−3s). Tap " + n[answer] + ", the glowing one.";
            return;
          }
          window.placedCount++; lib.playSound("pickup_sound", { volume: .6 });
          cheer();
        };
      });
    });
    if (asking) {
      help.textContent = "This gift is for " + clues[wanted[window.placedCount]] + ". Tap that person.";
      return;
    }
    const missing = totalPresents - window.placedCount;
    help.textContent = missing ? "Gift missing: " + missing + ". Escape now, or risk searching. If the timer runs out, you lose the house." : "Every gift is in place!";
    const row = document.createElement("div"); row.className = "gen choice"; area.appendChild(row);
    function choice(label, fn) {
      const b = document.createElement("button"); b.className = "tile"; b.textContent = label; row.appendChild(b);
      b.onclick = function () { if (state !== "puzzle") return; hideAllUI(); state = "playing"; fn(); };
    }
    choice(missing ? "Escape now" : "Fly off in the sleigh", window.startClimb);
    row.lastChild.classList.add("escape");
    if (missing) choice("Risk it and search", function () { setDeliverButtonVisible(true); showToast("Find the missing gifts and bring them to the tree!"); });
  }
  el("deliver-btn").removeEventListener("click", place);
  el("deliver-btn").addEventListener("click", deliverGifts);
})();
