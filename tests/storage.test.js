import test from "node:test";
import assert from "node:assert/strict";
import { defaults, persist, restore, recordCompletion, STORAGE_KEY } from "../src/storage.js";
import { generateSession } from "../src/engine.js";
const fake=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)}};
test("settings and valid in-progress session survive reload",()=>{
  const store=fake(), data=defaults();
  data.settings.ten="#3984db";data.session={id:"example",level:"tens-ones",questions:generateSession("tens-ones"),index:4,stage:1,solved:false,complete:false};
  assert.equal(persist(store,data),true);assert.deepEqual(restore(store),data);
});
test("invalid or unavailable storage fails safely",()=>{
  const store=fake();store.setItem(STORAGE_KEY,"broken");
  assert.deepEqual(restore(store),defaults());assert.deepEqual(restore(null),defaults());
  assert.equal(persist(null,defaults()),false);
  store.setItem(STORAGE_KEY,JSON.stringify({settings:{ten:"<script>",one:"#9255cf",level:"unknown"},session:{bad:true}}));
  assert.deepEqual(restore(store),defaults());
});
test("completion is counted once and bonuses update it",()=>{
  const session={id:"example",level:"tens-ones",index:7};
  let history=recordCompletion([],session);
  history=recordCompletion(history,session);
  assert.equal(history.length,1);assert.equal(history[0].bonus,0);
  history=recordCompletion(history,{...session,index:9});assert.equal(history[0].bonus,2);
  history=recordCompletion(history,session);assert.equal(history[0].bonus,2);
});
