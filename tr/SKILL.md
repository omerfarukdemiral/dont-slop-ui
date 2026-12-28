---
name: dont-slop-ui
description: Arayüzün yapay zekâ üretimi gibi görünmesini önleyen 30 kural ve teslim öncesi denetim listesi. Bir ekran, panel, form, liste, landing page ya da bileşen tasarlarken, yeniden düzenlerken veya gözden geçirirken MUTLAKA kullan. "slop", "AI gibi duruyor", "arayüzü sadeleştir", "UI'ı düzelt", "unslop", "dont-slop-ui" geçtiğinde de tetiklenir.
---

# dont-slop-ui

Kaynak, Gökhan Kurt'un (@gkurttech) "How to unslop your UI" serisinin üç videosudur. Bölüm 1, 2 ve 3'te onar kural var. Her kural videodaki önce/sonra örneğiyle birlikte yazıldı.

Yazarın uyarısı kuralların önünde gelir. Kurallar körü körüne uygulanmaz. Ekranda geliştiricinin niyeti görünmelidir. Kurallar, yapay zekânın otomatik pilotta ürettiği ve kimsenin kontrol etmediği arayüz içindir. Bir kuralı çiğnemenin gerçek bir nedeni varsa çiğne ve nedenini koda yorum olarak yaz. İyi arayüz tek seferde çıkmaz, birkaç tur bakıp düzelterek çıkar.

## Nasıl kullanılır

1. Ekranı yazmadan önce "Kullanıcı bu ekranda ne yapacak?" sorusunu tek cümleyle cevapla. Bu cümleye hizmet etmeyen her öğe silinmeye adaydır.
2. Ekranı yaz.
3. Ekran görüntüsünü al ve aşağıdaki 30 kuralı sırayla uygula. Her ihlali düzelt.
4. Kural 5'i (eleştir, sonra daha fazla sil) en sona bırak ve ikinci bir tur yap.

## Bölüm 1

### 1. Renkli sol kenarlık yok
Kartların ya da satırların soluna renkli şerit koyma. Videodaki sipariş listesinde her satırın farklı renkte sol kenarı vardı ve hiçbiri bir şey anlatmıyordu. Düz satır yeterli.

### 2. Fazla metni sil
Etiketin altındaki açıklama, formun üstündeki tanıtım paragrafı, butonun altındaki "Bu butona basınca…" notu silinir. "Dışa aktar" formunda yalnız etiketler, alanlar ve buton kaldı. Kullanıcının zaten bildiğini ya da etiketten anlaşılanı tekrar yazma.

### 3. Modalın içinde modal açma
Modal içinden ikinci, üçüncü modal açılmaz. "Misafir ekle" ayrı modal yerine aynı formdaki bir alanın açılır listesi oldu. Akışı yerinde genişlet ya da ayrı sayfaya taşı.

### 4. Düz metin yaz
"Dosyalarınız nihayet özgür", "Nefes alacak alan", "Elveda dağınıklık!" yerine "Dosyalar", "Depolama", "Silinen dosyalar" yazılır. Başlık ve buton ne olduğunu söyler, pazarlama yapmaz. "Hadi başlayalım!" yerine "Dosya yükle".

### 5. Eleştir, sonra daha fazla sil
Ekran bitince her öğeye "Bu olmasa kullanıcı bir şey kaybeder mi?" diye sor. Videodaki rezervasyon ekranından karşılama cümlesi, üç istatistik kutusu, filtre sekmeleri ve her satırdaki "web sitesinden 3 gün önce rezerve edildi" notu silindi. Geriye isim, yer ve tarih kaldı.

### 6. Rozet istisnalar içindir
Her satıra durum rozeti koyma. Sevkiyat listesinde "Teslim edildi", "Zamanında" rozetleri kalktı. Yalnız dikkat isteyen "Gecikti" rozeti kaldı. Normal durum düz metindir, rozet sapmayı gösterir.

### 7. Yerleşim kayması yok
Görsel, veri ya da durum yüklendiğinde altındaki içerik zıplamamalı. Görselin yerini en-boy oranıyla baştan ayır. Buton metni değiştiğinde genişlik sabit kalsın. Hata mesajının yeri önceden ayrılsın.

### 8. Satırın tamamı tıklanabilir olsun
Listede yalnız küçük "Görüntüle" bağlantısı tıklanıyorsa satırın tamamını bağlantı yap. Sağa küçük bir ok (›) koy, ayrı buton koyma.

### 9. Gerçek uygulamaları incele
Yeni bir ekran türü yapmadan önce iyi bilinen üç gerçek uygulamanın aynı ekranına bak. Ödeme ekranında toplam tutar butonun hemen üstündedir, en üstte değil. Alışkanlıkları kopyala, yeniden icat etme.

### 10. Tek iskelet kullan
Yükleme iskeleti gelecek içeriğin şeklinde olur ve her yerde aynı bileşendir. Kart ızgarası iskeleti bir mesaj listesine gelmez. Satır listesinin iskeleti satırdır, avatar varsa yuvarlak yer tutucusu da vardır.

## Bölüm 2

### 11. Parıltı ve gradyan yok
Mor-pembe gradyan kart, parlayan gölge, gradyan buton kullanılmaz. Fiyat kartı düz zemin, koyu metin ve düz siyah butonla daha net okundu.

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
Videodaki randevu kartında yedi farklı punto vardı ve ikiye indirildi. Bir ekranda başlık, gövde ve küçük yazı olmak üzere en çok üç boyut olur. Hiyerarşiyi boyutla değil ağırlık ve renkle kur.

### 18. Alışılmadık karakter kullanma
Başlıkta ¶, §, uzun tire, akıllı tırnak, ok işareti ve benzeri süs karakterleri olmaz. "§ 1 Nasıl geri gönderilir" yerine "Nasıl geri gönderilir". Klavyede olmayan karakter metne girmez.

### 19. Sayı uydurma
"10.000+ mutlu müşteri", "%99,9 çalışma süresi", "10 kat daha hızlı" gibi gerçek olmayan sayılar yazılmaz. Gerçek veri yoksa sayı kutusu da yoktur. Stok uygulaması örneğinde istatistikler yerine gerçek ürün listesi kondu. Uydurma sayı bazen kendini ele verir, %62,3 çalışma süresi günde dokuz saat kesinti demektir.

### 20. Bileşenleri yeniden kullan
Aynı işi yapan kontrol her yerde aynı bileşendir. Bildirim ayarlarında anahtar, onay kutusu, açılır liste ve Açık/Kapalı düğmesi karışıktı, dördü de anahtar oldu. Yeni bileşen yazmadan önce projede var olanı ara.

## Bölüm 3

### 21. Fotoğrafı çizme
Gerçek fotoğraf gereken yere gradyanlı güneş-dağ çizimi, SVG manzara ya da yer tutucu illüstrasyon koyma. Gerçek görsel yoksa görsel alanı da yoktur ya da düz bir yer tutucu kalır.

### 22. Kıvılcım ikonu kullanma
"Özetle", "İyileştir", "Kısalt" butonlarının yanındaki ✨ ikonu silinir. Yapay zekâ özelliği diğer butonlar gibi adıyla durur.

### 23. Tarih ve sayıyı tek biçimde yaz
Aynı tabloda "4 Oca 2027", "01/05/27", "2027-01-06", "7 Ocak" ve "Cuma" bir arada olmaz. Tutarlar da aynı para birimi gösterimi ve aynı ondalıkla yazılır. Projede tek bir tarih ve sayı biçimlendirici olur, her yer onu kullanır.

### 24. Rengi yalnız anlam için kullan
Her satıra farklı renkli ikon kutusu, her etikete farklı renk verilmez. Bitki listesinde yalnız "Bugün sula" kırmızı kaldı, geri kalan her şey griydi. Vurgu rengi tek bir anlam taşır (hata, uyarı, birincil eylem).

### 25. Satırı üzerine gelince vurgula
Tıklanabilir satır, fare üzerine geldiğinde hafif bir zemin rengi alır. Vurgu satırın tamamını kaplar ve imleç el olur. Tıklanamayan satırda vurgu olmaz.

### 26. Tek birincil buton
Bir ekranda ya da bölümde tek bir dolu (birincil) buton olur. "İndir", "Çoğalt", "Fatura gönder" üçü de siyahtı. Yalnız "Fatura gönder" dolu kaldı, diğerleri ikincil oldu. Üst köşedeki "Düzenle" de ikincil.

### 27. Yapay zekâ kelimelerini sil
"Zahmetsizce", "sorunsuz", "güçlendirin", "bir üst seviyeye taşıyın", "oyunun kurallarını değiştiren", "son teknoloji hassasiyetle" silinir. "Vardiyalarınızı zahmetsizce planlayın" yerine "Haftayı planla".

### 28. Daha az kenarlık kullan
Kart içinde kart, her alanın çevresinde çerçeve, her değerin etrafında kutu olmaz. Gruplamayı boşluk ve başlıkla yap. Satırlar arasında ince bir ayırıcı yeter.

### 29. Her sayfa aynı genişlikte olsun
Sekmeler ya da sayfalar arasında geçince içerik kolonu daralıp genişlemez. Tüm sayfalar aynı en büyük genişliği ve aynı yatay boşluğu kullanır.

### 30. Her şeyi tam hizala
Etiketler, alanlar, butonlar ve başlıklar aynı sol çizgiden başlar. Videodaki formda başlık, iki etiket ve buton birkaç piksel farklı yerden başlıyordu. Ortak bir boşluk ölçeği (4 ya da 8 px katları) kullan, rastgele değer yazma.

## Teslim öncesi denetim

Ekran görüntüsüne bakarak her soruya "evet" diyebilmelisin.

- Ekranın tek cümlelik amacı var ve her öğe ona hizmet ediyor.
- Renkli sol şerit, gradyan, parıltı, emoji ikon, kıvılcım ikonu, çizilmiş fotoğraf yok.
- Eyebrow etiketi ve süs karakteri yok.
- Her rozet bir istisnayı gösteriyor, her canlı nokta gerçekten canlı.
- Uydurma sayı yok. Tarihler ve sayılar tek biçimde.
- Vurgu rengi yalnız anlam taşıyan yerde.
- Ekranda tek dolu buton var ve her buton eylemin adını taşıyor.
- Başlık ve metin düz, pazarlama dili ve yapay zekâ kelimesi yok.
- En çok üç yazı boyutu var.
- Kart içinde kart, modal içinde modal yok. Kenarlık az, gruplama boşlukla.
- Liste satırlarının tamamı tıklanıyor ve üzerine gelince vurgulanıyor.
- Yükleme iskeleti içeriğin şeklinde, yükleme bitince hiçbir şey zıplamıyor.
- Sayfalar aynı genişlikte, öğeler aynı sol çizgide.
- Kaydırma çubuğu ince ve tek kaydırma alanı var.
- Aynı iş için hep aynı bileşen kullanılmış.
