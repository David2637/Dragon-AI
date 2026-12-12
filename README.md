# Dragon AI

Dragon AI is a cross-device, cloud-powered assistant project.

## Project status

**Google Gemini live AI integration added.** The PWA sends conversation history to a server-side Vercel function, which calls the Gemini API. The Google API key stays in Vercel environment variables and is never placed in browser code.

## Run locally

Serve this folder using any static web server, then open the local address in a modern browser. Service workers and PWA installation require HTTPS or localhost.

## Install

- **iPhone/iPad:** deploy the site over HTTPS, open it in Safari, tap Share, then Add to Home Screen.
- **Android:** open the HTTPS site in Chrome and choose Install app / Add to Home screen.
- **Windows/macOS:** open the HTTPS site in a supported browser and use its Install option.

## Deployment configuration

Set these Vercel environment variables for Production and Preview:
- `GOOGLE_API_KEY`: your private Google Gemini API key.

Remove the old `OPENAI_API_KEY` variable; Dragon's chat backend no longer uses OpenAI. Redeploy after changing environment variables.

## Wake-word runtime

The browser runtime uses the Heed Wake Word reference implementation (Apache-2.0), ONNX Runtime Web, and local microphone processing. The `Train Dragon wake-word model` GitHub Actions workflow creates a speaker-varied model for the exact phrase `Dragon`, exports the ONNX model and matching `wake.json`, and commits them under `models/dragon/`. The app loads that pair automatically; the manual upload control remains available for testing another model. Wake-word listening is foreground-only and stops when the page is hidden. See [WAKE_WORD.md](./WAKE_WORD.md) and [WAKE_WORD_MODEL.md](./WAKE_WORD_MODEL.md). Upstream Apache-2.0 notices are included in `third_party/heed/`.

## Security

Never put an AI provider API key in browser JavaScript or commit it to this repository. Store secrets on the server in Vercel environment variables. The Vercel API function requires `GOOGLE_API_KEY`. The chat endpoint is intentionally public and has no password gate, so protect your API quota with provider-side limits and monitoring. Never put the API key in GitHub or browser JavaScript.

## License

Not selected yet.
