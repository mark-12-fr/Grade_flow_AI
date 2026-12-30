import { Composition } from 'remotion';
import { Film } from './Film';
import { FPS } from './lib/film';
import { T } from './timeline';

export const Root = () => <Composition id="Film" component={Film} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(T.end * FPS)} defaultProps={{ samples: 1, quality: 16 }}
  calculateMetadata={({ props }) => ({ fps: FPS * props.samples, durationInFrames: Math.round(T.end * FPS) * props.samples })} />;
