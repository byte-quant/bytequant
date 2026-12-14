"use client";

import Link from "next/link";
import { useState } from "react";
import { toolPath, type Locale } from "../lib/site";
import { comparePacks } from "../lib/everyday-math";

export function PackStory({ locale, embedded = false }: { locale: Locale; embedded?: boolean }) {
  const l = (tr:string,en:string,de:string,zh:string) => ({tr,en,de,zh})[locale];
  const [used, setUsed] = useState(1000);
  const {a,b,winner} = comparePacks(6,750,"g",9,used,"g")!;
  const fmt = new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format;
  const price = (cost:number)=>fmt(cost)+" €/kg";
  return <section className="container pack-story" id="pack-story" aria-labelledby="pack-title">
    <div>
      <span className="kicker">{l("ALIŞVERİŞ HESABI · KURMACA ÖRNEK","AT THE STORE","BEIM EINKAUF","超市里的选择")}</span>
      <h2 id="pack-title">{l("Tükettiğin miktara göre gerçek kilo fiyatı ne?","How much can you waste before the bigger pack costs more?","Wann lohnt sich die Großpackung nicht mehr?","大包装剩下多少就不划算了？")}</h2>
      <p>{l("İki kutu yoğurttan küçüğü 750 g ve 6 €, büyüğü 1.200 g ve 9 €. Etikete göre büyük kutu kiloda 50 sent kazandırıyor. Küçüğün tamamını bitireceksin, ama seyahate çıkmadan büyük kutudan ne kadar yiyebilirsin?", "A small tub of yogurt costs €6 for 750 g. A large one costs €9 for 1,200 g. The label suggests a saving of 50 cents per kilo. You would finish the small tub. How much of the large one could you eat before a trip?", "750 g Joghurt kosten 6 €, 1.200 g kosten 9 €. Laut Etikett spart die Großpackung 50 Cent pro Kilo. Den kleinen Becher schaffst du ganz. Wie viel vom großen würdest du vor einer Reise essen?", "小盒酸奶 750 克卖 6 欧元，大盒 1200 克卖 9 欧元。按标价算，大盒每千克便宜 0.5 欧元。小盒你能吃完，出门旅行前大盒能吃多少？")}</p>
      <p>{l("Kasada yine 9 € ödersin. Yediğin miktar 1 kg ise gerçek maliyet 9 €/kg olur. Küçük kutunun 8 €/kg fiyatıyla eşitlenmek için 9 ÷ 8 = 1,125 kg tüketmen gerekir.", "You still pay €9. Eating just 1 kg brings your cost to €9 per kilo. To match the small tub at €8 per kilo, you need to eat 9 ÷ 8 = 1.125 kg.", "An der Kasse zahlst du weiter 9 €. Isst du nur 1 kg, kostet dich das Kilo 9 €. Für den Kilopreis des kleinen Bechers musst du 9 ÷ 8 = 1,125 kg essen.", "结账还是付 9 欧元。只吃 1 千克，实际成本就是每千克 9 欧元。要与小盒每千克 8 欧元持平，需要吃掉 9 ÷ 8 = 1.125 千克。")}</p>
      {embedded && <p>{l("75 gram tam sınır. O kadarını atarsan iki kutu da tüketilen kilo başına aynı tutara gelir. Kalanı başka bir öğünde değerlendirebiliyorsan onu da tüketilen miktara kat. İki üründe de kayıp varsa her biri için gerçekten kullanacağın gramı gir.", "Exactly 75 grams can be left before the saving disappears. If you can use the rest in another meal, count it as eaten. If both tubs have leftovers, enter only the grams you expect to use from each.", "Bei genau 75 Gramm Rest kosten beide pro gegessenem Kilo gleich viel. Verwertest du Reste in einer anderen Mahlzeit, zählen sie mit. Bleibt bei beiden etwas übrig, gib jeweils nur die tatsächlich genutzte Menge ein.", "剩下 75 克时，两种包装每千克实际成本相同。能留到下一餐的也算用掉。如果两盒都吃不完，请分别填写实际能吃掉的克数。")}</p>}
    </div>
    <div>
      <label htmlFor="pack-used">{l("Büyük kutudan yediğin","Eaten from the large tub","Vom großen Becher gegessen","大盒吃掉的量")} <strong>{fmt(used)} g</strong></label>
      <input id="pack-used" type="range" min="750" max="1200" step="5" value={used} aria-valuetext={fmt(used)+" g"} onChange={e=>setUsed(Number(e.target.value))}/>
      <div className="pack-stops">{[750,1000,1125,1200].map(n=><button key={n} type="button" aria-pressed={used===n} onClick={()=>setUsed(n)}>{fmt(n)} g</button>)}</div>
      <output htmlFor="pack-used">
        {l("Küçük","Small","Klein","小盒")} · {price(a.cost)}<br/>
        {l("Büyük","Large","Groß","大盒")} · {price(b.cost)} ({fmt(1200-used)} g {l("arttı","left","übrig","剩余")})
        <strong>{winner==="tie" ? l("İki kutunun kilo maliyeti eşit","Same cost per kilo","Gleicher Kilopreis","每千克成本相同") : winner==="A" ? l("Küçük kutu kiloda daha ucuz","Small costs less per kilo","Klein ist pro Kilo günstiger","小盒每千克便宜") : l("Büyük kutu kiloda daha ucuz","Large costs less per kilo","Groß ist pro Kilo günstiger","大盒每千克便宜")}</strong>
      </output>
      <Link className="text-link" href={embedded ? "#tool-workbench" : toolPath(locale,"birim-fiyat-karsilastirici")}>{l("Kendi fiyatlarını karşılaştır","Compare your own prices","Eigene Preise vergleichen","比较自己的价格")} →</Link>
    </div>
  </section>;
}
