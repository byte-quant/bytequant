"use client";

import { createElement, createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Locale } from "../lib/site";
import { isAuthorizedByteQuantHostname } from "../lib/brand-integrity";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type InstallState = "accepted" | "checking" | "ready" | "installed" | "manual" | "error";
type Platform = "ios" | "android" | "desktop";

const copy = {
  tr: { kicker: "BYTEQUANT UYGULAMASI", title: "ByteQuant’ı telefonunuza veya bilgisayarınıza ekleyin", body: "Ana sayfayı ve akış düzenleyicisini ilk hazırlıktan sonra çevrimdışı açabilirsin. Yeni araçlar ve web araştırması için internet gerekir.", install: "Uygulamayı yükle", options: "Kurulum seçenekleri", installed: "Uygulama yüklü", checking: "Kurulum desteği kontrol ediliyor…", ready: "Tarayıcınız doğrudan kuruluma hazır.", manual: "Kurulum adımlarını göster", manualStatus: "Doğrudan kurulum istemi görünmüyorsa tarayıcınıza uygun adımları açın.", failed: "Tarayıcı kurulum penceresini açamadı. Aşağıdaki güvenli adımları kullanın.", guideTitle: "ByteQuant nasıl yüklenir?", guideIntro: "Bu işlem bir APK indirmez. Yalnızca tarayıcınızın yerleşik web uygulaması özelliğini kullanır.", ios: ["Safari’de ByteQuant’ı açın.", "Paylaş düğmesine dokunun.", "Ana Ekrana Ekle’yi seçip onaylayın."], android: ["Güncel Chrome veya Edge’de ByteQuant’ı açın.", "Sağ üstteki tarayıcı menüsünü açın.", "Uygulamayı yükle veya Ana ekrana ekle’yi seçin."], desktop: ["ByteQuant’ı Chrome veya Edge’de açın.", "Adres çubuğundaki yükle simgesini ya da tarayıcı menüsünü açın.", "ByteQuant’ı yükle seçeneğini onaylayın."], close: "Kapat", privacy: "Girdi ve çıktılarınız bu kurulum sırasında gönderilmez veya PWA önbelleğine yazılmaz." },
  en: { kicker: "BYTEQUANT APP", title: "Add ByteQuant to your phone or computer", body: "After setup you can open Home and the flow editor offline. New tools and web research need a connection.", install: "Install app", options: "Install options", installed: "App installed", checking: "Checking install support…", ready: "Your browser is ready for direct installation.", manual: "Show install steps", manualStatus: "If no direct install prompt appears, open the steps for your browser.", failed: "The browser could not open its install prompt. Use the safe steps below.", guideTitle: "How to install ByteQuant", guideIntro: "This does not download an APK. It only uses your browser’s built-in web-app feature.", ios: ["Open ByteQuant in Safari.", "Tap the Share button.", "Choose Add to Home Screen and confirm."], android: ["Open ByteQuant in an up-to-date Chrome or Edge.", "Open the browser menu in the top-right corner.", "Choose Install app or Add to Home screen."], desktop: ["Open ByteQuant in Chrome or Edge.", "Use the install icon in the address bar or open the browser menu.", "Confirm Install ByteQuant."], close: "Close", privacy: "Your inputs and outputs are not sent or written to the PWA cache during installation." },
  de: { kicker: "BYTEQUANT APP", title: "ByteQuant auf Smartphone oder Computer installieren", body: "Nach der Einrichtung kannst du Startseite und Ablaufeditor offline öffnen. Neue Werkzeuge und Websuche brauchen Internet.", install: "App installieren", options: "Installationsoptionen", installed: "App installiert", checking: "Installationsunterstützung wird geprüft…", ready: "Ihr Browser ist zur direkten Installation bereit.", manual: "Installationsschritte anzeigen", manualStatus: "Falls kein direkter Dialog erscheint, öffnen Sie die Schritte für Ihren Browser.", failed: "Der Browser konnte den Installationsdialog nicht öffnen. Nutzen Sie die sicheren Schritte unten.", guideTitle: "ByteQuant installieren", guideIntro: "Dabei wird keine APK heruntergeladen. Es wird nur die integrierte Web-App-Funktion des Browsers verwendet.", ios: ["ByteQuant in Safari öffnen.", "Auf Teilen tippen.", "Zum Home-Bildschirm wählen und bestätigen."], android: ["ByteQuant in einem aktuellen Chrome oder Edge öffnen.", "Das Browsermenü oben rechts öffnen.", "App installieren oder Zum Startbildschirm wählen."], desktop: ["ByteQuant in Chrome oder Edge öffnen.", "Das Installationssymbol in der Adressleiste oder das Browsermenü öffnen.", "ByteQuant installieren bestätigen."], close: "Schließen", privacy: "Ihre Ein- und Ausgaben werden bei der Installation weder gesendet noch im PWA-Cache gespeichert." },
  zh: { kicker: "BYTEQUANT 应用", title: "将 ByteQuant 添加到手机或电脑", body: "首次准备完成后可离线打开首页和流程编辑器。新工具与网络研究需要联网。", install: "安装应用", options: "安装选项", installed: "应用已安装", checking: "正在检查安装支持…", ready: "浏览器已准备好直接安装。", manual: "查看安装步骤", manualStatus: "如果没有出现直接安装提示，请打开适合当前浏览器的步骤。", failed: "浏览器无法打开安装提示，请使用下方的安全步骤。", guideTitle: "如何安装 ByteQuant", guideIntro: "此过程不会下载 APK，只使用浏览器内置的 Web 应用功能。", ios: ["在 Safari 中打开 ByteQuant。", "点击分享按钮。", "选择添加到主屏幕并确认。"], android: ["在最新版 Chrome 或 Edge 中打开 ByteQuant。", "打开右上角的浏览器菜单。", "选择安装应用或添加到主屏幕。"], desktop: ["在 Chrome 或 Edge 中打开 ByteQuant。", "点击地址栏的安装图标或打开浏览器菜单。", "确认安装 ByteQuant。"], close: "关闭", privacy: "安装过程中，您的输入和输出不会被发送或写入 PWA 缓存。" },
} as const;

type PwaContextValue = {
  state: InstallState;
  install: (locale: Locale) => Promise<void>;
};

const PwaContext = createContext<PwaContextValue | null>(null);

function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const [waiting,setWaiting]=useState<ServiceWorker>();
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [state, setState] = useState<InstallState>("checking");
  const [guideLocale, setGuideLocale] = useState<Locale | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pending = useRef(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone), (display-mode: minimal-ui)").matches || ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const stateFrame = requestAnimationFrame(() => setState(current => current === "checking" ? (standalone ? "installed" : "manual") : current));
    const beforeInstall = (event: Event) => {
      event.preventDefault();
      // A browser-generated prompt is authoritative. Do not reject it based on
      // user-agent version guesses: that was the source of false Android blocks.
      if (standalone) return;
      delete (window as Window & {__bqPrompt?:InstallPromptEvent}).__bqPrompt;
      setPrompt(event as InstallPromptEvent);
      setState("ready");
    };
    const appInstalled = () => { setGuideLocale(null); setPrompt(null); setState("installed"); };
    window.addEventListener("beforeinstallprompt", beforeInstall);
    window.addEventListener("appinstalled", appInstalled);
    const early=window as Window & {__bqPrompt?:InstallPromptEvent};
    if(early.__bqPrompt)beforeInstall(early.__bqPrompt);
    delete early.__bqPrompt;
    let disposed=false;
    let registration:ServiceWorkerRegistration|undefined;
    let candidate:ServiceWorker|null=null;
    function inspect(){
      if(!disposed && registration?.active && registration.waiting)setWaiting(registration.waiting);
    }
    function observe(){
      candidate?.removeEventListener("statechange",inspect);
      candidate=registration?.installing??null;
      candidate?.addEventListener("statechange",inspect);
      inspect();
    }

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production" && isAuthorizedByteQuantHostname(location.hostname)) {
      // Use the same release as the page chunks. A CDN can keep /sw.js for
      // hours even when the browser revalidates its service worker.
      const release = process.env.NEXT_DEPLOYMENT_ID || "shell-v15";
      const register = () => navigator.serviceWorker
        .register("/sw.js?dpl=" + encodeURIComponent(release), { scope: "/", updateViaCache: "none" })
        .then(reg=>{
          if(disposed)return;
          registration=reg;
          reg.addEventListener("updatefound",observe);
          observe();
        })
        .catch(() => { /* The browser may still offer manual installation. */ });
      if (document.readyState === "complete") void register();
      else window.addEventListener("load", register, { once: true });
      return () => {
        cancelAnimationFrame(stateFrame);
        window.removeEventListener("beforeinstallprompt", beforeInstall);
        window.removeEventListener("appinstalled", appInstalled);
        disposed=true;
        registration?.removeEventListener("updatefound",observe);
        candidate?.removeEventListener("statechange",inspect);
        window.removeEventListener("load", register);
      };
    }
    return () => {
      cancelAnimationFrame(stateFrame);
      window.removeEventListener("beforeinstallprompt", beforeInstall);
      window.removeEventListener("appinstalled", appInstalled);
    };
  }, []);

  useEffect(() => {
    if (!guideLocale) return;
    const returnTarget = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    // SiteHeader closes the menu as soon as focus enters the modal.
    const menu = returnTarget?.closest<HTMLDetailsElement>('details[name="site-menu"]');
    const dialog = dialogRef.current;
    dialog?.showModal();
    const focusFrame = requestAnimationFrame(() => closeButtonRef.current?.focus());
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGuideLocale(null);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", closeOnEscape);
      dialog?.close();
      const trigger = menu && !menu.open ? menu.querySelector("summary") : returnTarget;
      trigger?.focus({ preventScroll: true });
    };
  }, [guideLocale]);

  async function install(locale: Locale) {
    if (state === "installed" || state === "accepted" || pending.current) return;
    if (!prompt) { setGuideLocale(locale); return; }
    try {
      pending.current = true;
      await prompt.prompt();
      const choice = await prompt.userChoice;
      setState(current => current === "installed" ? current : choice.outcome === "accepted" ? "accepted" : "manual");
    } catch {
      setState("error");
      setGuideLocale(locale);
    } finally {
      pending.current = false;
      setPrompt(null);
    }
  }

  const value: PwaContextValue = { state, install };
  const labels = guideLocale ? copy[guideLocale] : null;
  const steps = labels ? labels[typeof navigator === "undefined" ? "desktop" : detectPlatform()] : [];
  return <PwaContext.Provider value={value}>
    {children}
    {waiting && <UpdateNotice worker={waiting} dismiss={()=>setWaiting(undefined)} />}
    {labels && <dialog ref={dialogRef} className="pwa-guide-overlay" aria-labelledby="pwa-guide-title" aria-describedby="pwa-guide-description" onCancel={() => setGuideLocale(null)} onMouseDown={(event) => { if (event.target === event.currentTarget) setGuideLocale(null); }}>
      <section className="pwa-guide-dialog">
        <header><div><span>{labels.kicker}</span><h2 id="pwa-guide-title">{labels.guideTitle}</h2></div><button ref={closeButtonRef} data-pwa-close type="button" onClick={() => setGuideLocale(null)} aria-label={labels.close}>×</button></header>
        <p id="pwa-guide-description">{state === "error" ? labels.failed : labels.guideIntro}</p>
        <ol>{steps.map((step, index) => <li key={step}><span>{index + 1}</span><strong>{step}</strong></li>)}</ol>
        <div className="pwa-guide-privacy"><span aria-hidden="true">✓</span><p>{labels.privacy}</p></div>
        <button type="button" className="primary-button" onClick={() => setGuideLocale(null)}>{labels.close}</button>
      </section>
    </dialog>}
  </PwaContext.Provider>;
}

function usePwa() {
  const context = useContext(PwaContext);
  if (!context) throw new Error("PwaInstall must be rendered inside PwaProvider");
  return context;
}

export function PwaInstall({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const labels = copy[locale];
  const { state, install } = usePwa();
  const installed = state === "installed";
  const accepted = state === "accepted";
  const actionLabel = accepted ? ({tr:"Kurulum isteği kabul edildi",en:"Install request accepted",de:"Installation angefordert",zh:"已接受安装请求"})[locale] : installed ? labels.installed : state === "ready" ? labels.install : labels.options;
  if (compact) return <button type="button" className="install-trigger" data-pwa-state={state} aria-label={actionLabel} title={actionLabel} onClick={() => void install(locale)} disabled={installed || accepted}><span aria-hidden="true">{installed ? "✓" : "⇩"}</span><b>{actionLabel}</b></button>;
  const nativeInstall=state==="manual" && typeof window!=="undefined" && "HTMLInstallElement" in window &&
    document.createElement("install").constructor===window.HTMLInstallElement;
  const status = state === "checking" ? labels.checking : state === "ready" ? labels.ready : state === "error" ? labels.failed : state === "installed" ? labels.installed : labels.manualStatus;
  return <section className="app-install-card" aria-labelledby={"install-" + locale} data-pwa-state={state} data-pwa-install-mode={state === "ready" ? "native" : "guide"}>
    <div><span aria-hidden="true">BQ</span><h3 id={"install-" + locale}>{installed ? labels.installed : labels.title}</h3></div>
    <p>{labels.body}</p>
    <span id={"install-status-" + locale} role="status" className="sr-only">{accepted ? actionLabel : status}</span>
    {nativeInstall && createElement("install",{"aria-label":labels.install})}
    {!installed && <button type="button" onClick={() => void install(locale)} disabled={accepted} aria-describedby={"install-status-" + locale}>{nativeInstall?labels.manual:actionLabel} <span aria-hidden="true">↓</span></button>}
  </section>;
}

const releaseCopy={
  tr:["Güncelleme hazır","Önce çalışmalarını kaydet. Bu pencere yenilenecek.","Şimdi güncelle","Sonra","Diğer ByteQuant pencerelerini kapatıp tekrar dene.","Uygulanıyor…"],
  en:["Update available","Save your work first. This window will reload.","Update now","Later","Close other ByteQuant windows and try again.","Updating…"],
  de:["Update verfügbar","Speichere zuerst deine Arbeit. Dieses Fenster wird neu geladen.","Jetzt aktualisieren","Später","Schließe andere ByteQuant-Fenster und versuche es erneut.","Aktualisierung…"],
  zh:["有新版本","请先保存工作。当前窗口将重新加载。","立即更新","稍后","请先关闭其他 ByteQuant 窗口，然后重试。","正在更新…"],
};

function UpdateNotice({worker,dismiss}:{worker:ServiceWorker;dismiss:()=>void}){
  const [phase,setPhase]=useState<"ready"|"applying"|"retry">("ready");
  const lang=document.documentElement.lang.split("-")[0];
  const l=releaseCopy[lang as Locale]??releaseCopy.en;
  const stop=useRef<()=>void>(()=>{});
  useEffect(()=>()=>stop.current(),[]);
  function apply(){
    const channel=new MessageChannel();
    setPhase("applying");
    function changed(){
      if(navigator.serviceWorker.controller!==worker)return;
      stop.current();
      location.reload();
    }
    function retry(){stop.current();setPhase("retry");}
    const timer=setTimeout(retry,10000);
    stop.current=()=>{
      clearTimeout(timer);
      channel.port1.close();
      navigator.serviceWorker.removeEventListener("controllerchange",changed);
    };
    navigator.serviceWorker.addEventListener("controllerchange",changed);
    channel.port1.onmessage=event=>event.data==="ok"?changed():retry();
    try{worker.postMessage("activate-update",[channel.port2]);}catch{retry();}
  }
  return <aside className="pwa-update" aria-label={l[0]}>
    <div role="status"><strong>{l[0]}</strong><p>{l[phase==="retry"?4:1]}</p></div>
    <div><button type="button" disabled={phase==="applying"} onClick={dismiss}>{l[3]}</button>
      <button type="button" disabled={phase==="applying"} onClick={apply}>{l[phase==="applying"?5:2]}</button></div>
  </aside>;
}

export function HomeInstall({locale}:{locale:Locale}){
  const {state,install}=usePwa();
  if(state==="installed"||state==="accepted")return null;
  return <button className="home-install" type="button" onClick={()=>void install(locale)}>
    <span aria-hidden="true">↓</span>{copy[locale].install}
  </button>;
}
