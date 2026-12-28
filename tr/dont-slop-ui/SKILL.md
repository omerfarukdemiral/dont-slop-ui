---
name: dont-slop-ui
description: Arayüzü kolay kullanılır kılan, ona sahibinin kimliğini veren ve yapay zekâ üretimi gibi durmasını önleyen kimlik adımları, UX adımları, tasarım adımları, 30 kural ve teslim öncesi denetim listesi. Bir ekran, panel, form, liste, landing page ya da bileşen tasarlarken, yeniden düzenlerken veya gözden geçirirken MUTLAKA kullan. "slop", "AI gibi duruyor", "arayüzü sadeleştir", "UI'ı düzelt", "UX'i iyileştir", "unslop", "dont-slop-ui" geçtiğinde de tetiklenir.
---

# dont-slop-ui

Skill dört parçadır. Kimlik adımları (I1-I3) ekranın kime ait olduğunu, UX adımları (U1-U8) ekranın nasıl çalıştığını, tasarım adımları (D1-D8) nasıl göründüğünü belirler. 30 kural, modelin otomatik pilotta eklediklerini temizler. Hepsini birlikte kullan. Yalnız 30 kurala uyan ekran tel çizime benziyor.

30 kuralın kaynağı, Gökhan Kurt'un (@gkurttech) "How to unslop your UI" serisinin üç videosudur. Bölüm 1, 2 ve 3'te onar kural var. Her kural videodaki önce/sonra örneğiyle birlikte yazıldı. Kimlik, UX ve tasarım adımlarını bu proje ekledi.

Yazarın uyarısı kuralların önünde gelir. Kurallar körü körüne uygulanmaz. Ekranda geliştiricinin niyeti görünmelidir. Kurallar, yapay zekânın otomatik pilotta ürettiği ve kimsenin kontrol etmediği arayüz içindir. Bir kuralı çiğnemenin gerçek bir nedeni varsa çiğne ve nedenini koda yorum olarak yaz. İyi arayüz tek seferde çıkmaz, birkaç tur bakıp düzelterek çıkar.

## Nasıl kullanılır

1. "Kullanıcı bu ekranda ne yapacak?" sorusunu tek cümleyle cevapla. Bu cümleye hizmet etmeyen her öğe silinmeye adaydır.
2. I1-I3'ü yap. Kimlik yoksa aynı modeli kullanan herkes aynı ekranı alır.
3. U1 ve U2'yi yap. Ana görevi ve adımlarını dosyanın başına yorum olarak yaz.
4. D1'i yap ve yönü aynı yoruma ekle. Var olan bir ekranı yeniden düzenliyorsan önce D2'yi yap.
5. Ekranı U3-U8 ve D3-D8 ile kur. Her kontrol çalışsın.
6. Masaüstü ve mobil genişlikte ekran görüntüsü al. Ana görevi tık tık baştan sona yürü, bir kez de yalnız klavyeyle dene. Sonra 30 kuralı sırayla uygula ve her ihlali düzelt.
7. Ekran görüntüsüne bir kez de tasarımcı gözüyle bak. Tel çizime, ayarlar sayfasına ya da belgeye benziyorsa yön kaybolmuştur, D3-D6'ya dön. En son kural 5'i uygula.

Silmek süs ve tekrar içindir. Kullanıcının ihtiyaç duyduğu bilgi, kontrol ve uyarı kalır. Sildiğin her şey bir boşluk bırakır. Düzeni yeniden kur, boşluk bilerek bırakılmış dursun.

## Kimlik adımları

### I1. Kimliği bul
Projede `IDENTITY.md` dosyasını ara. Yoksa markayı başka yerlerde ara. Tasarım değişkenleri, Tailwind ya da CSS teması, logo, mevcut site, marka kılavuzu. Bulduğun şey senin zevkinin de D1'in de önündedir.

### I2. Yoksa sor
Bu altı soruyu tek mesajda, her birine kısa bir örnek cevapla sor. Kişi istediğini atlayabilir.
1. Bunun arkasında kim var ve burada kim kendini evinde hissetmeli? Tek cümle.
2. Görünüşünü sevdiğin üç şey söyle. Yalnız site olmasın, nesne, yer, kapak, dükkân da olur.
3. Hangi renkler ve yazı tipi zaten senin? Logo ya da bağlantı yeter.
4. Müşterinle nasıl konuşuyorsun? Kendi yazdığın iki cümleyi yapıştır.
5. Asla neye benzememeli?
6. İnsanlar yarın neyi hatırlasın?

Cevap verecek kimse yoksa onun yerine seç ve seçimlerini yanıtının sonunda varsayım olarak listele.

### I3. Yaz ve tekrar kullan
Cevapları tek sayfalık `IDENTITY.md` dosyasına kaydet. İki ayrı kişi bu dosyadan akraba ekranlar çıkarabilecek kadar somut olsun.
- Kim: tek cümle.
- Renk: hex değerleri ve görevleri (zemin, mürekkep, marka, destek, durum).
- Yazı: başlık ve metin için tam aile adları, ağırlıklar, başlığın ne kadar büyüdüğü.
- Biçim: köşeler, çizgiler, ızgara, boşluk, görsel kullanımı.
- İmza: tekrar eden tek öğe ve farklı verilere nasıl uyduğu.
- Ses: üç özellik ve iki örnek cümle.
- Asla: bu markanın yapmadığı üç şey.

Sonraki her ekran bu dosyadan başlar. Kimlik görünüşü ve sesi, görev düzeni belirler. Logo rengini hazır bir şablona yapıştırmak yetmez. İmza, biçimler ve ses de görünmelidir. Marka rengi metin kontrastını tutturmuyorsa onu yüzeylerde bırak, metinde koyu tonunu kullan ve bunu söyle.

## UX adımları

### U1. Görevden başla
Kişiyi, anı ve ana görevi yaz. Örnek, "Kapıdaki görevli, misafir karşısındayken rezervasyonu bulup oturtuyor." Görevin şu an kaç adım sürdüğünü say. Görevin gerektirmediği her adımı, alanı ve kararı çıkar.

### U2. İlk soruyu ilk cevapla
Kullanıcının ekrana hangi sorularla geldiğini sırayla yaz. İlk görünüm birinci soruyu kaydırmadan cevaplar ve ana eylem cevabın yanında durur. Listeyi veritabanı sırasına göre değil, ilgi isteyen üstte olacak şekilde sırala.

### U3. Bildiğini sorma
Mantıklı varsayılan kullan, alanı önceden doldur, tercihi hatırla. En az alanı iste. Seçenek azsa açılır liste yerine hepsini göster. Telefonda doğru giriş türünü, klavyeyi ve otomatik doldurmayı kullan.

### U4. Sonucu olduğu yerde göster
Her eylem bulunduğu yerde hemen karşılık verir. Satır değişir, buton ilerlemeyi gösterir, toplam güncellenir. Ne olduğunu ve sırada ne olduğunu söyle. Örnek, "Randevu alındı, 9 Ocak Cumartesi 10:00". Çalışmayan buton olmaz, tek iz kaybolan bir bildirim olmaz.

### U5. Hatayı ucuzlat
Geri alınabilen eylemde geri al seçeneği sun. Onayı yalnız geri dönüşü olmayan eylemde iste ve sonucunu yaz. Alanı kullanıcı çıkınca denetle, yazdığını silme, hata metninde nasıl düzelteceğini söyle.

### U6. Her durumu tasarla
Boş, yükleniyor, hata, dolu, tükendi, gecikti, bitti, tek kayıt, yüz kayıt, çok uzun isim. Boş durum buraya ne geleceğini söyler ve ilk eylemi sunar. Kapalı kontrol neden kapalı olduğunu söyler.

### U7. Fiyatı, zamanı ve sonucu tıklamadan önce göster
Ne kadar, ne zaman, neler dahil, nasıl iptal edilir. Bunlar dipnotta değil butonun yanında durur. Sahte geri sayım, önceden seçilmiş ek ürün ve gizli ücret gibi baskı numaraları kullanılmaz.

### U8. Herkes için, her cihazda
Anlamlı HTML öğeleri, gerçek etiketler, görünür odak, mantıklı sekme sırası. Escape kapatır. Metin kontrastı en az 4,5'e 1. Dokunma alanı en az 44 px. Renk tek başına işaret olmaz. Telefonda ana eylem başparmağın eriştiği yerdedir. Sabit çubuk içeriği örtmez.

## Tasarım adımları

### D1. Yönü belirle
Koddan önce dört satır yaz.
- Dünya: konunun dünyasından üç somut şey (malzeme, yer, nesne, basılı iş). Karayolu taşımacılığında güzergâh panosu, irsaliye ve otoyol tabelası vardır. Akşam İspanyolca kursunda çinili cepheler, bir kafe masası ve basılı program vardır.
- Yazı: başlık için karakterli bir aile ve metin için sakin bir aile, ya da iki uçta kullanılan tek aile. Font sırasını tam yaz.
- Renk: zemin, mürekkep, marka rengi ve bir destek tonu. Hepsi bu dünyadan alınmış hex değerleri.
- İmza: insanların hatırlayacağı tek öğe (D5).

Değiştirme testi: sayfaya başka sektörden bir şirket koy. Hâlâ uyuyorsa yön fazla geneldir. Modellerin sığındığı görünümlerden uzak dur. Bunlar krem zeminle tırnaklı yazı ve kiremit rengi, beyaz zeminle Inter ve mavi, siyaha yakın zeminle tek neon renktir. Yalnız konu gerektiriyorsa kullan.

### D2. Karakteri olanı koru
Ekranı yeniden düzenlemeden önce ona yüzünü veren şeyleri listele. Yazı tipi, palet, biçim dili, bilgi taşıyan özel çizim. Bunları koru ve keskinleştir. Eski sürüm seninkinden daha akılda kalıcıysa yanlış şeyleri silmişsindir.

### D3. Tek şeyi büyüt
Her ekranda tek bir baskın öğe olur. Başlık, bakiye, sıradaki kalkış ya da toplam. Tanıtım sayfasında gövdenin en az üç katı, iş ekranında en az iki katı büyük olsun. Büyük yazıda satır aralığı sıkı, harf aralığı biraz negatif. Geri kalan her şey sakin durur.

### D4. Rengi yüzey olarak kullan
Beyaz üstüne gri yazı ve tek renkli buton sonucuna varma. Zemini ve nötrleri marka rengine doğru tonla. Marka rengine ya da koyu mürekkebe tek bir büyük alan ver, örneğin üst bölüm, yan panel, özet ya da tam genişlik bant. Durum renklerini (kırmızı, sarı, yeşil) marka renginden ayrı tut.

### D5. Gerçek veriden bir imza öğe kur
Ekrandaki bir bilgiyi yalnız bu konunun sahip olabileceği bir biçime çevir. Yuvarlak ve kare masalarıyla salon planı. Derslerin blok olduğu zaman ekseni. Kamyonun yerini gösteren güzergâh çizgisi. Basılı takvim gibi kurs tarihleri. Bilgi verir, yalnız eldeki verileri kullanır, düz bir listenin yanına süs olarak eklenmez, onun yerine geçer.

### D6. İlk görünümü kur
Eşit olmayan sütunları olan gerçek bir ızgara kullan, öğeler sütunları aşsın. Boş kalan yarım ekran, geniş ekranın ortasında küçük içerik adası, komşusundan çok önce biten sütun olmaz. Tanıtım sayfasında bölümler arası boşluk büyük, her bölümün düzeni farklıdır. İş ekranı yoğundur, tam genişliği kullanır, ana eylem elin altındadır. Mobilde düzeni yeniden kur, yalnız alt alta dizme.

### D7. Yüzeylere süssüz derinlik ver
Alanları önce tonla, sonra boşlukla, sonra ince çizgiyle ayır. Kullanıcının işlem yaptığı tek yüzeyde küçük ve yumuşak gölge olabilir. Tek bir köşe fikri seç (keskin, yumuşak ya da yuvarlak) ve her yerde kullan. Form alanları en az 44 px yüksek, dolgusu ya da kenarlığı görünür, odak durumu nettir.

### D8. Ayrıntıları bitir
Saat, tutar ve sayılarda eş genişlikli rakam. Tutarlar sağa hizalı. Başlıklar dengeli, son satırda tek kelime kalmaz. İkonlar tek setten, tek çizgi kalınlığında. Üzerine gelme, odak, basılı ve kapalı durumları tasarlanmış. Durum değişiminde 120-200 ms geçiş, hareketi azalt tercihine saygı. Seçili ve şu anki durum bir bakışta belli.

## Bölüm 1

### 1. Renkli sol kenarlık yok
Kartların ya da satırların soluna renkli şerit koyma. Videodaki sipariş listesinde her satırın farklı renkte sol kenarı vardı ve hiçbiri bir şey anlatmıyordu. Düz satır yeterli.

### 2. Fazla metni sil
Etiketin altındaki açıklama, formun üstündeki tanıtım paragrafı, butonun altındaki "Bu butona basınca…" notu silinir. "Dışa aktar" formunda yalnız etiketler, alanlar ve buton kaldı. Kullanıcının zaten bildiğini ya da etiketten anlaşılanı tekrar yazma.

### 3. Modalın içinde modal açma
Modal içinden ikinci, üçüncü modal açılmaz. "Misafir ekle" ayrı modal yerine aynı formdaki bir alanın açılır listesi oldu. Akışı yerinde genişlet ya da ayrı sayfaya taşı.

### 4. Düz metin yaz
"Dosyalarınız nihayet özgür", "Nefes alacak alan", "Elveda dağınıklık!" yerine "Dosyalar", "Depolama", "Silinen dosyalar" yazılır. Başlık ve buton ne olduğunu söyler, pazarlama yapmaz. "Hadi başlayalım!" yerine "Dosya yükle". Tanıtım sayfası başlığının bir sesi olabilir. Yeter ki bu ürün için somut bir şey söylesin ve rakip için yanlış olsun.

### 5. Eleştir, sonra daha fazla sil
Ekran bitince her öğeye "Bu olmasa kullanıcı bir şey kaybeder mi?" diye sor. Videodaki rezervasyon ekranından karşılama cümlesi, üç istatistik kutusu, filtre sekmeleri ve her satırdaki "web sitesinden 3 gün önce rezerve edildi" notu silindi. Geriye isim, yer ve tarih kaldı. Seçim yapmaya yardım eden kısa açıklamalar (tedavi nedir, düzey kime göre) kalır.

### 6. Rozet istisnalar içindir
Her satıra durum rozeti koyma. Sevkiyat listesinde "Teslim edildi", "Zamanında" rozetleri kalktı. Yalnız dikkat isteyen "Gecikti" rozeti kaldı. Normal durum düz metindir, rozet sapmayı gösterir.

### 7. Yerleşim kayması yok
Görsel, veri ya da durum yüklendiğinde altındaki içerik zıplamamalı. Görselin yerini en-boy oranıyla baştan ayır. Buton metni değiştiğinde genişlik sabit kalsın. Hata mesajının yeri önceden ayrılsın. Bu yeri alanlar arasındaki normal boşluğun içinde tut, form esnemiş görünmesin.

### 8. Satırın tamamı tıklanabilir olsun
Listede yalnız küçük "Görüntüle" bağlantısı tıklanıyorsa satırın tamamını bağlantı yap. Sağa küçük bir ok (›) koy, ayrı buton koyma.

### 9. Gerçek uygulamaları incele
Yeni bir ekran türü yapmadan önce iyi bilinen üç gerçek uygulamanın aynı ekranına bak. Ödeme ekranında toplam tutar butonun hemen üstündedir, en üstte değil. Alışkanlıkları kopyala, yeniden icat etme.

### 10. Tek iskelet kullan
Yükleme iskeleti gelecek içeriğin şeklinde olur ve her yerde aynı bileşendir. Kart ızgarası iskeleti bir mesaj listesine gelmez. Satır listesinin iskeleti satırdır, avatar varsa yuvarlak yer tutucusu da vardır.

## Bölüm 2

### 11. Parıltı ve gradyan yok
Mor-pembe gradyan kart, parlayan gölge, gradyan buton kullanılmaz. Fiyat kartı düz zemin, koyu metin ve düz siyah butonla daha net okundu. Düz renk beyaz demek değildir, güçlü düz renk iyidir (D4).

### 12. Emoji ikon değildir
Menüde, listede ya da başlıkta emoji ikon yerine kullanılmaz. Tek renkli, aynı çizgi kalınlığında bir ikon setinden seç (Lucide gibi). İkon anlam katmıyorsa hiç koyma.

### 13. Sahte canlı nokta yok
Yanıp sönen yeşil nokta yalnız gerçekten canlı olan şeyde durur. Toplantı listesinde yalnız şu an süren toplantının noktası kaldı. Başlıktaki "Canlı" rozeti ve gelecek toplantıların noktaları silindi.

### 14. Eyebrow etiketi yok
Başlığın üstündeki küçük, büyük harfli, harf aralığı açılmış "• YENİDEN TASARLANDI" etiketi silinir. Başlık tek başına durur. Sayfanın üstündeki "MARKA · BÖLÜM" satırı da buna girer.

### 15. Kaydırma çubuğunu düzelt
İşletim sisteminin kalın gri kaydırma çubuğu ve ok tuşları kart içinde görünmez. İnce ve zemine yakın renkli bir çubuk kullan ya da yalnız kaydırma sırasında göster. Sayfa kaydırması varken iç içe kaydırma alanı açma.

### 16. Butona eylemin adını yaz
"Gönder", "Tamam", "Onayla" yerine butonun yaptığı iş yazılır. "Davet gönder", "Dönem oluştur", "Sınıfı arşivle". Kullanıcı butona basmadan ne olacağını bilir.

### 17. Daha az yazı boyutu kullan
Videodaki randevu kartında yedi farklı punto vardı ve ikiye indirildi. İş ekranında başlık, gövde ve küçük yazı olmak üzere en çok üç boyut olur, bir de baskın öğenin büyük boyutu (D3). Tanıtım sayfasında en çok dört boyut olur. Az sayıda ve birbirinden uzak boyut seç.

### 18. Alışılmadık karakter kullanma
Başlıkta ¶, §, uzun tire, akıllı tırnak, ok işareti ve benzeri süs karakterleri olmaz. "§ 1 Nasıl geri gönderilir" yerine "Nasıl geri gönderilir". Klavyede olmayan karakter metne girmez.

### 19. Sayı uydurma
"10.000+ mutlu müşteri", "%99,9 çalışma süresi", "10 kat daha hızlı" gibi gerçek olmayan sayılar yazılmaz. Gerçek veri yoksa sayı kutusu da yoktur. Stok uygulaması örneğinde istatistikler yerine gerçek ürün listesi kondu. Uydurma sayı bazen kendini ele verir, %62,3 çalışma süresi günde dokuz saat kesinti demektir.

### 20. Bileşenleri yeniden kullan
Aynı işi yapan kontrol her yerde aynı bileşendir. Bildirim ayarlarında anahtar, onay kutusu, açılır liste ve Açık/Kapalı düğmesi karışıktı, dördü de anahtar oldu. Yeni bileşen yazmadan önce projede var olanı ara.

## Bölüm 3

### 21. Fotoğrafı çizme
Gerçek fotoğraf gereken yere gradyanlı güneş-dağ çizimi, SVG manzara ya da yer tutucu illüstrasyon koyma. Gerçek görsel yoksa görsel alanı da yoktur ya da düz bir yer tutucu kalır. Alanı bir şeyin eksik olduğunu söyleyen satırla değil yazı, renk ya da imza öğeyle (D5) doldur. Gerçek bilgi taşıyan harita, kat planı ve şema çizilmiş fotoğraf sayılmaz.

### 22. Kıvılcım ikonu kullanma
"Özetle", "İyileştir", "Kısalt" butonlarının yanındaki ✨ ikonu silinir. Yapay zekâ özelliği diğer butonlar gibi adıyla durur.

### 23. Tarih ve sayıyı tek biçimde yaz
Aynı tabloda "4 Oca 2027", "01/05/27", "2027-01-06", "7 Ocak" ve "Cuma" bir arada olmaz. Tutarlar da aynı para birimi gösterimi ve aynı ondalıkla yazılır. Projede tek bir tarih ve sayı biçimlendirici olur, her yer onu kullanır.

### 24. Rengi yalnız anlam için kullan
Her satıra farklı renkli ikon kutusu, her etikete farklı renk verilmez. Bitki listesinde yalnız "Bugün sula" kırmızı kaldı, geri kalan her şey griydi. Her durum renginin tek anlamı vardır. Marka rengi yüzeylerde, birincil eylemde ve seçili durumda kullanılabilir.

### 25. Satırı üzerine gelince vurgula
Tıklanabilir satır, fare üzerine geldiğinde hafif bir zemin rengi alır. Vurgu satırın tamamını kaplar ve imleç el olur. Tıklanamayan satırda vurgu olmaz.

### 26. Tek birincil buton
Bir ekranda ya da bölümde tek bir dolu (birincil) buton olur. "İndir", "Çoğalt", "Fatura gönder" üçü de siyahtı. Yalnız "Fatura gönder" dolu kaldı, diğerleri ikincil oldu. Üst köşedeki "Düzenle" de ikincil. Ana eylem her satırda tekrar ediyorsa ona marka renginin yumuşak tonunu ver, kolay bulunsun ama dolu butondan sakin kalsın.

### 27. Yapay zekâ kelimelerini sil
"Zahmetsizce", "sorunsuz", "güçlendirin", "bir üst seviyeye taşıyın", "oyunun kurallarını değiştiren", "son teknoloji hassasiyetle" silinir. "Vardiyalarınızı zahmetsizce planlayın" yerine "Haftayı planla".

### 28. Daha az kenarlık kullan
Kart içinde kart, her alanın çevresinde çerçeve, her değerin etrafında kutu olmaz. Gruplamayı boşluk ve başlıkla yap. Satırlar arasında ince bir ayırıcı yeter. Her grubu çizgili etiket ve değer tablosuna çevirme.

### 29. Her sayfa aynı genişlikte olsun
Sekmeler ya da sayfalar arasında geçince içerik kolonu daralıp genişlemez. Tüm sayfalar aynı en büyük genişliği ve aynı yatay boşluğu kullanır.

### 30. Her şeyi tam hizala
Etiketler, alanlar, butonlar ve başlıklar aynı sol çizgiden başlar. Videodaki formda başlık, iki etiket ve buton birkaç piksel farklı yerden başlıyordu. Ortak bir boşluk ölçeği (4 ya da 8 px katları) kullan, rastgele değer yazma.

## Teslim öncesi denetim

Ekran görüntüsüne bakarak her soruya "evet" diyebilmelisin.

Kimlik:

- `IDENTITY.md` var ya da varsayımlar listelendi, ekran buna uyuyor.
- Logo kapatılınca markayı bilen biri onu yine tanıyor.

UX:

- Ana görev fareyle, parmakla ve klavyeyle baştan sona çalışıyor.
- İlk görünüm ilk soruyu cevaplıyor ve ana eylemi içeriyor.
- Her eylem yerinde karşılık veriyor, hatalar geri alınabiliyor ya da düzeltilebiliyor.
- Boş, hata, dolu ve bitti durumları var.
- Fiyat, zaman ve sonuç tıklamadan önce görünüyor.

Tasarım:

- Yön yorumu dosyada var ve ekran görüntüsünde görünüyor.
- Sayfa başka sektörden bir şirkete uymuyor.
- Tek bir öğe baskın ve küçük resimde bile seçiliyor.
- Marka rengi ya da mürekkep tek bir büyük yüzeyi kaplıyor.
- İmza öğe gerçek bilgi gösteriyor.
- Boş yarım ekran, esnemiş boşluk, erken biten sütun yok.
- Yeniden düzenlenen ekran eskisinin karakterini koruyor ve yan yana konunca daha iyi görünüyor.

Kurallar:

- Ekranın tek cümlelik amacı var ve her öğe ona hizmet ediyor.
- Renkli sol şerit, gradyan, parıltı, emoji ikon, kıvılcım ikonu, çizilmiş fotoğraf yok.
- Eyebrow etiketi ve süs karakteri yok.
- Her rozet bir istisnayı gösteriyor, her canlı nokta gerçekten canlı.
- Uydurma sayı yok. Tarihler ve sayılar tek biçimde.
- Durum renkleri yalnız anlam taşıyan yerde.
- Ekranda tek dolu buton var ve her buton eylemin adını taşıyor.
- Başlık ve metin düz, pazarlama dili ve yapay zekâ kelimesi yok.
- En çok üç yazı boyutu ve bir büyük boyut var.
- Kart içinde kart, modal içinde modal yok. Kenarlık az, gruplama boşlukla.
- Liste satırlarının tamamı tıklanıyor ve üzerine gelince vurgulanıyor.
- Yükleme iskeleti içeriğin şeklinde, yükleme bitince hiçbir şey zıplamıyor.
- Sayfalar aynı genişlikte, öğeler aynı sol çizgide.
- Kaydırma çubuğu ince ve tek kaydırma alanı var.
- Aynı iş için hep aynı bileşen kullanılmış.
