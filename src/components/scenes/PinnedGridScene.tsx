import { motion, type MotionValue } from 'framer-motion';
import { useRange, useSceneProgress } from '@/motion';
import type { PinnedGridData } from '@/data/scenes';

interface GridColProps {
  images: string[];
  index: number;
  progress: MotionValue<number>;
}

/** 열별로 시차를 두고 아래에서 살짝 떠오르며 스케일 1.05→1로 정착 */
const GridCol = ({ images, index, progress }: GridColProps) => {
  const start = 0.1 + index * 0.12;
  const end = 0.48 + index * 0.12;
  const opacity = useRange(progress, [start, end], [0, 1]);
  const y = useRange(progress, [start, end + 0.06], [40, 0]);
  const scale = useRange(progress, [start, end + 0.1], [1.05, 1]);

  return (
    <motion.div className="arte-gridscene__col" style={{ opacity, y, scale }}>
      {images.map((src, cellIndex) => (
        <div key={cellIndex} className="arte-gridscene__cell">
          <img src={src} alt="" />
        </div>
      ))}
    </motion.div>
  );
};

/** 레퍼런스 grid-images-section c-1/c-2/c-3: 고정 90vw×90vh 그리드 */
export const PinnedGridScene = ({ cols, caption }: PinnedGridData) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const variant = cols.length === 1 ? 'c1' : cols.length === 2 ? 'c2' : 'c3';

  return (
    <section
      ref={ref}
      className={`arte-scene arte-gridscene arte-gridscene--${variant}`}
      style={{ height: '100vh' }}
    >
      <div className="arte-stage">
        <div className="arte-gridscene__wrap">
          <div className="arte-gridscene__grid">
            {cols.map((col, colIndex) => (
              <GridCol key={colIndex} images={col} index={colIndex} progress={progress} />
            ))}
          </div>
        </div>
        <div className="arte-gridscene__text">
          <p className="arte-sm arte-pre" style={{ margin: 0 }}>
            {caption}
          </p>
        </div>
      </div>
    </section>
  );
};
