import test from "node:test";
import assert from "node:assert/strict";
import {STORAGE_KEY as KEY,defaults,resetState,restore,freshSession} from "../src/storage.js";

function fixture(){
  const d=defaults();d.settings={level:"regroup",ten:"#3984db",one:"#efa139"};
  d.session={...freshSession(d.settings.level),index:2,stage:1};
  d.history=[{id:"completed",level:"bigger",bonus:2,date:"2027-01-01"}];return d;
}
const current=d=>d.session;
function fresh(s){assert.equal(s.index,0);assert.equal(s.stage,0);assert.equal(s.complete,false);assert.equal(s.solved,false);assert.equal(s.questions.length,10);}
test("reset scopes preserve intended preferences, history and content without mutating live state",()=>{
  const d=fixture(),before=structuredClone(d);
  let next=resetState(d,"round");fresh(current(next));assert.notEqual(current(next).id,current(d).id);assert.deepEqual(next.settings,d.settings);assert.deepEqual(next.history,d.history);
  next=resetState(d,"progress");fresh(current(next));assert.deepEqual(next.settings,d.settings);assert.deepEqual(next.history,[]);
  next=resetState(d,"defaults");fresh(current(next));assert.deepEqual(next.history,[]);assert.deepEqual(next.settings,defaults().settings);
  
  assert.deepEqual(d,before);assert.equal(resetState(d,"unknown"),null);
});
test("parent reset event handlers: cancel, failed write, confirmed scopes, reload and unrelated storage",async()=>{
  const initial=fixture(),map=new Map([[KEY,JSON.stringify(initial)],["other-app-data","keep"]]),handlers={},confirmations=[];
  let accept=false,fail=false;
  const root={innerHTML:"",style:{setProperty(){}},querySelector:()=>null,addEventListener:(k,v)=>handlers[k]=v};
  globalThis.document={getElementById:()=>root,querySelector:()=>null};
  const storage={getItem:k=>map.get(k),setItem:(k,v)=>{if(fail)throw Error("Storage unavailable");assert.equal(k,KEY);map.set(k,v);}};
  globalThis.window={isSecureContext:false,localStorage:storage};
  globalThis.confirm=message=>{confirmations.push(message);return accept;};
  const click=dataset=>handlers.click({target:{closest:()=>({dataset,disabled:false})}}),action=action=>click({action}),state=()=>JSON.parse(map.get(KEY));
  try{
    await import("../src/app.js?reset-test");
    assert.deepEqual(state(),initial);action("reset-defaults");assert.equal(confirmations.length,0);
    action("settings");assert.match(root.innerHTML,/Reset progress/);
    
    for(const kind of ["round","progress","defaults"]){action("reset-"+kind);assert.deepEqual(state(),initial);}
    assert.equal(confirmations.length,3);
    accept=true;fail=true;action("reset-progress");assert.deepEqual(state(),initial);assert.match(root.innerHTML,/Reset could not be saved/);
    action("close-settings");action("settings");fail=false;click({level:"bigger"});
    action("reset-round");let next=state();fresh(current(next));assert.notEqual(current(next).id,current(initial).id);
    assert.deepEqual(next.settings,initial.settings);assert.deepEqual(next.history,initial.history);assert.match(root.innerHTML,/Fresh round ready/);
    action("close-settings");await import("../src/app.js?reset-reopen");assert.deepEqual(state(),next);
    action("settings");action("reset-progress");next=state();fresh(current(next));assert.deepEqual(next.settings,initial.settings);
    assert.deepEqual(next.history,[]);assert.deepEqual(restore(storage),next);assert.match(root.innerHTML,/Learning progress cleared/);
    action("reset-defaults");next=state();fresh(current(next));assert.deepEqual(next.settings,defaults().settings);assert.deepEqual(next.history,[]);
    assert.deepEqual(restore(storage),next);assert.match(root.innerHTML,/original defaults/);
    
    action("close-settings");await import("../src/app.js?reset-final");assert.deepEqual(state(),next);
    assert.equal(map.get("other-app-data"),"keep");
  }finally{delete globalThis.window;delete globalThis.document;delete globalThis.confirm;}
});
