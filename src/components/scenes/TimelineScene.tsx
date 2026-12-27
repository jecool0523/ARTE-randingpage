import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { useLineDraw, usePhase, useSceneProgress } from '@/motion';
import type { FootstepBeat } from '@/data/scenes';

interface TimelineSceneProps {
  beats: FootstepBeat[];
}

/** 레퍼런스 ine-footstep-section: 세로 진행선이 그려지고 3비트가 임계값마다 등장 */
export const TimelineScene = ({ beats }: TimelineSceneProps) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const stage = usePhase(progress, [0, 0.3, 0.6]);
  const clipPath = useLineDraw(progress);

  return (
    <section ref={ref} className="arte-foot" style={{ height: '1500px' }}>
      <motion.div className="arte-foot__line" style={{ clipPath }} />
      {beats.map((beat, index) => (
        <motion.div
          key={index}
          className={`arte-foot__beat arte-foot__beat--${beat.side}`}
          style={{ top: beat.top }}
          initial={false}
          animate={{ opacity: stage > index ? 1 : 0 }}
          transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
        >
          <h3 className="arte-foot__title">{beat.title}</h3>
          <p className="arte-foot__cap">{beat.caption}</p>
          <div className="arte-foot__images">
            {beat.images.map((image, imageIndex) => (
              <span
                key={imageIndex}
                className="arte-foot__img"
                style={{ '--ratio': image.w / image.h } as CSSProperties}
              >
                <img src={image.src} alt="" />
              </span>
            ))}
          </div>
        </motion.div>
      ))}
    </section>
  );
};
