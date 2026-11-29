import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, EndCardItem, F} from './types';
import {lerp, life, outBack, prog} from './anim';

// last seconds: the previous episode's cover as a "watch this next" card (the YouTube end-screen video box goes over it)
export const EndCard: React.FC<{it: EndCardItem; t: number}> = ({it, t}) => {
  const k = life(t, it.t0, it.t1, 0.4, 0.4);
  const u = outBack(prog(t, it.t0 + 0.2, 0.6), 1.5);
  const pulse = 1 + 0.025 * Math.sin((t - it.t0) * 4);
  return (
    <AbsoluteFill style={{opacity: k, background: 'linear-gradient(180deg, #121A33, #2A3B66)'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: F.marker, fontSize: 84, color: C.gold,
        textShadow: `0 6px 0 ${C.ink}`, transform: `scale(${lerp(0.7, 1, u)})`}}>{it.sub}</div>
      {/* the cover sits where the end-screen video element should be placed in Studio: centre, 1056 x 594 */}
      <div style={{position: 'absolute', left: 432, top: 230, width: 1056, height: 594, transform: `scale(${lerp(0.85, 1, u) * pulse})`,
        border: `8px solid ${C.ink}`, borderRadius: 18, overflow: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,0.55)', background: '#000'}}>
        <Img src={staticFile(it.img)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 870, textAlign: 'center', fontFamily: F.kalam, fontSize: 46, color: '#FFF6DC',
        opacity: prog(t, it.t0 + 0.6, 0.4)}}>{it.title}</div>
    </AbsoluteFill>
  );
};
