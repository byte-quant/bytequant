import { contrastPair, normalizeHex } from "../lib/contrast";
import type { Locale } from "../lib/site";

export function ContrastFields({locale,input,secondary,change,disabled}:{
  locale:Locale;input:string;secondary:string;change:(a:string,b:string)=>void;disabled:boolean;
}) {
  const t=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const pair=contrastPair(input,secondary);
  const error=t("3 veya 6 haneli HEX girin.","Enter 3 or 6 HEX digits.","3 oder 6 HEX-Ziffern eingeben.","请输入 3 或 6 位十六进制颜色值。");
  const normal=t("Normal yazı","Body text","Fließtext","正文");
  const large=t("Büyük yazı","Large text","Großschrift","大号文字");
  const yes=t("Geçer","Pass","Erfüllt","通过"), no=t("Kalır","Fail","Verfehlt","未通过");
  return <div className="contrast-fields">
    {[input,secondary].map((value,i)=>{
      const label=i?t("Arka plan","Background","Hintergrund","背景"):t("Metin","Text","Text","文字");
      const color=normalizeHex(value);
      const update=(next:string)=>i?change(input,next):change(next,secondary);
      return <div key={i} className="contrast-field">
        <label htmlFor={"contrast-"+i}>{label}</label>
        <div><input id={"contrast-"+i} type="text" data-agent-input data-agent-key={i?"secondary":"input"}
          autoComplete="off" spellCheck="false" value={value} placeholder={i?"#ffffff":"#111827"}
          aria-invalid={!!value && !color} disabled={disabled} onChange={e=>update(e.target.value)} />
          <input type="color" disabled={disabled} aria-label={label+" · "+t("Renk seç","Choose color","Farbe wählen","选择颜色")}
            value={color??(i?"#ffffff":"#111827")} onChange={e=>update(e.target.value)}/>
        </div>
        {value&&!color&&<small>{error}</small>}
      </div>;
    })}
    <button type="button" className="swap-colors" disabled={disabled} onClick={()=>change(secondary,input)}>
      ⇄ {t("Renkleri değiştir","Swap colors","Farben tauschen","互换颜色")}
    </button>
    {pair&&<>
      <div className="contrast-sample" aria-hidden="true" style={{backgroundColor:pair.background,color:pair.foreground}}>
        <b>Aa</b><span>{t("Okumak kolay mı?","Easy to read?","Gut lesbar?","容易阅读吗？")}</span>
      </div>
      <table className="contrast-verdict">
        <caption>{t("Kontrast","Contrast","Kontrast","对比度")} <strong>{pair.ratio.toFixed(2)}:1</strong></caption>
        <thead><tr><th scope="col">WCAG</th><th scope="col">AA</th><th scope="col">AAA</th></tr></thead>
        <tbody>{[[4.5,7],[3,4.5]].map((row,i)=><tr key={i}><th scope="row">{i?large:normal}</th>
          {row.map(min=><td key={min} data-meets={pair.ratio>=min}>{pair.ratio>=min?yes:no}<small>≥ {min}:1</small></td>)}
        </tr>)}</tbody>
      </table>
    </>}
  </div>;
}
