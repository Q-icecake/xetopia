import test from 'node:test';
import assert from 'node:assert/strict';
import {XMotion} from '../../art/x-motion.mjs';
const actor=()=>({x:0,y:518,w:28,h:40,hp:8,vy:0,grounded:true,facing:1});
test('walk keeps one texture and opacity; render sampling cannot mutate physics',()=>{
  const motion=new XMotion(),p=actor();
  for(let t=0;t<1600;t+=16){p.x+=2;const before=structuredClone(p),pose=motion.sample(p,t,{protected:t<1000});assert.deepEqual(p,before);assert.equal(pose.frame,'x-idle');assert.equal(pose.alpha,1);assert.equal(pose.scaleY,1);assert.ok(Math.abs(pose.angle)<=.045);assert.equal(pose.damage,0);}
});
test('landing elasticity is transient, frozen by simulation pause, and reduced motion disables transforms',()=>{
  const motion=new XMotion(),p=actor();motion.sample(p,0);p.grounded=false;p.vy=-500;motion.sample(p,16);p.grounded=true;p.vy=0;motion.sample(p,600);
  const landing=motion.sample(p,680);assert.ok(landing.scaleX>1&&landing.scaleY<1);assert.deepEqual(motion.sample(p,680),landing);
  const reduced=motion.sample(p,680,{reduced:true});assert.equal(reduced.angle,0);assert.equal(reduced.scaleX,1);assert.equal(reduced.scaleY,1);
  assert.equal(motion.sample(p,1000).scaleY,1);
});
test('actual damage creates one label; safe return protection never fabricates damage',()=>{
  const motion=new XMotion(),p=actor();motion.sample(p,0);p.hp=4;assert.equal(motion.sample(p,16,{protected:true}).damage,4);
  for(const t of [90,180,270,360,450])assert.equal(motion.sample(p,t,{protected:true}).alpha,1);
  assert.equal(motion.sample(p,600,{protected:true}).damage,0);
  p.hp=8;p.x=250;const respawn=motion.sample(p,620,{protected:true});assert.equal(respawn.damage,0);assert.equal(respawn.protected,true);
});
