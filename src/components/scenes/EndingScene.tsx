import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Reveal, useRange, useSceneProgress, useTrigger } from '@/motion';
import type { EndingData } from '@/data/scenes';

/** 레퍼런스 logo-section: 배경 + 두 로고 + p>0.8에서 감사 문구 */
export const EndingScene = ({ background, brandLogo, titleLogo, thanks }: EndingData) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const thanksVisible = useTrigger(progress, 0.8);
  const thanksOpacity = useRange(progress, [0.8, 0.9], [0, 1]);

  return (
    <section ref={ref} className="arte-scene arte-ending" style={{ height: '100vh' }}>
      <div className="arte-stage">
        <div className="arte-ending__bg" aria-hidden="true">
          <img src={background} alt="" />
        </div>

        <div className="arte-ending__logos">
          <Reveal className="arte-ending__brand" amount={0.4}>
            <img src={brandLogo} alt="ARTE" />
          </Reveal>

          <Reveal className="arte-ending__title" delay={0.1} amount={0.4}>
            <img src={titleLogo} alt="ARTE History" />
          </Reveal>
        </div>

        <motion.div className="arte-disclaimer" style={{ opacity: thanksOpacity }} data-show={thanksVisible}>
          <p className="arte-sm">{thanks}</p>
          <ChevronRight className="arte-chevron-down" />
        </motion.div>
      </div>
    </section>
  );
};
