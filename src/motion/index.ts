/**
 * ARTE History 모션 모듈 진입점.
 * 모든 스크롤 모션은 progress(MotionValue<number>)를 입력으로 받는 작은 모듈로 나뉘어 있고,
 * 씬 컴포넌트에서는 필요한 모듈만 골라 조합한다.
 */
export * from './tokens';

export * from './core/useSceneProgress';
export * from './core/useRange';
export * from './core/usePhase';
export * from './core/useProgressCallback';

export * from './effects/useClip';
export * from './effects/useParallax';

export * from './patterns/useHorizontalScroll';

export { Reveal } from './components/Reveal';
export type { RevealProps, RevealFrom } from './components/Reveal';
