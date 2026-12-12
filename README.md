# Dragon AI

Dragon AI is a cross-device, cloud-powered assistant project.

## Project status

**Live AI integration added.** The PWA sends conversation history to a server-side Vercel function, which calls the OpenAI Responses API. The OpenAI API key stays in Vercel environment variables and is never placed in browser code.

## Run locally

Serve this folder using any static web server, then open the local address in a modern browser. Service workers and PWA installation require HTTPS or localhost.

## Install

- **iPhone/iPad:** deploy the site over HTTPS, open it in Safari, tap Share, then Add to Home Screen.
- **Android:** open the HTTPS site in Chrome and choose Install app / Add to Home screen.
- **Windows/macOS:** open the HTTPS site in a supported browser and use its Install option.

## Planned work

1. Deploy this repository to Vercel and set `OPENAI_API_KEY` and `DRAGON_ACCESS_CODE` as server environment variables.
2. Add secure sign-in and synced conversation history.
3. Train and bundle the foreground-only local Dragon wake-word model with the GitHub Actions workflow; the app loads `models/dragon/wake.onnx` and its matching `wake.json` automatically. See [WAKE_WORD.md](./WAKE_WORD.md) and [WAKE_WORD_MODEL.md](./WAKE_WORD_MODEL.md).
4. Package native Android and desktop builds; plan iOS distribution through Apple's supported signing and distribution process.

## Wake-word runtime

The browser runtime uses the Heed Wake Word reference implementation (Apache-2.0), ONNX Runtime Web, and local microphone processing. The `Train Dragon wake-word model` GitHub Actions workflow creates a speaker-varied model for the exact phrase `Dragon`, exports the ONNX model and matching `wake.json`, and commits them under `models/dragon/`. The app loads that pair automatically; the manual upload control remains available for testing another model. Wake-word listening is foreground-only and stops when the page is hidden. The first training run is triggered when this workflow is added; it can also be run manually from GitHub Actions. See the upstream [Heed project](https://github.com/AndreiBulzan/heed-wakeword). Upstream Apache-2.0 notices are included in `third_party/heed/`.

## Security

Never put an AI provider API key in browser JavaScript or commit it to this repository. Store secrets on the server in environment variables. The Vercel API function requires `OPENAI_API_KEY` and `DRAGON_ACCESS_CODE` environment variables. Do not put either value in GitHub or browser JavaScript.

## License

Not selected yet.
