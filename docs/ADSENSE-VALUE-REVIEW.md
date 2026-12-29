# ByteQuant yayıncı içeriği denetimi

Bu kontrol, yayınlanacak statik dosyaları tarar. Google'ın site değerlendirmesini ve hesap içindeki incelemeyi öngöremez. Buradaki sayısal eşikler ByteQuant'ın kendi regresyon testleridir. Google'ın belirlediği sözcük sayıları olarak yorumlanmamalıdır.

## Aynı taramayı çalıştırma

Depo kökünde bağımlılıklar kurulu olmalıdır. Önce üretim çıktısını güncelleyin. Raporu herkese açık `out` klasörünün dışında tutun.

```sh
npm run build
npm run audit:static
npm run audit:adsense
npm run audit:publisher-surface
npm run audit:adsense-value -- --report=/tmp/bytequant-publisher.html
npm run audit:adsense-value -- --report=/tmp/bytequant-publisher.json
npm test
```

HTML ve JSON aynı taramanın iki ayrı sunumudur. HTML raporu çevrimdışı açılır ve JavaScript gerektirmez. Dili seçtiğinizde uyarı içeren yollar öne gelir. Bir adrese tıklamak canlı siteyi açar.

GitHub Pages iş akışı içerik testini her yayın öncesinde çalıştırır. Bir sorun bulunursa komut başarısız olur. Terminal her kural için dört örnek gösterir. JSON dosyasındaki `pages` dizisi tüm yolları, dil ve sayfa türünü, betik durumunu ve gerekçeleri içerir. `needsReview` benzersiz sorunlu sayfa sayısıdır. Bir sayfa birkaç kurala takılabildiği için kural toplamları farklı olabilir. `inSitemap` sayısı bir arama motorunda dizine eklenmeyi göstermez.

## İnceleme sırası

| Bulgu | Kontrol ve düzeltme |
| --- | --- |
| `excluded-bootstrap`, `duplicate-bootstrap`, `manual-ad`, `publisher-mismatch`, `missing-bootstrap` | HTML içindeki gerçek betik, ön yükleme ve reklam alanını inceleyin. Etkileşimli özel yüzeyleri, eski adresleri, hata ve çevrimdışı sayfalarını hariç tutun. Yeni adres reklam alacaksa yayıncı kapsamını ayrıca değerlendirin. Eksik betik uyarısı mevcut dağıtım ayarını korur. |
| `sitemap-noindex`, `missing-main`, `wrong-language-tag`, `missing-edition`, `untranslated-body` | Adres, dil etiketi, ana içerik ve dört dildeki karşılıkları karşılaştırın. Kayıp bir çeviriyi kaynak dilden kopyalayarak kapatmayın. |
| `navigation-only`, `unfinished-copy`, `ad-incentive` | Yalnızca bağlantı içeren sayfaları, yarım bırakılmış metinleri ve reklam tıklaması isteyen ifadeleri inceleyin. Tıklama taraması örüntü tabanlıdır. Bağlama göre yanlış eşleşme olabilir. |
| `missing-instructions`, `missing-case`, `missing-check`, `guide-structure`, `thin-primary` | Bir okuyucunun girdiyi hazırlayabildiğini, gerçek bir sonucu anlayabildiğini ve hatayı düzeltebildiğini sınayın. Hatalı veya boş örnek ekleyin. Rehberde neden o kararın verildiğini gösterin. |
| `repeated-passage`, `shared-paragraph`, `mostly-shared`, `near-copy` | Eşleşen bölümü ve karşı sayfayı birlikte okuyun. Konuya özgü girdi, değişken, karşılaştırma ve sonucu yazın. Ortak terimler doğal olabilir. Yalnızca başlığı veya eş anlamlı birkaç sözcüğü değiştirmek yeterli değildir. |

## Neler ölçülüyor?

- Fiziksel HTML dosyaları site haritasıyla iki yönde eşleştirilir. Bildirilen bir sayfa yoksa tarama kesilir. Betiğin JavaScript verisi içinde adının geçmesi, gerçek bir ağ isteği sayılmaz.
- Araç ve rehber metinleri her dilin sözcük ayracıyla ölçülür. Menü, işlem alanı, kod örneği, form, ortak yönlendirme, HTML ile gizlenmiş öğeler ve satır içi görünmez metinler içerik ölçümünden çıkarılır. Erişilebilir, açılabilir bir bölümdeki açıklama okurun kullanımına açıktır. Harici CSS ve çalıştırılan JavaScript ayrıca tarayıcıda kontrol edilmelidir.
- Araçta en az üç farklı işlem adımı tek bir anlatım birimi olarak ele alınır. Örnek açıklaması ve sonuç kontrolü bağımsız aranır. Araç için 45 sözcük ve 3 anlamlı metin bloğu, rehber için 90 sözcük ve 5 blok asgari alarm eşikleridir. En az 10 sözcüklük bloklar sayılır. Tekrarlanan metin bir kez sayılır. Bunlar görünür ana metin için daha geniş kapsamlı `audit:publisher-surface` denetimini tamamlar.
- Aynı sayfada en az 12 sözcüklük bir pasajın tekrarı ve iki rehber arasında en az 15 sözcüklük tam paragraf eşleşmesi işaretlenir. Beş sözcüklük diziler her belgede bir kez sayılır. Aynı dil ve tür içinde en az 28 dizi varsa özgün dizilerin oranının %30 altına düşmesi inceleme gerektirir. Tek bir başka sayfayla en az 28 dizi ve %65 eşleşme ayrıca raporlanır. On ikiden çok belgede görülen kalıplar ikili karşılaştırmayı etkilemez. Bu yöntem anlam benzerliğini, dış sitelerden kopyalamayı ya da telif hakkını saptayamaz.

## Yayın öncesi ve sonrası insan kontrolü

1. Her dilde en az bir kısa ve bir uzun aracı dar ve geniş ekranda kullanın. Boş, hatalı ve geçerli girdileri deneyin. Örnekteki sayıları araçta tekrar hesaplayın. Sorulara klavye ve doğrudan bağlantıyla ulaşın.
2. Eski bir adresi açıp ağ isteğini başlatan belgeyi kontrol edin. Otomatik yönlendirme sonrasında çalışan asıl sayfa ayrı bir belgedir. Özel sayfalara geri dönüldüğünde eski reklam betiği çalışmaya devam etmemelidir.
3. Üretimde `npm run audit:ads-live` ile ads.txt kaydını ve yönlendirmeleri inceleyin. Google'ın son tarama zamanını sadece hesap üzerinden doğrulayabilirsiniz.
4. AdSense sahibinin, Politika Merkezi ile otomatik reklam önizlemesini kontrol etmesi gerekir. Çalıştırma, indirme ve sekme düğmelerinin reklamlarla karışmadığından emin olun. Gerçek reklamlara test amacıyla tıklamayın.
5. Geçerli olduğu bölgelerde Google sertifikalı CMP ve gerekli izin sinyallerini doğrulayın. Yerel araç tercihleri ayrı bir işlevdir. Yayıncının içerik haklarını, kaynak güncelliğini ve örneğin doğruluğunu editör kontrol etmelidir.

## Google kaynakları

- [Yayıncı içeriği bulunmayan veya düşük değerli ekranlar](https://support.google.com/publisherpolicies/answer/11112688?hl=tr)
- [Kopyalanmış içerik ve katma değer](https://support.google.com/publisherpolicies/answer/11190248?hl=tr)
- [Reklam yerleşimi ve yanlışlıkla tıklama](https://support.google.com/adsense/answer/1346295?hl=tr)
- [İzin yönetimi platformu gereksinimleri](https://support.google.com/adsense/answer/13554116?hl=tr)
- [ByteQuant hesap ve yayın kontrol listesi](ADSENSE-REVIEW-CHECKLIST.md)
