import test from "node:test";
import assert from "node:assert/strict";
import { STORAGE_KEY } from "../src/storage.js";

// Minimal DOM adapter tests the actual application event handlers and markup.
// It deliberately does not claim to validate a real browser's visual layout.
test("game interaction flow, colors, core celebration, bonuses, regrouping and reload", async()=>{
  const store=new Map();
  const listeners={};
  const style={setProperty(){}};
  const feedback={textContent:"",classList:{add(){}}};
  const input={focus(){},select(){}};
  const root={innerHTML:"",style,addEventListener:(type,fn)=>listeners[type]=fn,querySelector:()=>null};
  globalThis.document={getElementById:id=>id==="app"?root:id==="feedback"?feedback:id==="answer"?input:null};
  globalThis.window={localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},isSecureContext:false};
  globalThis.confirm=()=>true;
  await import("../src/app.js");
  const state=()=>JSON.parse(store.get(STORAGE_KEY));
  const click=dataset=>listeners.click({target:{closest:()=>({dataset,disabled:false})}});
  const action=x=>click({action:x});
  const enter=value=>{
    listeners.input({target:{id:"answer",value:String(value)}});
    listeners.submit({target:{id:"answer-form"},preventDefault(){}});
  };
  const counts=()=>{
    const s=state().session,q=s.questions[s.index];
    assert.equal((root.innerHTML.match(/class="block"/g)||[]).length,q.a+q.b);
    return s;
  };
  function solve(){
    let s=counts(),q=s.questions[s.index];
    while(s.stage<(q.a%10+q.b%10>=10?3:2)){action("step");s=counts();}
    enter(q.a+q.b+1);assert.equal(state().session.solved,false);assert.match(feedback.textContent,/Try again/);
    enter(q.a+q.b);assert.equal(state().session.solved,true);assert.match(root.innerHTML,/Amazing job/);
    action("next");
  }
  counts();
  action("settings");click({key:"ten",color:"#3984db"});click({key:"one",color:"#efa139"});action("close-settings");
  assert.equal(state().settings.ten,"#3984db");assert.equal(state().settings.one,"#efa139");
  action("step");counts();action("back");assert.equal(state().session.stage,0);
  for(let i=0;i<8;i++)solve();
  assert.match(root.innerHTML,/You did it/);assert.equal(state().history.length,1);
  action("bonus");solve();action("bonus");solve();
  assert.equal(state().history[0].bonus,2);assert.doesNotMatch(root.innerHTML,/data-action="bonus"/);
  action("settings");click({level:"regroup"});action("apply-level");
  for(let i=0;i<2;i++)solve();
  action("step");counts();action("step");counts();
  assert.match(root.innerHTML,/trade-frame/);
  action("step");counts();
  assert.equal(state().session.stage,3);
  await import("../src/app.js?reload");
  assert.equal(state().session.stage,3);counts();
  assert.equal(state().settings.ten,"#3984db");
});
