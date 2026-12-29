"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "../lib/site";

const labels = {
  tr:["Kullanım","Örnekler","Sorular"],
  en:["How to use","Examples","Questions"],
  de:["Anleitung","Beispiele","Fragen"],
  zh:["用法","示例","问答"],
};
const destinations = ["guide-method","guide-examples","guide-questions"];

// The server sends all chapters and ordinary links. The enhanced view keeps
// existing citations, browser history and links into nested disclosures working.
export function ToolGuideNav({locale}:{locale:Locale}) {
  const ref=useRef<HTMLElement>(null);
  useEffect(()=>{
    const nav=ref.current!;
    const tabs=Array.from(nav.querySelectorAll("a"));
    const panels=destinations.map(id=>document.getElementById(id)!);
    const canReveal="onbeforematch" in document;
    function select(index:number) {
      tabs.forEach((tab,i)=>{
        tab.tabIndex=i===index?0:-1;
        tab.setAttribute("aria-selected", String(i===index));
        if(i===index) panels[i].removeAttribute("hidden");
        else panels[i].setAttribute("hidden", canReveal?"until-found":"");
      });
    }
    function follow() {
      const target=document.getElementById(location.hash.slice(1));
      if(!target)return;
      const index=panels.findIndex(panel=>panel.contains(target));
      if(index<0){
        if (target.id==="how-to") select(0);
        return;
      }
      select(index);
      for(let node:HTMLElement|null=target;node && node!==panels[index];node=node.parentElement)
        if (node instanceof HTMLDetailsElement)node.open=true;
      (target===panels[index]?nav:target).scrollIntoView({block:"start"});
    }
    function search(event:Event) {
      const index=panels.findIndex(panel=>panel===event.currentTarget);
      if(index>=0)select(index);
    }
    function key(event:KeyboardEvent) {
      const index=tabs.indexOf(event.target as HTMLAnchorElement);
      if(index<0 || event.altKey || event.ctrlKey || event.metaKey)return;
      const next=event.key==="ArrowLeft" ? (index+2)%3 : event.key==="ArrowRight" ? (index+1)%3
        : event.key==="Home"?0:event.key==="End"?2:event.key===" "?index:-1;
      if(next<0)return;
      event.preventDefault();
      tabs[next].focus({preventScroll:true});
      tabs[next].click();
    }
    function pick(event:MouseEvent) {
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.defaultPrevented||event.button!==0)return;
      const a=event.target instanceof Element?event.target.closest("a"):null;
      if(!a)return;
      const index=tabs.indexOf(a);
      if(index>=0) {
        event.preventDefault();
        select(index);
        if(!location.hash || panels.some(panel=>panel.contains(document.getElementById(location.hash.slice(1)))) || location.hash==="#how-to")
          history.replaceState(history.state,"",a.hash);
        if(nav.getBoundingClientRect().top<70) nav.scrollIntoView({block:"start"});
      }else if(location.hash && a.getAttribute("href")===location.hash)follow();
    }
    nav.setAttribute("role","tablist");
    tabs.forEach((tab,i)=>{
      tab.setAttribute("role","tab");
      tab.setAttribute("aria-controls",panels[i].id);
      panels[i].setAttribute("role","tabpanel");
      panels[i].setAttribute("aria-labelledby",tab.id);
      panels[i].tabIndex=0;
      panels[i].addEventListener("beforematch",search);
    });
    select(0);
    follow();
    window.addEventListener("hashchange",follow);
    nav.addEventListener("keydown",key);
    document.addEventListener("click",pick);
    return ()=>{
      window.removeEventListener("hashchange",follow);
      nav.removeEventListener("keydown",key);
      document.removeEventListener("click",pick);
      panels.forEach(panel=>panel.removeEventListener("beforematch",search));
    };
  },[]);
  return <nav className="guide-index" ref={ref} aria-label={{tr:"Kılavuz bölümleri",en:"Guide sections",de:"Kapitel",zh:"使用指南目录"}[locale]}>
    {destinations.map((id,i)=><a key={id} id={id+"-link"} href={"#"+id}>
      <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={["M3 5h6q3 0 3 3q0-3 3-3h6v14h-6q-3 0-3 2q0-2-3-2H3zM12 8v12","M8 5h13v11H8zM4 9H3v11h13v-1M11 9h7m-7 3h4","M4 4h16a1 1 0 0 1 1 1v12H9l-5 4v-4H3V5a1 1 0 0 1 1-1ZM8 9h8m-8 4h5"][i]}/>
      </svg>
      {labels[locale][i]}
    </a>)}
  </nav>;
}
