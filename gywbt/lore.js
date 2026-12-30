/* lore.js - folds for the long story pages (legend, handbook, files, crashpad).
   <details class="fold"> is closed on phones and open on wider screens; data-open
   keeps one open on phones too. A link to a #section opens the fold it needs. */
(function () {
  var css = [
    ".fold>summary{display:flex;align-items:center;gap:10px;min-height:48px;cursor:pointer;list-style:none;}",
    ".fold>summary::-webkit-details-marker{display:none;}",
    ".fold>summary::after{content:'+';flex:none;margin-left:auto;font:700 1.6rem/1 'Baloo 2',ui-rounded,system-ui,sans-serif;}",
    ".fold[open]>summary::after{content:'\\2212';}",
    ".fold>summary:focus-visible{outline:3px solid currentColor;outline-offset:2px;border-radius:12px;}",
    ".fold--btn>summary{justify-content:center;margin:14px 0 0;padding:8px 20px;border:2px solid currentColor;border-radius:999px;font:800 1.02rem/1.2 'Baloo 2',ui-rounded,system-ui,sans-serif;}",
    ".fold--btn>summary::after{margin-left:4px;}",
    ".fold--btn[open]>summary{margin-bottom:18px;}",
    /* wide screens read as before: everything open, no controls */
    ".lore-wide .fold>summary::after{display:none;}",
    ".lore-wide .fold>summary{min-height:0;cursor:auto;}",
    ".lore-wide .fold--btn>summary{display:none;}"
  ].join("");
  var st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  var wide = window.matchMedia("(min-width:701px)"), root = document.documentElement;
  function all(selector) { Array.prototype.forEach.call(document.querySelectorAll(selector), function (d) { d.open = true; }); }
  function fit() {
    root.classList.toggle("lore-wide", wide.matches);
    all(wide.matches ? "details.fold" : "details.fold[data-open]");
  }
  fit();
  if (wide.addEventListener) wide.addEventListener("change", fit);
  window.addEventListener("beforeprint", function () { all("details.fold"); });

  // On a wide screen the summaries are not controls.
  document.addEventListener("click", function (e) {
    if (wide.matches && e.target.closest && e.target.closest(".fold>summary") && !e.target.closest("a")) e.preventDefault();
  });

  function reveal() {
    var el = location.hash && document.getElementById(location.hash.slice(1));
    if (!el) return;
    for (var p = el; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true;
    var own = el.matches(".ch,.file,.room,.step,.rule,.sheet--gloss") && el.querySelector("details.fold");
    if (own) own.open = true;
    el.scrollIntoView();
  }
  window.addEventListener("hashchange", reveal);
  // tapping the same link again fires no hashchange
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) setTimeout(reveal, 0);
  });
  reveal();
  window.addEventListener("load", reveal);
})();
