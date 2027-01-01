import {predictIntent} from "./agent-intent";
import {fold} from "./search-text";
import type {Locale} from "./site";
import type {QuickResult} from "./agent-scenarios";

// Original kitchen notes. Quantities are for the whole batch, never time or
// temperature. Keeping them separate lets a follow-up change the yield.
type Words = [string,string,string,string];
const labels = {
  beef:["dana kıyma","ground beef","Rinderhackfleisch","牛肉末"],
  egg:["yumurta","eggs","Eier","鸡蛋"], tomato:["domates","tomatoes","Tomaten","番茄"], pepper:["biber","peppers","Paprika","甜椒"],
  oil:["zeytinyağı","olive oil","Olivenöl","橄榄油"], flour:["un","flour","Mehl","面粉"], milk:["süt","milk","Milch","牛奶"],
  potato:["patates","potatoes","Kartoffeln","土豆"], carrot:["havuç","carrots","Karotten","胡萝卜"], onion:["soğan","onion","Zwiebel","洋葱"],
  lentil:["kırmızı mercimek","red lentils","rote Linsen","红扁豆"], water:["su","water","Wasser","水"], yogurt:["yoğurt","plain yogurt","Naturjoghurt","原味酸奶"],
  rice:["pirinç","rice","Reis","大米"], sugar:["şeker","sugar","Zucker","糖"], baking:["kabartma tozu","baking powder","Backpulver","泡打粉"],
  pasta:["makarna","pasta","Nudeln","意面"], bulgur:["pilavlık bulgur","coarse bulgur","grober Bulgur","粗布格麦"], fine:["ince bulgur","fine bulgur","feiner Bulgur","细布格麦"],
  cucumber:["salatalık","cucumber","Gurke","黄瓜"], garlic:["sarımsak","garlic","Knoblauch","大蒜"], paste:["domates salçası","tomato paste","Tomatenmark","番茄膏"],
  lemon:["limon suyu","lemon juice","Zitronensaft","柠檬汁"], parsley:["maydanoz","parsley","Petersilie","欧芹"], chickpeas:["haşlanmış nohut","cooked chickpeas","gekochte Kichererbsen","熟鹰嘴豆"],
  chicken:["tavuk göğsü","chicken breast","Hähnchenbrust","鸡胸肉"], squash:["kabak","zucchini","Zucchini","西葫芦"],
  berry:["çilek","strawberries","Erdbeeren","草莓"], banana:["muz","banana","Banane","香蕉"], cocoa:["kakao","cocoa","Kakao","可可粉"],
  cheese:["peynir","cheese","Käse","奶酪"], yeast:["kuru maya","dry yeast","Trockenhefe","干酵母"],
} satisfies Record<string,Words>;
type Food=keyof typeof labels;
type Dish={name:Words; match:RegExp; portions:number; items:Partial<Record<Food,number>>; steps:Words};
const dishes: Dish[] = [
  {name:["Havuçlu kek","Carrot cake","Karottenkuchen","胡萝卜蛋糕"],match:/havuclu kek|carrot cake|karottenkuchen|胡萝卜蛋糕/u,portions:8,items:{carrot:180,flour:200,egg:3,sugar:125,oil:90,baking:8},steps:[
    "Yumurta ve şekeri çırp, yağı ve ince rendelenmiş havucu kat. Unu ve kabartma tozunu ekleyip kısa süre karıştır. Yağlanmış 20 cm kalıba dök. Önceden ısıtılmış 175 °C fırında 35–45 dakika, merkeze batırılan kürdan temiz çıkana kadar pişir.",
    "Beat eggs with sugar. Mix in oil and grated carrot. Fold in flour and baking powder. Bake in a greased 20 cm pan at 175 °C for 35–45 minutes until a skewer comes out clean.",
    "Eier und Zucker schlagen. Öl und geriebene Möhren einrühren. Mehl mit Backpulver unterheben. In einer gefetteten 20-cm-Form bei 175 °C etwa 35–45 Minuten backen und Stäbchenprobe machen.",
    "蛋和糖打发，加油和胡萝卜丝，拌入面粉及泡打粉。倒入抹油的20厘米模具，175°C烤35至45分钟，以竹签插入不粘为准。"]},
  {name:["Mayasız poğaça","Quick cheese buns","Schnelle Käsebrötchen","芝士快手面包"],match:/mayasiz pogaca|quick cheese buns|schnelle kasebrotchen|芝士快手面包/u,portions:4,items:{egg:1,flour:260,yogurt:120,oil:55,baking:8,cheese:90},steps:[
    "Yoğurt, yumurta ve yağı karıştır. Kabartma tozu ve unu azar azar ekleyip yumuşak bir hamur yap. Küçük bezeleri açıp içine peynir koy ve kapat. 180 °C’ye ısıtılmış fırında 20–25 dakika, içi pişip üstü kızarana dek pişir.",
    "Mix yogurt, egg and oil. Add baking powder and flour gradually to form a soft dough. Flatten small portions, fill with cheese and seal. Bake at 180 °C for 20–25 minutes until golden and baked through.",
    "Joghurt, Ei und Öl verrühren. Backpulver und Mehl dazugeben. Kleine Teigstücke flach drücken, mit Käse füllen und verschließen. Bei 180 °C in etwa 20–25 Minuten durchbacken.",
    "酸奶、鸡蛋和油混合，逐渐加入泡打粉和面粉揉成软面团。分小份包入芝士封口，180°C烤20至25分钟至熟透。"]},
  {name:["Kabak mücveri","Zucchini fritters","Zucchinipuffer","西葫芦饼"],match:/mucver|zucchini fritters?|zucchinipuffer|西葫芦饼/u,portions:2,items:{squash:400,egg:2,flour:70,parsley:12,oil:25},steps:[
    "Kabakları rendele, hafif tuzla ve 10 dakika beklet. Suyunu iyice sık. Yumurta, un ve kıyılmış maydanozla karıştır. Yağlı tavaya kaşıkla ince parçalar yay. Orta ateşte iki yüzünü 3–4 dakika kadar, ortası tamamen pişene dek kızart.",
    "Grate and lightly salt the zucchini. Wait 10 minutes, squeeze dry and mix with eggs, flour and chopped parsley. Fry thin spoonfuls in oil over medium heat for about 3–4 minutes per side until cooked through.",
    "Zucchini raspeln und salzen. Nach 10 Minuten ausdrücken und mit Ei, Mehl und Petersilie mischen. In Öl dünn verteilen, je Seite 3–4 Minuten braten und durchgaren.",
    "西葫芦擦丝，加少许盐静置10分钟挤干。加蛋、面粉和欧芹末拌匀。在油锅摊成薄饼，中火每面煎约3至4分钟至全熟。"]},
  {name:["Peynirli pizza","Cheese pizza","Käsepizza","芝士披萨"],match:/\bpizza\b|kasepizza|芝士披萨/u,portions:2,items:{flour:220,water:130,oil:12,baking:6,tomato:100,cheese:130},steps:[
    "Fırını 230 °C’ye ısıt. Un, kabartma tozu ve bir tutam tuza suyla yağı ekle. Yumuşak bir hamur yoğurup 10 dakika dinlendir. İnce açıp tepsiye al, suyunu süzdüğün rendelenmiş domatesi ve peyniri yay. Altı kızarıp hamur pişene kadar yaklaşık 12–16 dakika fırınla.",
    "Preheat to 230 °C. Knead flour, baking powder, salt, water and oil. Rest 10 minutes. Roll thin, cover with drained grated tomato and cheese. Bake about 12–16 minutes until golden underneath and cooked through.",
    "Ofen auf 230 °C vorheizen. Mehl mit Backpulver, Salz, Wasser und Öl verkneten. Nach 10 Minuten dünn ausrollen. Mit abgetropften Tomaten und Käse belegen und etwa 12–16 Minuten durchbacken.",
    "烤箱预热至230°C。面粉、泡打粉、盐、水和油揉成团，静置10分钟。擀薄，铺上沥过水的番茄碎和芝士。烤约12至16分钟至底部金黄且熟透。"]},
  {name:["Su böreği","Turkish water börek","Su Böreği","土耳其水煮面皮馅饼"],match:/su bore[gk]|water borek|su boreg|土耳其水煮面皮馅饼/u,portions:6,items:{egg:4,flour:350,water:40,cheese:220,parsley:20,oil:70},steps:[
    "Yumurtayı, bir tutam tuzu ve unu yoğur. Suyu azar azar ekleyip sıkı bir hamur yap. Yarım saat dinlendirip küçük tepsi boyunda ince yufkalar aç. Alt ve üst katı çiğ bırak. Ara yufkaları tek tek tuzlu kaynar suda yaklaşık 40 saniye haşla, soğuk suya alıp süz. Tepside aralarını yağlayarak diz, ortaya peynir ve maydanozu yay. Üstünü yağla, 190 °C’de 35–45 dakika altı ve üstü kızarana kadar pişir.",
    "Knead eggs, salt and flour, adding water as needed for a firm dough. Rest 30 minutes. Roll thin sheets to fit a small tray. Leave top and bottom sheets raw. Boil inner sheets individually in salted water for about 40 seconds, cool in cold water and drain. Oil between layers, filling the middle with parsley and cheese. Oil the top and bake at 190 °C for 35–45 minutes until golden and cooked.",
    "Eier, Salz und Mehl mit wenig Wasser zu festem Teig kneten. 30 Minuten ruhen lassen, dünne Platten ausrollen. Oben und unten rohe Platten verwenden. Innere Platten einzeln 40 Sekunden in Salzwasser kochen, abschrecken und abtropfen. Mit Öl schichten, Käse und Petersilie in die Mitte geben. Ölen und bei 190 °C 35–45 Minuten goldbraun backen.",
    "蛋、面粉和盐加适量水揉成硬面团，醒30分钟擀薄片。顶层和底层留生面片，中间各片盐水煮约40秒，过冷水沥干。逐层刷油，中央铺芝士和欧芹。表面刷油，190°C烤35至45分钟至熟透金黄。"]},
  {name:["Kıymalı mantı","Turkish beef dumplings","Türkische Manti","土耳其牛肉小饺子"],match:/\bmanti\b|turkish beef dumplings|土耳其牛肉小饺子/u,portions:4,items:{flour:320,water:115,egg:1,beef:180,onion:60,yogurt:300,garlic:5,oil:20,paste:15},steps:[
    "Un, yumurta ve biraz tuzu suyu azar azar ekleyerek yoğur. Yarım saat dinlendir. Kıymayı ince doğranmış soğan, tuz ve karabiberle karıştır. Hamuru ince açıp küçük kareler kes. Her kareye az iç koy ve köşeleri sıkıca birleştir. Kaynar tuzlu suda yaklaşık 10–12 dakika, kıymanın merkezi en az 71 °C olana kadar pişir. Süz, sarımsaklı yoğurt ve yağda çevirdiğin salçayla servis et.",
    "Knead flour, egg, salt and water. Rest 30 minutes. Mix beef with finely diced onion, salt and pepper. Roll thin, cut into squares, fill lightly and pinch shut. Boil in salted water for about 10–12 minutes until the filling reaches at least 71 °C. Drain and serve with garlic yogurt and tomato paste cooked in oil.",
    "Mehl, Ei, Salz und Wasser verkneten und 30 Minuten ruhen lassen. Hackfleisch mit Zwiebelwürfeln würzen. Dünnen Teig in kleine Quadrate schneiden, füllen und verschließen. In Salzwasser etwa 10–12 Minuten garen, bis die Füllung mindestens 71 °C erreicht. Mit Knoblauchjoghurt und in Öl geröstetem Tomatenmark servieren.",
    "面粉、蛋、盐加水揉成团醒30分钟。牛肉末加洋葱丁、盐和胡椒。面团擀薄切方片，包入少量馅捏紧。盐水煮约10至12分钟，馅心至少71°C。沥干，配蒜泥酸奶和油炒番茄膏。"]},

  {name:["Menemen","Turkish menemen","Menemen","土耳其番茄炒蛋"],match:/\bmenemen|土耳其番茄炒蛋/u,portions:2,items:{egg:4,tomato:320,pepper:60,oil:15},steps:[
    "Biberi ince doğra, yağda 3 dakika yumuşat. Rendelenmiş domatesi ve bir tutam tuzu kat, suyu hafif çekilene kadar 6–8 dakika pişir. Yumurtaları kır, kısık ateşte nazikçe karıştır. Akı ve sarısı pişince ocaktan al.",
    "Soften chopped peppers in oil for 3 minutes. Add grated tomatoes and a pinch of salt. Simmer for 6–8 minutes until thick. Stir in the eggs gently over low heat until both whites and yolks are cooked.",
    "Paprika klein schneiden und 3 Minuten im Öl dünsten. Geriebene Tomaten salzen und 6–8 Minuten einkochen. Eier zugeben und bei kleiner Hitze vorsichtig rühren, bis sie durchgegart sind.",
    "甜椒切碎，用油炒软约3分钟。加入擦碎的番茄和少许盐，炖6至8分钟至浓稠。打入鸡蛋，小火轻拌至蛋白蛋黄均凝固。"]},
  {name:["Kırmızı mercimek çorbası","Red lentil soup","Rote Linsensuppe","红扁豆汤"],match:/mercime[kğ]\w* (?:cor|co[rp]|[çc]o)|mercimek cor|lentil soup|linsensuppe|扁豆汤/u,portions:4,items:{lentil:180,onion:90,carrot:80,oil:15,water:1100},steps:[
    "Mercimeği yıka. Soğanı ve havucu küçük doğra, yağda 4 dakika çevir. Mercimeği ve suyu ekle. Kaynayınca kıs, 25 dakika kadar mercimek dağılana dek pişir. Ocaktan alıp el blenderıyla pürüzsüzleştir. Kıvamı koyuysa sıcak su ekle, limonla servis et.",
    "Rinse lentils. Soften diced onion and carrot in oil for 4 minutes. Add lentils and water, bring to a boil and simmer about 25 minutes until soft. Remove from heat, blend with an immersion blender and thin with hot water. Finish with lemon.",
    "Linsen waschen. Zwiebel und Karotte würfeln, 4 Minuten dünsten. Mit Linsen und Wasser aufkochen und etwa 25 Minuten weich köcheln. Vom Herd nehmen, mit dem Stabmixer pürieren und mit Zitrone abschmecken.",
    "洗净扁豆。洋葱和胡萝卜切丁，加油炒4分钟。加扁豆和水煮沸，小火煮约25分钟至软烂。离火后用手持搅拌棒打匀，按需加热水，挤入柠檬汁。"]},
  {name:["Krep","Crêpes","Crêpes","薄煎饼"],match:/\bkrep|crepes?|薄煎饼/u,portions:2,items:{egg:2,flour:120,milk:300,oil:10},steps:[
    "Yumurta ve sütü çırp. Unu azar azar ekle, akıcı hamuru 10 dakika dinlendir. Tavayı hafif yağla. Bir kepçe hamuru ince yay, orta ateşte kenarları ayrılınca çevir. İki yüzü de pişir.",
    "Whisk eggs and milk. Whisk in flour gradually and rest for 10 minutes. Swirl a thin layer in a lightly oiled pan. Cook over medium heat until the edges lift, then flip and cook through.",
    "Eier und Milch verquirlen, Mehl einrühren. 10 Minuten ruhen lassen. Dünn in die geölte Pfanne geben und bei mittlerer Hitze von beiden Seiten durchbacken.",
    "鸡蛋和牛奶打匀，分次拌入面粉，静置10分钟。平底锅薄刷油，摊入薄薄一层。中火煎至边缘翘起，翻面煎熟。"]},
  {name:["Pankek","Pancakes","Pancakes","松饼"],match:/pankek|pancake|pfannkuchen|松饼/u,portions:2,items:{egg:1,flour:120,milk:150,sugar:12,baking:5,oil:8},steps:[
    "Un, şeker ve kabartma tozunu karıştır. Sütle çırptığın yumurtayı ekle, hafifçe karıştır. Az yağlı tavaya küçük daireler dök. Orta ateşte yüzey kabarcıklarla dolunca çevir ve içini pişir.",
    "Mix flour, sugar and baking powder. Fold in the beaten egg and milk. Pour small rounds onto a lightly oiled pan over medium heat. Flip when bubbles cover the surface and cook through.",
    "Mehl, Zucker und Backpulver mischen, Ei mit Milch verquirlen und unterheben. Kleine Portionen in der geölten Pfanne bei mittlerer Hitze backen. Bei Bläschen wenden und fertig backen.",
    "面粉、糖和泡打粉混匀，拌入蛋奶液。锅中刷油，中火倒入小圆饼，表面布满气泡后翻面煎熟。"]},
  {name:["Pirinç pilavı","Rice pilaf","Reispilaw","焖米饭"],match:/pirinc pilav|tane tane pilav|rice pilaf|reispilaw|焖米饭/u,portions:2,items:{rice:160,water:260,oil:12},steps:[
    "Pirinci su berraklaşana kadar yıka ve iyice süz. Yağda 2 dakika çevir. Sıcak suyu ve biraz tuzu kat. Kapağı kapalı, kısık ateşte yaklaşık 13 dakika suyunu çekene dek pişir. Karıştırmadan 10 dakika dinlendir, çatalla havalandır.",
    "Rinse until clear, drain and toast the rice in oil for 2 minutes. Add hot water and salt. Cover and simmer gently about 13 minutes until absorbed. Rest covered for 10 minutes and fluff with a fork.",
    "Reis klar waschen, abtropfen lassen, 2 Minuten in Öl anrösten. Heißes Wasser und Salz dazugeben. Zugedeckt etwa 13 Minuten köcheln, 10 Minuten ruhen lassen, dann mit der Gabel auflockern.",
    "大米淘至水清，沥干，用油炒2分钟。加热水和少许盐，盖锅小火焖约13分钟至水分吸收。关火再焖10分钟，用叉子拨松。"]},
  {name:["Bulgur pilavı","Bulgur pilaf","Bulgurpilaw","布格麦饭"],match:/bulgur pil|bulgurpil|布格麦饭/u,portions:2,items:{bulgur:150,onion:60,paste:16,oil:12,water:340},steps:[
    "Kıyılmış soğanı yağda yumuşat, salçayı ekle ve bir dakika çevir. Bulguru ve sıcak suyu kat. Kısık ateşte kapalı olarak 15 dakika kadar pişir. Suyunu çekince 10 dakika dinlendir.",
    "Soften diced onion in oil and stir in the paste for a minute. Add bulgur and hot water. Cover and simmer about 15 minutes until absorbed, then rest for 10 minutes.",
    "Zwiebel würfeln und im Öl dünsten, Tomatenmark eine Minute anrösten. Bulgur und heißes Wasser zugeben, etwa 15 Minuten zugedeckt köcheln und 10 Minuten ruhen lassen.",
    "洋葱切丁炒软，加入番茄膏炒1分钟。加入粗麦和热水，盖锅小火煮约15分钟至水分吸收，关火焖10分钟。"]},
  {name:["Kısır","Turkish bulgur salad","Kısır","土耳其麦沙拉"],match:/\bkisir\b|turkish bulgur salad|土耳其麦沙拉/u,portions:4,items:{fine:200,water:220,paste:25,parsley:35,tomato:160,oil:30,lemon:30},steps:[
    "İnce bulgurun üstüne sıcak suyu dök, üzerini kapatıp 15 dakika beklet. Salçayı, yağı ve limonu yedir. Ilınınca ince kıyılmış maydanoz ve domatesle karıştır.",
    "Cover fine bulgur with hot water and let it stand for 15 minutes. Work in tomato paste, oil and lemon. When cool, fold in chopped parsley and tomatoes.",
    "Feinen Bulgur mit heißem Wasser übergießen und 15 Minuten zugedeckt quellen lassen. Tomatenmark, Öl und Zitrone einarbeiten. Abgekühlt mit gehackter Petersilie und Tomaten mischen.",
    "细麦加热水加盖浸泡15分钟，拌入番茄膏、油和柠檬汁。放凉后拌入切碎的欧芹和番茄。"]},
  {name:["Cacık","Cucumber yogurt","Gurkenjoghurt","黄瓜酸奶"],match:/\bcaci[kğ]|cucumber yogurt|gurkenjoghurt|黄瓜酸奶/u,portions:2,items:{yogurt:300,cucumber:160,garlic:3,water:80},steps:[
    "Salatalığı küçük doğra. Ezilmiş sarımsağı yoğurtla çırp, suyu azar azar kat. Salatalığı ve biraz tuzu ekle, nane ile soğuk servis et.",
    "Dice the cucumber. Beat crushed garlic into the yogurt and thin with water. Fold in cucumber, season and serve cold with mint.",
    "Gurke würfeln. Knoblauch zerdrücken, mit Joghurt und etwas Wasser verrühren. Gurke unterheben, salzen und mit Minze kalt servieren.",
    "黄瓜切丁。蒜捣碎后与酸奶拌匀，加水调稀。加入黄瓜和少许盐，撒薄荷叶冷食。"]},
  {name:["Ayran","Ayran","Ayran","土耳其酸奶饮"],match:/\bayran\b|土耳其酸奶饮/u,portions:2,items:{yogurt:240,water:200},steps:[
    "Yoğurdu pürüzsüz olana dek çırp. Soğuk suyu yavaşça ekle. İsteğe göre bir tutam tuz kat, köpürene dek çırp.",
    "Whisk the yogurt until smooth. Slowly add cold water and a pinch of salt if desired. Whisk until foamy.",
    "Joghurt glatt rühren. Kaltes Wasser und nach Wunsch eine Prise Salz zugeben und schaumig schlagen.",
    "把酸奶打匀，逐渐加冷水，可加少许盐，搅至起泡。"]},
  {name:["Sütlaç","Rice pudding","Milchreis","牛奶米布丁"],match:/sutlac|rice pudding|milchreis|米布丁/u,portions:4,items:{rice:75,water:300,milk:800,sugar:75},steps:[
    "Pirinci suda yumuşayana kadar pişir. Sütü ekleyip kısık ateşte sık sık karıştırarak 20–25 dakika kaynat. Şekeri son 5 dakikada ekle. Hafif akışkanken kâselere böl. Soğudukça koyulaşır.",
    "Simmer rice in water until tender. Stir in milk and simmer gently for 20–25 minutes, stirring often. Add sugar in the last 5 minutes. Portion while still loose. It thickens as it cools.",
    "Reis in Wasser weich kochen. Milch einrühren und 20–25 Minuten unter Rühren köcheln. Zucker die letzten 5 Minuten zugeben. Noch flüssig verteilen, beim Abkühlen dickt er nach.",
    "米加水煮软，倒入牛奶。小火煮20至25分钟，常搅拌，最后5分钟加糖。略稀时分碗，放凉会变稠。"]},
  {name:["Sade kek","Plain cake","Rührkuchen","原味蛋糕"],match:/sade kek|^kek |plain cake|ruhrkuchen|原味蛋糕/u,portions:8,items:{egg:3,flour:240,sugar:150,milk:140,oil:90,baking:10},steps:[
    "Yumurta ve şekeri köpürt, sütü ve yağı kat. Un ve kabartma tozunu eleyip kısa süre karıştır. Yağlanmış kalıpta önceden ısıtılmış 175 °C fırında 30–40 dakika pişir. Ortasına batırdığın kürdan temiz çıkmalı.",
    "Beat eggs and sugar until fluffy. Mix in milk and oil, then fold in sifted flour and baking powder. Bake in a greased pan at 175 °C for 30–40 minutes until a skewer comes out clean.",
    "Eier mit Zucker schaumig schlagen. Milch und Öl einrühren, Mehl und Backpulver unterheben. In gefetteter Form bei 175 °C 30–40 Minuten backen. Stäbchenprobe machen.",
    "鸡蛋加糖打发，拌入牛奶和油，筛入面粉与泡打粉拌匀。模具刷油，烤箱预热至175 °C，烤30至40分钟，插入竹签取出无湿糊即可。"]},
  {name:["Fırında patates","Roast potatoes","Ofenkartoffeln","烤土豆"],match:/firinda patates|roast(?:ed)? potatoes|ofenkartoffel|烤土豆/u,portions:2,items:{potato:500,oil:20},steps:[
    "Patatesleri eşit boyda dilimle ve iyice kurula. Yağ, tuz ve kekikle harmanla. Tepsiye tek sıra yay. 210 °C’ye ısıtılmış fırında ortasında çevirerek 30–40 dakika, içi yumuşayana kadar pişir.",
    "Cut even wedges and dry well. Toss in oil, salt and thyme. Spread in one layer and roast in a preheated oven at 210 °C for 30–40 minutes, turning halfway, until tender inside.",
    "Gleich große Spalten schneiden, trocknen, mit Öl, Salz und Thymian mischen. Einlagig bei 210 °C im vorgeheizten Ofen 30–40 Minuten garen, nach der Hälfte wenden.",
    "土豆切成大小相同的块，擦干，拌油、盐和百里香。铺成一层，放入预热到210 °C的烤箱，烤30至40分钟至内软，中途翻面。"]},
  {name:["Domatesli makarna","Tomato pasta","Tomatennudeln","番茄意面"],match:/domatesli makarna|tomato pasta|tomatennudeln|番茄意面|^makarna (?:nasil|tarif)|makarna icin .*sos/u,portions:2,items:{pasta:180,tomato:300,garlic:5,oil:15},steps:[
    "Makarnayı paket süresince tuzlu suda haşla, biraz suyunu ayır. Sarımsağı yağda 30 saniye çevir. Domatesi rendeleyip ekle ve yaklaşık 10 dakika koyulaştır. Makarnayı sos ve birkaç kaşık haşlama suyuyla bir dakika karıştır.",
    "Cook the pasta in salted water per package instructions, reserving a little water. Soften garlic in oil for 30 seconds. Add grated tomatoes and simmer 10 minutes. Toss pasta with sauce and a splash of pasta water for a minute.",
    "Nudeln nach Packungsangabe kochen, etwas Kochwasser aufheben. Knoblauch 30 Sekunden im Öl anschwitzen. Geriebene Tomaten 10 Minuten einkochen. Nudeln mit Sauce und etwas Kochwasser schwenken.",
    "按包装说明用盐水煮面，留少许煮面水。蒜用油炒30秒，加入擦碎的番茄炖10分钟。倒入面和少许煮面水，拌煮1分钟。"]},
  {name:["Yoğurtlu makarna","Yogurt pasta","Joghurtnudeln","酸奶意面"],match:/yogurtlu makarna|yogurt pasta|joghurtnudeln|酸奶意面/u,portions:2,items:{pasta:180,yogurt:200,garlic:4,oil:10},steps:[
    "Makarnayı paket süresine göre haşla ve süz. Yoğurdu ezilmiş sarımsakla çırp. Makarna biraz ılınınca sosla karıştır. Üstüne zeytinyağı ve nane gezdir.",
    "Cook pasta as directed, drain and cool slightly. Mix yogurt and crushed garlic. Toss off the heat and finish with oil and mint.",
    "Nudeln kochen, abgießen und etwas abkühlen lassen. Joghurt mit zerdrücktem Knoblauch mischen, abseits vom Herd unterheben. Mit Öl und Minze servieren.",
    "面煮熟沥干，稍微放凉。酸奶拌蒜泥，离火拌面，淋油撒薄荷。"]},
  {name:["Omlet","Omelet","Omelett","煎蛋卷"],match:/\bomlet|omelet|煎蛋卷/u,portions:1,items:{egg:2,oil:5},steps:[
    "Yumurtayı biraz tuzla çırp. Yapışmaz tavada yağı ısıt. Yumurtayı ince bir tabaka halinde dök, kısık ateşte üzeri de katılaşana dek pişir ve ikiye katla.",
    "Beat eggs with a little salt. Heat oil in a nonstick pan. Pour in a thin layer and cook gently until set throughout, then fold.",
    "Eier mit Salz verquirlen, Öl in einer beschichteten Pfanne erhitzen. Eier dünn eingießen und bei kleiner Hitze vollständig stocken lassen. Zusammenklappen.",
    "鸡蛋加少许盐打散。不粘锅中热油，倒入薄层蛋液，小火煎至完全凝固后对折。"]},
  {name:["Tavuk sote","Chicken sauté","Hähnchenpfanne","炒鸡丁"],match:/tavuk sote|chicken saute|hahnchenpfanne|炒鸡丁/u,portions:2,items:{chicken:320,pepper:100,onion:80,tomato:160,oil:15},steps:[
    "Tavuğu ayrı tahtada küçük doğra. Kızgın yağda tek sıra sotele. Soğanla biberi, ardından domatesi ekle ve kısık ateşte pişir. En kalın parçanın ortası en az 74 °C olmalı.",
    "Dice chicken on a separate board. Sauté in a single layer in hot oil. Add onion and peppers, then tomatoes. Simmer until the thickest piece reaches at least 74 °C internally.",
    "Hähnchen auf einem separaten Brett würfeln, in heißem Öl einlagig anbraten. Zwiebeln, Paprika und dann Tomaten dazugeben. Garen, bis das dickste Stück innen mindestens 74 °C erreicht.",
    "鸡肉在单独的砧板上切丁，热油中摊平煸炒。加洋葱和甜椒，再加番茄。焖至最厚处中心温度至少74 °C。"]},
  {name:["Sebze çorbası","Vegetable soup","Gemüsesuppe","蔬菜汤"],match:/sebze corba|vegetable soup|gemusesuppe|蔬菜汤/u,portions:2,items:{potato:160,carrot:100,squash:120,onion:60,water:650,oil:10},steps:[
    "Soğanı yağda yumuşat. Sebzeleri eşit küpler halinde doğrayıp ekle. Suyu koy, bir taşım kaynat. Kısık ateşte 20 dakika kadar pişir. Patates çatalla kolay ezildiğinde hazır.",
    "Soften onion in oil. Dice vegetables evenly and stir in. Add water, bring to a boil and simmer about 20 minutes, until potato crushes easily with a fork.",
    "Zwiebel in Öl dünsten. Gleichmäßig gewürfeltes Gemüse zugeben. Mit Wasser aufkochen, etwa 20 Minuten köcheln, bis die Kartoffeln weich sind.",
    "洋葱用油炒软，蔬菜切成等大的丁入锅，加水煮沸。小火煮约20分钟，土豆能用叉子轻松压碎即可。"]},
  {name:["Çilekli smoothie","Strawberry smoothie","Erdbeer-Smoothie","草莓奶昔"],match:/cilekli smoothie|strawberry smoothie|erdbeer.?smoothie|草莓奶昔/u,portions:2,items:{berry:240,banana:100,yogurt:180,water:80},steps:[
    "Çilekleri yıka, saplarını ayır. Muz, çilek ve yoğurdu pürüzsüz olana kadar çek. Suyu kıvama göre ekle ve soğuk iç.",
    "Wash and hull strawberries. Blend with banana and yogurt. Add water to taste and serve cold.",
    "Erdbeeren waschen und putzen. Mit Banane und Joghurt pürieren. Mit Wasser verdünnen und kalt servieren.",
    "草莓洗净去蒂，加香蕉和酸奶打匀，用水调稀，冷饮。"]},
];


const counts:Record<string,number>={bir:1,iki:2,uc:3,dort:4,bes:5,alti:6,yedi:7,sekiz:8,one:1,two:2,three:3,four:4,ein:1,zwei:2,drei:3,vier:4,一:1,两:2,二:2,三:3,四:4};
const serving=/(?:^|\s)(\d+|bir|iki|uc|dort|bes|alti|yedi|sekiz|one|two|three|four|ein|zwei|drei|vier)\s*(?:kisi\w*|porsiyon\w*|people|servings?|personen|persons?|portionen)|(\d+|[一两二三四])\s*人/u;
const request=/tarif|yapsam|yapayim|yapabilir|yapalim|yapilis|pisir|nasil yap|hazirla|yapmak|yapimi|yapmayi|yapar|yemek|olcu|malzeme|recipe|cook|make |ingredients|rezept|zubereit|kochen|做法|怎么做|食谱|材料/u;
const restrictions=/alerj|allerg|gluten|vegan|vejetar|vegetar|lakto|lacto|\w{2,}(?:siz|suz)\b|olmadan|istemiyor|yok|ekleme|without|no |free\b|ohne|frei\b|过敏|素食|不加|无糖/u;
// Compose a dish from the actual inventory. Keep grain, vegetables, liquid
// and method separate so a change of portions can re-use the same plan.
function grainDish(t:string,locale:Locale):Dish|undefined {
  const rice=/\bpirin[cg]|\brice\b|\breis\b|大米|生米/u.test(t);
  const bulgur=/\bbulgur|粗布格麦/u.test(t);
  if(rice===bulgur || /ince bulgur|fine bulgur|pilav tarifi|sutlac|puding|pudding|tatli|dessert|pismis|haslanmis|cooked|leftover|gekocht|剩饭|熟米|sadece|yalnizca|\bonly\b|\bnur\b|只有|不吃|ekleme|haric|kullanma|olmasin|olmaz|degil|except|exclude|kein|nicht|raw meat|tavuk|chicken|kiyma|beef|fleisch|肉|alerj|istemi|vegan/u.test(t))return;
  const produce=[
    ["carrot",/\bhavuc|\bcarrots?|\bkarotte|\bmohre|胡萝卜/u],
    ["squash",/\bkabak|\bkabag|\bzucchini|\bcourgette|西葫芦/u],
    ["pepper",/\bbiber|\bpeppers?|\bpaprika|甜椒/u],
    ["tomato",/\bdomates|\btomat|番茄|西红柿/u],
    ["onion",/\bsogan|\bonion|\bzwiebel|洋葱/u]
  ] as const;
  const available=produce.filter(([,re])=>re.test(t)).map(([key])=>key);
  if(!available.length || predictIntent(t,locale)?.route!=="pantry")return;
  const base=rice?"rice":"bulgur";
  const water=(rice?275:320)-(available.includes("tomato")?40:0);
  const items: Dish["items"]={[base]:150,water,oil:15};
  for(const key of available)items[key]=key==="onion"?60:90;
  return {
    portions:2,items,match:rice?/pirin[cg]/u:/bulgur/u,
    name:rice?["Sebzeli pirinç pilavı","Vegetable rice","Gemüsereis","蔬菜焖饭"]:["Sebzeli bulgur pilavı","Vegetable bulgur","Gemüsebulgur","蔬菜粗麦饭"],
    steps:[
      "Sebzeleri küçük küpler halinde doğra. Zeytinyağında 4 dakika yumuşat. "+(rice?"Yıkayıp süzdüğün pirinci":"Pilavlık bulguru")+" ekleyip bir dakika çevir. Sıcak suyu ekle. Kaynayınca kapağı kapatıp kısık ateşte yaklaşık 15 dakika pişir. Taneler hâlâ sertse az sıcak su ekleyip biraz daha pişir. Ocaktan alıp kapalı olarak 10 dakika dinlendir.",
      "Dice the vegetables and soften them in olive oil for 4 minutes. Stir in the "+(rice?"rinsed, drained rice":"coarse bulgur")+" for a minute. Add hot water, bring to a boil and simmer covered for about 15 minutes. If still firm, add a splash of hot water and cook a bit longer. Rest off the heat, covered, for 10 minutes.",
      "Gemüse klein würfeln, in Olivenöl 4 Minuten dünsten. "+(rice?"Gewaschenen und abgetropften Reis":"Groben Bulgur")+" eine Minute mitrösten. Heißes Wasser zufügen, aufkochen und etwa 15 Minuten zugedeckt köcheln. Bei Bedarf mit etwas heißem Wasser nachgaren. Vom Herd nehmen und zugedeckt 10 Minuten ruhen lassen.",
      "蔬菜切小丁，用橄榄油炒4分钟。加入"+(rice?"洗净沥干的大米":"粗布格麦")+"翻炒1分钟。加热水煮开，盖好用小火煮约15分钟。若米粒偏硬，再添少量热水煮至熟透。离火加盖焖10分钟。"
    ]
  };
}

function identify(t:string,locale:Locale):Dish|undefined{
  if(/cevir|hikaye|siir|translate|story|ubersetzen|翻译|故事/u.test(t)||restrictions.test(t.replace("mayasiz pogaca","pogaca"))||/tarih|kalori|nerede|fiyat|neden|zehir|yenir mi|is it safe|history|calorie|preis|历史|热量/u.test(t))return;
  const grain=grainDish(t,locale);
  if(grain)return grain;
  if(/yumurta/u.test(t)&&/domates/u.test(t)&&!/biber/u.test(t)&&/ne pisir|ne yapabil/u.test(t))return {...dishes.find(r=>r.name[0]==="Menemen")!,items:{egg:4,tomato:320,oil:15},steps:["Domatesi rendeleyip bir tutam tuzla yağda suyunu biraz çekene kadar pişir. Yumurtaları ekle, kısık ateşte karıştırarak tamamen pişir.","Simmer grated tomato in oil with salt until thick. Add eggs and stir over low heat until set.","Tomaten reiben und in Öl mit Salz einkochen. Eier zugeben und unter Rühren vollständig stocken lassen.","番茄擦碎，加油和盐煮稠。打入鸡蛋，小火翻拌至熟。"]};
  if(/yumurta/u.test(t)&&/\bsut\b/u.test(t)&&/\bun\b/u.test(t)&&/ne yap|oner/u.test(t))return dishes.find(r=>r.name[0]==="Krep");
  if(/makarna.*sos|pasta sauce|nudelsosse|意面酱/u.test(t)&&!/krema|pesto|cream|sahne|奶油/u.test(t))return {
    name:["Domates sosu","Tomato sauce","Tomatensoße","番茄酱汁"],portions:2,items:{tomato:300,garlic:4,oil:15},match:/sos|sauce|sosse|酱/u,steps:[
      "Sarımsağı kıyıp yağda kısık ateşte yarım dakika çevir. Rendelenmiş domatesle bir tutam tuz ekle. Orta ateşte 10–12 dakika koyulaştır. Makarnayı ekleyip az haşlama suyuyla bir dakika çevir.",
      "Gently warm minced garlic in oil for half a minute. Add grated tomatoes and a pinch of salt. Reduce for 10–12 minutes. Toss with pasta and a splash of cooking water for a minute.",
      "Gehackten Knoblauch im Öl kurz erwärmen. Geriebene Tomaten und eine Prise Salz zugeben. 10–12 Minuten einkochen. Mit den Nudeln und etwas Kochwasser eine Minute schwenken.",
      "蒜切末用油小火炒半分钟。加入擦碎的番茄和少许盐，煮10至12分钟至浓稠。加意面和少量煮面水拌炒一分钟。"]};
  const options=dishes.filter(r=>r.match.test(t));
  if((request.test(t)||serving.test(t)) && /patatesli omlet|potato omele|kartoffelomele|土豆煎蛋卷/u.test(t))return {
    name:["Patatesli omlet","Potato omelet","Kartoffelomelett","土豆煎蛋卷"],
    match:/omlet|omele|煎蛋卷/u,portions:2,items:{egg:4,potato:200,oil:15},
    steps:["Patatesi küçük küp kes. Yağda kapak kapalı ara sıra çevirip içi yumuşayana kadar pişir. Tuzla çırptığın yumurtayı dök. Kısık ateşte gerekirse çevirerek tamamen pişir.",
      "Dice the potato. Cook covered in oil until tender, stirring occasionally. Pour in beaten, salted eggs. Cook on low, flipping if necessary, until fully set.",
      "Kartoffeln würfeln. In Öl zugedeckt weich garen, ab und zu wenden. Gesalzene Eier verquirlen und darübergießen. Bei geringer Hitze vollständig stocken lassen.",
      "土豆切小丁，加油盖锅煎软，偶尔翻动。鸡蛋加盐打散后倒入，小火煎至全熟，必要时翻面。"]
  } satisfies Dish;
  if(options.length!==1)return;
  const dish=options[0];
  if(/peynirli omlet|mantarli omlet|peynirli krep|kisir dongu|menemen ilce/u.test(t))return;
  if(request.test(t)||serving.test(t)||dish.name.some(name=>fold(name)===t))return dish;
}
export function cook(t:string,locale:Locale,prior:string[]):QuickResult|undefined {
  const i={tr:0,en:1,de:2,zh:3}[locale];
  if(/yumurta|eggs?\b|eier|鸡蛋/u.test(t) && /domates|tomat|西红柿|番茄/u.test(t) &&
    /ne (?:yap|pisir)|yemek|sadece|yalnizca|can i (?:cook|make)|only have|was kann|nur |做什么|只有/u.test(t) &&
    !/siz\b|suz\b|olmadan|yok|istemiyorum|alerj|allerg|vegan|without|no |don.t|ohne|kein|不要|过敏|不能/u.test(t)){
    return {answer:[
      "Domatesli yumurta\n\n1. Domatesi küçük doğra. Yapışmaz tavada kendi suyunu salana kadar kısık ateşte pişir.\n2. Yumurtayı çırpıp domatese ekle.\n3. Karıştırarak yumurtanın tamamı katılaşana kadar pişir. Başka malzeme gerekmez.",
      "Tomato scrambled eggs\n\n1. Dice the tomatoes and cook in a nonstick pan over low heat until they release their juice.\n2. Beat the eggs and add them to the tomatoes.\n3. Stir until the eggs are fully set. No other ingredients needed.",
      "Rührei mit Tomaten\n\n1. Tomaten würfeln und in einer beschichteten Pfanne bei kleiner Hitze Saft ziehen lassen.\n2. Eier verquirlen und dazugeben.\n3. Rühren, bis die Eier vollständig gestockt sind. Weitere Zutaten brauchst du nicht.",
      "番茄炒蛋\n\n1. 番茄切小块，放入不粘锅，小火煮出汁。\n2. 打散鸡蛋，倒进锅里。\n3. 搅拌至蛋液完全凝固。不需要其他配料。"
    ][i]};
  }
  if(locale==="tr"){
    if(/gluten/u.test(t)&&/kahvalti/u.test(t)&&!/yumurta|kisit|vegan|sut alerji/u.test(t))return {answer:"Glüten içeren tahıllardan kaçınman gerekiyorsa sade haşlanmış yumurta, taze domates, salatalık ve zeytin düşünebilirsin. Yalnızca sana uygun olduğunu bildiğin malzemeleri kullan. Paketli ürünlerin etiketini kontrol et, ekmek kırıntılarıyla temas etmiş kesme tahtası ve bıçakları kullanma. Buğday alerjisi ve çölyak için kısıtlar farklı olabilir. Hekiminin önerdiği listeyi esas al."};
    if(/yogurt/u.test(t)&&/mayala|mayalan|evde .*yap/u.test(t)&&!/sut(?:suz| yerine)|vegan/u.test(t))return {answer:"Ev yoğurdu · 1 litre süt için\n\n1 litre pastörize süt ve 2 yemek kaşığı canlı kültürlü sade yoğurt kullan. Temiz kap ve mutfak termometresi hazırla.\n\nSütü yaklaşık 85 °C’ye ısıt, 42–43 °C’ye soğut. Yoğurdu az ılık sütle açıp karıştır. Temiz kapta kapalı olarak 42–43 °C civarında yaklaşık 4–6 saat mayala. Kıvam alır almaz buzdolabına kaldır. Beklenmedik koku, renk veya mayalanma sorunu varsa tatmadan at."};
    if(/tereyag/u.test(t)&&/sivi yag/u.test(t)&&/yerine|degistir|kullan/u.test(t))return {answer:"Kekte genellikle olur. 100 g tereyağı yerine başlangıç olarak 80 g nötr sıvı yağ dene. Tereyağı su da içerdiği için gerekirse az süt ya da suyla kıvamı ayarla. Kurabiye, milföy ve tereyağının çırpılarak kabartıldığı tariflerde aynı yapı oluşmaz, bire bir değiştirme."};
    if(/makarna/u.test(t)&&/yika|durula/u.test(t))return {answer:"Sıcak soslu makarnayı süzdükten sonra genellikle yıkama. Yüzeydeki nişasta sosun tutunmasına yardım eder. Biraz haşlama suyu ayırıp makarnayı doğrudan sosa al. Soğuk salata yapıyorsan pişmeyi durdurmak için kısa süre soğuk sudan geçirebilirsin."};
    if(/yumurta/u.test(t)&&/hasla/u.test(t)&&/kac|dakika|sure/u.test(t))return {answer:"Orta boy yumurtayı dikkatlice kaynayan suya bırak. Su yeniden hafif kaynayınca süre tut. Yaklaşık 6–7 dakikada sarısı akışkan, 9–12 dakikada katı olur. Boyuta ve başlangıç sıcaklığına göre süre değişir. Gıda güvenliği için özellikle risk grubundakilerde akı ve sarısı tamamen pişmiş olmalı. Pişince soğuk suya al."};
    if(/corba/u.test(t)&&/tuzlu|tuzu fazla|tuz kac/u.test(t))return {answer:"Önce küçük bir kâsede dene. Bir kepçe çorbaya birer kaşık tuzsuz sıcak su veya tuzsuz et suyu ekle. Uygun oranı bulunca tencereye uygula. Kıvam çok incelirse tuzsuz pişmiş sebze püresi ekleyebilirsin. Biraz daha kaynatmak tek başına tuzu azaltmaz."};
  }
  if(!serving.test(t) && !/pankek|omlet|krep|pancake|omelet|crepe|kek|waffle|cake|kuchen|松饼|煎蛋卷/u.test(t) && /(?:sutsuz|yumurtasiz|no eggs|dairy.free|ohne ei|vegan|无蛋|不含奶)/u.test(t) &&
    /kahvalti|tatli|dessert|breakfast|fruhstuck|甜点|早餐/u.test(t) &&
    !/alerj|allerg|gluten|muzsuz|yulafsiz|without (?:oats|banana)|ohne (?:banane|hafer)|过敏/u.test(t)){
    return {answer:[
      "Muzlu yulaf · 1 kişilik\n\n1 olgun muz, 40 g yulaf ezmesi, 150 ml su, bir tutam tarçın\n\nYulafı suyla kısık ateşte 4–5 dakika karıştırarak pişir.\n\nMuzun yarısını çatalla ezip yulafa karıştır. Kalanını dilimle, tarçınla üzerine ekle.",
      "Banana oats · 1 serving\n\n1 ripe banana, 40 g rolled oats, 150 ml water, cinnamon\n\nSimmer the oats in water, stirring for 4–5 minutes.\n\nMash half the banana and mix it in. Slice the rest and serve on top with cinnamon.",
      "Bananenporridge · 1 Portion\n\n1 Banane, 40 g Haferflocken, 150 ml Wasser, Zimt\n\nHaferflocken mit Wasser 4–5 Minuten unter Rühren köcheln.\n\nDie halbe Banane zerdrücken und unterrühren. Den Rest in Scheiben mit Zimt daraufgeben.",
      "香蕉燕麦 · 1人份\n\n1根香蕉、40克燕麦片、150毫升水、少许肉桂粉\n\n燕麦加水小火煮4至5分钟，边煮边搅拌。\n\n半根香蕉压泥拌入，剩下切片铺在上面，撒肉桂粉。"][i]};
  }
  let dish=identify(t,locale);
  const scale=t.match(serving);
  const follow=!dish && scale && t.length<46 && !restrictions.test(t) &&
    /^(?:(?:peki|ya|olsun|icin|yap|ayarla|uyarla|yapsak|olursa|ne kadar|hesapla|yeter mi|for|what about|how about|and|please|fur|und|做|改成|那|呢|份|的)|\s)*$/u.test(t.replace(serving,""));
  if(follow){
    for(const msg of prior.slice().reverse()){
      dish=identify(msg,locale);
      if(dish || !serving.test(msg))break;
    }
  }
  if(!dish)return;
  const value=scale?.[1]||scale?.[2]||"";
  const n=scale?counts[value]??Number(value):dish.portions;
  if(!Number.isInteger(n)||n<1||n>24)return;
  const ratio=n/dish.portions;
  const amounts=(Object.keys(dish.items) as Food[]).map(food=>{
    const amount=+(dish.items[food]! * ratio).toFixed(2);
    const unit=food==="egg"?"":(["water","lemon","oil","milk"].includes(food)?" ml":" g");
    const qty=amount.toLocaleString(locale)+unit;
    const label=food==="egg" && amount<=1 && i===1?"egg":food==="egg" && amount<=1 && i===2?"Ei":labels[food][i];
    return i===3?label+" "+qty:qty+" "+label;
  });
  const half=(dish.items.egg??0)*ratio%1!==0;
  const note=half?["Yumurtayı çırpıp gereken payı ölç.","Beat the eggs and measure the portion.","Ei verquirlen und anteilig abmessen.","蛋液打匀后按比例取用。"][i]:"";
  return {usedContext:!!follow,answer:dish.name[i]+" · "+[n+" kişilik",n+" serving"+(n===1?"":"s"),n+" Portion"+(n===1?"":"en"),n+"人份"][i]+"\n\n"+
    amounts.join(i===3?"、":", ")+"\n\n"+(note?note+" ":"")+dish.steps[i].replace(/(?<=[.。])\s*(?=[A-ZÇĞİÖŞÜÄÖÜ\u4e00-\u9fff])/gu,"\n\n")};
}
