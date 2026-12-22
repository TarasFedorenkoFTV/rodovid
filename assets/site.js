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
  var here = location.href.split("#")[0].replace(/index\.html$/, "");
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ── тема: одразу, до малювання сторінки ──
  // Типово сайт світлий (як папір); темну тему людина вмикає сама кнопкою, і вибір запам'ятовується.
  function applyTheme() { var t = store.get("rodovid-theme") === "dark" ? "dark" : "light"; root.setAttribute("data-theme", t); return t; }
  applyTheme(); root.classList.add("js");

  var ICON = {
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
  var norm = function (s) { return s.toLowerCase().replace(/[ʼ'’`]/g, "").replace(/ё/g, "е"); };

  doc.addEventListener("DOMContentLoaded", function () {
    var main = doc.querySelector("main") || doc.querySelector("section");
    if (main) { if (!main.id) main.id = "zmist"; var sk = el("a", { "class": "skip", href: "#" + main.id }, "Перейти до змісту"); doc.body.insertBefore(sk, doc.body.firstChild); }
    setupNav(); setupBranches(); setupTop(); setupLightbox(); setupStars();
    var fb = doc.querySelector(".findbtn"); if (fb) fb.addEventListener("click", openFind);
    doc.addEventListener("keydown", function (e) {
      if (e.key === "/" && !/^(INPUT|TEXTAREA)$/.test(doc.activeElement.tagName) && !doc.querySelector("dialog[open]")) { e.preventDefault(); openFind(); }
    });
  });

  // ── меню: кнопки, підсвічування поточного розділу ──
  function setupNav() {
    var nav = doc.querySelector("nav.top"); if (!nav) return;
    nav.setAttribute("aria-label", "Розділи сторінки");
    var bar = nav.querySelector(".wrap") || nav;
    var tools = el("div", { "class": "navtools" });
    var bS = btn("search", "Пошук людини чи слова"); bS.addEventListener("click", openFind);
    var bT = btn(root.getAttribute("data-theme") === "dark" ? "sun" : "moon", "Світла або темна тема");
    bT.addEventListener("click", function () { var t = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; store.set("rodovid-theme", t); applyTheme(); bT.innerHTML = ICON[t === "dark" ? "sun" : "moon"]; });
    var bP = btn("print", "Надрукувати сторінку"); bP.addEventListener("click", function () { window.print(); });
    tools.appendChild(bS); tools.appendChild(bT); if (window.innerWidth > 700) tools.appendChild(bP);
    bar.appendChild(tools);

    var links = [].filter.call(bar.querySelectorAll('a[href^="#"]'), function (a) { return a.getAttribute("href").length > 1 && doc.getElementById(a.getAttribute("href").slice(1)); });
    if (!links.length || !("IntersectionObserver" in window)) return;
    var secs = links.map(function (a) { return doc.getElementById(a.getAttribute("href").slice(1)); });
    var cur = null;
    function mark() {
      var y = window.scrollY + 90, best = null;
      secs.forEach(function (s, i) { if (s.getBoundingClientRect().top + window.scrollY <= y) best = i; });
      if (best === cur) return; cur = best;
      links.forEach(function (a, i) { if (i === best) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      if (best != null) { var a = links[best]; var left = a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2; bar.scrollLeft = Math.max(0, left); }
    }
    var tick = false;
    window.addEventListener("scroll", function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; mark(); }); }, { passive: true });
    mark();
  }

  // ── унизу: перехід до інших гілок ──
  function setupBranches() {
    var footer = doc.querySelector("footer"); if (!footer || doc.body.classList.contains("home")) return;
    var box = el("nav", { "class": "branches", "aria-label": "Інші гілки роду" });
    var h = "<h2>Гілки роду</h2><div>";
    PAGES.slice(1).forEach(function (p) { var is = here === BASE + p.u; h += '<a href="' + BASE + p.u + '" style="--c:' + p.c + '"' + (is ? ' class="here" aria-current="page"' : "") + ">" + p.t + "<small>" + p.s + "</small></a>"; });
    h += '<a class="sky" href="' + BASE + 'nebo/">✦ Зоряне дерево<small>уся родина на одному небі</small></a></div>';
    box.innerHTML = h; footer.parentNode.insertBefore(box, footer);
  }

  function setupTop() {
    var b = btn("up", "Нагору", "totop"); doc.body.appendChild(b);
    b.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    window.addEventListener("scroll", function () { b.classList.toggle("on", window.scrollY > 900); }, { passive: true });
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
        var byName = {}; Object.keys(d.PEOPLE).forEach(function (id) { var k = norm(d.PEOPLE[id].n).replace(/\s*\(.*?\)|\s*«.*?»/g, "").trim(); byName[k] = byName[k] ? "-" : id; });
        [].forEach.call(cards, function (c) {
          var n = c.querySelector(".n"); if (!n) return; var k = norm(n.textContent).replace(/\s*\(.*?\)|\s*«.*?»/g, "").replace(/,.*$/, "").trim(), id = byName[k];
          if (!id || id === "-") return;
          var a = el("a", { "class": "star", href: BASE + "nebo/#" + id, title: "Показати на Зоряному дереві", "aria-label": n.textContent.trim() + " — показати на Зоряному дереві" }, "✦");
          c.classList.add("has-star"); c.appendChild(a);
        });
      });
    };
    if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 2500 }); else setTimeout(run, 1200);
  }

  // ── перегляд сканів і фото на весь екран ──
  function setupLightbox() {
    var items = [];
    [].forEach.call(doc.querySelectorAll("main img, section img"), function (img) {
      var a = img.closest("a"), src;
      if (a) { if (!/\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(a.getAttribute("href") || "")) return; src = a.href; } else src = img.currentSrc || img.src;
      var it = { src: src, img: img, trigger: a || img };
      items.push(it);
      if (!a) { img.classList.add("zoomable"); img.tabIndex = 0; img.setAttribute("role", "button"); if (!img.alt) { var fc = img.closest("figure"); fc = fc && fc.querySelector("figcaption"); if (fc) img.alt = fc.textContent.trim(); } img.setAttribute("aria-label", (img.alt || "Фото") + " — збільшити"); }
      else a.removeAttribute("target");
      it.trigger.addEventListener("click", function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(items.indexOf(it)); });
      if (!a) img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(items.indexOf(it)); } });
    });
    if (!items.length) return;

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

  // ── пошук по всіх сторінках і по людях із Зоряного дерева ──
  var find = null, indexP = null;
  function buildIndex() {
    if (indexP) return indexP;
    var pages = PAGES.map(function (p) {
      var url = BASE + p.u;
      var get = url === here ? Promise.resolve(doc) : fetch(url).then(function (r) { return r.text(); }).then(function (t) { return new DOMParser().parseFromString(t, "text/html"); });
      return get.then(function (d) {
        var out = [];
        [].forEach.call(d.querySelectorAll("section, main > .wrap, header.hero"), function (sec) {
          var h2 = sec.querySelector("h2"), st = h2 ? h2.textContent.trim() : "";
          [].forEach.call(sec.querySelectorAll("h2,h3,h4,p,li,.p,.doc .t,.fact,.tl > div,figcaption,.card .place"), function (b) {
            if (b.closest("dialog,nav,script,style")) return;
            if (b.matches("p,li") && b.closest(".p,.doc .t,.fact")) return;
            var t = (b.matches(".p,.doc .t,.fact") ? [].map.call(b.childNodes, function (n) { return n.textContent; }).join(" ") : b.textContent).replace(/✦/g, "").replace(/\s+/g, " ").trim(); if (t.length < 3) return;
            var own = b.closest("[id]"); var id = own && own !== d.body && own.id !== "zmist" ? own.id : "";
            out.push({ t: t, n: norm(t), url: url, id: id, page: p.t, sec: st });
          });
        });
        return out;
      }).catch(function () { return []; });
    });
    indexP = Promise.all(pages.concat([loadData()])).then(function (r) { var d = r.pop(); return { blocks: [].concat.apply([], r), people: d.PEOPLE, fams: d.FAMS }; });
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
          var m = b.t.slice(i).match(/^\S+(\s+\S+){0,3}/), frag = m && b.n.length === b.t.length ? ":~:text=" + encodeURIComponent(b.t.slice(i, i + m[0].length)).replace(/-/g, "%2D") : "";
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
