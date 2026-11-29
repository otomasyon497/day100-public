import React from 'react';
import {C, F, HudKey, Props} from './types';
import {clamp, ease, lerp, outBack, prog} from './anim';

// A. survival HUD, top right: DAY n/100 + money, health, food (replaces the engine's day badge)
const X1 = 1870, Y0 = 36, WD = 350;

function valueAt(keys: HudKey[], t: number, f: 'money' | 'health' | 'food') {
  let i = -1;
  for (let j = 0; j < keys.length; j++) if (keys[j].t <= t) i = j;
  if (i < 0) return {v: keys[0]?.[f] ?? 0, d: 0, since: 99};
  const cur = keys[i][f], prev = i > 0 ? keys[i - 1][f] : cur, since = t - keys[i].t;
  return {v: lerp(prev, cur, ease(since / 0.9)), d: cur - prev, since};
}

function visible(hide: [number, number][], t: number) {
  // fade 0.25 s at the edges of every hidden range
  let k = 1;
  for (const [a, b] of hide) {
    if (t >= a - 0.25 && t <= b + 0.25) k = Math.min(k, 1 - Math.min(prog(t, a - 0.25, 0.25), 1 - prog(t, b, 0.25)));
  }
  return clamp(k);
}

const Coin = () => (
  <svg width={44} height={44} viewBox="0 0 44 44"><circle cx={22} cy={22} r={18} fill={C.gold} stroke={C.ink} strokeWidth={4} />
    <text x={22} y={30} textAnchor="middle" fontFamily={F.marker} fontSize={22} fill={C.ink}>$</text></svg>
);
const Heart = () => (
  <svg width={44} height={44} viewBox="0 0 44 44"><path d="M22 38 C6 26 4 16 10 10 C15 5 20 8 22 13 C24 8 29 5 34 10 C40 16 38 26 22 38Z"
    fill={C.red} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" /></svg>
);
const Bread = () => (
  <svg width={44} height={44} viewBox="0 0 44 44"><path d="M6 30 C4 16 12 10 22 10 C32 10 40 16 38 30 Z" fill="#D9963F" stroke={C.ink} strokeWidth={4}
    strokeLinejoin="round" /><path d="M15 16 L13 24 M22 15 L22 24 M29 16 L31 24" stroke={C.ink} strokeWidth={3} strokeLinecap="round" /></svg>
);

const Bar: React.FC<{v: number; color: string; t: number}> = ({v, color, t}) => {
  const low = v < 25;
  const pulse = low ? 0.55 + 0.45 * Math.abs(Math.sin(t * 4)) : 1;
  return (
    <div style={{flex: 1, height: 20, borderRadius: 10, background: '#3C3846', border: `3px solid ${C.ink}`, overflow: 'hidden'}}>
      <div style={{width: `${clamp(v / 100) * 100}%`, height: '100%', background: low ? C.red : color, opacity: pulse}} />
    </div>
  );
};

export const Hud: React.FC<{p: Props; t: number}> = ({p, t}) => {
  if (!p.hud.length || t < (p.hud[0]?.t ?? 0) - 0.3) return null;
  const vis = visible(p.hide, t);
  if (vis <= 0.01) return null;
  let day = p.days[0]?.day ?? 1, dayT = -99;
  for (const d of p.days) if (d.t <= t) { day = d.day; dayT = d.t; }
  const pop = dayT > 0 ? outBack(prog(t, dayT, 0.45), 2.2) : 1;
  const dayScale = dayT > 0 && t - dayT < 0.45 ? 0.7 + 0.3 * pop : 1;
  const money = valueAt(p.hud, t, 'money'), health = valueAt(p.hud, t, 'health'), food = valueAt(p.hud, t, 'food');
  const deltaShow = money.d !== 0 && money.since < 1.8;
  const du = prog(t, t - money.since, 1.8);
  const row: React.CSSProperties = {display: 'flex', alignItems: 'center', gap: 12, height: 50};
  return (
    <div style={{position: 'absolute', left: X1 - WD, top: Y0, width: WD, opacity: vis, transform: `scale(${lerp(0.92, 1, vis)})`,
      transformOrigin: 'top right'}}>
      <div style={{background: C.panel, borderRadius: 22, padding: '14px 22px 16px', border: `3px solid ${C.ink}`,
        boxShadow: '0 8px 22px rgba(0,0,0,0.35)'}}>
        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', transform: `scale(${dayScale})`,
          transformOrigin: 'center'}}>
          <span style={{fontFamily: F.kalam, fontSize: 46, color: C.gold}}>DAY</span>
          <span style={{fontFamily: F.kalam, fontSize: 74, color: C.cream, lineHeight: 1}}>{day}</span>
        </div>
        <div style={{height: 14, borderRadius: 7, background: '#3C3846', margin: '6px 0 12px'}}>
          <div style={{width: `${Math.min(day, 100)}%`, height: '100%', borderRadius: 7, background: C.gold}} />
        </div>
        <div style={row}><Coin /><span style={{fontFamily: F.marker, fontSize: 40, color: C.gold}}>${Math.round(money.v)}</span></div>
        <div style={row}><Heart /><Bar v={health.v} color={C.green} t={t} /></div>
        <div style={row}><Bread /><Bar v={food.v} color="#E0A44A" t={t} /></div>
      </div>
      {deltaShow ? (
        <div style={{position: 'absolute', right: WD + 16, top: 150 - 40 * du, opacity: 1 - prog(t, t - money.since + 1.2, 0.6),
          fontFamily: F.marker, fontSize: 52, color: money.d > 0 ? C.green : C.red, WebkitTextStroke: `2px ${C.ink}`,
          textShadow: '0 4px 0 rgba(0,0,0,0.35)', whiteSpace: 'nowrap'}}>
          {money.d > 0 ? '+' : '-'}${Math.abs(money.d)}
        </div>
      ) : null}
    </div>
  );
};
