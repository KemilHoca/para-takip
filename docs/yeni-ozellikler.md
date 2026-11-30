# Panka: Yeni Özellik Planı

Kodu baştan sona okuduktan sonra Panka için önerdiğim özellikler aşağıda. Öneriler, kullanıcıya en çok fayda sağlayanlar ve şu anki altyapıyla en kolay yapılabilenler önce gelecek şekilde sıralı.

**Boyut:** S = birkaç saat · M = 1–2 gün · L = birkaç gün ve üstü

---

## Önerim: ilk üç
1. **Toplam servet (altın ve dolar dahil)**: Bugün ana ekrandaki "Toplam (TL)" altını ve doları hiç saymıyor. Bu, en çok yanıltan eksik.
2. **Aylık özet ve grafikler**: Bu gece eklenen `timestamp` alanı sayesinde artık kolayca yapılabiliyor; uygulamanın asıl değerini gösterecek ekran bu.
3. **Özel tema renk seçici**: Hızlı ve görünür bir kazanım. Şu an "CUSTOM" teması seçilebiliyor ama rengi değiştirmenin bir yolu yok.

---

## 1. Toplam servet: kur ile altın ve dolar · M
**Sorun:** "Toplam (TL)" yalnızca nakit ve bankayı topluyor. 10 gram altını ve 500 doları olan bir kullanıcı servetini olduğundan çok düşük görüyor.

**Öneri:**
- Yan menüye "Kurlar" ayarı: gram altın ve dolar kuru. Başta elle girilir, istenirse ileride internetten çekilir.
- Toplam bakiye: `nakit + bankalar + altın × gram fiyatı + dolar × kur`. Kurun en son ne zaman güncellendiği de gösterilir.
- Bozdurma ve yatırım alışlarında girilen tutarlardan "son işlem kuru" otomatik öğrenilebilir; böylece kullanıcı hiç kur girmeden de yaklaşık bir değer görür.

**Teknik:** Yeni `rates` alanı eklenir ve şema 3'e çıkar. İnternetten kur çekme ileride ayrı bir adım olabilir; o zaman ağ izni ve hata durumları da düşünülmeli.

## 2. Aylık özet ve grafikler · M–L
- Yeni bir "Özet" ekranı: seçilen ayın toplam geliri, gideri ve farkı; bir önceki ayla karşılaştırma.
- Kategorilere göre gider dağılımı (halka grafik) ve son 6 ayın gelir/gider çubukları.
- "En çok harcadığın yer" listesi (`placeName` alanından).

**Teknik:** Uygulamada şu an tek ekran var. Expo Router ile ikinci bir ekran (`app/ozet.tsx`) ya da alt sekmeler eklenebilir; `@react-navigation/bottom-tabs` zaten yüklü. Grafik için `react-native-svg` tabanlı küçük bir kütüphane gerekir. Hesaplamalar saf bir `statisticsService` içinde yapılıp test edilir.

## 3. Özel tema renk seçici · S
`COLORS.customBgs` ve `customBtns` listeleri tanımlı, ama hiçbir ekranda kullanılmıyor. "CUSTOM" teması seçilince yan menüde 4 arka plan ve 4 buton rengi seçeneği gösterilir. Kayıt altyapısı (`customColors`) zaten hazır.

## 4. Aylık bütçe ve limitler · M
- Kategori başına aylık limit (örneğin Market 6.000 TL).
- Ana ekranda ilerleme çubukları; limit %80'i geçince sarı, aşınca kırmızı.
- Yeni gider eklerken: "Bu ay Market bütçenin %92'sini kullandın."

## 5. Tekrarlayan işlemler · M
Maaş, kira, fatura ve abonelikler her ay elle giriliyor.
- İşlem kaydederken "Her ay tekrarla" seçeneği.
- Uygulama açılınca vadesi gelen işlemler listelenir: "Bugün kira günü, eklensin mi?" Böylece otomatik ekleme yerine kullanıcı onayı alınmış olur; bakiye kontrolü de bu sayede atlanmaz.
- İleride `expo-notifications` ile hatırlatma bildirimi.

## 6. Bakiye düzeltmelerini işlem olarak kaydetme · S–M
"Bakiyeleri Düzenle" ile yapılan değişiklikler bugün hiçbir iz bırakmıyor. Kayıp para fark edilmiyor, kalan bakiye hesabı da elle düzeltmeleri bilemiyor.
- Düzenleme sonrasında her değişen hesap için otomatik bir "Bakiye Düzeltme" işlemi (artı ya da eksi) oluşturulur.
- Bu sayede geçmiş tamamen tutarlı olur ve kullanıcı "nereye gitti bu para?" sorusunun cevabını görür.

## 7. Borç ve alacak takibi · M
"Ahmet'e 500 TL borç verdim" ya da "Ayşe'ye 1.000 TL borcum var."
- Kişi bazlı liste, kısmi ödemeler, kapanan borçlar.
- Borç verince nakitten düşer, geri alınınca geri gelir; bunlar mevcut aktarım altyapısıyla bağlanabilir.

## 8. Kredi kartı hesabı · L
Bugün banka hesapları eksiye düşemiyor (bu doğru). Ama kredi kartı doğası gereği "borç" bakiyesiyle çalışır.
- Ayrı bir hesap türü: limit, hesap kesim günü, son ödeme günü.
- Kartla harcama borcu artırır, banka hesabından kart ödemesi borcu azaltır.
- Taksitli alışveriş: bir harcamanın aylara bölünmesi.

Bu, veri modelinde en büyük değişikliği gerektiren öneri; diğerlerinden sonra yapılması daha güvenli.

## 9. Uygulama kilidi (PIN / parmak izi) · S
Finansal veriler için beklenen bir özellik. `expo-local-authentication` ile açılışta ve uygulama arka plandan dönünce kilit. Ayarlardan açılıp kapatılır.

## 10. Otomatik yedek hatırlatması · S
Bu gece eklenen yedekleme elle yapılıyor. Uygulama, son yedeğin tarihini saklar ve 30 günü geçince ana ekranda nazik bir hatırlatma gösterir: "Son yedeğin 34 gün önce. Şimdi yedekle?"

## 11. CSV / Excel'e aktarma · S
Seçilen tarih aralığındaki işlemleri `.csv` olarak paylaşma (Excel'de açılır). Yedekleme için yazılan dosya ve paylaşım altyapısı aynen kullanılır.

## 12. Kullanıcı tanımlı kategoriler · M
Kategoriler şu an koda sabit yazılı (`EXPENSE_CATEGORIES`). Kullanıcı kendi kategorisini (ikon ve renk dahil) ekleyebilir, düzenleyebilir ve gizleyebilir. Eski işlemlerin kategori adları korunur.

---

## Küçük iyileştirmeler (her biri S)
- **Tutar düzenleme:** Bugün düzenlemede yalnızca ad, kategori ve hesap değişebiliyor. Tutar da değişebilmeli; yeni bakiye kontrolü ve kalan bakiye servisi buna hazır.
- **İşlemi kopyala:** Sık tekrarlanan bir harcamayı tek dokunuşla yeniden girmek.
- **Tarih aralığı filtresi:** Bugün tek bir gün seçilebiliyor; "bu ay" ya da "son 7 gün" gibi seçenekler eklenebilir.
- **Boş liste ekranı:** İlk açılışta "İşlem bulunamadı" yerine "İlk işlemini eklemek için + butonuna dokun".
- **Kullanılmayan paketlerin temizliği:** Gece raporunda saydığım altı paket. Bir sonraki APK build'inden önce yapılırsa uygulama boyutu küçülür.

---

## Önerilen yol haritası
| Sürüm | İçerik |
|---|---|
| **0.1.0** | Bu geceki düzeltmeler + özel tema renk seçici + yedek hatırlatması + boş liste ekranı |
| **0.2.0** | Toplam servet (kurlar) + bakiye düzeltme işlemleri + tutar düzenleme |
| **0.3.0** | Aylık özet ve grafikler + bütçe limitleri |
| **0.4.0** | Tekrarlayan işlemler + uygulama kilidi + CSV aktarma |
| **Sonrası** | Borç/alacak, kredi kartı, kullanıcı tanımlı kategoriler |

Hangisinden başlamak istediğini söylersen, o özelliğin ayrıntılı tasarımını (ekranlar, veri değişikliği, testler) çıkarıp birlikte ilerleyebiliriz.
