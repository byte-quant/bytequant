import { useDeferredValue, useMemo, useState } from "react";
import type { Locale } from "../lib/site";
import { words } from "../lib/text-words";

export function WordGoal({locale,text}:{locale:Locale;text:string}) {
  const [target,setTarget]=useState("");
  const current=useDeferredValue(text);
  const count=useMemo(()=>current.trim()?words(current,locale).length:0,[current,locale]);
  const t=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const number=Number(target);
  const valid=Number.isInteger(number)&&number>0&&number<=100000;
  return <div className="word-target">
    <div>
      <span><strong>{count.toLocaleString(locale)}</strong> {t("kelime","words","Wörter","词")}</span>
      <label>{t("Kelime hedefi","Word goal","Wortziel","目标词数")}
        <input type="number" min="1" max="100000" value={target} placeholder="—" inputMode="numeric"
          aria-invalid={!!target&&!valid} onChange={e=>setTarget(e.target.value)}/>
      </label>
    </div>
    {target&&!valid && <small>{t("1 ile 100.000 arasında tam sayı girin.","Enter a whole number from 1 to 100,000.","Ganze Zahl von 1 bis 100.000 eingeben.","请输入 1 至 100000 的整数。")}</small>}
    {valid&&<>
      <progress value={Math.min(count,number)} max={number} aria-label={t("Hedefe ilerleme","Goal progress","Fortschritt","目标进度")}/>
      <small>{count>=number?t("Hedefe ulaştın","Goal reached","Ziel erreicht","已达标"):
        t("Kalan","Remaining","Noch offen","还差")+" · "+(number-count).toLocaleString(locale)}</small>
    </>}
  </div>;
}
