import { motion } from 'framer-motion';
import { useRange, useSceneProgress } from '@/motion';

interface PinnedImageCaptionSceneProps {
  image: string;
  caption: string;
}

/**
 * 레퍼런스 isefe-section: 상단 85vh 고정 이미지 + 하단 15vh 검정 캡션 바.
 * 흐름 보강: 진입 시 이미지가 천천히 줌아웃(1.08→1)되고 캡션 바 문구가 아래에서 나타난다.
 */
export const PinnedImageCaptionScene = ({ image, caption }: PinnedImageCaptionSceneProps) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const bgScale = useRange(progress, [0, 1], [1.08, 1]);
  const captionOpacity = useRange(progress, [0.2, 0.7], [0, 1]);
  const captionY = useRange(progress, [0.2, 0.7], [16, 0]);

  return (
    <section ref={ref} className="arte-scene arte-isefe" style={{ height: '100vh' }}>
      <div className="arte-stage">
        <div className="arte-isefe__bg">
          <motion.img src={image} alt="" style={{ scale: bgScale }} />
        </div>
        <motion.div
          className="arte-isefe__caption"
          style={{ opacity: captionOpacity, y: captionY }}
        >
          <p className="arte-sm arte-pre">{caption}</p>
        </motion.div>
      </div>
    </section>
  );
};
