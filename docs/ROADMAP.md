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
