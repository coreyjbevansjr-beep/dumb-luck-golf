# Dumb Luck Golf for iOS

This folder is a Capacitor wrapper around the existing Dumb Luck Golf web game. The live site at [dumbluckgolf.com](https://dumbluckgolf.com) is unchanged: GitHub Pages still serves the files in the repository root.

The iOS app copies those same game files into a local bundle, so it launches quickly and a round can be played offline. Daily challenges, leaderboards, accounts, and friends still need a network connection and fall back to the game’s existing offline messages when they cannot be reached.

## Preview in Xcode

Requirements: macOS, Xcode 27 or newer, Node 24 or newer.

```bash
npm install
npm run ios:sync
npx cap open ios
```

In Xcode, choose an iPhone Simulator and press Run.

`npm run ios:sync` does three things:

1. Copies the current web game into `www/`
2. Adds the native-only `native-bridge.js` glue (haptics, external links, splash/status bar)
3. Copies `www/` into the Xcode project with `npx cap sync ios`

After you change the web game, run `npm run ios:sync` again before rebuilding.

## Branding

- App icon and launch screen use the existing horseshoe/star mark
- Colors: golf green `#14462D`, gold `#D4AF37`, black, and white
- Launch screen is intentionally plain: green field, centered logo

## Notes

- Safe-area handling comes from the game’s existing `viewport-fit=cover` layout plus Capacitor’s edge-to-edge WebView (`contentInset: never`)
- Native haptics fire on swing, ball land, and cup drop. Classic mode’s existing haptics setting is honored
- External links (shop checkout, Instagram, YouTube) open in the system browser
- Bundle ID: `com.dumbluckgolf.app`
