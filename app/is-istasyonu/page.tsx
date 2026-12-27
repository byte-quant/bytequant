import type { Metadata } from "next";
import { WorkstationPage } from "../components/WorkstationPage";
import { localizedAlternates, localizedSocialMetadata, pathFor } from "../lib/site";
const title = "Görsel İş Akışı Oluşturucu · İş İstasyonu";
const description = "Örnek verilerle bir CSV tablosunu incele, e-posta adreslerini maskele ve JSON’a dönüştür. Ücretsiz görsel akışlarda adımları seç ve ilerlemeni cihazında sakla.";
export const metadata: Metadata = { title, description, alternates: localizedAlternates("tr", pathFor("tr", "workstation"), pathFor("en", "workstation")), ...localizedSocialMetadata("tr", title, description, pathFor("tr", "workstation")) };
export default function Page() { return <WorkstationPage locale="tr" />; }
