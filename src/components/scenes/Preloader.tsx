import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PRELOADER_EXIT_MS, springExit } from '@/motion';

interface PreloaderProps {
  progress: number;
  ready: boolean;
}

/** 레퍼런스의 이미지 프리로드 스크린 (진행 바 + 스프링 페이드아웃) */
export const Preloader = ({ progress, ready }: PreloaderProps) => {
  const [exiting, setExiting] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!ready) return;
    setExiting(true);
    const timer = window.setTimeout(() => setVisible(false), PRELOADER_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (!visible) return null;

  const percent = Math.round(progress * 100);

  return (
    <motion.div
      className="arte-preloader"
      data-exiting={exiting}
      initial={false}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={springExit()}
      aria-hidden={exiting}
    >
      <div className="arte-preloader__inner">
        <div className="arte-preloader__label">ARTE HISTORY</div>
        <div
          className="arte-preloader__bar"
          role="progressbar"
          aria-label="이미지 로딩 진행률"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="arte-preloader__fill" style={{ transform: `scaleX(${progress})` }} />
        </div>
        <div className="arte-preloader__count">{percent}%</div>
      </div>
    </motion.div>
  );
};
