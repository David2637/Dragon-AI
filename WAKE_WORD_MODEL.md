# Dragon wake-word model setup

Dragon AI's wake phrase is exactly **Dragon** (not "Hey Dragon" or "Hey Assistant").

## Detector selected

Dragon will use [Heed Wake Word](https://github.com/AndreiBulzan/heed-wakeword), an Apache-2.0 project that supports custom phrase training and on-device browser inference with ONNX Runtime Web. Its model files are small; choose the small or medium INT8 model for the low-memory target, then measure actual memory and false-trigger performance on devices.

## Why the model is not bundled yet

A wake-word engine is not enough by itself: Dragon needs a model trained for the exact phrase "Dragon". The model must be trained and tested before it can be safely shipped. This repository does not contain a trained Dragon model yet, so wake-word listening is not active.

## Create the Dragon model

1. Open the Heed project: https://github.com/AndreiBulzan/heed-wakeword
2. Follow its linked quick generic trainer in Google Colab, or use its studio/CLI instructions.
3. Set the phrase to exactly `Dragon`.
4. Include varied positive examples and negative examples, including similar-sounding phrases. Use cross-speaker TTS augmentation if the model should work for different voices.
5. Train and evaluate the model. Adjust its threshold to reduce accidental activations.
6. Export the ONNX model and the matching `wake.json` preprocessing configuration.
7. Keep the exported files together. Do not upload microphone recordings or private audio to this public repository.

## Integration requirements

The browser integration must load the matching ONNX model and `wake.json`, capture microphone audio only after the user enables listening, run inference locally, and activate voice capture only after the word "Dragon" is detected. It must stop and release the microphone and inference resources when listening is disabled or the app leaves its supported foreground state.

Do not send standby microphone audio to a cloud service. Do not claim background or locked-screen listening for the PWA. Native iOS and Android apps need their own platform audio lifecycle and permissions.

## Current status

- Wake phrase selected: **Dragon**.
- Engine selected: Heed Wake Word.
- Model training: **not yet completed**.
- Browser detector integration: **not yet active**.
- Existing microphone button: browser push-to-talk only.

The Heed project documents a small model footprint and browser inference, but Dragon AI must still be benchmarked for RAM, battery, detection accuracy, and false activations before making performance claims.
