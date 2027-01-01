import {createUpdates,updatePanel} from "./updates.js";
import {RELEASE} from "./release.js";
import { LEVELS, CORE, MAX, describe, finalStage, isCorrect } from "./engine.js";
import { COLORS, restore, persist, recordCompletion, freshSession, resetState } from "./storage.js";
import { group } from "./blocks.js";

const root = document.getElementById("app");
let storage;
try { storage = window.localStorage; } catch { storage = null; }
const data = restore(storage);
let screen = "game", answer = "", wrong = false, storageOK = true, pendingLevel = null, resetStatus = "";
const current = () => data.session;
const levelTitle = id => LEVELS.find(l=>l.id===id).title;

const updates=createUpdates({
  serviceWorker:window.isSecureContext?globalThis.navigator?.serviceWorker:null,
  canReload:()=>screen==="settings"||Boolean(current()?.complete),
  beforeApply:()=>{
    if(!current()?.complete&&answer&&!current()?.solved)return "Finish or clear the current answer before updating.";
    if(pendingLevel)return "Apply or cancel the pending level change before updating.";
    save();if(!storageOK)return "Progress could not be saved. Try again before updating.";
    return "";
  },
  reload:()=>window.location.reload(),
  onChange:state=>{
    const panel=root.querySelector("[data-app-updates]");
    if(panel)panel.innerHTML=updatePanel(state,RELEASE,panel.dataset.appUpdates==="notice");
  }
});
function appUpdates(notice=false){return `<div class="app-updates" data-app-updates="${notice?"notice":"settings"}">${updatePanel(updates.state(),RELEASE,notice)}</div>`;}
function newSession(level = data.settings.level) {
  data.settings.level = level;
  data.session = freshSession(level);
  answer = ""; wrong = false; screen = "game"; pendingLevel = null;
  save(); render();
}
function save() { storageOK = persist(storage, data); }
function renderHeader() {
  return `<header class="topbar">
    <div class="wordmark"><span class="logo" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>Pink &amp; Purple <b>Math</b></span></div>
    <button class="icon-button" data-action="${screen === "settings" ? "close-settings" : "settings"}" aria-label="${screen === "settings" ? "Return to game" : "Parent settings"}">${screen === "settings" ? "✕" : '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m10 2-.5 2.5-2 .9-2.2-1.4L2 8l2.3 1.7v2.6L2 14l3.3 4 2.2-1.4 2 .9.5 2.5h4l.5-2.5 2-.9 2.2 1.4 3.3-4-2.3-1.7V9.7L22 8l-3.3-4-2.2 1.4-2-.9L14 2Z" transform="translate(0 1)"/></svg>'}</button>
  </header>`;
}
function renderProgress(s) {
  const completed = s.index + Number(s.solved);
  return `<div class="progress-top"><span>${levelTitle(s.level)}</span><strong>${s.index < CORE ? "Question " + (s.index + 1) + " of " + CORE : "Bonus " + (s.index - CORE + 1) + " of 2"}</strong></div>
    <div class="progress" role="progressbar" aria-label="Core questions completed" aria-valuemin="0" aria-valuemax="${CORE}" aria-valuenow="${Math.min(CORE, completed)}">${Array.from({length:CORE}, (_,i)=>`<i class="${i < completed ? "done" : i === s.index ? "active" : ""}"></i>`).join("")}</div>`;
}
function renderGame(s) {
  if (s.complete) return renderCompletion(s);
  const q = s.questions[s.index], d = describe(q.a,q.b), step = s.stage, last = finalStage(q);
  const instructions = [
    "Find the tens and the ones in each number.",
    "Break each number into tens and ones.",
    d.trade ? "Ten ones can become one new ten!" : "Add the tens. Then count on with the ones.",
    "Now add your tens and your leftover ones."
  ];
  let visual, equation, nextLabel;
  if (step === 0) {
    visual = group(d.left.tens,d.left.ones,q.a) + group(d.right.tens,d.right.ones,q.b);
    nextLabel = "Break apart the numbers";
  } else if (step === 1) {
    visual = group(d.left.tens,0,d.left.tens*10,"tens") + group(0,d.left.ones,d.left.ones,"ones") +
             group(d.right.tens,0,d.right.tens*10,"tens") + group(0,d.right.ones,d.right.ones,"ones");
    equation = [d.left.tens*10,d.left.ones,d.right.tens*10,d.right.ones].join(" + ");
    nextLabel = "Put the colors together";
  } else if (step === 2) {
    visual = group(d.tens,0,d.tens*10,"tens") + group(0,d.ones,d.ones,"ones",Boolean(d.trade));
    equation = d.tens*10 + " + " + d.ones + " = ?";
    nextLabel = "Trade 10 ones for a ten";
  } else {
    visual = group(d.finalTens,0,d.finalTens*10,"tens") + group(0,d.finalOnes,d.finalOnes,"ones");
    equation = d.finalTens*10 + " + " + d.finalOnes + " = ?";
  }
  return `<section class="game-card">
    ${renderProgress(s)}
    <div class="stepper" aria-label="Step ${step+1} of ${last+1}">${["Count","Split","Combine",...(d.trade?["Trade"]:[])].map((name,i)=>`<span class="${i===step?"selected":i<step?"passed":""}">${i<step?"✓ ":""}${name}</span>`).join("")}</div>
    <h1 class="problem">${q.a} <span>+</span> ${q.b} <span>=</span> ${s.solved ? d.answer : "?"}</h1>
    <p class="instruction">${instructions[step]}</p>
    <div class="legend"><span><i class="legend-ten"></i> Tens</span><span><i class="legend-one"></i> Ones</span></div>
    <div class="groups ${step===1?"split":""}">${visual}</div>
    ${equation ? `<p class="equation">${equation.replace("?",s.solved?d.answer:"?")}</p>` : ""}
    ${step < last ? `<button class="primary" data-action="step"> ${nextLabel} <span aria-hidden="true">→</span></button>` :
      s.solved ? `<div class="feedback success" role="status">⭐ Amazing job! ${d.answer} is correct!</div><button class="primary" data-action="next">${s.index===CORE-1?"Celebrate!":s.index===MAX-1?"Finish bonus!":"Next question"} <span aria-hidden="true">→</span></button>` :
      `<form id="answer-form"><label class="answer-label" for="answer">Your answer</label><div class="answer-row"><input id="answer" name="answer" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" placeholder="?" value="${answer}"><button class="primary check" type="submit">Check!</button></div></form>
      <p class="feedback ${wrong?"retry":""}" id="feedback" role="status">${wrong?"Try again! Count the tens, then count on with the ones.":""}</p>`}
    <div class="game-footer"><button class="quiet" data-action="back" ${step===0||s.solved?"disabled":""}>‹ Back</button><span aria-label="${Math.min(CORE,s.index+Number(s.solved))} stars earned" class="stars">${Array.from({length:CORE},(_,i)=>`<span class="${i<s.index+Number(s.solved)?"earned":""}">★</span>`).join("")}</span></div>
  </section>`;
}
function renderCompletion(s) {
  const bonus = Math.max(0,s.index+1-CORE);
  return `<section class="game-card completion">
    <div class="celebrate-art" aria-hidden="true"><span>✦</span><span>★</span><span>✦</span></div>
    <h1>${bonus === 2 ? "Bonus superstar!" : "You did it!"}</h1>
    <p>Eight questions complete. Look at all those stars!</p>
    <div class="celebration-stars" aria-label="8 stars earned">★★★★<br>★★★★</div>
    ${bonus ? `<p class="bonus-earned">+ ${bonus} bonus star${bonus===1?"":"s"} ⭐</p>` : ""}
    ${s.index<MAX-1 ? '<button class="primary" data-action="bonus">Try a bonus question →</button>' : ""}
    <button class="secondary" data-action="new">Play a new game</button>
    ${appUpdates(true)}
    <p class="small">Great thinking today. Take a break whenever you like!</p>
  </section>`;
}
function resetPanel(){
  const name="Math Blocks";
  return `<section class="reset-panel" aria-labelledby="reset-heading"><h2 id="reset-heading">Reset progress</h2>
    <p>Reset only this app on this device. No browser history or other apps are affected.</p>
    
    <button class="secondary" data-action="reset-round" >Restart current game</button>
    <p class="reset-note">${name}: A new math session starts; your completed-session history and bonus stars stay saved.</p>
    <button class="secondary reset-destructive" data-action="reset-progress" >Reset learning progress</button>
    <p class="reset-note">Clear session history and bonus stars. Keep block colors and learning level.</p>
    <button class="secondary reset-destructive" data-action="reset-defaults" >Reset to defaults</button>
    <p class="reset-note">Clear session history and bonus stars, and restore original colors and level.</p>
    <p class="reset-status" role="status" aria-live="polite">${resetStatus}</p></section>`;
}
function performReset(kind){
  if(screen!=="settings")return;
  const message=kind==="round"?"Restart Math Blocks with a fresh session? History and preferences stay saved.":
    kind==="progress"?"Clear ALL math progress, completed-session history and bonus stars on this device? Preferences stay saved. This cannot be undone.":"Clear ALL math progress and restore the original block colors and learning level? This cannot be undone.";
  if(!confirm(message+(pendingLevel?" Your pending level choice will be discarded.":"")))return;
  const next=resetState(data,kind);if(!next)return;
  if(!persist(storage,next)){
    storageOK=false;resetStatus="Reset could not be saved. Your current progress and settings have not been changed. Try again.";render();return;
  }
  Object.assign(data,next);storageOK=true;answer="";wrong=false;pendingLevel=null;
  resetStatus=kind==="round"?"Fresh round ready. Tap Back to game.":kind==="progress"?"Learning progress cleared. Your preferences are unchanged.":"Progress and preferences reset to their original defaults.";
  render();
}
function renderSettings() {
  const palette = key => COLORS.map(([name,color])=>`<button class="swatch ${data.settings[key].toLowerCase()===color?"chosen":""}" data-color="${color}" data-key="${key}" style="--swatch:${color}" aria-label="${name} for ${key==="ten"?"tens":"ones"}" aria-pressed="${data.settings[key].toLowerCase()===color}">${data.settings[key].toLowerCase()===color?"✓":""}</button>`).join("");
  const level = pendingLevel || data.settings.level;
  return `<section class="game-card settings">
    <h1>Parent settings</h1>
    <h2>Block colors</h2>
    <div class="setting-label"><span>Tens</span><span>Groups of ten</span></div><div class="palette">${palette("ten")}</div>
    <div class="setting-label"><span>Ones</span><span>Single blocks</span></div><div class="palette">${palette("one")}</div>
    <div class="groups preview">${group(1,0,10,"tens")}${group(0,4,4,"ones")}</div>
    <h2>Learning level</h2>
    <div class="level-list">${LEVELS.map((l,i)=>`<button class="level-option ${level===l.id?"selected":""}" data-level="${l.id}" aria-pressed="${level===l.id}"><span class="level-number">${i+1}</span><span><strong>${l.title}</strong><small>${l.detail}</small></span><span class="level-check">${level===l.id?"✓":""}</span></button>`).join("")}</div>
    ${pendingLevel ? '<p class="small">Changing levels starts a fresh session.</p><button class="primary" data-action="apply-level">Start this level</button>' : ""}
    <div class="history"><h2>Progress on this device</h2><div><strong>${data.history.length}</strong> completed sessions <span>·</span> <strong>${data.history.reduce((n,h)=>n+h.bonus,0)}</strong> bonus stars</div></div>
    ${resetPanel()}
    <details><summary>Install on iPhone</summary><p>Open in Safari, tap Share, then Add to Home Screen. After the first successful load, you can play offline.</p></details>
    ${appUpdates()}
    <button class="primary" data-action="close-settings">Back to game</button>
  </section>`;
}
function render() {
  root.style.setProperty("--ten",data.settings.ten);
  root.style.setProperty("--one",data.settings.one);
  root.innerHTML = renderHeader() + (screen === "settings" ? renderSettings() : renderGame(current())) +
    (!storageOK ? '<p class="small storage-warning" role="status">Progress cannot be saved on this device right now.</p>' : "");
}
function advance() {
  const s = current();
  if (s.index >= MAX-1) return;
  s.index++; s.stage=0; s.solved=false; s.complete=false; answer="";wrong=false;
  save(); render();
}
root.addEventListener("input", e=>{
  if(e.target.id==="answer") { answer=e.target.value.replace(/\D/g,"").slice(0,3); e.target.value=answer; wrong=false; const msg=document.getElementById("feedback"); if(msg) msg.textContent=""; }
});
root.addEventListener("submit", e=>{
  if(e.target.id!=="answer-form") return;
  e.preventDefault(); if(!answer) { document.getElementById("answer").focus(); return; }
  const s=current();
  if(isCorrect(s.questions[s.index],answer)) {
    s.solved=true; wrong=false;
    if(s.index>=CORE-1) data.history=recordCompletion(data.history,s);
    save(); render(); root.querySelector('[data-action="next"]')?.focus();
  } else {
    wrong=true;
    const msg=document.getElementById("feedback");
    msg.textContent="Try again! Count the tens, then count on with the ones.";msg.classList.add("retry");
    const input=document.getElementById("answer");input.focus();input.select();
  }
});
root.addEventListener("click", e=>{
  const btn=e.target.closest("button"); if(!btn||btn.disabled)return;
  const s=current();
  if(btn.dataset.color){
    const key=btn.dataset.key, other=key==="ten"?"one":"ten", old=data.settings[key];
    if(data.settings[other].toLowerCase()===btn.dataset.color) data.settings[other]=old;
    data.settings[key]=btn.dataset.color;save();render();root.querySelector(`[data-key="${key}"][data-color="${btn.dataset.color}"]`)?.focus();return;
  }
  if(btn.dataset.level){pendingLevel=btn.dataset.level===data.settings.level?null:btn.dataset.level;render();root.querySelector(`[data-level="${btn.dataset.level}"]`)?.focus();return;}
  switch(btn.dataset.action){
    case "reset-round":performReset("round");break;
    case "reset-progress":performReset("progress");break;
    case "reset-defaults":performReset("defaults");break;
    case "update-check":if(screen==="settings")void updates.check();break;
    case "update-apply":updates.apply();break;
    case "settings": screen="settings";pendingLevel=null;resetStatus="";render();break;
    case "close-settings": screen="game";pendingLevel=null;render();break;
    case "step": if(s.stage<finalStage(s.questions[s.index])){s.stage++;save();render();}break;
    case "back": if(s.stage>0&&!s.solved){s.stage--;wrong=false;save();render();}break;
    case "next": if(!s.solved)break;if(s.index>=CORE-1){s.complete=true;save();render();}else advance();break;
    case "bonus": if(s.complete)advance();break;
    case "new": newSession();break;
    case "apply-level": if(pendingLevel&&confirm("Start a fresh session at this level?"))newSession(pendingLevel);break;

  }
});
if(!current()) newSession(); else render();



// Check on launch and when returning to the app; checks are throttled and never reload it.
if(window.isSecureContext&&globalThis.navigator?.serviceWorker){
  void updates.check({automatic:true});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")void updates.check({automatic:true});});
}
