import { AbsoluteFill, Img, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';

export const Video = ({ scenes, audio, music }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0a192f' }}>
      {audio && <Audio src={staticFile(audio)} />}
      {music && <Audio src={staticFile(music)} volume={0.3} />}
      
      {scenes.map((scene, index) => {
        const durationInFrames = scene.duration * 30;
        const startFrame = index * durationInFrames;
        return (
          <Sequence key={index} from={startFrame} durationInFrames={durationInFrames}>
            <AbsoluteFill>
              <Img src={staticFile(scene.image)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              
              {/* Efecto de texto: Aparece de abajo hacia arriba con rebote */}
              <div style={{
                position: 'absolute',
                bottom: 150,
                left: 50,
                right: 50,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}>
                <span style={{
                  color: 'white',
                  fontSize: 65,
                  fontWeight: '900',
                  fontFamily: 'sans-serif',
                  textAlign: 'center',
                  textShadow: '4px 4px 0px black, -2px -2px 0px black, 2px -2px 0px black, -2px 2px 0px black',
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  padding: '15px 30px',
                  borderRadius: '20px',
                  transform: `scale(${spring({ frame: useCurrentFrame() - startFrame, fps: useVideoConfig().fps, config: { damping: 12 } })})`,
                }}>
                  {scene.text}
                </span>
              </div>
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
