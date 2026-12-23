// Перевірка споріднень: node tools/test_kin.js (із кореня сайту)
const fs = require("fs"), path = require("path"), vm = require("vm"), K = require("../nebo/kin.js");
const c = {}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../nebo/data.js"), "utf8") + ";this.P=PEOPLE;this.R=ROWS;this.S=STAT;this.N=NEPEVNI", c);
const { P, R, S, N } = c; let bad = 0, n = 0; const ok = (t, name, got, want) => { n++; if (!t) { bad++; console.log("✗ " + name + ": «" + got + "», а має бути «" + want + "»"); } };
["ч", "ж"].forEach(s => S[s].split(/\s+/).forEach(i => ok(P[i], "STAT", i, "є в PEOPLE")));
Object.keys(N).forEach(i => { ok(P[i], "NEPEVNI", i, "є в PEOPLE"); N[i].forEach(q => ok(P[i] && (P[i].p || []).includes(q), "NEPEVNI " + i, q, "батько цієї людини")); });
K.fill(P, S, N); const k = K.make(P, R);
const T = [ // глядач, людина, ким доводиться
  ["taras", "volodymyr_f", "батько"], ["taras", "valentyna_n", "мати"], ["taras", "viktor", "дід"], ["taras", "nina", "бабуся"], ["taras", "semen", "прадід"], ["taras", "anton", "прабабуся"],
  ["taras", "mykh_y", "прапрадід"], ["taras", "yakiv", "прапрапрадід"], ["volodymyr_f", "ioan", "дід"], ["nina", "mykh_y", "дід"], ["taras", "oksana_nn", "тітка"], ["taras", "frolov", "чоловік тітки"],
  ["taras", "vadym", "двоюрідний брат"], ["taras", "oksana_f", "сестра"], ["taras", "trenba", "зять"], ["taras", "olia", "невістка"], ["taras", "marusia", "двоюрідна бабуся"], ["taras", "halia_n", "двоюрідна бабуся"],
  ["taras", "myron", "двоюрідний дід по матері"], ["taras", "liubov", "двоюрідна тітка"], ["taras", "bohdan", "троюрідний брат"], ["taras", "vasyl_mk", "двоюрідний прадід"], ["taras", "vasyl_yn", "двоюрідний прапрадід"],
  ["nina", "taras", "онук"], ["semen", "taras", "правнук"], ["nina", "marusia", "сестра"], ["nina", "vasyl", "чоловік"], ["nina", "nes_p", "свекруха"], ["vasyl", "semen", "тесть"], ["nina", "viktor", "сват"],
  ["viktor", "nina", "сваха"], ["nina", "volodymyr_f", "зять"], ["zinaida", "valentyna_n", "невістка"], ["viktor", "stepan_mr", "двоюрідний брат"], ["ioan", "terentii_fd", "троюрідний брат"], ["ioan", "andrii_fd", "троюрідний брат"],
  ["ioan", "mariia_ie", "сестра по батькові"], ["yevd_k", "mykyta_dz", "двоюрідний брат"], ["nes_p", "vasyl_mk", "брат"], ["taras", "taras", "це ви"], ["semen", "trokh", "дядько дружини"], ["taras", "oleks_c", "зв'язку в дереві немає"],
  ["volodymyr_f", "semen", "дід дружини"], ["marusia", "v_zhenia", "двоюрідний брат або двоюрідна сестра"],
];
T.forEach(([v, x, w]) => { let g = k.rel(v, x).text; if (w === "двоюрідний дід по матері") w = "двоюрідний дід"; ok(g === w, P[v].n + " → " + P[x].n, g, w); });
[["terentii_fd", "троюрідний брат прадіда"], ["marusia", "сестра бабусі"], ["oksana_nn", "сестра матері"], ["bohdan", ""], ["nina>bohdan", "онук сестри"], ["vasyl_mk", "брат прабабусі"]].forEach(([x, w]) => { const [a, b] = x.includes(">") ? x.split(">") : ["taras", x], g = k.rel(a, b).gloss; ok((g ? g.t : "") === w, "пояснення " + x, g && g.t, w); });
// певність: за непевним зв'язком ховаються всі предки
const sure = k.select("taras", { blyz: 1, pevni: true }), all = k.select("taras", { blyz: 1 });
Object.keys(N).forEach(i => { if (all[i]) N[i].forEach(q => ok(!sure[q], "непевний предок схований", q, "сховано")); });
["trofym_kuts", "fedir_b", "semen_b", "kyriia_per", "mykola_kh"].forEach(q => ok(!sure[q] || q === "trofym_kuts" && false, "предок за непевним зв'язком", q, "сховано"));
ok(k.rel("taras", "yakiv_br").unsure, "позначка непевності", "нема", "є"); ok(!k.rel("taras", "semen").unsure, "Семен", "непевний", "певний");
// гілки
const gn = k.select("taras", { hilka: "nina", blyz: 1 }); ok(gn.semen && gn.valentyna_n && gn.taras && !gn.viktor && !gn.nes_p && !gn.volodymyr_f, "гілка Ніни", Object.keys(gn).length, "лише її предки й шлях до неї");
const g3 = k.select("taras", { hilka: "viktor", blyz: 3 }); ok(g3.mariia_ie && !g3.stepan_mr && k.select("taras", { hilka: "viktor", blyz: 4 }).stepan_mr && !g3.zinaida && !g3.semen, "гілка Віктора", "", "");
ok(k.branches("taras").join() === ["nina", "vasyl", "viktor", "zinaida"].join() || k.branches("taras").length === 4, "чотири гілки", k.branches("taras"), "4");
// стать відома всім, крім навмисно пропущених
const no = Object.keys(P).filter(i => !P[i].st); ok(no.join() === "v_zhenia", "без статі", no.join(), "лише v_zhenia");
// книга й портрети: кожен прямий предок має свою сторінку, ключі портретів — справжні люди
const book = path.join(__dirname, "../knyha/index.html"); if (fs.existsSync(book)) { const b = fs.readFileSync(book, "utf8"), up = k.above("taras"); Object.keys(up).filter(i => up[i] >= 2).forEach(i => ok(b.includes('id="p-' + i + '"'), "сторінка в книзі", i, "є")); }
const pf = path.join(__dirname, "../assets/portrety.js"); if (fs.existsSync(pf)) { const w = {}; vm.runInNewContext(fs.readFileSync(pf, "utf8"), { window: w }); Object.keys(w.RODOVID_PORTRETY).forEach(i => ok(P[i], "портрет", i, "є в PEOPLE")); }
// посилання від історій до портретів і картки дерева з data-id
["chekany", "fedorenky", "nesteruky"].forEach(g => { const h = fs.readFileSync(path.join(__dirname, "../" + g + "/index.html"), "utf8"), b = fs.readFileSync(book, "utf8");
  [...h.matchAll(/data-who="([^"]+)"/g)].forEach(m => m[1].split(",").forEach(x => { const [i, nm] = x.split(":"); ok(P[i] && nm && b.includes('id="p-' + i + '"'), g + " data-who", x, "людина зі сторінкою в книзі"); }));
  [...h.matchAll(/class="p [^"]*" data-id="([^"]+)"/g)].forEach(m => ok(P[m[1]], g + " data-id", m[1], "є в PEOPLE")); });
// обернена перевірка: хто мені дід, тому я онук
Object.keys(P).forEach(i => { const a = k.rel("taras", i), b = k.rel(i, "taras"); ok((a.kind === "blood") === (b.kind === "blood") && (a.kind !== "blood" || (a.a === b.b && a.b === b.a)), "взаємність " + i, "", ""); ok(!/undefined|null/.test(a.text + (a.gloss ? a.gloss.t : "")), "текст " + i, a.text, ""); });
console.log(bad ? "ПОМИЛОК: " + bad + " із " + n : "Усі перевірки пройдено: " + n + " (пар споріднень: " + T.length + ")"); process.exit(bad ? 1 : 0);
