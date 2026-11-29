import React from 'react';
import {AbsoluteFill, OffthreadVideo, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Props} from './types';
import {Hud} from './Hud';
import {Doc} from './Doc';
import {Today} from './Today';
import {Decision} from './Decision';
import {Diary} from './Diary';
import {Score} from './Score';
import {ThenNow} from './ThenNow';
import {EndCard} from './EndCard';

// fonts from the engine (OFL / Apache 2.0), loaded before the first frame
const FONTS: [string, string][] = [
  ['PermanentMarker', 'fonts/PermanentMarker-Regular.ttf'],
  ['KalamBold', 'fonts/Kalam-Bold.ttf'],
  ['CaveatBrush', 'fonts/CaveatBrush-Regular.ttf'],
];
const fontHandle = delayRender('fonts');
Promise.all(FONTS.map(([name, file]) => new FontFace(name, `url(${staticFile(file)})`).load().then((f) => document.fonts.add(f))))
  .then(() => continueRender(fontHandle))
  .catch((e) => { console.error(e); continueRender(fontHandle); });

export const Episode: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const live = p.items.filter((it) => t >= it.t0 - 0.05 && t < it.t1 + 0.05);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {p.base ? <OffthreadVideo src={staticFile(p.base)} muted /> : <AbsoluteFill style={{background: '#8FB3D0'}} />}
      {live.map((it, i) => {
        const k = `${it.type}-${it.t0}-${i}`;
        switch (it.type) {
          case 'doc': return <Doc key={k} it={it} t={t} />;
          case 'today': return <Today key={k} it={it} t={t} />;
          case 'decision': return <Decision key={k} it={it} t={t} />;
          case 'diary': return <Diary key={k} it={it} t={t} />;
          case 'score': return <Score key={k} it={it} t={t} />;
          case 'thennow': return <ThenNow key={k} it={it} t={t} />;
          case 'endcard': return <EndCard key={k} it={it} t={t} />;
          default: return null;
        }
      })}
      <Hud p={p} t={t} />
    </AbsoluteFill>
  );
};
