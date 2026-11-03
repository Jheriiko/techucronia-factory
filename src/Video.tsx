import React, { useEffect, useRef } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, spring, useVideoConfig } from 'remotion';
import * as PIXI from 'pixi.js';

export const Video = ({ scenes, audio, music }: any) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#02040a' }}>
      {audio && <Audio src={staticFile(audio)} />}
      {music && <Audio src={staticFile(music)} volume={0.25} />}
      
      {scenes.map((scene: any, index: number) => {
        const durationInFrames = scene.duration * 30;
        const startFrame = index * durationInFrames;
        const isMale = index % 2 === 0;

        return (
          <Sequence key={index} from={startFrame} durationInFrames={durationInFrames}>
            <PixiSceneComponent scene={scene} isMale={isMale} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const PixiSceneComponent = ({ scene, isMale }: any) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const primaryColor = isMale ? '#00FFFF' : '#FF00FF';
  const nameLabel = isMale ? 'SYS_ALPHA // HOMBRE' : 'SYS_BETA // MUJER';
  const charsToShow = Math.floor(frame / 1.3);
  const displayedText = scene.text.slice(0, charsToShow);
  const scaleAnim = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });

  useEffect(() => {
    if (!canvasRef.current) return;
    const app = new PIXI.Application({
      view: canvasRef.current,
      width: 1080,
      height: 1920,
      backgroundAlpha: 0,
      antialias: true,
    });
    const particlesCount = 80;
    const graphics = new PIXI.Graphics();
    const colorHex = isMale ? 0x00FFFF : 0xFF00FF;

    for (let i = 0; i < particlesCount; i++) {
      const x = (Math.sin(i + frame * 0.05) * 0.5 + 0.5) * 1080;
      const y = ((i * 25 + frame * 4) % 1920);
      const radius = Math.random() * 4 + 2;
      graphics.beginFill(colorHex, Math.random() * 0.7 + 0.3);
      graphics.drawCircle(x, y, radius);
      graphics.endFill();
    }
    app.stage.addChild(graphics);
    return () => { app.destroy(true, true); };
  }, [frame, isMale]);

  return (
    <AbsoluteFill style={{ justifyContent: 'space-between', alignItems: 'center', padding: '90px 40px' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', zIndex: 10 }}>
        <div style={{ width: '45%', padding: '18px', borderRadius: '16px', background: isMale ? 'rgba(0, 255, 255, 0.15)' : 'rgba(10, 15, 30, 0.7)', border: \`2px solid \${isMale ? '#00FFFF' : '#1e293b'}\`, boxShadow: isMale ? '0 0 30px rgba(0, 255, 255, 0.5)' : 'none', backdropFilter: 'blur(10px)', opacity: isMale ? 1 : 0.35, transform: \`scale(\${isMale ? 1.05 : 0.95})\`, transition: 'all 0.2s ease' }}>
          <div style={{ color: '#00FFFF', fontFamily: 'monospace', fontWeight: 'bold', fontSize: '16px' }}>SYS_ALPHA</div>
          <div style={{ color: '#A0AEC0', fontFamily: 'monospace', fontSize: '12px' }}>{isMale ? 'TRANSMITIENDO...' : 'SILENCIO'}</div>
        </div>
        <div style={{ width: '45%', padding: '18px', borderRadius: '16px', background: !isMale ? 'rgba(255, 0, 255, 0.15)' : 'rgba(10, 15, 30, 0.7)', border: \`2px solid \${!isMale ? '#FF00FF' : '#1e293b'}\`, boxShadow: !isMale ? '0 0 30px rgba(255, 0, 255, 0.5)' : 'none', backdropFilter: 'blur(10px)', opacity: !isMale ? 1 : 0.35, transform: \`scale(\${!isMale ? 1.05 : 0.95})\`, transition: 'all 0.2s ease' }}>
          <div style={{ color: '#FF00FF', fontFamily: 'monospace', fontWeight: 'bold', fontSize: '16px' }}>SYS_BETA</div>
          <div style={{ color: '#A0AEC0', fontFamily: 'monospace', fontSize: '12px' }}>{!isMale ? 'TRANSMITIENDO...' : 'SILENCIO'}</div>
        </div>
      </div>

      <div style={{ width: '95%', zIndex: 20, transform: \`scale(\${scaleAnim})\` }}>
        <div style={{ backgroundColor: 'rgba(2, 6, 23, 0.92)', border: \`3px solid \${primaryColor}\`, borderRadius: '24px', padding: '40px 30px', boxShadow: \`0 0 50px \${primaryColor}40\`, position: 'relative' }}>
          <span style={{ position: 'absolute', top: '-16px', left: '25px', background: primaryColor, color: '#000', fontFamily: 'monospace', fontWeight: '900', fontSize: '13px', padding: '3px 12px', borderRadius: '6px' }}>{nameLabel}</span>
          <h1 style={{ color: '#FFFFFF', fontFamily: 'monospace', fontSize: '50px', fontWeight: 'bold', lineHeight: 1.25, margin: 0, textShadow: \`0 0 20px \${primaryColor}\` }}>
            {displayedText}<span style={{ color: primaryColor, opacity: frame % 10 > 5 ? 1 : 0 }}>_</span>
          </h1>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '60px', zIndex: 10 }}>
        {[...Array(16)].map((_, i) => (
          <div key={i} style={{ width: '12px', height: \`\${10 + Math.abs(Math.sin(frame * 0.4 + i)) * 50}px\`, backgroundColor: primaryColor, boxShadow: \`0 0 12px \${primaryColor}\`, borderRadius: '4px' }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
