# Recorded narration

The app reads prayers with the best voice on the device. To use human recordings instead, put
audio files here and list them in `manifest.json`:

```json
{
  "ml": {
    "sign": "ml/sign.mp3",
    "creed": "ml/creed.mp3",
    "ourFather": "ml/ourFather.mp3",
    "hailMary": "ml/hailMary.mp3",
    "gloryBe": "ml/gloryBe.mp3",
    "fatima": "ml/fatima.mp3",
    "salve": "ml/salve.mp3",
    "concluding": "ml/concluding.mp3",
    "joyful-1": "ml/joyful-1.mp3"
  }
}
```

Languages: en, ml, ta, hi, la, es, fr, it, pt. Mystery clips are `joyful-1` to `glorious-5`.
Anything not listed falls back to the device voice. Files are cached for offline use at build time.
Only add recordings you hold the rights to.

## Malayalam

The prayers and mysteries in `ml/` were generated with ElevenLabs (model `eleven_v3`, library voice "Solly
Rajan Philips") from the text in `src/locales/ml.ts`. A mystery clip reads only the meditation. If that text
changes, make the clip again and even out the volume.
