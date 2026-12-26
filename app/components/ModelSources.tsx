import type { Locale } from "../lib/site";

const sources = {
  tr:["Cihazda çalışan modeller ve lisansları","Hızlı mod için model indirmek gerekmez. İsteğe bağlı sohbet, aşağıdaki Apache-2.0 lisanslı Qwen3.5 modellerinin MLC tarafından sıkıştırılmış sürümlerini kullanır. Bağlantılar modelin özgün lisansını ve tarayıcının indirdiği paketi ayrı ayrı gösterir.","Özgün lisans","MLC paketi","Bu paketlerin depolarında ayrı bir lisans dosyası bulunmuyor."],
  en:["On-device models and licensing","Fast mode needs no model download. Optional chat uses MLC conversions of these Apache-2.0 Qwen3.5 models. Compare each original license with the package downloaded by the browser.","Original license","MLC package","These package repositories do not include a separate license file."],
  de:["Lokale Modelle und Lizenzen","Der Schnellmodus braucht keinen Modelldownload. Der optionale Chat verwendet die von MLC komprimierten Fassungen der folgenden Qwen3.5-Modelle unter Apache-2.0. Die Links führen zur jeweiligen Originallizenz und zum Browserpaket.","Originallizenz","MLC-Paket","Für die Pakete ist im jeweiligen Repository keine eigene Lizenzdatei hinterlegt."],
  zh:["本地模型与许可","快速模式无需下载模型。可选对话功能使用由 MLC 量化的 Qwen3.5 模型。下表分别列出了原始模型的 Apache-2.0 许可证和浏览器实际下载的软件包。","原始许可","MLC 包","这些量化模型仓库没有单独的许可证文件。"]
};
export function ModelSources({locale}:{locale:Locale}){
  const [title,description,license,mlc,note]=sources[locale];
  return <details className="container model-sources">
    <summary>{title}</summary>
    <p>{description}</p>
    <ul>{["0.8B","2B","4B"].map(size=>{
      const name="Qwen3.5-"+size;
      return <li key={name}>
        <strong>{name}</strong>
        <a href={"https://huggingface.co/Qwen/"+name+"/blob/main/LICENSE"}>{license} · {size}</a>
        <a href={"https://huggingface.co/mlc-ai/"+name+"-q4f16_1-MLC"}>{mlc} · {size} FP16</a>
        <a href={"https://huggingface.co/mlc-ai/"+name+"-q4f32_1-MLC"}>{mlc} · {size} FP32</a>
      </li>;
    })}</ul>
    <p><a href="https://huggingface.co/unsloth/Qwen3.5-0.8B-GGUF">Qwen3.5 · 0.8B · CPU</a>{" · "}<a href="https://huggingface.co/unsloth/Qwen3.5-2B-GGUF">Qwen3.5 · 2B · CPU</a>{" · "}<a href="https://www.apache.org/licenses/LICENSE-2.0">Apache 2.0</a>{" · "}<a href="/qwen-cpu/WLLAMA-LICENSE.txt">Wllama · MIT</a></p>
    <p>{note}</p>
  </details>;
}
