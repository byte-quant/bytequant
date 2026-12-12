import { fold } from "./search-text";
import { reviewCommunityText } from "./community-safety";

type Post = { title: string; body: string; group: string; kind: string };

export function matchesPost(post: Post, author: string, query: string, group: string, kind: string) {
  if ((group && post.group !== group) || (kind && post.kind !== kind)) return false;
  const search = fold(query).trim();
  if (!search) return true;
  const corpus = fold([post.title,post.body,post.group,author].join(" "));
  return search.split(/\s+/u).every(token => corpus.includes(token.replace(/^#/u,"")));
}

export function draftIssue({ title, body, group }: Omit<Post,"kind">) {
  const issues = reviewCommunityText([title, body, group].join("\n"));
  if (issues.some(issue => ["privateKey","credential","email","identity"].includes(issue))) return "private";
  if (issues.includes("external")) return "link";
  if (issues.length) return "restricted";
  if (title.trim().length < 3 || body.trim().length < 10) return "short";
  return null;
}

export const draftFeedback = {
  private: {tr:"Kişisel bilgi veya erişim bilgisi olabilir. Örnek değerlerle değiştirin.",en:"Possible personal data or credentials. Replace them with fictional values.",de:"Mögliche persönliche Daten oder Zugangsdaten durch Beispieldaten ersetzen.",zh:"可能含有个人或登录信息，请用虚构值替换。"},
  link: {tr:"Metindeki dış bağlantıyı kaldırın. Gündem kaynaklarını alıntı düğmesinden ekleyin.",en:"Remove external links from the text. Use Quote in Updates to cite a source.",de:"Externe Links entfernen. Quellen über die Zitierfunktion in Aktuell hinzufügen.",zh:"请删除正文中的外链，在动态中用引用按钮添加来源。"},
  restricted: {tr:"İçeriği ve tekrarları topluluk kurallarına göre kontrol edin.",en:"Review the content and repetitions against community rules.",de:"Inhalt und Wiederholungen anhand der Regeln prüfen.",zh:"请按社区规范检查内容及重复文本。"},
  short: {tr:"En az 3 karakterlik başlık ve 10 karakterlik açıklama girin.",en:"Use at least 3 characters for the title and 10 for the body.",de:"Mindestens 3 Zeichen im Titel und 10 im Beitrag eingeben.",zh:"标题至少 3 个字符，正文至少 10 个字符。"},
};
