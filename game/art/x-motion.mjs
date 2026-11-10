/** Presentation only. Samples simulation time; never writes to the actor or its collision box. */
export class XMotion {
  previous = null;
  lean = 0;
  landedAt = -Infinity;
  jumpedAt = -Infinity;
  hurtAt = -Infinity;
  damage = 0;
  sample(actor, time, { attacking = false, protected: guarded = false, reduced = false } = {}) {
    const before = this.previous;
    const dt = before ? Math.max(0, Math.min(100, time - before.time)) : 0;
    const relocated = before && (time < before.time || Math.abs(actor.x - before.x) > 100 || Math.abs(actor.y - before.y) > 120 || actor.hp > before.hp);
    if (relocated) {
      this.lean = 0;
      this.landedAt = this.jumpedAt = this.hurtAt = -Infinity;
    }
    if (before && !relocated && dt > 0) {
      if (!before.grounded && actor.grounded) this.landedAt = time;
      if (before.grounded && !actor.grounded && actor.vy < 0) this.jumpedAt = time;
      if (actor.hp < before.hp) { this.hurtAt = time; this.damage = before.hp - actor.hp; }
      const moving = Math.abs(actor.x - before.x) > .03;
      const target = attacking ? actor.facing * .10 : moving ? actor.facing * .045 : 0;
      this.lean += (target - this.lean) * (1 - Math.exp(-dt / 65));
    }
    this.previous = { x: actor.x, y: actor.y, time, grounded: actor.grounded, hp: actor.hp };
    const pulse = (start, duration) => {
      const phase = (time - start) / duration;
      return phase >= 0 && phase < 1 ? Math.sin(Math.PI * phase) * (1 - phase) : 0;
    };
    const land = pulse(this.landedAt, 260), jump = pulse(this.jumpedAt, 180);
    const hurt = pulse(this.hurtAt, 230);
    return {
      frame: 'x-idle', alpha: 1,
      angle: reduced ? 0 : this.lean - actor.facing * hurt * .08,
      scaleX: reduced ? 1 : 1 + land * .09 - jump * .035,
      scaleY: reduced ? 1 : 1 - land * .07 + jump * .035,
      // Foot anchor stays on the actual actor. A hit never changes world position.
      protected: guarded,
      damage: time - this.hurtAt < 500 ? this.damage : 0,
      damageRise: reduced ? 0 : Math.min(8, Math.max(0, time - this.hurtAt) / 60)
    };
  }
}
