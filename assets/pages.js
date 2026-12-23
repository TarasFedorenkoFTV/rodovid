/* Службові сторінки «Родоводу»: головна (числа, новини, історії), «Усі люди», «Хронологія», «Документи».
   Нічого тут не вписано вручну про родину: люди беруться з nebo/data.js, події й скани — зі сторінок гілок,
   тож усе, що дописують у розділи, з'являється тут само. */
(function () {
  "use strict";
  var R = window.Rodovid, doc = document; if (!R) return;
  var el = R.el, esc = R.esc, norm = R.norm, BASE = R.BASE;
  // які роди з Зоряного дерева належать до якої гілки-розділу
  var BRANCH = {
    "chekany/": { t: "Чекани й Кадуки", c: "#1f4d3f", f: ["ch", "zah", "lyu", "kad"] },
    "nesteruky/": { t: "Нестеруки й Волошини", c: "#3f2f63", f: ["nes"] },
    "fedorenky/": { t: "Федоренки й Бойки", c: "#1d4a5c", f: ["fed", "fyl", "boy"] }
  };
  var YEAR = /(1[5-9]\d\d|20[0-2]\d)/;
  function yearOf(s) { var m = (s || "").match(YEAR); return m ? +m[1] : null; }
  function text(n) { return n ? n.textContent.replace(/\s+/g, " ").trim() : ""; }
  function frag(t) { var m = t.match(/^\S+(\s+\S+){0,4}/); return m ? ":~:text=" + encodeURIComponent(m[0]).replace(/-/g, "%2D") : ""; }
  function secId(n) { var s = n.closest("[id]"); return s && s.id !== "zmist" && s.tagName !== "BODY" ? s.id : ""; }
  function chips(list, onChange) { // list: [{k, t, c}] ; повертає елемент і поточний вибір
    var box = el("div", { "class": "chips", role: "group" }), cur = "";
    list.forEach(function (it) { var b = el("button", { type: "button", "class": "chip", "aria-pressed": it.k === "" ? "true" : "false" }, (it.c ? '<i style="--c:' + it.c + '"></i>' : "") + esc(it.t));
      b.addEventListener("click", function () { cur = it.k; [].forEach.call(box.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); onChange(cur); }); box.appendChild(b); });
    return box;
  }

  doc.addEventListener("rodovid-ready", function () {
    var page = doc.body.getAttribute("data-page");
    if (doc.body.classList.contains("home")) home();
    if (page === "people") people();
    if (page === "timeline") timeline();
    if (page === "docs") gallery();
  });

  // ── головна ──
  function home() {
    var run = function () {
      Promise.all([R.loadData(), R.loadPages()]).then(function (r) {
        var P = r[0].PEOPLE, pages = r[1];
        [].forEach.call(doc.querySelectorAll(".card"), function (card) {
          var a = card.querySelector('.links a[href]'); if (!a) return; var key = a.getAttribute("href").replace(/#.*$/, ""), br = BRANCH[key]; if (!br) return;
          var ids = Object.keys(P).filter(function (id) { return br.f.indexOf(P[id].f) >= 0; });
          var ys = ids.map(function (id) { return yearOf(P[id].d); }).filter(Boolean), pg = pages.filter(function (x) { return x.p.u === key; })[0];
          var parts = []; if (ids.length) parts.push("<b>" + ids.length + "</b> людей на дереві");
          if (pg) { var nd = pg.doc.querySelectorAll(".doc").length, ns = pg.doc.querySelectorAll(".story").length; if (ns) parts.push("<b>" + ns + "</b> історій"); if (nd) parts.push("<b>" + nd + "</b> документів"); }
          if (ys.length) parts.push("найраніший рік у записах: <b>" + Math.min.apply(null, ys) + "</b>");
          var st = card.querySelector(".stats") || el("div", { "class": "stats" }); st.innerHTML = parts.map(function (x) { return "<span>" + x + "</span>"; }).join("");
          if (!st.parentNode) card.insertBefore(st, card.querySelector(".status") || null);
        });
      });
    };
    if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 2000 }); else setTimeout(run, 600);
    var MON = ["січ", "лют", "бер", "кві", "тра", "чер", "лип", "сер", "вер", "жов", "лис", "гру"];
    var news = doc.getElementById("news"), N = window.RODOVID_NEWS || [];
    if (news && N.length) news.innerHTML = N.slice(0, 7).map(function (n) { var d = (n.d || "").split("-"); var when = d.length === 3 ? (+d[2]) + " " + MON[+d[1] - 1] : "";
      return '<li><time datetime="' + esc(n.d || "") + '">' + when + "</time>" + (n.u ? '<a href="' + esc(n.u) + '">' + esc(n.t) + "</a>" : "<span>" + esc(n.t) + "</span>") + "</li>"; }).join("");
    var picks = doc.getElementById("picks"), S = window.RODOVID_STORIES || [];
    if (picks && S.length) picks.innerHTML = S.map(function (s) { var key = s.u.replace(/#.*$/, ""), br = BRANCH[key] || {};
      return '<li><a href="' + esc(s.u) + (s.u.indexOf("#") < 0 ? "#" : "") + frag(s.t) + '"><b>' + esc(s.t) + "</b><small>" + esc(br.t || "") + "</small></a></li>"; }).join("");
  }

  // ── усі люди: алфавітний покажчик ──
  function people() {
    var app = doc.getElementById("app");
    R.loadData().then(function (d) {
      var P = d.PEOPLE, F = d.FAMS, ids = Object.keys(P).sort(function (a, b) { return P[a].n.localeCompare(P[b].n, "uk"); });
      var fam = "", q = "", BADGE = { war: "★ воював", rep: "⛓ репресований", hol: "✝ Голодомор" };
      var inp = el("input", { "class": "filterbox", type: "text", inputmode: "search", placeholder: "Ім'я або прізвище…", "aria-label": "Фільтр за іменем", autocomplete: "off" });
      var list = [{ k: "", t: "Усі роди" }].concat(Object.keys(F).map(function (k) { return { k: k, t: F[k].name, c: F[k].color }; }));
      var count = el("p", { "class": "count", "aria-live": "polite" }), out = el("div", {});
      app.appendChild(inp); app.appendChild(chips(list, function (v) { fam = v; draw(); })); app.appendChild(count); app.appendChild(out);
      inp.addEventListener("input", function () { q = norm(inp.value.trim()); draw(); });
      function draw() {
        var words = q.split(/\s+/).filter(Boolean), h = "", letter = "", n = 0;
        ids.forEach(function (id) { var p = P[id]; if (fam && p.f !== fam) return; var s = norm(p.n + " " + (p.d || "")); if (!words.every(function (w) { return s.indexOf(w) >= 0; })) return;
          var L = p.n.charAt(0).toUpperCase(); if (L !== letter) { h += (letter ? "</div>" : "") + '<div class="abc">' + esc(L) + '</div><div class="people">'; letter = L; }
          var f = F[p.f] || {}, extra = (p.b || []).map(function (b) { return BADGE[b]; }).filter(Boolean).join(" · ");
          var ph = p.ph ? '<img src="' + esc(new URL(p.ph, BASE + "nebo/").href) + '" alt="" loading="lazy">' : '<span class="noph" aria-hidden="true">' + esc(L) + "</span>";
          h += '<a class="person" style="--c:' + (f.color || "") + '" href="' + BASE + "nebo/#" + id + '">' + ph + "<span><b>" + esc(p.n) + "</b><small>" + esc([p.d, f.name, extra].filter(Boolean).join(" · ")) + "</small></span></a>"; n++; });
        out.innerHTML = h ? h + "</div>" : '<p class="lead">Нікого не знайшлося. Спробуйте коротше.</p>';
        count.textContent = n + " з " + ids.length + " людей. Натисніть на людину, щоб побачити її на Зоряному дереві.";
      }
      draw();
    });
  }

  // ── хронологія: дати зі сторінок гілок поруч із загальною історією ──
  var HISTORY = [
    [1768, "Коліївщина на Правобережній Україні"],
    [1793, "Правобережна Україна відходить до Російської імперії"],
    [1861, "Скасування кріпосного права"],
    [1897, "Перший загальний перепис населення Російської імперії"],
    [1914, "Початок Першої світової війни"],
    [1917, "Українська революція"],
    [1932, "Голодомор 1932–1933 років"],
    [1939, "Початок Другої світової війни"],
    [1941, "Німецько-радянська війна"],
    [1945, "Кінець Другої світової війни в Європі"],
    [1986, "Чорнобильська катастрофа"],
    [1991, "Незалежність України"]
  ];
  function timeline() {
    var app = doc.getElementById("app");
    R.loadPages().then(function (pages) {
      var ev = [];
      pages.forEach(function (pg) { var br = BRANCH[pg.p.u]; if (!br) return; var d = pg.doc;
        [].forEach.call(d.querySelectorAll(".tl > div"), function (x) { var b = x.querySelector("b"), y = yearOf(text(b)); if (!y) return; var t = text(x).slice(text(b).length).trim();
          ev.push({ y: y, when: text(b), t: t, kind: "подія", br: pg.p.u, u: pg.url + "#" + secId(x) + frag(text(b)) }); });
        [].forEach.call(d.querySelectorAll(".story"), function (x) { var tag = x.querySelector(".tag"), h = x.querySelector("h3"), y = yearOf(text(tag)); if (!y || !h) return; var ht = text(h);
          ev.push({ y: y, when: text(tag), t: ht, kind: "історія", br: pg.p.u, u: pg.url + "#" + secId(x) + frag(ht) }); });
        [].forEach.call(d.querySelectorAll(".doc .t"), function (x) { var b = x.querySelector("b"), bt = text(b), y = yearOf(bt); if (!y) return;
          ev.push({ y: y, when: String(y), t: bt.replace(/^\s*\d{4}\s*·\s*/, ""), kind: "документ", br: pg.p.u, u: pg.url + "#" + secId(x) + frag(bt) }); });
      });
      var fb = "", kind = "", hist = true;
      var bl = [{ k: "", t: "Усі гілки" }].concat(Object.keys(BRANCH).map(function (k) { return { k: k, t: BRANCH[k].t, c: BRANCH[k].c }; }));
      var kl = [{ k: "", t: "Усе" }, { k: "подія", t: "Події" }, { k: "історія", t: "Історії" }, { k: "документ", t: "Документи" }];
      var hb = el("button", { type: "button", "class": "chip", "aria-pressed": "true" }, "Історичне тло"); hb.addEventListener("click", function () { hist = !hist; hb.setAttribute("aria-pressed", hist); draw(); });
      var c2 = chips(kl, function (v) { kind = v; draw(); }); c2.appendChild(hb);
      var count = el("p", { "class": "count", "aria-live": "polite" }), out = el("div", { "class": "years" });
      app.appendChild(chips(bl, function (v) { fb = v; draw(); })); app.appendChild(c2); app.appendChild(count); app.appendChild(out);
      function draw() {
        var L = ev.filter(function (e) { return (!fb || e.br === fb) && (!kind || e.kind === kind); });
        var n = L.length; if (hist) L = L.concat(HISTORY.map(function (h) { return { y: h[0], when: String(h[0]), t: h[1], hist: 1 }; }));
        L.sort(function (a, b) { return a.y - b.y || (b.hist || 0) - (a.hist || 0); });
        var h = "", era = "";
        L.forEach(function (e) { var c = Math.floor(e.y / 100) + 1, ce = ["", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"][c + 0] + " століття";
          if (ce !== era) { h += '<h2 class="era">' + ce + "</h2>"; era = ce; }
          if (e.hist) h += '<div class="ev hist"><div class="y">' + esc(e.when) + '</div><div class="b"><div>' + esc(e.t) + "</div></div></div>";
          else { var br = BRANCH[e.br]; h += '<div class="ev" style="--c:' + br.c + '"><div class="y">' + esc(e.when) + '</div><div class="b"><a href="' + esc(e.u) + '">' + esc(e.t.length > 220 ? e.t.slice(0, 220) + "…" : e.t) + "<small>" + esc(br.t + " · " + e.kind) + "</small></a></div></div>"; } });
        out.innerHTML = h; count.textContent = n + " датованих записів із розділів" + (hist ? " і " + HISTORY.length + " подій загальної історії" : "") + ".";
      }
      draw();
    });
  }

  // ── усі скани з усіх гілок ──
  function gallery() {
    var app = doc.getElementById("app");
    R.loadPages().then(function (pages) {
      var items = [];
      pages.forEach(function (pg) { var br = BRANCH[pg.p.u]; if (!br) return; var d = pg.doc, abs = function (u) { return new URL(u, pg.url).href; };
        [].forEach.call(d.querySelectorAll(".doc"), function (x) { var a = x.querySelector("a.img"), im = a && a.querySelector("img"), t = x.querySelector(".t"); if (!im) return;
          items.push({ br: pg.p.u, href: abs(a.getAttribute("href")), src: abs(im.getAttribute("src")), alt: im.getAttribute("alt") || "", cap: t ? t.innerHTML : "", y: yearOf(text(t && t.querySelector("b"))) || yearOf(text(t)) }); });
        [].forEach.call(d.querySelectorAll("figure > a > img"), function (im) { var a = im.parentNode, fc = a.parentNode.querySelector("figcaption"), alt = im.getAttribute("alt") || "";
          items.push({ br: pg.p.u, href: abs(a.getAttribute("href")), src: abs(im.getAttribute("src")), alt: alt, cap: "<b>" + esc(alt || text(fc)) + "</b>" + (fc && alt && text(fc) !== alt ? esc(text(fc)) : ""), y: yearOf(alt) || yearOf(text(fc)) }); });
      });
      var seen = {}; items = items.filter(function (i) { if (seen[i.href]) return false; seen[i.href] = 1; return true; }); // той самий скан у картці й у тексті — один раз
      var fb = "", fc = "";
      var cents = {}; items.forEach(function (i) { if (i.y) cents[Math.floor(i.y / 100) + 1] = 1; });
      var RN = { 17: "XVII ст.", 18: "XVIII ст.", 19: "XIX ст.", 20: "XX ст.", 21: "XXI ст." };
      var bl = [{ k: "", t: "Усі гілки" }].concat(Object.keys(BRANCH).map(function (k) { return { k: k, t: BRANCH[k].t, c: BRANCH[k].c }; }));
      var cl = [{ k: "", t: "Усі роки" }].concat(Object.keys(cents).sort().map(function (c) { return { k: c, t: RN[c] || c }; }));
      var count = el("p", { "class": "count", "aria-live": "polite" }), out = el("div", { "class": "docs" });
      app.appendChild(chips(bl, function (v) { fb = v; draw(); })); app.appendChild(chips(cl, function (v) { fc = v; draw(); })); app.appendChild(count); app.appendChild(out);
      function draw() {
        var L = items.filter(function (i) { return (!fb || i.br === fb) && (!fc || (i.y && Math.floor(i.y / 100) + 1 === +fc)); }).sort(function (a, b) { return (a.y || 9999) - (b.y || 9999); });
        out.innerHTML = L.map(function (i) { return '<div class="doc"><a class="img" href="' + esc(i.href) + '"><img src="' + esc(i.src) + '" alt="' + esc(i.alt) + '" loading="lazy"></a><div class="t"><span class="br">' + esc(BRANCH[i.br].t) + "</span>" + i.cap + "</div></div>"; }).join("");
        count.textContent = L.length + " з " + items.length + " сканів. Натисніть, щоб розглянути на весь екран.";
        R.scan();
      }
      draw();
    });
  }
})();
