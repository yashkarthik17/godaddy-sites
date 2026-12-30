/* pizzazz.js — a little party as you scroll (user direction 2026-12-13:
   "some balloons and confetti pop up like a scroll effect ... should not be
   overwhelming but just a bit of pizzazz").

   What it does, and how it stays quiet:
   - When a section heading scrolls into view for the first time, a small
     puff of confetti pops beside it and one balloon drifts up a page edge.
   - Nothing happens until the visitor actually scrolls.
   - At most one pop every 1.1 s and never more than three balloons at once.
   - Everything is decoration: it ignores clicks, is hidden from screen
     readers, cleans itself up, and is switched off entirely for anyone who
     has asked their device for reduced motion. */
(function () {
  if (!window.IntersectionObserver || !document.body) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // where this script lives, so the pictures resolve from any page (kids or /adult/)
  var HERE = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*(\?.*)?$/, "");
  var PICS = ["01-cherry-red", "02-cobalt-blue", "03-honey-gold", "04-blush-pink", "05-emerald-green",
    "06-tangerine", "07-lilac", "08-turquoise"].map(function (n) { return HERE + "assets/balloons/" + n + ".webp?v=1"; });
  var COLORS = ["#E84A9B", "#FFC93C", "#5BB8F0", "#8B5CF6", "#34C6A3", "#FF7A45"];
  var MIN_GAP = 1100;      // ms between pops
  // data-more on the script tag (the kids pages; user direction 2026-12-13:
  // "a tad bit more balloons on the kids"): two balloons per pop instead of
  // one, up to six in the air, and one extra for every stretch of scrolling.
  var MORE = !!(document.currentScript && document.currentScript.hasAttribute("data-more"));
  // data-arrive on the script tag: the two pages the story videos scroll into
  // (The World, and the grown-ups What We Do). They open with a bigger welcome:
  // more balloons and confetti (user direction 2026-12-13).
  var ARRIVE = !!(document.currentScript && document.currentScript.hasAttribute("data-arrive"));
  var PHONE = window.innerWidth < 700;   // phones: few, small, and half off the edge, so nothing covers a button
  var MAX_BALLOONS = PHONE ? 3 : (ARRIVE ? 10 : (MORE ? 8 : 3));

  var css = [
    ".pz{position:fixed;inset:0;z-index:900;overflow:hidden;pointer-events:none;}",
    // Smooth motion (user direction 2026-12-13: "make the balloons smoother"):
    // the balloon is two layers. The outer one only rises and the inner one only
    // sways, and both move with transform alone, so the browser can animate them
    // on the graphics card instead of re-laying-out the page every frame.
    // Real balloon photos (2026-12-14), the same cut-outs the invitation card uses.
    ".pz-b{position:absolute;top:100%;width:var(--w);aspect-ratio:560 / 996;margin-left:calc(var(--w) / -2);will-change:transform;",
    "  animation:pz-rise var(--t) linear forwards;}",
    ".pz-i{display:block;width:100%;height:100%;will-change:transform;transform-origin:50% 31%;opacity:.96;",
    "  -webkit-user-drag:none;user-select:none;animation:pz-sway var(--s) ease-in-out infinite alternate;}",
    "@keyframes pz-rise{from{transform:translate3d(0,4%,0);}to{transform:translate3d(0,calc(-100vh - 108%),0);}}",
    "@keyframes pz-sway{from{transform:translate3d(-9%,0,0) rotate(-5deg);}to{transform:translate3d(9%,0,0) rotate(5deg);}}",
    ".pz-c{position:absolute;width:7px;height:11px;border-radius:2px;background:var(--c);opacity:0;",
    "  animation:pz-pop 1.25s cubic-bezier(.2,.7,.3,1) forwards;}",
    ".pz-c.pz-c--dot{width:8px;height:8px;border-radius:50%;}",
    "@keyframes pz-pop{0%{opacity:1;transform:translate(0,0) rotate(0deg) scale(.6);}",
    "  35%{opacity:1;transform:translate(calc(var(--dx) * .7),var(--up)) rotate(calc(var(--r) * .5)) scale(1);}",
    "  100%{opacity:0;transform:translate(var(--dx),var(--down)) rotate(var(--r)) scale(.9);}}",
    "@media (max-width:700px){.pz-i{opacity:.9;}}"
  ].join("\n");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var layer = document.createElement("div");
  layer.className = "pz";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  var balloons = 0, side = Math.random() < .5 ? 0 : 1;
  function balloon() {
    if (balloons >= MAX_BALLOONS) return;
    var small = window.innerWidth < 700;
    var b = document.createElement("span");
    b.className = "pz-b";
    side = 1 - side;                                   // alternate left / right edge
    // the picture is centred on x, so keep it far enough in that the edge of the screen does not cut it
    var x = side ? rnd(small ? 98 : 94, small ? 101 : 97.5) : rnd(small ? -1 : 2.5, small ? 2 : 6);
    b.style.left = x + "vw";
    b.style.setProperty("--w", Math.round(rnd(small ? 32 : 66, small ? 44 : 96)) + "px");
    b.style.setProperty("--t", rnd(7, 10).toFixed(1) + "s");
    b.style.setProperty("--s", rnd(2.2, 3.4).toFixed(2) + "s");
    var inner = new Image();
    inner.className = "pz-i";
    inner.alt = "";
    inner.draggable = false;
    inner.src = PICS[Math.floor(Math.random() * PICS.length)];
    inner.style.animationDelay = "-" + rnd(0, 3).toFixed(2) + "s";   // start mid-sway, so they do not move in step
    b.appendChild(inner);
    balloons++;
    b.addEventListener("animationend", function (e) {
      if (e.animationName !== "pz-rise") return;
      balloons--;
      b.remove();
    });
    layer.appendChild(b);
  }

  function confetti(x, y) {
    var n = window.innerWidth < 700 ? 9 : 13;
    for (var i = 0; i < n; i++) {
      var c = document.createElement("span");
      c.className = "pz-c" + (i % 3 === 0 ? " pz-c--dot" : "");
      c.style.left = x + "px";
      c.style.top = y + "px";
      c.style.setProperty("--c", COLORS[i % COLORS.length]);
      c.style.setProperty("--dx", Math.round(rnd(-70, 70)) + "px");
      c.style.setProperty("--up", Math.round(rnd(-64, -22)) + "px");
      c.style.setProperty("--down", Math.round(rnd(26, 84)) + "px");
      c.style.setProperty("--r", Math.round(rnd(-320, 320)) + "deg");
      c.style.animationDelay = Math.round(rnd(0, 90)) + "ms";
      c.addEventListener("animationend", function () { this.remove(); });
      layer.appendChild(c);
    }
  }

  var scrolled = false, last = 0, lastY = window.pageYOffset || 0, lastLoose = 0;
  window.addEventListener("scroll", function () {
    scrolled = true;
    if (!MORE) return;
    // kids pages: one loose balloon for every ~700px travelled, at most one every 1.6s
    var y = window.pageYOffset || 0, now = Date.now();
    if (Math.abs(y - lastY) > 700 && now - lastLoose > 1600) { lastY = y; lastLoose = now; balloon(); }
  }, { passive: true });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      if (!scrolled) return;                       // not on page load: only once the visitor scrolls
      var now = Date.now();
      if (now - last < MIN_GAP) return;            // keep it calm; this heading stays armed for next time
      last = now;
      io.unobserve(en.target);
      var r = en.target.getBoundingClientRect();
      // pop just past the end of the heading text, kept inside the screen
      var x = Math.min(window.innerWidth - 40, Math.max(40, r.right + 14));
      var y = Math.min(window.innerHeight - 60, Math.max(90, r.top + r.height / 2));
      confetti(x, y);
      balloon();
      if (MORE) setTimeout(balloon, 420);          // a second one, from the other edge
    });
  }, { threshold: 0.9 });

  // Kids pages open and close with a small flurry (user direction 2026-12-13:
  // "a bit more balloons ... especially at the start", and at the end).
  function flurry(n) {
    for (var i = 0; i < n; i++) setTimeout(balloon, i * 280);
  }
  if (ARRIVE) {
    // the welcome: three confetti puffs across the top and two waves of balloons
    setTimeout(function () {
      var w = window.innerWidth, h = window.innerHeight;
      [0.22, 0.5, 0.78].forEach(function (fx, i) {
        setTimeout(function () { confetti(w * fx, h * (i === 1 ? 0.3 : 0.38)); }, i * 260);
      });
      flurry(9);
    }, 450);
    setTimeout(function () { flurry(5); }, 3600);
  }
  if (MORE) {
    // the start: a handful float up as the page arrives
    if (!ARRIVE) setTimeout(function () { flurry(6); }, 500);
    // the end: once, when the visitor reaches the bottom of the page
    var finale = false;
    window.addEventListener("scroll", function () {
      if (finale) return;
      var doc = document.documentElement;
      if (window.innerHeight + (window.pageYOffset || 0) >= doc.scrollHeight - 160) {
        finale = true;
        confetti(window.innerWidth * 0.5, window.innerHeight * 0.62);
        flurry(6);
      }
    }, { passive: true });
  }

  var heads = document.querySelectorAll("main h2, .wrap h2, section h2");
  Array.prototype.forEach.call(heads, function (h) { io.observe(h); });
})();
