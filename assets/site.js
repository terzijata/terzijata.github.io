/* дедсек shared script: language, theme, copy button.
   The HTML holds the Macedonian text (data-i18n="kN"); window.PAGE_T.en holds the English.
   Language order: ?lang=mk|en, saved choice, browser language (South Slavic -> mk, else en).
   Theme: saved choice in localStorage "theme" (shared with the WSR page); default dark. */
(function () {
  var root = document.documentElement;
  var els = document.querySelectorAll("[data-i18n]");
  var T = { mk: {}, en: (window.PAGE_T && window.PAGE_T.en) || {} };
  var titleEl = document.querySelector("title");
  var descEl = document.querySelector('meta[name="description"]');
  T.mk.docTitle = titleEl ? titleEl.textContent : "";
  T.mk.docDesc = descEl ? descEl.getAttribute("content") : "";
  for (var i = 0; i < els.length; i++) T.mk[els[i].getAttribute("data-i18n")] = els[i].innerHTML;
  var COPIED = { mk: "копирано ✓", en: "copied ✓" };

  function setLang(next, save) {
    if (!T[next]) next = "mk";
    var d = T[next];
    root.lang = next;
    if (d.docTitle) document.title = d.docTitle;
    if (descEl && d.docDesc) descEl.setAttribute("content", d.docDesc);
    for (var j = 0; j < els.length; j++) {
      var k = els[j].getAttribute("data-i18n");
      if (d[k] != null) els[j].innerHTML = d[k];
    }
    var g = document.querySelectorAll("[data-t]");
    for (var m = 0; m < g.length; m++) g[m].setAttribute("data-t", g[m].textContent);
    var b = document.querySelectorAll("[data-lang]");
    for (var n = 0; n < b.length; n++) b[n].setAttribute("aria-pressed", b[n].getAttribute("data-lang") === next ? "true" : "false");
    if (save) { try { localStorage.setItem("lang", next); } catch (e) {} }
  }

  function setTheme(t, save) {
    if (t !== "light") t = "dark";
    root.setAttribute("data-theme", t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "light" ? "#efe9db" : "#06090a");
    var tb = document.querySelectorAll("[data-th]");
    for (var i = 0; i < tb.length; i++) tb[i].setAttribute("aria-pressed", tb[i].getAttribute("data-th") === t ? "true" : "false");
    if (save) { try { localStorage.setItem("theme", t); } catch (e) {} }
  }

  var start = null;
  var q = /[?&]lang=(mk|en)\b/.exec(location.search);
  if (q) start = q[1];
  if (!start) { try { start = localStorage.getItem("lang"); } catch (e) {} }
  if (!start) {
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    start = /^(mk|sr|bg|hr|bs|sl)/i.test(nav) ? "mk" : "en";
  }

  var lb = document.querySelectorAll("[data-lang]");
  for (var x = 0; x < lb.length; x++) lb[x].addEventListener("click", function () { setLang(this.getAttribute("data-lang"), true); });
  var tb = document.querySelectorAll("[data-th]");
  for (var y = 0; y < tb.length; y++) tb[y].addEventListener("click", function () { setTheme(this.getAttribute("data-th"), true); });

  var copy = document.getElementById("copy");
  if (copy) copy.addEventListener("click", function () {
    var key = copy.getAttribute("data-i18n");
    try { navigator.clipboard.writeText("teodor@pm.me").catch(function () {}); } catch (e) {}
    copy.textContent = COPIED[root.lang === "en" ? "en" : "mk"];
    setTimeout(function () { var d = T[root.lang === "en" ? "en" : "mk"]; copy.innerHTML = d[key] != null ? d[key] : T.mk[key]; }, 1600);
  });

  setTheme(root.getAttribute("data-theme"), false);
  setLang(start, false);
})();
