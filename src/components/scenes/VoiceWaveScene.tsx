import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import { motion } from 'framer-motion';
import { ChevronRight, Pause, Play } from 'lucide-react';
import { useRange, useSceneProgress } from '@/motion';
import type { VoiceSceneData } from '@/data/scenes';

/** 레퍼런스 ine-voice-section: 고정 배경 + wavesurfer 파형 플레이어 */
export const VoiceWaveScene = ({
  background,
  eyebrow,
  heading,
  centerText,
  audioUrl,
  hint,
}: VoiceSceneData) => {
  const waveRef = useRef<HTMLDivElement>(null);
  const waveSurferRef = useRef<WaveSurfer | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  const { ref, progress } = useSceneProgress<HTMLElement>();
  const bgScale = useRange(progress, [0, 1], [1.08, 1]);
  const introOpacity = useRange(progress, [0.05, 0.5], [0, 1]);
  const introY = useRange(progress, [0.05, 0.5], [22, 0]);

  useEffect(() => {
    const container = waveRef.current;
    if (!container) return;
    setReady(false);
    setPlaying(false);

    const ws = WaveSurfer.create({
      container,
      height: 64,
      waveColor: 'rgba(255, 255, 255, 0.9)',
      progressColor: '#8A2BE2',
      cursorWidth: 0,
      barWidth: 4,
      barGap: 2,
      barRadius: 4,
      url: audioUrl,
      normalize: true,
    });
    waveSurferRef.current = ws;
    ws.on('ready', () => setReady(true));
    ws.on('play', () => setPlaying(true));
    ws.on('pause', () => setPlaying(false));
    ws.on('finish', () => setPlaying(false));

    return () => {
      waveSurferRef.current = null;
      ws.destroy();
    };
  }, [audioUrl]);

  const toggle = () => {
    const ws = waveSurferRef.current;
    if (!ws || !ready) return;
    void ws.playPause();
  };

  return (
    <section ref={ref} className="arte-scene arte-voice" style={{ height: '120vh' }}>
      <div className="arte-stage">
        <div className="arte-mono__bg" aria-hidden="true">
          <motion.img src={background} alt="" style={{ scale: bgScale }} />
        </div>
        <div className="arte-voice__shade" aria-hidden="true" />

        <motion.div className="arte-voice__top" style={{ opacity: introOpacity, y: introY }}>
          <p className="arte-sm">{eyebrow}</p>
          <h3 className="arte-h3">{heading}</h3>
        </motion.div>

        <motion.div className="arte-voice__center" style={{ opacity: introOpacity }}>
          <span className="arte-pre">{centerText}</span>
        </motion.div>

        <div className="arte-voice__player">
          <button
            type="button"
            className="arte-voice__btn"
            onClick={toggle}
            disabled={!ready}
            aria-label={playing ? '음성 일시정지' : '음성 재생'}
          >
            {playing ? (
              <Pause className="h-6 w-6" fill="currentColor" />
            ) : (
              <Play className="h-6 w-6" fill="currentColor" />
            )}
          </button>
          <div ref={waveRef} className="arte-voice__wave" />
        </div>

        <div className="arte-disclaimer">
          <p className="arte-sm">{hint}</p>
          <ChevronRight className="arte-chevron-down" />
        </div>
      </div>
    </section>
  );
};
