/* "Hear Starry's song" player (user direction 2026-12-12: far more focus on
   the song). Drop <div class="gy-song"></div> anywhere on a kids page and load
   this file; it builds the player, styles itself, and plays the kids' theme in
   the visitor's language. Only one player on a page plays at a time. */
(function () {
  var slots = document.querySelectorAll(".gy-song");
  if (!slots.length) return;

  var me = document.currentScript;
  var root = me && me.src ? me.src.replace(/[^\/]*(\?.*)?$/, "") : "";
  var es = /[?&]lang=es/.test(location.search);
  var SRC = root + "assets/audio/" + (es ? "theme-es.m4a" : "theme.m4a") + "?v=1";
  var TXT = es
    ? { title: "Escucha la canción de Starry",
        note: "“Glad You Were Born Today”, la canción que Starry escribió cuando no llegó nadie.",
        play: "Reproducir la canción", pause: "Pausar la canción" }
    : { title: "Hear Starry’s song",
        note: "“Glad You Were Born Today,” the song Starry wrote when nobody came.",
        play: "Play the song", pause: "Pause the song" };

  var css = [
    ".gy-song{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:14px;",
    "  max-width:480px;margin:22px 0 6px;padding:12px 18px 12px 12px;border-radius:18px;text-align:left;",
    "  background:linear-gradient(135deg,#1D2B50,#2E4396);color:#FFF9EE;",
    "  border:1.5px solid #e6c46a;box-shadow:0 10px 26px rgba(29,43,80,.28);}",
    ".gy-song.gy-song--center{margin-left:auto;margin-right:auto;}",
    ".gy-song__play{width:56px;height:56px;border-radius:50%;border:0;cursor:pointer;display:grid;place-items:center;",
    "  font-size:1.2rem;line-height:1;color:#1D2B50;background:linear-gradient(180deg,#FFE08A,#e6c46a);",
    "  box-shadow:0 4px 0 #b8862e,0 8px 16px rgba(0,0,0,.25);transition:transform .14s ease,filter .14s ease;}",
    ".gy-song__play:hover{filter:brightness(1.08);transform:translateY(-1px);}",
    ".gy-song__play:active{transform:translateY(3px);box-shadow:0 1px 0 #b8862e;}",
    ".gy-song__play:focus-visible{outline:3px solid #fff;outline-offset:3px;}",
    ".gy-song.is-on .gy-song__play{animation:gySongPulse 1.6s ease-in-out infinite;}",
    "@keyframes gySongPulse{0%,100%{box-shadow:0 4px 0 #b8862e,0 0 0 0 rgba(230,196,106,.6);}",
    "  50%{box-shadow:0 4px 0 #b8862e,0 0 0 12px rgba(230,196,106,0);}}",
    ".gy-song__body{display:flex;flex-direction:column;gap:2px;min-width:0;}",
    ".gy-song__body b{font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:800;font-size:1.08rem;line-height:1.2;color:#FFF9EE;}",
    ".gy-song__body span{font-size:.86rem;line-height:1.35;color:rgba(255,249,238,.82);}",
    ".gy-song__bar{height:5px;margin-top:6px;border-radius:3px;overflow:hidden;background:rgba(255,249,238,.2);}",
    ".gy-song__bar i{display:block;width:0;height:100%;background:#e6c46a;}",
    ".gy-song__time{font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:700;font-size:.9rem;color:#e6c46a;font-variant-numeric:tabular-nums;}",
    "@media (prefers-reduced-motion:reduce){.gy-song.is-on .gy-song__play{animation:none;}.gy-song__play{transition:none;}}"
  ].join("\n");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var players = [];
  Array.prototype.forEach.call(slots, function (box) {
    box.innerHTML =
      '<button class="gy-song__play" type="button" aria-label="' + TXT.play + '">&#9654;</button>' +
      '<div class="gy-song__body"><b></b><span></span>' +
      '<div class="gy-song__bar" aria-hidden="true"><i></i></div></div>' +
      '<span class="gy-song__time" aria-hidden="true">0:00</span>';
    box.querySelector("b").textContent = TXT.title;
    box.querySelector(".gy-song__body span").textContent = TXT.note;
    var btn = box.querySelector("button"), bar = box.querySelector(".gy-song__bar i"), time = box.querySelector(".gy-song__time");
    var A = new Audio();
    A.preload = "none";
    A.src = SRC;
    players.push(A);

    function paint() {
      var on = !A.paused && !A.ended;
      box.classList.toggle("is-on", on);
      btn.innerHTML = on ? "&#10074;&#10074;" : "&#9654;";
      btn.setAttribute("aria-label", on ? TXT.pause : TXT.play);
    }
    btn.addEventListener("click", function () {
      if (A.paused) {
        players.forEach(function (o) { if (o !== A) o.pause(); });
        // quiet the page's floating theme-music button too, if it is playing
        if (window.swMusic && window.swMusic.off) { try { window.swMusic.off(); } catch (e) {} }
        var p = A.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        A.pause();
      }
    });
    ["play", "playing", "pause", "ended"].forEach(function (ev) { A.addEventListener(ev, paint); });
    A.addEventListener("timeupdate", function () {
      var t = Math.floor(A.currentTime || 0);
      bar.style.width = (A.duration ? Math.min(100, A.currentTime / A.duration * 100) : 0) + "%";
      time.textContent = Math.floor(t / 60) + ":" + (t % 60 < 10 ? "0" : "") + (t % 60);
    });
  });
})();
