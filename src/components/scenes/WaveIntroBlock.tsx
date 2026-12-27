import { useRef } from 'react';
import { motion, useInView, type MotionValue } from 'framer-motion';
import { SCENE_OFFSET_TRAVERSE, useRange, useSceneProgress } from '@/motion';
import { WaveCanvas } from './WaveCanvas';

interface WaveLineProps {
  progress: MotionValue<number>;
  text: string;
  index: number;
}

/**
 * 웨이브 위 모놀로그 한 줄.
 * 섹션이 뷰포트를 통과하는 동안 줄별로 시차를 두고 페이드/상승 → 마지막 구간에서 함께 페이드아웃.
 */
const WaveLine = ({ progress, text, index }: WaveLineProps) => {
  const start = 0.14 + index * 0.05;
  const end = start + 0.22;
  const opacity = useRange(progress, [start, end, 0.74, 0.9], [0, 1, 1, 0]);
  const y = useRange(progress, [start, end], [28, 0]);

  return (
    <motion.p className="arte-h3" style={{ opacity, y }}>
      {text}
    </motion.p>
  );
};

interface WaveMonologueSectionProps {
  lines: string[];
  tone: 'entry' | 'exit';
}

const WaveMonologueSection = ({ lines, tone }: WaveMonologueSectionProps) => {
  const { ref, progress } = useSceneProgress<HTMLElement>(SCENE_OFFSET_TRAVERSE);

  return (
    <section ref={ref} className="arte-wave-section" data-tone={tone}>
      <div className="arte-wave-text">
        {lines.map((line, index) => (
          <WaveLine key={`${tone}-${index}`} progress={progress} text={line} index={index} />
        ))}
      </div>
    </section>
  );
};

interface WaveIntroBlockProps {
  linesA: string[];
  linesB: string[];
}

/** 오프닝 WebGL 파동 배경 + 모놀로그 2씬 + 흰색 브리지 (레퍼런스 B 컴포넌트) */
export const WaveIntroBlock = ({ linesA, linesB }: WaveIntroBlockProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '20% 0px 20% 0px' });

  return (
    <div ref={ref} className="arte-wave-wrap">
      <div className="arte-wave-bg" aria-hidden="true">
        <WaveCanvas active={inView} />
      </div>

      <div className="arte-wave-gap" />

      <WaveMonologueSection lines={linesA} tone="entry" />
      <WaveMonologueSection lines={linesB} tone="exit" />

      <div className="arte-wave-bridge" />
    </div>
  );
};
