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
  const mediaRef = useRef<HTMLAudioElement>(null);
  const waveSurferRef = useRef<WaveSurfer | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState(false);

  const { ref, progress } = useSceneProgress<HTMLElement>();
  const bgScale = useRange(progress, [0, 1], [1.08, 1]);
  const introOpacity = useRange(progress, [0.05, 0.5], [0, 1]);
  const introY = useRange(progress, [0.05, 0.5], [22, 0]);

  useEffect(() => {
    const container = waveRef.current;
    const media = mediaRef.current;
    if (!container || !media) return;
    setReady(false);
    setPlaying(false);
    setError(false);

    const ws = WaveSurfer.create({
      container,
      media,
      height: 64,
      waveColor: 'rgba(255, 255, 255, 0.9)',
      progressColor: '#5c7dd6',
      cursorWidth: 0,
      barWidth: 4,
      barGap: 2,
      barRadius: 4,
      url: audioUrl,
      normalize: true,
    });
    waveSurferRef.current = ws;
    ws.on('ready', () => {
      setReady(true);
      setError(false);
    });
    ws.on('play', () => {
      setPlaying(true);
      window.dispatchEvent(new CustomEvent('arte:voice-play'));
    });
    ws.on('pause', () => {
      setPlaying(false);
      window.dispatchEvent(new CustomEvent('arte:voice-pause'));
    });
    ws.on('finish', () => {
      setPlaying(false);
      window.dispatchEvent(new CustomEvent('arte:voice-pause'));
    });
    ws.on('error', (err) => {
      setError(true);
      console.warn('[ARTE] 보이스 오디오 로드/재생 실패:', err);
    });

    return () => {
      window.dispatchEvent(new CustomEvent('arte:voice-pause'));
      waveSurferRef.current = null;
      ws.destroy();
    };
  }, [audioUrl]);

  // 영상 재생을 시작하면 보이스 메모도 멈춰 영상 소리에 집중하게 한다
  useEffect(() => {
    const pauseForVideo = () => {
      const ws = waveSurferRef.current;
      if (ws && ws.isPlaying()) ws.pause();
    };
    window.addEventListener('arte:video-play', pauseForVideo);
    return () => window.removeEventListener('arte:video-play', pauseForVideo);
  }, []);

  const toggle = () => {
    const ws = waveSurferRef.current;
    if (!ws || !ready) return;
    Promise.resolve(ws.playPause()).catch((err) => {
      console.warn('[ARTE] 보이스 재생 실패:', err);
      setPlaying(false);
      setError(true);
    });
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
            title={error ? '오디오를 불러오지 못했습니다.' : undefined}
          >
            {playing ? (
              <Pause className="h-6 w-6" fill="currentColor" />
            ) : (
              <Play className="h-6 w-6" fill="currentColor" />
            )}
          </button>
          <div ref={waveRef} className="arte-voice__wave" />
          {/* wavesurfer가 쓰는 실제 audio 엘리먼트 — DOM에 붙어 있어 브라우저 호환성이 안정적 */}
          <audio ref={mediaRef} preload="auto" playsInline hidden />
        </div>

        <div className="arte-disclaimer">
          <p className="arte-sm">{hint}</p>
          <ChevronRight className="arte-chevron-down" />
        </div>
      </div>
    </section>
  );
};
