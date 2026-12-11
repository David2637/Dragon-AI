# Dragon wake-word implementation

## First target

The first wake-word target is **"Dragon" while the Dragon AI app is open and in the foreground**. Background and locked-screen listening are out of scope for this first milestone.

## Required behaviour

1. Ask for microphone permission only after the user enables wake-word listening.
2. Run a small on-device keyword-spotting model for the phrase "Dragon".
3. Keep audio processing local during standby. Do not stream standby microphone audio to a cloud service.
4. When the detector reports "Dragon", pause it and hand control to the voice-capture flow.
5. Send audio for speech recognition / AI processing only after activation and user consent.
6. Stop microphone capture when the user disables the feature, leaves the supported foreground session, or revokes permission.
7. Release audio buffers and inference resources when idle or stopped.
8. Provide a visible listening indicator, a mute/stop control, and clear permission/error states.

## Current limitation

The current Dragon AI website is a static Progressive Web App. Its microphone button uses the browser SpeechRecognition API for **push-to-talk** input. It is not a local wake-word detector and must not be presented as one. Browser speech recognition may use remote services, varies by browser, and cannot guarantee continuous listening or operation with the screen locked.

A real implementation needs a dedicated on-device keyword-spotting engine and a model that recognises "Dragon". The engine must be selected and tested for each target platform, including memory use, battery use, model licensing, microphone lifecycle, and supported browser/native runtimes. Do not add a vendor SDK or secret key until the provider and licensing requirements are confirmed.

## Platform plan

- **Web/PWA:** foreground-only support if a suitable local inference runtime and model are integrated. Do not promise background or locked-screen operation.
- **iOS:** use a native iOS audio implementation and respect microphone permissions, audio-session rules, and background execution limits. A PWA alone cannot provide Alexa-style always-on listening.
- **Android:** use a native implementation with required microphone foreground-service permissions and a visible notification where applicable.
- **Windows:** use a native microphone/audio capture component with explicit user permission and a user-visible listening control.

## Low-memory design targets

- Keep the chat UI separate from the wake-word inference component.
- Use a small quantised keyword model and a low-rate audio feature pipeline where supported.
- Do not load speech-recognition or AI models during standby.
- Avoid retaining raw audio; use a short rolling buffer only if required by the detector.
- Pause inference immediately after activation or when listening is disabled.
- Measure actual idle RAM and battery use on physical devices before publishing performance claims.

## Acceptance tests

- "Dragon" activates the voice flow in a quiet room and normal background noise.
- Similar-sounding words do not frequently cause false activations.
- Standby microphone audio remains on-device.
- Turning listening off releases the microphone and stops inference.
- The app clearly reports unsupported platform, denied permission, and microphone-in-use states.
- Memory and battery measurements are recorded on representative iPhone, Android, and Windows devices.

## Status

**Specification only — wake-word detection is not implemented yet.** The existing microphone button remains push-to-talk.
