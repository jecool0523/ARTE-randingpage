import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { SCENE_OFFSET_CENTER, useRange, useSceneProgress } from '@/motion';

export const DisclaimerSection = () => {
  const { ref, progress } = useSceneProgress<HTMLElement>(SCENE_OFFSET_CENTER);
  // 레퍼런스: [0, 0.6, 0.7, 1] -> [1, 1, 0.5, 0]
  const opacity = useRange(progress, [0, 0.6, 0.7, 1], [1, 1, 0.5, 0]);

  return (
    <section ref={ref} className="arte-scene bg-black text-white" style={{ height: '100vh' }}>
      <div className="arte-stage">
        <motion.div className="arte-disclaimer-center" style={{ opacity }}>
          <h3 className="arte-h3">히스토리 관람 소요 시간은 약 3 ~ 5분입니다.</h3>
          <p className="arte-sm">원활한 관람을 위해 PC 환경과 이어폰 착용을 권장드립니다.</p>
        </motion.div>

        <motion.div className="arte-disclaimer" style={{ opacity }}>
          <p className="arte-sm">아래로 스크롤하여, 아르떼의 여정에 함께해주세요.</p>
          <ChevronRight className="arte-chevron-down" />
        </motion.div>
      </div>
    </section>
  );
};
