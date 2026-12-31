# Pink & Purple Math Blocks

A lightweight Progressive Web App for learning place value and arithmetic with visual blocks. Built for short, joyful, parent-guided practice on a phone.

## Play locally

Requires Node.js 20+ (no dependencies or installation needed).

```sh
npm test
npm run dev
```

Open http://localhost:4173. The app is also a static site: there is no build step, server API, account, advertising, analytics, or external asset request.

## First playable release (0.1.0)

- Pink groups of exactly ten blocks and purple individual ones; independently change colors in parent settings. If you select the other group's color, they switch so the groups stay distinguishable.
- Guided addition: count each operand, split into tens and ones, combine like colors, and (when needed) exchange ten ones for one ten before answering.
- Three parent-selected levels: Tens & ones, Bigger numbers, Trade a ten. Each generates ten unique addition problems (eight core, two optional bonuses). Warm-ups are easier and later questions get harder; the regrouping level starts with two review questions.
- Answer entry, unlimited retries, stars, celebration after question eight, bonus completion, and a new game.
- Settings, session progress, and the last 100 completed sessions stored locally. No automatic level promotion, timer, leaderboard, or personal information.
- Installable PWA with icons and a service worker that caches the complete app for offline use after the initial successful online load.

## Publish on GitHub Pages

After merging the release PR, open repository **Settings → Pages**. Select **Deploy from a branch**, then **main / (root)**, and save. Wait for GitHub's deployment to complete. This repository's expected public URL is:

https://thompsta.github.io/pink-purple-math-blocks/

Open that published HTTPS URL in Safari on your iPhone. Tap Share (or find Share in the browser menu), choose **Add to Home Screen**, and confirm. Launch it once online before testing Airplane Mode. Install availability and wording vary by iOS version; physical-device verification is still required.

No GitHub Actions workflow or deployment service is required. Pages must be enabled by the repository owner; this pull request does not enable or publish it.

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
