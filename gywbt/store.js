/* store.js - the shelves, the product page and the cart. Needs site.js (GY) loaded before it.
   Products come from api/catalog.json; whether anything can be paid for comes from api/checkout.php?status.
   Hooks: [data-shelf="supplies"] is filled with that category; [data-p="starry-plush"] has its [data-f=name|text|price|pic|buy] filled;
          #product and #cart are the two pages; [data-when="closed"] shows only until the store opens, [data-when="open"] only after.
   The cart is [{id, opt, qty}] in localStorage "gy-cart": no personal details, and it stays on this device. */
(function () {
  "use strict";
  var ROOT = new URL(".", document.currentScript.src).href, GY = window.GY, ES = GY.es, L = ES ? "es" : "en", KEY = "gy-cart";
  var cat = null, byId = {}, MAX = 10, open = false, cart = [];
  function t(en, es) { return ES ? es : en; }
  function $(s, c) { return (c || document).querySelector(s); }
  function all(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function put(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function href(p) { return ROOT + p + (ES ? (p.indexOf("?") >= 0 ? "&" : "?") + "lang=es" : ""); }
  function page(p) { return href("product.html?id=" + p.id); }
  function money(c) { return "$" + (c % 100 ? (c / 100).toFixed(2) : c / 100); }
  function price(p) { return p.price ? money(p.price) : t("Free", "Gratis"); }
  function optName(p, id, lang) { var o = p.options.filter(function (x) { return x.id === id; })[0]; return o ? o[lang || L] : ""; }
  function full(p, line) { return p.name[L] + (line.opt ? " (" + optName(p, line.opt) + ")" : ""); }

  /* ---- the cart ---- */
  function tidy(raw) {      // anything unexpected in storage is dropped rather than trusted
    var out = [];
    (Array.isArray(raw) ? raw : []).slice(0, 40).forEach(function (l) {
      if (!l || typeof l.id !== "string" || !/^[a-z0-9-]{1,40}$/.test(l.id)) return;
      var q = Math.floor(Number(l.qty)), o = typeof l.opt === "string" ? l.opt : "";
      if (!(q >= 1)) return;
      if (cat) {
        var p = byId[l.id];
        if (!p || p.status === "free" || (p.options.length ? !optName(p, o) : o)) return;
      }
      var same = out.filter(function (x) { return x.id === l.id && x.opt === o; })[0];
      if (same) same.qty = Math.min(MAX, same.qty + q); else out.push({ id: l.id, opt: o, qty: Math.min(MAX, q) });
    });
    return out;
  }
  function read() { try { cart = tidy(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) { cart = tidy(cart); } }
  function write() {
    var ok = true;
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { ok = false; }
    pill(); return ok;
  }
  function count() { return cart.reduce(function (n, l) { return n + l.qty; }, 0); }
  function subtotal() { return cart.reduce(function (n, l) { return n + byId[l.id].price * l.qty; }, 0); }
  function add(p, opt, qty) {
    read();
    var l = cart.filter(function (x) { return x.id === p.id && x.opt === (opt || ""); })[0], was = l ? l.qty : 0;
    if (l) l.qty = Math.min(MAX, l.qty + qty); else { l = { id: p.id, opt: opt || "", qty: Math.min(MAX, qty) }; cart.push(l); }
    var kept = write();
    GY.track("cart_add", p.name.en);
    say(!kept ? t("Your browser is blocking storage, so the cart will be empty on the next page.", "Tu navegador bloquea el almacenamiento, así que el carrito estará vacío en la próxima página.")
      : l.qty === was ? t("That is the most you can add: ", "Es el máximo que puedes agregar: ") + MAX + "."
      : t("In your cart: ", "En tu carrito: ") + full(p, l) + (l.qty > 1 ? " x " + l.qty : "") + ".");
  }

  /* ---- the floating cart button and its message ---- */
  var btn = null, note = null, timer = 0;
  function pill() {
    if (!btn) return;
    var n = count();
    $("b", btn).textContent = n; btn.classList.toggle("is-empty", !n);
    btn.setAttribute("aria-label", t("Cart, ", "Carrito, ") + n + (n === 1 ? t(" item", " producto") : t(" items", " productos")));
  }
  function buildPill() {
    note = el("p", "cartsay" + ($("#cart") ? " cartsay--cart" : "")); note.setAttribute("role", "status"); document.body.appendChild(note);
    if ($("#cart")) return;
    btn = el("a", "cartbtn"); btn.href = href("cart.html");
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4h2.6l2.2 10.5h10.4L20 7.5H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/></svg><b></b>';
    document.body.appendChild(btn); pill();
  }
  function say(text) {
    note.textContent = text; note.classList.add("is-on");
    clearTimeout(timer); timer = setTimeout(function () { note.classList.remove("is-on"); note.textContent = ""; }, 4500);
  }

  /* ---- pictures: artwork from the site, or a drawn panel where nothing on the site shows the product ---- */
  var ART = {
    candle: '<svg viewBox="0 0 400 300"><ellipse cx="200" cy="262" rx="92" ry="13" fill="#1D2B50" opacity=".16"/><circle cx="200" cy="78" r="58" fill="#fff" opacity=".45"/><path d="M200 34c20 24 28 36 28 50a28 28 0 0 1-56 0c0-14 8-26 28-50z" fill="#F0702E"/><path d="M200 62c10 12 14 18 14 26a14 14 0 0 1-28 0c0-8 4-14 14-26z" fill="#FFE9A8"/><path d="M200 108v18" stroke="#1D2B50" stroke-width="5" stroke-linecap="round"/><rect x="168" y="124" width="64" height="138" rx="12" fill="#FFF9EE"/><path d="M168 170l64-34v28l-64 34zM168 226l64-34v28l-64 34z" fill="#E84A9B"/></svg>',
    box: '<svg viewBox="0 0 400 300"><ellipse cx="200" cy="266" rx="128" ry="13" fill="#1D2B50" opacity=".2"/><rect x="98" y="134" width="204" height="130" rx="12" fill="#FFF9EE"/><rect x="82" y="102" width="236" height="48" rx="12" fill="#FFC93C"/><path d="M182 102h36v162h-36z" fill="#1D2B50"/><path d="M200 102c-16-44-78-58-80-26-1 22 44 28 80 26zM200 102c16-44 78-58 80-26 1 22-44 28-80 26z" fill="none" stroke="#1D2B50" stroke-width="15" stroke-linejoin="round"/></svg>',
    tee: '<svg viewBox="0 0 400 300"><path d="M152 46 82 80l22 62 30-12v128h132V130l30 12 22-62-70-34c-10 24-26 32-48 32s-38-8-48-32z" fill="#FFF9EE" stroke="#1D2B50" stroke-width="6" stroke-linejoin="round"/><path d="M152 46c10 24 26 32 48 32s38-8 48-32" fill="none" stroke="#E84A9B" stroke-width="10" stroke-linecap="round"/></svg>',
    vinyl: '<svg viewBox="0 0 400 300"><circle cx="200" cy="150" r="122" fill="#17131F"/><g fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2"><circle cx="200" cy="150" r="108"/><circle cx="200" cy="150" r="94"/><circle cx="200" cy="150" r="80"/><circle cx="200" cy="150" r="66"/></g><circle cx="200" cy="150" r="46" fill="#F2BC36"/><path d="M200 116l9 20 22 2-17 14 6 21-20-12-20 12 6-21-17-14 22-2z" fill="#FFF9EE"/><circle cx="200" cy="150" r="5" fill="#17131F"/></svg>',
    starry: ["starry"], cards: ["ruby", "sapphire", "emerald"], stickers: ["garnet", "turquoise", "starry", "topaz", "amethyst"]
  };
  function pic(p, now) {
    var im = p.image, box = el("div", "pic"), i;
    if (im.src) {
      i = el("img"); i.width = im.w; i.height = im.h; i.alt = im.alt[L]; i.style.objectPosition = im.pos;
      if (!now) i.loading = "lazy";
      i.src = ROOT + im.src; box.appendChild(i); return box;
    }
    box.className = "pic pic--" + im.art; box.style.setProperty("--acc", im.acc);
    box.setAttribute("role", "img"); box.setAttribute("aria-label", im.alt[L]);
    if (typeof ART[im.art] === "string") box.innerHTML = ART[im.art];
    else ART[im.art].forEach(function (n) {
      var s = el("span"); i = el("img"); i.width = i.height = 900; i.alt = ""; if (!now) i.loading = "lazy";
      i.src = ROOT + "assets/characters/" + n + ".webp?v=1"; s.appendChild(i); box.appendChild(s);
    });
    return box;
  }

  /* ---- buttons ---- */
  function button(cls, text, fn) { var b = el("button", "gy-btn " + cls, text); b.type = "button"; if (fn) b.onclick = fn; return b; }
  function notify(p, cls, text) {
    var b = button(cls, text || t("Notify me", "Avísame"));
    b.setAttribute("data-notify", p.name.en); b.setAttribute("data-list", "store"); b.setAttribute("data-label", p.name[L]); return b;
  }
  function go(cls, text, url) { var a = el("a", "gy-btn " + cls, text); a.href = url; return a; }
  function quick(p, cls) {      // the one-tap button on a shelf
    var b;
    if (p.status === "free") b = go(cls, t("Make one", "Haz una"), href(p.link));
    else if (open && p.status !== "on") b = notify(p, cls);
    else if (p.options.length) b = go(cls, t("Choose a size", "Elige talla"), page(p));
    else b = button(cls, t("Add to cart", "Agregar al carrito"), function () { add(p, "", 1); });
    b.setAttribute("aria-label", b.textContent + ": " + p.name[L]);
    return b;
  }
  function card(p, level) {
    var c = el("article", "card"), body = el("div", "card__body"), h = el(level || "h3"), a = el("a", "", p.name[L]), row = el("div", "card__row");
    a.href = page(p); put(h, a);
    put(row, el("span", "price", price(p)), quick(p, "gy-btn--navy"));
    put(body, h, el("p", "", p.description[L]), row);
    return put(c, pic(p), body);
  }
  function stepper(label, qty, fn) {
    var g = el("div", "step"), less = el("button", "", "\u2212"), i = el("input"), more = el("button", "", "+");
    g.setAttribute("role", "group"); g.setAttribute("aria-label", label);
    less.type = more.type = "button"; less.setAttribute("aria-label", t("One less", "Uno menos")); more.setAttribute("aria-label", t("One more", "Uno más"));
    i.type = "text"; i.inputMode = "numeric"; i.maxLength = 2; i.autocomplete = "off"; i.setAttribute("aria-label", label);
    function set(n, quiet) {
      n = Math.max(1, Math.min(MAX, Math.floor(Number(n)) || 1)); qty = n; i.value = n;
      less.setAttribute("aria-disabled", n <= 1); more.setAttribute("aria-disabled", n >= MAX);      // not "disabled", which would drop keyboard focus
      if (!quiet && fn) fn(n);
    }
    less.onclick = function () { if (qty > 1) set(qty - 1); }; more.onclick = function () { if (qty < MAX) set(qty + 1); };
    i.onchange = function () { set(i.value); }; i.onfocus = function () { i.select(); };
    set(qty, true); put(g, less, i, more);
    g.value = function () { set(i.value, true); return qty; };
    return g;
  }

  /* ---- store.html ---- */
  function drawStore() {
    all("[data-shelf]").forEach(function (g) {
      g.textContent = ""; cat.products.forEach(function (p) { if (p.category === g.getAttribute("data-shelf")) g.appendChild(card(p)); });
    });
    all("[data-p]").forEach(function (b) {
      var p = byId[b.getAttribute("data-p")]; if (!p) { b.hidden = true; return; }
      all("[data-f]", b).forEach(function (n) {
        var f = n.getAttribute("data-f"); n.textContent = "";
        if (f === "name") { var a = el("a", "", p.name[L]); a.href = page(p); n.appendChild(a); }
        else if (f === "text") n.textContent = p.description[L];
        else if (f === "price") n.textContent = price(p);
        else if (f === "pic") n.appendChild(pic(p));
        else n.appendChild(quick(p, n.getAttribute("data-cls") || ""));
      });
    });
  }

  /* ---- product.html ---- */
  function meta(sel, attr, value) { var m = $(sel); if (m) m.setAttribute(attr, value); }
  function drawProduct() {
    var box = $("#product"), p = byId[new URLSearchParams(location.search).get("id")], more = $("#more");
    box.textContent = ""; box.removeAttribute("aria-busy");
    if (!p) {
      document.title = t("Not on the shelf", "No está en el estante") + " | Glad You Were Born Today";
      var m = el("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m);
      box.className = "panel panel--msg";
      put(box, el("h1", "", t("That one is not on the shelf.", "Ese no está en el estante.")),
        el("p", "", t("The link may be old or missing a letter. Everything we have is in the store.", "Puede que el enlace sea viejo o le falte una letra. Todo lo que tenemos está en la tienda.")),
        put(el("div", "gy-row"), go("", t("See the whole store", "Ver toda la tienda"), href("store.html"))));
      $("#song-band").hidden = true;
    } else {
      document.title = p.name[L] + " | " + t("Party Store", "Tienda de fiestas") + " | Glad You Were Born Today";
      meta('meta[name="description"]', "content", p.name[L] + ", " + price(p) + ". " + p.description[L]);
      if (!$('link[rel="canonical"]')) { var c = el("link"); c.rel = "canonical"; c.href = "https://gywbt.com/product.html?id=" + p.id; document.head.appendChild(c); }
      var left = put(el("figure"), pic(p, true), el("figcaption", "", t("Illustration, not a photo of the product.", "Ilustración, no una foto del producto.")));
      var f = el("form", "buy"), step = null;
      put(f, el("h1", "", p.name[L]), el("p", "price", price(p)), el("p", "", p.description[L]));
      if (p.status === "free") {
        put(f, el("p", "", t("The Card Studio is open now. Put their name on a card and download it.", "El Estudio de Tarjetas ya está abierto. Ponle su nombre a una tarjeta y descárgala.")),
          put(el("div", "gy-row"), go("", t("Open the Card Studio", "Abrir el Estudio de Tarjetas"), href(p.link))));
      } else if (open && p.status !== "on") {
        put(f, el("p", "buy__soon", t("Not on sale yet.", "Todavía no está a la venta.")), put(el("div", "gy-row"), notify(p, "", t("Tell me when it's ready", "Avísame cuando esté"))));
      } else {
        if (p.options.length) {
          var fs = el("fieldset"); put(fs, el("legend", "", t("Size", "Talla")));
          p.options.forEach(function (o) { var l = el("label"), r = el("input"); r.type = "radio"; r.name = "opt"; r.value = o.id; r.required = true; put(l, r, el("span", "", o[L])); fs.appendChild(l); });
          put(f, fs, el("p", "buy__fine", t("Exact sizes are not set yet.", "Las tallas exactas aún no están definidas.")));
        }
        step = stepper(t("How many", "Cantidad"), 1);
        put(f, put(el("div", "buy__row"), step, el("button", "gy-btn", t("Add to cart", "Agregar al carrito"))));
        if (!open) put(f, el("p", "buy__soon", t("Opening soon: reserve now, pay later.", "Abrimos pronto: reserva ahora, paga después.")));
        put(f, put(el("div", "buy__more"), notify(p, "gy-btn--ghost")));
      }
      f.addEventListener("submit", function (e) { e.preventDefault(); var o = $("input[name=opt]:checked", f); add(p, o ? o.value : "", step.value()); });
      if (p.details[L].length) {
        var ul = el("ul"); p.details[L].forEach(function (d) { ul.appendChild(el("li", "", d)); });
        put(f, el("h2", "", t("What we can tell you", "Lo que podemos contarte")), ul);
      }
      box.className = "panel product"; put(box, left, f);
    }
    var rest = cat.products.filter(function (x) { return x !== p; });
    rest.sort(function (a, b) { return p ? (b.category === p.category) - (a.category === p.category) : 0; });
    var g = $("[data-related]"); g.textContent = ""; rest.slice(0, 4).forEach(function (x) { g.appendChild(card(x)); });
    more.hidden = false;
  }

  /* ---- cart.html ---- */
  function drawCart() {
    var list = $("#lines"), form = $("#reserve form.gy-form"), had = cart.length;
    $("#cart").removeAttribute("aria-busy");
    $("#cart-empty").hidden = !!had; $("#cart-full").hidden = !had;
    if (!had) { list.textContent = ""; return; }
    list.textContent = "";
    cart.forEach(function (l) {
      var p = byId[l.id], li = el("li", "line"), a = el("a", "", p.name[L]), info = el("div", "line__info"), sum = el("b", "line__sum");
      a.href = page(p);
      function total() { sum.textContent = money(p.price * l.qty); }
      var step = stepper(t("How many: ", "Cantidad: ") + full(p, l), l.qty, function (n) { l.qty = n; write(); total(); totals(true); });
      var rm = el("button", "line__rm", t("Remove", "Quitar")); rm.type = "button"; rm.setAttribute("aria-label", t("Remove: ", "Quitar: ") + full(p, l));
      rm.onclick = function () {
        var at = cart.indexOf(l); cart.splice(at, 1); write(); drawCart(); totals(true);
        say(t("Removed: ", "Quitado: ") + full(p, l) + ".");
        (all(".line__rm")[Math.min(at, cart.length - 1)] || $("#cart h1")).focus();
      };
      put(info, a, l.opt ? el("span", "", t("Size: ", "Talla: ") + optName(p, l.opt)) : null, el("span", "", money(p.price) + t(" each", " cada uno")),
        open && p.status !== "on" ? el("strong", "", t("Not on sale yet. Remove it to pay for the rest.", "Todavía no está a la venta. Quítalo para pagar lo demás.")) : null);
      total(); put(list, put(li, pic(p, true), info, step, sum, rm));
    });
    totals(false);
    if (form) form.hidden = false;
  }
  function totals(changed) {
    var form = $("#reserve form.gy-form"), sum = subtotal();
    $("#subtotal").textContent = money(sum);
    if (form) {      // the sign-up file keeps 80 characters of "item" and 1500 of "message", in English for the person reading it
      form.setAttribute("data-item", ("Cart " + money(sum) + ": " + cart.map(function (l) { return l.qty + " " + byId[l.id].name.en; }).join("; ")).slice(0, 80));
      form.elements.message.value = "Cart, not paid: " + cart.map(function (l) {
        var p = byId[l.id]; return l.qty + " x " + p.name.en + (l.opt ? " (" + optName(p, l.opt, "en") + ")" : "") + " at " + money(p.price);
      }).join("; ") + ". Subtotal " + money(sum) + ".";
    } else if (changed) $("#again").hidden = GY.age() !== "adult";
    if ($("#pay-btn")) $("#pay-btn").disabled = cart.some(function (l) { return byId[l.id].status !== "on"; });
  }

  // The year question comes before payment too: this site is used by children.
  var pay = $("#pay");
  function kid() { pay.textContent = ""; var m = el("p", "gy-ok", t("Thanks! Ask a grown-up to do this part with you.", "¡Gracias! Pídele a un adulto que haga esta parte contigo.")); m.tabIndex = -1; pay.appendChild(m); return m; }
  function readyPay() {
    var year = $("#pay-year");
    if (GY.age() === "kid") { kid(); return; }
    if (GY.age() === "adult") { year.hidden = true; $("input", year).required = false; }
    $("input", year).max = new Date().getFullYear();
    pay.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!year.hidden) GY.age($("input", year).value);
      if (GY.age() !== "adult") { kid().focus(); return; }
      var b = $("#pay-btn"), err = $("#pay-err"); b.disabled = true; err.textContent = "";
      GY.track("checkout_start");
      fetch(ROOT + "api/checkout.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: cart, lang: L }) })
        .then(function (r) { return r.json(); }).then(function (r) {
          if (r.ok && /^https:\/\//.test(r.url)) { location.href = r.url; return; }
          b.disabled = false; var p = byId[r.id], n = p ? p.name[L] : "";
          err.textContent = r.error === "closed" ? t("The store is not open right now. Your cart is safe and nothing was charged.", "La tienda no está abierta en este momento. Tu carrito está a salvo y no se cobró nada.")
            : r.error === "unavailable" ? n + t(" is not on sale right now. Remove it to pay for the rest.", " no está a la venta en este momento. Quítalo para pagar lo demás.")
            : r.error === "quantity" ? t("Please check how many you want of: ", "Revisa la cantidad de: ") + n
            : r.error === "busy" ? t("Too many tries in a row. Please wait a while and try again.", "Demasiados intentos seguidos. Espera un rato e inténtalo de nuevo.")
            : r.error === "cart" ? t("Something in the cart has changed. Reload the page and try again.", "Algo en el carrito cambió. Recarga la página e inténtalo de nuevo.")
            : FAIL;
        }).catch(function () { b.disabled = false; err.textContent = FAIL; });
    });
    window.addEventListener("pageshow", function (e) { if (e.persisted && $("#pay-btn")) $("#pay-btn").disabled = false; });      // back from Stripe
  }
  var FAIL = t("We could not open the payment page. Nothing was charged. Please try again in a minute.", "No pudimos abrir la página de pago. No se cobró nada. Inténtalo de nuevo en un minuto.");

  /* ---- start ---- */
  function draw() {
    all("[data-when]").forEach(function (n) { n.hidden = (n.getAttribute("data-when") === "open") !== open; });
    document.documentElement.classList.toggle("store-open", open);
    if ($("[data-shelf]")) drawStore();
    if ($("#product")) drawProduct();
    if ($("#cart")) drawCart();
  }
  function json(u) { return fetch(ROOT + u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function load() {
    var status = json("api/checkout.php?status").then(function (s) { return s.open === true; }, function () { return false; });      // no answer means closed
    Promise.all([json("api/catalog.json"), status]).then(function (r) {
      cat = r[0]; open = r[1]; MAX = cat.max_qty; cat.products.forEach(function (p) { byId[p.id] = p; });
      read(); pill(); draw(); if (pay) readyPay();
    }).catch(function () {
      all("[data-load]").forEach(function (b) {
        b.textContent = ""; b.removeAttribute("aria-busy");
        put(b, el("p", "", t("The shelves did not load. ", "Los estantes no cargaron. ")), button("gy-btn--navy", t("Try again", "Intentar de nuevo"), function () { location.reload(); }));
      });
      all("[data-p]").forEach(function (b) { b.hidden = true; });
    });
  }
  read();
  if ($("#thanks")) {      // Stripe adds the session id when a payment is finished; without it there is no order to thank for
    var paid = /[?&]session_id=cs_\w+/.test(location.search);
    $("#thanks").hidden = !paid; $("#no-order").hidden = paid;
    if (paid) { cart = []; write(); }
    return;
  }
  buildPill(); load();
  window.addEventListener("storage", function (e) { if (e.key !== KEY && e.key !== null) return; if (!cat) return; read(); pill(); if ($("#cart")) { drawCart(); totals(true); } });
  window.addEventListener("pageshow", function (e) { if (e.persisted && cat) { read(); pill(); if ($("#cart")) drawCart(); } });
})();
