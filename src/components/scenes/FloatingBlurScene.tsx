import { motion, type MotionValue } from 'framer-motion';
import { SCENE_OFFSET_DYING, useParallaxY, useRange, useSceneProgress } from '@/motion';
import type { FloatingSceneData } from '@/data/scenes';

interface FloatingItemProps {
  src: string;
  index: number;
  main: boolean;
  progress: MotionValue<number>;
}

const FloatingItem = ({ src, index, main, progress }: FloatingItemProps) => {
  // 레퍼런스: Math.random()을 마운트 시 1회 고정 → 사진마다 다른 속도로 부유
  const y = useParallaxY(progress);
  const mainBlurOpacity = useRange(progress, [0.7, 1], [1, 0]);

  return (
    <motion.div className="arte-float" data-index={index} style={{ y }}>
      <div className="arte-float__image">
        <img src={src} alt="" />
      </div>
      <motion.div
        className="arte-float__blur"
        style={main ? { opacity: mainBlurOpacity } : undefined}
      />
    </motion.div>
  );
};

/** 레퍼런스 blurry-recall-section: 흐린 부유 이미지 4장 + 메인 이미지 0.7p부터 선명 */
export const FloatingBlurScene = ({ images, text }: FloatingSceneData) => {
  const { ref, progress } = useSceneProgress<HTMLElement>(SCENE_OFFSET_DYING);

  return (
    <section ref={ref} className="arte-scene arte-blurry" style={{ height: '200vh' }}>
      <div className="arte-stage">
        <div className="arte-blurry__text">
          <span className="arte-pre">{text}</span>
        </div>
        {images.map((src, index) => (
          <FloatingItem key={index} src={src} index={index} main={index === 0} progress={progress} />
        ))}
      </div>
    </section>
  );
};
