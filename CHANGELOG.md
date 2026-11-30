# Değişiklik Günlüğü

Panka'nın sürümlerinde nelerin değiştiği burada tutulur. En yeni sürüm en üsttedir.

## [0.1.0] - 2026-11-30

### Eklenenler
- **Yedekleme:** Yan menü → Veriler bölümünden bütün veriler `.json` dosyası olarak paylaşılabiliyor ve geri yüklenebiliyor.
- **Yedek hatırlatması:** Son yedekten 30 gün geçince ana ekranda bir hatırlatma çıkıyor. Hiç yedek alınmadıysa ilk işlemden 30 gün sonra çıkıyor. "Sonra" denince 7 gün ertelenir.
- **Özel tema renkleri:** "Özel" tema seçilince 4 arka plan ve 4 vurgu rengi arasından seçim yapılabiliyor.
- **Altın/dolarla doğrudan ödeme:** Bozdurmanın yanında altın ya da dolarla doğrudan gider girilebiliyor.
- **Cüzdanlar arası transfer:** Karşı cüzdanda nakit ya da banka hesabı, ayrıca transfer tarihi seçilebiliyor.
- **Boş liste ekranları:** Hiç işlem yokken ilk işlemin nasıl ekleneceği anlatılıyor. Arama ya da filtre sonuç vermezse tek dokunuşla temizlenebiliyor.
- **Veri okunamadı ekranı:** Kayıtlı veri bozulursa "Tekrar Dene" ve "Yedekten Geri Yükle" seçenekleri çıkıyor.
- Para hesaplayan servisler için 40 otomatik test (`npm test`).

### Değişenler
- Arama Türkçe karakterlere duyarsız ("dugun" araması "Düğün"ü buluyor) ve sepetteki ürün adlarını da tarıyor.
- Tema adları Türkçe: Sistem, Açık, Koyu, Özel.
- İşlemlere ISO biçiminde zaman bilgisi eklendi (veri şeması 2). Eski veriler açılışta otomatik taşınıyor.
- Çıkış uyarısındayken geri tuşu artık uygulamayı kapatmıyor, uyarıyı kapatıyor.
- Ana ekran, alttaki gezinme çubuğu kadar boşluk bırakıyor.

### Düzeltilenler
- Geçmiş tarihli işlem eklenince, bir işlem silinince ya da başka hesaba taşınınca sonraki işlemlerin "kalan bakiye" değerleri artık doğru güncelleniyor.
- Kurulumda eksi bakiye girilemiyor.
- Yan menüdeki cüzdan listesi web'de görünmüyordu.

### Kaldırılanlar
- Expo şablonundan kalan kullanılmayan bileşenler, hook'lar, görseller ve `reset-project` betiği.

## [0.0.9]
- Modüler klasör yapısı ve kararlılık düzeltmeleri.
- İşlem silme ve düzenlemede bakiyenin eksiye düşmesi engellendi.
