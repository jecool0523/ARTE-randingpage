import { Reveal } from '@/motion';
import type { SlideRowData } from '@/data/scenes';

interface SlideRowsSceneProps {
  rows: SlideRowData[];
}

/** 레퍼런스 slide-left-right-section: 좌/우에서 50% 오프셋으로 스프링 진입하는 3행 */
export const SlideRowsScene = ({ rows }: SlideRowsSceneProps) => {
  return (
    <section className="arte-scene arte-rows">
      {rows.map((row, index) => {
        const isRight = row.align === 'right';
        return (
          <Reveal
            key={index}
            className={`arte-rows__row${isRight ? ' arte-rows__row--end' : ''}`}
            from={{ x: isRight ? '50%' : '-50%' }}
            delay={0.3}
            amount={0.3}
          >
            <div className="arte-rows__images">
              {row.images.map((src, imageIndex) => (
                <span key={imageIndex} className="arte-rows__img">
                  <img src={src} alt="" />
                </span>
              ))}
            </div>
            <div className="arte-rows__desc">
              <div className="arte-sm">{row.caption}</div>
              <div className="arte-sm arte-muted">{row.label}</div>
            </div>
          </Reveal>
        );
      })}
    </section>
  );
};
