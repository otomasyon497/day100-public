import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, DiaryItem, F} from './types';
import {clamp, lerp, life, outBack, prog} from './anim';

// E. Eli's diary: a page flips in for each new day; 100 boxes at the bottom are crossed off up to today
export const Diary: React.FC<{it: DiaryItem; t: number}> = ({it, t}) => {
  const k = life(t, it.t0, it.t1, 0.12, 0.28);
  const flip = prog(t, it.t0, 0.5);
  const rot = lerp(-95, 0, outBack(flip, 1.1));
  const typed = Math.floor(clamp((t - it.t0 - 0.7) / 0.045, 0, it.note.length));
  const dayIn = outBack(prog(t, it.t0 + 0.35, 0.4), 2.2);
  const boxes = Array.from({length: 100}, (_, i) => i + 1);
  const xNew = prog(t, it.t0 + 0.9, 0.5); // today's box gets its cross last
  return (
    <AbsoluteFill style={{opacity: k, background: 'radial-gradient(circle at 50% 45%, #4A3424, #1E140D)', perspective: 1800}}>
      <div style={{position: 'absolute', left: 210, top: 90, width: 1500, height: 900, transformOrigin: 'left center',
        transform: `rotateY(${rot}deg) rotate(-1.2deg)`, background: C.paper, borderRadius: 10, border: `5px solid ${C.ink}`,
        boxShadow: '0 30px 60px rgba(0,0,0,0.55)',
        backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0, transparent 66px, rgba(46,111,168,0.25) 66px, rgba(46,111,168,0.25) 69px)'}}>
        <div style={{position: 'absolute', left: 150, top: 0, bottom: 0, width: 4, background: 'rgba(232,72,59,0.55)'}} />
        <div style={{position: 'absolute', left: 190, top: 60, fontFamily: F.marker, fontSize: 150, color: C.brown, lineHeight: 1,
          transform: `scale(${dayIn})`, transformOrigin: 'left center'}}>DAY {it.day}</div>
        <div style={{position: 'absolute', right: 80, top: 100, fontFamily: F.kalam, fontSize: 60, color: '#7A5A3A', transform: 'rotate(3deg)'}}>
          {it.date}
        </div>
        <div style={{position: 'absolute', left: 190, top: 300, right: 80, fontFamily: F.brush, fontSize: 104, color: '#2A3A6A', lineHeight: 1.2}}>
          {it.note.slice(0, typed)}
          {typed < it.note.length && t > it.t0 + 0.7 ? <span style={{opacity: 0.6}}>|</span> : null}
        </div>
        <div style={{position: 'absolute', left: 190, right: 80, bottom: 60, display: 'flex', flexWrap: 'wrap', gap: 6}}>
          {boxes.map((n) => {
            const done = n < it.day || (n === it.day && xNew > 0);
            const u = n === it.day ? xNew : 1;
            return (
              <div key={n} style={{width: 18, height: 18, border: `2px solid ${C.brown}`, position: 'relative', background: n <= it.day ? 'rgba(232,72,59,0.12)' : 'transparent'}}>
                {done ? (
                  <svg width={18} height={18} viewBox="0 0 18 18" style={{position: 'absolute', left: -2, top: -2}}>
                    <path d={`M2 2 L${2 + 14 * u} ${2 + 14 * u}`} stroke={C.red} strokeWidth={3} strokeLinecap="round" />
                    {u > 0.5 ? <path d="M16 2 L2 16" stroke={C.red} strokeWidth={3} strokeLinecap="round" /> : null}
                  </svg>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
