// Перевірка карток предків: node tools/test_zhyttia.js [id …] (з id — надрукувати шлях життя)
const fs = require("fs"), path = require("path"), vm = require("vm"), KN = require("../nebo/kin.js"), Z0 = require("../assets/zhyttia.js"), R = path.join(__dirname, "..");
const c = {}; vm.runInNewContext(fs.readFileSync(R + "/nebo/data.js", "utf8") + ";this.P=PEOPLE;this.R=ROWS;this.S=STAT;this.N=NEPEVNI", c); const P = c.P; KN.fill(P, c.S, c.N);
const Z = Z0.make(P, c.R, c.N), D = Object.keys(Z.up).filter(Z.direct); let n = 0, bad = 0; const ok = (t, m) => { n++; if (!t) { bad++; console.log("✗ " + m); } };
const want = process.argv.slice(2); if (want.length) { want.forEach(i => { console.log("## " + P[i].n + " | " + P[i].d); Z.life(i).items.forEach(e => console.log("  " + (e.c === "s" ? "   · " : "") + e.t + " | " + e.a + " | " + e.x + (e.f ? " (" + e.f + ")" : ""))); console.log("  " + Z.marks(i).map(m => m[0] + ": " + m[2]).join(" / ")); const w = Z.way(i); console.log("  " + w.l.join(" > ") + " слабке: " + w.at); }); process.exit(); }
Z0.WED.forEach(w => { ok(P[w[0]] && P[w[1]], "шлюб " + w); ok(P[w[0]].st === "ч" && P[w[1]].st === "ж", "шлюб, стать " + w); });
[Z0.OWN, Z0.DOC].forEach(o => Object.keys(o).forEach(i => ok(D.includes(i), "не прямий предок: " + i)));
Object.values(Z0.PEV).join(" ").split(" ").forEach((i, k, a) => { ok(D.includes(i), "певність: " + i); ok(a.indexOf(i) === k, "певність двічі: " + i); });
Object.keys(Z0.DOC).forEach(i => Z0.DOC[i].split(" ").forEach(k => { ok(Z0.C[k], "знімок " + k); const f = Z0.C[k][0], t = Z0.NOTH[f] ? f : f.replace("/img/", "/img/thumb/").replace(/\.png$/, ".jpg"); ok(fs.existsSync(R + "/" + f), "файл " + f); ok(fs.existsSync(R + "/" + t), "мініатюра " + t); }));
Object.keys(c.N).filter(i => D.includes(i)).forEach(i => c.N[i].forEach(q => ok("ih".includes(Z.mark(q)[2]), "небо каже «непевно», картка ні: " + q)));
const K = KN.make(P, c.R), Q = D.filter(Z.unsure); D.forEach(i => ok(Z.unsure(i) === K.rel("taras", i).unsure, "«?» у картці й на небі різне: " + i));
["danylo_buz", "ivan_fb", "fedir_b", "semen_b", "lev_k", "ihn_kaz", "yakiv_br", "ksen", "yevh_shp"].forEach(i => ok(Z.unsure(i), "має бути «?»: " + i)); ["yakiv", "ivan_b", "fedir_buz", "ivan_f", "fedir_shk", "pavlo"].forEach(i => ok(!Z.unsure(i), "зайвий «?»: " + i));
console.log("непевних предків: " + Q.length + ": " + Q.join(" ")); let ev = 0; D.forEach(i => { const L = Z.life(i), e = L.end, last = Math.max(...L.items.filter(x => "bwok".includes(x.c)).map(x => x.o.y), 0); ev += L.items.length; ok(Z.way(i) && Z.way(i).l.slice(-1)[0] === "taras", "шлях " + i);
  L.items.forEach(x => { ok(!/undefined|NaN/.test(x.t + x.a + x.x), i + " " + x.t + x.x); const m = /(\d+) р/.exec(x.a); ok(!m || +m[1] < 100, i + " вік " + x.a);
    if (e && !e.lim) ok(x.o.y <= (e.y2 || e.y), i + ": після смерті " + x.t + " " + x.x); else if (x.c === "s" || x.c === "d") ok(x.o.y <= Math.max(last, Z0.span(P[i].d).seen), i + ": після останнього сліду " + x.t + " " + x.x); }); });
// відомі відповіді
const has = (i, t, a) => ok(Z.life(i).items.some(x => x.x.includes(t) && x.a === a), i + ": «" + t + "» " + a + " → " + Z.life(i).items.filter(x => x.x.includes(t)).map(x => x.a));
has("avks", "Ксенія", "у 9 років"); has("avks", "Помер батько", "у 15 років"); has("mykola_n", "Шлюб", "у 23 роки"); has("olena_v", "Помер чоловік", "у 58 років"); has("apollos", "Шлюб", "у 24 роки"); has("ivan_h", "Шлюб", "у 40 років"); has("klym_dz", "Шлюб", "у 19 років"); has("vasyl", "Червоної", "6 місяців");
D.forEach(i => { const h = Z0.view(Z, P, i, { base: "", href: q => "#" + q }).life; ok(!(/не знаємо/.test(h) && (Z.life(i).alive || Z.life(i).end)), "про живу людину: «коли померла» " + i); });
ok(Z.life("nina").alive && !Z.life("zinaida").alive && !Z.life("viktor").alive && !Z.life("vasyl").alive, "хто живий");
ok(!Z.life("borys").items.some(x => x.o.y > 1946), "Борис після 1946"); ok(Z.way("danylo_buz").at.join() === "danylo_buz,fedir_buz", "слабка ланка Данила"); ok(Z.life("nes_f").items.find(x => x.x.includes("Ганна")).f === "i", "Ганна у Федора без «імовірно»"); ok(Z.way("ivan_b").at.join() === "ivan_b", "Іван Бойко: особа непевна"); ok(Z.way("semen_b").at.length > 0, "лінія Бойків непевна");
console.log(bad ? "ПОМИЛОК: " + bad + " із " + n : "Картки: усе гаразд, перевірок " + n + "; предків " + D.length + ", подій " + ev); process.exit(bad ? 1 : 0);
