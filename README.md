# Pink & Purple Math Blocks

<img src="icons/icon-192.png" alt="Pink & Purple Math Blocks app icon" width="96" height="96">

A lightweight Progressive Web App for learning place value and arithmetic with visual blocks. Built for short, joyful, parent-guided practice on a phone.

**[Open the app](https://thompsta.github.io/pink-purple-math-blocks/)** · [iPhone installation walkthrough](docs/INSTALL.md) · [Companion app: Little Reading Adventures](https://github.com/thompsta/little-reading-adventures)

## How it works

![Illustrated gameplay: 13 plus 14, split into 10, 3, 10, 4, then combine to 20 plus 7 equals 27.](docs/images/gameplay-guide.png)

*Illustrated examples of the gameplay, not device screenshots. The app generates fresh activities each session.*

## Install on your iPhone

No App Store download is needed. Use the published web app and add it to your Home Screen.

![Four steps: open in Safari, tap Share, select Add to Home Screen, turn on Open as Web App if available, then Add.](docs/images/iphone-install-guide.png)

1. **Open in Safari:** [https://thompsta.github.io/pink-purple-math-blocks/](https://thompsta.github.io/pink-purple-math-blocks/)
2. Tap **Share** (in the toolbar or page menu).
3. Scroll down and select **Add to Home Screen**.
4. Turn on **Open as Web App** if the option appears, then tap **Add**.
5. Launch the new app icon while online once; wait until the game loads before trying it offline.

[Full installation walkthrough, including troubleshooting and GitHub Pages setup.](docs/INSTALL.md)

## Restart or reset on this device (v0.1.2)

Open **Parent settings → Reset progress**.

- **Restart current game:** Begin a fresh round, preserving completed-session history, bonus stars and preferences.
- **Reset learning progress:** Clear saved progress, including completion history and bonus stars, while keeping all preferences.
- **Reset to defaults:** Clear all progress and restore original learning and display preferences.

Confirm the action and tap **Back to game** to play the fresh session. Resets only affect this app's local progress record; browser history, other apps and the offline cache stay intact. Resets cannot be undone.

## Updating the app

Already installed? No need to reinstall. Open **Parent settings → App information** to see your current version and build details. Tap **Check for updates** while online, then **Update now** when a new version is ready. A ready-update notice also appears at the end of a round. Updates never automatically reload an active activity; your saved progress and preferences stay on this device.

For this first update-management release, installed older versions do not yet have the update controls. Open the app online, close the Home Screen app and any related open tabs, then reopen it. It may take another online launch before **App information** appears.

## Features (v0.1.2)

- Pink groups of exactly ten blocks and purple individual ones; independently change colors in parent settings. If you select the other group's color, they switch so the groups stay distinguishable.
- Guided addition: count each operand, split into tens and ones, combine like colors, and (when needed) exchange ten ones for one ten before answering.
- Three parent-selected levels: Tens & ones, Bigger numbers, Trade a ten. Each generates ten unique addition problems (eight core, two optional bonuses). Warm-ups are easier and later questions get harder; the regrouping level starts with two review questions.
- Answer entry, unlimited retries, stars, celebration after question eight, bonus completion, and a new game.
- Settings, session progress, and the last 100 completed sessions stored locally. No automatic level promotion, timer, leaderboard, or personal information.
- Installable PWA with icons and a service worker that caches the complete app for offline use after the initial successful online load.

## Play locally

Requires Node.js 20+ (no dependencies or installation needed).

```sh
npm test
npm run dev
```

Open http://localhost:4173. The app is also a static site: there is no build step, server API, account, advertising, analytics, or external asset request.

## Publish on GitHub Pages

If the link above is not live yet, go to [Settings → Pages](https://github.com/thompsta/pink-purple-math-blocks/settings/pages), choose **Deploy from a branch**, select **main / (root)**, and save. Wait for GitHub's deployment to finish. See the [walkthrough](docs/INSTALL.md#repository-owner-publish-or-update-the-app) for details.

## Architecture

- `src/engine.js`: decomposition, regrouping, bounded unique question generation, answer validation.
- `src/blocks.js`: exact-count visual HTML blocks and accessible group labels.
- `src/app.js`: guided game state, interaction, settings and celebration.
- `src/storage.js`: validation, local persistence and completion history.
- `sw.js`, `manifest.webmanifest`, `icons/`: installation and offline shell.
- `tests/`: deterministic and randomized Node tests.

Native browser ES modules and CSS keep the app dependency-free and deployment simple. The math engine and storage functions are independent of the UI, so an eventual framework migration is possible. Keep the service worker cache revision and shell list current when releasing new assets. See [the design and roadmap](docs/ROADMAP.md).

## Data and limitations

Progress is scoped to the origin and browser installation; clearing website data or switching devices can lose it. No sync, no analytics, and no personally identifying data. The first release covers addition only; subtraction and additional curriculum are future increments.
