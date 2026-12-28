import type { Locale } from "../lib/site";
import "./PageChapters.css";

const links = {
  home: [
    ["reading", "Gündem", "News", "Aktuell", "动态"],
    ["knowledge-readings-title", "Rehberler", "Guides", "Ratgeber", "指南"],
    ["home-examples", "Örnekler", "Examples", "Beispiele", "示例"],
    ["home-library-title", "Kısayollar", "Shortcuts", "Kurzbefehle", "快捷方式"],
    ["faq", "SSS", "FAQ", "FAQ", "常见问题"],
  ],
  community: [
    ["community-sharing-guide", "Örnek soru", "Sample question", "Beispielfrage", "提问示例"],
    ["community-private-tools", "Özel alan", "Private space", "Privatbereich", "私密空间"],
  ],
  news: [
    ["news-sources", "Kaynak dizini", "Source directory", "Quellen", "来源目录"],
    ["news-method", "Yayın yöntemi", "Editorial process", "Redaktion", "编辑方法"],
  ],
} as const;

export function PageChapters({ locale, page, children }: { locale: Locale; page: keyof typeof links; children?: React.ReactNode }) {
  const column = { tr: 1, en: 2, de: 3, zh: 4 } as const;
  return <nav className="page-chapters" aria-label={{tr:"Bu sayfada",en:"On this page",de:"Auf dieser Seite",zh:"本页导航"}[locale]}>
    {children}
    {links[page].map(entry => <a key={entry[0]} href={"#" + entry[0]}>
      {entry[column[locale]]}
      <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v11m-5-5 5 5 5-5"/></svg>
    </a>)}
  </nav>;
}
