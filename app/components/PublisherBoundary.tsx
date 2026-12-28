"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { adFreeRoute } from "../lib/publisher-routes";

// A publisher script already executed in an SPA cannot be unloaded safely.
// Cross the publisher boundary with a fresh document, including on history navigation.
export function PublisherBoundary({children}:{children:ReactNode}) {
  const path=usePathname();
  const adFree=adFreeRoute(path);
  const [initial]=useState(adFree);
  useEffect(()=>{
    if(initial!==adFree){
      window.location.reload();
      return;
    }
    const navigate=(event:MouseEvent)=>{
      if(event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link=event.target instanceof Element?event.target.closest("a[href]"):null;
      if(!(link instanceof HTMLAnchorElement) || link.hasAttribute("download") || (link.target && link.target!=="_self")) return;
      const url=new URL(link.href);
      if(url.origin!==window.location.origin || adFreeRoute(url.pathname)===adFree) return;
      event.preventDefault();
      window.location.assign(url.href);
    };
    document.addEventListener("click",navigate,true);
    return ()=>document.removeEventListener("click",navigate,true);
  },[adFree,initial]);
  return adFree || initial!==adFree?null:children;
}
