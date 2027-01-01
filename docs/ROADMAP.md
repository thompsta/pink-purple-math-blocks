# Product roadmap

## First release
Keep the game one question at a time. Questions 1–2 warm up, 3–5 practice, 6–7 stretch, and 8 celebrates. Bonus 9 and 10 are individually opt-in. Progress and color preferences remain local; parents choose the level.

The four-step regrouping flow uses the same rules for both rendering and evaluation: split numbers into tens/ones, combine each place, enclose exactly ten loose ones, exchange that frame for a ten, and solve. Ten frames have ten individual cells, not a decorative approximated illustration.

## Subsequent PRs
1. Subtraction without borrowing and then borrowing (trade a ten for ten ones). Verify both the intermediate quantities and the final difference.
2. Fewer visual hints, number-only practice, simple word problems, and optional curriculum progression recommendations based on completed sessions. Keep parent control.
3. Additional preferences (custom palette with contrast checks, adjustable shorter sessions, optional sound effects), richer progress views, and accessibility/device refinements.
4. Optional drag-and-drop blocks and gentle animations, provided the existing button-based accessible workflow remains available.

## Acceptance checks
- Every visual stage conserves value (except removal during future subtraction).
- Unique problems per session, bounded numbers, progressive difficulty.
- No more than eight required questions or ten total.
- Incorrect answers never advance a question.
- Completing question eight is a success regardless of bonus participation.
- Different colors remain distinguishable in settings and the layout.
- Loading, playing and reloading after cache warm-up works offline.
- No child-identifying information, backend, or third-party runtime dependency.
- Check iPhone Safari and standalone mode on a real device as part of release acceptance.


## 0.1.1 — In-app release management

- Parent settings show the installed page version, build date and release title.
- Check on launch and foreground return (throttled to one minute), plus an explicit manual check. New files are precached using a fresh versioned cache.
- Show a ready-update notice only in parent settings or at round completion; activation requires **Update now**. Persist current state before activation and reload, and defer reload if a round resumes or another tab activates the update. Failed or offline checks leave the current app usable. Do not clear localStorage.
- To release a new version, keep the version in `package.json`, `src/release.js` and the unique cache name in `sw.js` in sync; add new runtime assets to the precache list. Update release title/build date and run `npm test`.

### Device release checks

Install the previous release online, start a round and change a setting, then deploy a new version. For the first release with update controls, close/reopen online to activate it. For subsequent releases, verify that a downloaded update does not interrupt the game; confirm **Update now** appears in settings and at completion, applies the new version only after a tap, and preserves saved progress. Verify offline checks fail gracefully, updates in another tab do not reload an active round, and the new app relaunches offline.

Tests simulate registration, download, waiting/activation, failure, timeout, cross-tab controller changes, app event handlers and the cache lifecycle; real iPhone Safari and Home Screen behavior is still a manual release check.

## Parent reset controls (v0.1.2)

Confirmed app-specific restart, progress-only reset and defaults reset. Persist replacement state before changing live state. Validate on a physical iPhone including cancellation, offline use, reopening after reset, and preferences preservation.
