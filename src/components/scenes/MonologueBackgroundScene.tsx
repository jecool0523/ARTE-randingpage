import { motion } from 'framer-motion';
import { useRange, useSceneProgress } from '@/motion';

interface MonologueBackgroundSceneProps {
  background: string;
  text: string;
  align?: 'center' | 'bottom';
}

/**
 * 레퍼런스 simple-monologue-section: 고정 배경 이미지 + 중앙/하단 고정 텍스트.
 * 흐름 보강: 진입 시 배경이 아주 천천히 줌아웃(1.09→1)되고 문구가 스크럽으로 떠오른다.
 */
export const MonologueBackgroundScene = ({
  background,
  text,
  align = 'bottom',
}: MonologueBackgroundSceneProps) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const bgScale = useRange(progress, [0, 1], [1.09, 1]);
  const textOpacity = useRange(progress, [0.08, 0.55], [0, 1]);
  const textY = useRange(progress, [0.08, 0.55], [26, 0]);

  return (
    <section ref={ref} className="arte-scene arte-mono" data-align={align} style={{ height: '100vh' }}>
      <div className="arte-stage">
        <div className="arte-mono__bg" aria-hidden="true">
          <motion.img src={background} alt="" style={{ scale: bgScale }} />
        </div>
        <div
          className={`arte-mono__text ${
            align === 'center' ? 'arte-mono__text--center' : 'arte-mono__text--bottom'
          }`}
        >
          <motion.p className="arte-sm arte-pre" style={{ opacity: textOpacity, y: textY }}>
            {text}
          </motion.p>
        </div>
      </div>
    </section>
  );
};
