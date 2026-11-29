import {Easing} from 'remotion';

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const ease = (u: number) => Easing.inOut(Easing.cubic)(clamp(u));
export const outBack = (u: number, s = 1.7) => {
  const x = clamp(u) - 1;
  return 1 + x * x * ((s + 1) * x + s);
};
/** 0 -> 1 over `d` seconds from `a` */
export const prog = (t: number, a: number, d: number) => clamp((t - a) / d);
/** in at t0, out at t1, with fade lengths */
export const life = (t: number, t0: number, t1: number, fin = 0.3, fout = 0.3) =>
  Math.min(prog(t, t0, fin), 1 - prog(t, t1 - fout, fout));
