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
  function yearOf(s) { var m = (s || "").match(YEAR); if (m) return +m[1]; m = (s || "").match(/\b(XXI|XX|XIX|XVIII|XVII|XVI|XV)\s+століття/); if (!m) return null;
    var c = { XV: 1401, XVI: 1501, XVII: 1601, XVIII: 1701, XIX: 1801, XX: 1901, XXI: 2001 }[m[1]]; return c + (/кін/i.test(s) ? 89 : /серед/i.test(s) ? 49 : /друг/i.test(s) ? 50 : 0); }
  // місяць і день перед роком: «28 квітня 1938» → 428; лише рік → 0, тобто на початку року
  var MONTHS = ["січ", "лют", "берез", "квіт", "трав", "черв", "лип", "серп", "верес", "жовт", "листопад", "груд"];
  function dayOf(s) { s = (s || "").toLowerCase(); var y = s.match(YEAR); if (y) s = s.slice(0, y.index); var at = -1, k = 0; MONTHS.forEach(function (m, i) { var p = s.indexOf(m); if (p >= 0 && (at < 0 || p < at)) { at = p; k = i + 1; } });
    if (!k) { var S = { "зим": 1, "весн": 3, "літ": 6, "влітку": 6, "осін": 9, "восен": 9 }; Object.keys(S).forEach(function (w) { if (!k && s.indexOf(w) >= 0) k = S[w]; }); return k * 100; }
    var d = s.slice(0, at).match(/(\d{1,2})\D*$/); return k * 100 + (d ? +d[1] : 0); }
  function text(n) { return n ? n.textContent.replace(/\s+/g, " ").trim() : ""; }
  function frag(t) { var m = t.match(/^\S+(\s+\S+){0,4}/); return m ? "::" + encodeURIComponent(m[0]) : ""; }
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
    if (page === "pedigree") pedigree();
    if (page === "help") helpPage();
    if (page === "guide") guidePage();
    if (page === "memory") memory();
  });

  // ── головна ──
  function many(n, a, b, c) { var d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d >= 2 && d <= 4 && (h < 12 || h > 14) ? b : c; }
  function home() {
    var run = function () {
      Promise.all([R.loadData(), R.loadPages()]).then(function (r) {
        var P = r[0].PEOPLE, pages = r[1];
        [].forEach.call(doc.querySelectorAll(".card"), function (card) {
          var a = card.querySelector('.links a[href]'); if (!a) return; var key = a.getAttribute("href").replace(/#.*$/, ""), br = BRANCH[key]; if (!br) return;
          var fam = card.getAttribute("data-f"), only = card.getAttribute("data-only"), not = card.getAttribute("data-not"); fam = fam ? fam.split(" ") : br.f; // блок може брати лише частину розділу
          var ids = Object.keys(P).filter(function (id) { return fam.indexOf(P[id].f) >= 0; });
          var ys = ids.map(function (id) { return yearOf(P[id].d); }).filter(Boolean), pg = pages.filter(function (x) { return x.p.u === key; })[0];
          var parts = []; if (ids.length) parts.push("<b>" + ids.length + "</b> " + many(ids.length, "людина", "людини", "людей") + " на дереві");
          if (pg) { var nd = only ? 0 : pg.doc.querySelectorAll(".doc").length, ns = [].filter.call(pg.doc.querySelectorAll(".story"), function (x) { var sc = x.closest("section"), id = sc ? sc.id : ""; return only ? id === only : id !== not; }).length; if (ns) parts.push("<b>" + ns + "</b> " + many(ns, "історія", "історії", "історій")); if (nd) parts.push("<b>" + nd + "</b> " + many(nd, "документ", "документи", "документів")); }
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
      return '<li><a href="' + esc(s.u) + (s.u.indexOf("#") < 0 ? "#" : "") + frag(s.f || s.t) + '"><b>' + esc(s.t) + "</b><small>" + esc(br.t || "") + "</small></a></li>"; }).join("");
  }

  // ── непевні зв'язки: список NEPEVNI, поле pq біля людини і лічба спорідненості (nebo/kin.js) ──
  // unsure(id): чи тримається дорога від Тараса до цієї людини бодай на одному недоведеному зв'язку
  function loadKin() {
    doc.head.appendChild(el("style", {}, ".unsure{color:#b0532f;font-weight:700}html[data-theme=dark] .unsure{color:#f0957f}@media print{.pedwhy{display:none}}"));
    var data = fetch(BASE + "nebo/data.js").then(function (r) { return r.text(); }).then(function (t) { return new Function(t + ";return {PEOPLE:PEOPLE,ROWS:ROWS,STAT:STAT,NEPEVNI:NEPEVNI};")(); });
    var lib = window.KIN ? Promise.resolve() : new Promise(function (ok, no) { var s = doc.createElement("script"); s.src = BASE + "nebo/kin.js?v=1"; s.onload = ok; s.onerror = no; doc.head.appendChild(s); });
    return Promise.all([R.loadData(), data, lib]).then(function (r) { var d = r[1]; window.KIN.fill(d.PEOPLE, d.STAT, d.NEPEVNI); var K = window.KIN.make(d.PEOPLE, d.ROWS), memo = {}, weak = {};
      Object.keys(d.PEOPLE).forEach(function (i) { var w = (d.PEOPLE[i].pq || []).concat(d.NEPEVNI[i] || []); if (w.length) weak[i] = w; });
      return { PEOPLE: r[0].PEOPLE, FAMS: r[0].FAMS, NEPEVNI: weak, unsure: function (id) { if (memo[id] === undefined) memo[id] = !!K.rel("taras", id).unsure; return memo[id]; } }; });
  }

  // ── усі люди: алфавітний покажчик ──
  function people() {
    var app = doc.getElementById("app");
    loadKin().then(function (d) {
      var P = d.PEOPLE, F = d.FAMS, ids = Object.keys(P).sort(function (a, b) { return P[a].n.localeCompare(P[b].n, "uk"); });
      var fam = "", q = "", BADGE = { war: "★ воював", rep: "⛓ репресований", hol: "✝ Голодомор" };
      var inp = el("input", { "class": "filterbox", type: "text", inputmode: "search", placeholder: "Ім'я або прізвище…", "aria-label": "Фільтр за іменем", autocomplete: "off" });
      var list = [{ k: "", t: "Усі роди" }].concat(Object.keys(F).map(function (k) { return { k: k, t: F[k].name, c: F[k].color }; }));
      var count = el("p", { "class": "count", "aria-live": "polite" }), out = el("div", {}), why = el("p", { "class": "count" }, "Знак <b class=\"unsure\">?</b> біля імені означає, що зв'язок із Тарасом імовірний, але документом ще не доведений.");
      app.appendChild(inp); app.appendChild(chips(list, function (v) { fam = v; draw(); })); app.appendChild(count); app.appendChild(why); app.appendChild(out);
      inp.addEventListener("input", function () { q = norm(inp.value.trim()); draw(); });
      function draw() {
        var words = q.split(/\s+/).filter(Boolean), h = "", letter = "", n = 0, nq = 0;
        ids.forEach(function (id) { var p = P[id]; if (fam && p.f !== fam) return; var s = norm(p.n + " " + (p.d || "")); if (!words.every(function (w) { return s.indexOf(w) >= 0; })) return;
          var L = p.n.charAt(0).toUpperCase(); if (L !== letter) { h += (letter ? "</div>" : "") + '<div class="abc">' + esc(L) + '</div><div class="people">'; letter = L; }
          var f = F[p.f] || {}, extra = (p.b || []).map(function (b) { return BADGE[b]; }).filter(Boolean).join(" · ");
          var ph = p.ph ? '<img src="' + esc(new URL(p.ph, BASE + "nebo/").href) + '" alt="" loading="lazy">' : '<span class="noph" aria-hidden="true">' + esc(L) + "</span>";
          h += '<a class="person" style="--c:' + (f.color || "") + '" href="' + BASE + "nebo/#" + id + '">' + ph + "<span><b>" + esc(p.n) + (d.unsure(id) ? ' <span class="unsure" title="Зв\'язок імовірний, ще не доведений">?</span>' : "") + "</b><small>" + esc([p.d, f.name, extra].filter(Boolean).join(" · ")) + "</small></span></a>"; n++; if (d.unsure(id)) nq++; });
        why.hidden = !nq;
        out.innerHTML = h ? h + "</div>" : '<p class="lead">Нікого не знайшлося. Спробуйте коротше.</p>';
        count.textContent = n + " з " + ids.length + " людей. Натисніть на людину, щоб побачити її на Зоряному дереві.";
      }
      draw();
    });
  }

  // ── хронологія: дати зі сторінок гілок поруч із загальною історією ──
  var HISTORY = [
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
        L.sort(function (a, b) { return a.y - b.y || (b.hist || 0) - (a.hist || 0) || dayOf(a.when) - dayOf(b.when); });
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

  // ── родовідна таблиця: прямі предки зліва направо, з нумерацією 1, 2–3, 4–7… ──
  function isFemale(n) { // статі в даних немає: визначаємо з по батькові, а як його нема — з імені
    var w = n.replace(/[«(].*$/, "").trim().split(/\s+/), first = (w[0] || "").toLowerCase();
    for (var i = 0; i < w.length; i++) { if (/(івна|ївна|овна|евна|ична)$/i.test(w[i])) return true; if (/(ович|йович|евич|ьович|ич)$/i.test(w[i]) && i > 0) return false; }
    if (/^(микола|ілля|сава|хома|фома|кузьма|лука|микита|ярема|іона|йона|кузьма|олекса|мусій|саша)$/.test(first)) return false;
    return /[ая]$/.test(first) || first === "любов";
  }
  function pedigree() {
    var app = doc.getElementById("app"), NS = "http://www.w3.org/2000/svg";
    loadKin().then(function (d) {
      var P = d.PEOPLE, F = d.FAMS, NEP = d.NEPEVNI, root = new URLSearchParams(location.search).get("id"); if (!P[root]) root = "taras";
      var maxGen = 99, BW = 204, COL = 226, TOP = 96, LEFT = 16;
      // далекі покоління малюємо меншими картками, щоб усе дерево вмістилося на аркуші
      var ghosts = true, GH = 15; // порожні клітинки «невідомо» — для батьків, яких ще не знайдено (до 7-го покоління)
      function bh(g, ghost) { return ghost ? GH : g >= 5 ? 30 : 40; } function fs(g) { return g >= 5 ? [11.5, 9.5, 12, 24] : [13, 11, 17, 32]; }
      var bar = el("div", { "class": "chips" });
      var depth = chips([{ k: "", t: "Усі покоління" }, { k: "4", t: "4 покоління" }, { k: "5", t: "5 поколінь" }, { k: "7", t: "7 поколінь" }], function (v) { maxGen = v ? +v : 99; draw(); });
      var bPng = el("button", { type: "button", "class": "chip" }, "⬇ Зберегти картинкою"), bPr = el("button", { type: "button", "class": "chip" }, "🖨 Надрукувати (А3)");
      var bGh = el("button", { type: "button", "class": "chip", "aria-pressed": "true" }, "Порожні клітинки"); bGh.addEventListener("click", function () { ghosts = !ghosts; bGh.setAttribute("aria-pressed", ghosts); draw(); });
      depth.appendChild(bGh); depth.appendChild(bPng); depth.appendChild(bPr);
      var note = el("p", { "class": "count" }), box = el("div", { "class": "ped", tabindex: "0", "aria-label": "Родовідна таблиця, гортається вбік" });
      var QC = "#b0532f", QT = "Пунктир і знак «?» означають, що зв'язок імовірний, але документом ще не доведений.", why = el("p", { "class": "count pedwhy" }, QT.replace("«?»", '<b class="unsure">«?»</b>'));
      app.appendChild(depth); app.appendChild(note); app.appendChild(box); app.appendChild(why);
      // на телефоні починаємо з чотирьох поколінь: вони видні одразу, а решта за кнопкою
      if (window.innerWidth < 700) { maxGen = 4; [].forEach.call(depth.children, function (b, i) { if (i < 4) b.setAttribute("aria-pressed", i === 1 ? "true" : "false"); }); }
      var svg, size;
      function S(tag, at, txt) { var e = doc.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; }
      function draw() {
        var nodes = [], leaf = 0, deep = 0, nGhost = 0, nQ = 0;
        (function walk(id, num, g, seen, q) { // q: дорога сюди вже пройшла через недоведений зв'язок, тож непевні й усі вище
          var p = P[id], n = { id: id, num: num, g: g, kids: [], q: q }; if (q) nQ++; nodes.push(n); deep = Math.max(deep, g);
          var ps = (p.p || []).filter(function (q) { return P[q] && seen.indexOf(q) < 0; });
          if (ps.length === 2 && isFemale(P[ps[0]].n) && !isFemale(P[ps[1]].n)) ps.reverse();       // батько — парне число, мати — непарне
          if (g + 1 < maxGen) { var slots = [null, null];
            ps.forEach(function (q, i) { slots[ps.length === 1 ? (isFemale(P[q].n) ? 1 : 0) : i] = q; });
            slots.forEach(function (o, i) {
              if (o) n.kids.push(walk(o, num * 2 + i, g + 1, seen.concat([id]), q || (NEP[id] || []).indexOf(o) >= 0));
              else if (ghosts && g < 6) { var gh = { ghost: 1, num: num * 2 + i, g: g + 1, kids: [], y: leaf }; leaf += GH + 4; nodes.push(gh); n.kids.push(gh); deep = Math.max(deep, g + 1); nGhost++; }
            }); }
          n.y = n.kids.length ? n.kids.reduce(function (s, k) { return s + k.y + bh(k.g, k.ghost) / 2; }, 0) / n.kids.length - bh(g) / 2 : (leaf += bh(g) + 5) - bh(g) - 5;
          return n;
        })(root, 1, 0, [], false);
        var W = LEFT * 2 + deep * COL + BW, H = TOP + leaf + (nQ ? 76 : 50);
        size = [W, H]; box.innerHTML = "";
        svg = S("svg", { xmlns: NS, viewBox: "0 0 " + W + " " + H, width: W, height: H, "font-family": "'Segoe UI',Roboto,Arial,sans-serif", role: "img", "aria-label": "Родовідна таблиця: предки. " + P[root].n });
        svg.appendChild(S("rect", { width: W, height: H, fill: "#fbfaf5" }));
        svg.appendChild(S("text", { x: LEFT, y: 34, "font-size": 24, "font-family": "Georgia,serif", fill: "#22302b" }, "Родовідна таблиця · " + P[root].n));
        var GEN = ["", "Батьки", "Діди й бабусі", "Прадіди"];
        for (var g = 0; g <= deep; g++) { var x = LEFT + g * COL, a = Math.pow(2, g), rng = g ? a + "–" + (a * 2 - 1) : "1";
          svg.appendChild(S("text", { x: x, y: 68, "font-size": 12.5, "font-weight": 600, fill: "#836527", "letter-spacing": ".06em" }, (g ? (GEN[g] || (g + 1) + "-ге покоління") : "Покоління 1").toUpperCase()));
          svg.appendChild(S("text", { x: x, y: 84, "font-size": 11.5, fill: "#56635d" }, "№ " + rng)); }
        var lines = S("g", { fill: "none", stroke: "#9aa39d", "stroke-width": 1.3 }); svg.appendChild(lines);
        nodes.forEach(function (n) { n.X = LEFT + n.g * COL; n.Y = TOP + n.y; n.H = bh(n.g, n.ghost); });
        nodes.forEach(function (n) { n.kids.forEach(function (k) { var x1 = n.X + BW, y1 = n.Y + n.H / 2, x2 = k.X, y2 = k.Y + k.H / 2, m = x1 + (x2 - x1) / 2;
          var at = { d: "M" + x1 + " " + y1 + "H" + m + "V" + y2 + "H" + x2 }; if (k.q) { at.stroke = QC; at["stroke-dasharray"] = "5 4"; at["stroke-width"] = 1.6; } lines.appendChild(S("path", at)); }); });
        nodes.forEach(function (n) { if (!n.ghost) return; var w = 96;
          svg.appendChild(S("rect", { x: n.X, y: n.Y, width: w, height: GH, rx: 4, fill: "none", stroke: "#b9beb6", "stroke-dasharray": "3 3" }));
          svg.appendChild(S("text", { x: n.X + 8, y: n.Y + 11, "font-size": 9.5, fill: "#7a837d", "font-style": "italic" }, "невідомо"));
          svg.appendChild(S("text", { x: n.X + w - 5, y: n.Y + 11, "font-size": 9, fill: "#9a8a60", "text-anchor": "end" }, n.num)); });
        nodes.forEach(function (n) { if (n.ghost) return; var BH = n.H, z = fs(n.g); var p = P[n.id], col = (F[p.f] || {}).color || "#999", a = S("a", { href: BASE + "nebo/#" + n.id });
          a.appendChild(S("rect", { x: n.X, y: n.Y, width: BW, height: BH, rx: 6, fill: "#fff", stroke: n.q ? QC : n.g ? "#cdd2ca" : "#836527", "stroke-width": n.g ? 1 : 2 })); if (n.q) a.lastChild.setAttribute("stroke-dasharray", "5 4");
          a.appendChild(S("rect", { x: n.X, y: n.Y, width: 6, height: BH, rx: 3, fill: col, stroke: "#8a8f88", "stroke-width": .4 }));
          var nm = S("text", { x: n.X + 13, y: n.Y + z[2], "font-size": z[0], "font-weight": 600, fill: "#1d2925" }, p.n); a.appendChild(nm);
          if (n.q) { a.appendChild(S("text", { x: n.X + BW - 6, y: n.Y + z[2], "font-size": z[0] + 2, "font-weight": 700, fill: QC, "text-anchor": "end" }, "?")); a.appendChild(S("title", {}, p.n + ": зв'язок імовірний, ще не доведений")); }
          var dd = (p.d || ""); if (dd.length > 40) dd = dd.slice(0, 39) + "…";
          var dt = S("text", { x: n.X + 13, y: n.Y + z[3], "font-size": z[1], fill: "#56635d" }, dd); a.appendChild(dt);
          a.appendChild(S("text", { x: n.X + BW - 6, y: n.Y + z[3], "font-size": z[1], fill: "#836527", "text-anchor": "end", "font-weight": 600 }, n.num));
          svg.appendChild(a); n.t = [nm, dt]; });
        var fams = {}; nodes.forEach(function (n) { if (!n.ghost) fams[P[n.id].f] = 1; }); var lx = LEFT, LY = H - (nQ ? 44 : 20);
        Object.keys(F).forEach(function (f) { if (!fams[f]) return; svg.appendChild(S("rect", { x: lx, y: LY - 10, width: 12, height: 12, rx: 3, fill: F[f].color, stroke: "#8a8f88", "stroke-width": .4 }));
          var t = S("text", { x: lx + 18, y: LY, "font-size": 12, fill: "#56635d" }, F[f].name); svg.appendChild(t); lx += 30 + F[f].name.length * 7; });
        if (nQ) { svg.appendChild(S("path", { d: "M" + LEFT + " " + (H - 22) + "h34", stroke: QC, "stroke-width": 1.6, "stroke-dasharray": "5 4", fill: "none" })); svg.appendChild(S("text", { x: LEFT + 42, y: H - 18, "font-size": 12.5, fill: "#22302b" }, QT)); }
        why.hidden = !nQ;
        box.appendChild(svg);
        nodes.forEach(function (n) { if (n.ghost) return; [[n.t[0], BW - (n.q ? 34 : 20)], [n.t[1], BW - 50]].forEach(function (x) { try { if (x[0].getComputedTextLength() > x[1]) { x[0].setAttribute("textLength", x[1]); x[0].setAttribute("lengthAdjust", "spacingAndGlyphs"); } } catch (e) {} }); });
        box.scrollTop = Math.max(0, nodes[0].Y - box.clientHeight / 2); // щоб першою було видно людину №1, а не порожній кут
        // аркуш для друку: альбомний чи книжковий — як краще лягає таблиця
        var pg = doc.getElementById("ped-page") || doc.head.appendChild(el("style", { id: "ped-page", media: "print" }));
        pg.textContent = "@page{size:A3 " + (H > W * 1.05 ? "portrait" : "landscape") + ";margin:9mm}.ped svg{width:100%;height:auto;max-height:" + (H > W * 1.05 ? 390 : 268) + "mm;margin:0 auto}body[data-page=pedigree] section{padding:0}body[data-page=pedigree] main{padding:0}";
        var uniq = {}; nodes.forEach(function (n) { if (!n.ghost) uniq[n.id] = 1; }); var nU = Object.keys(uniq).length;
        note.textContent = nU + " " + many(nU, "людина", "людини", "людей") + ", поколінь: " + (deep + 1) + (nGhost ? ", порожніх клітинок «невідомо»: " + nGhost : "") + ". Числа — нумерація предків: батько має число вдвічі більше, ніж дитина, мати — на одиницю більше за батька. Натисніть на людину, щоб відкрити її на Зоряному дереві.";
      }
      draw();
      bPr.addEventListener("click", function () { window.print(); });
      bPng.addEventListener("click", function () {
        var xml = new XMLSerializer().serializeToString(svg), img = new Image(), k = Math.min(2, 8000 / size[0]);
        img.onload = function () { var c = doc.createElement("canvas"); c.width = size[0] * k; c.height = size[1] * k; var x = c.getContext("2d"); x.drawImage(img, 0, 0, c.width, c.height);
          c.toBlob(function (b) { var a = el("a", { href: URL.createObjectURL(b), download: "rodovidna-tablytsia.png" }); doc.body.appendChild(a); a.click(); a.remove(); }, "image/png"); };
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
      });
    });
  }

  // ── «Допоможіть родоводу»: питання з розділів гілок, слово в слово ──
  function collect(sel, into, emptyText) {
    R.loadPages().then(function (pages) { var n = 0;
      pages.forEach(function (pg) { var br = BRANCH[pg.p.u]; if (!br) return;
        [].forEach.call(pg.doc.querySelectorAll(sel), function (src) {
          var sec = el("section", {}), h = src.querySelector("h2"), body = src.cloneNode(true);
          [].forEach.call(body.querySelectorAll("h2,.hx,script,style"), function (x) { x.remove(); });
          [].forEach.call(body.querySelectorAll("[id]"), function (x) { x.removeAttribute("id"); });
          [].forEach.call(body.querySelectorAll("a[href]"), function (x) { x.setAttribute("href", new URL(x.getAttribute("href"), pg.url).href); });
          [].forEach.call(body.querySelectorAll("img[src]"), function (x) { x.setAttribute("src", new URL(x.getAttribute("src"), pg.url).href); });
          var id = src.closest("[id]"); id = id && id.id !== "zmist" ? id.id : "";
          sec.innerHTML = '<h3 style="--c:' + br.c + '" class="from"><a href="' + pg.url + (id ? "#" + id : "") + '">' + esc(br.t) + "</a>" + (h ? " · " + esc(text(h).replace(/#$/, "")) : "") + "</h3>";
          var w = el(/^(UL|OL)$/.test(src.tagName) ? src.tagName.toLowerCase() : "div", { "class": "quoted " + (src.className || "") }); while (body.firstChild) w.appendChild(body.firstChild); sec.appendChild(w); into.appendChild(sec); n++; }); });
      if (!n) into.innerHTML = '<p class="lead">' + emptyText + "</p>"; R.scan();
    });
  }
  function helpPage() { collect("section#help .help, section#search .help", doc.getElementById("app"), "Питань поки немає."); }
  function guidePage() { var s = doc.getElementById("sources-all"); if (s) collect(".sources", s, "Джерела описані в кожному розділі."); }

  // ── «Пам'ять»: імена загиблих і репресованих, позначені на сторінках гілок ──
  // <span class="mem" data-mem="w1|w2|hol|rep|occ|upa" data-kin="rid|imov|q|selo|ne" data-name="Ім'я" data-note="коротко">…</span>
  // <span class="memsum" data-mem="…" data-name="Село" data-note="число">…</span>  — підсумок по селу
  var MEM = [["w1", "Перша світова війна", "1914–1918"], ["hol", "Голодомор", "1932–1933"], ["rep", "Репресії", "Розстріляні, померлі після арешту й засуджені до таборів"], ["w2", "Друга світова війна", "Загиблі й зниклі безвісти"], ["w2u", "Воювали, подальша доля невідома", "Друга світова війна. Ці люди не обов'язково загинули"], ["occ", "Окупація", "1941–1944"], ["upa", "Ворона після війни", "Підпілля, облави й убивства, 1945–1948"]];
  var KIN = { rid: "наша рідня", imov: "імовірно, рідня", q: "спорідненість не доведена", selo: "односельці, про спорідненість нічого не відомо", ne: "не рідня" };
  function memory() {
    var app = doc.getElementById("app");
    R.loadPages().then(function (pages) {
      var all = [], sums = [];
      pages.forEach(function (pg) { var br = BRANCH[pg.p.u]; if (!br) return;
        [].forEach.call(pg.doc.querySelectorAll(".mem[data-mem],.memsum[data-mem]"), function (x) { var g = function (k) { return x.getAttribute("data-" + k) || ""; };
          (x.classList.contains("mem") ? all : sums).push({ k: g("mem"), kin: g("kin") || "q", n: g("name") || text(x), note: g("note"), br: pg.p.u, c: br.c, bt: br.t, u: pg.url + "#" + secId(x) + "::" + encodeURIComponent((g("name") || text(x)) + (x.classList.contains("memsum") ? "|" + g("mem") : "")) }); }); });
      if (!all.length) { app.innerHTML = '<p class="lead">Не вдалося зібрати імена. Перевірте з\'єднання й оновіть сторінку.</p>'; return; }
      var ord = ["rid", "imov", "q", "selo", "ne"], fb = "", fk = "";
      var out = el("div", {}), count = el("p", { "class": "count", "aria-live": "polite" });
      app.appendChild(chips([{ k: "", t: "Усі імена" }, { k: "rid", t: "Лише рідня й імовірна рідня" }], function (v) { fk = v; draw(); }));
      app.appendChild(chips([{ k: "", t: "Усі гілки" }].concat(Object.keys(BRANCH).map(function (k) { return { k: k, t: BRANCH[k].t, c: BRANCH[k].c }; })), function (v) { fb = v; draw(); }));
      app.appendChild(count); app.appendChild(out);
      function draw() {
        var L = all.filter(function (e) { return (!fb || e.br === fb) && (!fk || e.kin === "rid" || e.kin === "imov"); }), h = "";
        count.textContent = "Імен на сторінці: " + L.length + ". Натисніть на ім'я, щоб прочитати, звідки ми це знаємо.";
        MEM.forEach(function (m) {
          var G = L.filter(function (e) { return e.k === m[0]; }).sort(function (a, b) { return ord.indexOf(a.kin) - ord.indexOf(b.kin); }), S = fk ? [] : sums.filter(function (e) { return e.k === m[0] && (!fb || e.br === fb); });
          if (!G.length && !S.length) return;
          h += '<section class="memsec" id="' + m[0] + '"><h2>' + m[1] + '</h2><p class="lead">' + m[2] + "</p>";
          ord.forEach(function (k) { var K = G.filter(function (e) { return e.kin === k; }); if (!K.length) return;
            h += '<h3 class="kin kin-' + k + '">' + KIN[k].charAt(0).toUpperCase() + KIN[k].slice(1) + '</h3><div class="memlist">' + K.map(function (e) { return '<a href="' + esc(e.u) + '" style="--c:' + e.c + '"><b>' + esc(e.n.replace(/ \(Перша світова\)$/, "")) + "</b><small>" + esc(e.note) + "</small></a>"; }).join("") + "</div>"; });
          if (S.length) h += '<h3 class="kin">По селах</h3><div class="memlist sums">' + S.map(function (e) { return '<a href="' + esc(e.u) + '" style="--c:' + e.c + '"><b>' + esc(e.n) + "</b><small>" + esc(e.note) + "</small></a>"; }).join("") + "</div>";
          h += "</section>"; });
        out.innerHTML = h || '<p class="lead">За цим вибором імен немає.</p>';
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
