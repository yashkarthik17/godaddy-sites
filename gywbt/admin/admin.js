/* The portal works without this file. It adds the chart read-out, and the editor's tabs, buttons, live preview and safety copy. */
(function () {
  "use strict";
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function all(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }

  /* ---- chart: the nearest day follows the pointer, a finger or the arrow keys; the numbers come from the table below it ---- */
  var plot = document.querySelector(".chart__plot"), table = document.querySelector(".days[data-top]");
  if (plot && table) {
    var rows = all("tbody tr", table).map(function (r) { return [r.cells[0].textContent, r.cells[1].textContent]; });
    var top = +table.getAttribute("data-top"), hair = el("i", "hair"), dot = el("i", "dot"), tip = el("div", "tip"), num = el("b"), day = el("span"), at = rows.length - 1;
    tip.appendChild(num); tip.appendChild(day); [hair, dot, tip].forEach(function (n) { n.hidden = true; plot.appendChild(n); });
    var show = function (i) {
      at = Math.max(0, Math.min(rows.length - 1, i));
      var x = rows.length > 1 ? at / (rows.length - 1) * 100 : 0, y = 100 - rows[at][1].replace(/\D/g, "") / top * 100;
      hair.style.left = dot.style.left = x + "%"; dot.style.top = y + "%";
      num.textContent = rows[at][1]; day.textContent = rows[at][0];
      hair.hidden = dot.hidden = tip.hidden = false;
      tip.style.left = x > 50 ? "auto" : "calc(" + x + "% + 12px)"; tip.style.right = x > 50 ? "calc(" + (100 - x) + "% + 12px)" : "auto";
      plot.setAttribute("aria-valuenow", at); plot.setAttribute("aria-valuetext", rows[at][0] + ": " + rows[at][1]);
    };
    var hide = function () { hair.hidden = dot.hidden = tip.hidden = true; };
    plot.tabIndex = 0; plot.setAttribute("role", "slider"); plot.setAttribute("aria-valuemin", 0); plot.setAttribute("aria-valuemax", rows.length - 1);
    plot.setAttribute("aria-label", plot.querySelector("svg").getAttribute("aria-label") + " Use the arrow keys to read one day at a time.");
    plot.setAttribute("aria-valuenow", at); plot.setAttribute("aria-valuetext", rows[at][0] + ": " + rows[at][1]);
    var point = function (e) { var b = plot.getBoundingClientRect(); show(Math.round((e.clientX - b.left) / b.width * (rows.length - 1))); };
    plot.addEventListener("pointermove", point); plot.addEventListener("pointerdown", point); plot.addEventListener("pointerleave", hide);
    plot.addEventListener("focus", function () { show(at); }); plot.addEventListener("blur", hide);
    plot.addEventListener("keydown", function (e) {
      var to = { ArrowLeft: at - 1, ArrowRight: at + 1, ArrowDown: at - 1, ArrowUp: at + 1, Home: 0, End: rows.length - 1 }[e.key];
      if (to == null) return; e.preventDefault(); show(to);
    });
  }

  /* ---- the editor for Privacy and Terms ---- */
  // A copy of what is typed stays in this tab until the server has taken it.
  try {
    if (document.body.classList.contains("in") && !document.querySelector(".say--bad[role=alert]") && sessionStorage.getItem("gy-sent")) { sessionStorage.removeItem(sessionStorage.getItem("gy-sent")); }
    if (document.body.classList.contains("in")) sessionStorage.removeItem("gy-sent");
  } catch (e) {}
  var ed = document.getElementById("editor"); if (!ed) return;
  var secs = all(".lang", ed), dirty = false, leaving = false, KEY = "gy-edit-" + ed.getAttribute("data-doc");
  function put(k, v) { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) {} }
  function texts() { return { en: ed.elements.en.value, es: ed.elements.es.value }; }

  var tabs = el("div", "tabs"); tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Language");
  secs.forEach(function (s, i) {
    var b = el("button", "", s.querySelector("h2").textContent); b.type = "button"; b.setAttribute("aria-pressed", i === 0);
    b.onclick = function () { secs.forEach(function (x, j) { x.hidden = j !== i; tabs.children[j].setAttribute("aria-pressed", j === i); }); };
    tabs.appendChild(b); s.hidden = i > 0; s.querySelector("h2").hidden = true;
  });
  ed.insertBefore(tabs, secs[0]);

  secs.forEach(function (s) {
    var ta = s.querySelector("textarea"), out = s.querySelector(".page"), warn = s.querySelector(".two .say"), box = s.querySelector(".tools"), timer = 0, turn = 0;
    function changed() { dirty = true; put(KEY, JSON.stringify(texts())); clearTimeout(timer); timer = setTimeout(draw, 500); }
    function draw() {
      var d = new FormData(), mine = ++turn;
      d.set("do", "preview"); d.set("token", ed.elements.token.value); d.set("doc", ed.getAttribute("data-doc")); d.set("lang", s.getAttribute("data-lang")); d.set("text", ta.value);
      fetch("./", { method: "POST", body: d }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (r) {
        if (mine !== turn) return;
        out.innerHTML = r.html;      // made by _legal.php, which lets no typed tag through
        warn.hidden = !r.bad.length; if (r.bad.length) warn.textContent = "Not a safe link, so only its words are shown: " + r.bad.join(", ");
      }).catch(function (code) {
        if (mine !== turn) return;
        warn.hidden = false; warn.textContent = code === 403 ? "You have been signed out. Sign in again and reopen this page: your text is kept in this browser tab." : "The preview could not be loaded. Your text is still here.";
      });
    }
    function wrap(fn) { return function () { var a = ta.selectionStart, b = ta.selectionEnd, r = fn(ta.value.slice(a, b)); ta.setRangeText(r, a, b, "select"); ta.focus(); changed(); }; }
    function lines(mark, word) { return wrap(function (t) { return (t || word).split("\n").map(function (l) { return l ? mark + l : l; }).join("\n"); }); }
    [["Heading", lines("## ", "Heading")], ["Bold", wrap(function (t) { return "**" + (t || "words") + "**"; })], ["List", lines("- ", "Item")], ["Link", wrap(function (t) { return "[" + (t || "words") + "](https://)"; })]].forEach(function (x) {
      var b = el("button", "", x[0]); b.type = "button"; b.onclick = x[1]; box.appendChild(b);
    });
    box.hidden = false;
    ta.addEventListener("input", changed); s._draw = draw;
    out.addEventListener("click", function (e) { if (e.target.closest("a")) e.preventDefault(); });
  });

  // Text typed before an unexpected sign-out is offered back.
  var kept = null; try { kept = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
  var now = texts();
  if (kept && (kept.en !== now.en || kept.es !== now.es)) {
    var ask = el("p", "say", "This tab still has text you typed and did not save. "), yes = el("button", "quiet", "Put it back"), no = el("button", "quiet", "Forget it");
    yes.type = no.type = "button";
    yes.onclick = function () { ed.elements.en.value = kept.en; ed.elements.es.value = kept.es; dirty = true; ask.remove(); secs.forEach(function (s) { s._draw(); }); };
    no.onclick = function () { put(KEY); ask.remove(); };
    ask.appendChild(yes); ask.appendChild(document.createTextNode(" ")); ask.appendChild(no); ed.parentNode.insertBefore(ask, ed);
  } else put(KEY);
  ed.addEventListener("submit", function () { leaving = true; put("gy-sent", KEY); });
  window.addEventListener("beforeunload", function (e) { if (dirty && !leaving) { e.preventDefault(); e.returnValue = ""; } });
})();
