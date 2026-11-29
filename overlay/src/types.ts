export type HudKey = {t: number; money: number; health: number; food: number};
export type DocItem = {type: 'doc'; t0: number; t1: number; img: string; caption: string; credit: string; ar?: number};
export type TodayItem = {type: 'today'; t0: number; t1: number; then: string; now: string; year?: string; side?: 'center' | 'right'};
export type DecisionItem = {type: 'decision'; t0: number; t1: number; n: number; a: string; b: string};
export type DiaryItem = {type: 'diary'; t0: number; t1: number; day: number; date: string; note: string};
export type ScoreItem = {
  type: 'score';
  t0: number;
  t1: number;
  total: number;
  tTotal: number;
  rows: {k: string; v: string; t: number}[];
};
export type ThenNowItem = {type: 'thennow'; t0: number; t1: number; tB: number; a: string; b: string; la: string; lb: string; caption: string; credit: string};
export type EndCardItem = {type: 'endcard'; t0: number; t1: number; img: string; title: string; sub: string};
export type Item = DocItem | TodayItem | DecisionItem | DiaryItem | ScoreItem | ThenNowItem | EndCardItem;

export type Props = {
  fps: number;
  width: number;
  height: number;
  durationInFrames: number;
  duration: number;
  base?: string;
  hud: HudKey[];
  days: {t: number; day: number}[];
  hide: [number, number][];
  items: Item[];
};

export const C = {
  ink: '#17131F',
  panel: 'rgba(14,12,20,0.9)',
  gold: '#F2C14E',
  cream: '#FFF6DC',
  red: '#E8483B',
  green: '#7BD389',
  paper: '#F3E6C4',
  brown: '#4A2E1C',
  blue: '#2E6FA8',
};
export const F = {
  marker: 'PermanentMarker, sans-serif',
  kalam: 'KalamBold, sans-serif',
  brush: 'CaveatBrush, cursive',
};
