import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useHorizontalScroll, useSceneProgress } from '@/motion';
import type { SplitSlideData } from '@/data/scenes';

/**
 * 레퍼런스 first-miracle-page:
 * sticky 90vh 안에서 [텍스트 블록 + 와이드 이미지] 트랙이 왼쪽으로 가로 슬라이드.
 */
export const StickySplitSlideScene = ({ heading, lines, actionText, actionUrl, image, imageAlt }: SplitSlideData) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const { trackRef, x } = useHorizontalScroll(progress, {
    lead: 0.25,
    measureDistance: (track, vw) => Math.max(0, track.scrollWidth - vw / 1.25),
  });

  return (
    <section ref={ref} className="arte-scene bg-black" style={{ height: '200vh' }}>
      <div className="arte-stage">
        <div className="arte-split__wrapper">
          <motion.div ref={trackRef} className="arte-split__track" style={{ x }}>
            <div className="arte-split__area arte-split__area--text">
              <div className="arte-split__text">
                <p className="arte-sm arte-heading">{heading}</p>
                <span className="arte-sm arte-pre">{lines.join('\n')}</span>
                {actionUrl ? (
                  <button
                    type="button"
                    className="arte-link-btn"
                    onClick={() => window.open(actionUrl, '_blank', 'noopener,noreferrer')}
                  >
                    {actionText}
                    <ChevronRight />
                  </button>
                ) : null}
              </div>
            </div>

            <div className="arte-split__area">
              <img className="arte-split__img" src={image} alt={imageAlt ?? ''} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
