# Holy Rosary

**Pray online: https://binwin6724.github.io/holy-rosary-3d/**

**Android app: [download the APK](https://github.com/Binwin6724/holy-rosary-3d/releases/latest/download/holy-rosary.apk)** (Android 7 or later, [how to install](https://github.com/Binwin6724/holy-rosary-3d/releases/latest))

A Rosary to hold and pray in the browser: 59 beads, crucifix and centrepiece in 3D, with the prayers and mysteries in nine languages. Everything stays on the device. On the website, people can choose to sign in with Google and keep their diary in their own Google Drive; there is no server. Sign-in appears only when the site is built with `VITE_GOOGLE_CLIENT_ID`.

## Run

```powershell
npm install
npm run dev
```

`npm run build` writes the installable, offline-capable app to `dist/`. Any static host with HTTPS will serve it. `npm test` checks the prayer sequence, bead order, calendar, translations and session logic.

Every push to `main` tests, builds and publishes the website (`.github/workflows/pages.yml`).

## Android and iPhone apps

The same app runs inside native shells made with Capacitor (`android/`, `ios/`). They add the phone's own voices for narration, haptics, the Android back button, a screen that stays on while praying, and a second saved copy of intentions and history in the app's files.

Every push also builds both apps on GitHub, opens them on an emulator and simulator, and prays the first beads (`.github/workflows/mobile.yml`, `tests/mobile/`). Under **Actions > Phone apps**, the latest run has:

- `holy-rosary-android`: a test APK, signed with a temporary key.
- `holy-rosary-apk-unsigned`: the release APK for direct download, still to be signed.
- `holy-rosary-play-store-unsigned`: the bundle for Google Play, still to be signed with your own key.
- `holy-rosary-ios-simulator`: the iPhone app for the Mac simulator. An iPhone needs a build signed with an Apple Developer account.

To build locally, use `npm run app:android` (Android Studio) or `npm run app:ios` (Xcode on a Mac). Run `npm run app:sync` after changing web code.

**Google Play:** download the unsigned bundle and sign it with `python scripts/sign-bundle.py unsigned.aab holy-rosary.aab KEY_FOLDER`. The upload key stays outside the repository. Listing text and form answers are in `store/PLAY_LISTING.md`.
**Direct download:** sign the release APK with `python scripts/sign-apk.py unsigned.apk holy-rosary.apk KEY_FOLDER` and attach it to a GitHub release as `holy-rosary.apk`. Always use the same key, or phones will refuse the update.
**App Store:** open the project in Xcode, choose your team under Signing & Capabilities, then Product > Archive.
Raise `versionCode`/`versionName` in `android/app/build.gradle` and the version in Xcode for each release. The app id `com.minlabz.holyrosary` cannot change after the first store release.

## Praying

| | |
|---|---|
| Next bead | Up arrow, Space, swipe up, or touch the bead |
| Previous bead | Down arrow, swipe down, or touch the bead |
| Turn, zoom, straighten | Drag, wheel or pinch, double-click |
| Pause | Escape |

One press or swipe moves one bead. Touching a bead further away asks first. Add `?flat` to the address to see the 2D rosary used when WebGL is missing.

## Structure

- `src/engine`: bead layout, order of prayers, liturgical days. No interface code.
- `src/store`: settings, session, intentions and history, saved in localStorage.
- `src/locales`: one file per language. To add one, copy `en.ts`, add its code to `codes.ts` and its pack to `index.ts`, and add its verses to `src/content/scripture.json`. The tests report anything missing.
- `src/three`: rosary physics, materials, sculpted figures, places of prayer.
- `src/audio`: music and bells (synthesised), narration.
- `src/ui`: screens.

## Narration

Prayers are read by the voices installed on the device. Where a language has no voice, guided mode keeps time silently. Recorded narration can be added per prayer: see `public/audio/narration/README.md`.

## Sources

- Church backdrop: nave of the Roman Catholic cathedral of San Martino, Belluno, by Massi illi (CC0), via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Duomo_di_Belluno_navata.jpg), toned and defocused.
- Environment light and the other backdrops: Poly Haven (CC0): small_cathedral (light only), thatch_chapel, kiara_1_dawn. The cross in the chapel window was added.
- Paintings: public domain, via Wikimedia Commons. Titles and artists are in `src/content/art.ts`.
- Scripture: Douay-Rheims, Clementine Vulgate, Reina-Valera 1909, Segond 1910, Riveduta 1927, Bíblia Livre (CC BY 3.0), Malayalam 1910, Indian Revised Version Hindi and Tamil (CC BY-SA 4.0).
- Fonts: EB Garamond, Alegreya Sans, Noto Serif (SIL OFL).
