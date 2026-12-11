/* Tap-through cinema engine — replaces scroll-scrubbing on the story pages.
   Scenes auto-play in sequence and crossfade into each other; where the config
   provides connector clips (the aerial flights that bridged scenes in the
   scroll version) they play between scenes as wordless transitions, so every
   cut lands on the frame-matched footage the world was built with. In video
   mode scenes advance on their own via crossfade — ArrowRight/Space step
   forward a scene at a time, and "Skip to end" jumps to the finale — while a
   stage tap is a passive gesture surface only (it still latches the first
   gesture for music) since accidental taps mid-video caused jittery skips.
   In the tap-through stills fallback (below), tapping the stage IS how you
   advance (connectors are skipped, not replayed); "Skip to end" always jumps
   to the finale, which holds its last frame and shows the Play-again button.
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

  // Optional pacing: config.playbackRate (e.g. 1.15) is the base rate every
  // clip plays at. Individual scenes can further multiply it via `rate`
  // (e.g. rate:1.3 on a scene plays that clip at RATE*1.3); connectors
  // always use the plain base RATE. go() computes and applies the effective
  // per-item rate on every play() — see `effRate` there.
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
    "  opacity:0;transition:opacity .5s ease;will-change:opacity;}",
    ".tw video.is-on,.tw .tw-still.is-on{opacity:1;}",
    ".tw-tap{position:absolute;inset:0;z-index:4;background:none;border:0;padding:0;cursor:pointer;",
    "  -webkit-tap-highlight-color:transparent;}",
    ".tw-card{position:absolute;left:50%;bottom:max(9vh,env(safe-area-inset-bottom));z-index:5;",
    "  transform:translateX(-50%) translateY(12px);width:min(88vw,540px);text-align:center;",
    "  pointer-events:none;opacity:0;transition:opacity .6s ease,transform .6s ease;",
    "  font-family:'Baloo 2',ui-rounded,'SF Pro Rounded','Segoe UI',system-ui,sans-serif;",
    "  color:#FFF9EE;text-shadow:0 2px 14px rgba(0,0,0,.55);}",
    ".tw-card.is-on{opacity:1;transform:translateX(-50%) translateY(0);}",
    ".tw-card__eyebrow{font-size:12px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;",
    "  color:var(--tw-accent,#FFC93C);margin:0 0 6px;}",
    ".tw-card__title{font-size:clamp(24px,5.4vw,40px);font-weight:800;line-height:1.08;margin:0;}",
    ".tw-card__body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,system-ui,sans-serif;",
    "  font-size:clamp(14px,1.7vw,17px);line-height:1.5;margin:10px auto 0;max-width:46ch;opacity:.92;}",
    ".tw-skip{position:absolute;top:calc(56px + 10px);right:14px;right:max(14px,env(safe-area-inset-right));z-index:6;",
    "  border:1px solid rgba(255,255,255,.4);background:rgba(18,27,52,.45);color:#FFF9EE;cursor:pointer;",
    "  font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:700;font-size:12px;",
    "  letter-spacing:.14em;text-transform:uppercase;padding:9px 16px;border-radius:999px;",
    "  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}",
    ".tw-skip:hover{background:rgba(18,27,52,.7);}",
    ".tw-skip:focus-visible{outline:3px solid #FFC93C;outline-offset:2px;}",
    ".tw-start{position:absolute;inset:0;z-index:7;display:flex;align-items:center;justify-content:center;",
    "  background:rgba(18,27,52,.35);border:0;cursor:pointer;color:#FFF9EE;",
    "  font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:800;font-size:clamp(18px,3vw,24px);",
    "  letter-spacing:.06em;text-shadow:0 2px 14px rgba(0,0,0,.6);}",
    // Scrim: sits behind the explore stack (above the video, below the links)
    // so the finale's busy night-sky frame doesn't fight the buttons for
    // contrast. Non-interactive; only shown while .tw-explore is shown.
    ".tw-scrim{position:absolute;inset:0;z-index:5;pointer-events:none;",
    "  background:linear-gradient(180deg,transparent,rgba(18,27,52,.78) 55%);",
    "  opacity:0;transition:opacity .6s ease;}",
    ".tw-scrim.is-on{opacity:1;}",
    ".tw-skip.is-hidden{display:none;}",
    // Explore fades up with the finale instead of popping in (QA): always
    // flex, revealed via opacity/transform; visibility keeps it out of the
    // tab order while hidden.
    // Swipe ending (config explore.swipe): the sky of the next page waits under the
    // stage, and a hint sits where the end button used to be.
    ".tw-next{position:fixed;inset:0;background:linear-gradient(180deg,#6FC3F4,#5BB8F0);}",
    ".tw-swipe{display:flex;flex-direction:column;align-items:center;gap:8px;min-height:44px;padding:10px 18px;background:none;border:0;cursor:pointer;",
    "  color:#FFF9EE;font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:800;font-size:clamp(15px,2.4vw,18px);",
    "  letter-spacing:.08em;text-transform:uppercase;text-shadow:0 2px 14px rgba(0,0,0,.75);-webkit-tap-highlight-color:transparent;}",
    ".tw-swipe__chev{width:16px;height:16px;border-left:3px solid #FFC93C;border-top:3px solid #FFC93C;transform:rotate(45deg);",
    "  filter:drop-shadow(0 2px 6px rgba(0,0,0,.6));animation:twSwipeUp 1.5s ease-in-out infinite;}",
    ".tw-swipe--down{flex-direction:column-reverse;}",
    ".tw-swipe--down .tw-swipe__chev{transform:rotate(225deg);animation-name:twSwipeDown;}",
    "@keyframes twSwipeUp{0%,100%{transform:translateY(4px) rotate(45deg);opacity:.6;}50%{transform:translateY(-5px) rotate(45deg);opacity:1;}}",
    "@keyframes twSwipeDown{0%,100%{transform:translateY(-4px) rotate(225deg);opacity:.6;}50%{transform:translateY(5px) rotate(225deg);opacity:1;}}",
    ".tw-swipe:focus-visible{outline:3px solid #FFC93C;outline-offset:2px;border-radius:12px;}",
    "@media (prefers-reduced-motion:reduce){.tw-swipe__chev{animation:none;}}",
    ".tw-explore{position:absolute;left:50%;bottom:max(7vh,env(safe-area-inset-bottom));z-index:6;",
    "  transform:translateX(-50%) translateY(14px);width:min(92vw,560px);display:flex;flex-direction:column;",
    "  align-items:center;gap:14px;opacity:0;pointer-events:none;visibility:hidden;",
    "  transition:opacity .8s ease,transform .8s ease,visibility .8s;}",
    ".tw-explore.is-on{opacity:1;pointer-events:auto;visibility:visible;transform:translateX(-50%) translateY(0);}",
    // Non-#top links land in a 2x2 grid of cream cards. The current config
    // ships none (the end screen is Play-again only, user direction) — the
    // grid recipe stays so a future config can re-add nav links without
    // engine changes.
    ".tw-explore__grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;}",
    ".tw-explore__grid a{display:flex;align-items:center;justify-content:center;text-align:center;",
    "  text-decoration:none;color:#1D2B50;line-height:1.25;",
    "  background:linear-gradient(180deg,#FFFDF6,#F1E3BE);border:1px solid rgba(184,134,46,.55);",
    "  font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:700;font-size:14px;",
    "  letter-spacing:.04em;padding:13px 10px;border-radius:13px;",
    "  box-shadow:0 6px 18px rgba(0,0,0,.3);}",
    ".tw-explore__grid a:active{transform:translateY(1px);}",
    // "Play again" is the sole end-screen action — promoted from the old
    // ghost-pill secondary to the nav cards' cream-gradient primary recipe,
    // pill-shaped and content-sized.
    ".tw-explore__replay{display:inline-block;text-align:center;text-decoration:none;color:#1D2B50;",
    "  background:linear-gradient(180deg,#FFFDF6,#F1E3BE);border:1px solid rgba(184,134,46,.55);cursor:pointer;",
    "  font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:700;font-size:15px;",
    "  letter-spacing:.06em;padding:14px 38px;border-radius:999px;",
    "  box-shadow:0 6px 18px rgba(0,0,0,.3);}",
    ".tw-explore__replay:hover{filter:brightness(1.03);}",
    ".tw-explore__replay:active{transform:translateY(1px);}",
    // Resume pill: the runtime-stills (Low Power Mode) recovery affordance —
    // ghost-pill recipe like .tw-skip, pinned bottom-center clear of the card.
    ".tw-resume{position:absolute;left:50%;bottom:24px;bottom:max(3.5vh,env(safe-area-inset-bottom));z-index:6;",
    "  transform:translateX(-50%) translateY(8px);opacity:0;pointer-events:none;",
    "  border:1px solid rgba(255,255,255,.45);background:rgba(18,27,52,.62);color:#FFF9EE;cursor:pointer;",
    "  font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;font-weight:700;font-size:12px;",
    "  letter-spacing:.12em;text-transform:uppercase;padding:11px 20px;border-radius:999px;",
    "  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);transition:opacity .3s ease,transform .3s ease;}",
    ".tw-resume.is-on{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0);}",
    "@media (prefers-reduced-motion:reduce){.tw video,.tw .tw-still,.tw-card,.tw-scrim,.tw-resume,.tw-explore{transition:none;}}"
  ].join("\n");
  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";

  // ---- DOM ---------------------------------------------------------------
  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }

  var stage = el("div", "tw");
  container.innerHTML = "";
  container.appendChild(stage);

  var vids = [document.createElement("video"), document.createElement("video")];
  vids.forEach(function (v) {
    v.muted = true; v.setAttribute("muted", "");
    v.playsInline = true; v.setAttribute("playsinline", "");
    v.preload = "auto";
    v.defaultPlaybackRate = RATE;   // base rate only; go() sets the actual
                                     // per-item rate (RATE * (scene.rate||1))
                                     // on nextV.playbackRate before each play()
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

  var tap = el("button", "tw-tap");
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

  var explore = el("nav", "tw-explore");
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

  // Module-scope handle for tearing down a still-armed readiness listener
  // (see go()'s early-handoff block below) from OUTSIDE the go(p) closure
  // that armed it. Per-closure guards (`advanced`, `idx !== p`) neutralize
  // the listener for the two paths that stay inside that closure (it firing
  // normally, or `onended` winning first) — but tap/skip/ArrowLeft call
  // go() directly from outside, never touching the old closure at all, so
  // they can't run its local cleanup. Set whenever a listener is armed;
  // invoked and nulled unconditionally at the top of every go(p) call so a
  // superseded listener never survives to see a later, unrelated go() call.
  var clearArmedReadiness = null;

  // Accessibility: the tap catcher's nextLabel only means something in
  // stills mode, where tapping the stage is the sole way through the
  // slideshow (see the tap click handler near the bottom of this file). In
  // video mode the catcher is a passive gesture surface with no advance
  // action, so it's hidden from assistive tech and pulled out of the tab
  // order instead of announcing a "Next scene" affordance that no longer
  // does anything. Called once at init (covers reduce:true booting straight
  // into stills mode) and on every stillsMode transition — enterStillsMode()
  // and restart()'s `stillsMode = reduce` reset.
  function updateTapA11y() {
    if (stillsMode) {
      tap.setAttribute("aria-label", config.nextLabel || "Next scene");
      tap.removeAttribute("aria-hidden");
      tap.removeAttribute("tabindex");
    } else {
      tap.removeAttribute("aria-label");
      tap.setAttribute("aria-hidden", "true");
      tap.setAttribute("tabindex", "-1");
    }
  }
  updateTapA11y();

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

  // Clears the explore stack + its scrim and restores the skip control.
  // Called on every go() (a no-op unless the finale was showing) and from
  // the "Play again" handler before it replays.
  function hideExplore() {
    explore.classList.remove("is-on");
    scrim.classList.remove("is-on");
    skip.classList.remove("is-hidden");
  }

  // config explore.swipe ({ href, touch, mouse }): no end button. The last frame holds
  // with a "swipe up to continue" hint; a swipe up (or a scroll, the Down key, or a tap
  // on the hint) slides the story away and opens that page, which fades in on arrival
  // (world.html reads the "gywbt-arrive" note). User direction 2026-12-06.
  var next = null, leaving = false, drag = null, wheelAcc = 0;
  var touchy = ("ontouchstart" in window) || window.matchMedia("(hover: none)").matches;
  function swipeCfg() { var f = S[N - 1]; return (f && f.explore && f.explore.swipe) || null; }
  function atEnd() { return !!swipeCfg() && explore.classList.contains("is-on"); }
  function slide(y, animate) {
    stage.style.transition = animate ? "transform .5s cubic-bezier(.22,.8,.3,1),opacity .5s ease" : "none";
    stage.style.transform = y ? "translateY(" + y + "px)" : "";
    stage.style.opacity = y ? String(Math.max(.3, 1 + y / (window.innerHeight * 1.3))) : "";
  }
  function leave() {
    var c = swipeCfg();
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
  document.addEventListener("keydown", function (e) {
    if (!atEnd() || leaving || (e.key !== "ArrowDown" && e.key !== "PageDown")) return;
    e.preventDefault(); leave();
  });
  // Back from the next page: the story is where it was left, hint and all.
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted || !leaving) return;
    leaving = false; slide(0, false);
  });

  function showExplore(s) {
    var sw = s.explore && s.explore.swipe;
    if (sw) {
      hideCard(); hideResumePill();
      explore.innerHTML = "";
      var b = el("button", "tw-swipe" + (touchy ? "" : " tw-swipe--down")), chev = el("span", "tw-swipe__chev");
      b.type = "button"; chev.setAttribute("aria-hidden", "true");
      b.appendChild(chev); b.appendChild(document.createTextNode(touchy ? sw.touch : sw.mouse));
      b.addEventListener("click", leave);
      explore.appendChild(b);
      explore.classList.add("is-on");
      if (!next) {                             // the next page's sky under the stage, and an early fetch of that page
        next = el("div", "tw-next");
        if (sw.under) next.style.background = sw.under;      // the next page's own background
        container.insertBefore(next, stage);
        var pre = document.createElement("link");
        pre.rel = "prefetch"; pre.href = sw.href;
        document.head.appendChild(pre);
      }
      scrim.classList.add("is-on");
      skip.classList.add("is-hidden");
      return;
    }
    hideCard();               // the card and the buttons share the bottom of
    explore.innerHTML = "";   // the screen — never show both at once
    hideResumePill();         // ...nor the pill under the explore stack
    var ex = s.explore;
    if (!ex || !ex.links) return;
    // "Play again" (href #top) is the whole end screen now; still generalized
    // so any non-#top link a future config re-adds lands in a 2x2 grid above
    // the pill. The grid is only created when such a link exists, so the flex
    // column's gap never reserves space for an empty box.
    var grid = null;
    ex.links.forEach(function (l) {
      var a = document.createElement("a");
      a.href = l.href; a.textContent = l.label;
      if (l.href === "#top") {
        a.className = "tw-explore__replay";
        a.addEventListener("click", function (e) {
          e.preventDefault(); hideExplore();
          // With a config.onScene music hook, the hook owns the replay cycle
          // (quiet scene 1, theme re-enters at scene 2).
          if (!config.onScene) replayMusicOnPlayAgain();
          if (J && !stillsMode) { jSeekSeg(0, true); return; }
          go(0);
        });
        explore.appendChild(a);
      } else {
        if (!grid) { grid = el("div", "tw-explore__grid"); explore.insertBefore(grid, explore.firstChild); }
        grid.appendChild(a);
      }
    });
    explore.classList.add("is-on");
    scrim.classList.add("is-on");
    skip.classList.add("is-hidden");
  }

  function enterStillsMode(runtime) {
    if (stillsMode) return;
    stillsMode = true;
    runtimeStills = !!runtime && !reduce;
    updateTapA11y();
    vids.forEach(function (v) { try { v.pause(); } catch (e) {} v.classList.remove("is-on"); });
    if (idx >= 0) {
      var item = PL[idx];
      renderStill(S[item.kind === "scene" ? item.si : nextSceneIdxOfConn(idx)]);
    }
    if (runtimeStills && started) showResumePill();
  }

  // Resume pill: the visible affordance for the runtime-stills state (mirrors
  // scrub-engine's motion pill). The actual retry runs in the tap handler /
  // pill click — a real user activation, which is exactly what LPM-class
  // playback policies accept. Complements armRecoveryListeners, which only
  // covers the MOUNT-TIME refusal; this covers mid-journey refusals.
  var resumePill = null;
  function showResumePill() {
    if (!resumePill) {
      resumePill = el("button", "tw-resume");
      resumePill.type = "button";
      resumePill.textContent = config.resumeLabel || "Tap to continue the story";
      resumePill.addEventListener("click", function () { started = true; gestureResume(); });
      stage.appendChild(resumePill);
    }
    resumePill.classList.add("is-on");
  }
  function hideResumePill() { if (resumePill) resumePill.classList.remove("is-on"); }

  // In-gesture video retry from runtime stills: flip back to video mode and
  // re-run the CURRENT item, so play() executes inside the user's tap. If the
  // OS refuses again, the play-catch drops us straight back to stills (pill
  // re-shown, resumeFailedIdx recorded) — this can never dead-end.
  function gestureResume() {
    if (!stillsMode || !runtimeStills || reduce) return;
    stillsMode = false; runtimeStills = false;
    updateTapA11y();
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
  // no per-clip handoffs, so no seam pauses (the early-handoff machinery in
  // go() exists to hide exactly the seams this mode deletes), and in Low
  // Power Mode there are no mid-journey play() calls for the OS to refuse.
  // spans[] maps each PL item to its [t0,t1] in the stitched timeline and
  // drives the cards, skip/keys, and the scene-2 music hook. Stills
  // fallback, the resume pill, overlay recovery, and reduced-motion
  // tap-through reuse the existing chain machinery.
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
    if (!J || stillsMode) return;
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
    if (idx === LAST) showExplore(s);
  }

  function jPlay() {
    var jv = vids[0], pr;
    try { pr = jv.play(); } catch (e) { enterStillsMode(true); jStillsHere(); return; }
    if (pr && pr.then) {
      pr.catch(function (err) {
        if (err && err.name === "AbortError") return;   // benign teardown race
        if (idx === resumeArmedIdx) { resumeArmedIdx = -1; resumeFailedIdx = idx; }
        enterStillsMode(true);
        if (started) showResumePill();
        jStillsHere();
        if (!started) {
          startOverlay();
          if (idx <= 0 && !recoveryOff) armRecoveryListeners(vids[0]);
        }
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
        // ABR first guess (user report: desktop opened "pixelated like
        // 480p"): r1080 advertises its ~11-16 Mbps peak, so the 6M prior
        // refused it at startup and half the journey played on r540.
        // Desktop assumes 20 Mbps and opens on the top rung; measured
        // bandwidth takes over after one fragment. Phones keep 6M.
        // capLevelToPlayerSize only on phones (user report: desktop still
        // soft — the cap locks any window narrower than 1920 CSS px out of
        // the r1080 rung forever). Desktop lets bandwidth decide alone.
        // Desktop floor, take two. Take one floored at r720 (4.5M) because
        // r540/r360 were quarter-res 30fps "dog water" — but that turned
        // bandwidth dips into FREEZES (user report: "it just stops moving"):
        // with no rung below r720 eligible, a dip drained the buffer and
        // parked the story instead of going soft. The ladder is re-cut so
        // r540 is now a decent 60fps encode — soft on a monitor, but smooth
        // and watchable — so the floor only bans r360 (640px 30fps). Dips
        // now read as a moment of softness, never a freeze, never judder.
        // Phones keep the full ladder: small screens hide the low rungs and
        // cellular needs them.
        var h = new window.Hls({ maxBufferLength: 60, maxBufferSize: 120000000, capLevelToPlayerSize: phone, abrEwmaDefaultEstimate: phone ? 6000000 : 20000000, autoStartLoad: phone, minAutoBitrate: phone ? 0 : 2000000 });
        // Desktop preload buffers at the first-guess rung — the tap then
        // plays those soft buffered seconds before any upswitch (user
        // report: first ~10s bad, then fine). Force TOP start level on
        // desktop so the preloaded buffer is sharp; ABR still drops later
        // on genuinely slow links. Phones keep automatic start.
        if (!phone) {
          // Loading is HELD (autoStartLoad false) until the manifest is
          // parsed and the TOP level is pinned — the player's internal
          // handlers run before ours, so setting startLevel alone acted a
          // fragment too late and the soft rung still opened the journey
          // (user report: "still looks like a youtube video"). With the
          // hold, the FIRST byte fetched is top-rung; nothing soft ever
          // enters the buffer on desktop.
          h.on(window.Hls.Events.MANIFEST_PARSED, function () {
            // Pick the top rung by BITRATE, not array position — the master
            // playlist lists r1080 FIRST, so levels.length-1 could pin the
            // LOWEST rung depending on the lib's ordering (user report: two
            // seconds of blur before it clears = exactly one wrong-pinned
            // 2s segment before auto-ABR rescued it).
            try {
              if (h.levels && h.levels.length) {
                var top = 0;
                for (var li = 1; li < h.levels.length; li++) {
                  if ((h.levels[li].bitrate || 0) > (h.levels[top].bitrate || 0)) top = li;
                }
                h.startLevel = top;
              }
            } catch (e) {}
            try { h.startLoad(); } catch (e) {}
          });
        }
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
    // 'playing' = honest playback: reveal the video, clear resume bookkeeping,
    // and tear down the start overlay if a recovery retry just succeeded.
    // (rVFC can fire for a paused poster frame, so it is NOT the signal here.)
    jv.addEventListener("playing", function () {
      if (stillsMode) return;
      resumeArmedIdx = -1; resumeFailedIdx = -1;
      jv.classList.add("is-on");
      still.classList.remove("is-on");
      hideResumePill();
      started = true;
      removeRecoveryListeners();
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
    // Unmute AFTER playback is established, never before (user report: the
    // direct adult page dead-ended on a "Tap to play" screen, and only
    // sometimes): arriving via a same-origin link carries sticky activation,
    // so hasBeenActive was true, the element was unmuted at BOOT, and the
    // mount-time play() became an UNMUTED autoplay — exactly the thing
    // Chrome's policy refuses depending on engagement history. Muted play()
    // is never refused; once frames are actually rolling, flipping muted off
    // is free. No prior activation -> first real gesture unmutes, as before.
    if (navigator.userActivation && navigator.userActivation.hasBeenActive) {
      jv.addEventListener("playing", jUnmute, { once: true });
    } else {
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
      if (jHidePaused) { jHidePaused = false; if (!stillsMode && !jv.ended) jPlay(); }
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
      if (stillsMode || jv.ended) return;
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
    // Phones keep the portrait `still` (falling back to a poster only if one
    // is missing); everyone else prefers the landscape-appropriate poster so
    // a portrait still is never cover-cropped on a wide viewport — falling
    // back to `still` only if no poster exists at all.
    still.src = phone ? (s.still || posterOf(s)) : (posterOf(s) || s.still);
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
    // Both <video> elements already get preload="auto" once at creation
    // (see vids.forEach above) and that attribute is never touched again —
    // src reassignment + load() doesn't reset it — so this is a no-op today.
    // Set explicitly anyway so eager buffering is a property of prepare()
    // itself, not an inherited side effect that a future edit near element
    // creation could silently drop.
    v.preload = "auto";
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
    // Unconditionally neutralize any readiness listener armed by a PRIOR
    // go() call that never got to clean up after itself — the tap/skip/
    // ArrowLeft paths call go() straight from an event handler, bypassing
    // the old closure's own tryAdvance()/onended cleanup entirely. Doing
    // this before anything else in every go() means the fourth path is
    // covered right alongside the other three (see the readiness-gate
    // comment lower down). No-op when nothing is armed.
    if (clearArmedReadiness) { var priorClear = clearArmedReadiness; clearArmedReadiness = null; priorClear(); }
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
      if (p === LAST) showExplore(scene);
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
      if (!stillsMode) {
        // A recovery retry (silent canplay/visibilitychange OR a gesture
        // that raced ahead of its own synchronous cleanup) just produced a
        // real playing frame: the autoplay-refusal dead end is over. The
        // !stillsMode guard keeps a paused-frame rVFC (see above) from
        // declaring victory while playback is still OS-refused.
        started = true;
        removeRecoveryListeners();
      }
      // let the crossfade finish before parking the old player and handing it
      // the following item to buffer (setting src earlier would black out the
      // outgoing side of the fade)
      setTimeout(function () {
        try { curV.pause(); } catch (e) {}
        // Kick the NEXT item's download only once the clip ON STAGE can play
        // through (or is well underway): two multi-MB downloads sharing one
        // phone connection was starving the active clip mid-scene. The
        // early-handoff readiness gate below is unaffected — it already waits
        // on the prepared element's canplay-class events, however late
        // prepare() fires.
        whenSafeToPrefetch(nextV, function () { if (idx === p) prepare(p + 1); });
      }, 700);
    }

    // Effective playback rate: scenes may carry a `rate` multiplier (e.g.
    // rate:1.3) on top of the config-wide base RATE; connectors always play
    // at the plain base RATE.
    var effRate = scene ? RATE * (scene.rate || 1) : RATE;
    try { nextV.playbackRate = effRate; } catch (e) {}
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
        // OS refused playback (Low Power Mode / policy / cold-load Data
        // Saver): stills + tap-through, recoverably. A rejection at
        // mount (idx 0, nothing has happened yet) additionally arms silent
        // + gesture recovery so the journey can resume without the visitor
        // specifically hunting down the overlay button; mid-journey the
        // resume pill / next tap retries in-gesture.
        enterStillsMode(true);
        if (started) showResumePill();   // covers re-entry while already in stills
        var s = scene || S[nextSceneIdxOfConn(p)];
        renderStill(s);
        if (p === LAST) showExplore(s);
        if (!started) {
          startOverlay();
          // Arm ONCE per refusal episode: a silent canplay retry calls go(),
          // whose load() re-fires canplay on the same buffered data — re-arming
          // from every failed retry span an infinite silent retry loop. The
          // gesture/visibility listeners (and the overlay) stay armed from the
          // first episode; a real gesture resets everything via restart(true).
          if (p === 0 && !recoveryOff) armRecoveryListeners(nextV);
        }
      });
    }

    // Early-handoff crossfade: begin the transition to the NEXT item ~0.8s
    // of WALL-CLOCK time before this clip's natural end, instead of waiting
    // for `ended`. That trailing gap (decode/settle + the `ended` event's
    // own latency) is what reads as a dead pause between chained scenes.
    // `duration - currentTime` is media time; at effRate the wall-clock
    // remaining is that divided by effRate, so a rate:1.1 clip (which burns
    // through media-seconds faster than real time) doesn't fade early by an
    // inflated wall-clock margin. Guards: only the still-current item, only
    // when actually in video mode, only before the finale (p===LAST must
    // still reach a real `ended` to unlock the explore grid), a finite
    // duration (guards NaN/Infinity mid-load), and the `advanced` flag so a
    // ~4Hz timeupdate stream can't fire this twice for one play.
    //
    // Readiness gate: firing the crossfade only moves the STALL, it doesn't
    // remove it, if the next item hasn't actually buffered — the fade would
    // still land on a starved video and hitch. So at the 0.8s mark we also
    // require `prepared === p + 1` (prepare() targeted the right item) and
    // the prepared, still-inactive element's readyState >= HAVE_FUTURE_DATA
    // (3) — enough buffered to play forward without immediately stalling.
    // If that's not true yet, don't advance: arm a one-shot
    // canplaythrough/canplay listener on the prepared element and advance
    // the instant readiness arrives, instead of waiting out the full ~0.8s
    // gap to `ended`. `advanced` is shared by both paths (timeupdate poll
    // and the armed listener) so whichever gets there first wins and the
    // other is inert; `readinessListener` tracks the armed listener so it
    // can be torn down the moment the transition happens by ANY of four
    // paths: (1) the early-ready poll advancing directly, (2) the armed
    // listener firing on its own, (3) the `ended` fallback winning first,
    // or (4) the visitor navigating away (tap/skip/ArrowLeft) before either
    // fires — that fourth path calls go() directly from an event handler,
    // outside this closure entirely, so it can't reach this local
    // clearReadinessListener() itself; go()'s own top-of-function
    // `clearArmedReadiness` teardown (module scope, see the `idx = p`
    // block above) is what covers it — assigned below wherever the
    // listener is armed, so a superseded listener never survives to fire
    // against a later, unrelated go() call on the same reused element.
    var advanced = false;
    var readinessListener = null;
    function clearReadinessListener() {
      if (!readinessListener) return;
      var v = vids[1 - active];
      v.removeEventListener("canplaythrough", readinessListener);
      v.removeEventListener("canplay", readinessListener);
      readinessListener = null;
      if (clearArmedReadiness === clearReadinessListener) clearArmedReadiness = null;
    }
    function tryAdvance() {
      if (advanced || idx !== p || stillsMode || p >= LAST) return;
      advanced = true;
      nextV.ontimeupdate = null;
      clearReadinessListener();
      go(p + 1);
    }
    nextV.ontimeupdate = function () {
      if (advanced || idx !== p || stillsMode || p >= LAST) return;
      var d = nextV.duration, ct = nextV.currentTime;
      if (!isFinite(d)) return;
      if ((d - ct) / effRate > 0.8) return;
      var prepV = vids[1 - active];
      if (prepared === p + 1 && prepV.readyState >= 3) { tryAdvance(); return; }
      if (readinessListener) return;   // already armed, waiting on it
      readinessListener = function () { clearReadinessListener(); tryAdvance(); };
      prepV.addEventListener("canplaythrough", readinessListener, { once: true });
      prepV.addEventListener("canplay", readinessListener, { once: true });
      clearArmedReadiness = clearReadinessListener;
    };

    // Fallback: if the early handoff above never gets a ready next item
    // (e.g. duration never resolved, or the connection never buffers ahead
    // in time), `ended` still advances — this is the final safety net, same
    // as before. Once early-handoff HAS fired (either path), idx has
    // already moved to p+1 by the time `ended` would arrive, so the
    // `idx !== p` guard makes this a no-op — it never double-advances. It
    // also tears down any still-armed readiness listener so a canplay-class
    // event on a later-repurposed element can't fire a stale advance.
    nextV.onended = function () {
      if (idx !== p) return;
      clearReadinessListener();
      if (p === LAST) finish(); else go(p + 1);
    };

    // Stall watchdog: a starving connection must never freeze the show with
    // no exit (there was NO recovery path at all before — a mid-clip network
    // stall held a half-frame forever; the early-handoff gate only covers the
    // SEAM, not a stall inside the playing clip). No playback progress for
    // 6s → put the scene's still up (real artwork + copy, not a frozen frame)
    // while the decoder keeps trying; if progress resumes the still comes
    // straight back down. 12s more with nothing, or a fatal media error →
    // advance: later items may be cached/buffered, and the finale must stay
    // reachable.
    var lastT = -1, lastMove = performance.now(), stallStill = false;
    function stallNext() {
      if (idx !== p) return;
      if (p === LAST) { renderStill(S[N - 1]); showExplore(S[N - 1]); return; }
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
    var s = S[N - 1];
    if (idx !== LAST) { go(LAST); return; }
    showExplore(s);
  }

  // "Tap to play the story" overlay REMOVED (user direction 2026-08-18: it
  // was appearing over the direct adult page and dead-ending the journey).
  // Mount-time autoplay refusal now recovers SILENTLY: the poster/still
  // stays up and armRecoveryListeners' first-gesture / canplay /
  // visibilitychange retries start playback — same recovery, no dead
  // screen. startOverlay() stays as a no-op so its callsites (both play-
  // refusal catches) need no changes; startBtn stays null forever and the
  // teardown that used to live here happens in the 'playing' handlers.
  var startBtn = null;
  function startOverlay() {}

  // Shared recovery path: the overlay button, a real window gesture
  // (pointerdown/touchend), and the silent canplay/visibilitychange retries
  // all funnel through here — one restart flow instead of three copies.
  // `gesture` is true only for genuine user activation. Gesture-triggered
  // restarts are trusted to succeed (autoplay policy essentially guarantees
  // a play() called from a real activation), exactly like the original
  // overlay tap always was, so they drop the overlay / declare `started`
  // immediately and nudge the site music. Silent retries have no such
  // guarantee — they attempt play() without touching the overlay/`started`
  // up front; swap() (in go()) only tears the overlay down once a first
  // frame has actually painted, so a silent retry that fails leaves the
  // overlay exactly where it was, with the other recovery listeners still
  // armed (each is one-shot for ITSELF, not for the whole recovery system).
  function restart(gesture) {
    if (started) return;
    if (gesture) {
      removeRecoveryListeners();
      if (startBtn) { startBtn.remove(); startBtn = null; }
      started = true;
      startMusicOnGesture();   // this gesture IS the visitor's first real one
    }
    stillsMode = reduce;
    runtimeStills = false; resumeFailedIdx = -1;
    hideResumePill();
    updateTapA11y();
    still.classList.remove("is-on");
    var at = idx < 0 ? 0 : idx;
    if (J && !stillsMode) { jSeekSeg(at, false); jPlay(); return; }   // in-gesture
    idx = -1; prepared = -1;
    go(at);
  }

  // Arms the one-shot recovery listeners after the initial (mount-time)
  // autoplay rejection. `failedV` is the video element whose play() was
  // just refused — canplay is watched on that same element. Each listener
  // fires at most once (native `once:true`, or a manual self-removal for
  // visibilitychange since only the -> visible transition should count);
  // if a silent retry fails, go()'s pr.catch re-arms a fresh set for the
  // next attempt.
  var recoveryOff = null;
  function removeRecoveryListeners() {
    if (recoveryOff) { recoveryOff(); recoveryOff = null; }
  }
  function armRecoveryListeners(failedV) {
    removeRecoveryListeners();
    var onGesture = function () { restart(true); };
    var onCanplay = function () { restart(false); };
    var onVisible = function () {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", onVisible);
      restart(false);
    };
    window.addEventListener("pointerdown", onGesture, { once: true });
    window.addEventListener("touchend", onGesture, { once: true });
    failedV.addEventListener("canplay", onCanplay, { once: true });
    document.addEventListener("visibilitychange", onVisible);
    recoveryOff = function () {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("touchend", onGesture);
      failedV.removeEventListener("canplay", onCanplay);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }

  // Start the site music on the first real journey gesture (mirrors the
  // envelope page's window.swMusic.on() pattern). Guarded so it: respects an
  // explicit earlier mute (same sessionStorage key music.js writes), never
  // restarts/seeks a track that's already playing, and no-ops on pages where
  // music.js hasn't loaded (tap-engine is shared by index.html/story.html).
  // Latched to at most one attempt per page load: the adult page's music
  // loads with data-once, and music.js's own 'ended' handler for a
  // data-once track clears #sw-music.is-on WITHOUT writing the mute key
  // (see music.js:49-52) — so once the track finishes naturally, the
  // is-on/mute checks above alone can't distinguish "played once, done" from
  // "never started," and every later tap/skip would resurrect a track that
  // was designed to play once. The latch closes that hole while still
  // covering the original goal (nudge music going if load-time autoplay was
  // blocked). The music toggle button remains the only replay path, by
  // design — this function never fires again after its one attempt.
  var musicNudged = false;
  function startMusicOnGesture() {
    // When the page drives music via onScene (theme enters at scene 2), the
    // first-gesture nudge must not jump the gun during the quiet first scene.
    if (config.onScene) return;
    if (musicNudged) return;
    musicNudged = true;
    try {
      if (!window.swMusic) return;
      var muted = null;
      try { muted = sessionStorage.getItem("sw-music-on"); } catch (e) {}
      if (muted === "0") return;
      if (document.querySelector("#sw-music.is-on")) return;
      window.swMusic.on();
    } catch (e) {}
  }

  // "Play again" music restart: intentionally separate from
  // startMusicOnGesture()/musicNudged above. That latch exists so an
  // unrelated later tap/skip can never resurrect a data-once track that
  // already finished playing (see the big comment on startMusicOnGesture) —
  // but "Play again" restarting the journey from scratch is exactly the
  // one moment a fresh play-through DOES need the music to restart too, in
  // sync with go(0). This never reads or writes musicNudged, so it can't
  // consume or short-circuit that latch's one-shot behavior.
  // Guards: swMusic must exist, replay() must exist (an older cached
  // music.js — pre-dating this feature — won't have it), and an explicit
  // earlier mute (the same sessionStorage key music.js itself writes) is
  // respected: a visitor who muted stays muted through a replay.
  function replayMusicOnPlayAgain() {
    try {
      if (!window.swMusic || typeof window.swMusic.replay !== "function") return;
      var muted = null;
      try { muted = sessionStorage.getItem("sw-music-on"); } catch (e) {}
      if (muted === "0") return;
      window.swMusic.replay();
    } catch (e) {}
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
  // DOM as a passive gesture surface: it still latches `started` and nudges
  // the site music on the visitor's first tap (load-bearing for autoplay
  // policy), but no longer advances scenes — accidental taps during video
  // playback were causing jittery skips/pauses.
  tap.addEventListener("click", function () {
    started = true;
    startMusicOnGesture();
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
    startMusicOnGesture();
    // Straight to the end state (user direction): the finale's last instant
    // plus the Play-again screen — never a replay of the finale scene.
    // config.onSkip fires FIRST with the end-of-journey second, so the
    // config can land the theme where a full playthrough would have left it
    // (its latch also keeps this seek's own onScene/onTime ticks from
    // restarting the song at the top).
    var endT = null;
    if (J) endT = (isFinite(vids[0].duration) && vids[0].duration > 0) ? vids[0].duration : J.spans[J.spans.length - 1][1];
    else if (config.journey) {
      var sp = (phone && config.journey.spansMobile) || config.journey.spans;
      if (sp && sp.length) endT = sp[sp.length - 1][1];
    }
    if (config.onSkip) { try { config.onSkip(endT); } catch (e) {} }
    if (J && !stillsMode) { jSeekSeg(LAST, true, Math.max(J.spans[LAST][0] + 0.01, endT - 0.06)); return; }
    // Chain/stills fallback: enter the resting end state directly (the same
    // still + explore the chain watchdog uses) instead of playing the
    // finale clip through.
    vids.forEach(function (v) { try { v.pause(); } catch (e) {} });
    idx = LAST;
    renderStill(S[N - 1]);
    showExplore(S[N - 1]);
  });
  document.addEventListener("keydown", function (e) {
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
