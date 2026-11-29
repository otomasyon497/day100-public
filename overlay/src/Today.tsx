import React from 'react';
import {C, F, TodayItem} from './types';
import {lerp, life, outBack, prog} from './anim';

// D. a period price (year from story.json) -> today's money, as a price tag at the bottom centre
export const Today: React.FC<{it: TodayItem; t: number}> = ({it, t}) => {
  const k = life(t, it.t0, it.t1, 0.25, 0.35);
  const enter = outBack(prog(t, it.t0, 0.45), 1.6);
  const strike = prog(t, it.t0 + 0.6, 0.3);
  const now = outBack(prog(t, it.t0 + 0.9, 0.4), 2.0);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: it.side === 'right' ? 560 : 790, display: 'flex', justifyContent: it.side === 'right' ? 'flex-end' : 'center', paddingRight: it.side === 'right' ? 90 : 0, opacity: k}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26, background: C.panel, border: `4px solid ${C.ink}`, borderRadius: 26,
        padding: '18px 34px', transform: `translateY(${lerp(80, 0, enter)}px)`, boxShadow: '0 12px 28px rgba(0,0,0,0.4)'}}>
        <div style={{position: 'relative'}}>
          <div style={{fontFamily: F.kalam, fontSize: 26, color: C.gold, letterSpacing: 3}}>IN {it.year ?? '1849'}</div>
          <div style={{fontFamily: F.marker, fontSize: 64, color: C.cream, lineHeight: 1}}>{it.then}</div>
          <div style={{position: 'absolute', left: -6, top: 62, height: 8, width: `${strike * 104}%`, background: C.red, borderRadius: 4,
            transform: 'rotate(-4deg)'}} />
        </div>
        <svg width={70} height={40} viewBox="0 0 70 40"><path d="M4 20 H56 M42 6 L60 20 L42 34" stroke={C.gold} strokeWidth={7} fill="none"
          strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{transform: `scale(${now})`, transformOrigin: 'left center'}}>
          <div style={{fontFamily: F.kalam, fontSize: 26, color: C.green, letterSpacing: 3}}>ABOUT</div>
          <div style={{fontFamily: F.marker, fontSize: 76, color: C.green, lineHeight: 1, WebkitTextStroke: `2px ${C.ink}`}}>{it.now}</div>
        </div>
      </div>
    </div>
  );
};
