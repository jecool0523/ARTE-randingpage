import { motion } from 'framer-motion';
import { useClipInset, useRange, useSceneProgress } from '@/motion';
import type { GrowClipData } from '@/data/scenes';

/**
 * 레퍼런스 full-page-growup-another-ine-image-grid-section:
 * scale 0.2→1 과 clip-path inset 40%→0% 가 동시에 진행되며 풀페이지 이미지가 열린다.
 */
export const GrowClipScene = ({ image, text }: GrowClipData) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const scale = useRange(progress, [0, 0.8], [0.2, 1]);
  const clipPath = useClipInset(progress, { input: [0, 0.8], from: 40, to: 0 });

  return (
    <section ref={ref} className="arte-scene arte-another" style={{ height: '200vh' }}>
      <div className="arte-stage">
        <div className="arte-another__text">
          <span className="arte-pre">{text}</span>
        </div>
        <motion.div className="arte-another__full" style={{ scale, clipPath }}>
          <img src={image} alt="" />
        </motion.div>
      </div>
    </section>
  );
};
