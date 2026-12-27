import type { CSSProperties } from 'react';
import { Reveal } from '@/motion';
import type { MemorySlot } from '@/data/scenes';

interface MemoryCollageSceneProps {
  slots: MemorySlot[];
  text: string;
}

type MemoryStyle = CSSProperties & {
  '--w': string;
  '--h': string;
  '--top': string;
  '--top-m': string;
};

/**
 * 레퍼런스 memory-images-section: 10,560px 위 23장 절대배치 콜라주 (도면 좌표 스케일).
 * 흐름 보강: 사진이 뷰포트에 들어올 때 사진별로 살짝 떠오르며 등장(in-view 스프링 리빌, 1회 고정).
 */
export const MemoryCollageScene = ({ slots, text }: MemoryCollageSceneProps) => {
  return (
    <section className="arte-memory">
      {slots.map((slot, index) => {
        const style: MemoryStyle = {
          '--w': String(slot.w),
          '--h': String(slot.h),
          '--top': `${slot.top}px`,
          '--top-m': `${slot.topM}px`,
          left: slot.right != null ? undefined : `calc(100vw * ${slot.left ?? 0} / 1920)`,
          right: slot.right != null ? 0 : undefined,
        };
        return (
          <Reveal
            key={index}
            className="arte-memory__photo"
            style={style}
            from={{ y: 44, opacity: 0 }}
            delay={(index % 5) * 0.05}
            amount={0.18}
            once
          >
            <img src={slot.src} alt="" />
          </Reveal>
        );
      })}

      <Reveal className="arte-memory__text" from={{ y: 26, opacity: 0 }} amount={0.4} once>
        <p className="arte-sm arte-pre">{text}</p>
      </Reveal>
    </section>
  );
};
