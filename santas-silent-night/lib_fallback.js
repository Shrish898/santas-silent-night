/* Used only if the9bit lib.js fails to load (offline, blocked, local testing). */
if (typeof window.lib === "undefined") {
  window.lib = (function () {
    let music = null;
    function make(id, opts) {
      const a = new Audio(assets[id].url);
      a.volume = opts && opts.volume != null ? opts.volume : 1;
      return a;
    }
    function play(a) { const p = a.play(); if (p) p.catch(function () {}); }
    return {
      playSound: function (id, opts) { if (assets[id]) play(make(id, opts)); },
      playMusic: function (id, opts) {
        if (!assets[id]) return;
        if (!music) { music = make(id, opts); music.loop = true; }
        play(music);
      },
      stopMusic: function () { if (music) music.pause(); }
    };
  })();
}
