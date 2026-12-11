# Dragon wake-word model

Dragon's wake phrase is exactly **Dragon**.

## Automatic model training

The repository includes a GitHub Actions workflow named **Train Dragon wake-word model**. It:

1. Creates a Heed project with the phrase `Dragon`.
2. Downloads the Piper multi-speaker English voice.
3. Creates seed positive and negative speech samples.
4. Trains a medium-size model with multi-speaker TTS positives and automatically generated distractor negatives.
5. Exports the ONNX model and its matching `wake.json`.
6. Publishes the pair in `models/dragon/`.

The workflow uses the open-source [Heed Wake Word](https://github.com/AndreiBulzan/heed-wakeword) project (Apache-2.0). No microphone recordings or API keys are needed for this synthetic training path.

## Files used by Dragon AI

- `models/dragon/wake.onnx` — browser inference model.
- `models/dragon/wake.json` — matching preprocessing and trigger configuration. Its phrase field must be exactly `Dragon`.

The web app loads these files automatically when they are present. You can still use the upload control to test another matching ONNX/JSON pair.

## Important limitations

- The model is synthetic-voice trained and still needs real-world testing with different people, microphones, accents, and background noise. Do not assume it is production-accurate until it passes those tests.
- The PWA only listens while it is open and visible in the foreground. It does not listen while the phone is locked or the app is in the background.
- Standby audio is processed locally by the browser detector. Speech recognition after a wake-word trigger is a separate browser feature and may use the browser's speech service.
