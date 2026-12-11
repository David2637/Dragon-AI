# Dragon wake-word implementation

Dragon uses the Heed Wake Word engine with a custom model trained for the exact phrase **Dragon**.

## Runtime behaviour

- The app loads `models/dragon/wake.onnx` and the matching `models/dragon/wake.json` automatically.
- The model runs locally in the browser through ONNX Runtime Web.
- Microphone permission is requested only when the user taps **Start listening**.
- Standby audio is processed locally; it is not uploaded to a Dragon AI server.
- When Dragon is detected, wake-word listening stops and the app opens browser speech input for the user's command.
- Listening stops when the user taps Stop, leaves the page, or the page becomes hidden.

## Training

The **Train Dragon wake-word model** GitHub Actions workflow creates and publishes the ONNX model and metadata. It uses Heed (Apache-2.0), Piper multi-speaker TTS positives, and generated distractor negatives. See [WAKE_WORD_MODEL.md](./WAKE_WORD_MODEL.md).

## Platform limitations

This implementation is a foreground-only web/PWA feature. It does not support locked-screen or background wake-word listening. iOS browser microphone and audio-worklet support varies; test on the actual device. Native iOS and Android apps need their own audio lifecycle, permissions, and platform-specific integration.

## Validation still required

Test with several speakers, accents, distances, and background-noise conditions. Tune the threshold if it triggers too often or misses the word. Do not claim production-grade accuracy or low battery/RAM use without measuring it on real devices.
