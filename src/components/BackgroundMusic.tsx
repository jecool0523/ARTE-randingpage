import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Music, Mic2 } from 'lucide-react';

const DEFAULT_VOLUME = 0.85;
/** 보이스 메모 재생 중 배경음악 볼륨 (완전히 끄지 않고 잠시 낮춤) */
const DUCK_VOLUME = 0.06;
const MR_SOURCE = '/S_of_L_mr.mp3';
const VOCAL_SOURCE = '/S_of_L.mp3';
/**
 * 두 트랙의 실측 통합 라우드니스가 MR -10.1 LUFS / VOCAL -14.3 LUFS 로 크게 달라
 * 슬라이더 1.0에서 둘 다 약 -15.5 LUFS가 되도록 트랙별 게인을 보정한다.
 * (기본 볼륨 0.85 적용 시 약 -16.9 LUFS → 영상(-15.5 LUFS)보다 약 1.4 LU 작게)
 */
const MR_GAIN = 0.54;
const VOCAL_GAIN = 0.87;

export const BackgroundMusic = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showPrompt, setShowPrompt] = useState(true);
  const [volume, setVolume] = useState(DEFAULT_VOLUME);
  const [isHovered, setIsHovered] = useState(false);
  // 기본 트랙은 MR(반주): 보컬 트랙은 인트로가 매우 조용해서 첫 클릭 직후 소리가 없는 것처럼 들릴 수 있음
  const [isVocal, setIsVocal] = useState(false);
  const duckedRef = useRef(false);
  const volumeRef = useRef(volume);
  volumeRef.current = volume;
  const isVocalRef = useRef(isVocal);
  isVocalRef.current = isVocal;
  const pausedForVideoRef = useRef(false);

  const outputVolume = useCallback((value: number) => {
    const gain = isVocalRef.current ? VOCAL_GAIN : MR_GAIN;
    return Math.min(1, Math.max(0, value * gain));
  }, []);

  const applyVolume = useCallback(
    (value: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      const next = outputVolume(value);
      audio.volume = duckedRef.current ? Math.min(next, DUCK_VOLUME) : next;
    },
    [outputVolume],
  );

  const safePlay = useCallback((reason: string) => {
    const audio = audioRef.current;
    if (!audio) return;
    const promise = audio.play();
    if (promise !== undefined) {
      promise.catch((error) => {
        // 자동재생이 막혔거나 재생이 취소된 경우 — 상태를 실제와 동기화하고 안내 버튼을 띄운다
        if (reason !== 'autoplay-attempt') {
          console.warn(`[ARTE] 배경음악 재생 실패(${reason}):`, error);
        }
        setIsPlaying(false);
        setShowPrompt(true);
      });
    }
  }, []);

  // 초기 소스/볼륨 세팅 + 자동재생 시도 (브라우저가 막으면 첫 사용자 제스처에서 시작)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = MR_SOURCE;
    audio.volume = outputVolume(DEFAULT_VOLUME);
    audio.loop = true;
    audio.load();
    safePlay('autoplay-attempt');
  }, [safePlay, outputVolume]);

  // 실제 audio 이벤트로 재생 상태 동기화 (성공/실패를 낙관적으로 가정하지 않음)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const handlePlay = () => {
      setIsPlaying(true);
      setShowPrompt(false);
    };
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);
    const handleError = () => {
      setIsPlaying(false);
      console.warn('[ARTE] 배경음악 로드 오류:', audio.error);
    };
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setShowPrompt(false);
    if (audio.paused) {
      safePlay('toggle');
    } else {
      audio.pause();
    }
  }, [safePlay]);

  const handleVolumeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newVolume = parseFloat(e.target.value);
      setVolume(newVolume);
      applyVolume(newVolume);
    },
    [applyVolume],
  );

  const toggleTrack = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextVocal = !isVocal;
    const wasPlaying = !audio.paused;
    const time = audio.currentTime;
    setIsVocal(nextVocal);
    isVocalRef.current = nextVocal;

    const handleLoaded = () => {
      audio.removeEventListener('loadedmetadata', handleLoaded);
      if (time > 0) {
        const max = Number.isFinite(audio.duration) ? audio.duration : time;
        try {
          audio.currentTime = Math.min(time, max);
        } catch {
          /* metadata 준비 전이면 무시 */
        }
      }
    };
    audio.addEventListener('loadedmetadata', handleLoaded);
    audio.src = nextVocal ? VOCAL_SOURCE : MR_SOURCE;
    audio.load();
    const nextOut = outputVolume(volumeRef.current);
    audio.volume = duckedRef.current ? Math.min(nextOut, DUCK_VOLUME) : nextOut;
    if (wasPlaying) safePlay('track-switch');
  }, [isVocal, safePlay, outputVolume]);

  // '관람 시작하기' 이벤트 또는 첫 사용자 제스처에서 재생 시작
  useEffect(() => {
    const startAudio = () => {
      const audio = audioRef.current;
      if (audio && audio.paused) safePlay('user-gesture');
      document.removeEventListener('click', startAudio);
      document.removeEventListener('keydown', startAudio);
    };
    window.addEventListener('startBackgroundMusic', startAudio);
    document.addEventListener('click', startAudio);
    document.addEventListener('keydown', startAudio);
    return () => {
      window.removeEventListener('startBackgroundMusic', startAudio);
      document.removeEventListener('click', startAudio);
      document.removeEventListener('keydown', startAudio);
    };
  }, [safePlay]);

  // 보이스 메모 재생 동안 배경음악 자동 덕킹
  useEffect(() => {
    const onVoicePlay = () => {
      const audio = audioRef.current;
      if (!audio) return;
      duckedRef.current = true;
      audio.volume = Math.min(outputVolume(volumeRef.current), DUCK_VOLUME);
    };
    const onVoicePause = () => {
      const audio = audioRef.current;
      if (!audio) return;
      duckedRef.current = false;
      audio.volume = outputVolume(volumeRef.current);
    };
    window.addEventListener('arte:voice-play', onVoicePlay);
    window.addEventListener('arte:voice-pause', onVoicePause);
    return () => {
      window.removeEventListener('arte:voice-play', onVoicePlay);
      window.removeEventListener('arte:voice-pause', onVoicePause);
    };
  }, [outputVolume]);

  // 영상 재생 동안 배경음악을 일시정지하고, 영상이 멈추면 원래 재생 중이었을 때만 재개
  useEffect(() => {
    const onVideoPlay = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (!audio.paused) {
        pausedForVideoRef.current = true;
        audio.pause();
      }
    };
    const onVideoPause = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (pausedForVideoRef.current) {
        pausedForVideoRef.current = false;
        safePlay('video-resume');
      }
    };
    window.addEventListener('arte:video-play', onVideoPlay);
    window.addEventListener('arte:video-pause', onVideoPause);
    return () => {
      window.removeEventListener('arte:video-play', onVideoPlay);
      window.removeEventListener('arte:video-pause', onVideoPause);
    };
  }, [safePlay]);

  // 안내 버튼 자동 숨김 (재생이 시작되면 즉시 숨김)
  useEffect(() => {
    if (isPlaying) {
      setShowPrompt(false);
      return;
    }
    const timer = setTimeout(() => setShowPrompt(false), 10000);
    return () => clearTimeout(timer);
  }, [isPlaying]);

  return (
    <>
      <audio ref={audioRef} preload="auto" playsInline />

      {/* Music control button */}
      <motion.div
        className="fixed bottom-4 right-4 z-50 flex items-center gap-3 md:bottom-8 md:right-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Controls Panel - Volume & Track Toggle */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, width: 0, padding: 0 }}
              animate={{ opacity: 1, width: 'auto', padding: '0.5rem 0.75rem' }}
              exit={{ opacity: 0, width: 0, padding: 0 }}
              className="hidden items-center gap-4 overflow-hidden rounded-full border border-white/10 bg-black/40 px-3 py-2 backdrop-blur-md md:flex"
            >
              {/* Volume Slider */}
              <div className="flex items-center gap-2">
                <Volume2 className="h-3 w-3 text-white/70" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={handleVolumeChange}
                  aria-label="배경음악 볼륨"
                  className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-white/20 accent-primary"
                />
              </div>

              <div className="h-3 w-[1px] bg-white/20" />

              {/* MR/Vocal Toggle */}
              <button
                onClick={toggleTrack}
                className="flex min-w-[60px] items-center gap-1.5 text-xs text-white/90 transition-colors hover:text-white"
              >
                {isVocal ? (
                  <>
                    <Mic2 className="h-3 w-3 text-primary" />
                    <span>VOCAL</span>
                  </>
                ) : (
                  <>
                    <Music className="h-3 w-3 text-primary" />
                    <span>MR</span>
                  </>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Play/Pause button */}
        <motion.button
          onClick={togglePlay}
          aria-label={isPlaying ? '배경음악 일시정지' : '배경음악 재생'}
          className="group relative flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/40 backdrop-blur-md transition-all hover:bg-black/60 md:h-14 md:w-14"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {isPlaying ? (
            <Volume2 className="h-5 w-5 text-white md:h-6 md:w-6" />
          ) : (
            <VolumeX className="h-5 w-5 text-white/50 md:h-6 md:w-6" />
          )}

          {/* Playing indicator */}
          {isPlaying && (
            <motion.div
              className="absolute -inset-1 rounded-full border border-primary/30"
              animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
        </motion.button>
      </motion.div>

      {/* Initial prompt */}
      <AnimatePresence>
        {showPrompt && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ delay: 2, duration: 0.5 }}
            className="fixed bottom-20 right-4 z-50 md:bottom-24 md:right-8"
          >
            <motion.button
              onClick={togglePlay}
              className="flex items-center gap-2 rounded-full border border-primary/20 bg-black/60 px-4 py-2 backdrop-blur-md transition-all hover:bg-black/80 md:px-6 md:py-3"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Music className="h-4 w-4 text-primary md:h-5 md:w-5" />
              <span className="font-body text-xs text-white md:text-sm">
                Play Seasons of Love
              </span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
