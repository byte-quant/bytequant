import type { Locale } from "../lib/site";

export function ToolFollowup({locale,slug,output,submit}:{
  locale:Locale;slug:string;output:string;submit:(prompt:string)=>Promise<void>;
}){
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const count=l("Bu sonuçtaki kelimeleri say","Count words in this","Jetzt Wörter zählen","把结果统计字数");
  let prompts:string[]=[];
  if(slug==="json-bicimlendirici"&&output.includes("\n")){
    prompts=[l("Bunu JSON olarak küçült","Now minify JSON","Jetzt JSON minimieren","把结果压缩JSON")];
  }else if(slug==="metin-temizleyici"||slug==="satir-siralayici-tekillestirici"){
    prompts=[count,l("Bunu büyük harfe çevir","Uppercase this","Jetzt Großbuchstaben","把结果转大写")];
  }else if(slug==="buyuk-kucuk-harf-donusturucu")prompts=[count];
  if(!prompts.length)return null;
  return <div className="agent-result-next">
    {prompts.map(prompt=><button type="button" key={prompt} onClick={()=>void submit(prompt)}>{prompt}</button>)}
  </div>;
}
