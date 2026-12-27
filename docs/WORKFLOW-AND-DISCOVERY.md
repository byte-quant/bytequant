# Ana sayfadan tamamlanmış bir iş akışına

27 Aralık 2026 · Türkçe, İngilizce, Almanca ve Çince

## Kullanıcının verdiği kararlar

1. Ana sayfada tek bir dosya işlemi için arama ve doğrudan araç bağlantıları var. Birkaç aracı birleştirecek kullanıcı, örnek CSV üzerinde neler yapabileceğini editörü açmadan görebiliyor.
2. İş Akışı sayfasında kayıtlı projeyi değiştirmeden önce inceleme, maskeleme ve dönüşüm sonuçları okunabiliyor. Yeni projede kurmaca verilerle veya boş tabloyla başlanabiliyor. Her adım kullanıcının seçimiyle yürütülüyor.
3. CSV incelemesi bir rapor üretir. Kullanıcı tabloyu aktarmayı seçerse maskeleyiciye doğrudan CSV gider. Raporu isteyen kullanıcı onu ayrıca kaydedebilir. Aktarılacak alanları önce kendisi denetler. E-posta maskeleme, kalan alanların kişiyi tanımlamayacağını garanti etmez.
4. Her araçta sonucun yorumu ve kontrol örneği okunabilir kalır. Alıştırma sorusu, ayrıntılı karşılaştırma ve bir sonraki araca aktarım gerektiğinde açılır. Doğrudan soru veya cevap bağlantısı üstündeki kapalı bölümü de açar.
5. Başlangıç sayfasına geri dönmek için site menüsünden ya da alt bilgiden kurulum seçilebilir. Tarayıcı istem vermiyorsa platform adımları kullanılır. Kurulum kendiliğinden başlamaz.

## Yayın ölçütleri

- [Google Arama spam politikaları](https://developers.google.com/search/docs/essentials/spam-policies) kullanıcı deneyimi için açılır bölümlere izin verir. [Yararlı içerik](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) ve [yayıncı içeriği](https://support.google.com/publisherpolicies/answer/11112688?hl=en) ilkeleri açısından örneğin girdisi, adımları ve kontrol edilebilir sonucu önemli. Reklam alanı, çerez onayı veya başvuru değişikliği bu çalışmanın kapsamında değil.
- [Site haritası](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) yalnızca kanonik hedefleri içerir. Ortak stil değişikliğinde tüm yayın tarihleri yenilenmez. Bir rehberin dört dilde karşılığı varsa HTML ve XML aynı dil kümesini kullanır. İki dilli içerik için yalnızca yayımlanan diller gösterilir.
- [MDN kurulum şartları](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) ve [web.dev kurulum rehberi](https://web.dev/learn/pwa/installation/) doğrultusunda aynı uygulama kimliğiyle dile özgü açılış ve kısayollar kullanılır. İlk çevrimiçi hazırlıktan sonra ana sayfa, Ajan ve akış düzenleyicisi için temel dosyalar önbelleğe alınır. Tarayıcının alanı temizlemesi, ağ kesintisi veya özel gezinme kullanılabilirliği etkileyebilir. Yeni bir aracı açmak, model indirmek ve web araştırması yapmak için bağlantı gerekebilir.

## Tekrarlanabilir kontroller

- Üretim derlemesinden sonra npm run audit:static ile ana sayfadan izlenebilir bağlantılar, benzersiz başlık ve açıklamalar, ters dil bağlantıları, kurulum manifesti, robots ve kanonik adresleri kontrol et. npm test çıktısında installation-and-discovery testlerinin dört dilde çalıştığını doğrula.
- Yeni bir profilde kurulum adımlarını klavyeyle aç, Escape ile kapat ve odağın düğmeye döndüğünü kontrol et. İlk hazırlıktan sonra bağlantıyı kes ve manifestin açılış adresinden akış düzenleyicisini aç.
- Bağlantıyı geri getir. Örnek akışta boş çıktı kaydını dene. Her adımı çalıştırıp sonucu incele. CSV aşamasında tabloyu seç, maskelemeden sonra JSON çıktısında iki kayıt, 001 ve 002 kodları, iki farklı e-posta etiketi ve değişmemiş şehirleri doğrula.
- Bir aracın kendini dene bağlantısına git. Bir yanıt seç, bölümü kapat, aynı yanıtın kalıcı bağlantısını aç. Klavyeyle tekrar erişilebilmeli.
- Yayından sonra erişim varsa Search Console'da ana sayfa, akış ve örnek araçların dizine eklenme durumunu, sorgularını ve tıklama oranlarını dil ve cihaz kırılımında eşit uzunlukta dönemler için karşılaştır. Yayın, indeksleme veya sıralama garantisi vermez.
