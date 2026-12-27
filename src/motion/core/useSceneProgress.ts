import { useRef, type RefObject } from 'react';
import { useScroll, type MotionValue, type UseScrollOptions } from 'framer-motion';

export type SceneOffset = NonNullable<UseScrollOptions['offset']>;

/**
 * 씬 progress 기본 오프셋.
 * progress 0 = 섹션 top이 뷰포트 중앙에 올 때 (scrollY = top - vh/2)
 * progress 1 = 섹션 bottom이 뷰포트 하단에 닿을 때 (scrollY = top + h - vh)
 */
export const SCENE_OFFSET_DEFAULT: SceneOffset = ['start center', 'end end'];
/** 요소 top이 뷰포트 하단에 닿을 때 0, 요소 bottom이 뷰포트 하단에 닿을 때 1 */
export const SCENE_OFFSET_DYING: SceneOffset = ['start end', 'end end'];
/** progress 0 = 섹션 top이 중앙, 1 = 섹션 bottom이 중앙 (100vh 디스클레이머 등) */
export const SCENE_OFFSET_CENTER: SceneOffset = ['start center', 'end center'];
/**
 * 섹션이 뷰포트를 완전히 통과하는 동안 0→1.
 * top이 뷰포트 하단에 닿을 때 0, bottom이 뷰포트 상단을 벗어날 때 1.
 * 100vh 모놀로그/웨이브 문구의 스크럽 페이드 인·아웃에 사용한다.
 */
export const SCENE_OFFSET_TRAVERSE: SceneOffset = ['start end', 'end start'];

export interface SceneProgress<T extends HTMLElement = HTMLElement> {
  ref: RefObject<T>;
  progress: MotionValue<number>;
}

/**
 * 이미 가진 ref에 대한 씬 스크롤 진행률을 반환한다.
 * 씬 래퍼를 직접 만들 때 `useSceneProgressFor(sectionRef, offset)`로 조합한다.
 */
export const useSceneProgressFor = <T extends HTMLElement>(
  target: RefObject<T>,
  offset: SceneOffset = SCENE_OFFSET_DEFAULT,
): MotionValue<number> => {
  const { scrollYProgress } = useScroll({ target, offset });
  return scrollYProgress;
};

/**
 * 씬 스크롤 진행률 훅 (ref + progress).
 * 반환된 ref를 섹션에 붙이고 progress를 모션 모듈에 넘겨 조합한다.
 */
export const useSceneProgress = <T extends HTMLElement = HTMLElement>(
  offset: SceneOffset = SCENE_OFFSET_DEFAULT,
): SceneProgress<T> => {
  const ref = useRef<T>(null);
  const progress = useSceneProgressFor(ref, offset);
  return { ref, progress };
};
