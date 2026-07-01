# CV Analyzer

Kariyer odaklı, iOS ve Android'de çalışan profesyonel CV analiz uygulaması.

## Özellikler

- **PDF CV Yükleme** — Tek dokunuşla PDF seçimi
- **ATS Uyumu** — Format, anahtar kelime, yapı ve okunabilirlik skoru
- **Eksik Beceriler** — Role özel beceri önerileri
- **Maaş Tahmini** — Türkiye piyasasına göre tahmini aralık
- **Güçlü/Zayıf Yönler** — Detaylı SWOT analizi
- **Analiz Geçmişi** — Önceki analizlere hızlı erişim
- **OpenAI Entegrasyonu** — API anahtarı ile gerçek AI analizi (opsiyonel)

## Kurulum

```bash
cd ~/Projects/cv-analyzer
npm install
npm start
```

Ardından:
- **iOS**: `i` tuşuna basın veya Expo Go ile QR kodu tarayın
- **Android**: `a` tuşuna basın veya Expo Go ile QR kodu tarayın

## OpenAI Kullanımı

1. Uygulamada **Ayarlar** ekranına gidin
2. OpenAI API anahtarınızı girin (`sk-...`)
3. CV yükleyin — analiz GPT-4o mini ile yapılır

API anahtarı yoksa yerel mock analiz motoru devreye girer.

## Teknoloji

- React Native + Expo SDK 57
- TypeScript
- Expo Router
- AsyncStorage + SecureStore

## Proje Yapısı

```
app/              # Ekranlar (Expo Router)
src/
  components/     # UI bileşenleri
  services/       # Analiz, PDF, depolama
  theme/          # Renkler, tipografi
  types/          # TypeScript tipleri
```

## Mağaza Yayını

Production build için:

```bash
npx expo prebuild
npx expo run:ios
npx expo run:android
```

EAS Build ile:

```bash
npm install -g eas-cli
eas build --platform all
```
