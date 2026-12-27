import type { Transition } from 'framer-motion';

/** 레퍼런스(EVER PURPLE /ine)가 사용하는 expo-out 계열 이징 */
export const EASE_EXPO: [number, number, number, number] = [0.19, 1, 0.22, 1];

/** 텍스트·카드 등장용 스프링 (stiffness 200, damping 100) */
export const springReveal = (delay = 0): Transition => ({
  type: 'spring',
  stiffness: 200,
  damping: 100,
  delay,
});

/** 프리로더 페이드아웃용 소프트 스프링 */
export const springExit = (): Transition => ({
  type: 'spring',
  stiffness: 38,
  damping: 24,
  mass: 1.1,
});

/** 스크롤 진행률을 즉시 추종시키는 고강성 스프링 파라미터 */
export const springFast = { stiffness: 10000, damping: 1000 } as const;

/** 프리로더가 완료된 뒤 화면에 남아 있는 시간(ms) */
export const PRELOADER_EXIT_MS = 2000;
