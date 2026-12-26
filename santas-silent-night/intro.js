/* ============ Title screen, first-time comic guide, house road ============ */
(function () {
  const root = document.getElementById("game-container");
  function add(cls, html) { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; root.appendChild(d); return d; }
  function seen() { try { return localStorage.getItem("ssnGuide") === "1"; } catch (e) { return false; } }
  let shown = seen();

  /* comic guide: art is drawn with the game's own characters */
  const PAGES = [
    ["Sneak in", "Tap a glowing door, or use the arrows, to move between rooms. Solve a puzzle to open a locked door.", "santa"],
    ["Grab the gifts", "Find the 5 presents. JUMP over toys and creaky boards, HIDE from the watchman, and don't linger near sleeping children.", "present_item"],
    ["Find the tree", "Press Deliver Gifts, then match each gift to the right person on the family tree.", "christmas_tree"],
    ["Fly away", "Escape now, or risk searching for missing gifts. Beat the clock to earn your stars!", "sleeping_child"]
  ];
  function art(kind) {
    const c = document.createElement("canvas"); c.width = c.height = 280;
    const old = ctx; ctx = c.getContext("2d"); ctx.scale(2, 2);
    if (kind === "santa") drawSantaFigure(70, 128, 108, { sack: true, walk: 2 });
    else sprite(kind, 70, 122, kind === "christmas_tree" ? 90 : 115, "");
    ctx = old; return c;
  }
  function guide(done) {
    let i = 0;
    const g = add("splash guide", '<div class="page"><h2></h2><div class="art"></div><p></p><button class="big-btn"></button><button class="skip">Skip guide</button></div>');
    const q = s => g.querySelector(s);
    function finish() { shown = true; try { localStorage.setItem("ssnGuide", "1"); } catch (e) {} g.remove(); done(); }
    function page() {
      q("h2").textContent = PAGES[i][0]; q("p").textContent = PAGES[i][1];
      q(".art").replaceChildren(art(PAGES[i][2]));
      q(".big-btn").textContent = i === PAGES.length - 1 ? "Play house 1" : "Next";
      const p = q(".page"); p.classList.remove("flip"); void p.offsetWidth; p.classList.add("flip");
    }
    q(".big-btn").onclick = () => { if (++i < PAGES.length) page(); else finish(); };
    q(".skip").onclick = finish;
    page();
  }
  const begin = startLevel;
  startLevel = function (i, story) {
    if (i === 0 && !story && !shown && !levelStars[0]) return guide(() => begin(0));
    begin(i, story);
  };

  /* road of houses, bottom to top */
  const SPOTS = [[24, 84], [72, 68], [30, 50], [70, 33], [36, 16]];
  renderRoadmap = function () {
    const map = document.getElementById("roadmap");
    map.className = "road";
    map.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="edge"/><path class="tar"/><path class="dash"/></svg>';
    const d = "M24 100 L24 84 C24 73 72 79 72 68 S30 61 30 50 S70 44 70 33 S36 27 36 16 L40 0";
    map.querySelectorAll("path").forEach(p => p.setAttribute("d", d));
    SPOTS.forEach((s, i) => {
      const b = document.createElement("button"), locked = i > unlockedLevel;
      b.className = "house" + (locked ? " locked" : i === unlockedLevel ? " next" : "");
      b.style.left = s[0] + "%"; b.style.top = s[1] + "%"; b.disabled = locked;
      b.setAttribute("aria-label", "House " + (i + 1) + (locked ? ", locked" : ""));
      b.innerHTML = '<svg viewBox="0 0 60 52"><path d="M42 8h8v16h-8z" fill="#8f1620"/><path d="M10 24h40v26H10z" fill="' + ["#d1222f", "#2f7d5a", "#35508f", "#8a3f6d", "#c4761e"][i] + '"/><path d="M3 27L30 4l27 23z" fill="#fff"/><path d="M25 34h10v16H25z" fill="#ffd93d"/><path d="M14 32h7v7h-7zM39 32h7v7h-7z" fill="#ffe9a8"/></svg><span>' +
        (locked ? "🔒" : "House " + (i + 1)) + "</span><em>" + (levelStars[i] ? "★".repeat(levelStars[i]) : "") + "</em>";
      b.onclick = () => startLevel(i);
      map.appendChild(b);
    });
  };
  renderRoadmap();

  /* animated title */
  const word = (t, from) => "<span>" + Array.from(t).map((c, i) => '<i style="animation-delay:' + (from + i * .09) + 's">' + c + "</i>").join("") + "</span>";
  let snow = "";
  for (let i = 0; i < 35; i++) snow += '<b style="left:' + (i * 29 % 100) + "%;animation-duration:" + (5 + i % 6) + "s;animation-delay:-" + (i % 7) + 's">❄</b>';
  const title = add("splash title", snow + "<h1>" + word("Santa's", .2) + word("Silent Night", .9) + '</h1><button class="big-btn">Click to continue</button>');
  const go = title.querySelector("button");
  title.onclick = () => {
    title.remove();
    if (!shown && !levelStars[0]) startLevel(0);
  };
  go.focus();
})();
