import test from 'node:test';
import assert from 'node:assert/strict';
import {createAudioRuntime} from '../../audio/runtime.mjs';
import {FakeClock, FakeContext, deferred, settle} from '../../../game-audio-staging/tests/fakes.mjs';
import {Campaign} from '../src/campaign.ts';
import {choiceMistakes, GYARU_RIDDLE} from '../../minigames/choice.mjs';
import {createGuideSession, GUIDES} from '../../minigames/guide-contract.mjs';

const puzzle = 'puzzle:a', world = 'world:gyaru';
class ScheduledContext extends FakeContext {
  createBufferSource() {
    const source = super.createBufferSource(), start = source.start.bind(source);
    source.start = (when = 0) => {
      start();
      if (when <= source.startAt) return;
      this.clock.clearTimeout(source.timer);
      source.startAt = when;
      source.endAt = when + source.buffer.duration;
      source.arm();
    };
    return source;
  }
}
async function fixture(fetcher = async () => ({ok:true, arrayBuffer:async () => new ArrayBuffer(1)})) {
  const clock = new FakeClock(), ctx = new ScheduledContext(clock);
  const audio = createAudioRuntime({clock, contextFactory:() => ctx, fetcher, autoBind:false});
  await audio.unlock();
  return {audio, ctx, clock};
}
const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

for (const [name, anchor, follower, gap] of [
  ['heart:lost', 'P03', 'W06', 120], ['heart:gained', 'P04', 'X03', 150],
]) {
  test(name + ' follows the native source start for early, overdue and expired anchors', async () => {
    for (const elapsed of [0, 38.7, 100, 130, 150, 400, 500]) {
      const {audio, clock, ctx} = await fixture();
      await audio.preload([anchor, follower]);
      clock.advance(1700);
      await audio.play(anchor, puzzle);
      const first = ctx.sources[0].startAt;
      clock.advance(elapsed);
      assert.equal(ctx.sources.length, 1);
      audio.heartFeedback(name, world, name === 'heart:lost' ? 'quiz' : '', puzzle);
      await settle();
      assert.equal(ctx.sources.length, 2);
      near(ctx.sources[1].startAt, first + Math.max(elapsed, gap) / 1000);
      await audio.dispose();
    }
  });
}

test('a guide check and a solved world return can publish HP before their feedback listener runs', async () => {
  const {audio, clock, ctx} = await fixture();
  await audio.preload(['P03', 'P07', 'W06', 'X03']);
  audio.heartFeedback('heart:lost', world, 'guide', puzzle);
  void audio.play('P03', puzzle);
  clock.advance(0);
  near(ctx.sources[1].startAt - ctx.sources[0].startAt, 0.120);
  audio.heartFeedback('heart:gained', 'transition:heart', '', world);
  void audio.play('P07', world);
  await settle();
  near(ctx.sources[3].startAt - ctx.sources[2].startAt, 0.150);
  await audio.dispose();
});

test('closed and unrelated attempts cannot supply an anchor; a gain without success keeps 150 ms', async () => {
  const {audio, ctx, clock} = await fixture();
  await audio.preload(['P03', 'P04', 'W06', 'X03']);
  await audio.play('P03', puzzle);
  await audio.play('P04', puzzle);
  audio.stopScene(puzzle);
  clock.advance(39);
  audio.heartFeedback('heart:lost', world, 'quiz', puzzle);
  near(ctx.sources.at(-1).startAt, ctx.currentTime);
  audio.heartFeedback('heart:gained', 'transition:heart', '', 'world:island');
  await settle();
  near(ctx.sources.at(-1).startAt, ctx.currentTime + 0.150);
  await audio.dispose();
});

test('an asynchronously decoded anchor starts its clock at native start; a late follower never backdates sound', async () => {
  const wrong = deferred(), damage = deferred();
  const {audio, clock, ctx} = await fixture(async url => {
    await (url.includes('S80.') ? wrong.promise : damage.promise);
    return {ok:true, arrayBuffer:async () => new ArrayBuffer(1)};
  });
  const pending = audio.play('P03', puzzle);
  clock.advance(170); wrong.resolve(); await pending;
  near(ctx.sources[0].startAt, 0.170);
  clock.advance(38.7);
  audio.heartFeedback('heart:lost', world, 'quiz', puzzle);
  clock.advance(100); damage.resolve(); await settle();
  near(ctx.sources[1].startAt, 0.3087);
  await audio.dispose();
});

test('queued guide feedback is cancelled on map teardown; failed sources leave no anchor', async () => {
  const {audio, ctx, clock} = await fixture();
  await audio.preload(['W06', 'P03']);
  const create = ctx.createBufferSource.bind(ctx);
  ctx.createBufferSource = () => {
    const source = create();
    source.start = () => {throw Error('device lost');};
    return source;
  };
  assert.equal(await audio.play('P03', puzzle), false);
  ctx.createBufferSource = create;
  clock.advance(25);
  audio.heartFeedback('heart:lost', world, 'guide', puzzle);
  audio.stopScene(world);
  clock.advance(0);
  assert.equal(ctx.sources.length, 1);
  audio.heartFeedback('heart:lost', world, 'quiz', puzzle);
  near(ctx.sources.at(-1).startAt, ctx.currentTime);
  await audio.dispose();
});

test('empty and repeated choices and a practice mistake play P03 without another S86', async () => {
  const {audio, ctx, clock} = await fixture();
  await audio.preload(['P03', 'W06']);
  const campaign = new Campaign(), map = campaign.current;
  map.mode = 'puzzle';
  map.hearts.onEvent = event => audio.heartFeedback(event.name, world, event.site.cause, puzzle);
  const quiz = campaign.puzzleHearts('gyaru.nonsense', 'quiz');
  const choices = choiceMistakes(GYARU_RIDDLE, null, 'a');
  for (const [choice, outcome, sources] of [[null, 'empty', 1], ['crown', 'wrong', 2], ['crown', 'repeat', 1]]) {
    clock.advance(500);
    const before = ctx.sources.length;
    const result = choices.submit(choice);
    assert.equal(result, outcome);
    await audio.play('P03', puzzle);
    if (result === 'wrong') quiz.wrong();
    assert.equal(ctx.sources.length - before, sources);
  }
  const guide = createGuideSession('grid', {stageId:'gyaru', slotId:'practice', attemptId:'b'}, null,
    () => {}, clock.now, campaign.puzzleHearts('practice', 'guide').wrong);
  for (const checked of [false, true]) {
    guide.update({privateContent:{[GUIDES.grid.key]:{phase:'practice', checked:{practice:checked}, boards:{practice:['PA']}}}});
  }
  const before = ctx.sources.length;
  clock.advance(500); await audio.play('P03', 'puzzle:b'); clock.advance(500);
  assert.equal(ctx.sources.length - before, 1);
  assert.equal(map.player.hp, 3);
  guide.destroy(); await audio.dispose();
});
