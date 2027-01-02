# Google Play listing: Holy Rosary

Graphics are in `store/play/` (made by `node scripts/store-assets.mjs`).

| | |
|---|---|
| Package name | `com.minlabz.holyrosary` |
| Type | App, free |
| Category | Lifestyle |
| Website | https://binwin6724.github.io/holy-rosary-3d/ |
| Privacy policy | https://binwin6724.github.io/holy-rosary-3d/privacy.html |

**App name** (30 max)

```
Holy Rosary: Pray in 3D
```

**Short description** (80 max)

```
Pray the Rosary bead by bead on a realistic 3D rosary, in nine languages.
```

**Full description** (4000 max)

```
Hold a rosary in your hand, wherever you are. Holy Rosary shows a lifelike 3D rosary that moves bead by bead as you pray, with the words of each prayer in front of you.

PRAY BEAD BY BEAD
• All 59 beads, the crucifix and the centrepiece, in the traditional order
• Swipe up for the next bead, down to go back
• One swipe always moves one bead, so you never lose count
• Stop at any time and continue later from the same bead

ALL TWENTY MYSTERIES
• Joyful, Luminous, Sorrowful and Glorious, suggested for the day of the week
• A classical painting, a Scripture verse and a short meditation for each mystery
• Time for silence, as long as you choose

NINE LANGUAGES
• English, Malayalam, Tamil, Hindi, Latin, Spanish, French, Italian and Portuguese
• Change language in the middle of a prayer
• Show a second language beside the first, to pray together or to learn

PRAY YOUR WAY
• Traditional: move at your own pace
• Guided: prayers are read aloud and the beads move by themselves
• Silent: only the rosary and the words
• Single decade: when time is short
• Meditation: longer silence with each mystery

MAKE IT YOURS
• Six rosaries: olive wood, rosewood, onyx, pearl, crystal, silver and gold
• Six places to pray, from a candlelit church to a sunrise
• Soft music and bells, larger text, light and dark appearance, reduced motion

KEEP YOUR PRAYER LIFE
• Write private prayer intentions and offer a Rosary for them
• A journal with a calendar of the days you prayed

PRIVATE AND OFFLINE
• Works without internet
• No account, no ads, no tracking
• Your intentions and journal stay on your phone

In Malayalam, every prayer and mystery is read aloud by a voice that comes with the app. Other languages use the voices installed on your phone. If your phone has no voice for a language, the beads still move at the pace of the prayer.

May the peace of Christ be with you.
```

## App content

| Section | Answer |
|---|---|
| Privacy policy | https://binwin6724.github.io/holy-rosary-3d/privacy.html |
| App access | All functionality is available without special access |
| Ads | No |
| Advertising ID | No |
| Content rating | All other app types; "No" to every question |
| Target audience | 13 and over |
| Data safety | Collects and shares no user data (the app has no internet permission) |
| Government, financial, health | None |

## Release

1. Take `holy-rosary-play-store-unsigned` from the latest **Phone apps** run and sign it with `scripts/sign-bundle.py`.
2. Personal developer accounts must first run a **closed test with at least 12 testers for 14 days in a row** before applying for production.
3. Release notes for 1.0.0: `First release: pray all twenty mysteries on a 3D rosary, in nine languages.`

For later uploads, raise `versionCode` and `versionName` in `android/app/build.gradle`.
