/* Tap-through cinema engine — replaces scroll-scrubbing on the story pages.
   Scenes auto-play in sequence and crossfade into each other; where the config
   provides connector clips (the aerial flights that bridged scenes in the
   scroll version) they play between scenes as wordless transitions, so every
   cut lands on the frame-matched footage the world was built with. In video
   mode scenes advance on their own via crossfade — ArrowRight/Space step
   forward a scene at a time, and "Skip to end" jumps to the finale — while a
   stage tap is a passive gesture surface only, since accidental taps
   mid-video caused jittery skips. In the tap-through stills fallback
   (below), tapping the stage IS how you advance (connectors are skipped,
   not replayed); "Skip to end" always jumps to the finale, which shows the ending screen.
   Reuses the scrub engine's section config shape unchanged (clip/clipMobile/
   poster/posterMobile/still + eyebrow/title/body/tags/accent/explore,
   connectors/connectorsMobile); journey/scroll keys are ignored.
   Phone-class devices (screen short side <= 600 CSS px) get the -m tier.
   Autoplay refusal (iOS Low Power Mode) and prefers-reduced-motion fall back
   to a tap-through stills slideshow — the page never dead-ends. */
function mountTapWorld(container, config) {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var phone = Math.min(screen.width, screen.height) <= 600;
  var S = config.sections || [];
  var N = S.length;
  if (!N) return;

  function clipOf(s)   { return (phone && s.clipMobile) ? s.clipMobile : s.clip; }
  function posterOf(s) { return (phone && s.posterMobile) ? s.posterMobile : (s.poster || s.still); }

  // Optional pacing: config.playbackRate (e.g. 1.15) speeds every clip up.
  // Optional per-scene pacing: section.rate (e.g. 1.10) multiplies RATE for
  // that scene only — connectors always play at the plain RATE.
  var RATE = config.playbackRate || 1;

  // ---- playlist: scene, connector, scene, connector, … scene -------------
  var CONNS = (phone && config.connectorsMobile && config.connectorsMobile.length) ?
              config.connectorsMobile : (config.connectors || []);
  var PL = [];
  S.forEach(function (s, k) {
    PL.push({ kind: "scene", si: k });
    if (k < N - 1 && CONNS[k]) PL.push({ kind: "conn", src: CONNS[k] });
  });
  var LAST = PL.length - 1;   // always the finale scene

  function nextSceneAt(p) { for (var q = p + 1; q < PL.length; q++) if (PL[q].kind === "scene") return q; return LAST; }
  function prevSceneAt(p) { for (var q = p - 1; q >= 0; q--) if (PL[q].kind === "scene") return q; return -1; }
  function srcOf(item)    { return item.kind === "scene" ? clipOf(S[item.si]) : item.src; }
  function posterFor(item){ return item.kind === "scene" ? (posterOf(S[item.si]) || "") : ""; }

  // ---- CSS (self-contained, injected) -----------------------------------
  var css = [
    ".tw{position:fixed;inset:0;overflow:hidden;background:var(--sw-bg,#1D2B50);}",
    ".tw video,.tw .tw-still{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;",
    "  opacity:0;transition:opacity .5s ease;}",
    ".tw video.is-on,.tw .tw-still.is-on{opacity:1;}",
    ".tw-tap{position:absolute;inset:0;z-index:4;background:none;border:0;padding:0;cursor:pointer;",
    "  -webkit-tap-highlight-color:transparent;}",
    ".tw-card{position:absolute;left:50%;bottom:max(9vh,env(safe-area-inset-bottom));z-index:5;",
    "  transform:translateX(-50%) translateY(12px);width:min(88vw,540px);text-align:center;",
    "  pointer-events:none;opacity:0;transition:opacity .6s ease,transform .6s ease;",
    "  font-family:'Baloo 2',ui-rounded,'SF Pro Rounded','Segoe UI',system-ui,sans-serif;",
    "  color:#FFF9EE;text-shadow:0 0 3px rgba(10,15,36,.75),0 1px 4px rgba(10,15,36,.8),0 0 22px rgba(10,15,36,.75);}",
    ".tw-card.is-on{opacity:1;transform:translateX(-50%) translateY(0);}",
    ".tw-card__eyebrow{font-size:14px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;",
    "  color:#FFE9B0;color:color-mix(in srgb,var(--tw-accent,#FFC93C) 45%,#fff);margin:0 0 6px;}",
    ".tw-card__title{font-size:clamp(24px,5.4vw,40px);font-weight:800;line-height:1.08;margin:0;text-wrap:balance;}",
    ".tw-card__body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,system-ui,sans-serif;",
    "  font-size:clamp(16px,1.7vw,18px);font-weight:500;line-height:1.45;margin:8px auto 0;max-width:46ch;}",
    ".tw-skip{position:absolute;top:calc(56px + 10px);right:14px;right:max(14px,env(safe-area-inset-right));z-index:6;",
    "  border:1px solid rgba(255,255,255,.4);background:rgba(18,27,52,.45);color:#FFF9EE;cursor:pointer;",
    "  font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:700;font-size:14px;",
    "  letter-spacing:.06em;min-height:44px;padding:9px 18px;border-radius:999px;",
    "  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}",
    ".tw-skip:hover{background:rgba(18,27,52,.7);}",
    ".tw-skip:focus-visible{outline:3px solid #FFC93C;outline-offset:2px;}",
    ".tw-start{position:absolute;inset:0;z-index:7;display:flex;align-items:center;justify-content:center;",
    "  background:rgba(18,27,52,.35);border:0;cursor:pointer;color:#FFF9EE;",
    "  font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:800;font-size:clamp(18px,3vw,24px);",
    "  letter-spacing:.06em;text-shadow:0 2px 14px rgba(0,0,0,.6);}",
    ".tw-scrim{position:absolute;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .6s ease;",
    "  background:linear-gradient(180deg,rgba(18,27,52,.25),transparent 22%,rgba(18,27,52,.2) 42%,rgba(18,27,52,.9) 78%,#121B34);}",
    ".tw-scrim.is-on{opacity:1;}",
    ".tw-skip.is-hidden{display:none;}",
    // The ending: headline, two buttons, three links, and the scroll/swipe hint.
    ".tw-explore{position:absolute;left:0;right:0;bottom:0;z-index:6;max-height:100%;overflow:hidden;",
    "  padding:0 20px max(10px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;text-align:center;",
    "  color:#FFF9EE;font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;",
    "  transform:translateY(14px);opacity:0;pointer-events:none;visibility:hidden;",
    "  transition:opacity .8s ease,transform .8s ease,visibility .8s;}",
    ".tw-explore.is-on{opacity:1;pointer-events:auto;visibility:visible;transform:none;transition:opacity .8s ease,transform .8s ease;}",
    ".tw-end__eyebrow{margin:0 0 4px;font-size:14px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#FFD55E;}",
    ".tw-end__title{margin:0 0 18px;font-size:clamp(38px,5.4vw,72px);font-weight:800;line-height:1.02;text-wrap:balance;text-shadow:0 2px 18px rgba(0,0,0,.45);outline:none;}",
    ".tw-end__go{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;}",
    ".tw-end__go .gy-btn{min-width:210px;}",
    ".tw-end__links{display:flex;flex-wrap:wrap;justify-content:center;gap:0 22px;margin-top:8px;}",
    ".tw-end__links a,.tw-end__links button{display:inline-flex;align-items:center;min-height:44px;padding:0;border:0;background:none;cursor:pointer;",
    "  color:#FFF9EE;font:700 16px/1.2 'Baloo 2',ui-rounded,system-ui,sans-serif;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1.5px;}",
    ".tw-end__links a:focus-visible,.tw-end__links button:focus-visible,.tw-swipe:focus-visible{outline:3px solid #FFC93C;outline-offset:2px;border-radius:8px;}",
    "@media (max-width:600px){.tw-end__go{flex-direction:column;align-self:stretch;}.tw-end__links{gap:0 16px;}.tw-end__eyebrow{font-size:16px;letter-spacing:.01em;text-transform:none;}}",
    "@media (max-height:480px){.tw-end__title{font-size:32px;margin-bottom:10px;}.tw-end__links{margin-top:2px;}}",
    ".tw-next{position:fixed;inset:0;background:linear-gradient(180deg,#6FC3F4,#5BB8F0);}",
    ".tw-swipe{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 14px;background:none;border:0;cursor:pointer;",
    "  color:#E4E0EE;font:600 15px/1.2 'Baloo 2',ui-rounded,system-ui,sans-serif;-webkit-tap-highlight-color:transparent;}",
    ".tw-swipe__chev{width:9px;height:9px;border-left:2.5px solid #FFC93C;border-top:2.5px solid #FFC93C;transform:translateY(2px) rotate(45deg);}",
    ".tw-swipe--down .tw-swipe__chev{transform:translateY(-3px) rotate(225deg);}",
    // Resume pill: the runtime-stills (Low Power Mode) recovery affordance —
    // ghost-pill recipe like .tw-skip, pinned bottom-center clear of the card.
    ".tw-resume{position:absolute;left:50%;bottom:24px;bottom:max(3.5vh,env(safe-area-inset-bottom));z-index:6;",
    "  transform:translateX(-50%) translateY(8px);opacity:0;pointer-events:none;",
    "  border:1px solid rgba(255,255,255,.45);background:rgba(18,27,52,.62);color:#FFF9EE;cursor:pointer;",
    "  font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:700;font-size:15px;",
    "  letter-spacing:.04em;min-height:44px;padding:10px 22px;border-radius:999px;",
    "  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:opacity .3s ease,transform .3s ease;}",
    ".tw-resume.is-on{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0);}",
    "@media (prefers-reduced-motion:reduce){.tw video,.tw .tw-still,.tw-card,.tw-scrim,.tw-resume,.tw-explore{transition:none;}}"
  ].join("\n");
  css += "\n.tw--stills .tw-card{bottom:max(14vh,86px);}";
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  // ---- DOM ---------------------------------------------------------------
  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }

  var stage = el("div", "tw");
  container.innerHTML = "";
  if (!document.querySelector("h1")) {          // the page's own heading, for screen readers
    var h1 = el("h1"); h1.textContent = S[0].title;
    h1.style.cssText = "position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)";
    container.appendChild(h1);
  }
  container.appendChild(stage);

  var vids = [document.createElement("video"), document.createElement("video")];
  vids.forEach(function (v) {
    // muted as BOTH property and attribute: the property is what play() checks,
    // the attribute is what some Android WebView autoplay heuristics look at.
    v.muted = true; v.setAttribute("muted", "");
    v.playsInline = true; v.setAttribute("playsinline", "");
    v.preload = "auto";
    v.defaultPlaybackRate = RATE;
    // No cast button / PiP hijack surfaces over the story (Android Chrome
    // offers both on bare <video> elements).
    try { v.disableRemotePlayback = true; } catch (e) {}
    v.setAttribute("disableremoteplayback", "");
    try { v.disablePictureInPicture = true; } catch (e) {}
    stage.appendChild(v);
  });
  var still = el("img", "tw-still");
  still.alt = "";
  stage.appendChild(still);

  var tap = el("div", "tw-tap");   // a touch surface; the pill is the control for keyboards and screen readers
  stage.appendChild(tap);

  var card = el("div", "tw-card");
  var cEyebrow = el("p", "tw-card__eyebrow");
  var cTitle = el("h2", "tw-card__title");
  var cBody = el("p", "tw-card__body");
  card.appendChild(cEyebrow); card.appendChild(cTitle); card.appendChild(cBody);
  stage.appendChild(card);

  var skip = el("button", "tw-skip");
  skip.type = "button";
  skip.textContent = config.skipLabel || "Skip to end »";
  stage.appendChild(skip);

  var scrim = el("div", "tw-scrim");
  stage.appendChild(scrim);

  var explore = el("div", "tw-explore");
  stage.appendChild(explore);

  // ---- state -------------------------------------------------------------
  var idx = -1, active = 0, stillsMode = reduce, started = false;
  // Runtime-stills bookkeeping: stills mode entered because the OS refused
  // play() at runtime (Low Power Mode, battery savers) is a TEMPORARY device
  // state — recoverable, never a teardown. runtimeStills marks that case
  // (never set for prefers-reduced-motion visitors); resumeArmedIdx /
  // resumeFailedIdx let taps alternate resume-attempt → advance so a device
  // that keeps refusing still steps through the slideshow instead of jamming
  // on one scene.
  var runtimeStills = false, resumeArmedIdx = -1, resumeFailedIdx = -1;

  function markStills() { stage.classList.toggle("tw--stills", stillsMode); }
  markStills();

  function showCard(s) {
    cEyebrow.textContent = s.eyebrow || "";
    cTitle.textContent = s.title || "";
    cBody.textContent = s.body || "";
    card.style.setProperty("--tw-accent", s.accent || "#FFC93C");
    card.classList.remove("is-on");
    void card.offsetWidth;
    card.classList.add("is-on");
  }

  function hideCard() { card.classList.remove("is-on"); }

  // config explore.swipe ({ href, touch, mouse }): at the ending a swipe up, a scroll or the
  // Down key slides the story away and opens that page, which fades in on arrival
  // (it reads the "gywbt-arrive" note).
  var leaving = false, drag = null, wheelAcc = 0;
  var touchy = ("ontouchstart" in window) || window.matchMedia("(hover: none)").matches;
  function atEnd() { return ending && !!E.swipe; }
  function slide(y, animate) {
    stage.style.transition = animate ? "transform .5s cubic-bezier(.22,.8,.3,1),opacity .5s ease" : "none";
    stage.style.transform = y ? "translateY(" + y + "px)" : "";
    stage.style.opacity = y ? String(Math.max(.3, 1 + y / (window.innerHeight * 1.3))) : "";
  }
  function leave() {
    var c = E.swipe;
    if (!c || leaving) return;
    leaving = true;
    try { sessionStorage.setItem("gywbt-arrive", "1"); } catch (e) {}
    if (reduce) { location.href = c.href; return; }
    slide(-window.innerHeight, true);
    setTimeout(function () { location.href = c.href; }, 480);
  }
  stage.addEventListener("touchstart", function (e) {
    if (!atEnd() || leaving || e.touches.length !== 1) return;
    drag = { y: e.touches[0].clientY, t: Date.now(), dy: 0 };
  }, { passive: true });
  stage.addEventListener("touchmove", function (e) {
    if (!drag) return;
    drag.dy = e.touches[0].clientY - drag.y;
    slide(Math.min(0, drag.dy), false);          // the story follows the finger upward
    if (drag.dy < 0 && e.cancelable) e.preventDefault();
  }, { passive: false });
  function touchDone(cancelled) {
    if (!drag) return;
    var dy = drag.dy, flick = dy < -30 && (Date.now() - drag.t) < 280;
    drag = null;
    if (!cancelled && (flick || dy < -Math.min(140, window.innerHeight * .18))) leave(); else slide(0, true);
  }
  stage.addEventListener("touchend", function () { touchDone(false); });
  stage.addEventListener("touchcancel", function () { touchDone(true); });
  stage.addEventListener("wheel", function (e) {
    if (!atEnd() || leaving) return;
    if (e.deltaY > 0) { wheelAcc += e.deltaY; if (wheelAcc > 50) leave(); } else wheelAcc = 0;
  }, { passive: true });
  // Keys pressed in the menu or in the "Send this song" sheet are not for the story.
  function forStory(e) { return !(e.target.closest && e.target.closest("dialog,input,select,textarea,.gnav,.gnav__panel")); }
  document.addEventListener("keydown", function (e) {
    if (!atEnd() || leaving || !forStory(e) || (e.key !== "ArrowDown" && e.key !== "PageDown")) return;
    e.preventDefault(); leave();
  });
  // Back from the next page: the story is where it was left, hint and all.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted || !leaving) return;
    leaving = false; slide(0, false);
  });

  // The ending (audit finding 3): the film stops, the "Glad you were born today" picture
  // comes up, and the visitor gets buttons. Scrolling or swiping up still leads on.
  // skipped: reached with "Skip to end", which counts itself.
  var E = S[N - 1].explore || {}, ending = false;
  var endImg = phone ? E.imgMobile : E.img;
  if (endImg) setTimeout(function () { new Image().src = endImg; }, 3000);   // ready before it is needed
  function track(name) { if (window.GY) window.GY.track(name, config.side); }
  function filmRunning(on) { document.documentElement.classList.toggle("tw-playing", on); }   // nav.js: the bar fades, the song control stays
  function buildEnding() {
    function add(box, tag, cls, text, href) {
      var n = el(tag, cls); n.textContent = text;
      if (href) n.href = href; else if (tag === "button") n.type = "button";
      box.appendChild(n); return n;
    }
    add(explore, "p", "tw-end__eyebrow", E.eyebrow);
    add(explore, "h2", "tw-end__title", E.title).tabIndex = -1;
    var go2 = el("div", "tw-end__go"), links = el("div", "tw-end__links");
    add(go2, "a", "gy-btn", E.hear, E.hearHref);
    add(go2, "button", "gy-btn gy-btn--ghost", E.send).setAttribute("data-send", "");
    (E.links || []).forEach(function (l) { add(links, "a", "", l.label, l.href); });
    add(links, "button", "", E.again).addEventListener("click", watchAgain);
    explore.appendChild(go2); explore.appendChild(links);
    var sw = E.swipe; if (!sw) return;
    var b = add(explore, "button", "tw-swipe" + (touchy ? "" : " tw-swipe--down"), touchy ? sw.touch : sw.mouse), chev = el("span", "tw-swipe__chev");
    chev.setAttribute("aria-hidden", "true"); b.insertBefore(chev, b.firstChild);
    b.addEventListener("click", leave);
    var next = el("div", "tw-next");           // the next page's own background, under the stage
    if (sw.under) next.style.background = sw.under;
    container.insertBefore(next, stage);
  }
  function showExplore(skipped) {
    if (ending) return;
    ending = true; wheelAcc = 0;
    filmRunning(false); hideCard(); hideResumePill();
    jPendSeek = jPendSeekT = -1; jPendPlay = false;
    vids.forEach(function (v) { try { v.pause(); } catch (e) {} });
    if (vids[0]._hls) vids[0]._hls.stopLoad();
    if (endImg) still.src = endImg;
    still.classList.add("is-on");
    if (!explore.firstChild) buildEnding();
    explore.classList.add("is-on"); scrim.classList.add("is-on"); skip.classList.add("is-hidden");
    explore.querySelector(".tw-end__title").focus({ preventScroll: true });
    if (skipped !== true) track("story_end");
  }
  function hideExplore() {
    ending = false;
    explore.classList.remove("is-on"); scrim.classList.remove("is-on"); skip.classList.remove("is-hidden");
  }
  function watchAgain() {
    hideExplore(); skip.focus({ preventScroll: true });
    if (runtimeStills) { stillsMode = false; runtimeStills = false; }   // this tap may be what the device was waiting for
    if (J && !stillsMode) {
      if (vids[0]._hls) vids[0]._hls.startLoad(0);
      still.classList.remove("is-on");
      jSeekSeg(0, true);
      return;
    }
    idx = -1; go(0);
  }

  function enterStillsMode(runtime) {
    if (stillsMode) return;
    stillsMode = true; filmRunning(false);
    runtimeStills = !!runtime && !reduce;
    markStills();
    vids.forEach(function (v) { try { v.pause(); } catch (e) {} v.classList.remove("is-on"); });
    if (idx >= 0) {
      var item = PL[idx];
      renderStill(S[item.kind === "scene" ? item.si : nextSceneIdxOfConn(idx)]);
    }
    if (runtimeStills && started) showResumePill();
  }

  // The pill is the visible way forward whenever the story is a slideshow. After a refused
  // play() (Low Power Mode) it retries the film inside the tap; with reduced motion it
  // steps to the next picture.
  var resumePill = null;
  function showResumePill() {
    if (!resumePill) {
      resumePill = el("button", "tw-resume");
      resumePill.type = "button";
      resumePill.addEventListener("click", function () { started = true; if (runtimeStills) gestureResume(); else advance(); });
      stage.appendChild(resumePill);
    }
    resumePill.textContent = runtimeStills ? (config.resumeLabel || "Tap to continue the story") : (config.nextLabel || "Next scene");
    resumePill.classList.add("is-on");
  }
  function hideResumePill() { if (resumePill) resumePill.classList.remove("is-on"); }

  // In-gesture video retry from runtime stills: flip back to video mode and
  // re-run the CURRENT item, so play() executes inside the user's tap. If the
  // OS refuses again, the play-catch drops us straight back to stills (pill
  // re-shown, resumeFailedIdx recorded) — this can never dead-end.
  function gestureResume() {
    if (!stillsMode || !runtimeStills || reduce || ending) return;
    stillsMode = false; runtimeStills = false;
    markStills();
    hideResumePill();
    still.classList.remove("is-on");
    var at = idx < 0 ? 0 : idx;
    resumeArmedIdx = at;
    if (J) { jSeekSeg(at, false); jPlay(); return; }   // seek + play inside this tap
    idx = -1; prepared = -1;
    go(at);
  }

  // ---- continuous journey mode (config.journey) ---------------------------
  // One stitched file per tier — crossfades AND the approved per-scene pacing
  // are baked in at encode time — plays straight through on a single element:
  // no per-clip handoffs, so no seam pauses, and (in Low Power Mode) no
  // mid-journey play() calls for the OS to refuse. spans[] maps each PL item
  // to its [t0,t1] in the stitched timeline and drives the cards,
  // skip/keys, and the scene-2 music hook. Stills fallback, the resume pill,
  // and reduced-motion tap-through reuse the existing chain machinery.
  var J = null;
  (function () {
    var cj = config.journey;
    if (!cj || !cj.spans || reduce) return;
    var clip = (phone && cj.clipMobile) ? cj.clipMobile : cj.clip;
    var spans = (phone && cj.spansMobile) ? cj.spansMobile : cj.spans;
    if (!clip || spans.length !== PL.length) return;   // spans must mirror the chain
    J = { clip: clip, spans: spans,
          hls: (phone && cj.hlsMobile) ? cj.hlsMobile : (cj.hls || ""),
          hlsLib: cj.hlsLib || "/assets/vendor/hls-1.5.20.min.js",
          poster: (phone && cj.posterMobile) ? cj.posterMobile : (cj.poster || "") };
  })();

  function jSegAt(t) {
    for (var k = J.spans.length - 1; k >= 0; k--) if (t >= J.spans[k][0]) return k;
    return 0;
  }

  // Announce the segment the playhead is inside (card/dot/onScene) — the
  // journey-mode replacement for go()'s bookkeeping. idx stays a PL index so
  // every fallback path (stills, resume, finish) keeps working unchanged.
  // Dynamic duck: the clip's own audio plays FULL until the theme song
  // enters (the site-wide 6s rule / config.duckAtTime), then eases down to
  // config.clipVolume so the song owns the mix. Seeking back before the
  // entry point (replay) restores full volume the same way.
  var jDuckTo = (config.clipVolume != null ? config.clipVolume : 1);
  var jDuckAt = (config.duckAtTime != null ? config.duckAtTime : 6.0);
  function jDuckTarget(t) { return t >= jDuckAt ? jDuckTo : 1; }

  function jTrack() {
    if (!J || stillsMode || ending) return;
    var t = vids[0].currentTime;
    var jv0 = vids[0];
    if (!jv0.muted) {
      var tgt = jDuckTarget(t);
      var v = jv0.volume;
      if (Math.abs(v - tgt) > 0.02) jv0.volume = v + (tgt - v) * 0.35;   // eases over ~1s
      else if (v !== tgt) jv0.volume = tgt;
    }
    // page hook driven by PLAYBACK TIME (config.onTime) — e.g. the music
    // entering at a fixed second regardless of scene boundaries
    if (config.onTime) { try { config.onTime(t); } catch (e) {} }
    var k = jSegAt(t);
    if (k !== idx) jAnnounce(k);
  }

  function jAnnounce(k) {
    idx = k;
    var item = PL[k];
    var scene = item.kind === "scene" ? S[item.si] : null;
    hideExplore();
    if (scene) showCard(scene); else hideCard();
    if (scene && config.onScene) { try { config.onScene(item.si); } catch (e) {} }
  }

  function jStillsHere() {
    var item = PL[Math.max(0, idx)];
    var s = item ? S[item.kind === "scene" ? item.si : nextSceneIdxOfConn(Math.max(0, idx))] : S[0];
    renderStill(s);
    if (idx === LAST) showExplore();
  }

  function jPlay() {
    var jv = vids[0], pr;
    filmRunning(true);
    try { pr = jv.play(); } catch (e) { enterStillsMode(true); jStillsHere(); return; }
    if (pr && pr.then) {
      pr.catch(function (err) {
        if (err && err.name === "AbortError") return;   // benign teardown race
        if (idx === resumeArmedIdx) { resumeArmedIdx = -1; resumeFailedIdx = idx; }
        enterStillsMode(true);
        if (started) showResumePill();
        jStillsHere();
        if (!started) startOverlay();
      });
    }
  }

  // Coalesced seeking: never issue a new currentTime while the decoder is
  // still resolving the last seek — rapid skips queue only the LATEST target
  // and apply it on 'seeked' (phone decoders can wedge under a seek storm;
  // the scrub engine learned this same rule the hard way). The card/dot
  // announce the TARGET immediately so the UI stays snappy regardless.
  var jPendSeek = -1, jPendPlay = false, jPendSeekT = -1;
  function jSeekSeg(k, autoplay, atTime) {
    var jv = vids[0];
    k = Math.max(0, Math.min(LAST, k));
    jAnnounce(k);
    // atTime overrides the segment's own start — the skip's straight-to-the-
    // end seek lands on the finale's LAST instant, not its first.
    var t = (atTime != null ? atTime : J.spans[k][0] + 0.01);
    if (jv.seeking) {
      jPendSeek = k;
      jPendSeekT = (atTime != null ? t : -1);
      jPendPlay = jPendPlay || !!autoplay;
      return;
    }
    try { jv.currentTime = t; } catch (e) {}
    if (autoplay && jv.paused) jPlay();
  }

  // Source attach, best pipe first: native HLS (Safari/iOS) → hls.js over
  // MSE (Chrome/Android/desktop; lazy-loads the self-hosted lib) → the
  // progressive MP4. The adaptive ladder starts on a low rung immediately
  // and shifts up, so weak connections get smooth-but-softer video instead
  // of stalls. The media timeline is identical across pipes, so spans,
  // cards, seeks, and the watchdog don't change at all.
  function jAttachSource(jv) {
    // Pipe choice by VENDOR, not by canPlayType alone. History: the
    // original order asked canPlayType("application/vnd.apple.mpegurl")
    // first — written when only Safari said yes. Desktop Chrome now ships
    // native HLS and answers "maybe", so every Chrome play silently ran on
    // Chrome's immature native player: lowest-rung startup ramp (measured:
    // seg0=360p, seg1=720p), a tiny forward buffer (mid-journey freezes),
    // and none of the hls.js tuning below ever executing. Flipping to
    // hls.js-first fixed Chrome but BROKE Safari (user report 2026-08-18:
    // "does not work on safari") — Apple's MSE is the flaky half there,
    // while its native HLS pipe is the mature one that played iPhones
    // perfectly all along. So: Apple WebKit (navigator.vendor "Apple" —
    // Safari on Mac plus every iOS browser) keeps NATIVE HLS; everyone
    // else with MSE gets hls.js; the tail native check stays as the
    // no-MSE fallback.
    if (J.hls && /apple/i.test(navigator.vendor || "") && jv.canPlayType("application/vnd.apple.mpegurl")) {
      jv.src = J.hls;
      try { jv.load(); } catch (e) {}
      return;
    }
    if (J.hls && window.MediaSource) {
      var boot = function () {
        if (!window.Hls || !window.Hls.isSupported()) { jMp4(jv); return; }
        // Match the stream to the window (audit finding 11), counted in device pixels up to
        // 2x, and go lighter for Save-Data, slow links and cellular. The chosen level is a
        // ceiling and the starting point; adaptive bitrate can still drop below it, so a
        // weak moment looks softer instead of freezing. r360 (30fps) is only for slow links.
        var net = navigator.connection || {}, slow = net.saveData || /2g/.test(net.effectiveType || "");
        var modest = slow || net.effectiveType === "3g" || net.type === "cellular";
        // What this visit has really downloaded at (Mbit/s), else the browser's own estimate.
        var mbps = performance.getEntriesByType("resource").reduce(function (best, r) {
          var ms = r.responseEnd - r.responseStart;
          return r.transferSize > 2e5 && ms > 0 ? Math.max(best, r.transferSize * 8 / ms / 1000) : best;
        }, 0) || (net.downlink < 10 ? net.downlink : 0) || (slow ? .8 : modest ? 2.5 : phone ? 6 : 20);
        var h = new window.Hls({ maxBufferLength: 16, maxMaxBufferLength: 20, abrEwmaDefaultEstimate: Math.min(mbps, 40) * 1e6,
          autoStartLoad: false, minAutoBitrate: phone || modest || mbps < 4 ? 0 : 2000000 });
        h.on(window.Hls.Events.MANIFEST_PARSED, function () {
          var L = h.levels.map(function (l, i) { return { i: i, w: l.width, h: l.height, rate: l.bitrate }; }).sort(function (a, b) { return a.rate - b.rate; });
          var a = L[0].w / L[0].h, need = Math.max(innerWidth, innerHeight * a) * Math.min(2, window.devicePixelRatio || 1) * .85;
          var top = 0;
          while (top < L.length - 1 && L[top].w < need) top++;
          top = Math.min(top, slow ? 0 : modest ? 1 : top);
          var start = top;
          while (start > 0 && L[start].rate > mbps * 8e5) start--;
          h.autoLevelCapping = L[top].i; h.startLevel = L[start].i;
          h.startLoad();
        });
        h.on(window.Hls.Events.ERROR, function (ev, data) {
          // fatal streaming error → drop to the progressive MP4, same timeline
          if (data && data.fatal) { try { h.destroy(); } catch (e) {} jMp4(jv); jPlay(); }
        });
        h.loadSource(J.hls);
        h.attachMedia(jv);
        jv._hls = h;
      };
      if (window.Hls) { boot(); return; }
      var sc = document.createElement("script");
      sc.src = J.hlsLib;
      sc.onload = boot;
      sc.onerror = function () { jMp4(jv); jPlay(); };
      document.head.appendChild(sc);
      return;
    }
    if (J.hls && jv.canPlayType("application/vnd.apple.mpegurl")) {
      jv.src = J.hls;
      try { jv.load(); } catch (e) {}
      return;
    }
    jMp4(jv);
  }
  function jMp4(jv) {
    jv.src = J.clip;
    try { jv.load(); } catch (e) {}
  }

  function jBoot() {
    var jv = vids[0];
    // Pacing is BAKED into the stitched file — force rate 1 (the element was
    // created with defaultPlaybackRate = RATE for chain mode).
    try { jv.defaultPlaybackRate = 1; jv.playbackRate = 1; } catch (e) {}
    if (J.poster) jv.poster = J.poster;
    jAttachSource(jv);
    // 'playing' = honest playback: reveal the video, clear resume bookkeeping.
    // (rVFC can fire for a paused poster frame, so it is NOT the signal here.)
    jv.addEventListener("playing", function () {
      if (stillsMode || ending) return;
      resumeArmedIdx = -1; resumeFailedIdx = -1;
      jv.classList.add("is-on");
      still.classList.remove("is-on");
      hideResumePill();
    });
    // Clip audio: autoplay must START muted (policy), then unmute on the
    // first real user gesture — or immediately if the journey was mounted
    // from one (the envelope launch). The ♪ button keeps controlling the
    // site music independently.
    var jUnmute = function () {
      window.removeEventListener("pointerdown", jUnmute);
      window.removeEventListener("touchend", jUnmute);
      try {
        jv.muted = false; jv.removeAttribute("muted");
        jv.volume = jDuckTarget(jv.currentTime);
      } catch (e) {}
    };
    // Mounted inside the visitor's own tap: sound may start with the film. Arrived by a link:
    // start muted (an unmuted autoplay can be refused) and unmute once frames are rolling.
    var ua = navigator.userActivation || {};
    if (ua.isActive) jUnmute();
    else if (ua.hasBeenActive) jv.addEventListener("playing", jUnmute, { once: true });
    else {
      window.addEventListener("pointerdown", jUnmute);
      window.addEventListener("touchend", jUnmute, { passive: true });
    }
    // Tab switcher / background: iOS can keep the page "visible" while it
    // sits in the tab switcher, so visibilitychange alone misses it — window
    // blur covers that. Pause AND mute the clip while away: pausing is safe
    // (the stall watchdog treats a paused video as healthy) and it stops the
    // timeline advancing — otherwise onTime fires the music entrance at 6s
    // behind the visitor's back and they come back mid-story. The mute stays
    // as a backstop for any path that resumes playback while hidden. Restore
    // both only if WE changed them.
    var jHideMuted = false, jHidePaused = false;
    var jLcAway = function () {
      if (!jv.muted) { jHideMuted = true; try { jv.muted = true; } catch (e) {} }
      if (!jv.paused && !jv.ended) { jHidePaused = true; try { jv.pause(); } catch (e) {} }
    };
    var jLcBack = function () {
      if (jHideMuted) { jHideMuted = false; try { jv.muted = false; } catch (e) {} }
      if (jHidePaused) { jHidePaused = false; if (!stillsMode && !ending && !jv.ended) jPlay(); }
    };
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) jLcAway(); else jLcBack();
    });
    window.addEventListener("blur", jLcAway);
    window.addEventListener("focus", jLcBack);
    window.addEventListener("pagehide", function () {
      jHideMuted = false; jHidePaused = false;
      try { jv.muted = true; jv.pause(); } catch (e) {}
    });
    jv.ontimeupdate = jTrack;
    jv.addEventListener("seeked", function () {
      if (jPendSeek >= 0) {
        var k = jPendSeek, qt = jPendSeekT; jPendSeek = -1; jPendSeekT = -1;
        try { jv.currentTime = (qt >= 0 ? qt : J.spans[k][0] + 0.01); } catch (e) {}
        return;   // the queued seek lands next; play resumes on ITS 'seeked'
      }
      if (jPendPlay && jv.paused && !stillsMode) { jPendPlay = false; jPlay(); }
    });
    jv.onended = function () { idx = LAST; finish(); };
    // Stall watchdog, journey flavor: 6s of no progress while supposedly
    // playing → the scene's artwork goes up while the buffer refills; the
    // moment progress resumes it comes straight back down. A single file has
    // no advance target, so patience (plus the artwork) IS the recovery.
    var lastT = -1, lastMove = performance.now(), stallStill = false;
    setInterval(function () {
      if (stillsMode || ending || jv.ended) return;
      var t = jv.currentTime;
      if (t !== lastT) {
        lastT = t; lastMove = performance.now();
        if (stallStill) { stallStill = false; still.classList.remove("is-on"); }
        return;
      }
      if (jv.paused) { lastMove = performance.now(); return; }
      if (performance.now() - lastMove > 6000 && !stallStill) {
        stallStill = true;
        jStillsHere();
      }
    }, 500);
    jv.onerror = function () {
      // element-level error (bad pipe / decode): if HLS was active, fall to
      // the progressive MP4 once before settling for artwork
      if (jv._hls) {
        try { jv._hls.destroy(); } catch (e) {}
        jv._hls = null;
        jMp4(jv); jPlay();
        return;
      }
      jStillsHere();
    };
    idx = -1;
    jTrack();     // announce scene 1 immediately (playhead at 0)
    jPlay();
  }

  function nextSceneIdxOfConn(p) { var q = nextSceneAt(p); return PL[q].si; }

  function renderStill(s) {
    still.src = s.still || posterOf(s);
    still.classList.add("is-on");
  }

  // The inactive player buffers the NEXT playlist item while the current one
  // plays; a transition is: play the already-loaded clip, wait for its FIRST
  // PAINTED FRAME, then crossfade. (Fading on play()'s promise alone flashes
  // poster/black — playback can begin before a frame is decoded.)
  var prepared = -1;
  function prepare(p) {
    if (stillsMode || p < 0 || p > LAST || prepared === p) return;
    var v = vids[1 - active];
    v.src = srcOf(PL[p]);
    v.poster = posterFor(PL[p]);
    v.load();
    prepared = p;
  }

  function onFirstFrame(v, fn) {
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(fn);
    else v.addEventListener("playing", fn, { once: true });
  }

  function go(p) {
    if (p < 0 || p > LAST || p === idx) { if (p > LAST) finish(); return; }
    idx = p;
    var item = PL[p];
    var scene = item.kind === "scene" ? S[item.si] : null;

    hideExplore();
    if (scene) showCard(scene);
    else hideCard();
    // Page hook: fires on every SCENE entry, video and stills mode alike
    // (config.onScene(sceneIndex)). Used to start the theme music at scene 2 —
    // the handler latches itself, so re-entries (replay, resume) are its call.
    if (scene && config.onScene) { try { config.onScene(item.si); } catch (e) {} }

    if (stillsMode) {
      if (!scene) { go(nextSceneAt(p)); return; }   // stills skip connectors
      renderStill(scene);
      if (p === LAST) showExplore(); else if (reduce) showResumePill();
      return;
    }

    var nextV = vids[1 - active], curV = vids[active];
    if (prepared !== p) {
      nextV.src = srcOf(item);
      nextV.poster = posterFor(item);
      nextV.load();
      prepared = p;
    }
    try { if (nextV.currentTime > 0.05) nextV.currentTime = 0; } catch (e) {}

    var swapped = false;
    function swap() {
      if (swapped || idx !== p) return;
      swapped = true;
      active = 1 - active;
      prepared = -1;
      // rVFC can fire for a PAUSED first frame (poster paint) — only treat a
      // swap as "video works again" when we're actually in video mode.
      if (!stillsMode) {
        resumeArmedIdx = -1; resumeFailedIdx = -1;
        still.classList.remove("is-on");           // clear any stall-watchdog still
      }
      nextV.classList.add("is-on");
      curV.classList.remove("is-on");
      // let the crossfade finish before parking the old player and handing it
      // the following item to buffer (setting src earlier would black out the
      // outgoing side of the fade)
      setTimeout(function () {
        try { curV.pause(); } catch (e) {}
        // Kick the NEXT item's download only once the clip ON STAGE can play
        // through (or is well underway): two multi-MB downloads sharing one
        // phone connection was starving the active clip mid-scene.
        whenSafeToPrefetch(nextV, function () { if (idx === p) prepare(p + 1); });
      }, 700);
    }

    try { nextV.playbackRate = RATE * ((scene && scene.rate) || 1); } catch (e) {}
    var pr;
    try { pr = nextV.play(); } catch (e) { enterStillsMode(true); go(p); return; }
    onFirstFrame(nextV, swap);
    if (pr && pr.then) {
      pr.catch(function (err) {
        // A load()/pause() landing on an element whose play() is still pending
        // rejects that play() with AbortError — a benign teardown race (skip
        // tap or rapid advance mid-start), NOT an OS block. Treating it as one
        // was permanently stranding the journey on stills (scrub-engine has
        // filtered this same race all along).
        if (err && err.name === "AbortError") return;
        if (idx !== p) return;   // stale: the journey already moved on
        if (p === resumeArmedIdx) { resumeArmedIdx = -1; resumeFailedIdx = p; }
        // OS refused playback (Low Power Mode / policy): stills + tap-through,
        // recoverably — the resume pill / next tap retries in-gesture.
        enterStillsMode(true);
        if (started) showResumePill();   // covers re-entry while already in stills
        var s = scene || S[nextSceneIdxOfConn(p)];
        renderStill(s);
        if (p === LAST) showExplore();
        if (!started) startOverlay();
      });
    }
    nextV.onended = function () {
      if (idx !== p) return;
      if (p === LAST) finish(); else go(p + 1);
    };

    // Stall watchdog: a starving connection must never freeze the show with
    // no exit (there was NO recovery path at all before — a mid-clip network
    // stall held a half-frame forever). No playback progress for 6s → put the
    // scene's still up (real artwork + copy, not a frozen frame) while the
    // decoder keeps trying; if progress resumes the still comes straight back
    // down. 12s more with nothing, or a fatal media error → advance: later
    // items may be cached/buffered, and the finale must stay reachable.
    var lastT = -1, lastMove = performance.now(), stallStill = false;
    function stallNext() {
      if (idx !== p) return;
      if (p === LAST) { renderStill(S[N - 1]); showExplore(); return; }
      go(p + 1);
    }
    var wd = setInterval(function () {
      if (idx !== p || stillsMode || nextV.ended) { clearInterval(wd); return; }
      var t = nextV.currentTime;
      if (t !== lastT) {
        lastT = t; lastMove = performance.now();
        if (stallStill) { stallStill = false; still.classList.remove("is-on"); }
        return;
      }
      var dead = performance.now() - lastMove;
      if (dead > 6000 && !stallStill) {
        stallStill = true;
        renderStill(scene || S[nextSceneIdxOfConn(p)]);
      } else if (dead > 18000) {
        clearInterval(wd);
        stallNext();
      }
    }, 500);
    nextV.onerror = function () {
      if (idx !== p) return;
      clearInterval(wd);
      renderStill(scene || S[nextSceneIdxOfConn(p)]);
      setTimeout(stallNext, 1200);
    };
  }

  // Prefetch gate for swap(): fire cb once the active clip is safe to share
  // bandwidth with — buffered to the end (readyState 4) or 60% played.
  function whenSafeToPrefetch(v, cb) {
    if (v.readyState >= 4) { cb(); return; }
    var done = false;
    function fire() {
      if (done) return; done = true;
      v.removeEventListener("canplaythrough", fire);
      v.removeEventListener("timeupdate", part);
      cb();
    }
    function part() {
      if (v.duration && v.currentTime > v.duration * 0.6) fire();
    }
    v.addEventListener("canplaythrough", fire);
    v.addEventListener("timeupdate", part);
  }

  function finish() {
    if (idx !== LAST) { go(LAST); return; }
    showExplore();
  }

  // First-play overlay for the autoplay-refused path: one real user gesture.
  var startBtn = null;
  function startOverlay() {
    if (startBtn) return;
    startBtn = el("button", "tw-start");
    startBtn.type = "button";
    startBtn.textContent = config.startLabel || "Tap to play the story";
    startBtn.addEventListener("click", function () {
      startBtn.remove(); startBtn = null; started = true;
      stillsMode = reduce;
      runtimeStills = false; resumeFailedIdx = -1;
      hideResumePill();
      markStills();
      still.classList.remove("is-on");
      var at = idx < 0 ? 0 : idx;
      if (J && !stillsMode) { jSeekSeg(at, false); jPlay(); return; }   // in-gesture
      idx = -1; prepared = -1; go(at);
    });
    stage.appendChild(startBtn);
  }

  // Advance to the next scene (connectors are skipped, not replayed), or
  // finish() at the finale. Shared by stills-mode tap and ArrowRight/Space —
  // extracted so keyboard can drive it directly instead of proxying through
  // tap.click(), since tap.click() no longer advances in video mode (see
  // below) but deliberate keypresses should still step scenes there.
  function advance() {
    if (idx >= LAST) { finish(); return; }
    go(nextSceneAt(idx));
  }

  // ---- input ---------------------------------------------------------------
  // Tap only advances in stills mode (the autoplay-refused / reduced-motion
  // fallback, where it's the sole way through the slideshow — "the page
  // never dead-ends"). In video mode the full-stage tap catcher stays in the
  // DOM as a passive gesture surface but no longer advances scenes —
  // accidental taps during video playback were causing jittery skips/pauses.
  tap.addEventListener("click", function () {
    started = true;
    if (stillsMode) {
      // Runtime stills (LPM-class refusal): this tap is a fresh user
      // activation — use it to try video again for the scene on stage. If the
      // last attempt at THIS scene already failed, advance the slideshow
      // instead, so a device that keeps refusing still moves forward (taps
      // alternate retry → advance → retry …).
      if (runtimeStills && !reduce && idx !== resumeFailedIdx) { gestureResume(); return; }
      advance();
    }
  });
  skip.addEventListener("click", function () {
    started = true;
    track("story_skip");
    // onSkip gets the end-of-journey second, so the song lands where a full playthrough
    // would have left it.
    var sp = config.journey && ((phone && config.journey.spansMobile) || config.journey.spans);
    if (config.onSkip) { try { config.onSkip(sp ? sp[sp.length - 1][1] : null); } catch (e) {} }
    idx = LAST;
    showExplore(true);
  });
  document.addEventListener("keydown", function (e) {
    if (ending || !forStory(e) || (e.key === " " && e.target.closest && e.target.closest("button,a"))) return;
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      if (J && !stillsMode) { jSeekSeg(nextSceneAt(idx), true); return; }
      advance();
    }
    if (e.key === "ArrowLeft") {
      if (J && !stillsMode) {
        e.preventDefault();
        var jq = prevSceneAt(idx);
        jSeekSeg(jq < 0 ? 0 : jq, true);
        return;
      }
      var q = prevSceneAt(idx);
      if (q >= 0) { e.preventDefault(); go(q); }
    }
  });

  // ---- boot --------------------------------------------------------------
  if (J) jBoot(); else go(0);
}
