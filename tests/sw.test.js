import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import vm from "node:vm";

test("service worker precaches every app asset and serves cached navigation offline",async()=>{
  const handlers={},items=new Map();
  const cache={
    addAll:async assets=>{for(const request of assets){assert.equal(request.cache,"reload");const asset=request.url.replace("https://example.test/math/","./");await access(new URL(asset==="./"?"../index.html":"../"+asset.slice(2),import.meta.url));items.set(asset,"cached:"+asset);}},
    match:async request=>items.get(typeof request==="string"?request:request.url.replace("https://example.test/math/","./"))
  };
  const removed=[];
  let activations=0;const context={URL,Promise,Request:class{constructor(url,options){this.url=String(url);this.cache=options.cache}},self:{registration:{scope:"https://example.test/math/"},skipWaiting:async()=>{activations++},location:{origin:"https://example.test"},clients:{claim:async()=>{}},addEventListener:(type,fn)=>handlers[type]=fn},
    caches:{open:async()=>cache,keys:async()=>["pink-purple-math-old","different-app"],delete:async key=>removed.push(key)},
    fetch:async()=>{throw Error("offline")}};
  vm.runInNewContext(await readFile(new URL("../sw.js",import.meta.url),"utf8"),context);
  let result;
  handlers.install({waitUntil:p=>result=p});await result;
  assert.equal(activations,0);
  handlers.message({data:{type:"OTHER"},source:{url:"https://example.test/math/"},waitUntil:p=>result=p});assert.equal(activations,0);
  handlers.message({data:{type:"ACTIVATE_UPDATE"},source:{url:"https://example.test/unrelated/"},waitUntil:p=>result=p});assert.equal(activations,0);
  handlers.message({data:{type:"ACTIVATE_UPDATE"},source:{url:"https://example.test/math/"},waitUntil:p=>result=p});await result;assert.equal(activations,1);

  for(const path of ["./index.html","./src/app.js","./src/updates.js","./src/release.js","./src/engine.js","./src/blocks.js","./src/storage.js","./src/styles.css","./manifest.webmanifest","./icons/icon-512.png"])assert.ok(items.has(path));
  handlers.activate({waitUntil:p=>result=p});await result;assert.deepEqual(removed,["pink-purple-math-old"]);
  handlers.fetch({request:{url:"https://example.test/math/",method:"GET",mode:"navigate"},respondWith:p=>result=p});
  assert.equal(await result,"cached:./index.html");
  handlers.fetch({request:{url:"https://example.test/math/src/app.js",method:"GET",mode:"cors"},respondWith:p=>result=p});
  assert.equal(await result,"cached:./src/app.js");
});
