/* дедсек shared script: theme, language, clock, typed subtitle.
   Each page may define window.PAGE_T = { mk: {...}, en: {...} } before loading this file.
   The text already in the HTML is used for the page's own language (<html lang>),
   so a page only has to supply the other language in PAGE_T. */
(function () {
  var COMMON = {
    mk: {
      brand: "дедсек",
      projects: "проекти",
      all_projects: "&larr; сите проекти",
      h_contact: "контакт",
      email: "е-пошта",
      details: "детали",
      theme_light: "Светла тема",
      theme_dark: "Темна тема"
    },
    en: {
      brand: "dedsec",
      projects: "projects",
      all_projects: "&larr; all projects",
      h_contact: "contact",
      email: "email",
      details: "details",
      theme_light: "Light mode",
      theme_dark: "Dark mode"
    }
  };

  var root = document.documentElement;
  var pageLang = root.lang === "en" ? "en" : "mk";
  var PAGE = window.PAGE_T || {};
  var T = { mk: {}, en: {} };
  var k, l;

  for (l in T) {
    for (k in COMMON[l]) T[l][k] = COMMON[l][k];
    if (PAGE[l]) for (k in PAGE[l]) T[l][k] = PAGE[l][k];
  }

  // The HTML is the source of truth for the page's own language.
  var metaDesc = document.querySelector('meta[name="description"]');
  T[pageLang].docTitle = document.title;
  if (metaDesc) T[pageLang].docDesc = metaDesc.getAttribute("content");
  var i18n = document.querySelectorAll("[data-i18n]");
  for (var i = 0; i < i18n.length; i++) T[pageLang][i18n[i].getAttribute("data-i18n")] = i18n[i].innerHTML;
  var i18nAlt = document.querySelectorAll("[data-i18n-alt]");
  for (var a = 0; a < i18nAlt.length; a++) T[pageLang][i18nAlt[a].getAttribute("data-i18n-alt")] = i18nAlt[a].getAttribute("alt");

  var lang = pageLang;
  var typed = document.getElementById("typed");
  var clock = document.getElementById("clock");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var typeTimer = null;
  var typedText = null;

  function typeOut(text) {
    if (!typed || text == null || text === typedText) return;
    typedText = text;
    clearTimeout(typeTimer);
    if (reduce) { typed.textContent = text; return; }
    var n = 0;
    (function tick() { typed.textContent = text.slice(0, ++n); if (n < text.length) typeTimer = setTimeout(tick, 38); })();
  }

  function tickClock() { if (clock) clock.textContent = new Date().toLocaleTimeString([], { hour12: false }); }

  function setLang(next, save) {
    if (!T[next]) next = pageLang;
    lang = next;
    var d = T[next];
    root.lang = next;
    if (d.docTitle) document.title = d.docTitle;
    if (metaDesc && d.docDesc) metaDesc.setAttribute("content", d.docDesc);
    for (var j = 0; j < i18n.length; j++) {
      var key = i18n[j].getAttribute("data-i18n");
      if (d[key] == null) continue;
      i18n[j].innerHTML = d[key];
      if (i18n[j].hasAttribute("data-t")) i18n[j].setAttribute("data-t", i18n[j].textContent);
    }
    for (var m = 0; m < i18nAlt.length; m++) {
      var ak = i18nAlt[m].getAttribute("data-i18n-alt");
      if (d[ak] != null) i18nAlt[m].setAttribute("alt", d[ak]);
    }
    var lb = document.querySelectorAll("[data-lang]");
    for (var b = 0; b < lb.length; b++) lb[b].setAttribute("aria-pressed", lb[b].getAttribute("data-lang") === next ? "true" : "false");
    var tb = document.querySelectorAll("[data-theme-btn]");
    for (var c = 0; c < tb.length; c++) {
      var label = d["theme_" + tb[c].getAttribute("data-theme-btn")];
      if (label) { tb[c].setAttribute("aria-label", label); tb[c].setAttribute("title", label); }
    }
    typeOut(d.typed);
    if (save) { try { localStorage.setItem("lang", next); } catch (e) {} }
  }

  function setTheme(t, save) {
    if (t !== "dark") t = "light";
    root.setAttribute("data-theme", t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#050806" : "#f3f7f4");
    var tb = document.querySelectorAll("[data-theme-btn]");
    for (var i = 0; i < tb.length; i++) tb[i].setAttribute("aria-pressed", tb[i].getAttribute("data-theme-btn") === t ? "true" : "false");
    if (save) { try { localStorage.setItem("theme", t); } catch (e) {} }
  }

  // Pick the starting language: ?lang=, then the saved choice, then the browser.
  var start = null;
  var q = /[?&]lang=(mk|en)\b/.exec(location.search);
  if (q) start = q[1];
  if (!start) { try { start = localStorage.getItem("lang"); } catch (e) {} }
  if (!start) {
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    start = /^(mk|sr|bg|hr|bs|sl)/i.test(nav) ? "mk" : "en";
  }

  var langBtns = document.querySelectorAll("[data-lang]");
  for (var x = 0; x < langBtns.length; x++) {
    langBtns[x].addEventListener("click", function () { setLang(this.getAttribute("data-lang"), true); });
  }
  var themeBtns = document.querySelectorAll("[data-theme-btn]");
  for (var y = 0; y < themeBtns.length; y++) {
    themeBtns[y].addEventListener("click", function () { setTheme(this.getAttribute("data-theme-btn"), true); });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  setTheme(root.getAttribute("data-theme"), false);
  setLang(start, false);
  tickClock();
  setInterval(tickClock, 1000);
})();
