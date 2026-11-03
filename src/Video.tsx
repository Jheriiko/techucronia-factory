import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, spring, useVideoConfig } from 'remotion';

export const Video = ({ scenes, audio, music }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#030712' }}>
      {audio && <Audio src={staticFile(audio)} />}
      {music && <Audio src={staticFile(music)} volume={0.3} />}
      
      {/* Fondo Cyberpunk con Líneas de Perspectiva */}
      <div style={{
        position: 'absolute', width: '100%', height: '100%',
        backgroundImage: 'linear-gradient(rgba(0, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 0, 255, 0.04) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
      }} />

      {scenes.map((scene, index) => {
        const durationInFrames = scene.duration * 30;
        const startFrame = index * durationInFrames;
        
        // Alternar personajes: Par = Hombre (Alpha), Impar = Mujer (Beta)
        const isMale = index % 2 === 0;

        return (
          <Sequence key={index} from={startFrame} durationInFrames={durationInFrames}>
            <SceneComponent scene={scene} isMale={isMale} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const SceneComponent = ({ scene, isMale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const charsToShow = Math.floor(frame / 1.5);
  const displayedText = scene.text.slice(0, charsToShow);
  const scaleAnim = spring({ frame, fps, config: { damping: 12, stiffness: 120 } });

  const primaryColor = isMale ? '#00FFFF' : '#FF00FF';
  const secondaryColor = isMale ? '#FF00FF' : '#00FFFF';
  const nameLabel = isMale ? 'SYS_ALPHA // EL HOMBRE' : 'SYS_BETA // LA MUJER';

  return (
    <AbsoluteFill style={{ 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '80px 40px',
      flexDirection: 'column' 
    }}>
      
      {/* CABECERA: DUPLICADO DE TARJETAS DE PERSONAJES (HUD SPLIT) */}
      <div style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        zIndex: 10,
      }}>
        {/* Panel Personaje Hombre */}
        <div style={{
          width: '42%',
          padding: '20px',
          borderRadius: '15px',
          background: isMale ? 'rgba(0, 255, 255, 0.12)' : 'rgba(10, 15, 30, 0.6)',
          border: `2px solid ${isMale ? '#00FFFF' : '#1e293b'}`,
          boxShadow: isMale ? '0 0 25px rgba(0, 255, 255, 0.4)' : 'none',
          opacity: isMale ? 1 : 0.4,
          transform: `scale(${isMale ? 1.05 : 0.95})`,
          transition: 'all 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          gap: '15px'
        }}>
          <div style={{
            width: '60px', height: '60px', borderRadius: '50%',
            background: '#00FFFF22', border: '2px solid #00FFFF',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            fontSize: '28px'
          }}>👨‍💻</div>
          <div>
            <div style={{ color: '#00FFFF', fontFamily: 'monospace', fontSize: '14px', fontWeight: 'bold' }}>ALPHA</div>
            <div style={{ color: '#fff', fontFamily: 'monospace', fontSize: '12px' }}>{isMale ? 'HABLANDO...' : 'EN ESPERA'}</div>
          </div>
        </div>

        {/* Panel Personaje Mujer */}
        <div style={{
          width: '42%',
          padding: '20px',
          borderRadius: '15px',
          background: !isMale ? 'rgba(255, 0, 255, 0.12)' : 'rgba(10, 15, 30, 0.6)',
          border: `2px solid ${!isMale ? '#FF00FF' : '#1e293b'}`,
          boxShadow: !isMale ? '0 0 25px rgba(255, 0, 255, 0.4)' : 'none',
          opacity: !isMale ? 1 : 0.4,
          transform: `scale(${!isMale ? 1.05 : 0.95})`,
          transition: 'all 0.3s ease',
          display: 'flex',
          alignItems: 'center',
          gap: '15px'
        }}>
          <div style={{
            width: '60px', height: '60px', borderRadius: '50%',
            background: '#FF00FF22', border: '2px solid #FF00FF',
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            fontSize: '28px'
          }}>👩‍⚖️</div>
          <div>
            <div style={{ color: '#FF00FF', fontFamily: 'monospace', fontSize: '14px', fontWeight: 'bold' }}>BETA</div>
            <div style={{ color: '#fff', fontFamily: 'monospace', fontSize: '12px' }}>{!isMale ? 'HABLANDO...' : 'EN ESPERA'}</div>
          </div>
        </div>
      </div>

      {/* CENTRO: DIÁLOGO ACTIVO CON EFECTO DE ESCRITURA */}
      <div style={{
        width: '92%',
        transform: `scale(${scaleAnim})`,
        zIndex: 20,
        margin: 'auto 0'
      }}>
        <div style={{
          backgroundColor: 'rgba(5, 10, 25, 0.92)',
          border: `3px solid ${primaryColor}`,
          borderRadius: '20px',
          padding: '45px 35px',
          boxShadow: `0 0 40px ${primaryColor}60, inset 0 0 25px ${primaryColor}30`,
          position: 'relative'
        }}>
          {/* Etiqueta flotante del hablante */}
          <div style={{
            position: 'absolute',
            top: '-18px',
            left: '30px',
            backgroundColor: primaryColor,
            color: '#030712',
            fontFamily: 'monospace',
            fontWeight: '900',
            fontSize: '14px',
            padding: '4px 15px',
            borderRadius: '8px',
            letterSpacing: '2px',
          }}>
            {nameLabel}
          </div>

          <h1 style={{
            color: '#FFFFFF',
            fontFamily: 'monospace',
            fontSize: '52px',
            fontWeight: 'bold',
            textAlign: 'left',
            textShadow: `0 0 15px ${primaryColor}`,
            margin: 0,
            lineHeight: 1.3
          }}>
            {displayedText}
            <span style={{ color: secondaryColor, opacity: frame % 20 > 10 ? 1 : 0 }}>_</span>
          </h1>
        </div>
      </div>

      {/* PIE DE PÁGINA: ECUALIZADOR DINÁMICO */}
      <div style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-end',
        gap: '12px',
        height: '70px',
        zIndex: 10
      }}>
        {[...Array(12)].map((_, i) => {
          const barHeight = 15 + Math.abs(Math.sin(frame * 0.3 + i * 0.5)) * 55;
          return (
            <div key={i} style={{
              width: '18px',
              height: `${barHeight}px`,
              backgroundColor: primaryColor,
              boxShadow: `0 0 15px ${primaryColor}`,
              borderRadius: '4px 4px 0 0'
            }} />
          );
        })}
      </div>

    </AbsoluteFill>
  );
};
