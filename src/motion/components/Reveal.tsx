import { motion, type HTMLMotionProps, type Transition } from 'framer-motion';
import { springReveal } from '../tokens';

export interface RevealFrom {
  x?: number | string;
  y?: number | string;
  opacity?: number;
}

export interface RevealProps
  extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate' | 'whileInView' | 'viewport' | 'transition'> {
  /** 시작 상태 (기본: y 0, opacity 0 → 보이는 상태로 등장) */
  from?: RevealFrom;
  /** 스프링 딜레이(초) */
  delay?: number;
  /** 'inView' = 뷰포트 진입 시(기본) / 'mount' = 마운트 즉시 */
  trigger?: 'inView' | 'mount';
  /** 한 번만 등장할지 (기본 false → 스크롤 되돌아가면 초기 상태로 복귀) */
  once?: boolean;
  /** IntersectionObserver amount (trigger='inView') */
  amount?: number;
  /** 기본 springReveal(delay) 대신 쓸 transition */
  transition?: Transition;
}

/**
 * 스프링 기반 등장 리빌 래퍼.
 * - inView 모드: 뷰포트 진입 시 x/y/opacity를 스프링으로 전환 (Slide rows, Ending logos 등)
 * - mount 모드: 마운트 즉시 등장 (오버레이 내부 연출 등)
 *
 * @example
 * <Reveal from={{ x: '-50%' }} delay={0.3}>...</Reveal>
 * <Reveal from={{ y: 24 }} trigger="mount" delay={0.2}>...</Reveal>
 */
export const Reveal = ({
  from,
  delay = 0,
  trigger = 'inView',
  once = false,
  amount = 0.3,
  transition,
  children,
  ...rest
}: RevealProps) => {
  const initial = {
    x: from?.x ?? 0,
    y: from?.y ?? 0,
    opacity: from?.opacity ?? 0,
  };
  const target = { x: 0, y: 0, opacity: 1 };
  const resolvedTransition = transition ?? springReveal(delay);

  if (trigger === 'mount') {
    return (
      <motion.div {...rest} initial={initial} animate={target} transition={resolvedTransition}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      {...rest}
      initial={initial}
      whileInView={target}
      viewport={{ once, amount }}
      transition={resolvedTransition}
    >
      {children}
    </motion.div>
  );
};
