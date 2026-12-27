import { useInView, motion, type MotionValue } from 'framer-motion';
import { useRange, useSceneProgress } from '@/motion';
import { WaveCanvas } from './WaveCanvas';
import type { FinaleData } from '@/data/scenes';

const LINE_RANGES: [number, number][] = [
  [0, 0.02],
  [0.38, 0.44],
  [0.58, 0.64],
];

interface FinaleLineProps {
  progress: MotionValue<number>;
  text: string;
  range: [number, number];
}

const FinaleLine = ({ progress, text, range }: FinaleLineProps) => {
  const opacity = useRange(progress, range, [0, 1]);
  return <motion.h3 style={{ opacity }}>{text}</motion.h3>;
};

/** 레퍼런스 so-i-sing-section: 650vh, 보라 → WebGL 파동 → 이미지 3겹 배경 + 문구 페이즈 */
export const SingFinaleScene = ({ groupA, groupB, image }: FinaleData) => {
  const { ref, progress } = useSceneProgress<HTMLElement>();
  const inView = useInView(ref, { amount: 0.05 });
  const purpleOpacity = useRange(progress, [0.2, 0.55], [1, 0]);
  const imageOpacity = useRange(progress, [0.6, 0.82], [0, 1]);
  const groupAOpacity = useRange(progress, [0.86, 0.9], [1, 0]);
  const groupBOpacity = useRange(progress, [0.9, 0.94], [0, 1]);

  return (
    <section ref={ref} className="arte-scene arte-finale" style={{ height: '650vh' }}>
      <div className="arte-stage">
        <div className="arte-finale__w" aria-hidden="true">
          <WaveCanvas active={inView} />
        </div>
        <motion.div className="arte-finale__f" style={{ opacity: purpleOpacity }} />
        <motion.div className="arte-finale__i" style={{ opacity: imageOpacity }}>
          <img src={image} alt="" />
        </motion.div>

        <motion.div className="arte-finale__text" style={{ opacity: groupAOpacity }}>
          {groupA.map((text, index) => (
            <FinaleLine
              key={index}
              progress={progress}
              text={text}
              range={LINE_RANGES[index] ?? LINE_RANGES[LINE_RANGES.length - 1]}
            />
          ))}
        </motion.div>

        <motion.div className="arte-finale__text" style={{ opacity: groupBOpacity }}>
          {groupB.map((text, index) => (
            <h3 key={index}>{text}</h3>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
