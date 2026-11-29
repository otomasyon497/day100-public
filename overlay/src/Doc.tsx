import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, DocItem, F} from './types';
import {lerp, life, outBack, prog} from './anim';

// C. a real public-domain document, pinned into the drawn world with a "REAL" stamp
export const Doc: React.FC<{it: DocItem; t: number}> = ({it, t}) => {
  const k = life(t, it.t0, it.t1, 0.35, 0.3);
  const enter = outBack(prog(t, it.t0, 0.55), 1.4);
  const kb = lerp(1.0, 1.08, prog(t, it.t0, it.t1 - it.t0));
  const st = prog(t, it.t0 + 0.7, 0.25);
  const stampScale = st <= 0 ? 0 : lerp(2.4, 1, outBack(st, 1.2));
  // frame follows the picture's shape so portraits are not cropped
  const ar = it.ar ?? 1.4, pw = Math.min(1000, 680 * ar), ph = pw / ar;
  const fw = pw + 44, fh = ph + 44 + 96, cx = 680, cy = 520;
  return (
    <AbsoluteFill style={{opacity: k}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 40% 50%, rgba(0,0,0,0.15), rgba(0,0,0,0.6))'}} />
      <div style={{position: 'absolute', left: cx - fw / 2, top: cy - fh / 2, width: fw, height: fh,
        transform: `translateY(${lerp(90, 0, enter)}px) rotate(${lerp(-6, -2, enter)}deg) scale(${lerp(0.88, 1, enter)})`}}>
        <div style={{position: 'absolute', inset: 0, background: '#FBF6EA', padding: 22, paddingBottom: 96, borderRadius: 6, boxSizing: 'border-box',
          boxShadow: '0 24px 50px rgba(0,0,0,0.5)', border: `4px solid ${C.ink}`}}>
          <div style={{width: '100%', height: '100%', overflow: 'hidden', background: '#222', border: `3px solid ${C.ink}`}}>
            <Img src={staticFile(it.img)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kb})`,
              filter: 'sepia(0.25) contrast(1.05)'}} />
          </div>
          <div style={{position: 'absolute', left: 30, right: 30, bottom: 20, display: 'flex', flexDirection: 'column'}}>
            <span style={{fontFamily: F.marker, fontSize: Math.min(40, (fw - 60) / (it.caption.length * 0.62)), color: C.ink, lineHeight: 1.1,
              whiteSpace: 'nowrap'}}>{it.caption}</span>
            <span style={{fontFamily: F.kalam, fontSize: 22, color: '#6A5A48'}}>{it.credit}</span>
          </div>
        </div>
        {/* tape */}
        <div style={{position: 'absolute', left: fw / 2 - 70, top: -26, width: 140, height: 46, background: 'rgba(242,193,78,0.75)',
          transform: 'rotate(3deg)', border: '2px solid rgba(0,0,0,0.15)'}} />
        {st > 0 ? (
          <div style={{position: 'absolute', right: -40, top: 40, transform: `rotate(-14deg) scale(${stampScale})`, opacity: Math.min(1, st * 2),
            border: `8px solid ${C.red}`, borderRadius: 14, padding: '6px 26px', fontFamily: F.marker, fontSize: 84, color: C.red,
            background: 'rgba(255,246,220,0.85)', letterSpacing: 4}}>REAL</div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
