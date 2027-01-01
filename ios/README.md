# Dumb Luck Golf for iPhone

This folder is a Capacitor wrapper around the existing web game. The GitHub Pages site still serves the files at the repo root (`index.html`, `classic.html`, and the rest). Nothing in this iOS project changes that deploy.

The app bundles the game locally, so it launches quickly and a round can be played offline. Leaderboards, daily challenges, friends, and the Pro Shop still need a network connection and fail quietly when the phone is offline.

## Sync web changes into the iOS app

From the repo root:

```bash
npm install
npm run ios:sync
```

`npm run ios:sync` copies the current web game into `www/`, injects a native-only bridge for haptics and safe-area polish, then updates the Xcode project.

## Open and run in Xcode

```bash
npm run ios:open
```

Or open `ios/App/App.xcodeproj` after a sync. Choose an iPhone Simulator and press Run.

Command-line build:

```bash
npm run ios:sync
xcodebuild -project ios/App/App.xcodeproj -scheme App -destination 'platform=iOS Simulator,name=iPhone 18 Pro' -configuration Debug build
```

## What the wrapper adds

- Full-screen `WKWebView` with safe-area insets left to the game CSS (`viewport-fit=cover`)
- Golf-green launch screen and home-screen icon using the existing horseshoe logo
- Rubber-band scrolling turned off
- Light native haptics on swing, contact, and holed shots
- Install / fullscreen browser buttons hidden inside the native app

App ID: `com.dumbluckgolf.app`
