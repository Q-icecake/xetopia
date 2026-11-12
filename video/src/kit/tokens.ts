export const COLORS = {
  ink: '#281b30', board: '#18221f', boardLight: '#22302b', chalk: '#f3efe6',
  x: '#f6cf3a', xPrime: '#eec43a', xOld: '#c9b56a',
  ai: '#4aa8ff', aiShade: '#1f5fd1', aiLight: '#bfe3ff',
  pink: '#ff7fb6', teal: '#2fc7b0', gold: '#ffe9a8', purple: '#9a6be0',
  subtitle: 'rgba(10,13,27,.78)', subtitleText: '#ecedf5',
  xBubble: '#fff4d6', bossBubble: '#5b3f7c', bossText: '#f1e8ff', gutter: '#b6a4bf',
  cloak: '#694391', cloakLight: '#ab79da',
} as const;
export const TYPE = {font: '"Malgun Gothic", sans-serif', subtitle: 28, bubble: 24,
  labelMin: 18, labelMax: 22, sfxMin: 44, sfxMax: 72} as const;
export const MOTION = {fps: 30, width: 960, height: 600, framesPerGlyph: 2.5,
  textDelay: 0, textHold: 45, bubbleAppear: 4, staticFrames: 20, staticMAD: .1,
  chalkMin: 12, chalkMax: 20, zoomPerSecond: .04, shakePixels: 6, shakeFrames: 8,
  brightnessStep: 20, flashesPerSecondExclusive: 3, panelBorder: 8, safeEdge: 16,
  actionBottom: 470, aiTrailFrames: 8} as const;
