import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { useActiveRange, useRange, useSceneProgress } from '@/motion';
import type { GrowGridData } from '@/data/scenes';

/** 레퍼런스 full-page-growup-image-grid-section: 3×3 그리드 확대 → 풀페이지 배경 페이드인 */
export const GrowGridScene = ({ images, backgroundImage, logoSrc, overlayCaption, bottomText }: GrowGridData) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const gridVisible = useActiveRange(progress, { min: 0, max: 0.96 });
  const scale = useRange(progress, [0.3, 1], [1, 3.1]);
  const fullOpacity = useRange(progress, [0.7, 0.95], [0, 1]);
  const bottomOpacity = useRange(progress, [0.7, 0.92], [1, 0]);

  return (
    <section ref={ref} className="arte-scene bg-black" style={{ height: '200vh' }}>
      <div className="arte-stage">
        <motion.div
          className="arte-grow-grid"
          data-show={gridVisible}
          style={{ scale }}
        >
          {images.map((img, index) => (
            <span
              key={index}
              className="arte-grow-grid__cell"
              style={{ '--ratio': img.w / img.h } as CSSProperties}
            >
              <img src={img.src} alt="" />
            </span>
          ))}
        </motion.div>

        <motion.div className="arte-grow-full" style={{ opacity: fullOpacity }}>
          <div className="arte-grow-full__bg">
            <img src={backgroundImage} alt="" />
          </div>
          <div className="arte-grow-full__overlay">
            <div className="arte-grow-full__center">
              <div className="arte-grow-full__logo">
                <img src={logoSrc} alt="ARTE" />
              </div>
              <p className="arte-sm arte-pre">{overlayCaption}</p>
            </div>
          </div>
        </motion.div>

        <motion.div className="arte-grow-bottom" style={{ opacity: bottomOpacity }}>
          <span>{bottomText}</span>
        </motion.div>
      </div>
    </section>
  );
};
