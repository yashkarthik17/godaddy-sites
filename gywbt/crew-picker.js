/* crew-picker.js - the twelve Crashers, one source for every page that shows them.
   Load at the end of <body>, with crew-picker.css in <head>:
     <div class="crew-picker" data-tone="kids|night" data-heading="h2"></div>   "Which Crasher is yours?" month picker
     <ul class="crew-list" data-tone="kids|night"></ul>                         the twelve, in month order
   data-tone "kids" shows each Crasher's personality, "night" their job on the crew.
   The choice lives only in the address (?month=7). data-hash="month" adds that #section, for a
   picker further down a page, so a shared link opens on it.
   English / Spanish by ?lang=es. */
(function () {
  "use strict";
  var ES = /[?&]lang=es/.test(location.search), L = ES ? 1 : 0;
  var ROOT = new URL(".", document.currentScript.src).href;
  function t(en, es) { return ES ? es : en; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  // a Crasher's file lives on world.html; on that page itself it is a plain #anchor
  function file(id) { return document.getElementById(id) ? "#" + id : href("world.html", id); }
  function href(page, hash) { return ROOT + page + (ES ? (page.indexOf("?") >= 0 ? "&" : "?") + "lang=es" : "") + (hash ? "#" + hash : ""); }

  var MONTHS = t("January February March April May June July August September October November December",
    "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre").split(" ");
  // name, birthstone colour, [looks en, es], [personality en, es], [job en, es]
  var CREW = [
    ["Garnet", "#9B2242", ["the orange zigzag Crasher with garnet eyes", "el Crasher naranja de zigzag con ojos de granate"],
      ["First through the door every year, even in the snow.", "El primero en cruzar la puerta cada año, hasta con nieve."],
      ["Door-crash lead. Handles arrivals. Has never once RSVP’d.", "Líder de la entrada. Se encarga de las llegadas. Jamás ha confirmado asistencia."]],
    ["Amethyst", "#7B5EA7", ["the blue diamond-pattern Crasher with amethyst eyes", "el Crasher azul de rombos con ojos de amatista"],
      ["Soft heart. Loudest confetti cannon.", "Corazón blandito. El cañón de confeti más ruidoso."],
      ["Heart of the crew. Personally assigned to every shy guest.", "El corazón de la tripulación. Cada invitado tímido queda personalmente a su cargo."]],
    ["Aquamarine", "#3AC5C9", ["the green paint-splatter Crasher with aquamarine eyes", "el Crasher verde de salpicaduras de pintura con ojos de aguamarina"],
      ["Looks loud, hugs quiet.", "Se ve ruidoso, abraza calladito."],
      ["Décor splash zone. Looks loud, hugs quiet.", "Zona de salpicaduras decorativas. Se ve ruidoso, abraza calladito."]],
    ["Diamond", "#A7D8E8", ["the candy-stripe Crasher with diamond eyes", "el Crasher de rayas de caramelo con ojos de diamante"],
      ["The sharpest sparkle in any room.", "El brillo más filoso de cualquier salón."],
      ["Table styling and sparkle logistics. Nothing leaves un-shined.", "Estilismo de mesas y logística de brillo. Nada se queda sin brillar."]],
    ["Emerald", "#2FAE66", ["the orange checkered Crasher with emerald eyes", "el Crasher naranja a cuadros con ojos de esmeralda"],
      ["Turns any floor into a dance floor.", "Convierte cualquier piso en pista de baile."],
      ["Dance floor operations. Has never been off-beat.", "Operaciones de pista de baile. Jamás ha perdido el ritmo."]],
    ["Alexandrite", "#8A4FD0", ["the yellow and blue wavy Crasher with alexandrite eyes", "el Crasher ondulado amarillo y azul con ojos de alejandrita"],
      ["Kicks off summer LOUD.", "Arranca el verano A TODO VOLUMEN."],
      ["Grand finales and send-offs. Closes every party out loud.", "Grandes finales y despedidas. Cierra cada fiesta a todo volumen."]],
    ["Ruby", "#E0244B", ["the red polka-dot Crasher with ruby eyes", "el Crasher rojo de lunares con ojos de rubí"],
      ["Brings the fireworks. Is the fireworks.", "Trae los fuegos artificiales. Son los fuegos artificiales."],
      ["Big moments: candles, countdowns, confetti storms.", "Los grandes momentos: velas, cuentas regresivas, tormentas de confeti."]],
    ["Peridot", "#9FC131", ["the lime flower Crasher with peridot eyes", "el Crasher verde lima con flor y ojos de peridoto"],
      ["Sunlight in a hoodie.", "Rayo de sol con sudadera."],
      ["Keeps the little guests, and the grandmas, smiling.", "Mantiene sonriendo a los invitados pequeños, y a las abuelas."]],
    ["Sapphire", "#2A4FB0", ["the blue star-pattern Crasher with sapphire eyes", "el Crasher azul con patrón de estrellas y ojos de zafiro"],
      ["Cool, deep, dependable. Knows every star by name.", "Tranquilo, profundo, confiable. Conoce cada estrella por su nombre."],
      ["Evening parties and lighting. Calm under cake pressure.", "Fiestas nocturnas e iluminación. Tranquilo bajo la presión del pastel."]],
    ["Opal", "#C77DBB", ["the rainbow brushstroke Crasher with opal eyes", "el Crasher de pinceladas arcoíris con ojos de ópalo"],
      ["Every color at once, all the time.", "Todos los colores a la vez, todo el tiempo."],
      ["Photo moments. Impossible to photograph badly.", "Momentos fotográficos. Imposible salir mal en una foto."]],
    ["Topaz", "#E8A13A", ["the confetti-sprinkle Crasher with topaz eyes", "el Crasher de chispas de confeti con ojos de topacio"],
      ["Warmth before the cold, with extra frosting.", "Calidez antes del frío, con extra de glaseado."],
      ["Cake service. Cocoa-season specialist.", "Servicio de pastel. Especialista en temporada de chocolate caliente."]],
    ["Turquoise", "#1FB8C4", ["the tiger-stripe Crasher with turquoise eyes", "el Crasher de rayas de tigre con ojos de turquesa"],
      ["Pounces on piñatas. Purrs at cake.", "Se lanza sobre las piñatas. Ronronea frente al pastel."],
      ["Games and organized chaos. Piñata results guaranteed.", "Juegos y caos organizado. Resultados de piñata garantizados."]]
  ].map(function (c, i) {
    return { n: i + 1, no: "No. " + (i < 9 ? "0" : "") + (i + 1), id: c[0].toLowerCase(), name: c[0], stone: c[1],
      alt: c[0] + ", " + c[2][L], kids: c[3][L], night: c[4][L],
      stoneOf: t(MONTHS[i] + "’s birthstone", "Piedra de " + MONTHS[i]) };
  });

  function photo(id, alt, lazy) {
    var p = el("span", "cp-pic" + (id === "starry" ? " cp-pic--starry" : "")), i = el("img");
    if (lazy) i.loading = "lazy";
    i.width = i.height = id === "starry" ? 900 : 480; i.alt = alt; i.src = ROOT + "assets/characters/" + id + ".webp";
    p.appendChild(i); return p;
  }
  function tone(box) { return box.getAttribute("data-tone") === "night" ? "night" : "kids"; }

  /* ---- the month picker ---- */
  document.querySelectorAll(".crew-picker").forEach(function (box) {
    var row = el("div", "cp-months"), card = el("div", "cp-card"), said = el("p", "cp-said"), H = box.getAttribute("data-heading") || "h2";
    row.setAttribute("role", "group"); row.setAttribute("aria-label", t("Birthday month", "Mes de cumpleaños"));
    said.setAttribute("role", "status");
    MONTHS.forEach(function (m, i) {
      var b = el("button", "", m.charAt(0).toUpperCase() + m.slice(1, 3));
      b.type = "button"; b.setAttribute("aria-label", m); b.setAttribute("aria-pressed", "false");
      b.onclick = function () { pick(i + 1); };
      row.appendChild(b);
    });
    box.appendChild(row); box.appendChild(card); box.appendChild(said);

    function show(c) {
      card.textContent = "";
      card.style.setProperty("--stone", c ? c.stone : "#E3BF52");
      var text = el("div", "cp-text"), acts = el("div", "cp-acts");
      card.appendChild(photo(c ? c.id : "starry", c ? c.alt : t("Starry, a golden star in a party hat, holding balloons and a gift", "Starry, una estrella dorada con gorro de fiesta, globos y un regalo")));
      text.appendChild(el("p", "cp-kick", c ? c.no + " · " + c.stoneOf : t("No. 00 · Every month", "No. 00 · Todos los meses")));
      text.appendChild(el(H, "", c ? t("You got " + c.name + ".", "Te tocó " + c.name + ".") : t("Tap your month.", "Toca tu mes.")));
      text.appendChild(el("p", "", c ? c[tone(box)] : t("Starry has the list, and one of the twelve is already on it for you.", "Starry tiene la lista, y uno de los doce ya está ahí por ti.")));
      card.appendChild(text);
      [].forEach.call(row.children, function (b, i) { b.setAttribute("aria-pressed", c && c.n === i + 1 ? "true" : "false"); });
      if (!c) return;
      function link(cls, label, to) { var a = el("a", cls, label); a.href = to; acts.appendChild(a); }
      function button(label, attrs) { var b = el("button", "cp-link", label); b.type = "button"; for (var k in attrs) b.setAttribute(k, attrs[k]); acts.appendChild(b); }
      link("gy-btn", t("Send " + c.name + "’s birthday card", "Envía la tarjeta de " + c.name), href("cards.html?month=" + c.n));
      link("gy-btn gy-btn--ghost", t("Meet " + c.name, "Conoce a " + c.name), file(c.id));
      button(t("Send the song", "Envía la canción"), { "data-send": c.name });
      button(t("Tell me when " + c.name + "’s plush lands", "Avísame cuando llegue el peluche de " + c.name), { "data-notify": c.name + " Plush", "data-list": "plush" });
      card.appendChild(acts);
    }
    function pick(n) {
      var c = CREW[n - 1], u = new URL(location.href);
      show(c);
      said.textContent = t("You got " + c.name + ". ", "Te tocó " + c.name + ". ") + c.no + ", " + c.stoneOf + ". " + c[tone(box)];
      u.searchParams.set("month", n);
      if (box.getAttribute("data-hash")) u.hash = box.getAttribute("data-hash");
      history.replaceState(history.state, "", u);
      card.scrollIntoView({ block: "nearest" });
      if (window.GY) GY.track("month_pick", c.name);
    }
    show(CREW[(/^(?:[1-9]|1[0-2])$/.exec(new URLSearchParams(location.search).get("month")) || [0])[0] - 1]);
  });

  /* ---- all twelve ---- */
  document.querySelectorAll(".crew-list").forEach(function (list) {
    CREW.forEach(function (c) {
      var li = el("li"), a = el("a"), text = el("span", "cp-text");
      a.href = file(c.id); a.style.setProperty("--stone", c.stone);
      a.appendChild(photo(c.id, c.alt, true));
      text.appendChild(el("b", "", c.name));
      text.appendChild(el("span", "cp-kick", c.no + " · " + c.stoneOf));
      text.appendChild(el("span", "cp-line", c[tone(list)]));
      a.appendChild(text); li.appendChild(a); list.appendChild(li);
    });
  });
})();
