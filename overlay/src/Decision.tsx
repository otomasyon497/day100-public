import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, DecisionItem, F} from './types';
import {lerp, life, outBack, prog} from './anim';

// B. "what would you do?" pause on the silent versus shot: A / B badges, a countdown, "comment A or B"
const Badge: React.FC<{x: number; letter: string; text: string; u: number; color: string}> = ({x, letter, text, u, color}) => (
  <div style={{position: 'absolute', left: x - 190, top: 300, width: 380, display: 'flex', flexDirection: 'column', alignItems: 'center',
    transform: `scale(${u})`, opacity: Math.min(1, u * 2)}}>
    <div style={{width: 130, height: 130, borderRadius: 65, background: color, border: `6px solid ${C.ink}`, display: 'flex',
      alignItems: 'center', justifyContent: 'center', fontFamily: F.marker, fontSize: 92, color: C.ink, boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>
      {letter}
    </div>
    <div style={{marginTop: 10, fontFamily: F.marker, fontSize: 40, color: C.cream, background: C.panel, padding: '4px 18px', borderRadius: 12,
      whiteSpace: 'nowrap'}}>{text}</div>
  </div>
);

export const Decision: React.FC<{it: DecisionItem; t: number}> = ({it, t}) => {
  const k = life(t, it.t0, it.t1, 0.2, 0.25);
  const ban = outBack(prog(t, it.t0, 0.4), 1.6);
  const a = outBack(prog(t, it.t0 + 0.25, 0.4), 2), b = outBack(prog(t, it.t0 + 0.45, 0.4), 2);
  const dur = it.t1 - it.t0, c0 = it.t0 + 0.8, step = (dur - 1.1) / 3;
  const n = Math.max(0, 3 - Math.floor((t - c0) / step));
  const frac = ((t - c0) % step) / step;
  const ring = t < c0 ? 0 : frac;
  return (
    <AbsoluteFill style={{opacity: k}}>
      <AbsoluteFill style={{background: 'rgba(10,8,16,0.25)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 40, display: 'flex', justifyContent: 'center',
        transform: `translateY(${lerp(-120, 0, ban)}px)`}}>
        <div style={{background: C.gold, border: `5px solid ${C.ink}`, borderRadius: 20, padding: '8px 40px', fontFamily: F.marker, fontSize: 54,
          color: C.ink, boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>CHOICE #{it.n}: WHAT WOULD YOU DO?</div>
      </div>
      <Badge x={230} letter="A" text={it.a} u={a} color={C.cream} />
      <Badge x={1690} letter="B" text={it.b} u={b} color="#B8E986" />
      {t >= c0 && n > 0 ? (
        <div style={{position: 'absolute', left: 960 - 80, top: 720, width: 160, height: 160}}>
          <svg width={160} height={160} viewBox="0 0 160 160">
            <circle cx={80} cy={80} r={68} fill={C.panel} stroke={C.ink} strokeWidth={6} />
            <circle cx={80} cy={80} r={68} fill="none" stroke={C.gold} strokeWidth={10} strokeDasharray={`${2 * Math.PI * 68}`}
              strokeDashoffset={`${2 * Math.PI * 68 * ring}`} transform="rotate(-90 80 80)" strokeLinecap="round" />
            <text x={80} y={108} textAnchor="middle" fontFamily={F.marker} fontSize={84} fill={C.cream}>{n}</text>
          </svg>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: 905, display: 'flex', justifyContent: 'center', opacity: prog(t, it.t0 + 0.9, 0.3)}}>
        <div style={{fontFamily: F.marker, fontSize: 46, color: C.cream, background: C.panel, padding: '6px 28px', borderRadius: 14,
          border: `3px solid ${C.ink}`}}>PAUSE • PICK • COMMENT A OR B</div>
      </div>
    </AbsoluteFill>
  );
};
