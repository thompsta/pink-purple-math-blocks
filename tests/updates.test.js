import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createUpdates,updatePanel} from "../src/updates.js";
import {RELEASE} from "../src/release.js";

function events(object={}){
  const listeners=new Map();
  return Object.assign(object,{addEventListener:(event,fn)=>{const list=listeners.get(event)||[];list.push(fn);listeners.set(event,list);},emit(event){for(const fn of listeners.get(event)||[])fn();}});
}
function fixture({controlled=true,waiting=false}={}){
  let posts=[],reloads=0,saves=0,checks=0,registers=0,clock=0,blocker="",safe=true,offline=false,timeout=null;
  const sw=events({controller:controlled?{}:null});
  const worker=events({state:"installing",postMessage:m=>posts.push(m)});
  const reg=events({waiting:null,installing:null,async update(){checks++;if(offline)throw Error("offline");}});
  if(waiting){worker.state="installed";reg.waiting=worker;}
  sw.register=async(path,options)=>{registers++;assert.equal(path,"./sw.js");assert.equal(options.updateViaCache,"none");return reg;};
  const states=[];
  const u=createUpdates({serviceWorker:sw,onChange:s=>states.push(s),beforeApply:()=>{saves++;return blocker;},canReload:()=>safe,reload:()=>reloads++,
    now:()=>clock,schedule:fn=>{timeout=fn;return 1;},cancel:()=>{timeout=null;}});
  return {sw,reg,worker,u,posts,states,
    get reloads(){return reloads},get saves(){return saves},get checks(){return checks},get registers(){return registers},
    block(msg){blocker=msg},safe(value){safe=value},offline(value){offline=value},time(value){clock=value},
    downloading(){worker.state="installing";reg.installing=worker;reg.emit("updatefound");},
    installed(){worker.state="installed";reg.installing=null;reg.waiting=worker;worker.emit("statechange");},
    activate(){reg.waiting=null;worker.state="activated";worker.emit("statechange");sw.controller={};sw.emit("controllerchange");},
    expire(){const fn=timeout;timeout=null;assert.ok(fn);fn();}
  };
}
test("release version agrees with package and service-worker cache; panel has accessible status and actions",async()=>{
  const pkg=JSON.parse(await readFile(new URL("../package.json",import.meta.url),"utf8"));
  const sw=await readFile(new URL("../sw.js",import.meta.url),"utf8");
  assert.equal(RELEASE.version,pkg.version);assert.ok(sw.includes("v"+RELEASE.version+'"'));
  const panel=updatePanel({phase:"current",message:""},RELEASE);
  assert.ok(panel.includes("Version "+RELEASE.version));assert.match(panel,/role="status"/);assert.match(panel,/Check for updates/);
  assert.equal(updatePanel({phase:"current",message:""},RELEASE,true),"");
  assert.match(updatePanel({phase:"waiting",message:""},RELEASE,true),/Update now/);
  assert.match(updatePanel({phase:"unsupported",message:""},RELEASE),/disabled/);
});
test("first install is not an update; automatic checks are throttled but manual checks work",async()=>{
  const f=fixture({controlled:false});await f.u.check({automatic:true});assert.equal(f.checks,1);assert.equal(f.registers,1);
  f.downloading();f.installed();assert.notEqual(f.u.state().phase,"waiting");
  f.activate();assert.equal(f.reloads,0);assert.notEqual(f.u.state().phase,"reload-ready");
  await f.u.check({automatic:true});assert.equal(f.checks,1);
  await f.u.check();assert.equal(f.checks,2);
  f.time(60001);await f.u.check({automatic:true});assert.equal(f.checks,3);
});
test("downloaded update is offered, never auto-applied; explicit activation saves before messaging and reload",async()=>{
  const f=fixture({waiting:true});await f.u.check({automatic:true});
  assert.equal(f.u.state().phase,"waiting");assert.equal(f.reloads,0);assert.deepEqual(f.posts,[]);
  f.block("Progress could not be saved.");assert.equal(f.u.apply(),false);assert.equal(f.posts.length,0);assert.match(f.u.state().message,/saved/);
  f.block("");assert.equal(f.u.apply(),true);assert.equal(f.u.state().phase,"applying");assert.deepEqual(f.posts,[{type:"ACTIVATE_UPDATE"}]);
  assert.equal(f.u.apply(),false);assert.equal(f.reloads,0);f.activate();assert.equal(f.reloads,1);assert.equal(f.saves,3);
});
test("new worker installs in background; unsafe practice session and external activation never reload it",async()=>{
  const f=fixture();await f.u.check();f.downloading();assert.equal(f.u.state().phase,"downloading");
  f.installed();assert.equal(f.u.state().phase,"waiting");f.safe(false);assert.equal(f.u.apply(),false);assert.deepEqual(f.posts,[]);
  f.activate();assert.equal(f.reloads,0);assert.equal(f.u.state().phase,"reload-ready");
  f.safe(true);f.u.apply();assert.equal(f.reloads,1);
});
test("returning to an active activity before activation defers reload until later",async()=>{
  const f=fixture({waiting:true});await f.u.check();f.u.apply();f.safe(false);
  f.activate();assert.equal(f.reloads,0);assert.equal(f.u.state().phase,"reload-ready");
  f.safe(true);f.u.apply();assert.equal(f.reloads,1);
});
test("offline or failed installs stay on current version; retry recovers, unsupported context is safe",async()=>{
  const f=fixture();f.offline(true);await f.u.check();assert.equal(f.u.state().phase,"error");assert.equal(f.reloads,0);
  f.offline(false);await f.u.check();assert.equal(f.u.state().phase,"current");
  f.downloading();f.worker.state="redundant";f.worker.emit("statechange");f.reg.installing=null;
  assert.equal(f.u.state().phase,"error");await f.u.check();assert.equal(f.u.state().phase,"current");
  const u=createUpdates();await u.check();assert.equal(u.state().phase,"unsupported");assert.equal(u.apply(),false);
});
test("activation timeout allows retry; late activation never force-reloads",async()=>{
  const f=fixture({waiting:true});await f.u.check();f.u.apply();f.expire();
  assert.equal(f.u.state().phase,"waiting");assert.match(f.u.state().message,/longer/);
  f.activate();assert.equal(f.reloads,0);assert.equal(f.u.state().phase,"reload-ready");
  f.u.apply();assert.equal(f.reloads,1);
});
test("app settings wire the offered update and retain saved state until activation",async()=>{
  const f=fixture({waiting:true}),map=new Map(),handlers={},descriptor=Object.getOwnPropertyDescriptor(globalThis,"navigator");
  const root={innerHTML:"",style:{setProperty(){}},addEventListener:(name,fn)=>handlers[name]=fn,querySelector:()=>null};
  const priorDocument=globalThis.document,priorWindow=globalThis.window,priorConfirm=globalThis.confirm;
  globalThis.document={getElementById:id=>id==="app"?root:null,addEventListener(){}};
  let reloads=0;
  globalThis.window={isSecureContext:true,localStorage:{setItem:(k,v)=>map.set(k,v),getItem:k=>map.get(k)},location:{reload:()=>reloads++}};
  globalThis.confirm=()=>true;
  Object.defineProperty(globalThis,"navigator",{configurable:true,value:{serviceWorker:f.sw}});
  try{
    await import("../src/app.js?update-integration");
    await new Promise(resolve=>setImmediate(resolve));
    assert.doesNotMatch(root.innerHTML,/Update now/);
    const action=action=>handlers.click({target:{closest:()=>({dataset:{action},disabled:false})}});
    action("settings");
    assert.match(root.innerHTML,/App information/);assert.match(root.innerHTML,/Update now/);
    const before=Array.from(map.entries());
    action("update-apply");
    assert.deepEqual(f.posts,[{type:"ACTIVATE_UPDATE"}]);assert.equal(reloads,0);assert.deepEqual(Array.from(map.entries()),before);
    f.activate();assert.equal(reloads,1);assert.deepEqual(Array.from(map.entries()),before);
  }finally{
    if(descriptor)Object.defineProperty(globalThis,"navigator",descriptor);else delete globalThis.navigator;
    globalThis.document=priorDocument;globalThis.window=priorWindow;globalThis.confirm=priorConfirm;
  }
});
