# FlohPay

Native Flohmarkt-Kassen-App (Expo + React Native) für Android und iOS.

## Start (Expo Go)

```bash
npm install
npx expo start
```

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
