/* site.js - the shared "say yes" kit, loaded on every page.
   Three things a visitor can do anywhere: send the song, leave an email, request a crash.

   HTML hooks (no page script needed):
     <form class="gy-form" data-list="store|song|plush|booking|contact" data-item="Starry Plush"> ... </form>
         Needs an <input type="email" name="email" required>. Any other named fields are sent too.
         On success the form is replaced by its thank-you line (data-done="..." / data-done-es="..." override it).
     <button data-send>            opens the "Send this song" sheet (data-send="Ruby" adds a Crasher's name)
     <button data-play>            plays / pauses the shared song; .is-on while playing
     <button data-notify="Starry Plush" data-list="store">   opens a one-field email sheet for that item.
                                   The value is what gets counted, so keep it in English; data-label is the name shown.
     <div class="gy-player"></div> is filled with the full song player
   JS: GY.track(name, item), GY.send(name), GY.notify(item, list), GY.song (play/pause/toggle), GY.es
   Every string is English / Spanish by ?lang=es, the same rule as the rest of the site. */
(function () {
  "use strict";
  if (window.GY) return;
  var me = document.currentScript;
  var ROOT = me && me.src ? new URL(".", me.src).href : "/";
  var ES = /[?&]lang=es/.test(location.search);
  var GY = window.GY = { es: ES, root: ROOT };
  function t(en, es) { return ES ? es : en; }
  function $(s, c) { return (c || document).querySelector(s); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function link(p) { return ROOT + p + (ES ? (p.indexOf("?") >= 0 ? "&" : "?") + "lang=es" : ""); }

  /* ---- counting: our own server, no cookies, no visitor ids (children use this site) ---- */
  GY.track = function (name, item) {
    var body = JSON.stringify({ e: name, p: location.pathname, i: item || "" });
    if (window.gtag && name !== "view") gtag("event", name, item ? { item: item } : {});
    try {
      if (/^(localhost|127\.)/.test(location.hostname)) { (GY.log = GY.log || []).push(body); return; }
      if (!navigator.sendBeacon || !navigator.sendBeacon(ROOT + "api/event.php", body))
        fetch(ROOT + "api/event.php", { method: "POST", body: body, keepalive: true }).catch(function () {});
    } catch (e) {}
  };

  /* ---- the song: one audio element, picked up where it was left on the next page ---- */
  var A = new Audio(), KEY = "gy-song", saved = null, counted = false, bar = null;
  A.preload = "none";
  A.src = ROOT + "adult/assets/audio/" + (ES ? "theme-es.m4a" : "theme.m4a") + "?v=1";
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) {}
  function mmss(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60; }
  function keep() { try { sessionStorage.setItem(KEY, JSON.stringify({ at: A.ended ? 0 : A.currentTime })); } catch (e) {} }
  var LEN = ES ? 65 : 52;
  GY.song = {
    audio: A,
    play: function () {
      if (window.swMusic && window.swMusic.hush) window.swMusic.hush();
      var p = A.play();
      if (p && p.catch) p.catch(paint);
    },
    pause: function () { A.pause(); },
    toggle: function () { if (A.paused) GY.song.play(); else A.pause(); }
  };
  function paint() {
    var on = !A.paused && !A.ended, d = A.duration || LEN, at = A.currentTime || (saved && A.readyState === 0 ? saved.at : 0);
    document.querySelectorAll("[data-play]").forEach(function (b) {
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll(".gy-player,.gy-bar").forEach(function (p) {
      p.classList.toggle("is-on", on);
      var b = $(".gy-play", p); if (b) b.setAttribute("aria-label", on ? t("Pause the song", "Pausar la canción") : t("Play the song", "Reproducir la canción"));
      var i = $("i", p); if (i) i.style.width = Math.min(100, at / d * 100) + "%";
      var n = $(".gy-now", p); if (n) n.textContent = mmss(at);
    });
  }
  A.addEventListener("loadedmetadata", function () { if (saved && saved.at > 1 && saved.at < A.duration - 2) A.currentTime = saved.at; saved = null; paint(); });
  A.addEventListener("play", function () { if (!counted) { counted = true; GY.track("song_play"); } showBar(); paint(); });
  A.addEventListener("pause", function () { keep(); paint(); });
  A.addEventListener("ended", function () { keep(); GY.track("song_end"); paint(); });
  A.addEventListener("timeupdate", paint);
  window.addEventListener("pagehide", function () { if (A.currentTime) keep(); });

  function playBtn() { var b = el("button", "gy-play"); b.type = "button"; b.setAttribute("data-play", ""); return b; }
  function fillPlayer(box) {
    var body = el("div", "gy-player__body");
    body.appendChild(el("b", "", "Glad You Were Born Today"));
    body.appendChild(el("span", "", "Starry & the Birthday Crasherz"));
    var track = el("div", "gy-track"); track.setAttribute("aria-hidden", "true"); track.appendChild(el("i")); body.appendChild(track);
    var time = el("div", "gy-times"); time.appendChild(el("span", "gy-now", "0:00"));
    time.appendChild(el("span", "", t("0:52 preview", "adelanto de 1:05"))); body.appendChild(time);
    box.appendChild(playBtn()); box.appendChild(body);
  }
  // The small bar that follows the visitor once they have pressed play. Pages with a full player
  // in view, and the stories, do not need it.
  function showBar() {
    if (bar || $(".tw") || document.documentElement.hasAttribute("data-no-songbar")) return;
    bar = el("div", "gy-bar"); bar.setAttribute("role", "region"); bar.setAttribute("aria-label", t("Song player", "Reproductor"));
    bar.appendChild(playBtn());
    var a = el("a", "gy-bar__t", "Glad You Were Born Today"); a.href = link("song.html"); bar.appendChild(a);
    var track = el("div", "gy-track"); track.setAttribute("aria-hidden", "true"); track.appendChild(el("i")); bar.appendChild(track);
    var s = el("button", "gy-btn gy-btn--ghost", t("Send it", "Envíala")); s.type = "button"; s.setAttribute("data-send", ""); bar.appendChild(s);
    document.body.appendChild(bar); document.documentElement.classList.add("has-gybar");
  }

  /* ---- sheets ---- */
  var dlg = null, back = null;
  function sheet(title, note) {
    if (dlg) dlg.remove();
    back = document.activeElement;
    dlg = el("dialog", "gy-sheet");
    var h = el("h2", "", title); h.id = "gy-sheet-h"; dlg.setAttribute("aria-labelledby", h.id);
    var x = el("button", "gy-sheet__x", "\u00d7"); x.type = "button"; x.setAttribute("aria-label", t("Close", "Cerrar"));
    x.onclick = function () { dlg.close(); };
    dlg.appendChild(x); dlg.appendChild(h); if (note) dlg.appendChild(el("p", "", note));
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { if (back && back.focus) back.focus(); });
    document.body.appendChild(dlg);
    return dlg;
  }
  function field(label, name, type, attrs) {
    var l = el("label", "gy-field"); l.appendChild(el("span", "", label));
    var i = el("input"); i.name = name; i.type = type || "text"; for (var k in attrs || {}) i.setAttribute(k, attrs[k]);
    l.appendChild(i); return l;
  }

  GY.send = function (who) {
    GY.track("send_open", who);
    var d = sheet(t("Send this song to someone", "Envíale esta canción a alguien"),
      t("Add a name and their link greets them with it. You choose how to send it.", "Agrega un nombre y el enlace lo saludará. Tú eliges cómo enviarlo."));
    var to = field(t("Who is it for?", "¿Para quién es?"), "to", "text", { maxlength: 30, autocomplete: "off" });
    var from = field(t("From", "De parte de"), "from", "text", { maxlength: 30, autocomplete: "off" });
    d.appendChild(to); d.appendChild(from);
    function url() {
      var u = new URL("song.html", /^(localhost|127\.)/.test(location.hostname) ? ROOT : "https://gywbt.com/"), a = $("input", to).value.trim(), b = $("input", from).value.trim();
      var h = new URLSearchParams();      // names go after the "#", which browsers never send to a server
      if (a) h.set("to", a); if (b) h.set("from", b); if (ES) u.searchParams.set("lang", "es"); u.hash = h.toString();
      return u.href;
    }
    var msg = t("Glad you were born today. Press play:", "Feliz que naciste hoy. Dale play:");
    var row = el("div", "gy-row"), done = el("p", "gy-done"); done.setAttribute("role", "status");
    function act(label, how, fn, gold) {
      var b = el("button", "gy-btn" + (gold ? "" : " gy-btn--ghost"), label); b.type = "button";
      b.onclick = function () { fn(); GY.track("send_" + how, who); }; row.appendChild(b);
    }
    function copy() {
      var u = url();
      function ok() { done.textContent = t("Link copied. Paste it to them.", "Enlace copiado. Pégaselo."); }
      function manual() { done.textContent = u; }
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, manual); else manual();
    }
    if (navigator.share) act(t("Send it", "Enviar"), "share", function () { navigator.share({ title: "Glad You Were Born Today", text: msg, url: url() }).catch(function () {}); }, true);
    act(t("Copy link", "Copiar enlace"), "copy", copy, !navigator.share);
    act(t("Text", "Mensaje"), "sms", function () { location.href = "sms:?&body=" + encodeURIComponent(msg + " " + url()); });
    act("Email", "email", function () { location.href = "mailto:?subject=" + encodeURIComponent(t("Glad you were born today", "Feliz que naciste hoy")) + "&body=" + encodeURIComponent(msg + "\n\n" + url()); });
    d.appendChild(row); d.appendChild(done); d.showModal();
  };

  GY.notify = function (item, list, label) {
    var d = sheet(t("Tell me when it lands", "Avísame cuando llegue"), label || item);
    var f = el("form", "gy-form"); f.setAttribute("data-list", list || "store"); f.setAttribute("data-item", item || "");
    f.appendChild(field(t("Email", "Correo"), "email", "email", { required: "", autocomplete: "email", maxlength: 200 }));
    f.appendChild(el("button", "gy-btn", t("Notify me", "Avísame")));
    d.appendChild(f); dress(f); d.showModal();
  };

  /* ---- age and consent ----
     The year itself is never sent or stored, only "adult" or "kid", for this visit, so the answer cannot be retried. */
  var KID = t("Thanks! Ask a grown-up to do this part with you.", "¡Gracias! Pídele a un adulto que haga esta parte contigo.");
  GY.age = function (year) {
    var v = null; try { v = sessionStorage.getItem("gy-age"); } catch (e) {}
    if (v || year == null) return v || GY._age || null;
    v = new Date().getFullYear() - Number(year) > 18 ? "adult" : "kid";      // ">" so nobody still 17 this year passes
    GY._age = v; try { sessionStorage.setItem("gy-age", v); } catch (e) {}
    return v;
  };
  function yearField() {
    return field(t("Year you were born", "Año en que naciste"), "born", "number", { required: "", min: 1900, max: new Date().getFullYear(), inputmode: "numeric", autocomplete: "off", "class": "gy-year" });
  }

  /* Google Analytics: grown-ups' pages only, and only after a visitor who answered the age question says yes.
     Nothing is requested from Google before that. Leave GA_ID empty to switch the whole thing off. */
  var GA_ID = "G-FR2SL3ZB1D", CK = "gy-analytics", YEAR = 365 * 864e5;
  var GROWN = /\/adult\/|\/(song|store|product|cart|hire)\.html$/.test(location.pathname);
  function choice(v) {
    try {
      if (v) { localStorage.setItem(CK, JSON.stringify({ v: v, at: Date.now() })); return v; }
      var c = JSON.parse(localStorage.getItem(CK) || "null");
      return c && Date.now() - c.at < YEAR ? c.v : null;
    } catch (e) { return v || null; }
  }
  function clean(u) { try { var x = new URL(u); return x.origin + x.pathname; } catch (e) { return ""; } }   // names in song links never reach Google
  function startGA() {
    if (window.gtag || !GA_ID) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    gtag("js", new Date());
    gtag("config", GA_ID, { page_location: clean(location.href), page_referrer: clean(document.referrer), allow_google_signals: false, allow_ad_personalization_signals: false });
    if (!/(^|\.)gywbt\.com$/.test(location.hostname)) return;      // previews never send
    var s = el("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID; document.head.appendChild(s);
  }
  function stopGA() {
    window["ga-disable-" + GA_ID] = true;
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim(); if (n.indexOf("_ga") !== 0) return;
      ["", "; domain=" + location.hostname, "; domain=." + location.hostname].forEach(function (d) { document.cookie = n + "=; Max-Age=0; path=/" + d; });
    });
  }
  // Asked once the visitor has moved past the first screen, so it never sits on the page's main button or form.
  function laterGA() {
    if (!GA_ID || !GROWN) return;
    if (choice()) { askGA(); return; }
    var on = function () { if (window.pageYOffset < window.innerHeight * 1.1) return; window.removeEventListener("scroll", on); askGA(); };
    window.addEventListener("scroll", on, { passive: true });
  }
  function askGA(force) {
    if (!GA_ID || !GROWN) return;
    var c = choice();
    if (!force) {
      if (GY.age() === "kid" || navigator.globalPrivacyControl || c === "no") return;
      if (c === "yes") { startGA(); return; }
    }
    if ($(".gy-ask")) return;
    var box = el("form", "gy-ask"); box.setAttribute("role", "region"); box.setAttribute("aria-label", t("Analytics choice", "Opción de análisis"));
    var p = el("p", "", t("Can we use Google Analytics cookies to see what people enjoy here? Either answer is fine. ", "¿Podemos usar cookies de Google Analytics para ver qué le gusta a la gente? Cualquier respuesta está bien. "));
    var a = el("a", "", t("Privacy", "Privacidad")); a.href = link("privacy.html"); p.appendChild(a); box.appendChild(p);
    var y = GY.age() ? null : yearField(), row = el("div", "gy-row");
    if (y) { $("input", y).required = false; y.hidden = true; box.appendChild(y); }
    var no = el("button", "gy-btn gy-btn--ghost", t("No, thanks", "No, gracias")), yes = el("button", "gy-btn gy-btn--ghost", t("Yes, that\u2019s fine", "Sí, está bien"));
    no.type = "button"; no.onclick = function () { choice("no"); stopGA(); box.remove(); };
    row.appendChild(no); row.appendChild(yes); box.appendChild(row);
    box.addEventListener("submit", function (e) {
      e.preventDefault();
      if (y) { var i = $("input", y); if (!i.value) { y.hidden = false; i.required = true; i.focus(); return; } GY.age(i.value); }
      box.remove();
      if (GY.age() === "adult") { choice("yes"); window["ga-disable-" + GA_ID] = false; startGA(); } else { choice("no"); stopGA(); }
    });
    document.body.appendChild(box); if (force) no.focus();
  }

  /* ---- forms ---- */
  function dress(f) {
    if (f._gy) return; f._gy = 1; f.noValidate = false;
    var trap = el("input", "gy-trap"); trap.name = "website"; trap.tabIndex = -1; trap.autocomplete = "off"; trap.setAttribute("aria-hidden", "true"); f.appendChild(trap);
    // Children use this site: a neutral year-of-birth question comes before anything is sent (COPPA, 16 CFR 312.2).
    var sub = f.querySelector("button:not([type=button])"), line = sub && sub.closest(".gy-form__line"), year = null;
    if (GY.age() !== "adult") { year = yearField(); f.insertBefore(year, line && line.parentNode === f ? line : sub && sub.parentNode === f ? sub : null); }
    var small = el("p", "gy-fine"); small.appendChild(document.createTextNode(t("We only use this for what you asked. ", "Solo lo usamos para lo que pediste. ")));
    var a = el("a", "", t("Privacy", "Privacidad")); a.href = link("privacy.html"); small.appendChild(a); f.appendChild(small);
    var err = el("p", "gy-err"); err.setAttribute("role", "alert"); f.appendChild(err);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var list = f.getAttribute("data-list") || "store", item = f.getAttribute("data-item") || "", b = f.querySelector("button:not([type=button])");
      if (year) GY.age($("input", year).value);
      if (GY.age() !== "adult") {
        var no = el("p", "gy-ok", KID); no.setAttribute("role", "status"); no.tabIndex = -1; f.replaceWith(no); no.focus({ preventScroll: true });
        return;
      }
      var data = new FormData(f); data.delete("born"); data.set("adult", "1"); data.set("list", list); if (item) data.set("item", item); data.set("lang", ES ? "es" : "en"); data.set("page", location.pathname);
      if (b) b.disabled = true; err.textContent = "";
      fetch(ROOT + "api/signup.php", { method: "POST", body: data }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r || !r.ok) throw 0;
        GY.track("signup_" + list, item);
        var ok = el("p", "gy-ok", (ES ? f.getAttribute("data-done-es") : f.getAttribute("data-done")) || t("You're on the list. We'll write when it's time.", "Ya estás en la lista. Te escribiremos cuando sea el momento."));
        ok.setAttribute("role", "status"); ok.tabIndex = -1; f.replaceWith(ok); ok.focus({ preventScroll: true });
      }).catch(function () {
        if (b) b.disabled = false;
        err.textContent = t("That didn't go through. Please try again in a minute.", "No se pudo enviar. Inténtalo de nuevo en un minuto.");
      });
    });
  }

  document.addEventListener("click", function (e) {
    var n = e.target.closest && e.target.closest("[data-send],[data-play],[data-notify]"); if (!n) return;
    if (n.hasAttribute("data-play")) GY.song.toggle();
    else if (n.hasAttribute("data-send")) GY.send(n.getAttribute("data-send"));
    else GY.notify(n.getAttribute("data-notify"), n.getAttribute("data-list"), n.getAttribute("data-label"));
  });

  /* ---- one footer for every page that has a <footer> ---- */
  function footer(f) {
    f.className = "gy-foot"; f.removeAttribute("data-i18n"); f.textContent = "";
    var m = el("div", "gy-foot__m");
    m.appendChild(el("b", "", t("No birthday alone. Ever.", "Ningún cumpleaños solo. Jamás.")));
    var ma = el("a", "", t("Our mission", "Nuestra misión")); ma.href = link("mission.html"); m.appendChild(ma); f.appendChild(m);
    var nav = el("nav"); nav.setAttribute("aria-label", t("More pages", "Más páginas"));
    [["world.html", t("The World", "El Mundo")], ["radio.html", t("Birthday Carols", "Birthday Carols")], ["cards.html", t("Card Studio", "Estudio de Tarjetas")], ["games.html", t("Games", "Juegos")],
     ["adult/about.html", t("What We Do", "Qué Hacemos")], ["contact.html", t("Contact", "Contacto")], ["privacy.html", t("Privacy", "Privacidad")], ["terms.html", t("Terms", "Términos")], ["shipping-returns.html", t("Shipping & returns", "Envíos y devoluciones")]]
      .forEach(function (l) { var a = el("a", "", l[1]); a.href = link(l[0]); nav.appendChild(a); });
    var u = new URL(location.href); u.searchParams.set("lang", ES ? "en" : "es");
    var la = el("a", "", ES ? "English" : "Español"); la.href = u.href; la.lang = ES ? "en" : "es"; nav.appendChild(la);
    if (GA_ID && GROWN) { var cc = el("button", "gy-link", t("Cookie choices", "Opciones de cookies")); cc.type = "button"; cc.onclick = function () { askGA(true); }; nav.appendChild(cc); }
    f.appendChild(nav); f.appendChild(el("small", "", "\u00a9 2026 Glad You Were Born Today"));
  }

  function boot() {
    var css = el("link"); css.rel = "stylesheet"; css.href = ROOT + "site.css?v=1"; document.head.appendChild(css);
    document.querySelectorAll(".gy-player").forEach(fillPlayer);
    document.querySelectorAll("form.gy-form").forEach(dress);
    var f = $("body > footer"); if (f) footer(f);
    if (saved) showBar();
    paint(); GY.track("view"); laterGA();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
