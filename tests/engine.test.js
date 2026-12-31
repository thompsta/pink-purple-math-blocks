import test from "node:test";
import assert from "node:assert/strict";
import { CORE, MAX, LEVELS, decompose, describe, generateSession, finalStage, isCorrect } from "../src/engine.js";
import { group, tenFrames, oneBlocks } from "../src/blocks.js";
test("13 + 14 becomes two tens and seven ones",()=>{
  assert.deepEqual(decompose(13),{tens:1,ones:3});
  const d=describe(13,14);
  assert.equal(d.tens,2);assert.equal(d.ones,7);assert.equal(d.answer,27);
  assert.equal(finalStage({a:13,b:14}),2);
});
test("18 + 15 trades 10 ones for another ten",()=>{
  const d=describe(18,15);
  assert.equal(d.ones,13);assert.equal(d.trade,1);assert.equal(d.finalTens,3);assert.equal(d.finalOnes,3);
  assert.equal(finalStage({a:18,b:15}),3);
});
test("every representation preserves value for all supported operands",()=>{
  for(let a=10;a<=39;a++)for(let b=10;b<=39;b++){
    const d=describe(a,b);
    assert.equal(d.left.tens*10+d.left.ones,a);
    assert.equal(d.right.tens*10+d.right.ones,b);
    assert.equal(d.tens*10+d.ones,a+b);
    assert.equal(d.finalTens*10+d.finalOnes,a+b);
  }
});
test("all sessions have eight core and two distinct bonus problems with progression",()=>{
  assert.equal(CORE,8);assert.equal(MAX,10);
  for(const level of LEVELS)for(let i=0;i<250;i++){
    const problems=generateSession(level.id);
    assert.equal(problems.length,MAX);
    assert.equal(new Set(problems.map(q=>[q.a,q.b].sort().join(":"))).size,MAX);
    problems.forEach((q, j)=>{
      const d=describe(q.a,q.b);
      assert.ok(q.a>=10&&q.b>=10&&q.a<=39&&q.b<=39);
      if(level.id==="tens-ones"){assert.ok(q.a<=19&&q.b<=19);assert.equal(d.trade,0);if(j<2)assert.ok(d.ones<=5);if(j>=5)assert.ok(d.ones>=7);}
      if(level.id==="bigger"){assert.equal(d.trade,0);assert.ok(Math.max(q.a,q.b)>=20);if(j<2)assert.ok(d.tens<=4);if(j>=5)assert.ok(d.tens>=5);}
      if(level.id==="regroup")assert.equal(d.trade,j<2?0:1);
    });
  }
});
test("generator remains valid with extreme deterministic random values",()=>{
  for(const level of LEVELS)for(const random of [()=>0,()=>.999999])assert.equal(generateSession(level.id,random).length,10);
});
test("answer checking accepts whole numbers only",()=>{
  const q={a:13,b:14};
  for(const value of ["27"," 27 ","027",27])assert.equal(isCorrect(q,value),true);
  for(const value of [""," ","26","27.0","2e1","27abc","-27"])assert.equal(isCorrect(q,value),false);
});
test("rendered block cells exactly match numeric values",()=>{
  const count=html=>(html.match(/class="block"/g)||[]).length;
  for(let i=0;i<8;i++)assert.equal(count(tenFrames(i)),i*10);
  for(let i=0;i<19;i++)assert.equal(count(oneBlocks(i)),i);
  assert.equal(count(group(2,13,33,"mixed",true)),33);
  assert.equal(count(group(0,0,0)),0);
});
