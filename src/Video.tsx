import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';

export const Video = ({ scenes, audio, music }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#050510' }}>
      {audio && <Audio src={staticFile(audio)} />}
      {music && <Audio src={staticFile(music)} volume={0.3} />}
      
      {/* Fondo de Cuadrícula Cyberpunk */}
      <div style={{
        position: 'absolute', width: '100%', height: '100%',
        backgroundImage: 'linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)',
        backgroundSize: '50px 50px',
        perspective: '500px',
        transform: 'rotateX(60deg) translateY(-100px)',
      }} />

      {/* Scanlines */}
      <div style={{
        position: 'absolute', width: '100%', height: '100%',
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 0, 0, 0.3) 2px, rgba(0, 0, 0, 0.3) 4px)',
      }} />

      {scenes.map((scene, index) => {
        const durationInFrames = scene.duration * 30;
        const startFrame = index * durationInFrames;
        return (
          <Sequence key={index} from={startFrame} durationInFrames={durationInFrames}>
            <SceneComponent scene={scene} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const SceneComponent = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Efecto Máquina de Escribir
  const charsToShow = Math.floor(frame / 1.5);
  const displayedText = scene.text.slice(0, charsToShow);

  // Animación de entrada de la caja
  const textScale = spring({ frame, fps, config: { damping: 15, stiffness: 100 } });

  // Glitch aleatorio (basado en el frame para que Remotion lo renderice)
  const glitchX = Math.sin(frame * 2.5) * 5;
  const isGlitching = frame % 15 === 0;

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      
      {/* Texto Principal con Efecto Neón */}
      <div style={{
        width: '90%',
        transform: `scale(${textScale}) translateX(${isGlitching ? glitchX : 0}px)`,
        zIndex: 10,
      }}>
        <div style={{
          backgroundColor: 'rgba(0, 20, 40, 0.8)',
          border: '2px solid #00FFFF',
          borderRadius: '10px',
          padding: '30px',
          boxShadow: '0 0 30px rgba(0, 255, 255, 0.5), inset 0 0 20px rgba(0, 255, 255, 0.2)',
        }}>
          <h1 style={{
            color: '#FFFFFF',
            fontFamily: 'monospace',
            fontSize: '65px',
            fontWeight: 'bold',
            textAlign: 'center',
            textShadow: '0 0 10px #00FFFF, 0 0 20px #00FFFF, 0 0 40px #00FFFF',
            margin: 0,
            lineHeight: 1.2
          }}>
            {displayedText}
            <span style={{ color: '#FF00FF', opacity: frame % 20 > 10 ? 1 : 0 }}>_</span>
          </h1>
        </div>
      </div>

      {/* Ecualizador de Audio Simulado (Barras) */}
      <div style={{
        position: 'absolute',
        bottom: 100,
        display: 'flex',
        gap: '15px',
        alignItems: 'flex-end',
        height: '100px'
      }}>
        {[...Array(9)].map((_, i) => {
          const height = 20 + Math.abs(Math.sin(frame * 0.2 + i)) * 80;
          return (
            <div key={i} style={{
              width: '25px',
              height: `${height}px`,
              backgroundColor: '#00FFFF',
              boxShadow: '0 0 15px #00FFFF',
              borderRadius: '5px 5px 0 0'
            }} />
          );
        })}
      </div>

    </AbsoluteFill>
  );
};
