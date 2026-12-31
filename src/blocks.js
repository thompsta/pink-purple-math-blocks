// Ten frames always contain exactly ten cells. Loose ones are visibly separate.
const block = () => '<span class="block" aria-hidden="true"></span>';
export function tenFrames(count) {
  return Array.from({length: count}, () => '<div class="ten-frame" aria-hidden="true">' + Array.from({length: 10}, block).join("") + '</div>').join("");
}
export function oneBlocks(count) {
  return Array.from({length: count}, block).join("");
}
export function group(tens, ones, label, type = "mixed", trading = false) {
  return `<section class="block-group ${type}" aria-label="${label}: ${tens} groups of ten and ${ones} ones">
    <div class="block-area" aria-hidden="true">
      ${tens ? '<div class="ten-frames">' + tenFrames(tens) + '</div>' : ""}
      ${ones ? '<div class="ones-grid ' + (trading ? "trade" : "") + '">' + (trading ? '<div class="trade-frame">' + oneBlocks(10) + '</div>' + oneBlocks(ones - 10) : oneBlocks(ones)) + '</div>' : ""}
      ${!tens && !ones ? '<span class="empty-blocks">0</span>' : ""}
    </div><strong class="group-label">${label}</strong>
  </section>`;
}
