// Зоряне дерево: ким люди доводяться одне одному. Працює і в браузері, і в node (перевірка: node tools/test_kin.js).
// Рахує лише за даними: p — батьки, st — стать ("ч"/"ж"), pq — батьки, зв'язок із якими ще не доведено, ROWS — подружжя.
(function (root) {
  "use strict";
  function make(P, ROWS) {
    var ids = Object.keys(P), kids = {}, sp = {};
    ids.forEach(function (i) { kids[i] = []; sp[i] = []; });
    ids.forEach(function (i) { (P[i].p || []).forEach(function (q) { if (P[q]) kids[q].push(i); }); });
    function wed(a, b) { if (a !== b && P[a] && P[b] && sp[a].indexOf(b) < 0) { sp[a].push(b); sp[b].push(a); } }
    ROWS.forEach(function (r) { r.forEach(function (u) { for (var j = 1; j < u.length; j++) wed(u[j - 1], u[j]); }); });
    ids.forEach(function (i) { var p = (P[i].p || []).filter(function (q) { return P[q]; }); if (p.length === 2) wed(p[0], p[1]); });
    function sex(i) { return P[i].st || ""; }
    function parents(i, sure) { return (P[i].p || []).filter(function (q) { return P[q] && !(sure && (P[i].pq || []).indexOf(q) >= 0); }); }

    // ── слова: називний (n) і родовий (g) відмінки для чоловіка (0) й жінки (1)
    var ADJ = { 2: ["двоюрідний", "двоюрідного", "двоюрідна", "двоюрідної"], 3: ["троюрідний", "троюрідного", "троюрідна", "троюрідної"] };
    function rep(n) { return new Array(n + 1).join("пра"); }
    function up(d) { return d === 1 ? [["батько", "батька"], ["мати", "матері"]] : d <= 6 ? [[rep(d - 2) + "дід", rep(d - 2) + "діда"], [rep(d - 2) + "бабуся", rep(d - 2) + "бабусі"]] : [["прямий предок, " + d + " поколінь угору", "прямого предка"], ["прямий предок, " + d + " поколінь угору", "прямого предка"]]; }
    function down(d) { return d === 1 ? [["син", "сина"], ["дочка", "дочки"]] : d <= 6 ? d === 2 ? [["онук", "онука"], ["онучка", "онучки"]] : [[rep(d - 3) + "правнук", rep(d - 3) + "правнука"], [rep(d - 3) + "правнучка", rep(d - 3) + "правнучки"]] : [["прямий нащадок", "прямого нащадка"], ["прямий нащадок", "прямого нащадка"]]; }
    function adj(k, w) { var a = ADJ[k]; return [[a[0] + " " + w[0][0], a[1] + " " + w[0][1]], [a[2] + " " + w[1][0], a[3] + " " + w[1][1]]]; }
    var SIB = [["брат", "брата"], ["сестра", "сестри"]], UNC = [["дядько", "дядька"], ["тітка", "тітки"]], NEPH = [["племінник", "племінника"], ["племінниця", "племінниці"]];
    var FAR = [["далекий родич", "далекого родича"], ["далека родичка", "далекої родички"]];
    // a — кроків від глядача до спільного предка, b — від людини до нього
    function words(a, b) {
      if (!b) return up(a); if (!a) return down(b);
      var c = Math.min(a, b), d = a - b;
      if (c >= 4 || (c === 3 && Math.abs(d) > 1) || Math.abs(d) > 6) return null;
      if (d === 0) return c === 1 ? SIB : adj(c, SIB);
      if (d === 1) return c === 1 ? UNC : adj(c, UNC);
      if (d === -1) return c === 1 ? NEPH : adj(c, NEPH);
      return adj(c + 1, d > 0 ? up(d) : down(-d)); // брат діда — двоюрідний дід; двоюрідний брат діда — троюрідний дід
    }
    function say(w, s, k) { return s === "ч" ? w[0][k] : s === "ж" ? w[1][k] : w[0][k] === w[1][k] ? w[0][k] : w[0][k] + " або " + w[1][k]; }

    // ── кровна спорідненість
    var UP = { true: {}, false: {} };
    function above(i, sure) { var key = String(!!sure); if (UP[key][i]) return UP[key][i]; var m = {}; m[i] = 0; var q = [i];
      while (q.length) { var x = q.shift(); parents(x, sure).forEach(function (y) { if (m[y] === undefined) { m[y] = m[x] + 1; q.push(y); } }); } return (UP[key][i] = m); }
    function blood(v, x, sure) {
      var A = above(v, sure), B = above(x, sure), best = null;
      for (var k in A) if (B[k] !== undefined) { var s = A[k] + B[k], r = Math.abs(A[k] - B[k]);
        if (!best || s < best.s || (s === best.s && r < best.r)) best = { s: s, r: r, a: A[k], b: B[k], via: [k] }; else if (s === best.s && r === best.r && A[k] === best.a) best.via.push(k); }
      return best; }
    function climb(i, n, goal, sure) { while (n-- > 0) { var left = above(i, sure)[goal] - 1; i = parents(i, sure).filter(function (q) { return above(q, sure)[goal] === left; })[0]; if (!i) return null; } return i; }
    function half(v, x) { // спільний лише один із батьків
      var a = parents(v), b = parents(x), c = a.filter(function (q) { return b.indexOf(q) >= 0; }); if (c.length !== 1 || (a.length === 1 && b.length === 1)) return "";
      return sex(c[0]) === "ч" ? " по батькові" : sex(c[0]) === "ж" ? " по матері" : ""; }
    function bloodText(v, x, R, k) { var w = words(R.a, R.b); if (!w) return say(FAR, sex(x), k); return say(w, sex(x), k) + (R.a === 1 && R.b === 1 ? half(v, x) : ""); }
    function gloss(v, x, R, sure) { // пояснення простими словами: «брат прадіда»
      var c = Math.min(R.a, R.b), d = R.a - R.b; if (!c || !d || c > 3 || Math.abs(d) > 6) return null;
      var top = R.via[0], S = d > 0 ? climb(v, d, top, sure) : climb(x, -d, top, sure); if (!S) return null;
      var cous = c === 1 ? SIB : c <= 3 ? adj(c, SIB) : null; if (!cous) return null;
      return d > 0 ? { t: say(cous, sex(x), 0) + " " + say(up(d), sex(S), 1), who: S } : { t: say(down(-d), sex(x), 0) + " " + say(cous, sex(S), 1), who: S }; }

    // ── свояцтво: через шлюб
    function mate(s, k) { return s === "ч" ? ["чоловік", "чоловіка"][k] : s === "ж" ? ["дружина", "дружини"][k] : ["чоловік або дружина", "чоловіка або дружини"][k]; }
    var cache = {};
    function base(v, sure) { var key = v + sure; if (cache[key]) return cache[key]; var L = [], T = [];
      ids.forEach(function (i) { var r = blood(v, i, sure); if (r) L.push([i, r]); });
      L.forEach(function (q) { sp[q[0]].forEach(function (t) { if (!blood(v, t, sure)) T.push([q[0], q[1], t]); }); });
      T.sort(function (a, b) { return a[1].s - b[1].s; }); return (cache[key] = { L: L, T: T }); }
    function affinity(v, x, sure) {
      var B = base(v, sure), i, best = null;
      for (i = 0; i < B.T.length; i++) { var R = B.T[i][0], rr = B.T[i][1], t = B.T[i][2];
        if (t === x) { // подружжя кровного родича
          if (R === v) return { text: mate(sex(x), 0), s: 1, who: null };
          var w = rr.a === 0 && rr.b === 1 ? (sex(x) === "ч" ? "зять" : sex(x) === "ж" ? "невістка" : "") : rr.a === 1 && rr.b === 1 && sex(x) === "ж" && sex(R) === "ч" ? "невістка" : rr.a === 1 && rr.b === 1 && sex(x) === "ч" && sex(R) === "ж" ? "зять" : "";
          var long = mate(sex(x), 0) + " " + bloodText(v, R, rr, 1);
          return { text: w || long, s: rr.s + 1, gl: w ? { t: long, who: R } : { t: "", who: R } }; } }
      for (i = 0; i < B.T.length; i++) { R = B.T[i][0]; rr = B.T[i][1]; t = B.T[i][2]; var b = blood(t, x, sure); if (!b) continue;
        var s = rr.s + b.s + 1; if (best && best.s <= s) continue; var txt;
        if (R === v) { txt = b.a === 1 && b.b === 0 ? (sex(t) === "ж" ? (sex(x) === "ч" ? "тесть" : "теща") : (sex(x) === "ч" ? "свекор" : "свекруха")) : say(words(b.a, b.b) || FAR, sex(x), 0) + " " + mate(sex(t), 1); }
        else if (rr.a === 0 && rr.b === 1 && b.a === 1 && b.b === 0) txt = sex(x) === "ч" ? "сват" : sex(x) === "ж" ? "сваха" : "сват або сваха";
        else txt = words(b.a, b.b) && words(rr.a, rr.b) && s <= 7 ? say(words(b.a, b.b) || FAR, sex(x), 0) + " " + mate(sex(t), 1) + " " + bloodText(v, R, rr, 1) : null;
        best = { text: txt || "родич лише через шлюб", s: s, gl: { t: "", who: t }, far: !txt }; }
      return best; }
    function linked(v, x, sure) { var seen = {}, q = [v]; seen[v] = 1; while (q.length) { var i = q.shift(); if (i === x) return true;
      parents(i, sure).concat(kids[i].filter(function (k) { return parents(k, sure).indexOf(i) >= 0; }), sp[i]).forEach(function (j) { if (!seen[j]) { seen[j] = 1; q.push(j); } }); } return false; }

    function one(v, x, sure) {
      if (v === x) return { kind: "self", text: "це ви" };
      var R = blood(v, x, sure);
      if (R) { var w = words(R.a, R.b), g = gloss(v, x, R, sure); return { kind: "blood", a: R.a, b: R.b, text: bloodText(v, x, R, 0), gloss: g, far: !w, common: R.a && R.b ? R.via : [] }; }
      var A = affinity(v, x, sure); if (A) return { kind: "wed", text: A.text, gloss: A.gl && A.gl.t ? A.gl : null, far: !!A.far, common: [] };
      if (linked(v, x, sure)) return { kind: "wed", text: "зв'язок лише через кілька шлюбів", far: true, common: [] };
      return { kind: "none", text: "зв'язку в дереві немає", far: true, common: [] }; }
    var memo = {};
    // rel(глядач, людина) → { text, gloss, common, unsure, kind, a, b }
    function rel(v, x) { var k = v + ">" + x; if (memo[k]) return memo[k]; var r = one(v, x, false), s = one(v, x, true); r.unsure = r.kind !== "none" && (r.kind !== s.kind || r.text !== s.text); return (memo[k] = r); }

    // ── відсіювання неба
    function branches(v) { // дідусі й бабусі глядача; де їх не знаємо — батько чи мати
      var out = []; parents(v).forEach(function (q) { var g = parents(q); if (g.length) out = out.concat(g); else out.push(q); }); return out; }
    // близькість: 1 прямі предки, 2 + брати й сестри предків, діти й онуки, 3 + двоюрідні, 4 усі
    function near(R) { if (!R) return 9; var c = Math.min(R.a, R.b), d = Math.abs(R.a - R.b); if (!R.b) return 1; if (!R.a || R.b === 1) return 2; return c + (d >= 2 ? 1 : 0) <= 2 ? 3 : 4; }
    function select(v, o) { // o: { hilka: id|"", blyz: 1..4, pevni: bool } → { id: 1 }
      var S = {}, sure = !!o.pevni, blyz = o.blyz || 4, g = o.hilka && P[o.hilka] ? o.hilka : "";
      if (!g && blyz === 4) { ids.forEach(function (i) { if (!sure || linked(v, i, true)) S[i] = 1; }); return S; }
      var way = {}, i = v; // шлях від глядача до вибраного дідуся чи бабусі
      if (g && above(v, sure)[g] !== undefined) while (i && i !== g) { way[i] = 1; var left = above(i, sure)[g]; i = parents(i, sure).filter(function (q) { return above(q, sure)[g] === left - 1; })[0]; }
      ids.forEach(function (i) { var r = blood(v, i, sure); if (!r || near(r) > blyz) return; if (g && !way[i] && i !== g && !blood(g, i, sure)) return; S[i] = 1; });
      S[v] = 1; if (g) { S[g] = 1; Object.keys(way).forEach(function (i) { S[i] = 1; }); }
      if (blyz >= 3) Object.keys(S).forEach(function (i) { sp[i].forEach(function (t) { if (!g || !blood(v, t, sure) || blood(g, t, sure)) S[t] = 1; }); });
      return S; }
    return { rel: rel, select: select, branches: branches, above: above, spouses: sp, kids: kids, parents: parents, unsureLinks: function () { return ids.filter(function (i) { return (P[i].pq || []).length; }); } };
  }
  // стать і непевні зв'язки з data.js: поле в самій людині важить більше за спільний перелік
  function fill(P, STAT, NEPEVNI) { ["ч", "ж"].forEach(function (s) { ((STAT || {})[s] || "").split(/\s+/).forEach(function (i) { if (P[i] && !P[i].st) P[i].st = s; }); });
    Object.keys(NEPEVNI || {}).forEach(function (i) { if (P[i] && !P[i].pq) P[i].pq = NEPEVNI[i]; });
    Object.keys(P).forEach(function (i) { if (P[i].st) return; var n = P[i].n; if (/(івна|ївна|овна|евна|ична)(\s|$)/.test(n)) P[i].st = "ж"; else if (/(ович|евич|йович|ьович)(\s|$)/.test(n)) P[i].st = "ч"; }); }
  var API = { make: make, fill: fill };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.KIN = API;
})(typeof window !== "undefined" ? window : this);
