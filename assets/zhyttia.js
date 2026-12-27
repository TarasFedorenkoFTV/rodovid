// Картка предка: шлях життя, знімки, три позначки певності, лінія до Тараса.
// Працює і в браузері (книга, небо), і в node (перевірка: node tools/test_zhyttia.js).
// Дати й рідня беруться з nebo/data.js; тут лише те, чого там немає: шлюби, випадки з життя, події сіл, знімки, певність.
(function (root) {
  "use strict";
  // шлюби: чоловік, дружина, дата, примітка
  var WED = [
    ["ioan", "mariia_f", "1933-02-05"], ["borys", "maryna_k", "1930-06-01"], ["mykola_n", "olena_v", "1900-05-31"], ["iona", "mariia_b", "1900"], ["ilarion", "khrystia", "1903"],
    ["yerof_k", "yevd_k", "1912-01"], ["ant_k", "oleksandra", "1861-10-22"], ["karp_f", "kateryna_f", "1862-10-21"], ["kuzma_b", "varvara_b", "1862-10-14"], ["pavlo_fy", "yevh_shp", "1869-10-05"],
    ["lev_k", "feod_k", "1871"], ["apollos", "akylyna", "1891-05"], ["ivan_h", "domn", "1850-02-12"], ["ivan_l", "ksenia_l", "1846-11-10"], ["yakiv_bil", "yevd_osa", "1842"], ["hryh_mar", "anna_shyn", "1841"],
    ["matvii_fy", "ahafiia_fy", "1845-05-27"], ["mykh_kost", "feod_kost", "1855"], ["klym_dz", "anast_dz", "1862-01-21"], ["ivan_f", "daria_f", "1789-01-28"], ["myron_fy", "iryna_fy", "1816-01-16"],
    ["ivan_sb", "zinov_b", "1783-01-30"], ["vasyl_kuts", "pelah_kuts", "1784-11-10"]
  ];
  // випадки з життя: [дата, текст, "p" — переказ, "i" — імовірно, напис замість дати]. Кожен означає, що людина тоді жила ("x" — не означає).
  var OWN = {
    semen: [["1941", "Відпросився з полку додому, а полк пішов. Переховувався по погребах", "p"], ["1944-03", "Знову пішов на фронт, кавалеристом", "p"], ["1944-12-30", "Записаний убитим під селом Арки в Угорщині, 43-й гвардійський кавалерійський полк. Насправді вижив"], ["1944-12-31", "Був тяжко поранений у ногу, день пробув у полоні. Додому прийшла похоронка", "p", "кінець 1944"], ["1945-06", "Повернувся живий, з пораненою ногою. Рана так і не загоїлася", "p"], ["1973", "Через гангрену відрізали поранену ногу", "p", "бл. 1973–1974"], ["1975", "Близько цього року дістав «Запорожець» як інвалід війни", "p"]],
    anton: [["1927-01-01", "Записана незаміжньою в батьковому дворі"]],
    nes_p: [["1945-10", "Облава у Вороні: серед заарештованих «Несторук Параска»", "i"], ["1948", "Народився син, Мирон", "p"]],
    ioan: [["1938-01-13", "Підписав акт про сина Василя, що народився мертвим. Працював конюхом у колгоспі"], ["1946", "Повернувся з війни", "p"]],
    mariia_f: [["1938-01", "Народився мертвим син, Василь. Працювала в колгоспі"]],
    borys: [["1946", "Повернувся з війни близько цього року", "p"]],
    mykh_y: [["1897", "Уже шив чоботи разом із батьком"], ["1941", "Коли почалася війна, сів у Криму на баржу. Рідним сказали, що її затопили", "p"]],
    kyl: [["1897", "Записана в батьківській хаті, з братами Іваном і Прокопом"]],
    motr: [["1927-09-18", "Обрана до «п'ятдесятки» засновників церковної громади"]],
    fedir: [["1897", "Жив із матір'ю-вдовою та братами"], ["1927-01-01", "Господар: 3,86 десятини, пара коней, корова"]],
    mykola_n: [["1916-06-12", "На війні загинув брат, Василь"]],
    olena_v: [["1912", "Стала сільською повитухою після свекрухи"], ["1944-01-05", "Народився онук, Василь"]],
    iona: [["1902", "Помер малим перший син Іван"], ["1913-10", "Народився син, Лука: останній відомий слід"]],
    mariia_b: [["1902", "Помер малим перший син Іван"], ["1913-10", "Народився син, Лука"]],
    yevd_k: [["1928-03-27", "Народився син, Степан: останній відомий слід"]],
    avks: [["1897", "Хлібороб; у хаті жив і чужий чотирирічний хлопчик, якого взяли на утримання"]],
    sekl: [["1897", "Утримувала з чоловіком чужого чотирирічного хлопчика"]],
    yakiv: [["1897", "Чоботар у власній хаті. Писар дав йому обидва прізвища: «Чекан, он же Шутий»"]],
    yevd: [["1897", "На руках місячна дочка, Анна"]],
    oleksandra: [["1897", "Удова, господиня двору; з нею п'ятеро синів"]],
    mykh_vol: [["1884", "Народилася дитина від другої дружини, теж Агафії"]],
    kuzma_b: [], ahryp_muz: [["1875", "Народилася дочка, Пелагія"], ["1889", "Народився син, Фома"]],
    yevh_shp: [["1881", "Народився син, Василь"]],
    akylyna: [["1896", "Народилася ще одна дитина"]],
    apollos: [["1888", "Близько цього року взяли до війська, у Кабардинський полк", "i"], ["1909", "Народився син, Яків"]],
    ivan_h: [["1866-07-18", "Народився син, Омелян. Іван уже «селянин-власник»"]],
    yakiv_br: [["1864", "Записаний із дружиною й п'ятьма дітьми"]], mariia_br: [["1843", "Уже заміжня, їй 17"], ["1864", "Записана при чоловікові з п'ятьма дітьми"]],
    ihn_kaz: [["1865", "Записаний у дворі 11 із дочкою Секлетикією"]], anast_kaz: [["1865", "Записана при чоловікові з дочкою Секлетикією"]],
    yosyf_k: [["1856-02", "Овдовівши, взяв удову Соломію"], ["1865", "Жив одним двором з одруженим Антоном"]],
    nykyfor_l: [["1835", "Одинадцятирічний, при матері-вдові"], ["1859", "Записаний у сповідному списку"]],
    yevd_l: [["1838", "Перший шлюб, із 47-річним Михайлом Кравчуком", "i"], ["1846", "Записана з чоловіком Никифором і маленькою Олександрою"]],
    yakiv_f: [["1821", "Живе при матері-вдові"], ["1874", "Ще живий: останній відомий слід"]],
    maryna_f: [["1850", "Записана сама з п'ятьма дітьми, без чоловіка"]],
    hryh_ber: [["1837", "Записаний із дружиною Марією та трьома доньками"]],
    vlas_muz: [["1837", "Жив із матір'ю-вдовою та братами"], ["1855", "Свідок на весіллі Михайла Костенка й Феодосії Андрущук, теж наших предків"]],
    feodora_muz: [["1841", "Народилася дочка, Марфа"], ["1858", "Народила останню з відомих дітей"]],
    kyriia_per: [["1858-05", "Вийшла за вдівця Климентія Кравенка"], ["1871", "Згадана на весіллі дочки"]],
    mykola_kh: [["1862", "Священик записав його Куценком"], ["1864", "І знову Хмурою"]], oleksandra_kh: [["1862", "Записана при чоловікові"]],
    feod_kost: [["1848-08-25", "Від холери помер батько, Тарас Андрущук"]],
    fedir_b: [["1837", "Жив із трьома синами, і всіх звали Іванами"]],
    hryh: [["1826-04", "Найімовірніше, він хрестив сина в поселянина Дригуна. Священник записав його Чеканом"]],
    anna_h: [["1818-03-15", "Народився син, Олексій", "i"]],
    nyk: [["1811", "Записаний сином Василя"]],
    yul: [["1844", "Вдова з дітьми, живе в чужому дворі"], ["1858", "Ще жива: останній відомий слід"]],
    klym_l: [["1795", "Живе при матері-вдові Агафії"], ["1819", "Уже сам господар; при ньому шестирічний Іван"]],
    fedir_buz: [["1835", "Живе в Аврамівці з дружиною та п'ятьма дітьми"]], yuliana_buz: [["1835", "Записана з чоловіком і п'ятьма дітьми"]],
    anna_mk: [["1835", "Вдова, живе із синами Трохимом і Йосифом"]], hlyk_l: [["1835", "Вдова із синами Кирилом, Кіндратом і Никифором"]],
    stefan_z: [["1828", "Записаний із дружиною й дітьми"]], domn_z: [["1828", "Записана при чоловікові"], ["1840", "У 1840-х живе із сином Денисом у чужому дворі"]],
    mykola_hr: [["1837", "Жив із дружиною Ксенією й дочкою"]], ksenia_hr: [["1837", "Записана при чоловікові"]],
    yevd_muz: [["1837", "Вдова, голова двору"]], ivan_pmuz: [["1805", "Народився син, Іван"]],
    kresk_dz: [["1818", "Живе у дворі діда Стефана й баби Параскеви"], ["1862", "Ще живий: останній відомий слід"]],
    vasyl_kost: [["1816", "Хрестив дочку"]], pelah_kost: [["1850", "Вдова, живе із сином Михайлом"], ["1862", "Ще жива: останній відомий слід"]],
    oleksii_kh: [["1807", "Ще неодружений, при батькові", "i"], ["1818", "Уже у дворі вдови Ксенії Хмури"]],
    ksenia_kh: [["1794", "Другий шлюб, із Данилом Хмурою"], ["1850", "Удова, «Хмуриха»"]],
    myron_fy: [["1818", "Живе у дворі вітчима, Федора Поліщука"]],
    pavlo: [["1800", "Записаний у Старому Монастирищі з дружиною й двома синами"]], ksen: [["1806", "Записана при чоловікові"]],
    vas_z: [["1819", "Записаний в Аврамівці"]], ivan_sb: [["1795", "Живе з дружиною, чотирма дітьми, братом і матір'ю"], ["1818", "Записаний у сповідному списку"]],
    zinov_b: [["1800", "Близько цього року народила останню з відомих дітей"]],
    ahaf_l: [["1795", "Вдова з трьома дітьми"]], mykh_kad: [["1795", "Записаний у Половинчику"]],
    vasyl_kuts: [["1795", "Ткач, учить ремесла челядника Хому"], ["1818", "Ще живий: останній відомий слід", "i"]],
    pelah_kuts: [["1795", "Записана при чоловікові"]],
    ivan_f: [["1795", "Живе «родичем» у дворі Андрія Лук'янчука. Найімовірніше, ткач", "i"], ["1798", "Має свій двір, двох робітників і робітницю"], ["1807", "Записаний як син Федора Шкляра, 42 роки"]],
    daria_f: [["1821", "Вдова, при ній наймолодший Яків"], ["1837", "Ще жива: останній відомий слід"]],
    fylon: [["1772", "Перший шлюб, з Анною, дочкою Прохора"], ["1795", "Записаний із синами Мироном і Олексієм та дочкою Меланією"]],
    nataliia_fy: [["1790-08", "Поховала дочку Феодосію"], ["1821", "Удруге вдова"]],
    mariia_sb: [["1795", "Вдова, живе при синах"], ["1798", "Голова двору"]],
    fedir_shk: [["1795", "Живе з дружиною Анною й дітьми"], ["1800-01-26", "Був хрещеним: останній відомий слід"]], anna_shk: [["1795", "Записана при чоловікові"], ["1798", "Записана при чоловікові: останній відомий слід"]],
    karpo_kor: [["1795", "Записаний із дружиною у своєму дворі"]], uliana_kor: [["1795", "Записана при чоловікові"]]
  };
  var END = { nataliia_fy: "17.01.1822" }; // смерті, яких ще нема в полі d
  // події сіл: [початок, кінець або "", текст]; куди веде посилання
  var LAND = [["1793", "", "Правобережжя відходить від Польщі до Російської імперії"], ["1861-02-19", "", "Скасовано кріпацтво"], ["1863-09-01", "", "Селян переводять на викуп землі: вона їхня, але в борг"], ["1914", "1918", "Перша світова війна"]];
  var SELO = {
    m: { u: "chekany/#serfdom", n: "Монастирище й Аврамівка", e: LAND.concat([["1862", "", "Селяни Монастирища не приймають уставної грамоти, пан викликає військо"], ["1872", "", "Холера в Аврамівці забирає близько 83 людей"], ["1905", "1906", "Страйки на бурякових полях пана Подоського"], ["1917", "1918", "Селяни громлять і спалюють палац Подоських"], ["1932", "1933", "Голодомор"], ["1941-07-23", "1944-03-10", "Німецька окупація"]]) },
    p: { u: "chekany/#kaduky", n: "Половинчик", e: LAND.concat([["1929", "", "У Половинчику створюють колгосп «Праця»"], ["1932", "1933", "Голодомор: серед померлих у селі четверо Кадуків"], ["1937-11", "", "Трохима й Кузьму Кадуків засуджують до таборів"], ["1941-07-23", "1944-03-10", "Німецька окупація"]]) },
    f: { u: "fedorenky/#village", n: "Федюківка", e: LAND.concat([["1768", "", "До сусідньої Лисянки доходить Коліївщина"], ["1848-08", "", "Холера: за кілька тижнів у селі помирають десятки людей"], ["1855-03", "", "Київська козаччина: Федюківка один із двох осередків"], ["1869-09-11", "", "Шестеро виборних не підписують план викупу землі"], ["1878", "", "У селі працює парова прядильня"], ["1907-09", "", "Відкрито школу"], ["1929", "", "У селі засновують три колгоспи"], ["1932", "1933", "Голодомор: у селі помирає близько 222 людей"], ["1938-04-28", "", "«Трійка» засуджує до розстрілу дев'ятьох колгоспників Федюківки"], ["1944-01", "", "Фронт поруч, у школі радянський шпиталь"], ["1947", "", "Знову голод"]]) },
    v: { u: "nesteruky/#vorona", n: "Ворона", e: [["1846", "", "У Вороні збудовано церкву Успіння"], ["1848", "", "В Австрії скасовано панщину"], ["1909", "1915", "У школі вчить поетка Марійка Підгірянка"], ["1914", "1918", "Перша світова війна"], ["1939-04-11", "", "Польська влада закриває читальню «Просвіти»"], ["1944-03", "", "Фронт проходить через край"], ["1944-07", "", "Червона армія прийшла остаточно"], ["1945-10", "", "Облава у Вороні"]] },
    h: { u: "chekany/#serfdom", n: "Монастирищенський край", e: LAND }
  };
  var FAMSELO = { ch: "m", zah: "m", lyu: "m", kad: "p", nes: "v", fed: "f", fyl: "f", boy: "f" };
  var IDSELO = { yevd: "h", yakiv_br: "h", mariia_br: "h", danylo_buz: "h", mykh_lub: "", nina: "m", vasyl: "v" };
  // знімки: [файл, підпис]. Підпис каже лише те, що на знімку справді видно.
  var A = "chekany/img/", F = "fedorenky/img/", N = "nesteruky/img/";
  var C = {
    hrom: [A + "1927-kaduky-hromada.jpg", "1927 рік, список церковної громади Половинчика: Федір, 51, Мотря, 49, і «Антіна», 19"], p1897k: [A + "1897-perepys-kaduky.jpg", "Перепис 1897 року, Половинчик: вдова Олександра із синами"], sh1861: [A + "1861-shliub-kaduk.png", "1861 рік: запис про шлюб Антона Кадука й Олександри Лисюк"],
    ya97m: [A + "1897-riadok-yakiv.jpg", "Перепис 1897 року: рядок чоботаря Якова, батька Михайла. Михайло записаний у тій самій хаті"], ya97e: [A + "1897-riadok-yakiv.jpg", "Перепис 1897 року: рядок чоботаря Якова, чоловіка Євдокії. Вона записана в тій самій хаті"], ya97: [A + "1897-perepys-yakiv.jpg", "Перепис 1897 року, Аврамівка: родина чоботаря Якова"], ya97r: [A + "1897-riadok-yakiv.jpg", "Перепис 1897 року: «Чекан, он-же Шутый, Иаков Иванов», 44 роки"], l97: [A + "1897-perepys-liuliava.jpg", "Перепис 1897 року, Аврамівка: двір Авксентія Люляви"],
    i1809: [A + "1809-hreshchennia-ivan.jpg", "1809 рік: «у поселянина Григорія Шутого родился син Иоанн»"], i1858: [A + "1858-spovid-ivan-yakiv.jpg", "1858 рік: Іван Шутий, 51, дружина Домнікія, 39, син Яків, 6"], r1811: [A + "1811-reviziia.jpg", "1811 рік: Павло (помер 1808), син Григорій, онук Іван, 3 роки"], h1826: [A + "1826-hryhorii-kum.jpg", "1826 рік: Григорій Чекан записаний хрещеним батьком"], p1800: [A + "1800-spovid-pavlo.jpg", "1800 рік: Павло, 33, Ксенія, 30, Василь, 17, Григорій, 14"], z1842: [A + "1842-zahorodni.jpg", "1842 рік, Аврамівка: Никифор Загородній, 40, і дочка Домнікія, 18"],
    sh1789: [F + "G01_1789_shliub_Ivan.jpg", "1789 рік: шлюб Івана, «Федора Шкляра сина», з Дарією Корнієнко"], i1795: [F + "1795_Ivan_Daria.jpg", "1795 рік: Іван, Федорів син, 28, і дружина Дарія, Карпова дочка"], f1795: [F + "1795_Fedir_Shkliar.jpg", "1795 рік, польською: Федір Шкляр, 55, дружина Анна, 49, і їхні діти"], i1807: [F + "F10_1807_spysok_Ivan_Fedorenko.jpg", "1807 рік: Іван Федоренко, 42 роки"], d1821: [F + "F09_1821_spysok_Dariia_syn_Yakiv.jpg", "1821 рік: вдова Дарія, 49, і син Яків, 13 (унизу праворуч)"], y1862: [F + "F07_1862_spysok_Yakiv_Ivanovych_Karp.jpg", "1862 рік: Яків Федоренко, 52, дружина Марина, син Карп, 18"],
    sh1900: [F + "F02_1900_shliub_Yevhenii_Fedorenko_Bordychevska.jpg", "1900 рік: шлюб Іони (тут він Євгеній), 35, і Марії Бердичевської, 26"], n1911: [F + "F01_1911_Ivan_Fedorenko_narodzhennia.jpg", "1911 рік: народження Івана, сина Євгенія Федоренка й Марії"], sh1933: [F + "F20_1933_shliub.jpg", "1933 рік: шлюб Івана Федоренка, 21, і Марії Филонюк, 20"], p1938: [F + "F33_1938_pidpys_Ivana.jpg", "13 січня 1938 року: підпис Івана внизу"], n1936: [F + "F25_1936_Viktor.jpg", "1936 рік: запис про народження Віктора"], n1912m: [F + "L01_1912_Mariia_Fylyniuk.jpg", "1912 рік: народження Марії, дочки Іларіона й Христини"],
    kh1848: [F + "L15_1848_kholera.jpg", "Серпень 1848 року, померлі від холери: Ірина Филонючка, 51, і Грищенко, 69"], f1800: [F + "G04_1800_Fylon.jpg", "1800 рік: запис про смерть Филона Лахтариди, 50 років"], n1905: [F + "B01_1905_Borys.jpg", "1905 рік: народження Бориса, сина Івана Івановича Бойка й Олександри"], sh1930: [F + "K03_1930_shliub.jpg", "1930 рік: шлюб Бориса Бойка й Марини Куценко"], n1912k: [F + "K01_1912_Maryna_Kutsenko.jpg", "1912 рік: народження Марини, дочки Єрофія Куценка й Євдокії"], sh1891: [F + "K05_1891_Apollos.jpg", "1891 рік: шлюб рядового Аполлоса Костенка з Акилиною Дзециною"], i1837: [F + "B06_1837_try_Ivany.jpg", "1837 рік: двір Федора Бойка, троє синів Іванів: 18, 9 і 3 роки"],
    v1944: [N + "1944-vasyl.jpg", "1944 рік: хрещення Василя, сина Параски. Угорі дописано «федер отец»"], n1917: [N + "1917-paraska.jpg", "1917 рік: народження Параски, дочки Миколи Нестерука й Олени Волошин (нижній запис)"], a1945: [N + "1945-aresht.jpg", "Звіт підпілля, листопад 1945 року: «…Несторук Параску…» Найімовірніше, це вона"], m1937: [N + "1937-mykola.jpg", "1937 рік: запис № 4, смерть Миколи Нестерука, 60 років"], o1947: [N + "1947-olena.jpg", "10 січня 1947 року: акт про смерть Олени Нестерук"], sv39: [N + "1939-svoboda-fedir-voloshyn.jpg", "Газета «Свобода», 1939 рік: голова кружка Федір Волошин. Чи це він, не доведено"]
  };
  var DOC = { anton: "hrom", motr: "hrom", fedir: "hrom p1897k", oleksandra: "p1897k sh1861", ant_k: "sh1861", vasyl: "v1944", nes_p: "n1917 a1945", nes_f: "v1944 sv39", mykola_n: "m1937 n1917", olena_v: "o1947 n1917", viktor: "n1936", ioan: "p1938 n1911 sh1933", mariia_f: "n1912m sh1933", borys: "n1905 sh1930", maryna_k: "n1912k sh1930",
    mykh_y: "ya97m", yakiv: "ya97r ya97 i1858", yevd: "ya97e", kyl: "l97", avks: "l97", sekl: "l97", ivan_h: "i1809 i1858", domn: "i1858 z1842", hryh: "h1826 r1811", pavlo: "p1800 r1811", ksen: "p1800", nyk: "z1842", iona: "sh1900 n1911", mariia_b: "sh1900 n1911", ivan_b: "n1905", oleks_b: "n1905", ilarion: "n1912m", khrystia: "n1912m", yerof_k: "n1912k", yevd_k: "n1912k",
    apollos: "sh1891", akylyna: "sh1891", karp_f: "y1862", yakiv_f: "y1862 d1821", maryna_f: "y1862", ivan_f: "sh1789 i1795 i1807", daria_f: "sh1789 i1795 d1821", fedir_shk: "f1795 sh1789", anna_shk: "f1795", fylon: "f1800", fedir_b: "i1837", ivan_fb: "i1837", mykola_hr: "kh1848", iryna_fy: "kh1848" };
  // певність: три літери на людину. 1) запис: d прочитано, c є лише частково, n документа немає.
  // 2) чи це саме та людина: d так, i найімовірніше, h не встановлено котрий.
  // 3) зв'язок із дитиною на шляху до Тараса: d документ, r знаємо від родини, i дуже ймовірно, h здогад.
  // Усталене ddd; тут лише винятки, виписані з рядка «Певність» портретів.
  var PEV = {
    ndr: "nina zinaida", ddr: "semen vasyl viktor anton motr borys maryna_k mykh_y kyl", dhr: "nes_f", dhd: "ivan_b", did: "oleks_b sekl yevd hryh_ber fedir_buz oleksii_kh", dhh: "ivan_fb uliana_b",
    ddi: "yevh_shp pavlo_fy lev_k feod_k yakiv_br mariia_br ihn_kaz anast_kaz yevd_fb ksenia_kh danylo_buz vasyl_kuts anna_shk uliana_kor trofym_kuts", ddh: "pelah_kuts ksen", cdi: "vasyl_kost", cid: "ivan_pmuz",
    cdd: "yurii_n mykh_lub dmytro_mel hryh_mar anna_shyn ahryp_muz ivan_lys maksym_l tetiana_kad a_shut o_zah olexii_lakh semen_b nykyfor_kad"
  };
  var MARK = {}; Object.keys(PEV).forEach(function (k) { PEV[k].split(" ").forEach(function (i) { MARK[i] = k; }); });
  var RANK = { d: 3, r: 3, i: 1, h: 0 };

  // ── дати: «бл. 1786 – 14.10.1841», «1948–49», «зима 1943–44», «помер до 1795», «23.08.1872?»
  var MON = ["", "січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"], MONN = ["", "січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"];
  function one(s) { // одна дата -> {y,m,d,ap,to,t}
    if (!s) return null; s = s.trim(); var may = /\?|імовірно/.test(s), m, o;
    if ((m = s.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/))) o = { y: +m[3], m: +m[2], d: +m[1], t: +m[1] + " " + MON[+m[2]] + " " + m[3] };
    else if ((m = s.match(/між (\d{4}) і (\d{4})/))) o = { y: Math.round((+m[1] + +m[2]) / 2), ap: 1, t: "між " + m[1] + " і " + m[2] };
    else if ((m = s.match(/до (\d{4})/))) o = { y: +m[1], lim: 1, t: "до " + m[1] };
    else if (/після|жив/.test(s) || !(m = s.match(/(\d{4})(?:–(\d{2,4}))?/))) return null;
    else { var y2 = m[2] ? +(m[2].length === 2 ? m[1].slice(0, 2) + m[2] : m[2]) : 0; o = { y: +m[1], ap: /бл\.|поч|кін|сер/.test(s) || (y2 - m[1] > 1) ? 1 : 0, y2: y2, m: /зима/.test(s) ? 12 : 0, t: (/бл\./.test(s) ? "близько " : /зима/.test(s) ? "зима " : "") + m[0].replace(/^\D+/, "") }; if (o.ap && y2) o.y = Math.round((o.y + y2) / 2); if (/поч|кін|сер/.test(s)) return null; }
    if (may) o.may = 1; return o; }
  function span(d) { // рядок d із nebo/data.js -> {b,e,seen}
    d = (d || "").replace(/ · репресований.*/, ""); var r = { b: null, e: null, seen: 0 }, m;
    if ((m = d.match(/(?:після|жив\S*)\s+(\d{4})/))) r.seen = +m[1];
    if (/^шлюб|^дружина|^батько|^один|^сестра|^брат|жив до|ст\./.test(d) && !/\d{4}\s*–/.test(d)) return r;
    if ((m = d.match(/^(\d\d)\.(\d\d) – (\d\d)\.(\d\d)\.(\d{4})/))) { r.b = one(m[1] + "." + m[2] + "." + m[5]); r.e = one(m[3] + "." + m[4] + "." + m[5]); return r; }
    if ((m = d.match(/хрещ\. ([\d.]+)/))) { r.b = one(m[1]); r.b.khr = 1; return r; }
    if (/^помер/.test(d)) { r.e = one(d); return r; }
    if (/^жив/.test(d)) return r;
    var p = d.split(" – "); r.b = one(p[0].replace(/,(?! імовірно).*/, "")); if (p[1]) r.e = one(p[1].replace(/,.*/, "")); return r; }
  function iso(s) { var p = s.split("-"), o = { y: +p[0], m: +p[1] || 0, d: +p[2] || 0 }; o.t = o.d ? o.d + " " + MON[o.m] + " " + o.y : o.m ? MONN[o.m] + " " + o.y : "" + o.y; return o; }
  function key(o, end) { return o.y * 10000 + (o.m || (end ? 12 : 6)) * 100 + (o.d || (end ? 31 : o.m ? 15 : 30)); }
  function yrs(n, about) { var a = n % 10, b = n % 100, one = a === 1 && b !== 11, few = a > 1 && a < 5 && (b < 12 || b > 14); return about ? n + (one ? " року" : " років") : n + (one ? " рік" : few ? " роки" : " років"); }
  function age(b, o) { // вік у мить події; "" — якщо рахувати нема від чого
    if (!b || b.lim) return ""; var n = o.y - b.y; if (n < 0) return "";
    if (b.ap || !b.m) return n > 0 ? "близько " + yrs(n, 1) : "";
    if (!o.m) return n > 0 ? "у " + (n - 1 ? (n - 1) + "–" : "1–") + yrs(n) : "";
    var before = o.m < b.m || (o.m === b.m && o.d && o.d < b.d); if (before) n--;
    if (n < 0) return ""; if (n === 0) { var k = (o.y - b.y) * 12 + o.m - b.m - (o.d && o.d < b.d ? 1 : 0); return k > 0 ? k + (k === 1 ? " місяць" : k < 5 ? " місяці" : " місяців") : "немовлям"; }
    return "у " + yrs(n); }
  function first(n) { return n.replace(/\s*\(.*?\)|\s*«.*?»/g, "").split(" ")[0]; }

  function two(n) { var w = n.replace(/\s*\(.*?\)|\s*«.*?»/g, "").split(" "); return w[0] + (/(ич|на)$/.test(w[1] || "") ? " " + w[1] : ""); } // ім'я й по батькові
  function make(P, ROWS, NEP) {
    function shaky(k, q) { return ((NEP && NEP[k]) || []).concat(P[k].pq || []).indexOf(q) >= 0; } // чи непевний зв'язок дитини k з батьком q
    var kids = {}, up = {}; Object.keys(P).forEach(function (i) { kids[i] = []; }); Object.keys(P).forEach(function (i) { (P[i].p || []).forEach(function (q) { if (kids[q]) kids[q].push(i); }); });
    (function climb(i, g) { if (up[i] !== undefined && up[i] <= g) return; up[i] = g; (P[i].p || []).forEach(function (q) { if (P[q]) climb(q, g + 1); }); })("taras", 0);
    var S = {}; function sp(i) { if (!S[i]) { S[i] = span(P[i].d); if (!S[i].e && END[i]) S[i].e = one(END[i]); } return S[i]; }
    function male(i) { return P[i].st === "ч"; }
    function direct(i) { return up[i] >= 2; }
    function mark(i) { return MARK[i] || "ddd"; }
    // шлях до Тараса, на якому найслабше місце найміцніше. Слабким буває зв'язок (належить старшому з двох) або сама особа
    function firm(i) { var k = mark(i); return Math.min(RANK[k[2]], k[1] === "d" ? 3 : RANK[k[1]]); }
    var W = {}; function way(i) { if (W[i]) return W[i]; if (i === "taras") return (W[i] = { w: 9, l: ["taras"], at: [] }); var best = null;
      kids[i].forEach(function (k) { if (up[k] === undefined) return; var n = way(k), s = up[i] >= 2 ? firm(i) : 3, w = Math.min(n.w, s); if (!best || w > best.w || (w === best.w && n.l.length + 1 < best.l.length)) best = { w: w, l: [i].concat(n.l), at: [] }; });
      if (best) best.l.forEach(function (x) { if (up[x] >= 2 && firm(x) === best.w && best.w < 3) best.at.push(x); }); return (W[i] = best); }

    // чи дорога від Тараса сюди неминуче йде через недоведений зв'язок (NEPEVNI): тоді «?» біля імені
    var SURE = {}; (function go(i) { if (SURE[i]) return; SURE[i] = 1; (P[i].p || []).forEach(function (q) { if (P[q] && !shaky(i, q)) go(q); }); })("taras");
    function unsure(i) { return up[i] !== undefined && !SURE[i]; }

    function life(i) {
      var me = sp(i), m = male(i), L = [], own = [], seen = me.seen ? me.seen * 10000 + 1231 : 0, end = me.e ? (me.e.lim ? (me.e.y - 1) * 10000 + 1231 : key(me.e, 1)) : 0;
      function put(o, text, c, f, no) { var it = { k: key(o), o: o, t: o.t, x: text, c: c, f: f || "", a: c === "b" ? "" : age(me.b, o) }; own.push(it); if (!no) seen = Math.max(seen, key(o, 0)); return it; }
      if (me.b && !me.b.lim) put(me.b, me.b.khr ? "Охрещено в церкві" : m ? "Народився" : "Народилася", "b", me.b.may ? "i" : "");
      WED.forEach(function (w) { var k = w.indexOf(i); if (k < 0 || k > 1) return; var q = w[1 - k]; put(iso(w[2]), "Шлюб. " + (m ? "Дружина" : "Чоловік") + ": " + P[q].n.replace(/ \(.*?\)/g, ""), "w"); });
      (OWN[i] || []).forEach(function (e) { var it = put(iso(e[0]), e[1], "o", e[2]); if (e[3]) it.t = e[3]; });
      kids[i].forEach(function (k) { var b = sp(k).b; if (!b || b.lim || (OWN[i] || []).some(function (e) { return e[0].slice(0, 4) === "" + b.y && /^Народи/.test(e[1]) && e[1].indexOf(first(P[k].n)) > 0; })) return; put(b, (male(k) ? "Народився син, " : P[k].st === "ж" ? "Народилася дочка, " : "Народилася дитина, ") + first(P[k].n), "k", b.may || shaky(k, i) ? "i" : ""); });
      if (end) seen = me.e.lim ? Math.min(seen, end) : end;
      // смерті рідних: лише поки знаємо, що людина жила
      function lost(q, w, un) { var e = sp(q).e; if (!e || e.lim || key(e) > seen || (me.b && !me.b.lim && key(e) < key(me.b))) return; if (own.some(function (z) { return z.o.y === e.y && z.x.indexOf(first(P[q].n)) > 0 && /загинув|Помер/.test(z.x); })) return; put(e, w + first(P[q].n), "d", e.may || un ? "i" : "", 1); }
      var par = (P[i].p || []).filter(function (q) { return P[q]; });
      par.forEach(function (q) { lost(q, male(q) ? "Помер батько, " : "Померла мати, ", shaky(i, q)); });
      kids[i].forEach(function (k) { lost(k, male(k) ? "Помер син, " : "Померла дочка, ", shaky(k, i)); });
      var mates = {}; kids[i].forEach(function (k) { P[k].p.forEach(function (q) { if (q !== i && P[q]) mates[q] = 1; }); }); (ROWS || []).forEach(function (r) { r.forEach(function (u) { var z = u.indexOf(i); if (z >= 0) [u[z - 1], u[z + 1]].forEach(function (q) { if (q) mates[q] = 1; }); }); });
      Object.keys(mates).forEach(function (q) { lost(q, male(q) ? "Помер чоловік, " : "Померла дружина, "); });
      var sib = {}; par.forEach(function (q) { kids[q].forEach(function (k) { if (k !== i) sib[k] = 1; }); }); Object.keys(sib).forEach(function (q) { lost(q, male(q) ? "Помер брат, " : "Померла сестра, ", (P[q].p || []).some(function (z) { return shaky(q, z) || shaky(i, z); })); });
      // події села: від першого року, коли людина точно була, до останнього
      var from = me.b && !me.b.lim ? key(me.b) + (me.b.ap ? 10000 : 0) : own.length ? Math.min.apply(0, own.map(function (z) { return z.k; })) : 0;
      var sel = IDSELO[i] !== undefined ? SELO[IDSELO[i]] : SELO[FAMSELO[P[i].f]];
      if (sel && seen) sel.e.forEach(function (e) { var o = iso(e[0]), k = key(o); if (k < from || k > seen || own.some(function (z) { return e[0].length > 4 && z.k === k && z.c === "o"; })) return; var z = e[1] ? iso(e[1]) : null; own.push({ k: k, o: o, t: z ? o.y + "–" + z.y : o.t, x: e[2], c: "s", f: "", a: age(me.b, o) }); });
      if (me.e && !me.e.lim) own.push({ k: key(me.e, 1), o: me.e, t: me.e.t, x: m ? "Помер" : "Померла", c: "e", f: me.e.may ? "i" : "", a: age(me.b, me.e) });
      own.sort(function (a, b) { return a.k - b.k || (a.c === "b" ? -1 : 0); });
      return { alive: !me.e && me.b && me.b.y >= 1925, items: own, selo: sel && own.some(function (z) { return z.c === "s"; }) ? sel : null, end: me.e, own: own.filter(function (z) { return z.c !== "s"; }).length }; }

    function kin(i) { var par = (P[i].p || []).filter(function (q) { return P[q]; }), m = {}; kids[i].forEach(function (k) { P[k].p.forEach(function (q) { if (q !== i && P[q]) m[q] = 1; }); }); (ROWS || []).forEach(function (r) { r.forEach(function (u) { var z = u.indexOf(i); if (z >= 0) [u[z - 1], u[z + 1]].forEach(function (q) { if (q) m[q] = 1; }); }); });
      return { par: par, mates: Object.keys(m), kids: kids[i].slice().sort(function (a, b) { var x = sp(a).b, y = sp(b).b; return (x ? key(x) : 9e9) - (y ? key(y) : 9e9); }) }; }
    function docs(i) { return (DOC[i] || "").split(" ").filter(Boolean).map(function (k) { return C[k]; }); }
    function marks(i) { var k = mark(i), ch = way(i) && way(i).l[1], nm = ch ? first(P[ch].n) : "", son = ch && male(ch) ? "син" : "дочка";
      return [["Запис", k[0], { d: "прочитано", c: "знаємо лише частково, з чужих записів або покажчика", n: "документа не маємо, знаємо від родини" }[k[0]]],
        ["Та сама людина", k[1], { d: "так", i: "найімовірніше", h: "не встановлено, котрий із кількох" }[k[1]]],
        ["Зв'язок: " + son + " " + nm, k[2], { d: "підтверджено документом", r: "знаємо від родини", i: "ймовірно, прямого запису немає", h: "лише здогад" }[k[2]]]]; }
    return { unsure: unsure, shaky: shaky, life: life, kin: kin, docs: docs, marks: marks, mark: mark, way: way, direct: direct, up: up, first: first };
  }

  // ── розмітка. o.href(id) — куди веде людина, o.base — шлях до кореня сайту
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var ICON = { d: "✔", r: "❝", c: "◐", i: "≈", h: "?", n: "❝" };
  var QM = ' <span class="unsure" title="Зв\'язок імовірний, ще не доведений">?</span>', QT = "Знак «?» біля імені означає, що зв'язок із Тарасом імовірний, але документом ще не доведений.";
  // «Певність» у портреті: «запис: …; особа: …; зв'язок: …» -> три пояснення, по одному до кожної позначки
  function three(t) { var m = (t || "").trim().match(/^запис: ([\s\S]+?); особа: ([\s\S]+?); зв['’ʼ]язок: ([\s\S]+)$/i); return m && [m[1], m[2], m[3]].map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1).replace(/\.$/, "") + "."; }); }
  function view(Z, P, i, o) {
    var B = o.base, who = function (q, t) { return '<a class="zk" data-id="' + q + '" href="' + o.href(q) + '">' + esc(t || P[q].n.replace(/ \(.*?\)/g, "")) + "</a>"; };
    var T3 = three(o.sure), D = Z.docs(i), L = Z.life(i), K = Z.kin(i), W = Z.way(i), out = {};
    out.docs = D.length ? '<div class="zdocs">' + D.map(function (d) { var th = d[0].replace("/img/", "/img/thumb/").replace(/\.png$/, ".jpg"); return '<figure><a href="' + B + d[0] + '"><img src="' + B + (o.thumb === false || NOTH[d[0]] ? d[0] : th) + '" alt="' + esc(d[1]) + '" loading="lazy" decoding="async"></a><figcaption>' + esc(d[1]) + "</figcaption></figure>"; }).join("") + "</div>" : "";
    out.life = L.items.length > 1 ? '<ol class="zlife">' + L.items.map(function (e) { return '<li class="z-' + e.c + '"><b>' + esc(e.t) + "</b>" + (e.a ? "<i>" + esc(e.a) + "</i>" : "") + "<span>" + esc(e.x) + (e.f ? ' <em>' + (e.f === "p" ? "за переказом" : "імовірно") + "</em>" : "") + "</span></li>"; }).join("") + "</ol>" + (!L.end && !L.alive ? '<p class="znote">Коли ' + (P[i].st === "ч" ? "помер" : "померла") + ", не знаємо: події показано лише до останнього відомого сліду.</p>" : "") + (L.selo ? '<p class="znote">Дрібнішим позначено, що тоді діялося довкола. <a href="' + B + L.selo.u + '">' + esc(L.selo.n) + ": докладніше</a></p>" : "") : "";
    out.count = L.items.length;
    out.marks = (Z.unsure(i) ? '<p class="znote zq">' + QT + "</p>" : "") + '<ul class="zmarks">' + Z.marks(i).map(function (m, n) { return '<li class="zm-' + m[1] + '"><i aria-hidden="true">' + ICON[m[1]] + "</i><span><b>" + esc(m[0]) + ":</b> " + esc(m[2]) + (T3 ? "<em>" + esc(T3[n]) + "</em>" : "") + "</span></li>"; }).join("") + "</ul>";
    out.kin = [["Батьки", K.par], [K.mates.length > 1 ? "Подружжя" : P[i].st === "ч" ? "Дружина" : "Чоловік", K.mates], ["Діти", K.kids]].filter(function (g) { return g[1].length; }).map(function (g) { return '<p class="zkin"><b>' + g[0] + ":</b> " + g[1].map(function (q) { return who(q) + (Z.unsure(q) ? QM : ""); }).join(", ") + "</p>"; }).join("");
    if (W) { var weak = W.at.map(function (x) { var k = Z.mark(x), g = P[x].st === "ч" ? "він" : "вона"; if (k[1] === "h") return two(P[x].n) + ": не встановлено, " + (g === "він" ? "хто саме він" : "хто саме вона"); if (k[1] === "i" && k[2] !== "h") return two(P[x].n) + ": найімовірніше, це саме " + g; return two(P[x].n) + " і " + two(P[W.l[W.l.indexOf(x) + 1]].n) + ": " + (Z.mark(x)[2] === "h" ? "лише здогад" : "ймовірно"); });
      out.way = '<p class="zway">' + W.l.map(function (q, n) { var a = W.at.indexOf(q) >= 0; return (q === i ? "<b>" + esc(Z.first(P[q].n)) + "</b>" : who(q, Z.first(P[q].n))) + (n < W.l.length - 1 ? '<span class="zar' + (a ? " weak" : "") + '" aria-hidden="true">' + (a ? " ≈→ " : " → ") + "</span>" : ""); }).join("") + "</p>" +
        '<p class="znote">' + (weak.length ? "Найслабше місце: " + esc(weak.join("; ")) + "." : "Кожну ланку підтверджує документ або пам'ять родини.") + "</p>"; } else out.way = "";
    return out; }
  var NOTH = {}; ["1937-mykola", "1917-paraska"].forEach(function (f) { NOTH[N + f + ".jpg"] = 1; }); NOTH[F + "F33_1938_pidpys_Ivana.jpg"] = NOTH[F + "1795_Ivan_Daria.jpg"] = NOTH[F + "1795_Fedir_Shkliar.jpg"] = 1;
  // портрет: рядки «**Заголовок:** текст»; абзаци без заголовка належать попередньому
  function parse(t) { var L = [], cur = null; (t || "").split("\n").forEach(function (l) { l = l.trim(); if (!l) return; var m = l.match(/^\*\*(.+?):\*\*\s*(.*)$/); if (m) { cur = { h: m[1], p: m[2] ? [m[2]] : [] }; L.push(cur); } else { if (!cur) L.push(cur = { h: "", p: [] }); cur.p.push(l); } });
    return L.filter(function (s) { return s.p.length; }); }
  var KID = { "Цікаве": "zfacts", "Чого не знаємо": "zfacts dim" };

  // книга: оживити картки «Хто є хто». Без JS лишається сам текст портрета
  function book() { var box = document.getElementById("hto"); if (!box || typeof PEOPLE === "undefined") return; root.KIN.fill(PEOPLE, STAT, NEPEVNI); var Z = make(PEOPLE, ROWS, NEPEVNI);
    function here(q) { return document.getElementById("p-" + q) ? "#p-" + q : "../nebo/#" + q; }
    function dress(c) { if (c.dataset.z) return; c.dataset.z = 1; var i = c.id.slice(2); if (!PEOPLE[i] || !Z.direct(i)) return; var pr = c.querySelector(".zm + p"), v = view(Z, PEOPLE, i, { base: "../", href: here, sure: pr ? pr.textContent : "" }), top = c.querySelector(".zt"), end = c.querySelector(".zb"), mk; if (!top || !end) return;
      top.innerHTML = v.docs; mk = c.querySelector(".zm") || end.appendChild(document.createElement("div")); mk.innerHTML = v.marks; if (pr && three(pr.textContent)) pr.remove(); var h3 = c.querySelector("h3"); if (Z.unsure(i) && h3) h3.insertAdjacentHTML("beforeend", QM); end.insertAdjacentHTML("beforeend", '<h4 class="zh">Дорога до Тараса</h4>' + v.way + (v.life ? '<details class="zd zl"><summary>Шлях життя <small>' + v.count + "</small></summary>" + v.life + "</details>" : "") + (v.kin ? '<details class="zd"><summary>Найближча рідня</summary>' + v.kin + "</details>" : "")); }
    function open(d) { [].forEach.call(d.querySelectorAll(".who"), dress); }
    var all = [].slice.call(box.querySelectorAll("details.pok")); all.forEach(function (d) { if (d.open) open(d); d.addEventListener("toggle", function () { if (d.open) open(d); }); });
    function go() { var m = location.hash.match(/^#p-(\w+)$/), c = m && document.getElementById("p-" + m[1]); if (!c) return; var d = c.closest("details.pok"); if (d) d.open = true; dress(c); var l = c.querySelector(".zl"); if (l) l.open = true; requestAnimationFrame(function () { c.scrollIntoView({ block: "start" }); }); }
    window.addEventListener("hashchange", go); window.addEventListener("load", go); window.addEventListener("beforeprint", function () { all.forEach(open); }); go(); }
  var API = { parse: parse, three: three, KID: KID, QM: QM,  make: make, view: view, span: span, age: age, iso: iso, WED: WED, OWN: OWN, DOC: DOC, C: C, PEV: PEV, NOTH: NOTH };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else { root.ZHYTTIA = API; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", book); else book(); }
})(typeof window !== "undefined" ? window : this);
