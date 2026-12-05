import test from 'node:test';
import assert from 'node:assert/strict';
import {createGuideSession, GUIDES} from '../minigames/guide-contract.mjs';
import {FilmDirector} from '../world/src/film-director.ts';

const context = {stageId: 'test', slotId: 'guide', attemptId: 'clock'};
const kind = 'grid';
const phase = (session, next) => {
  const widget = session.widget;
  widget.privateContent[GUIDES[kind].key].phase = next;
  session.update(widget);
};

test('guide clock default', t => {
  let now = 0, result;
  t.mock.method(performance, 'now', () => now);
  const session = createGuideSession(kind, context, null, r => { result = r; });
  now += 11;
  phase(session, 'practice');
  now += 17;
  phase(session, 'challenge');
  now += 23;
  session.finish();
  assert.deepEqual(result.course.timing, {guideMs: 11, practiceMs: 17, challengeMs: 23});
  assert.equal(result.activeMs, 51);
});

for (const terminal of ['ended', 'skipped', 'failed']) {
  test('guide clock ' + terminal, () => {
    let now = 0, result, heldResult;
    const director = new FilmDirector(() => now);
    const session = createGuideSession(kind, context, null, r => { result = r; }, director.guideNow);
    const during = createGuideSession(kind, context, null, r => { heldResult = r; }, director.guideNow);
    now += 11;
    const film = director.request('V23');
    const before = session.snapshot().timing;
    for (const next of ['practice', 'challenge']) {
      now += 1000;
      phase(session, next);
      film.playing();
      now += 500;
      film.waiting();
      assert.deepEqual(session.snapshot().timing, before);
    }
    during.finish();
    assert.equal(heldResult.activeMs, 11);
    assert.equal(director.request('V22'), null);
    assert.ok(film.finish(terminal, 'test'));
    assert.equal(director.guideNow(), 11);
    now += 23;
    assert.equal(film.finish(terminal, 'duplicate'), false);
    const second = director.request('V00');
    now += 1000;
    assert.equal(second.finish('skipped', 'required'), false);
    assert.equal(director.guideNow(), 34);
    assert.ok(second.finish('ended', 'test'));
    now += 17;
    session.finish();
    assert.deepEqual(result.course.timing, {guideMs: 11, practiceMs: 0, challengeMs: 40});
    assert.equal(result.activeMs, 51);
  });
}
