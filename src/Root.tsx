import { Composition } from 'remotion';
import { Video } from './Video';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TechUcronia"
      component={Video}
      durationInFrames={3600} // 120 segundos * 30 fps
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
