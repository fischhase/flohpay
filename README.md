# FlohPay

Native Flohmarkt-Kassen-App (Expo + React Native) für Android und iOS.

## Start (Expo Go / Windows)

On an existing clone, pull the peer-dep fix then install (plain `npm install`, no `--legacy-peer-deps`):

```bash
git pull
npm install
npm start
```

(`npm start` → `expo start`. Fresh clone: `git clone https://github.com/fischhase/flohpay.git` then `npm install` / `npm start`.)

React / react-dom are pinned to Expo SDK 58’s `19.3.0` (with npm `overrides`) so Windows does not hit ERESOLVE against `react-dom@19.3.1`.

QR-Code mit Expo Go scannen (Android / iPhone).

## Typecheck

```bash
npm run typecheck
```

## Store builds (EAS)

Siehe `eas.json` und `/cursor/stores/self/internal/flohpay-build.md`.

```bash
npx eas-cli login
npx eas-cli build:configure   # setzt echte projectId
npm run eas:build:preview
npm run eas:build:production
```
