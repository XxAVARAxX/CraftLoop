# CraftLoop iPhone and Android apps

These are native app shells (Capacitor) that open the live CraftLoop site, with camera, microphone and photo permissions set up.

- App ID: `app.craftloop.mobile`
- Live site: https://craftloop-mqcv.onrender.com (change `server.url` in `capacitor.config.json` when you add a domain)

## Build

Needs Node 24+.

```bash
cd mobile
npm install
npx cap sync
```

**iPhone** (Mac with Xcode 16+, Apple Developer account):
```bash
npx cap open ios
```
In Xcode: select the App target → Signing & Capabilities → choose your team → Product → Archive → Distribute App → App Store Connect.

**Android** (Android Studio, Google Play Console account):
```bash
npx cap open android
```
Build → Generate Signed Bundle → Android App Bundle (.aab) → upload to Google Play Console.

Store listing text and review answers: see `STORE.md`.
