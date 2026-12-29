import { DeviceData } from "./DeviceData";
import { pathFor, type Locale } from "../lib/site";

const choices = {
  privacy:{
    tr:["Bir dosyayı kullandıktan sonra","Dosyayı kapattığınızda indirdiğiniz kopya silinmez. Paylaşılan cihazda İndirilenler klasörünü, panoyu ve varsa İş İstasyonu’na kaydettiğiniz kopyayı ayrı ayrı kontrol edin."],
    en:["After using a file","Closing the tab leaves downloads in place. On a shared device, check the Downloads folder, clipboard and any copy you explicitly saved in the Workstation."],
    de:["Nach der Dateibearbeitung","Downloads bleiben nach dem Schließen des Tabs erhalten. Prüfe auf geteilten Geräten den Downloadordner, die Zwischenablage und gespeicherte Kopien im Arbeitsbereich."],
    zh:["处理文件之后","关闭标签页不会删除下载的文件。在共用设备上，请分别检查下载目录、剪贴板和手动保存在工作站中的副本。"]
  },
  cookies:{
    tr:["Hangi ayar neyi değiştirir?","Site verilerini tarayıcıdan silmek yerel tercihlerinizi ve kayıtlarınızı kaldırabilir. Google hesabınızdaki reklam tercihleri ayrı yönetilir. Önemli çalışmalarınızı önce dışa aktarın."],
    en:["Which settings change what?","Clearing site data can erase local preferences and saved work. Export important work first. Google account ad preferences are managed separately."],
    de:["Welche Einstellung gilt wo?","Das Löschen von Websitedaten kann lokale Einstellungen und Arbeiten entfernen. Exportiere wichtige Daten vorher. Die Werbeeinstellungen des Google-Kontos bleiben davon getrennt."],
    zh:["哪些设置会受到影响？","清除网站数据可能删除本地偏好和已保存的内容。请先导出重要工作。Google 账号中的广告偏好需要单独管理。"]
  },
  faq:{
    tr:["Araç cihazımda çalışıyorsa neden ağ trafiği görüyorum?","Sayfa dosyaları, reklam etiketi ve seçerseniz yerel yapay zekâ modelinin indirilmesi ağ bağlantısı kullanır. Bir ağ isteğinin varlığı tek başına düzenlediğiniz dosyanın yüklendiğini göstermez."],
    en:["Why is there network traffic during local processing?","Page assets, the advertising tag and optional AI model downloads use the network. A network request alone does not show that the file you are editing was uploaded."],
    de:["Warum gibt es bei lokaler Verarbeitung Netzwerkverkehr?","Seiteninhalte, Werbeskript und der optionale Modelldownload benötigen Netzwerkzugriff. Eine Anfrage allein belegt keinen Upload der bearbeiteten Datei."],
    zh:["为什么本地处理也会有网络流量？","页面资源、广告脚本及可选的模型下载会使用网络。仅凭网络请求无法判断正在编辑的文件是否已上传。"]
  }
};
export function PrivacyChoices({page,locale}:{page:string;locale:Locale}) {
  if(page!=="privacy" && page!=="cookies" && page!=="faq") return null;
  const [heading,body]=choices[page][locale];
  return <><aside className="container narrow-container task-reading"><h2>{heading}</h2><p>{body}</p>
    <div className="desk-links"><a href={pathFor(locale,page==="privacy"?"cookies":"privacy") + "/"}>{(page==="privacy"?{tr:"Çerezler",en:"Cookies",de:"Cookies",zh:"Cookie"}:{tr:"Gizlilik",en:"Privacy",de:"Datenschutz",zh:"隐私"})[locale]}</a>
    <a href="https://myadcenter.google.com/">{{tr:"Google reklam ayarları",en:"Google ad settings",de:"Google-Werbeeinstellungen",zh:"Google 广告设置"}[locale]} ↗</a></div>
  </aside>{page !== "faq" && <DeviceData locale={locale}/>}</>;
}
