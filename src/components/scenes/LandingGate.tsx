import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { landingData } from '@/data/content';
import { springReveal } from '@/motion';

interface LandingGateProps {
  started: boolean;
  ready: boolean;
  onStart: () => void;
}

/**
 * 레퍼런스의 overlay-landing.
 * 스크롤을 잠근 채 전체 화면 오버레이로 뜨고, "관람 시작하기" 클릭 시 3초에 걸쳐 사라진다.
 */
export const LandingGate = ({ started, ready, onStart }: LandingGateProps) => {
  return (
    <section className="arte-landing" data-show={!started} aria-hidden={started}>
      <div className="arte-landing__bg">
        <img src={landingData.backgroundImage} alt="" />
      </div>

      <div className="arte-landing__center">
        <motion.div
          className="arte-landing__title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={springReveal(0.1)}
        >
          <img src={landingData.titleImage} alt="ARTE Story" />
        </motion.div>

        <motion.p
          className="arte-landing__subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={springReveal(0.2)}
        >
          {landingData.welcomeText}
        </motion.p>

        <motion.button
          type="button"
          className="arte-landing__cta"
          onClick={onStart}
          disabled={!ready}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={springReveal(0.3)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span>{landingData.buttonText}</span>
          <ChevronRight />
        </motion.button>
      </div>

      <motion.div
        className="arte-landing__foot"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={springReveal(0.4)}
      >
        {landingData.subText}
      </motion.div>
    </section>
  );
};
