/* Спільний скрипт «Родоводу»: тема, меню, пошук, перегляд сканів.
   Нічого не міняє в текстах сторінок — лише додає зручності поверх наявної розмітки.
   Жодних сторонніх серверів: усе вантажиться з цього ж сайту. */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var BASE = new URL("../", doc.currentScript.src).href;           // корінь сайту
  var PAGES = [
    { u: "", t: "Головна", c: "#1f4d3f" },
    { u: "chekany/", t: "Чекани й Кадуки", s: "Монастирище, Аврамівка", c: "#1f4d3f" },
    { u: "nesteruky/", t: "Нестеруки й Волошини", s: "Ворона, Прикарпаття", c: "#3f2f63" },
    { u: "fedorenky/", t: "Федоренки й Бойки", s: "Федюківка, Лисянщина", c: "#1d4a5c" }
  ];
  // чотири роди: ті самі назви й порядок, що в блоках на головній. Звідси їх беруть рядок угорі, меню ☰ і картки внизу сторінок
  var RODY = [
    { u: "fedorenky/", n: "Федоренки", t: "Федоренки і Филонюки", s: "Федюківка, Лисянщина", c: "#1d4a5c" },
    { u: "fedorenky/#boiky", n: "Бойки", t: "Бойки і Куценки", s: "Федюківка, Лисянщина", c: "#7a3350" },
    { u: "nesteruky/", n: "Нестеруки", t: "Нестеруки й Волошини", s: "Ворона, Прикарпаття", c: "#3f2f63" },
    { u: "chekany/", n: "Чекани", t: "Чекани й Кадуки", s: "Монастирище, Аврамівка", c: "#1f4d3f" }
  ];
  function isHere(u) { // Бойки живуть на сторінці Федоренків, тож розрізняємо їх за якорем
    var p = u.split("#"), boi = /^#boiky/.test(location.hash); return location.href.split(/[?#]/)[0].replace(/index\.html$/, "") === BASE + p[0] && (p[0] !== "fedorenky/" || !!p[1] === boi); }
  function markHere() { [].forEach.call(doc.querySelectorAll("a[data-rid]"), function (a) { if (isHere(a.getAttribute("data-rid"))) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); if (a.closest(".branches")) a.classList.toggle("here", a.hasAttribute("aria-current")); }); }
  window.addEventListener("hashchange", markHere);
  var EXTRA = [
    { u: "knyha/", t: "Книга роду", s: "читати підряд, і хто є хто", c: "#5b2f2a" },
    { u: "liudy/", t: "Усі люди", s: "алфавітний покажчик", c: "#5a4a2a" },
    { u: "khronolohiia/", t: "Хронологія роду", s: "усі дати на одній шкалі", c: "#4a3b55" },
    { u: "podii/", t: "Події, епохи, епідемії", s: "що відбувалося довкола предків", c: "#54403a" },
    { u: "dokumenty/", t: "Документи", s: "усі скани разом", c: "#3d4a52" },
    { u: "pamiat/", t: "Пам'ять", s: "загиблі, репресовані, жертви голоду", c: "#3a3a40" },
    { u: "karta/", t: "Куди вивезли", s: "карта примусових робіт", c: "#4a4038" },
    { u: "tablytsia/", t: "Родовідна таблиця", s: "предки на одному аркуші, для друку", c: "#5b3b3b" },
    { u: "dopomoha/", t: "Допоможіть родоводу", s: "що спитати в рідні", c: "#2f5a4a" },
    { u: "dovidka/", t: "Як читати цей сайт", s: "позначки й джерела", c: "#4d4d45" }
  ];
  var here = location.href.split("#")[0].replace(/index\.html$/, "");
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ── тема: одразу, до малювання сторінки ──
  // Типово сайт світлий (як папір); темну тему людина вмикає сама кнопкою, і вибір запам'ятовується.
  function applyTheme() { var t = store.get("rodovid-theme") === "dark" ? "dark" : "light"; root.setAttribute("data-theme", t); return t; }
  applyTheme(); root.classList.add("js");

  var ICON = {
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.3-4.3"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.500 10.500z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.300-4.300M11 8.500v5M8.500 11h5"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="M20 20l-4.300-4.300M8.500 11h5"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>',
    print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a1 1 0 0 1-1 1h-2M7 14h10v6H7z"/></svg>'
  };
  function el(tag, attrs, html) { var e = doc.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function btn(icon, label, cls) { var b = el("button", { type: "button", "class": "iconbtn" + (cls ? " " + cls : ""), "aria-label": label, title: label }, ICON[icon]); return b; }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var API = window.Rodovid = { BASE: BASE, PAGES: PAGES, el: el, esc: esc, scan: function () {} };
  var norm = API.norm = function (s) { return s.toLowerCase().replace(/[ʼ'’`]/g, "").replace(/ё/g, "е"); };

  doc.addEventListener("DOMContentLoaded", function () {
    var main = doc.querySelector("main") || doc.querySelector("section");
    if (main) { if (!main.id) main.id = "zmist"; var sk = el("a", { "class": "skip", href: "#" + main.id }, "Перейти до змісту"); doc.body.insertBefore(sk, doc.body.firstChild); }
    setupAnchors(); setupTabs(); setupNav(); setupBranches(); setupTop(); setupLightbox(); setupStars(); setupFold(); setupLong(); setupWho(); setupMarks();
    var fb = doc.querySelector(".findbtn"); if (fb) fb.addEventListener("click", openFind);
    // перед друком довантажуємо «ледачі» картинки, щоб вони потрапили на папір
    window.addEventListener("beforeprint", function () { [].forEach.call(doc.images, function (i) { i.loading = "eager"; }); });
    doc.dispatchEvent(new Event("rodovid-ready"));
    doc.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.code === "KeyP") { e.preventDefault(); printAll(); return; }
      if (e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(doc.activeElement.tagName) && !doc.querySelector("dialog[open]")) { e.preventDefault(); openFind(); }
    });
  });


  // ── друк: спершу довантажити всі картинки (не довше 8 секунд), тоді друкувати ──
  function printAll() {
    var wait = [].map.call(doc.images, function (i) { i.loading = "eager"; return i.complete ? null : new Promise(function (ok) { i.addEventListener("load", ok); i.addEventListener("error", ok); }); });
    Promise.race([Promise.all(wait), new Promise(function (ok) { setTimeout(ok, 8000); })]).then(function () { window.print(); });
  }

  // ── місце на сторінці за адресою:  #розділ  або  #розділ::перші слова абзацу ──
  function place(h) {
    var x; try { x = decodeURIComponent((h || "").replace(/^#/, "")); } catch (e) { return null; }
    x = x.split(":~:")[0]; var k = x.indexOf("::"), id = k < 0 ? x : x.slice(0, k), sec = id ? doc.getElementById(id) : null;
    if (k < 0 || !x.slice(k + 2)) return sec;
    var mk = x.slice(k + 2).split("|"), ms = [].filter.call((sec || doc).querySelectorAll(mk[1] ? ".memsum" : ".mem"), function (n) { return n.getAttribute("data-name") === mk[0] && (!mk[1] || n.getAttribute("data-mem") === mk[1]); })[0];
    if (ms) return ms.closest("p,li,.tl > div") || ms;
    var w = norm(x.slice(k + 2)).replace(/\s+/g, " ").trim(), all = [].slice.call((sec || doc).querySelectorAll("h2,h3,h4,.p,.fact,.tl > div,.doc .t,p,li,figcaption"));
    var txt = all.map(function (n) { return n.closest("nav,dialog,header") ? "" : norm(n.textContent).replace(/✦/g, "").replace(/\s+/g, " ").trim(); });
    for (var i = 0; i < all.length; i++) if (txt[i].indexOf(w) === 0) return all[i];
    for (i = 0; i < all.length; i++) if (txt[i].indexOf(w) >= 0) return all[i];
    if (sec) return place("#::" + encodeURIComponent(x.slice(k + 2))) || sec; // місце переїхало в інший розділ
    return sec;
  }

  // ── вкладки всередині гілки: довга сторінка ділиться на частини, а всі якорі працюють, як раніше ──
  // Розділ, якого немає в переліку, потрапляє у вкладку з позначкою "*".
  var TABS = {
    "chekany/": [["Родовід", ["tree", "rid"]], ["Історії", ["stories"], "*"], ["Кадуки", ["kaduky"]], ["XX століття", ["xx"]], ["Село й епоха", ["serfdom", "facts"]], ["Документи", ["docs", "help"]]],
    "fedorenky/": [["Родовід", ["tree"]], ["Історії", ["stories", "bohun"], "*"], ["Бойки й Куценки", ["boiky"]], ["Село", ["village", "pobut"]], ["Репресії", ["represii"]], ["Документи", ["docs", "help"]]],
    "nesteruky/": [["Родовід", ["tree", "rid"]], ["Історії", ["vasyl", "paraska", "mykola", "fedir"], "*"], ["Село", ["vorona", "viina"]], ["Пошуки й джерела", ["search", "sources"]]]
  };
  function off() { return root.classList.contains("hastabs") ? (window.innerWidth < 700 ? 56 : 62) : 0; } // місце під прилиплими вкладками
  function setupTabs() {
    var path = location.pathname.replace(/index\.html$/, ""), key = null; PAGES.forEach(function (p) { if (p.u && path.slice(-p.u.length - 1) === "/" + p.u) key = p.u; });
    var conf = key && TABS[key]; if (!conf) return;
    var secs = [].slice.call(doc.querySelectorAll("main > section, body > section")); if (secs.length < 4) return;
    var def = 0; conf.forEach(function (t, i) { if (t[2] === "*") def = i; });
    var seenId = false, of = secs.map(function (s) {
      var id = s.id && s.id !== "zmist" ? s.id : "", hit = -1;
      if (!id) return seenId ? conf.length - 1 : 0;      // «Коротко» — у першу вкладку, «Джерела» — в останню
      seenId = true; conf.forEach(function (t, i) { if (t[1].indexOf(id) >= 0) hit = i; });
      return hit < 0 ? def : hit;
    });
    var bar = el("div", { "class": "tabs", role: "tablist", "aria-label": "Частини сторінки" });
    var btns = conf.map(function (t, i) { var b = el("button", { type: "button", role: "tab", "class": "tab" }); b.textContent = t[0]; b.addEventListener("click", function () { go(i); }); bar.appendChild(b); return b; });
    var first = secs[0], inMain = first.parentNode.tagName === "MAIN";
    var holder = el("div", { "class": "tabs-wrap" + (inMain ? "" : " wrap") }); holder.appendChild(bar); first.parentNode.insertBefore(holder, first); root.classList.add("hastabs");
    var nextBox = el("div", { "class": "tabnext" + (inMain ? "" : " wrap") }); var last = secs[secs.length - 1]; last.parentNode.insertBefore(nextBox, last.nextSibling);
    var cur = -1;
    function show(i) {
      if (i === cur) return; cur = i;
      secs.forEach(function (s, k) { if (of[k] === i) s.removeAttribute("hidden"); else s.setAttribute("hidden", "until-found"); });
      btns.forEach(function (b, k) { b.setAttribute("aria-selected", k === i ? "true" : "false"); });
      var b = btns[i]; bar.scrollLeft = Math.max(0, b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2);
      nextBox.innerHTML = "";
      [[i - 1, "← "], [i + 1, " →"]].forEach(function (x) { var t = conf[x[0]]; if (!t) { nextBox.appendChild(el("span")); return; }
        var nb = el("button", { type: "button", "class": "tab" }); nb.textContent = x[0] < i ? x[1] + t[0] : "Далі: " + t[0] + x[1]; nb.addEventListener("click", function () { go(x[0]); }); nextBox.appendChild(nb); });
      window.dispatchEvent(new Event("scroll"));
    }
    function go(i) { // натиснули вкладку: показати й піднятися до її початку
      show(i); var id = ""; secs.some(function (s, k) { if (of[k] === i && s.id && s.id !== "zmist") { id = s.id; return true; } });
      try { history.replaceState(null, "", i === 0 || !id ? location.pathname + location.search : "#" + id); } catch (e) {}
      var f = secs.filter(function (s, k) { return of[k] === i; })[0], hero = doc.querySelector("header.hero"); window.scrollTo({ top: i === 0 && hero ? 0 : Math.max(0, f.getBoundingClientRect().top + window.scrollY - 56 - off()), behavior: "instant" });
    }
    function tabOf(node) { for (var k = 0; k < secs.length; k++) if (secs[k] === node || secs[k].contains(node)) return of[k]; return -1; }
    function byHash(h) { var t = place(h); return t ? { t: t, i: tabOf(t) } : null; }
    var start = byHash(location.hash); if (!("onbeforematch" in doc.body)) holder.appendChild(el("p", { "class": "tabhint" }, "Щоб шукати слово в усіх вкладках, натисніть лупу вгорі.")); show(start && start.i >= 0 ? start.i : 0);
    // посилання всередині сторінки: спершу відкрити потрібну вкладку, далі оглядач сам перейде до місця
    doc.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || a.origin !== location.origin || a.pathname.replace(/index\.html$/, "") !== path) return; var r = byHash(a.hash); if (r && r.i >= 0) show(r.i); }, true);
    window.addEventListener("hashchange", function () { var r = byHash(location.hash); if (!r || r.i < 0) return; var was = cur; show(r.i); if (was !== r.i && location.hash.indexOf("::") < 0) r.t.scrollIntoView({ behavior: "instant", block: "start" }); });
    // пошук оглядача (Ctrl+F) знайшов текст у схованій вкладці
    secs.forEach(function (s, k) { s.addEventListener("beforematch", function () { cur = -1; show(of[k]); }); });
    // друк: уся гілка книжкою
    var before = -1;
    window.addEventListener("beforeprint", function () { before = cur; secs.forEach(function (s) { s.removeAttribute("hidden"); }); });
    window.addEventListener("afterprint", function () { if (before >= 0) { cur = -1; show(before); } });
  }

  // ── меню: кнопки, підсвічування поточного розділу ──
  // У рядку вгорі лише найголовніше, решта сайту — у меню ☰. У HTML лишається повний перелік: він працює й без скриптів.
  var KEEP = [["", "Родовід"], ["nebo/", "✦ Зоряне дерево"], ["knyha/", "Книга"]].concat(RODY.map(function (r) { return [r.u, r.n]; }));
  var pageLinks = [];
  function shortBar(bar) {
    var all = [].slice.call(bar.querySelectorAll("a")), by = {}; all.forEach(function (a) { by[a.href.split("#")[0].replace(/index\.html$/, "")] = by[a.href.split("#")[0].replace(/index\.html$/, "")] || a; });
    pageLinks = all.filter(function (a) { return /^#./.test(a.getAttribute("href") || ""); }); // розділи цієї сторінки: у меню й у вкладках
    all.forEach(function (a) { a.remove(); });
    KEEP.forEach(function (k, i) { var u = BASE + k[0], cur = isHere(k[0]), a = el("a", { href: u }, i === 1 ? '✦ <span class="long">Зоряне дерево</span><span class="brief">Дерево</span>' : k[1]); if (!i) a.className = "home"; if (i > 2) { a.className = "wide"; a.setAttribute("data-rid", k[0]); } if (cur) a.setAttribute("aria-current", "page"); bar.appendChild(a); });
    var page = EXTRA.filter(function (p) { return here.split("?")[0] === BASE + p.u && !KEEP.some(function (k) { return k[0] === p.u; }); })[0]; if (page) bar.appendChild(el("a", { href: BASE + page.u, "class": "wide thispage", "aria-current": "page" }, page.t)); }
  // меню ☰ розкривається просто під рядком: великі назви стовпчиками
  var MENU = [["Чотири роди", RODY.map(function (r) { return [r.u, r.t]; })],
    ["Читати й дивитися", [["nebo/", "Зоряне дерево"], ["knyha/", "Книга роду"], ["podii/", "Події, епохи, епідемії"], ["pamiat/", "Пам'ять"], ["karta/", "Куди вивезли"]]],
    ["Знайти", [["liudy/", "Усі люди"], ["khronolohiia/", "Хронологія"], ["dokumenty/", "Документи"], ["tablytsia/", "Таблиця предків"]]],
    ["Допомога", [["dovidka/", "Як читати сайт"], ["dopomoha/", "Чим допомогти"]]]];
  function setupMenu(nav, bM) {
    var known = {}; MENU.forEach(function (g) { g[1].forEach(function (x) { known[x[0]] = 1; }); });
    var extra = EXTRA.filter(function (p) { return !known[p.u]; }).map(function (p) { return [p.u, p.t]; }); if (extra.length) MENU[2][1] = MENU[2][1].concat(extra); // нова сторінка не загубиться
    var box = el("div", { "class": "sitemenu", id: "sitemenu", hidden: "" }, '<div class="cols">' + MENU.map(function (g) { return "<div><h5>" + g[0] + "</h5>" + g[1].map(function (x) { return '<a href="' + BASE + x[0] + '"' + (isHere(x[0]) ? ' aria-current="page"' : "") + (g === MENU[0] ? ' data-rid="' + x[0] + '"' : "") + ">" + x[1] + "</a>"; }).join("") + "</div>"; }).join("") + "</div>");
    nav.appendChild(box); bM.setAttribute("aria-controls", "sitemenu"); bM.setAttribute("aria-expanded", "false");
    function set(on) { if (on) box.removeAttribute("hidden"); else box.setAttribute("hidden", ""); bM.setAttribute("aria-expanded", on ? "true" : "false"); bM.innerHTML = ICON[on ? "x" : "menu"]; }
    bM.addEventListener("click", function () { set(box.hasAttribute("hidden")); });
    doc.addEventListener("click", function (e) { if (!nav.contains(e.target) || e.target.closest(".sitemenu a")) set(false); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hasAttribute("hidden")) { set(false); bM.focus(); } });
  }
  function setupNav() {
    var nav = doc.querySelector("nav.top"); if (!nav) return;
    nav.setAttribute("aria-label", "Розділи сторінки");
    var bar = nav.querySelector(".wrap") || nav;
    var tools = el("div", { "class": "navtools" });
    var bS = btn("search", "Пошук людини чи слова"); bS.addEventListener("click", openFind);
    var bT = btn(root.getAttribute("data-theme") === "dark" ? "sun" : "moon", "Світла або темна тема");
    bT.addEventListener("click", function () { var t = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; store.set("rodovid-theme", t); applyTheme(); bT.innerHTML = ICON[t === "dark" ? "sun" : "moon"]; });
    var bP = btn("print", "Надрукувати сторінку", "wide"); bP.addEventListener("click", printAll);
    var bM = btn("menu", "Меню: усі розділи сайту"); [bS, bT, bP, bM].forEach(function (b) { tools.appendChild(b); });
    shortBar(bar); bar.appendChild(tools); var tp = bar.querySelector(".thispage"); if (tp && bar.scrollWidth > bar.clientWidth + 1) tp.remove(); // не вміщається: сторінку й так підсвічено в меню
    nav.classList.add("ready"); setupMenu(nav, bM);

    var links = pageLinks.filter(function (a) { return a.getAttribute("href").length > 1 && doc.getElementById(a.getAttribute("href").slice(1)); });
    if (!links.length || !("IntersectionObserver" in window)) return;
    var secs = links.map(function (a) { return doc.getElementById(a.getAttribute("href").slice(1)); });
    // зміст збоку — на широких екранах, де біля тексту є вільне поле
    var toc = el("nav", { "class": "toc", "aria-label": "Зміст сторінки" }, "<b>Зміст</b>");
    var tocLinks = links.map(function (a) { var t = el("a", { href: a.getAttribute("href") }); t.textContent = a.textContent; toc.appendChild(t); return t; });
    doc.body.appendChild(toc);
    var cur = null;
    function mark() {
      var hero = doc.querySelector("header.hero"); toc.classList.toggle("on", !hero || hero.getBoundingClientRect().bottom < 70); // поки видно шапку, зміст збоку ховаємо
      var y = window.scrollY + 90 + off(), best = null;
      secs.forEach(function (s, i) { if (s.hasAttribute("hidden")) return; if (s.getBoundingClientRect().top + window.scrollY <= y) best = i; });
      if (best == null) secs.some(function (s, i) { if (!s.hasAttribute("hidden")) { best = i; return true; } });
      if (best === cur) return; cur = best;
      links.concat(tocLinks).forEach(function (a, i) { if (i % links.length === best) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); if (a.closest(".branches")) a.classList.toggle("here", a.hasAttribute("aria-current")); });
      
    }
    var tick = false;
    window.addEventListener("scroll", function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; mark(); }); }, { passive: true });
    mark();
  }

  // ── унизу: перехід до інших гілок ──
  function setupBranches() {
    var footer = doc.querySelector("footer"); if (!footer || doc.body.classList.contains("home")) return;
    var box = el("nav", { "class": "branches", "aria-label": "Інші гілки роду" });
    var h = "<h2>Далі по сайту</h2><div>";
    RODY.forEach(function (p) { var is = isHere(p.u); h += '<a href="' + BASE + p.u + '" data-rid="' + p.u + '" style="--c:' + p.c + '"' + (is ? ' class="here" aria-current="page"' : "") + ">" + p.t + "<small>" + p.s + "</small></a>"; });
    h += '<a class="sky" href="' + BASE + 'nebo/">✦ Зоряне дерево<small>уся родина на одному небі</small></a>';
    EXTRA.forEach(function (p) { h += '<a href="' + BASE + p.u + '" style="--c:' + p.c + '">' + p.t + "<small>" + p.s + "</small></a>"; });
    h += "</div>";
    box.innerHTML = h; footer.parentNode.insertBefore(box, footer);
  }

  function setupTop() {
    var b = btn("up", "Нагору", "totop"); doc.body.appendChild(b);
    b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    var last = 0; // на телефоні кнопка з'являється лише тоді, коли гортають угору, щоб не закривати текст
    window.addEventListener("scroll", function () { var y = window.scrollY; if (Math.abs(y - last) < 6 && y > 900) return; b.classList.toggle("on", y > 900 && (window.innerWidth >= 700 || y < last)); last = y; }, { passive: true });
  }

  // ── зірочка на картках дерева: людина на Зоряному дереві ──
  var dataP = null;
  function loadData() {
    if (!dataP) dataP = fetch(BASE + "nebo/data.js").then(function (r) { return r.text(); }).then(function (t) { return new Function(t + ";return {PEOPLE:PEOPLE,FAMS:FAMS};")(); }).catch(function () { return { PEOPLE: {}, FAMS: {} }; });
    return dataP;
  }
  function setupStars() {
    var cards = doc.querySelectorAll(".tree .p"); if (!cards.length) return;
    var run = function () {
      loadData().then(function (d) {
        var byName = {}, bk = bookIds(d.PEOPLE); Object.keys(d.PEOPLE).forEach(function (id) { var k = norm(d.PEOPLE[id].n).replace(/\s*\(.*?\)|\s*«.*?»/g, "").trim(); byName[k] = byName[k] ? "-" : id; });
        [].forEach.call(cards, function (c) {
          var n = c.querySelector(".n"); if (!n) return; var k = norm(n.textContent).replace(/\s*\(.*?\)|\s*«.*?»/g, "").replace(/,.*$/, "").trim(), id = c.getAttribute("data-id") || byName[k];
          if (!id || id === "-" || !d.PEOPLE[id]) { c.removeAttribute("data-id"); return; }
          var a = el("a", { "class": "star", href: BASE + "nebo/#" + id, title: "Показати на Зоряному дереві", "aria-label": n.textContent.trim() + " — показати на Зоряному дереві" }, "✦");
          c.classList.add("has-star"); c.appendChild(a); c.setAttribute("data-id", id);
          if (bk[id]) c.appendChild(el("a", { "class": "bk", href: BASE + "knyha/#p-" + id, "aria-label": n.textContent.trim() + " — портрет у книзі" }, "Портрет у книзі"));
          c.addEventListener("click", function (e) { if (e.target.closest("a") || String(window.getSelection())) return; location.href = a.href; });
        });
        [].forEach.call(doc.querySelectorAll(".tree"), function (t) { treeLines(t, d.PEOPLE); });
      });
    };
    if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 2500 }); else setTimeout(run, 1200);
  }

  // свою сторінку в книзі має кожен прямий предок, від дідів і далі (перевіряє tools/test_kin.js)
  function bookIds(P) {
    var o = {}; (function up(id, g) { ((P[id] || {}).p || []).forEach(function (q) { if (g > 0) o[q] = 1; up(q, g + 1); }); })("taras", 0);
    return o;
  }

  // ── під історією про предка: його портрет у книзі й місце на Зоряному дереві (data-who="id:Ім'я,id:Ім'я") ──
  function setupWho() {
    [].forEach.call(doc.querySelectorAll(".story[data-who]"), function (s) {
      var w = s.getAttribute("data-who").split(",").map(function (x) { return x.split(":"); }), box = el("p", { "class": "wholinks" });
      if (w.length > 1) box.appendChild(doc.createTextNode("Портрети в книзі: "));
      w.forEach(function (x, i) { if (i) box.appendChild(doc.createTextNode(", ")); var a = el("a", { href: BASE + "knyha/#p-" + x[0] }); a.textContent = w.length > 1 ? x[1] : "Портрет у книзі"; box.appendChild(a); });
      box.appendChild(doc.createTextNode(" · ")); box.appendChild(el("a", { href: BASE + "nebo/#" + w[0][0] }, "✦ На Зоряному дереві"));
      s.appendChild(box);
    });
  }

  // лінії між батьками й дітьми в дереві по поколіннях (родинні зв'язки беремо з даних Зоряного дерева)
  function treeLines(tree, P) {
    var cards = {}; [].forEach.call(tree.querySelectorAll(".p[data-id]"), function (c) { cards[c.getAttribute("data-id")] = c; });
    var pairs = []; Object.keys(cards).forEach(function (id) { (P[id].p || []).forEach(function (q) { if (cards[q]) pairs.push([id, q]); }); });
    if (!pairs.length) return;
    var NS = "http://www.w3.org/2000/svg", svg = doc.createElementNS(NS, "svg"); svg.setAttribute("class", "tree-lines"); svg.setAttribute("aria-hidden", "true");
    tree.classList.add("linked"); tree.insertBefore(svg, tree.firstChild);
    var paths = [];
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild); paths = [];
      if (window.innerWidth <= 640) return;
      var tr = tree.getBoundingClientRect(); svg.setAttribute("width", tr.width); svg.setAttribute("height", tr.height);
      pairs.forEach(function (pr) {
        var a = cards[pr[0]].getBoundingClientRect(), b = cards[pr[1]].getBoundingClientRect(); if (Math.abs(a.top - b.top) < 8) return;
        var up = a.top < b.top ? a : b, dn = a.top < b.top ? b : a;
        var x1 = up.left + up.width / 2 - tr.left, y1 = up.bottom - tr.top, x2 = dn.left + dn.width / 2 - tr.left, y2 = dn.top - tr.top, m = (y1 + y2) / 2;
        var path = doc.createElementNS(NS, "path"); path.setAttribute("d", "M" + x1 + " " + y1 + "C" + x1 + " " + m + " " + x2 + " " + m + " " + x2 + " " + y2);
        path.setAttribute("data-a", pr[0]); path.setAttribute("data-b", pr[1]); svg.appendChild(path); paths.push(path);
      });
    }
    function light(id, on) {
      paths.forEach(function (p) { var hit = p.getAttribute("data-a") === id || p.getAttribute("data-b") === id; p.classList.toggle("on", on && hit);
        if (hit) { var o = cards[p.getAttribute("data-a") === id ? p.getAttribute("data-b") : p.getAttribute("data-a")]; if (o) o.classList.toggle("kin", on); } });
      cards[id].classList.toggle("kin", on);
    }
    Object.keys(cards).forEach(function (id) { var c = cards[id];
      c.addEventListener("mouseenter", function () { light(id, true); }); c.addEventListener("mouseleave", function () { light(id, false); });
      c.addEventListener("focusin", function () { light(id, true); }); c.addEventListener("focusout", function () { light(id, false); }); });
    draw(); if ("ResizeObserver" in window) new ResizeObserver(draw).observe(tree); else window.addEventListener("resize", draw);
  }

  function stories(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? "історія" : a > 1 && a < 5 && (b < 12 || b > 14) ? "історії" : "історій"; }

  // ── якорі біля заголовків: посилання на конкретне місце сторінки ──
  function setupAnchors() {
    var used = {}; [].forEach.call(doc.querySelectorAll("[id]"), function (e) { used[e.id] = 1; });
    [].forEach.call(doc.querySelectorAll("section h2, .story h3, .fam h3, h3.part"), function (h) {
      var id = h.id;
      if (!id && h.tagName === "H2") { var sec = h.closest("section[id]"); if (sec && sec.querySelector("h2") === h) id = sec.id; }
      if (!id) { id = h.textContent.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60); if (!id || used[id]) return; used[id] = 1; h.id = id; }
      var a = el("a", { "class": "hx", href: "#" + id, title: "Посилання на це місце", "aria-label": "Посилання на це місце: " + h.textContent.trim() });
      a.addEventListener("click", function () { var url = location.href.split("#")[0] + "#" + encodeURIComponent(id); if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { a.classList.add("ok"); setTimeout(function () { a.classList.remove("ok"); }, 1500); }, function () {}); });
      h.appendChild(a);
    });
    // у розділі з багатьма історіями — короткий перелік на початку, щоб не гортати все
    [].forEach.call(doc.querySelectorAll("section"), function (sec) {
      var hs = [].filter.call(sec.querySelectorAll(".story h3[id]"), function (h) { return h.closest("section") === sec; }); if (hs.length < 4) return;
      var h2 = sec.querySelector("h2"); if (!h2) return;
      var box = el("nav", { "class": "minitoc", "aria-label": "Історії цього розділу" });
      var parts = [].slice.call(sec.querySelectorAll("h3.part"));
      hs.forEach(function (h) {
        while (parts[0] && parts[0].compareDocumentPosition(h) & 4) { var g = el("b", { "class": "tp" }); g.textContent = parts.shift().firstChild.textContent.trim(); box.appendChild(g); } // назва групи
        var a = el("a", { href: "#" + h.id }), tag = h.parentNode.querySelector(".tag"); a.textContent = h.firstChild ? h.firstChild.textContent.trim() || h.textContent.trim() : h.textContent.trim();
        if (h.childNodes.length > 2) a.textContent = [].map.call(h.childNodes, function (n) { return n.classList && n.classList.contains("hx") ? "" : n.textContent; }).join("").trim();
        if (tag) { var sm = el("small", {}); sm.textContent = tag.textContent.trim(); a.appendChild(sm); } box.appendChild(a); });
      var after = h2; while (after.nextElementSibling && /lead|marks-legend/.test(after.nextElementSibling.className)) after = after.nextElementSibling;
      if (hs.length > 8) { // довгий перелік: на телефоні згорнутий в один рядок
        var d = el("details", { "class": "tocbox" }); d.appendChild(el("summary", {}, "Зміст розділу: " + hs.length + " " + stories(hs.length))); d.appendChild(box); if (window.innerWidth >= 700) d.setAttribute("open", ""); box = d; }
      after.parentNode.insertBefore(box, after.nextSibling);
    });
    // Перехід за якорем: сторінка ще довантажує картинки й добудовує зміст, тому заголовок «з'їжджає».
    // Поки людина сама не почала гортати, кілька разів підрівнюємо.
    var goal = location.hash.length > 1, touched = false;
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) { window.addEventListener(ev, function () { touched = true; }, { passive: true }); });
    function align() { if (touched || !goal) return; var t = place(location.hash); if (!t) return; var top = t.getBoundingClientRect().top; var m = t.closest(".story") && t.tagName === "H3" ? 112 : 64; m += off(); if (Math.abs(top - m) > 24) window.scrollTo({ top: window.scrollY + top - m, behavior: "instant" }); }
    function plan() { [0, 80, 600, 1500, 3000].forEach(function (ms) { setTimeout(align, ms); });
      if (location.hash.indexOf("::") >= 0) setTimeout(function () { var t = place(location.hash); if (t) { t.classList.add("found"); setTimeout(function () { t.classList.remove("found"); }, 4000); } }, 100); }
    if (goal) { plan(); window.addEventListener("load", function () { setTimeout(align, 50); }); }
    window.addEventListener("hashchange", function () { if (location.hash.indexOf("::") < 0) return; goal = true; touched = false; plan(); });
  }

  // ── позначки певності: звідки ми це знаємо. Слів у примітці не міняємо, лише ставимо значок перед нею.
  // Автор може задати позначку сам класом: class="maybe doc" | "maybe likely" | "maybe lore".
  var MARKS = { doc: ["✔", "Документ", "Підтверджено документом або друкованим джерелом"], likely: ["≈", "Імовірно", "Припущення: прямого запису ще не знайдено"], lore: ["❝", "Переказ", "Зі спогадів і розповідей родини"] };
  API.MARKS = MARKS;
  function setupMarks() {
    var notes = doc.querySelectorAll(".maybe"); if (!notes.length) return;
    [].forEach.call(notes, function (n) {
      if (n.classList.contains("plain")) return; // без значка: чужий спогад, підозра
      var t = n.textContent.toLowerCase(), k = [];
      ["doc", "likely", "lore"].forEach(function (c) { if (n.classList.contains(c)) k.push(c); });
      if (!k.length) {
        if (/спогад\S* (родин|рідн|бабус|дідус)|переказ|родина пам.ята|пам.ятає|розповід|легенд/.test(t)) k.push("lore");
        if (/імовірн|ймовірн|здогад|припущ|не доведен|невідомо|не встановлен|може бути|могла бути|міг бути/.test(t)) k.push("likely");
        if (!k.length && /(ф\.|спр\.|кн\.|т\.|с\.|арк\.)\s*\d|«|архів|цамо|метри|протокол|звіт|список|перепис|ревіз/.test(t)) k.push("doc");
      }
      if (!k.length) return;
      var box = el("span", { "class": "mks" });
      k.forEach(function (c) { var m = MARKS[c]; box.appendChild(el("span", { "class": "mk mk-" + c, title: m[2] }, '<i aria-hidden="true">' + m[0] + "</i>" + m[1])); });
      n.insertBefore(box, n.firstChild); n.classList.add("marked");
    });
    var first = doc.querySelector(".maybe.marked"), sec = first && first.closest("section"), h = sec && sec.querySelector("h2");
    if (h) { var lg = el("p", { "class": "marks-legend" }, "<b>Позначки певності:</b> " + Object.keys(MARKS).map(function (c) { var m = MARKS[c]; return '<span class="mk mk-' + c + '"><i aria-hidden="true">' + m[0] + "</i>" + m[1] + "</span> " + m[2].charAt(0).toLowerCase() + m[2].slice(1); }).join("; ") + ".");
      var after = h.nextElementSibling && h.nextElementSibling.classList.contains("lead") ? h.nextElementSibling : h; after.parentNode.insertBefore(lg, after.nextSibling); }
  }

  // ── довгі списки родин: показуємо перші, решту розгортаємо кнопкою ──
  function setupFold() {
    [].forEach.call(doc.querySelectorAll("section"), function (sec) {
      var fams = [].filter.call(sec.querySelectorAll(".fam"), function (f) { return f.parentNode === sec.querySelector(".fam").parentNode; });
      if (fams.length < 5) return;
      var rest = fams.slice(3), box = el("div", { "class": "fold" }); rest[0].parentNode.insertBefore(box, rest[0]); rest.forEach(function (f) { box.appendChild(f); });
      var b = el("button", { type: "button", "class": "foldbtn" }); b.textContent = "Показати всі родини (ще " + rest.length + ")";
      box.parentNode.insertBefore(b, box);
      function open() { box.removeAttribute("hidden"); b.remove(); }
      var t = place(location.hash);
      if (t && box.contains(t)) return open();
      box.setAttribute("hidden", "until-found"); box.addEventListener("beforematch", open); b.addEventListener("click", open);
      window.addEventListener("hashchange", function () { var x = place(location.hash); if (x && box.contains(x) && box.hasAttribute("hidden")) { open(); x.scrollIntoView(); } });
      window.addEventListener("beforeprint", function () { if (box.hasAttribute("hidden")) open(); });
    });
  }

  // ── довгі розповіді: видно початок, решта за кнопкою. Нічого не вилучено: посилання, пошук і друк самі розгортають ──
  function setupLong() {
    var len = function (n) { return n.textContent.replace(/\s+/g, " ").length; };
    [].forEach.call(doc.querySelectorAll("section"), function (sec) {
      var st = [].filter.call(sec.querySelectorAll(".story"), function (s) { return s.closest("section") === sec; }); if (st.length < 6) return;
      st.forEach(function (s) {
        var kids = [].slice.call(s.children), h = -1; kids.forEach(function (k, i) { if (h < 0 && k.tagName === "H3") h = i; }); if (h < 0) return;
        var body = kids.slice(h + 1), sum = 0, cut = -1;
        for (var i = 0; i < body.length; i++) { sum += len(body[i]); if (sum >= 300) { cut = i + 1; break; } }
        if (cut < 0) return; var rest = body.slice(cut), more = 0; rest.forEach(function (n) { more += len(n); }); if (more < 450) return;
        var box = el("div", { "class": "more" }); s.insertBefore(box, rest[0]); rest.forEach(function (n) { box.appendChild(n); });
        var b = el("button", { type: "button", "class": "morebtn", "aria-expanded": "false" }); s.insertBefore(b, box.nextSibling);
        function set(on) { if (on) box.removeAttribute("hidden"); else box.setAttribute("hidden", "until-found"); b.textContent = on ? "Згорнути ↑" : "Читати далі ↓"; b.setAttribute("aria-expanded", on ? "true" : "false"); }
        function byHash() { var t = place(location.hash); if (t && box.contains(t)) set(true); }
        set(false); byHash();
        b.addEventListener("click", function () { var on = box.hasAttribute("hidden"); set(on); if (!on && s.getBoundingClientRect().top < 0) window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY - 64 - off(), behavior: "instant" }); });
        box.addEventListener("beforematch", function () { set(true); }); window.addEventListener("hashchange", byHash);
        var was = false; window.addEventListener("beforeprint", function () { was = box.hasAttribute("hidden"); set(true); }); window.addEventListener("afterprint", function () { if (was) set(false); });
      });
    });
  }

  // ── перегляд сканів і фото на весь екран ──
  function setupLightbox() {
    var items = [];
    function scan() { [].forEach.call(doc.querySelectorAll("main img, section img"), function (img) {
      if (img.__lb) return; img.__lb = 1;
      var a = img.closest("a"), src;
      if (a) { if (!/\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(a.getAttribute("href") || "")) return; src = a.href; } else src = img.currentSrc || img.src;
      var it = { src: src, img: img, trigger: a || img };
      items.push(it);
      if (!a) { img.classList.add("zoomable"); img.tabIndex = 0; img.setAttribute("role", "button"); if (!img.alt) { var fc = img.closest("figure"); fc = fc && fc.querySelector("figcaption"); if (fc) img.alt = fc.textContent.trim(); } img.setAttribute("aria-label", (img.alt || "Фото") + " — збільшити"); }
      else a.removeAttribute("target");
      it.trigger.addEventListener("click", function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(items.indexOf(it)); });
      if (!a) img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(items.indexOf(it)); } });
    }); items = items.filter(function (it) { return doc.body.contains(it.img); }); }
    scan(); API.scan = scan;

    var dlg = el("dialog", { "class": "lb", "aria-label": "Перегляд зображення" });
    var bar = el("div", { "class": "lb-bar" }), count = el("span", {}), sp = el("span", { "class": "sp" });
    var bOut = btn("minus", "Зменшити"), bIn = btn("plus", "Збільшити"), bClose = btn("x", "Закрити");
    var orig = el("a", { "class": "iconbtn", target: "_blank", rel: "noopener", title: "Відкрити оригінал в окремій вкладці", "aria-label": "Відкрити оригінал в окремій вкладці", style: "width:auto;padding:0 12px;border-radius:999px;font-size:13.5px;text-decoration:none" }, "Оригінал");
    [count, sp, orig, bOut, bIn, bClose].forEach(function (x) { bar.appendChild(x); });
    var wrap = el("div", { "class": "lb-wrap" }), stage = el("div", { "class": "lb-stage" }), pic = el("img", { alt: "" });
    var bPrev = btn("prev", "Попереднє", "lb-nav lb-prev"), bNext = btn("next", "Наступне", "lb-nav lb-next");
    stage.appendChild(pic); wrap.appendChild(stage); wrap.appendChild(bPrev); wrap.appendChild(bNext);
    var cap = el("div", { "class": "lb-cap" });
    dlg.appendChild(bar); dlg.appendChild(wrap); dlg.appendChild(cap); doc.body.appendChild(dlg);

    var idx = 0, zoom = 1, pushed = false;
    function caption(it) {
      var d = it.img.closest(".doc"), t = d && d.querySelector(".t"); if (t) return t.innerHTML;
      var f = it.img.closest("figure"), fc = f && f.querySelector("figcaption"); if (fc) return "<b>" + fc.innerHTML + "</b>";
      return it.img.alt ? "<b>" + esc(it.img.alt) + "</b>" : "";
    }
    function fitSize() { var w = stage.clientWidth, h = stage.clientHeight, nw = pic.naturalWidth || w, nh = pic.naturalHeight || h, k = Math.min(w / nw, h / nh); return [nw * k, nh * k]; }
    function setZoom(z, cx, cy) {
      z = Math.max(1, Math.min(8, z)); var f = fitSize();
      var r = pic.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      if (cx == null) { cx = sr.left + sr.width / 2; cy = sr.top + sr.height / 2; }
      var px = (cx - r.left) / r.width, py = (cy - r.top) / r.height;
      zoom = z;
      if (z === 1) { stage.classList.remove("zoomed"); pic.style.width = pic.style.height = ""; }
      else { stage.classList.add("zoomed"); pic.style.width = f[0] * z + "px"; pic.style.height = f[1] * z + "px";
        var nr = pic.getBoundingClientRect(); stage.scrollLeft += nr.left + nr.width * px - cx; stage.scrollTop += nr.top + nr.height * py - cy; }
      bOut.disabled = z === 1; bOut.style.opacity = z === 1 ? .4 : 1;
    }
    function show(i) {
      idx = (i + items.length) % items.length; var it = items[idx];
      zoom = 1; stage.classList.remove("zoomed"); pic.style.width = pic.style.height = ""; bOut.style.opacity = .4;
      pic.src = it.src; pic.alt = it.img.alt || ""; orig.href = it.src;
      var c = caption(it); cap.innerHTML = c ? "<div>" + c + "</div>" : ""; cap.style.display = c ? "" : "none"; cap.scrollTop = 0;
      count.textContent = items.length > 1 ? (idx + 1) + " з " + items.length : "";
      bPrev.style.display = bNext.style.display = items.length > 1 ? "" : "none";
      var n = items[(idx + 1) % items.length]; if (n && n !== it) { var pre = new Image(); pre.src = n.src; }
    }
    function open(i) {
      if (!dlg.showModal) { window.open(items[i].src, "_blank"); return; }
      show(i); dlg.showModal(); bClose.focus();
      try { history.pushState({ lb: 1 }, ""); pushed = true; } catch (e) {}
    }
    function close() { if (pushed) { pushed = false; history.back(); } if (dlg.open) dlg.close(); }
    window.addEventListener("popstate", function () { if (dlg.open) { pushed = false; dlg.close(); } });
    dlg.addEventListener("close", function () { if (pushed) { pushed = false; history.back(); } var t = items[idx].trigger; if (t && t.focus) t.focus({ preventScroll: true }); pic.removeAttribute("src"); });
    bClose.addEventListener("click", close);
    bPrev.addEventListener("click", function () { show(idx - 1); }); bNext.addEventListener("click", function () { show(idx + 1); });
    bIn.addEventListener("click", function () { setZoom(zoom * 1.6); }); bOut.addEventListener("click", function () { setZoom(zoom / 1.6 < 1.15 ? 1 : zoom / 1.6); });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(idx - 1); else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "+" || e.key === "=") setZoom(zoom * 1.6); else if (e.key === "-") setZoom(zoom / 1.6 < 1.15 ? 1 : zoom / 1.6);
    });
    // клацання: наблизити в цю точку / повернути; тягнути мишкою — рухати
    var down = null, dragged = false;
    stage.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = { x: e.clientX, y: e.clientY, l: stage.scrollLeft, t: stage.scrollTop }; dragged = false; });
    stage.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.abs(dx) + Math.abs(dy) > 4) { dragged = true; stage.classList.add("grabbing"); } if (zoom > 1) { stage.scrollLeft = down.l - dx; stage.scrollTop = down.t - dy; } });
    window.addEventListener("pointerup", function () { down = null; stage.classList.remove("grabbing"); });
    stage.addEventListener("click", function (e) { if (dragged) { dragged = false; return; } if (e.target !== pic) { close(); return; } if (zoom > 1) setZoom(1); else setZoom(2.6, e.clientX, e.clientY); });
    stage.addEventListener("wheel", function (e) { if (!e.ctrlKey && zoom === 1 && Math.abs(e.deltaY) < 1) return; e.preventDefault(); var z = zoom * Math.exp(-e.deltaY * .0016); setZoom(z < 1.05 ? 1 : z, e.clientX, e.clientY); }, { passive: false });
    // гортання пальцем
    var ts = null;
    stage.addEventListener("touchstart", function (e) { ts = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
    stage.addEventListener("touchend", function (e) { if (!ts || zoom > 1 || (window.visualViewport && visualViewport.scale > 1.05)) return; var t = e.changedTouches[0], dx = t.clientX - ts.x, dy = t.clientY - ts.y; ts = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(idx + (dx < 0 ? 1 : -1)); }, { passive: true });
    window.addEventListener("resize", function () { if (dlg.open && zoom > 1) setZoom(1); });
  }

  API.loadData = loadData;
  // сторінки гілок як документи (для пошуку, хронології, галереї) — вантажимо один раз
  var docsP = null;
  API.loadPages = function () {
    if (!docsP) docsP = Promise.all(PAGES.map(function (p) { var url = BASE + p.u;
      return (url === here ? Promise.resolve(doc) : fetch(url).then(function (r) { return r.text(); }).then(function (t) { return new DOMParser().parseFromString(t, "text/html"); }))
        .then(function (d) { return { p: p, url: url, doc: d }; }, function () { return null; }); })).then(function (a) { return a.filter(Boolean); });
    return docsP;
  };
  // ── пошук по всіх сторінках і по людях із Зоряного дерева ──
  var find = null, indexP = null;
  function buildIndex() {
    if (indexP) return indexP;
    var pages = API.loadPages().then(function (list) { return list.map(function (pg) {
        var p = pg.p, url = pg.url, d = pg.doc, out = [];
        [].forEach.call(d.querySelectorAll("section, main > .wrap, header.hero"), function (sec) {
          var h2 = sec.querySelector("h2"), st = h2 ? h2.textContent.trim() : "";
          [].forEach.call(sec.querySelectorAll("h2,h3,h4,p,li,.p,.doc .t,.fact,.tl > div,figcaption,.card .place"), function (b) {
            if (b.closest("dialog,nav,script,style,#app,.marks-legend")) return;
            if (b.matches("p,li") && b.closest(".p,.doc .t,.fact")) return;
            var t = (b.matches(".p,.doc .t,.fact") ? [].map.call(b.childNodes, function (n) { return n.textContent; }).join(" ") : b.textContent).replace(/✦/g, "").replace(/\s+/g, " ").trim(); if (t.length < 3) return;
            var own = b.closest("[id]"); var id = own && own !== d.body && own.id !== "zmist" ? own.id : "";
            out.push({ t: t, n: norm(t), url: url, id: id, page: p.t, sec: st });
          });
        });
        return out;
      }); });
    indexP = Promise.all([pages, loadData()]).then(function (r) { var d = r[1]; return { blocks: [].concat.apply([], r[0]), people: d.PEOPLE, fams: d.FAMS }; });
    return indexP;
  }
  function openFind() {
    if (!find) {
      find = el("dialog", { "class": "find", "aria-label": "Пошук" });
      find.innerHTML = '<div class="find-top">' + ICON.search + '<input type="text" inputmode="search" enterkeyhint="search" placeholder="Ім\'я, прізвище, село, рік…" autocomplete="off" spellcheck="false" aria-label="Що шукати"></div><div class="find-res" role="listbox"></div>';
      var bx = btn("x", "Закрити"); find.firstChild.appendChild(bx); bx.addEventListener("click", function () { find.close(); });
      doc.body.appendChild(find);
      find.addEventListener("click", function (e) { if (e.target === find) find.close(); });
      var inp = find.querySelector("input"), res = find.querySelector(".find-res"), on = -1, timer;
      var hint = '<div class="hintline">Шукає по всіх розділах і серед людей на Зоряному дереві. Наприклад: <i>Семен</i>, <i>Кадук</i>, <i>Ворона</i>, <i>1897</i>.</div>';
      res.innerHTML = hint;
      function render(ix, q) {
        var nq = norm(q.trim()); if (nq.length < 2) { res.innerHTML = hint; on = -1; return; }
        var words = nq.split(/\s+/), h = "";
        var ppl = Object.keys(ix.people).filter(function (id) { var s = norm(ix.people[id].n + " " + (ix.people[id].d || "")); return words.every(function (w) { return s.indexOf(w) >= 0; }); })
          .sort(function (a, b) { return (ix.people[b].k || 0) - (ix.people[a].k || 0); }).slice(0, 8);
        if (ppl.length) { h += "<h5>Люди на Зоряному дереві</h5>"; ppl.forEach(function (id) { var p = ix.people[id], f = ix.fams[p.f] || {}; h += '<a href="' + BASE + "nebo/#" + id + '">✦ ' + mark(p.n, words) + "<small>" + esc((p.d ? p.d + " · " : "") + (f.name || "")) + "</small></a>"; }); }
        var hits = [], seen = {};
        ix.blocks.forEach(function (b) { if (!words.every(function (w) { return b.n.indexOf(w) >= 0; })) return; var key = b.url + "|" + b.t.slice(0, 80); if (seen[key]) return; seen[key] = 1; hits.push(b); });
        hits.sort(function (a, b) { return a.t.length - b.t.length; });
        var total = hits.length; hits = hits.slice(0, 40);
        if (hits.length) { h += "<h5>На сторінках" + (total > 40 ? " · показано 40 з " + total : "") + "</h5>"; hits.forEach(function (b) {
          var i = b.n.indexOf(words[0]), from = Math.max(0, i - 50), sn = (from ? "…" : "") + b.t.slice(from, from + 150) + (b.t.length > from + 150 ? "…" : "");
          // фрагмент тексту в адресі: браузер сам прокрутить і підсвітить потрібне місце
          var m = b.t.slice(i).match(/^\S+(\s+\S+){0,3}/), frag = m && b.n.length === b.t.length ? "::" + encodeURIComponent(b.t.slice(i, i + m[0].length)) : "";
          h += '<a href="' + b.url + "#" + b.id + frag + '">' + mark(sn, words) + "<small>" + esc(b.page + (b.sec ? " · " + b.sec : "")) + "</small></a>"; }); }
        res.innerHTML = h || '<div class="hintline">Нічого не знайшлося. Спробуйте коротше — лише прізвище або ім\'я.</div>'; on = -1; res.scrollTop = 0;
      }
      function mark(t, words) {
        var n = norm(t), map = [], j = 0; // позиції: norm може викидати апострофи
        for (var i = 0; i < t.length; i++) { if (norm(t[i]) !== "") { map[j++] = i; } }
        var ranges = []; words.forEach(function (w) { var k = n.indexOf(w); if (k >= 0) ranges.push([map[k], map[k + w.length - 1] + 1]); });
        ranges.sort(function (a, b) { return a[0] - b[0]; }); var out = "", pos = 0;
        ranges.forEach(function (r) { if (r[0] < pos) return; out += esc(t.slice(pos, r[0])) + "<mark>" + esc(t.slice(r[0], r[1])) + "</mark>"; pos = r[1]; });
        return out + esc(t.slice(pos));
      }
      inp.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { buildIndex().then(function (ix) { render(ix, inp.value); }); }, 120); });
      inp.addEventListener("keydown", function (e) {
        var as = res.querySelectorAll("a"); if (!as.length) return;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (on >= 0 && as[on]) as[on].classList.remove("on"); on = (on + (e.key === "ArrowDown" ? 1 : -1) + as.length) % as.length; as[on].classList.add("on"); as[on].scrollIntoView({ block: "nearest" }); }
        if (e.key === "Enter") { e.preventDefault(); (as[on] || as[0]).click(); }
      });
      res.addEventListener("click", function (e) { var a = e.target.closest("a"); if (!a) return; find.close(); if (a.href.split("#")[0] === here) { e.preventDefault(); location.href = a.href; } });
    }
    if (!find.showModal) return;
    find.showModal(); var i = find.querySelector("input"); i.focus(); i.select(); buildIndex();
  }
})();
