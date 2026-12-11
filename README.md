# Dragon AI

Dragon AI is a cross-device, cloud-powered assistant project.

## Project status

**Preview foundation created.** This repository currently contains an installable Progressive Web App (PWA) shell with a responsive chat interface, theme toggle, browser voice input where supported, and an offline app shell.

Live AI responses are **not connected yet**. The current assistant response clearly identifies preview mode; it does not pretend to be a functioning AI model.

## Run locally

Serve this folder using any static web server, then open the local address in a modern browser. Service workers and PWA installation require HTTPS or localhost.

## Install

- **iPhone/iPad:** deploy the site over HTTPS, open it in Safari, tap Share, then Add to Home Screen.
- **Android:** open the HTTPS site in Chrome and choose Install app / Add to Home screen.
- **Windows/macOS:** open the HTTPS site in a supported browser and use its Install option.

## Planned work

1. Connect a cloud AI provider through a secure server-side API route.
2. Add secure sign-in and synced conversation history.
3. Implement the foreground-only local Dragon wake-word detector described in [WAKE_WORD.md](./WAKE_WORD.md); the current microphone button is still push-to-talk.
4. Package native Android and desktop builds; plan iOS distribution through Apple's supported signing and distribution process.

## Security

Never put an AI provider API key in browser JavaScript or commit it to this repository. Store secrets on the server in environment variables. A deployed backend and provider credentials are required for live AI responses.

## License

Not selected yet.
