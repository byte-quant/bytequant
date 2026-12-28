"use client";

import type { ReactNode } from "react";
import { AGENT_VERSION } from "../lib/agent-session";
import { siteLink } from "../lib/agent-shortcuts";
import { locales, type Locale } from "../lib/site";
import { AgentIcon } from "./AgentIcon";
import { BrandLogo } from "./BrandLogo";
import { LineIcon } from "./LineIcon";
import { SiteHeader } from "./SiteHeader";
import { ThemeToggle } from "./ThemeToggle";

const languages = { tr:"Türkçe", en:"English", de:"Deutsch", zh:"简体中文" };

export function AgentAppBar({locale,rail,model,settingsLabel,settings,newChat,newLabel}:{
  locale:Locale; rail:ReactNode; model:string; settingsLabel:string; settings:()=>void; newChat:()=>void; newLabel:string;
}){
  const l=(tr:string,en:string,de:string,zh:string)=>({tr,en,de,zh})[locale];
  const site=l("Site menüsü","Site menu","Seitenmenü","网站菜单");
  const lang=l("Dil","Language","Sprache","语言");
  const destinations=[
    ["home","home",l("Ana sayfa","Home","Startseite","首页")],
    ["tools","tools",l("Araçlar","Tools","Werkzeuge","工具")],
    ["workstation","flow",l("İş akışları","Workflows","Abläufe","工作流")],
    ["community","chat",l("Topluluk","Community","Community","社区")],
    ["news","news",l("Gündem","News","Aktuell","动态")],
    ["blog","book",l("Rehberler","Guides","Ratgeber","指南")],
  ] as const;
  // Native navigation also fires the unsaved design guard on locale changes.
  const sections=<div className="mobile-menu-product-grid">
    {destinations.map(([key,icon,title])=><a key={key} href={siteLink(locale,key)}><LineIcon name={icon}/>{title}</a>)}
  </div>;
  const choices=<nav className="ai-locales" aria-label={lang}>
    {locales.map(code=><a key={code} href={siteLink(code,"agent")} hrefLang={code} lang={code}
      aria-current={locale===code?"page":undefined}>{languages[code]}</a>)}
  </nav>;

  return <SiteHeader>
    <div className="studio-bar">
      <details className="ai-compact" name="site-menu">
        <summary aria-label={l("Menü","Menu","Menü","菜单")}><AgentIcon name="menu"/></summary>
        <div className="ai-dropdown" onClick={event=>{
          if(event.target instanceof Element && event.target.closest(".agent-rail :is(a,button)")){
            const details=event.currentTarget.closest("details");
            if(details) details.open=false;
          }
        }}>
          {rail}
          <div className="ai-site-links"><strong>{site}</strong>{sections}</div>
          <div className="ai-pref"><strong>{lang}</strong><ThemeToggle locale={locale}/></div>{choices}
        </div>
      </details>
      <a href={siteLink(locale,"home")} className="ai-brand" aria-label={"ByteQuant · "+destinations[0][2]}>
        <BrandLogo/><h1>ByteQuant <span>AI</span></h1>
      </a>
      <button type="button" className="model-shortcut" onClick={settings} title={settingsLabel} aria-label={model+" · "+settingsLabel}><span>{model}</span><AgentIcon name="down"/></button>
      <span className="agent-version">{AGENT_VERSION.split(" ").at(-1)}</span>
      <div className="ai-nav">
        <details className="ai-site-links" name="site-menu">
          <summary><LineIcon name="tools"/>{site}</summary>
          <div className="ai-dropdown">{sections}</div>
        </details>
        <details name="site-menu">
          <summary aria-label={lang}><span>{locale.toUpperCase()}</span><AgentIcon name="down"/></summary>
          <div className="ai-dropdown">{choices}</div>
        </details>
        <ThemeToggle locale={locale}/>
      </div>
      <button type="button" className="ai-compact" aria-label={newLabel} onClick={newChat}><AgentIcon name="new"/></button>
    </div>
  </SiteHeader>;
}
