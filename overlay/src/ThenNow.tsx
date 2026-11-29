import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, F, ThenNowItem} from './types';
import {lerp, life, outBack, prog} from './anim';

// "That place today": the period photo on the left, today's photo slides in on the right at tB
const Frame: React.FC<{img: string; tag: string; color: string; x: number; rot: number; u: number; kb: number}> = ({img, tag, color, x, rot, u, kb}) => (
  <div style={{position: 'absolute', left: x, top: 200, width: 800, height: 600, opacity: Math.min(1, u * 2),
    transform: `translateY(${lerp(80, 0, outBack(u, 1.4))}px) rotate(${rot}deg) scale(${lerp(0.9, 1, outBack(u, 1.4))})`}}>
    <div style={{position: 'absolute', inset: 0, background: '#FBF6EA', padding: 18, borderRadius: 6, border: `4px solid ${C.ink}`,
      boxShadow: '0 24px 50px rgba(0,0,0,0.5)', boxSizing: 'border-box'}}>
      <div style={{width: '100%', height: '100%', overflow: 'hidden', border: `3px solid ${C.ink}`, background: '#222'}}>
        <Img src={staticFile(img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`}} />
      </div>
    </div>
    <div style={{position: 'absolute', left: 30, top: -38, padding: '6px 26px', background: color, border: `5px solid ${C.ink}`, borderRadius: 12,
      fontFamily: F.marker, fontSize: 54, color: C.ink, transform: 'rotate(-4deg)'}}>{tag}</div>
  </div>
);

export const ThenNow: React.FC<{it: ThenNowItem; t: number}> = ({it, t}) => {
  const k = life(t, it.t0, it.t1, 0.35, 0.3);
  const ua = prog(t, it.t0, 0.55), ub = prog(t, it.tB, 0.55);
  const kb = lerp(1, 1.06, prog(t, it.t0, it.t1 - it.t0));
  return (
    <AbsoluteFill style={{opacity: k}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(10,14,30,0.55), rgba(10,14,30,0.85))'}} />
      <Frame img={it.a} tag={it.la} color={C.gold} x={110} rot={-3} u={ua} kb={kb} />
      <Frame img={it.b} tag={it.lb} color="#8FE07A" x={1010} rot={2.5} u={ub} kb={kb} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: F.marker, fontSize: 56, color: '#FFF6DC',
        opacity: ub, textShadow: `0 4px 0 ${C.ink}`}}>{it.caption}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 940, textAlign: 'center', fontFamily: F.kalam, fontSize: 24, color: '#C9C2B0',
        opacity: ub}}>{it.credit}</div>
    </AbsoluteFill>
  );
};
