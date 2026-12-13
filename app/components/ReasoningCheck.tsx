"use client";

import { useState } from "react";
import type { Locale } from "../lib/site";
import type { Problem } from "../lib/reasoning-problems";

const copy = {
  tr:["Hangisi doğru?","Doğru","Tekrar düşün","Çözümü göster","Baştan dene","Evet","Hayır"],
  en:["Which is correct?","Correct","Try again","Show solution","Start over","Yes","No"],
  de:["Was stimmt?","Richtig","Versuche es erneut","Lösung zeigen","Neu beginnen","Ja","Nein"],
  zh:["哪一个正确？","正确","再试一次","查看解法","重新开始","是","否"]
};

export function ReasoningCheck({locale,problem}:{locale:Locale;problem:Problem}) {
  const [question,right,other,proof]=problem;
  const [choice,setChoice]=useState("");
  const [reveal,setReveal]=useState(false);
  const labels=copy[locale];
  const options=[right,other];
  if(Array.from(question).reduce((n,x)=>n+x.charCodeAt(0),0)%2) options.reverse();
  const display=(x:string)=>x==="✓"?labels[5]:x==="✗"?labels[6]:x;
  return <fieldset className="reason-check">
    <legend>{labels[0]}</legend>
    <code dir="ltr">{question}</code>
    <div>{options.map(value=><button type="button" key={value} dir="auto" aria-pressed={choice===value}
      onClick={()=>{setChoice(value);setReveal(value===right)}}>{display(value)}</button>)}</div>
    <div aria-live="polite">
      {choice && <strong>{choice===right?labels[1]:labels[2]}</strong>}
      {reveal && <code dir="ltr">{display(right)} · {proof}</code>}
    </div>
    <button type="button" onClick={()=>{setReveal(!reveal);setChoice("")}}>{labels[reveal?4:3]}</button>
  </fieldset>;
}
