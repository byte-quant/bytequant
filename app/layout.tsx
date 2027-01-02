import { PublisherBoundary } from "./components/PublisherBoundary";
import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import "./reading-surfaces.css";
import { PwaProvider } from "./components/PwaInstall";
import { DomainGuard } from "./components/DomainGuard";
import { BYTEQUANT_BUILD_SIGNATURE, BYTEQUANT_CANONICAL_ORIGIN } from "./lib/brand-integrity";

const defaultTitle = "ByteQuant · Teknoloji rehberleri ve ücretsiz tarayıcı araçları";
const defaultDescription = "Kaynaklı teknoloji gündemini takip et, uygulamalı rehberlerle öğren. PDF, görsel ve tablo işlemlerini ücretsiz araçlarla tarayıcında yap.";

export const metadata: Metadata = {
  referrer: "strict-origin-when-cross-origin",
  metadataBase: new URL("https://bytequant.org"),
  title: { default: defaultTitle, template: "ByteQuant · %s" },
  description: defaultDescription,
  applicationName: "ByteQuant",
  authors: [{ name: "ByteQuant Editorial", url: "https://bytequant.org/hakkimizda/" }],
  creator: "ByteQuant",
  publisher: "ByteQuant",
  alternates: { canonical: BYTEQUANT_CANONICAL_ORIGIN },
  other: { "bytequant:canonical-origin": BYTEQUANT_CANONICAL_ORIGIN, "bytequant:build-signature": BYTEQUANT_BUILD_SIGNATURE, "google-adsense-account": "ca-pub-4158794981134847" },
  formatDetection: { email: false, address: false, telephone: false },
  openGraph: { type: "website", siteName: "ByteQuant", locale: "tr_TR", alternateLocale: ["en_US", "de_DE", "zh_CN"], url: "https://bytequant.org", title: defaultTitle, description: defaultDescription, images: [{ url: "/og.png", width: 1200, height: 630, alt: "ByteQuant Yerel İş İstasyonu: JSON doğrulama, hassas veri maskeleme ve CSV hazırlama akışı" }] },
  twitter: { card: "summary_large_image", title: defaultTitle, description: defaultDescription, images: ["/og.png"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  icons: { icon: [{ url: "/favicon.png", type: "image/png", sizes: "512x512" }], shortcut: "/favicon.png", apple: [{ url: "/pwa/apple.png", sizes: "180x180", type: "image/png" }] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" suppressHydrationWarning data-scroll-behavior="smooth" data-bytequant-origin={BYTEQUANT_CANONICAL_ORIGIN}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline' https://*.googlesyndication.com https://*.googleadservices.com https://*.doubleclick.net https://*.adtrafficquality.google https://fundingchoicesmessages.google.com; script-src-attr 'none'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.googlesyndication.com https://*.googleusercontent.com https://*.doubleclick.net https://*.adtrafficquality.google; font-src 'self'; connect-src 'self' https://tr.wikipedia.org https://en.wikipedia.org https://de.wikipedia.org https://zh.wikipedia.org https://api.crossref.org https://www.wikidata.org https://openlibrary.org https://www.ebi.ac.uk https://api.stackexchange.com https://api.frankfurter.dev https://api.met.no https://api.openalex.org https://api.worldbank.org https://registry.npmjs.org https://earthquake.usgs.gov wss: https://*.googlesyndication.com https://*.googleadservices.com https://*.doubleclick.net https://*.adtrafficquality.google https://fundingchoicesmessages.google.com https://huggingface.co https://cdn-lfs.hf.co https://cas-bridge.xethub.hf.co https://raw.githubusercontent.com; frame-src https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.adtrafficquality.google; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; manifest-src 'self'; upgrade-insecure-requests" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.lang=location.pathname.startsWith('/en/')||location.pathname==='/en'?'en':location.pathname.startsWith('/de/')||location.pathname==='/de'?'de':location.pathname.startsWith('/zh/')||location.pathname==='/zh'?'zh-CN':'tr'" }} />
        <meta name="theme-color" content="#f5f7fb" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__bqPrompt=e},{once:true})" }} />
        <meta name="bytequant:canonical-origin" content={BYTEQUANT_CANONICAL_ORIGIN} />
        <meta name="bytequant:build-signature" content={BYTEQUANT_BUILD_SIGNATURE} />
        <meta name="google-adsense-account" content="ca-pub-4158794981134847" />
      </head>
      <body data-bytequant-origin={BYTEQUANT_CANONICAL_ORIGIN} data-bytequant-signature={BYTEQUANT_BUILD_SIGNATURE}>
        <PublisherBoundary>
          <Script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4158794981134847" crossOrigin="anonymous" strategy="afterInteractive" />
        </PublisherBoundary>
        <DomainGuard />
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
