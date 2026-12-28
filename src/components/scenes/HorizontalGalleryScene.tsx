import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { springReveal, useHorizontalScroll, useSceneProgress } from '@/motion';
import type { GalleryCard } from '@/data/scenes';

interface HorizontalGallerySceneProps {
  cards: GalleryCard[];
  description: string;
  linkText: string;
}

/**
 * 레퍼런스의 Horizontal slide gallery.
 * 섹션 높이·가로 이동 거리·활성 카드 판별은 useHorizontalScroll 패턴 모듈이 담당하고,
 * 이 컴포넌트는 카드/메타 UI만 렌더링한다.
 */
export const HorizontalGalleryScene = ({ cards, description, linkText }: HorizontalGallerySceneProps) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const {
    trackRef,
    x,
    size: height,
    activeIndex,
  } = useHorizontalScroll(progress, {
    lead: 0.1,
    spring: true,
    active: { selector: '[data-gallery-card]' },
    measureDistance: (track, vw) => Math.max(0, track.scrollWidth + 80 - vw),
    measureSize: (track) => {
      const cardEls = track.querySelectorAll<HTMLElement>('[data-gallery-card]');
      const gap = parseFloat(getComputedStyle(track).columnGap) || 20;
      let widths = 0;
      cardEls.forEach((el) => {
        widths += el.offsetWidth;
      });
      return Math.max(widths + gap * cardEls.length, window.innerHeight * 2);
    },
  });
  const activeCard = cards[activeIndex] ?? cards[0];

  if (!activeCard) return null;

  return (
    <section
      ref={ref}
      className="arte-scene arte-hgallery"
      style={height ? { height: `${height}px` } : undefined}
    >
      <div className="arte-stage">
        <div
          className="arte-hgallery__bg"
          aria-hidden="true"
          style={{
            opacity: activeCard.background ? 1 : 0,
            transition: 'opacity 0.6s cubic-bezier(0.19, 1, 0.22, 1)',
          }}
        >
          {activeCard.background ? <img src={activeCard.background} alt="" /> : null}
        </div>

        <div
          className="arte-hgallery__wrapper"
          data-has-bg={activeCard.background ? 'true' : 'false'}
          style={{ color: activeCard.background ? '#ffffff' : '#000000' }}
        >
          <div ref={trackRef} className="arte-hgallery__track">
            <motion.div data-gallery-track style={{ x }}>
              {cards.map((card, index) => (
                <motion.span
                  key={`${card.src}-${index}`}
                  data-gallery-card
                  className="arte-hgallery__card"
                  style={{ '--ratio': card.w / card.h } as CSSProperties}
                >
                  <img src={card.src} alt={card.alt ?? ''} />
                </motion.span>
              ))}
            </motion.div>
          </div>

          <div className="arte-hgallery__meta">
            <div className="arte-hgallery__desc">
              <motion.p
                key={`desc-${activeIndex}`}
                className="arte-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={springReveal(0)}
              >
                {description}
              </motion.p>
              {activeCard.youtube ? (
                <button
                  type="button"
                  className="arte-link-btn"
                  onClick={() => window.open(activeCard.youtube, '_blank', 'noopener,noreferrer')}
                >
                  {linkText}
                  <ChevronRight />
                </button>
              ) : null}
            </div>
            <div className="arte-hgallery__song">
              <motion.p
                key={`song-${activeIndex}`}
                className="arte-cap"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={springReveal(0)}
              >
                {activeCard.song}
              </motion.p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
