/* Site-wide nav bar — one solid, always-visible menu bar for every page.
   Include with <script src="nav.js"></script> (or ../nav.js from adult/).
   Detects its own path depth and theme: pages under /adult/ get the navy bar.

   i18n: labels fork EN/ES via gywbtLang() (the same ~6-line helper duplicated
   in index.html/story-config.js/adult-config.js — reads localStorage
   ['gywbt-lang'], with a ?lang=en|es URL override that wins and re-stores).
   Labels are looked up by a stable `key`, not by the displayed text, so the
   inline-vs-menu filter and the "is-here" matching stay language-agnostic.
   EN is unchanged byte-for-byte from before this pass — the ES branch is
   purely additive. */
(function () {
  "use strict";

  function gywbtLang() {
    var m = /[?&]lang=(en|es)/.exec(location.search);
  if (m) return m[1];
  return 'en';   // no stored preference (user direction): explicit ?lang= only
  }

  // data-minimal on the script tag: render ONLY a floating stacked-menu
  // icon + the dropdown panel — no bar, no brand, no body padding. For the
  // cinematic pages (envelope, journeys) where a full bar doesn't belong.
  var MINIMAL = false;   // retired 2026-12-29: every page carries the same bar
  // data-overlay on the script tag: the journey pages — a semi-transparent
  // glass header laid over the full-bleed video: logo left, stacked-menu icon
  // right, compact dropdown card. No body padding, no inline links.
  var OVERLAY = !!(document.currentScript && document.currentScript.hasAttribute('data-overlay'));

  var path = location.pathname;
  var inAdult = /\/adult\//.test(path);
  var root = inAdult ? "../" : "";
  var adult = inAdult ? "" : "adult/";
  var file = path.split("/").pop() || "index.html";
  var dark = inAdult || ["song.html", "hire.html"].indexOf(file) >= 0;
  var lang = gywbtLang();

  var NAV_LABELS = {
    en: { watch: "Watch", parties: "Parties", crewShort: "The Crew", hear: "Hear the song", hearShort: "Song", kids: "Kids", grown: "Grown-ups", sides: "Choose a side", cards: "Card Studio", games: "Games", gMore: "More to explore", home: "Home", store: "Party Store",
          hire: "Hire the Crew", mission: "Our Mission", crew: "Starry & the Birthday Crasherz", about: "What We Do", song: "The Song",
          world: "The World", series: "The Series", videos: "Videos", radio: "Birthday Carols",
          sLegend: "The Legend", sPad: "The Crash Pad", sFiles: "The Crasher Files", sBook: "The Handbook",
          trail: "The World, stop by stop",
          gMeet: "Meet Starry", gWatch: "Watch & listen", gParty: "Throw a party", gAbout: "About us",
          menu: "Menu", brandHome: "Glad You Were Born Today — home" },
    es: { watch: "Mira", parties: "Fiestas", crewShort: "La Tripulación", hear: "Escucha la canción", hearShort: "Canción", kids: "Niños", grown: "Grandes", sides: "Elige un lado", cards: "Estudio de Tarjetas", games: "Juegos", gMore: "Más por explorar", home: "Inicio", store: "La Tienda de Fiestas",
          hire: "Contrata a la Tripulación", mission: "Nuestra Misión", crew: "Starry y los Birthday Crasherz", about: "Qué Hacemos", song: "La Canción",
          world: "El Mundo", series: "La Serie", videos: "Videos", radio: "Birthday Carols",
          sLegend: "La Leyenda", sPad: "El Crash Pad", sFiles: "Los Expedientes Crasher", sBook: "El Manual",
          trail: "El Mundo, parada por parada",
          gMeet: "Conoce a Starry", gWatch: "Mira y escucha", gParty: "Arma una fiesta", gAbout: "Nosotros",
          menu: "Menú", brandHome: "Glad You Were Born Today — inicio" },
  };
  var T = NAV_LABELS[lang];

  // Story, Crashers, and In Real Life are out of the menu (user direction) —
  // those pages still exist and resolve, they're just not offered here.
  // "The World" is the lore hub (world.html); its sub-pages (legend, crashpad,
  // files, handbook) light the same tab. "The Series" is the web-series page.
  var WORLD_PAGES = ["world.html", "legend.html", "crashpad.html", "files.html", "handbook.html"];
  // Five links in a visitor's order, then everything else in the menu (CRO audit 2026-12, finding 8).
  var LINKS = [
    { key: "song",   label: T.song,      href: root + "song.html",  match: file === "song.html" },
    { key: "crew",   label: T.crewShort, href: inAdult ? "crew.html" : root + "crashers.html", match: file === "crew.html" || file === "crashers.html" },
    { key: "watch",  label: T.watch,     href: root + "series.html", match: file === "series.html" },
    { key: "store",  label: T.store,     href: root + "store.html", match: file === "store.html" },
    { key: "hire",   label: T.parties,   href: root + "hire.html",  match: file === "hire.html" },
    { key: "world", group: "more",   label: T.world,   href: root + "world.html",   match: !inAdult && WORLD_PAGES.indexOf(file) >= 0 },
    { key: "radio", group: "more",   label: T.radio,   href: "radio.html",          match: file === "radio.html" },
    { key: "cards", group: "more",   label: T.cards,   href: root + "cards.html",   match: file === "cards.html" },
    { key: "games", group: "more",   label: T.games,   href: root + "games.html",   match: file === "games.html" },
    { key: "about", group: "more",   label: T.about,   href: adult + "about.html",  match: inAdult && file === "about.html" },
    { key: "mission", group: "more", label: T.mission, href: root + "mission.html", match: file === "mission.html" },
  ];
  // The Kids / Grown-ups switch: each page's twin, or that side's landing page.
  var TWIN = { "crew.html": "crashers.html", "about.html": "world.html", "radio.html": "radio.html" };
  var sideKids = root + (inAdult && TWIN[file] || "world.html");
  var sideGrown = adult + ({ "crashers.html": "crew.html", "radio.html": "radio.html" }[file] || "about.html");
  // No stored preference: a page that resolved Spanish (?lang=es) forwards
  // the choice explicitly on every nav link, so the language survives
  // navigation without any storage. Brand link stays clean - the envelope
  // always greets in English.
  if (lang === 'es') LINKS.forEach(function (l) {
    var hash = l.href.indexOf('#'), frag = hash >= 0 ? l.href.slice(hash) : '', base = hash >= 0 ? l.href.slice(0, hash) : l.href;
    l.href = base + (base.indexOf('?') >= 0 ? '&' : '?') + 'lang=es' + frag;   // ?lang goes before any #section
  });
  // Same forwarding for links in the page body (bands, cards, maps, links
  // built by page scripts): a Spanish visitor who taps through to another page
  // of the site stays in Spanish. Done at click time so it also covers links
  // added after load. External links, in-page #anchors, and the envelope home
  // page (always English) are left alone.
  if (lang === 'es') document.documentElement.lang = 'es';   // for screen readers and translation tools
  if (lang === 'es') document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href');
    if (!h || h.charAt(0) === '#') return;
    var u;
    try { u = new URL(h, location.href); } catch (err) { return; }
    if (!/^http/.test(u.protocol) || u.origin !== location.origin || u.searchParams.has('lang')) return;
    if (!/\/adult\//.test(u.pathname) && /(\/|\/index\.html)$/.test(u.pathname)) return;
    u.searchParams.set('lang', 'es');
    a.setAttribute('href', u.href);
  }, true);

  // The lore pages are one set: the map (world.html) and its five stops, in reading order.
  // The menu lists the stops under "The World", and each stop page carries a strip that
  // shows the whole set and marks where you are.
  var STOPS = [
    { file: "legend.html",   label: T.sLegend },
    { file: "crashpad.html", label: T.sPad },
    { file: "files.html",    label: T.sFiles },
    { file: "handbook.html", label: T.sBook },
    { file: "series.html",   label: T.series }
  ];
  function withLang(h) { return lang === "es" ? h + (h.indexOf("?") >= 0 ? "&" : "?") + "lang=es" : h; }
  var ON_STOP = !inAdult && ["legend.html", "crashpad.html", "files.html", "handbook.html"].indexOf(file) >= 0;

  // the bar shows the essentials inline; the menu always carries everything
  // The menu sorts the pages into named groups; the bar shows the same groups with a thin divider between them.
  var GROUPS = { more: T.gMore };
  var INLINE = ["song", "crew", "watch", "store", "hire"];

  var css = [
    (MINIMAL || OVERLAY) ? "" : "body{padding-top:56px;}",
    ".gnav-mini{position:fixed;top:14px;right:14px;right:max(14px,env(safe-area-inset-right));z-index:1000;",
    "  display:flex;flex-direction:column;justify-content:center;width:44px;height:44px;",
    "  padding:0 11px;border:1px solid rgba(255,255,255,.4);border-radius:12px;cursor:pointer;",
    "  background:rgba(18,27,52,.5);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}",
    ".gnav-mini i{display:block;height:2px;margin:2px 0;border-radius:2px;background:#FFF9EE;transition:transform .2s ease,opacity .2s ease;}",
    ".gnav-mini[aria-expanded=true] i:nth-child(1){transform:translateY(6px) rotate(45deg);}",
    ".gnav-mini[aria-expanded=true] i:nth-child(2){opacity:0;}",
    ".gnav-mini[aria-expanded=true] i:nth-child(3){transform:translateY(-6px) rotate(-45deg);}",
    ".gnav-mini:focus-visible{outline:3px solid #FFC93C;outline-offset:2px;}",
    ".gnav__panel.gnav__panel--mini{top:64px;left:auto;right:14px;right:max(14px,env(safe-area-inset-right));",
    "  width:280px;width:min(320px,calc(100vw - 28px));border-radius:16px;",
    "  background:rgb(18,27,52);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 40px rgba(0,0,0,.45);",
    "  max-height:calc(100vh - 84px);overflow:auto;-webkit-overflow-scrolling:touch;padding:4px 16px 8px;}",
    ".gnav{position:fixed;top:0;left:0;right:0;z-index:1000;height:56px;display:flex;align-items:center;",
    "  justify-content:space-between;gap:12px;padding:0 clamp(14px,4vw,40px);",
    "  font-family:'Baloo 2',ui-rounded,'SF Pro Rounded','Segoe UI',system-ui,sans-serif;",
    "  background:rgba(255,253,246,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);",
    "  border-bottom:1px solid rgba(201,162,39,.35);box-shadow:0 4px 18px rgba(29,43,80,.10);}",
    ".gnav--dark{background:rgba(18,27,52,.92);border-bottom-color:rgba(230,196,106,.35);box-shadow:0 4px 18px rgba(0,0,0,.35);}",
    ".gnav--overlay{background:rgba(18,27,52,.42);border-bottom:1px solid rgba(255,255,255,.10);box-shadow:none;}",
    ".gnav--overlay .gnav__links{display:none !important;}",
    ".gnav--overlay .gnav__burger{display:flex !important;}",
    // menu open: the glass bar turns SOLID so the dropdown reads as one
    // opaque sheet instead of floating over the video (user direction)
    ".gnav--overlay.gnav--open{background:rgb(18,27,52);border-bottom-color:rgba(230,196,106,.35);box-shadow:0 4px 18px rgba(0,0,0,.35);}",
    ".gnav a{text-decoration:none;}",
    ".gnav__brand{display:flex;align-items:center;gap:9px;color:#1D2B50;font-weight:700;font-size:1.02rem;white-space:nowrap;min-width:0;}",
    ".gnav--dark .gnav__brand{color:#FFF9EE;}",
    ".gnav__brand b{overflow:hidden;text-overflow:ellipsis;}",
    ".gnav__mark{flex:none;width:33px;height:33px;object-fit:contain;",
    "  filter:drop-shadow(0 2px 6px rgba(29,43,80,.22));}",
    ".gnav--dark .gnav__mark{filter:drop-shadow(0 2px 6px rgba(0,0,0,.45));}",
    ".gnav__links{display:flex;align-items:center;gap:2px;}",
    ".gnav__links a{color:#3E5580;font-weight:600;font-size:.88rem;padding:7px 11px;border-radius:999px;white-space:nowrap;}",
    ".gnav__links a:hover{background:rgba(29,43,80,.08);color:#1D2B50;}",
    ".gnav--dark .gnav__links a{color:#c9c4d8;}",
    ".gnav--dark .gnav__links a:hover{background:rgba(255,255,255,.10);color:#fff;}",
    ".gnav__links a.is-here{background:#1D2B50;color:#fff;}",
    ".gnav--dark .gnav__links a.is-here{background:#e6c46a;color:#1D2B50;}",
    ".gnav__end{display:flex;align-items:center;gap:10px;margin-left:auto;}",
    ".gnav__links{margin:0 auto 0 clamp(10px,2vw,28px);}",
    ".gnav__links a.is-here{background:none !important;border-radius:0;color:#1D2B50;box-shadow:inset 0 -3px 0 #F2BC36;}",
    ".gnav--dark .gnav__links a.is-here{color:#fff;}",
    ".gnav__side{display:flex;padding:3px;border-radius:999px;background:rgba(29,43,80,.1);}",
    ".gnav--dark .gnav__side,.gnav--darkpanel .gnav__side{background:rgba(255,255,255,.14);}",
    ".gnav__side a{display:flex;align-items:center;min-height:34px;padding:0 13px;border:0;border-radius:999px;font-size:.84rem;font-weight:700;color:inherit;}",
    ".gnav__side{color:#1D2B50;}.gnav--dark .gnav__side{color:#FFF9EE;}",
    ".gnav__side a[aria-current]{background:#1D2B50;color:#fff;}",
    ".gnav--dark .gnav__side a[aria-current],.gnav--darkpanel .gnav__side a[aria-current]{background:#fff;color:#1D2B50;}",
    ".gnav__panel .gnav__side{align-self:flex-start;margin:10px 0 4px;}.gnav__panel .gnav__side a{min-height:44px;padding:0 20px;border:0;}",
    ".gnav__hear{display:flex;align-items:center;gap:8px;min-height:40px;padding:0 18px;border-radius:999px;color:#1D2B50;font-weight:800;font-size:.94rem;white-space:nowrap;",
    "  background:linear-gradient(180deg,#FFDF7E,#F2BC36);box-shadow:0 2px 0 #B8862E;}",
    ".gnav__hear::before{content:'';border-style:solid;border-width:6px 0 6px 10px;border-color:transparent transparent transparent currentColor;}",
    ".gnav__hear s{display:none;text-decoration:none;}",
    ".gnav a:focus-visible,.gnav__panel a:focus-visible{outline:3px solid #FFC93C;outline-offset:2px;}",
    ".gnav__music{display:flex;}.gnav__music #sw-music{position:static;width:44px;height:44px;box-shadow:none;border:1px solid rgba(255,255,255,.35);}",
    "@media (max-width:1080px){.gnav__end>.gnav__side{display:none;}.gnav__hear{min-height:44px;}}",
    "@media (max-width:600px){.gnav__hear s{display:inline;}.gnav__hear b{display:none;}.gnav__hear{padding:0 14px;}.gnav__brand{font-size:.86rem;}.gnav__brand b{white-space:normal;line-height:1.05;max-width:7.6em;}}",
    ".gnav__burger{flex:none;display:flex;flex-direction:column;justify-content:center;width:42px;height:42px;",
    "  padding:0 10px;border:1px solid rgba(29,43,80,.22);border-radius:12px;background:transparent;cursor:pointer;}",
    ".gnav__burger i{display:block;height:2px;margin:2px 0;border-radius:2px;background:#1D2B50;transition:transform .2s ease,opacity .2s ease;}",
    ".gnav--dark .gnav__burger{border-color:rgba(255,255,255,.28);}",
    ".gnav--dark .gnav__burger i{background:#FFF9EE;}",
    ".gnav__burger[aria-expanded=true] i:nth-child(1){transform:translateY(6px) rotate(45deg);}",
    ".gnav__burger[aria-expanded=true] i:nth-child(2){opacity:0;}",
    ".gnav__burger[aria-expanded=true] i:nth-child(3){transform:translateY(-6px) rotate(-45deg);}",
    ".gnav__burger:focus-visible{outline:3px solid #FFC93C;outline-offset:2px;}",
    ".gnav__panel{position:fixed;top:56px;left:0;right:0;z-index:999;display:none;flex-direction:column;padding:10px clamp(14px,4vw,40px) 16px;",
    "  background:rgba(255,253,246,.97);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);",
    "  border-bottom:1px solid rgba(201,162,39,.35);box-shadow:0 18px 30px rgba(29,43,80,.18);",
    "  font-family:'Baloo 2',ui-rounded,'SF Pro Rounded','Segoe UI',system-ui,sans-serif;}",
    ".gnav__panel.open{display:flex;max-height:calc(100vh - 56px);max-height:calc(100dvh - 56px);overflow:auto;}",
    ".gnav__panel a{text-decoration:none;color:#1D2B50;font-weight:600;font-size:1.02rem;padding:12px 6px;border-bottom:1px solid rgba(29,43,80,.08);}",
    ".gnav__panel a:last-child{border-bottom:0;}",
    ".gnav__panel a.gnav__sub{padding:9px 6px 9px 24px;font-size:.95rem;font-weight:500;}",
    ".gtrail{position:relative;z-index:5;display:flex;align-items:center;gap:4px 12px;padding:6px clamp(14px,4vw,40px);",
    "  font-family:'Baloo 2',ui-rounded,'SF Pro Rounded','Segoe UI',system-ui,sans-serif;",
    "  background:rgba(255,253,246,.9);border-bottom:1px solid rgba(201,162,39,.35);}",
    ".gtrail a{text-decoration:none;white-space:nowrap;}",
    ".gtrail__home{flex:none;display:inline-flex;align-items:center;min-height:36px;color:#1D2B50;font-weight:700;font-size:.9rem;}",
    ".gtrail__home::after{content:'\\203A';margin-left:12px;color:#8A6410;font-size:1.1rem;}",
    ".gtrail__stops{display:flex;align-items:center;gap:4px;min-width:0;overflow-x:auto;scrollbar-width:none;}",
    ".gtrail__stops::-webkit-scrollbar{display:none;}",
    ".gtrail__stop{flex:none;display:inline-flex;align-items:center;gap:7px;min-height:36px;padding:4px 13px 4px 6px;border-radius:999px;",
    "  color:#3E5580;font-weight:600;font-size:.87rem;}",
    ".gtrail__stop b{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:rgba(29,43,80,.1);color:#1D2B50;font-size:.76rem;}",
    ".gtrail__stop:hover{background:rgba(29,43,80,.08);color:#1D2B50;}",
    ".gtrail__stop.is-here{background:#1D2B50;color:#fff;}",
    ".gtrail__stop.is-here b{background:#FFC93C;color:#1D2B50;}",
    ".gtrail a:focus-visible{outline:3px solid #FFC93C;outline-offset:2px;border-radius:999px;}",
    "@media (max-width:700px){.gtrail__stop,.gtrail__home{min-height:44px;}}",
    ".gnav__group{padding:16px 6px 2px;font-size:.72rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#8A6410;}",
    ".gnav--darkpanel .gnav__group{color:#e6c46a;}",
    ".gnav__sep{flex:none;width:1px;height:18px;margin:0 7px;background:rgba(29,43,80,.2);}",
    ".gnav--dark .gnav__sep{background:rgba(255,255,255,.24);}",
    ".gnav__panel a.is-here{color:#E84A9B;}",
    ".gnav--darkpanel{background:rgba(18,27,52,.97);border-bottom-color:rgba(230,196,106,.35);}",
    ".gnav--darkpanel a{color:#FFF9EE;border-bottom-color:rgba(255,255,255,.08);}",
    ".gnav--darkpanel a.is-here{color:#e6c46a;}",
    "@media (max-width:1080px){.gnav__links{display:none;}}",
    "@media (min-width:1081px){.gnav__burger{display:none;}.gnav__panel:not(.gnav__panel--mini){display:none !important;}}",
    "a.gnav__skip{position:absolute;left:-9999px;}",
    // The journey engine stamps html.tw-playing while the story video runs
    // (user report: the bar sat on top of the video) — the header sleeps
    // during playback and returns with the end screen.
    ".gnav,.gnav>*,.gnav__end>*{transition:opacity .4s ease,visibility .4s ease,background .4s ease;}",
    // The song control stays, in the corner and clear of the captions.
    "html.tw-playing .gnav{background:none;border-color:transparent;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;pointer-events:none;}",
    "html.tw-playing .gnav__brand,html.tw-playing .gnav__links,html.tw-playing .gnav__end>:not(.gnav__music){opacity:0;visibility:hidden;}",
    "html.tw-playing .gnav__music{pointer-events:auto;order:9;}html.tw-playing .gnav__end>:not(.gnav__music){position:absolute;}",
  ].join("\n");

  function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; return n; }

  function buildSide() {
    var s = el("div", "gnav__side"); s.setAttribute("role", "group"); s.setAttribute("aria-label", T.sides);
    [[T.kids, sideKids, !dark], [T.grown, sideGrown, dark]].forEach(function (o) {
      var a = document.createElement("a"); a.textContent = o[0]; a.href = withLang(o[1]);
      if (o[2]) a.setAttribute("aria-current", "true");
      s.appendChild(a);
    });
    return s;
  }

  function fillPanel(panel) {
    panel.appendChild(buildSide());
    var last = null;
    LINKS.forEach(function (l) {
      if (l.group && l.group !== last) {
        var h = el("span", "gnav__group");
        h.textContent = GROUPS[l.group];
        panel.appendChild(h);
      }
      last = l.group || null;
      var a = document.createElement("a");
      a.href = l.href; a.textContent = l.label;
      if (l.match) a.className = "is-here";
      panel.appendChild(a);
      if (l.key === "world") STOPS.slice(0, 4).forEach(function (st) {
        var sub = el("a", "gnav__sub" + (!inAdult && st.file === file ? " is-here" : ""));
        sub.href = withLang(root + st.file); sub.textContent = st.label;
        panel.appendChild(sub);
      });
    });
  }

  // On a World stop: the strip under the bar (map link, then the five stops in order).
  function buildTrail() {
    var nav = el("nav", "gtrail");
    nav.setAttribute("aria-label", T.trail);
    var home = el("a", "gtrail__home");
    home.href = withLang(root + "world.html"); home.textContent = T.world;
    nav.appendChild(home);
    var stops = el("div", "gtrail__stops");
    STOPS.forEach(function (st, i) {
      var here = st.file === file, a = el("a", "gtrail__stop" + (here ? " is-here" : "")), n = document.createElement("b");
      a.href = withLang(root + st.file);
      if (here) a.setAttribute("aria-current", "page");
      n.textContent = i + 1;
      a.appendChild(n); a.appendChild(document.createTextNode(st.label));
      stops.appendChild(a);
    });
    nav.appendChild(stops);
    document.body.insertBefore(nav, document.body.firstChild);
    var cur = stops.querySelector(".is-here");      // narrow screens: bring the current stop into view
    if (cur && stops.scrollWidth > stops.clientWidth) stops.scrollLeft = cur.offsetLeft - stops.offsetLeft - 24;
  }

  function buildMinimal(style) {
    var burger = el("button", "gnav-mini");
    burger.setAttribute("aria-label", T.menu);
    burger.setAttribute("aria-expanded", "false");
    burger.appendChild(document.createElement("i"));
    burger.appendChild(document.createElement("i"));
    burger.appendChild(document.createElement("i"));

    var panel = el("nav", "gnav__panel gnav__panel--mini gnav--darkpanel");
    fillPanel(panel);
    function setOpen(open) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      panel.classList.toggle("open", open);
    }
    burger.addEventListener("click", function () {
      setOpen(burger.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (!panel.contains(e.target) && !burger.contains(e.target)) setOpen(false);
    });
    // A menu link to a section of the page you are already on: close the menu so the section shows.
    window.addEventListener("hashchange", function () { setOpen(false); });
    document.body.appendChild(panel);
    document.body.appendChild(burger);
  }

  function build() {
    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
    if (MINIMAL) { buildMinimal(style); return; }

    // Site icon on every page that carries the nav (the envelope page sets
    // its own <link> tags in markup — it doesn't load nav.js).
    var fav = document.createElement("link");
    fav.rel = "icon"; fav.type = "image/png"; fav.href = "/assets/favicon.png?v=1";
    document.head.appendChild(fav);
    var ati = document.createElement("link");
    ati.rel = "apple-touch-icon"; ati.href = "/assets/apple-touch-icon.png?v=1";
    document.head.appendChild(ati);

    var bar = el("header", "gnav" + ((dark || OVERLAY) ? " gnav--dark" : "") + (OVERLAY ? " gnav--overlay" : ""));

    var brand = el("a", "gnav__brand");
    brand.href = root + "index.html";
    brand.setAttribute("aria-label", T.brandHome);
    var mark = document.createElement("img");
    mark.className = "gnav__mark";
    mark.src = "/assets/logo.webp?v=1";
    mark.alt = "";
    brand.appendChild(mark);
    var bt = document.createElement("b"); bt.textContent = "Glad You Were Born Today"; brand.appendChild(bt);
    bar.appendChild(brand);

    var links = el("nav", "gnav__links"), lastGroup = null;
    LINKS.forEach(function (l) {
      if (INLINE.indexOf(l.key) < 0) return;
      if (lastGroup && l.group !== lastGroup) { var sep = el("span", "gnav__sep"); sep.setAttribute("aria-hidden", "true"); links.appendChild(sep); }
      lastGroup = l.group;
      var a = document.createElement("a");
      a.href = l.href; a.textContent = l.label;
      if (l.match) a.className = "is-here";
      links.appendChild(a);
    });
    bar.appendChild(links);

    var end = el("div", "gnav__end");
    if (!OVERLAY) end.appendChild(buildSide());
    end.appendChild(el("div", "gnav__music"));
    var hear = el("a", "gnav__hear"), hb = document.createElement("b"), hs = document.createElement("s");
    hear.href = withLang(root + "song.html"); hb.textContent = T.hear; hs.textContent = T.hearShort; hear.setAttribute("aria-label", T.hear);
    hear.appendChild(hb); hear.appendChild(hs); end.appendChild(hear);
    bar.appendChild(end);

    var burger = el("button", "gnav__burger");
    burger.setAttribute("aria-label", T.menu);
    burger.setAttribute("aria-expanded", "false");
    burger.appendChild(document.createElement("i"));
    burger.appendChild(document.createElement("i"));
    burger.appendChild(document.createElement("i"));
    end.appendChild(burger);

    var panel = el("nav", "gnav__panel" + ((dark || OVERLAY) ? " gnav--darkpanel" : "") + (OVERLAY ? " gnav__panel--mini" : ""));
    fillPanel(panel);

    function setOpen(open) {
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      panel.classList.toggle("open", open);
      bar.classList.toggle("gnav--open", open);
    }
    burger.addEventListener("click", function () {
      setOpen(burger.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });
    document.addEventListener("click", function (e) {
      if (!panel.contains(e.target) && !burger.contains(e.target)) setOpen(false);
    });
    // A menu link to a section of the page you are already on: close the menu so the section shows.
    window.addEventListener("hashchange", function () { setOpen(false); });

    if (ON_STOP) buildTrail();
    document.body.insertBefore(panel, document.body.firstChild);
    document.body.insertBefore(bar, document.body.firstChild);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
