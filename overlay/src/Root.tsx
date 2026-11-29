import React from 'react';
import {CalculateMetadataFunction, Composition} from 'remotion';
import {Episode} from './Episode';
import {Props} from './types';

const demo: Props = {
  fps: 30, width: 1920, height: 1080, durationInFrames: 30 * 40, duration: 40, base: '',
  hud: [{t: 0, money: 40, health: 70, food: 30}, {t: 6, money: 155, health: 65, food: 70}],
  days: [{t: 0, day: 1}, {t: 6, day: 63}],
  hide: [],
  items: [
    {type: 'today', t0: 2, t1: 6, then: '$8 PAN', now: '$330 TODAY'},
    {type: 'diary', t0: 8, t1: 11.5, day: 75, date: 'DEC 1849', note: 'Staying at the river.'},
    {type: 'doc', t0: 12, t1: 17, img: 'docs/harbor.jpg', caption: 'SAN FRANCISCO HARBOR, c. 1850', credit: 'Public domain'},
    {type: 'decision', t0: 18, t1: 22.5, n: 1, a: 'WORK ALONE', b: 'JOIN A TEAM'},
    {type: 'score', t0: 24, t1: 36, total: 41, tTotal: 31,
      rows: [{k: 'DAYS SURVIVED', v: '100 / 100', t: 25}, {k: 'GOLD KEPT', v: '$6', t: 27}, {k: 'PARTNERS LEFT', v: '0', t: 29}]},
  ],
};

const meta: CalculateMetadataFunction<Props> = ({props}) => ({
  durationInFrames: props.durationInFrames,
  fps: props.fps,
  width: props.width,
  height: props.height,
});

export const Root: React.FC = () => (
  <Composition id="Episode" component={Episode} defaultProps={demo} calculateMetadata={meta}
    durationInFrames={demo.durationInFrames} fps={30} width={1920} height={1080} />
);
