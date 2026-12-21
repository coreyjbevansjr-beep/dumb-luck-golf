# Dumb Luck Golfing

A retro pixel golf game playable at https://coreyjbevansjr-beep.github.io/dumb-luck-golf/.

## Controls

- Aim: Up/Down or mouse
- Face: Left/Right
- Clubs: Q/E or 1-4
- Swing: Space or click three times (start, power, accuracy)
- Mute: M
- Restart hole: R
- Title: Esc

The leaderboard uses Supabase.

## iOS Simulator preview

A Capacitor wrapper lives in `ios/` so the same game can be opened as a native iPhone app. It does not change the GitHub Pages site.

```bash
npm install
npm run ios:sync
npx cap open ios
```

See `ios/README.md` for sync, branding, and offline notes.
