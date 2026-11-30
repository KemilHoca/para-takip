# Gece Raporu: 30.11.2026

Sabah konuştuğumuz 15 maddenin hepsi sırasıyla (🔴 → 🟡 → 🔵) tamamlandı. Hiçbir şey commit'lenmedi.

**Durum:** 33 otomatik test geçiyor, TypeScript ve ESLint temiz, Android paketi sorunsuz derleniyor. Ana akışları web sürümünde tarayıcıda denedim. **Telefonda (APK) denemedim**, bu yüzden aşağıdaki "Telefonda kontrol listesi"ne bir göz atman iyi olur.

---

## 🔴 Önemli

| # | Sorun | Ne yapıldı |
|---|---|---|
| 1–2 | Silme/düzenleme bakiyeyi eksiye düşürüyordu | Dün gece tamamlandı, sen commit'ledin (`bda183d`). |
| 3 | Yedekleme yok | Yan menüye **Veriler** bölümü eklendi: **Yedekle (Dışa Aktar)** bütün verileri `panka-yedek-YYYY-AA-GG.json` dosyası olarak paylaşma penceresine verir (Drive, WhatsApp, Dosyalar…). **Yedekten Geri Yükle** bir dosya seçtirir, içinde kaç cüzdan ve işlem olduğunu söyler, onay alıp verileri değiştirir. Başka bir JSON dosyası ya da uygulamanın daha yeni bir sürümüyle alınmış bir yedek reddedilir. Eski sürümde alınmış bir yedek, migration'lardan geçirilerek açılır. |
| 3 | Veri bozulunca siyah ekran | Artık **"Veriler okunamadı"** ekranı çıkıyor ("Tekrar Dene" ve "Yedekten Geri Yükle"). Bu ekrandayken uygulama hiçbir şey kaydetmiyor, böylece eski veri ezilmiyor. Tema renkleri bozuksa uygulama varsayılana dönüp açılmaya devam ediyor. |
| 4 | "Kalan bakiye" bilgisinin yanlış kalması | Yeni `runningBalanceService`: geçmiş tarihli bir işlem eklenince araya doğru yerleşiyor ve sonraki işlemlerin kalan bakiyeleri kayıyor. Bir işlem silinince ya da başka hesaba taşınınca da aynısı oluyor. Bakiyeyi baştan hesaplamak yerine fark uygulanıyor, çünkü "Bakiyeleri Düzenle" ile yapılan elle düzeltmeler işlem olarak kaydedilmiyor. |

## 🟡 Orta

| # | Sorun | Ne yapıldı |
|---|---|---|
| 5 | Tarihler metin olarak saklanıyordu | İşlemlere ISO biçiminde `timestamp` alanı eklendi. **Şema sürümü 1'den 2'ye çıktı:** eski işlemlere bu alan, mevcut tarih/saat metinlerinden açılışta otomatik ekleniyor. Görüntülenen `date`/`time` metinleri aynen duruyor, sıralama artık `timestamp`'e göre yapılıyor. |
| 6 | Türkçe "İ" arama sorunu | Arama artık Türkçe karakterlere duyarsız: "istanbul" araması "İSTANBUL"u, "dugun" araması "Düğün takısı"nı buluyor. Arama, sepetteki ürün adlarını da tarıyor. Sıralamalar Türkçe alfabeye göre yapılıyor. |
| 7 | Cüzdanlar arası transfer hep nakde gidiyordu | Hedef cüzdanda **nakit ya da banka hesabı** seçilebiliyor, transfer için **tarih** de seçilebiliyor. Pencere uzadığı için kaydırılabilir hâle getirildi. |
| 8 | Altın/dolarla her gider "bozdurma" sayılıyordu | Altın/dolar giderinde artık iki seçenek var: **Yatırım Bozdurma (TL'ye Çevir)** ya da **doğrudan ödeme** (Fatura, Abonelik, Diğer kategorileri). Tutar alanının başlığı birime göre değişiyor ("Tutar (Gram)", "Tutar (Dolar)"). |
| 9 | Kurulumda eksi bakiye | Eksi değerler artık reddediliyor; hangi hesabın sorunlu olduğu söyleniyor. |
| 10 | Çıkış uyarısında geri tuşu uygulamayı kapatıyordu | Artık geri tuşu uyarıyı kapatıyor, uygulamadan yalnızca butonla çıkılıyor. Eski davranışı istersen [ExitConfirmModal.tsx](../src/components/common/ExitConfirmModal.tsx) dosyasında `onRequestClose={onCancel}` satırını `onConfirm` yapman yeterli. |

## 🔵 Kod düzeni

| # | Konu | Ne yapıldı |
|---|---|---|
| 11 | Eski `SafeAreaView` | Ana ekranda ve kurulum ekranında `react-native-safe-area-context` paketine geçildi, elle hesaplanan durum çubuğu boşluğu kaldırıldı. ⚠️ Ana ekran artık alttaki gezinme çubuğunun yüksekliği kadar da boşluk bırakıyor (edge-to-edge açık olduğu için doğrusu bu). |
| 12 | `index.tsx` çok büyüktü | 1.135 satırdan 759 satıra indi. Veri yükleme ve kaydetme `useAppData`, tema renkleri `useThemeColors`, arama/filtre durumu `useFilterState` hook'larına taşındı. Yeni işlem oluşturma mantığı `addTransactionFromForm` servisine geçti. İşlemin türüne (aktarım, yatırım, bozdurma, normal) artık tek bir yerde karar veriliyor: `getNewTransactionKind`. Lint uyarısı da giderildi. |
| 13 | Sepet kategorileri iki yerdeydi | Tek bir kaynağa (`isCartCategory`) bağlandı. |
| 14 | Test yoktu | Jest (`jest-expo`) kuruldu, `npm test` komutu eklendi. `__tests__/` altında **33 test** var: bakiyenin eksiye düşmemesi, kalan bakiye, altınla ödeme, transfer, tutar okuma, Türkçe arama, şema geçişi ve yedek dosyası. |
| 15 | Şablon kalıntıları | Kullanılmayan `src/components/ui/*`, şablon hook'ları ve tema dosyası, `reset-project` betiği ve React logoları silindi. README Panka'yı anlatacak şekilde yeniden yazıldı. |

### Ek olarak bulup düzelttiğim
- **Yan menüdeki cüzdan listesi web'de görünmüyordu.** Ekran yüksekliği dosya yüklenirken okunuyordu; artık bileşenin içinde okunuyor. Android'de sorun yoktu, ama ekran döndürülünce de doğru boyutu alıyor.

---

## Telefonda kontrol listesi
Web'de bunları deneyemedim: yerel tarih seçici, dosya paylaşımı, dosya seçici ve Alert pencereleri web'de çalışmıyor.

1. **Yedekle:** Paylaşma penceresi açılıyor mu, dosya Drive'a ya da telefona kaydediliyor mu?
2. **Geri Yükle:** O dosyayı seçince sayılar doğru mu, onaydan sonra veriler geliyor mu?
3. **Transfer:** Tarih seçici açılıyor mu, pencere küçük ekranda kaydırılabiliyor mu?
4. **Ana ekranın alt kısmı:** Gezinme çubuğuyla çakışma ya da fazla boşluk var mı?
5. **Mevcut verin:** Uygulamayı güncelleyince eski işlemlerin sırası ve tarihleri doğru görünüyor mu? (Şema 2 geçişi)

> Yeni paketler (`expo-file-system`, `expo-sharing`, `expo-document-picker`) native kod içerir. Expo Go'da çalışırlar, ama APK için **yeni bir build** gerekir: `eas build --profile preview --platform android`

## Bilerek yapmadıklarım
- **Kullanılmayan paketleri kaldırmadım** (`expo-haptics`, `expo-symbols`, `expo-web-browser`, `expo-image`, `@react-navigation/bottom-tabs`, `@react-navigation/elements`). Kodda kullanılmıyorlar, ama kaldırmak native build'i etkiler; telefonda deneyebileceğin bir zamanda yapmak daha güvenli.
- **Yan menünün durum çubuğu boşluğu:** Modal içinde olduğu için elle hesaplanan değer bırakıldı. Görünümü değişmesin diye dokunmadım.
- **`eas.json`:** Senin değişikliğin (`autoIncrement`), olduğu gibi duruyor.

## Commit önerisi
Bu değişiklikler v0.1.0 sürümüyle birlikte commit'lenecek. Komutlar ve tag adımları: [v0.1.0-yayin-rehberi.md](v0.1.0-yayin-rehberi.md)

Yeni özellik önerilerim için: [yeni-ozellikler.md](yeni-ozellikler.md)
