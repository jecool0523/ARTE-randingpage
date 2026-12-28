import { useEffect, useRef, useState } from 'react';
import { ChevronRight, CirclePlay } from 'lucide-react';
import { useProgressCallback, useSceneProgress } from '@/motion';
import type { VideoSceneData } from '@/data/scenes';

type VideoState = 'idle' | 'playing' | 'paused';

/**
 * 레퍼런스 youtube-player-section 의 커버→재생 인터랙션을 로컬 mp4 에 적용.
 * - 커버/전경 클릭 → 영상 재생(플레이어 노출)
 * - 일시정지/종료 → 커버·플레이 버튼 복귀
 * - 씬 구간 이탈 시 자동 일시정지
 */
export const VideoCoverScene = ({ src, cover, title, description }: VideoSceneData) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<VideoState>('idle');

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const handlePlay = () => {
      setState('playing');
      window.dispatchEvent(new CustomEvent('arte:video-play'));
    };
    const handlePause = () => {
      setState((prev) => (prev === 'idle' ? prev : 'paused'));
      window.dispatchEvent(new CustomEvent('arte:video-pause'));
    };
    const handleEnded = () => {
      setState('idle');
      video.currentTime = 0;
      window.dispatchEvent(new CustomEvent('arte:video-pause'));
    };
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);
    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  // 씬 진행 구간(0 < p < 1)을 벗어날 때마다 재생 중인 영상을 멈춘다 (스크롤 변경 시마다 검사)
  useProgressCallback(progress, (p) => {
    const video = videoRef.current;
    if (!video) return;
    if ((p <= 0 || p >= 1) && !video.paused) video.pause();
  });

  const play = () => {
    const video = videoRef.current;
    if (!video || state === 'playing') return;
    video.volume = 1;
    void video.play().catch(() => undefined);
  };

  return (
    <section
      ref={ref}
      className="arte-scene bg-black"
      data-yt-state={state}
      style={{ height: '120vh' }}
    >
      <div className="arte-stage">
        <div className="arte-yt__bg">
          <div className="arte-yt__video">
            <video
              ref={videoRef}
              src={src}
              playsInline
              preload="metadata"
              controls={state === 'playing'}
            />
          </div>
          <div className="arte-yt__image">
            <img src={cover} alt="" />
          </div>
          <div className="arte-yt__gradient" />
          <div className="arte-yt__solid" />
        </div>

        <div
          className="arte-yt__foreground"
          role="button"
          tabIndex={0}
          aria-label={`${title} 재생`}
          onClick={play}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              play();
            }
          }}
        >
          <div className="arte-yt__play">
            <CirclePlay strokeWidth={1.1} />
          </div>
          <div className="arte-yt__content">
            <h3 className="arte-title-md">{title}</h3>
            {description ? <p className="arte-sm arte-pre">{description}</p> : null}
          </div>
        </div>

        <div className="arte-disclaimer">
          <p className="arte-sm">영상 시청 후 스크롤해주세요.</p>
          <ChevronRight className="arte-chevron-down" />
        </div>
      </div>
    </section>
  );
};
