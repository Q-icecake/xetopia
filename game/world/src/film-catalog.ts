import filmMusic from '../../media/film/s1/music.json' with {type:'json'};
export {filmMusic};
// Approved G1 order. The next entry is also the single idle preload candidate.
const sequence = [
  'V00','V01','V02','V03','V22','V04','V05','V06','V07','V08','V23','V09','V10',
  'V11','V12','V13','V24','V14','V15','V16','V17','V18','V19','V20','V21',
] as const;
export type FilmId = typeof sequence[number];
export const filmIds: readonly FilmId[] = sequence;
const required = new Set<FilmId>(['V00','V05','V10','V15','V20','V21']);
// To restore the previous opening, set V00 to new URL('../../media/film/V00.mp4', import.meta.url).href.
const fileOverrides: Partial<Record<FilmId,string>> = {};
export function filmFile(id: FilmId) {
  // To restore all previous film files, change s1 to v5cel on the next line.
  return fileOverrides[id] ?? new URL(`../../media/film/s1/${id}.mp4`, import.meta.url).href;
}
export const firstViewRequired = (id: FilmId) => required.has(id);
export const nextFilm = (id: FilmId): FilmId | undefined => sequence[sequence.indexOf(id)+1];

export const devices = {
  'gyaru.nonsense': ['V01','V02'], 'gyaru.math': ['V03','V04'],
  'island.chest1': ['V06','V07'], 'island.power_console': ['V08','V09'],
  'ice.chest1': ['V11','V12'], 'ice.light_console': ['V13','V14'],
  'horror.first': ['V16','V17'], 'horror.second': ['V18','V19'],
} as const;
export type Device = keyof typeof devices;
export const mapDevices = {
  gyaru: ['gyaru.nonsense','gyaru.math'], island: ['island.chest1','island.power_console'],
  ice: ['ice.chest1','ice.light_console'], horror: ['horror.first','horror.second'],
} as const;
export const exits = {gyaru:'V05', island:'V10', ice:'V15', horror:'V20'} as const;
export const practices = {sudoku:'V22', grid:'V23', akari:'V24'} as const;
