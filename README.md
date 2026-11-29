# CV Analyzer

A career-focused mobile app for iOS and Android that reviews your CV, measures ATS compatibility and shows exactly what to improve.

![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-iOS%20%7C%20Android-lightgrey)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

- **PDF upload** — pick a CV in a single tap
- **ATS score** — format, keywords, structure and readability
- **Missing skills** — role-specific skill suggestions
- **Salary estimate** — expected range for the Turkish job market
- **Strengths & weaknesses** — detailed SWOT breakdown
- **History** — quick access to previous analyses
- **OpenAI integration (optional)** — deeper analysis with your own API key; a built-in local engine is used otherwise

## Getting Started

```bash
git clone https://github.com/Taha-ozmn/Cv-Analyzer.git
cd Cv-Analyzer
npm install
npm start
```

Then press `i` for the iOS simulator, `a` for Android, or scan the QR code with [Expo Go](https://expo.dev/go).

## Using OpenAI

1. Open **Settings** in the app
2. Enter your OpenAI API key
3. Upload a CV — the analysis runs on `gpt-4o-mini`

The key is stored on the device with SecureStore. Without a key, the local analysis engine is used.

## Tech Stack

| Area | Technology |
|------|------------|
| Framework | React Native 0.81, Expo SDK 54 |
| Navigation | Expo Router |
| Language | TypeScript |
| Storage | AsyncStorage, SecureStore |
| UI | Reanimated, Linear Gradient, SVG |

## Project Structure

```
app/                  # Screens (Expo Router)
├── index.tsx         # Upload
├── analysis/[id].tsx # Analysis result
├── history.tsx
└── settings.tsx
src/
├── components/       # UI components
├── services/         # Analysis engines, PDF extraction, storage
├── theme/            # Colors and typography
├── constants/
└── types/
```

## Building for Release

```bash
npm install -g eas-cli
eas build --platform all
```

## License

[MIT](LICENSE)

---

## Türkçe

**CV Analyzer**, CV'nizi inceleyip ATS uyumluluğunu ölçen ve nelerin geliştirilmesi gerektiğini gösteren, iOS ve Android'de çalışan bir mobil uygulamadır. ATS skoru, eksik beceriler, Türkiye piyasasına göre maaş tahmini, güçlü/zayıf yönler ve analiz geçmişi sunar. İsteğe bağlı olarak kendi OpenAI API anahtarınızla daha detaylı analiz yapılabilir.

**Kurulum:** `npm install` ardından `npm start`; Expo Go ile QR kodu tarayın.

---

Developed by [Taha Emre Özmen](https://github.com/Taha-ozmn)
