# Panka — Kişisel Para Takibi

Panka; nakit, banka hesapları, altın ve dolar varlıklarını cüzdan cüzdan takip eden bir mobil uygulamadır. Expo (SDK 54) ve React Native ile yazılmıştır. Bütün veriler telefonda saklanır; internet bağlantısı ya da hesap gerekmez.

## Özellikler

- **Birden çok cüzdan:** Her cüzdanın kendi nakdi, banka hesapları, altını (gram) ve doları vardır.
- **İşlemler:** Gelir, gider, sepetli alışveriş (ürün ürün), hesaplar arası aktarım, altın/dolar alışı, bozdurma ve altın/dolarla doğrudan ödeme.
- **Cüzdanlar arası transfer:** Hedef cüzdanda nakde ya da bir banka hesabına, istenen tarihte.
- **Kalan bakiye:** Her işlem, o anki hesap bakiyesini gösterir. Geçmiş tarihli işlem eklenince ya da bir işlem silinince sonraki bakiyeler kendiliğinden düzelir.
- **Güvenli silme ve düzenleme:** Bir hesabı eksiye düşürecek silme ve düzenlemelere izin verilmez.
- **Arama, filtre ve sıralama:** Türkçe karakterlere duyarsız arama; kategori, hesap türü ve tarihe göre filtre.
- **Yedekleme:** Bütün veriler tek bir `.json` dosyasına aktarılıp geri yüklenebilir (yan menü → Veriler). Son yedek 30 günü geçince uygulama hatırlatır.
- **Tema:** Sistem, açık, koyu ve renkleri seçilebilen özel tema.

## Geliştirme

```bash
npm install
npx expo start
```

| Komut | Ne yapar |
| --- | --- |
| `npm start` | Geliştirme sunucusunu başlatır |
| `npm test` | Birim testlerini çalıştırır (Jest) |
| `npm run lint` | ESLint kontrolü |
| `npx tsc --noEmit` | TypeScript tip kontrolü |

APK almak için: `eas build --profile preview --platform android`

## Klasör yapısı

```
app/index.tsx          Tek ekranlı uygulamanın giriş noktası (Expo Router)
src/
  components/          Ekran parçaları ve pencereler (common, transaction, wallet)
  screens/             Tam ekran sayfalar (cüzdan kurulumu, veri hatası)
  hooks/               Durum yönetimi (useAppData, useFilterState, useThemeColors…)
  services/            İş kuralları: işlemler, doğrulama, kalan bakiye, yedekleme, depolama
  utils/               Tutar biçimlendirme, tarih, kimlik üretimi
  constants/ types/    Kategoriler, renkler ve TypeScript tipleri
__tests__/             Servislerin birim testleri
```

Para hesaplayan bütün kurallar `src/services/` altındadır ve React'tan bağımsız, saf fonksiyonlardır; bu sayede `__tests__/` altında doğrudan test edilirler.

Sürümlerde nelerin değiştiği: [CHANGELOG.md](CHANGELOG.md)

## Veri sürümleri

Kayıtlı verinin yapısı değiştiğinde `src/services/migrationService.ts` içindeki `CURRENT_SCHEMA_VERSION` bir artırılır ve yeni bir geçiş adımı eklenir. Eski sürümden gelen kullanıcıların verisi ve eski yedek dosyaları bu adımlardan geçirilerek yeni yapıya taşınır.
