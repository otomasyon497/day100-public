import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F, ScoreItem} from './types';
import {ease, lerp, life, outBack, prog} from './anim';

// F. the survival score card at the end of every episode
export const Score: React.FC<{it: ScoreItem; t: number}> = ({it, t}) => {
  const k = life(t, it.t0, it.t1, 0.35, 0.35);
  const enter = outBack(prog(t, it.t0, 0.5), 1.4);
  const n = Math.round(it.total * ease(prog(t, it.tTotal, 1.3)));
  const stamp = prog(t, it.tTotal + 1.4, 0.25);
  return (
    <AbsoluteFill style={{opacity: k, background: 'rgba(10,8,16,0.6)'}}>
      <div style={{position: 'absolute', left: 360, top: 110, width: 1200, height: 860, background: C.panel, borderRadius: 30,
        border: `5px solid ${C.gold}`, transform: `scale(${lerp(0.85, 1, enter)})`, padding: '40px 70px', boxSizing: 'border-box'}}>
        <div style={{fontFamily: F.marker, fontSize: 80, color: C.gold, textAlign: 'center'}}>SURVIVAL SCORE</div>
        <div style={{marginTop: 30}}>
          {it.rows.map((r) => {
            const u = outBack(prog(t, r.t, 0.4), 1.8);
            return (
              <div key={r.k} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', height: 96, opacity: Math.min(1, u * 2),
                transform: `translateX(${lerp(-60, 0, u)}px)`, borderBottom: '3px dashed rgba(255,246,220,0.25)'}}>
                <span style={{fontFamily: F.kalam, fontSize: 56, color: C.cream}}>{r.k}</span>
                <span style={{fontFamily: F.marker, fontSize: 64, color: C.cream}}>{r.v}</span>
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 40, textAlign: 'center', opacity: prog(t, it.tTotal - 0.2, 0.3)}}>
          <span style={{fontFamily: F.marker, fontSize: 200, color: C.gold, lineHeight: 1}}>{n}</span>
          <span style={{fontFamily: F.marker, fontSize: 90, color: C.cream}}> / 100</span>
        </div>
        {stamp > 0 ? (
          <div style={{position: 'absolute', right: 40, bottom: 70, transform: `rotate(-12deg) scale(${lerp(2.2, 1, outBack(stamp, 1.2))})`,
            border: `8px solid ${C.green}`, color: C.green, borderRadius: 14, padding: '4px 22px', fontFamily: F.marker, fontSize: 64}}>
            SURVIVED. BARELY.
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
