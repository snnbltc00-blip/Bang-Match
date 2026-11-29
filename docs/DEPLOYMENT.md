# Yayın ve teslim

Depo: https://github.com/snnbltc00-blip/Bang-Match

Oyun: https://snnbltc00-blip.github.io/Bang-Match/

Pages main dalındaki kök index.html dosyasını yayınlar. Depo adını, Pages kaynağını veya CNAME ayarını açık istek olmadan değiştirme.

Yayın yalnız kullanıcı isterse yapılır. Yüklemeden sonra yerel/uzak index SHA256 eşleşmesi, deployment success ve canlı içeriği doğrula. Commit oluşması tek başına yayın tamamlandı demek değildir.

Masaüstü/Drive teslimi ve yedekleme ayrı açık talep gerektirir. Kişisel yollar ve Drive kimlikleri bu genel depoya dahil edilmedi; yetkili yerel çalışma alanındaki teslim belgesini kullan.

## App Store öncesi gizlilik ve güvenlik denetimi — 2026-11-27

**Karar: mağazaya gönderime hazır olduğu henüz doğrulanmadı.** Bu inceleme yerel HTML oyunu kapsar; depoda Xcode projesi, iOS paketi, `Info.plist`, entitlements veya `PrivacyInfo.xcprivacy` bulunmadı. Başka bir konumdaki paket ve App Store Connect beyanları incelenmedi. İlk denetim kod değiştirilmeden yapıldı; aşağıdaki tarihsel tablo o andaki bulguları kaydeder. Sonraki yerel düzeltmeler birinci aşama bölümündedir. Denetlenen `index.html` SHA-256: `2292c3ab9172f6f2191e7b7de981c44904f0f28526f8df756263671b631f02e9`.

### Birinci aşama düzeltmeleri — 2026-11-27

Aşağıdaki ilk denetim bulguları ve sonuçları değişiklik öncesini kaydeder. Yerel kodda kayıt şeması/izinli alan doğrulaması, öğretici/tanıtım alanı tipleri, okuma hatasında üzerine yazmama, yazma hatası bildirimi ve yeniden deneme, video oynatma/medya hatasında menüye geçiş uygulanmıştır. Geçerli kayıtlar ve oyun kuralları korunur. Ayrıntılı davranış ve test komutları [PROJECT_CONTEXT](PROJECT_CONTEXT.md) içindedir.

Arka plan testine kilitleri açan test verisi eklendi. Font hatasının Chromium DevTools `CSS.enable` çağrısının `file://` origin'inde yaptığı yardımcı istekten kaynaklandığı izole edildi: glif incelemesi HTTP üzerinde, çevrimdışı doğrulama aynı gliflerin raster eşliğiyle yapılıyor; gerçek ağ/font hataları hâlâ testi başarısız kılar. Güncel sonuç: Chromium üzerinde temel 5 test, güvenlik, font, denge 3 test, yerleşim ve arka plan olmak üzere 12 test geçti. Güvenlik testi ayrıca WebKit üzerinde geçti. Kayıt JSON alan sırası değişebildiği için dil testi serileştirme sırası yerine veri içeriğini karşılaştırır. Yeni TR/EN hata bildirimi 320/1280 px açık/koyu ekranlarda kontrol edildi; gerçek iOS paketi/cihaz testi henüz yapılmadı.

Gizlilik politikası/iletişim metni, uygulama içi veri sıfırlama, CSP ve iOS paket kontrolleri bu aşamada uygulanmadı. İlk denetimdeki hash güncel düzeltilmiş kodu tanımlamaz. Bu aşama tamamlandığında (27 Kasım) yayın yapılmamıştı; sonraki teslim kapsamı [CHANGELOG](CHANGELOG.md) içindedir.

### İlk denetim: veri akışı ve olumlu bulgular

- Aktif oyunda hesap/giriş, ödeme, reklam/analitik SDK'sı, uzaktan API, izleme çerezi, konum/kamera/mikrofon erişimi tespit edilmedi. Web Audio ses üretir; mikrofon kaydı yapmaz. Android reklam belgesi uygulanmış entegrasyon değildir.
- `bang_match_s`: skor, ilerleme, envanter, öğretici ve ses ayarı; `bang_match_dk` ve `bang_match_lang`: tema/dil; tarihsel `bang_match_legacy_best`: eski rekor. `istop_s`/`istop_dk` eski kayıttan geçiş için okunabilir. Ayrıntılı kayıt sözleşmesi [PROJECT_CONTEXT](PROJECT_CONTEXT.md#kayıt-sözleşmesi) içindedir.
- Tarihsel `S.name` ve bilinmeyen kayıt alanları da tutulabilir; bu nedenle eski kayıtların hiçbir kullanıcı verisi içermediği varsayılmaz. Mevcut aktif menü kişisel bilgi istemez.
- Veri uygulama düzeyinde şifrelenmeden localStorage'a yazılır. Mevcut yerel oyun ilerlemesi için bu tek başına kritik açık değildir; parola, erişim anahtarı veya ödeme bilgisi buraya eklenmemelidir. Aynı origin'de çalışan scriptler bu kayıtlara erişebilir; web sitesi alt dizini ayrı güvenlik sınırı değildir.
- Çalışma kodunda `eval`, `new Function`, `innerHTML`, `document.write`, uzak script veya native mesaj köprüsü tespit edilmedi. Bazı test betiklerindeki `eval` oyun paketinin çalıştırdığı kod değildir. Kaynak taramasında belirgin gömülü kimlik bilgisi bulunmadı; bu sonuç Git geçmişi/nihai IPA için gizli bilgi taraması yerine geçmez.
- Chromium ve WebKit HTTP denemelerinde sadece yerel GET istekleri, sıfır üçüncü taraf istek ve boş çerez görüldü. Yerel Chromium çevrimdışı açılışı da sıfır HTTP(S) isteğiyle menüye ulaştı. Bunlar GitHub Pages sunucu günlükleri veya gelecekteki native SDK davranışları hakkında garanti değildir.

### İlk denetim: öncelikli bulgular

| Öncelik | Bulgu / kanıt | Yayın öncesi yapılacak |
|---|---|---|
| Yayın engeli | Uygulamada erişilebilir gizlilik politikası bağlantısı ve destek/iletişim akışı yok. | Gerçek yayıncı/iletişim bilgileriyle politika hazırla; yerel kayıtlar, amaç, saklama/silme ve varsa üçüncü tarafları açıkla. Uygulama içinden ve App Store Connect'ten erişilebilir yap. Apple 5.1.1(i) veri toplamayan uygulamaları da kapsar. |
| Orta — kayıt bütünlüğü | `Object.assign(S, JSON.parse(...))` filtrelenmemiş anahtarları kabul ediyor. `{"__proto__":{"auditMarker":"inherited","progress":{"colorAccess":{"highest":100,"completed":false}}}}` testinde S prototipi değişti ve erişim 100 oldu. Global `Object.prototype` değişmedi. | Kök/nested nesneler için tip ve izinli alan doğrulaması, tehlikeli anahtarların reddi, kendi alanlarının okunması; geçerli eski kayıtları koruyan migrasyon. Saldırganın önce yerel kaydı yazabilmesi gerekir; uzaktan istismar veya veri sızıntısı kanıtlanmadı. |
| Orta — kayıt doğruluğu | `S.learn=S.learn||{}` string ve array kabul ediyor. `{"learn":"invalid"}` için `drag` yazılamadı; `{"learn":[]}` için yazılan `drag`, JSON serileştirmesinde kayboldu. `boosterSeen` de array kabul ediyor. | Öğretici/tanıtım/seri alanlarını düz nesne ve uygun boolean/sayı şemasıyla doğrula; yeniden yükleme testleri ekle. Bu durum öğreticilerin/tanıtımların tekrarına yol açabilir. |
| Orta — veri kaybı görünürlüğü | `sv2()` depolama hatasını sessizce yutuyor. Yazma reddedildiğinde oyun devam etti; kalıcılık sağlanmadı ve kullanıcıya bildirim yok. | Kayıt başarısızlığını bildiren durum ve yeniden deneme; kota dolması, depolama reddi, güncelleme/yeniden açılma testleri. |
| Orta — açılış dayanıklılığı | `playBangIntro()` reddedilen `play()` çağrısını sessizce yutuyor; menü geçişi sadece `ended` ile oluyor. Chromium'da zorlanan `NotAllowedError` sonrasında oyun `intro`, süre 0 durumunda kaldı. | Oynatma engeli/medya hatasında yeniden deneme veya güvenli menü geçişi. Normal intro süresini/atlama kuralını koruyan ayrı hata yolu tasarla. |
| İyileştirme | Bilinmeyen kayıt alanları korunuyor; uygulama içi yerel veri sıfırlama yok. | Kullanılmayan veriyi uyumlu migrasyonla azalt; onaylı sıfırlama eklenirse eski `istop_*` verisinden yeniden içe aktarmayı da ele al. Hesap bulunmadığı için hesap silme zorunluluğu ayrı bir mevcut eksik sayılmaz. |
| Savunma katmanı | HTML'de CSP yok. Mevcut kaynakta sömürülebilir XSS giriş noktası bulunmadı. | Nihai WebView/origin'e uygun CSP ve izinli navigasyon sınırları; inline script için hash, gereksiz dış bağlantıları kapatma. CSP'yi mevcut inline CSS, video ve fontları bozmayacak şekilde test et. |

Yerel skor/envanter kullanıcı tarafından değiştirilebilir; çevrimdışı tek oyunculu oyunda bu kişisel veri sızıntısı değildir. İleride ücretli haklar, reklam ödülü veya çevrimiçi sıralama eklenirse localStorage yetkili doğrulama kaynağı olamaz; satın alma/ödül doğrulaması ve tekrar kullanım önleme ayrıca gerekir.

### İlk denetimde çalıştırılan testler (düzeltme öncesi)

Playwright 1.62.1, Chromium 151 ve macOS WebKit 26.5 kullanıldı. Yeni izole profiller oluşturuldu; kullanıcının açık oyununun kayıtları değiştirilmedi.

| Kontrol | Sonuç ve sınır |
|---|---|
| `npm test` içindeki 5 betik | Beşi geçti: kilit/kayıt migrasyonu, dil ve 100 seviye durum eşliği, UI/intro, ödüller, menü. npm yerine aynı betikler Node ile çalıştırıldı. |
| `test:balance` içindeki 3 betik | Üçü geçti: düğümlü seviye hızları, 13 grup dağılımı ve seçili denge. İnsan oyuncuyla geçilebilirlik kanıtı değil. |
| `test:layout` | Geçti; 3 ekran boyutunda HUD/kombo sınırları. |
| `test:fonts` | **Başarısız.** Hash/lisans, HTTP ve çevrimdışı font/glif kontrollerinden sonra Chromium'un `file://…/index.html` için ürettiği `resourceType: other`, `errorText: origin` isteği hata listesine girdi. Harici istek tespit edilmedi. Bu hata görmezden gelinerek yeşil sonuç verilmedi; test/tarayıcı uyumluluğu araştırılmalı. |
| `test:backdrop` | **Mevcut betik başarısız:** seviye 2'de geometri farkı. Test yeni profilde kilitleri açmadan 100 seviyeye girmeye çalışıyor. Yalnız test belleğinde `S.progress.colorAccess.highest=100` verilince 100 geometri, kayıt ve kontrast kontrolü geçti. Kalıcı test dosyası değiştirilmedi. |
| Gizlilik/kayıt olumsuz senaryoları | Her iki motorda 12 kayıt girdisi + okuma/yazma reddi, toplam 28 senaryo çalıştırıldı. Hatalı JSON, null, kök array/string, aşırı sayılar ve geçersiz erişim değerleri çökmedi. Prototip/öğretici/bilinmeyen alan bulguları yukarıdadır; tüm senaryolar güvenli diye işaretlenmedi. |
| Normal açılış | Chromium ve WebKit HTTP açılışında gerçek video sonu menüye geçti. |
| Çevrimdışı/kayıt | Chromium `file://`, boş profil: menüye ulaşıldı, font yükleme hatası yok, ağ isteği yok; pagehide sonrası 345 puan yeniden açılışta geri geldi. WebKit `file://` navigasyonu araç iç hatasıyla durdu; bu yol doğrulanamadı. |
| Native/cihaz | IPA/Xcode, gerçek iPhone/iPad, TestFlight, kilitli cihaz veri koruması, yedek/geri yükleme, gerçek uygulama güncellemesi ve mağaza beyanları **test edilmedi**. macOS WebKit geçişi gerçek iOS testi değildir. |

### Nihai iOS paketi için gönderim kapıları

- [ ] Oyun HTML/JS, fontlar ve OFL lisansları paket içinde; ilk açılış uçak modunda çalışıyor. Yerel değişiklikler ve henüz Git'e eklenmemiş font varlıkları teslim kapsamına dahil; yalnız index.html gönderilmiyor.
- [ ] Xcode arşiv doğrulaması, dağıtım imzası, Bundle ID/sürüm/build, desteklenen cihazlar ve izinler kontrol edildi. Gereksiz kamera/mikrofon/konum izinleri ve debug erişimleri yok.
- [ ] WKWebView sadece güvenilen paket içeriğini açıyor; dış URL'ler, yeni pencereler, dosya okuma kapsamı ve varsa JS–native köprüsünün origin/mesaj şeması sınırlandırılmış. ATS gereksiz genel istisnalarla kapatılmamış.
- [ ] Native SDK listesi/sürümleri ve dolaylı bağımlılıklar tarandı; tekrar üretilebilir bağımlılık kilitleri ve güvenlik güncellemeleri kontrol edildi. Bu depoda npm lockfile bulunmadı; CVE temizliği sertifikası verilmedi.
- [ ] Privacy manifest/required reason API beyanları gerçek paket üzerinden çıkarıldı. Capacitor seçilirse Apple'ın manifest gerektiren SDK listesinde olduğu dikkate alındı; HTML localStorage kullanımı tek başına native UserDefaults reason kodunu belirlemez.
- [ ] App Privacy beyanı bütün SDK'lar dahil doğru. Mevcut yerel kod için “Data Not Collected” olasıdır; yalnız cihazda tutulan veri Apple'ın cihaz dışına aktarım tanımından farklıdır. Native paket/SDK kontrolü yapılmadan kesin beyan verilmez. Mevcut kod ATT gerektiren takip yapmıyor; takip eklenirse ATT/rıza ve reklam politikaları tekrar incelenir.
- [ ] Veri saklama/silme politikası ve uygulama içi erişim hazır; hesabın ileride eklenmesi halinde uygulama içi hesap silme de sağlanır. Hassas bilgiler eklenirse Keychain/veri koruması ve yedek politikası ayrıca tasarlanır.
- [ ] Gerçek iPhone/iPad: temiz kurulum, sürüm yükseltme, force-quit, arka plan/ön plan, ekran kilidi, ses kesintisi, düşük alan, uçak modu, zayıf ağ ve kayıt devamlılığı test edildi. Yedekten dönüşün beklenen davranışı belgelendi.
- [ ] Desteklenen küçük/büyük ekranlar, safe-area/yön değişimi, TR/EN taşma, dokunma, uzun oyun seansı, FPS/bellek/pil/ısınma, 100 seviye ve ödüller test edildi. Canvas kontrolleri için VoiceOver/erişilebilirlik ayrıca değerlendirildi; mevcut çizim semantik düğmeler sağlamıyor.
- [ ] TestFlight sonucu, çökme/hang kayıtları ve açılış hata kurtarması temiz. Test verileri/anahtarları ve test betikleri üretim varlıklarına yanlışlıkla dahil edilmedi.
- [ ] Gizlilik/destek URL'leri, gerçek ekran görüntüleri, ikon, yaş derecelendirmesi/hedef kitle, lisanslar, ihracat şifreleme beyanı ve gerekiyorsa AB trader bilgileri tamamlandı. Uygulama yalnız web sayfası sarmalaması olarak değil, bağımsız ve kalıcı oyun deneyimi olarak değerlendirilmeli; kabul garantisi yok.

27 Kasım 2026'da kontrol edilen Apple gereksinimleri: yüklemeler Xcode 26+ ve iOS/iPadOS 26+ SDK ile derlenmeli; minimum hedef iOS/iPadOS 13 veya sonrası olmalı. SDK sürümü ile minimum desteklenen işletim sistemi aynı şey değildir. Gönderim gününde tekrar kontrol et.

Resmi kaynaklar: [Review Guidelines: 1.6, 2.1, 4.2, 5.1](https://developer.apple.com/app-store/review/guidelines/), [App Privacy veri tanımı](https://developer.apple.com/app-store/app-privacy-details/), [ATT](https://developer.apple.com/app-store/user-privacy-and-data-use/), [SDK manifest/imza listesi](https://developer.apple.com/support/third-party-SDK-requirements/), [required reason API](https://developer.apple.com/documentation/bundleresources/describing-use-of-required-reason-api), [ATS](https://developer.apple.com/documentation/security/preventing-insecure-network-connections), [güncel gönderim gereksinimleri](https://developer.apple.com/news/upcoming-requirements/), [ihracat beyanı](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance/).
