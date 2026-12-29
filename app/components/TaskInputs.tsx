"use client";

import { useState } from "react";
import type { Locale } from "../lib/site";

const label = (tr:string, en:string, de:string, zh:string) => ({tr,en,de,zh});
const names = {
  principal:label("Başlangıç tutarı","Initial amount","Startkapital","初始本金"),
  current:label("Mevcut birikim","Current savings","Guthaben","现有储蓄"),
  target:label("Hedef tutar","Savings target","Sparziel","目标金额"),
  monthlyContribution:label("Aylık katkı","Monthly deposit","Monatliche Einzahlung","每月存款"),
  annualRate:label("Yıllık oran (%)","Annual rate (%)","Jahreszins (%)","年利率 (%)"),
  years:label("Süre (yıl)","Years","Laufzeit (Jahre)","年数"),
  currency:label("Para birimi","Currency","Währung","货币"),
  distanceKm:label("Mesafe (km)","Distance (km)","Strecke (km)","距离 (km)"),
  pricePerLiter:label("Litre fiyatı","Price per litre","Literpreis","每升价格"),
  litersPer100Km:label("Tüketim (L/100 km)","Consumption (L/100 km)","Verbrauch (L/100 km)","油耗 (L/100 km)"),
  trips:label("Yolculuk sayısı","Trips","Fahrten","行程次数"),
  time:label("Süre","Time","Dauer","用时"),
  value:label("Sayı","Number","Zahl","数字"),
  from:label("Giriş tabanı (2–36)","From base (2–36)","Von Basis (2–36)","原进制 (2–36)"),
  to:label("Çıkış tabanı (2–36)","To base (2–36)","Nach Basis (2–36)","目标进制 (2–36)"),
  x:label("Yatay (px)","Horizontal (px)","Horizontal (px)","水平 (px)"),
  y:label("Dikey (px)","Vertical (px)","Vertikal (px)","垂直 (px)"),
  blur:label("Bulanıklık (px)","Blur (px)","Weichzeichnung (px)","模糊 (px)"),
  spread:label("Yayılma (px)","Spread (px)","Ausbreitung (px)","扩散 (px)"),
  color:label("Renk (HEX)","Colour (HEX)","Farbe (HEX)","颜色 (HEX)"),
  inset:label("İç gölge","Inset shadow","Innenschatten","内阴影"),
  angle:label("Açı (°)","Angle (°)","Winkel (°)","角度 (°)"),
  colors:label("Renkler (2–8 HEX)","Colours (2–8 HEX)","Farben (2–8 HEX)","颜色 (2–8 HEX)"),
  table:label("Tablo adı","Table name","Tabellenname","表名"),
  csv:label("Başlıklı CSV","CSV with header","CSV mit Kopfzeile","含表头的 CSV"),
  shiftSeconds:label("Kaydırma (± saniye)","Shift (± seconds)","Versatz (± Sekunden)","偏移（± 秒）"),
  srt:label("Altyazı (SRT)","Subtitles (SRT)","Untertitel (SRT)","字幕 (SRT)"),
  version:label("Sürüm","Version","Version","版本"),
  date:label("Sürüm tarihi","Release date","Veröffentlichungsdatum","发布日期"),
  changes:label("Her satıra bir değişiklik","One change per line","Eine Änderung pro Zeile","每行一条更改"),
  bytes:label("Bayt","Bytes","Bytes","字节"),
  count:label("Adet","Count","Anzahl","数量"),
  minimumLength:label("En az karakter","Minimum characters","Mindestlänge","最少字符数"),
  allowPassphrases:label("Parola cümlelerine izin ver","Allow passphrases","Passphrasen zulassen","允许密码短语"),
  blockBreached:label("Sızmış parolaları engelle","Block leaked passwords","Kompromittierte Passwörter sperren","阻止已泄露密码"),
  rateLimit:label("Denemeleri sınırla","Limit attempts","Versuche begrenzen","限制尝试次数"),
  mfa:label("Çok faktörlü doğrulama","Multi-factor authentication","Mehrfaktor-Authentifizierung","多因素验证"),
  secureRecovery:label("Güvenli kurtarma","Secure recovery","Sichere Wiederherstellung","安全恢复"),
};

type Key = keyof typeof names;
export function inputLabel(key: string, locale: Locale) {
  return names[key as Key]?.[locale] ?? key;
}

const plans: Record<string,Key[]> = {
  "bilesik-faiz-hesaplayici":["principal","currency","monthlyContribution","annualRate","years"],
  "birikim-hedefi-planlayici":["target","currency","current","monthlyContribution","annualRate"],
  "yakit-maliyeti-hesaplayici":["distanceKm","trips","litersPer100Km","pricePerLiter","currency"],
  "tempo-hiz-donusturucu":["distanceKm","time"],
  "sayi-tabani-donusturucu":["value","from","to"],
  "css-box-shadow-olusturucu":["x","y","blur","spread","color","inset"],
  "css-gradient-olusturucu":["angle","colors"],
  "csv-sql-insert-olusturucu":["table","csv"],
  "srt-altyazi-zaman-kaydirici":["shiftSeconds","srt"],
  "changelog-bicimlendirici":["version","date","changes"],
  "csp-nonce-uretici":["bytes","count"],
  "parola-politikasi-olusturucu":["minimumLength","allowPassphrases","blockBreached","rateLimit","mfa","secureRecovery"],
};

export function sampleFields(slug:string,input:string,locale:Locale) {
  const data = parseFields(input);
  if (!data || !plans[slug]) return null;
  return plans[slug].map(key => {
    const value = data[key];
    const display = typeof value === "boolean"
      ? (value ? label("Evet","Yes","Ja","是") : label("Hayır","No","Nein","否"))[locale]
      : Array.isArray(value) ? value.join("\n") : String(value ?? "");
    return [names[key][locale],display];
  });
}

function parseFields(input:string) {
  if (!input) return {};
  try {
    const parsed:unknown = JSON.parse(input);
    if (parsed && typeof parsed==="object" && !Array.isArray(parsed)) return parsed as Record<string,unknown>;
  } catch { /* Keep malformed pasted data editable as JSON. */ }
  return null;
}

type Props = {slug:string; locale:Locale; input:string; rawLabel:string; template:string; change:(value:string)=>void};
export function TaskInputs({slug,locale,input,rawLabel,template,change}:Props) {
  const [raw,setRaw]=useState(false);
  const keys=plans[slug];
  const model=keys ? parseFields(input) : null;
  const defaults=keys ? parseFields(template) : null;
  const guided=Boolean(keys && model && !raw);
  function update(key:Key,value:unknown) {
    change(JSON.stringify({...model,[key]:value},null,2));
  }
  return <>
    {keys && <div className="task-input-mode">
      <strong>{guided?label("Değerleri düzenle","Edit values","Werte bearbeiten","编辑数值")[locale]:rawLabel}</strong>
      <button type="button" disabled={!model} onClick={()=>setRaw(guided)}>{guided?"JSON":label("Form","Form","Formular","表单")[locale]}</button>
    </div>}
    {guided && <div className="task-fields">{keys.map(key=>{
      const sample=defaults?.[key];
      const value=model?.[key];
      const rows=["srt","csv","changes","colors"].includes(key);
      const name=names[key][locale];
      if(typeof sample==="boolean") return <label className="task-check-option" key={key}><input type="checkbox" checked={key==="allowPassphrases" ? value!==false : value===true} onChange={e=>update(key,e.target.checked)}/>{name}</label>;
      const numeric=typeof sample==="number";
      const content=(v:unknown)=>Array.isArray(v)?v.join("\n"):String(v??"");
      return <label key={key} className={rows?"task-long":undefined}><span>{name}</span>
        {rows?<textarea value={content(value)} placeholder={content(sample)} rows={key==="colors"?4:8} maxLength={200000} spellCheck={false}
          onChange={e=>update(key,Array.isArray(sample)?e.target.value.split("\n"):e.target.value)}/>:
          <input autoComplete="off" autoCapitalize="off" spellCheck={false} value={content(value)} inputMode={numeric?"decimal":"text"} type={key==="date"?"date":"text"}
            maxLength={key==="value"?4097:key==="currency"?8:128} placeholder={key==="time"?"HH:MM:SS":content(sample)}
            onChange={e=>update(key,e.target.value)}/>}
      </label>;
    })}</div>}
    <label className="field-label" hidden={guided}><span>{rawLabel}</span>
      <textarea data-agent-input data-agent-key="input" value={input} onChange={e=>change(e.target.value)} rows={keys?10:8} maxLength={500000} spellCheck="false" />
      <small className="field-counter">{input.length.toLocaleString(locale)} / 500,000</small>
    </label>
  </>;
}

export function StylePreview({slug,output,locale}:{slug:string;output:string;locale:Locale}) {
  // Preview only the validated CSS emitted by these two tools.
  const gradient=slug==="css-gradient-olusturucu" && output.match(/background-image: (linear-gradient\([#0-9a-f.%, deg]+\));/i)?.[1];
  const shadow=slug==="css-box-shadow-olusturucu" && output.match(/^--bq-shadow: ((?:inset )?[-\dpx. ]+#[0-9a-f]{6,8});/i)?.[1];
  if(!gradient&&!shadow) return null;
  return <div className="task-style-preview" style={{backgroundImage:gradient||undefined}}>
    {shadow && <span style={{boxShadow:shadow}}>{label("Önizleme","Preview","Vorschau","预览")[locale]}</span>}
  </div>;
}
