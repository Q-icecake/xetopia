/** Presentation-only contracts. Coordinates were transcribed, never imported from a game model. */
export type MapName = 'gyaru' | 'island' | 'ice' | 'horror' | 'boss';
export type Chests = readonly [boolean, boolean];
export type Completion = 0 | 0.5 | 1;
export type GyaruState = {chests?: Chests; exitGroove?: Completion; gateOpen?: boolean};
export type IslandState = {
  chests?: Chests; stele?: Completion; bridgeProgress?: number;
  /** The current CP15 background has no independently lit mainland windows. */
  litWindows?: 0;
};
export type IceState = {chests?: Chests; lights?: 'off' | 'on'; wallOpen?: boolean};
export type HorrorState = {
  chests?: Chests; bridge?: boolean; wind?: boolean;
  /** CP15 always draws the raised button; there is no absent-button state. */
  button?: 'raised'; pendulumPhase?: readonly [number, number];
};
export type BossState = {windows?: 'closed' | 'open'; guardian?: boolean};
export type StageSelection =
  | {map: 'gyaru'; state?: GyaruState}
  | {map: 'island'; state?: IslandState}
  | {map: 'ice'; state?: IceState}
  | {map: 'horror'; state?: HorrorState}
  | {map: 'boss'; state?: BossState};

export const STAGE_SIZE = {width: 960, height: 600} as const;
export type StageCamera = {zoom?: number; focus?: {x:number; y:number}};
/** Keep a close-up inside the original finite map; do not reveal transparent canvas beyond an edge. */
export function stageCamera(camera: StageCamera = {}) {
  const zoom=camera.zoom??1, target=camera.focus??{x:480,y:300};
  if(![zoom,target.x,target.y].every(Number.isFinite)||zoom<1)throw Error('Stage camera requires a finite zoom >= 1 and focus');
  return {zoom,focus:{x:Math.max(480/zoom,Math.min(960-480/zoom,target.x)),
    y:Math.max(300/zoom,Math.min(600-300/zoom,target.y))}};
}
/** Sprite centre/feet in the 960 x 600 film coordinate system. */
export const STAGE_START = {
  gyaru: {x: 84, foot: 558}, island: {x: 84, foot: 548},
  ice: {x: 84, foot: 548}, horror: {x: 70, foot: 558},
  boss: {x: 225.6, foot: 482.4},
} as const;
export const BOSS_VIEW = {width: 1000, height: 560, scale: 0.96, top: 31.2} as const;
export const STAGE_DIFFERENCES = {
  gyaru: [
    'Default geometry preserves the approved draft-6 frame. Live lava, wires, enemy HP and slot outline are absent in that reference.',
    'exitGroove means push-stone position 450 / 561 / 672, not a new partially filled exit symbol.',
    'gateOpen uses the game gate tint; the atlas has no separate open-door frame.',
  ],
  island: [
    'stele 0 and 0.5 share the unpowered tint; CP15 has no half-complete glyph.',
    'The 600ms bridge timer is accepted as progress, but the game draws the bridge only at 1. No rising geometry is invented.',
    'litWindows is restricted to 0: mainland-window lighting is not a state in CP15.',
  ],
  ice: ['All three lights switch together after both chests. The wall may remain shut during the native 600ms delay.'],
  horror: [
    'The red button is always raised in CP15; an absent button is intentionally unavailable.',
    'Moving rafts, enemies and spikes use their initial presentation pose. Pendulums, poison and wind animate without simulation.',
  ],
  boss: [
    'Open windows use the native won-state warm overlay; the loaded game background has no separate opening-window artwork.',
    'The existing kit Guardian is reused: its shield is 10 native pixels lower, it adds two candles, and omits the canvas glow.',
    'The native 1000 x 560 arena is fitted at 0.96, with 31.2px letterboxing, as in the existing 960 x 600 captures.',
  ],
} as const;

const chestsOf = (chests: Chests = [false, false]): Chests => {
  if (chests.length !== 2 || chests.some(v => typeof v !== 'boolean')) throw Error('Expected two chest booleans');
  return chests;
};
const requireState = (valid: boolean, message: string) => {if (!valid) throw Error(message);};
const completion = (v: number) => v === 0 || v === 0.5 || v === 1;
export function gyaruState(state: GyaruState = {}) {
  const chests = chestsOf(state.chests), both = chests.every(Boolean);
  const exitGroove = state.exitGroove ?? (chests[1] ? 1 : 0);
  const gateOpen = state.gateOpen ?? both;
  requireState(completion(exitGroove), 'exitGroove must be 0, 0.5 or 1');
  requireState(gateOpen === both, 'Gyaru gate tint follows both solved chests');
  return {chests, exitGroove, gateOpen};
}
export function islandState(state: IslandState = {}) {
  const chests = chestsOf(state.chests), both = chests.every(Boolean);
  const stele = state.stele ?? (Number(chests[0]) + Number(chests[1])) / 2;
  const bridgeProgress = state.bridgeProgress ?? (both ? 1 : 0);
  requireState(completion(stele) && stele === (Number(chests[0]) + Number(chests[1])) / 2,
    'Stele completion follows the two solved chests');
  requireState(Number.isFinite(bridgeProgress) && bridgeProgress >= 0 && bridgeProgress <= 1,
    'Bridge progress must be in [0, 1]');
  requireState(both || bridgeProgress === 0, 'Bridge cannot complete before both chests');
  requireState((state.litWindows ?? 0) === 0, 'TODO(design): no mainland-window lighting state in CP15');
  return {chests, stele, bridgeProgress, bridgeReady: both && bridgeProgress === 1, powered: both, litWindows: 0};
}
export function iceState(state: IceState = {}) {
  const chests = chestsOf(state.chests), lit = chests.every(Boolean);
  const wallOpen = state.wallOpen ?? lit;
  requireState(state.lights === undefined || state.lights === (lit ? 'on' : 'off'),
    'Ice lights must all follow both solved chests');
  requireState(!wallOpen || lit, 'Ice wall cannot open before all three lights');
  return {chests, lit, wallOpen};
}
export function horrorState(state: HorrorState = {}) {
  const chests = chestsOf(state.chests), bridge = state.bridge ?? false;
  const lowerWind = bridge && chests[0], upperWind = chests[1];
  const pendulumPhase = state.pendulumPhase ?? [0, 1.3];
  requireState(state.button === undefined || state.button === 'raised', 'TODO(design): CP15 button is always raised');
  requireState(state.wind === undefined || state.wind === (lowerWind || upperWind), 'Wind follows bridge/chest prerequisites');
  requireState(pendulumPhase.length === 2 && pendulumPhase.every(Number.isFinite), 'Expected two finite pendulum phases');
  return {chests, bridge, lowerWind, upperWind, pendulumPhase, gateOpen: chests.every(Boolean)};
}
export function bossState(state: BossState = {}) {
  const windows = state.windows ?? 'closed', guardian = state.guardian ?? windows === 'closed';
  requireState(windows === 'closed' || windows === 'open', 'All five boss windows have one shared state');
  requireState(windows !== 'open' || !guardian, 'Won-state warmth requires the guardian to be absent');
  return {windows, guardian};
}
