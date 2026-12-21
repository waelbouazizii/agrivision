# AGRIVISION

A pocket agronomist. Point your phone's camera at a leaf and AGRIVISION identifies the crop and whether it is healthy or diseased, in real time, entirely on the device.

- **On-device inference.** A MobileNetV2 TensorFlow Lite model runs on every camera frame. Images never leave the phone, and no network connection is needed.
- **38 classes** from the [PlantVillage](https://github.com/spMohanty/PlantVillage-Dataset) dataset, covering 14 crops: apple, blueberry, cherry, corn, grape, orange, peach, bell pepper, potato, raspberry, soybean, squash, strawberry and tomato.
- **Stable results.** A prediction appears only after it repeats across consecutive frames with at least 38% confidence, so the result doesn't flicker.
- **French and English.** The interface starts in French, and a toggle switches it to English.
- **Freeze frame and torch** for checking a result or scanning in low light.

## Tech stack

| Area | Library |
| --- | --- |
| Framework | [Expo](https://expo.dev) SDK 58, React Native 0.88, React 19 |
| Camera and frame processing | `react-native-vision-camera` with `react-native-worklets` |
| Inference | `react-native-fast-tflite` |
| Localization | `i18next` and `react-i18next` |
| UI | `expo-blur`, `expo-linear-gradient`, `react-native-svg`, Manrope font |

## Getting started

### Requirements

- Node.js and npm
- A physical Android or iOS device. The app needs a real camera, so a simulator won't work.
- Android Studio (for Android) or Xcode on macOS (for iOS) to build locally, or an [EAS](https://expo.dev/eas) account to build in the cloud

### Install

```bash
git clone https://github.com/waelbouazizii/agrivision.git
cd agrivision
npm install
```

### Run

The camera and TFLite libraries include native code, so the app **does not run in Expo Go**. It needs a development build:

```bash
npx expo run:android   # or: npx expo run:ios
```

Or build in the cloud with EAS and install the build on your device:

```bash
npx eas-cli@latest build --profile development --platform android
```

After the development build is installed, start the dev server with:

```bash
npx expo start
```

The `android/` and `ios/` folders are generated from `app.json` ([Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/)) and are not committed. Configure native settings in `app.json` instead of editing those folders.

## Project structure

```
App.tsx                      Root: fonts, splash screen, i18n, scanner screen
assets/models/
  plant_disease_mobilenetv2.tflite   The classifier model
  class_names.json                   The 38 output labels, in model order
src/
  screens/ScannerScreen.tsx  Camera view, scan overlay and results
  hooks/usePlantClassifier.ts  Per-frame inference, smoothing and result timeout
  lib/inference.ts           Frame to tensor preprocessing and score decoding
  lib/labels.ts              Turns raw labels into crop and condition names
  components/                UI pieces (result card, shutter, status pill, ...)
  i18n/                      French and English translations
  theme/                     Colors, fonts and spacing
```

## The model

`usePlantClassifier` reads the model's input shape at load time and supports both NCHW (`[1, 3, N, N]`) and NHWC (`[1, N, N, 3]`) layouts. Each frame is center-cropped to a square, resized to the model's input size (224×224 by default) and normalized with ImageNet mean and standard deviation. The output is read either as probabilities or as logits, and logits are passed through softmax.

To use a different model, replace `assets/models/plant_disease_mobilenetv2.tflite` with one that:

- outputs exactly 38 scores, in the order of `assets/models/class_names.json`
- expects RGB input normalized the same way

If the output size doesn't match, the app shows a "model incompatible" notice instead of making predictions. To change the classes themselves, update `class_names.json` and the translations in `src/i18n/translations.ts`.

> AGRIVISION gives an indication, not a diagnosis. Check results with an agronomist before treating crops.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the Expo dev server |
| `npm run android` | Build and run on Android |
| `npm run ios` | Build and run on iOS |
| `npm run lint` | Lint with ESLint |
| `npm run typecheck` | Type-check with TypeScript |

## License

See [LICENSE](LICENSE).
