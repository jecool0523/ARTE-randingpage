import { useCallback, useEffect, useState } from 'react';
import { useLenis } from '@/hooks/useLenis';
import { useImagePreloader } from '@/hooks/useImagePreloader';

import { BackgroundMusic } from '@/components/BackgroundMusic';
import { Navigation } from '@/components/Navigation';
import { ScrollProgress } from '@/components/ScrollProgress';
import { DisclaimerSection } from '@/components/DisclaimerSection';

import { Preloader } from '@/components/scenes/Preloader';
import { LandingGate } from '@/components/scenes/LandingGate';
import { WaveIntroBlock } from '@/components/scenes/WaveIntroBlock';
import { HorizontalGalleryScene } from '@/components/scenes/HorizontalGalleryScene';
import { GrowGridScene } from '@/components/scenes/GrowGridScene';
import { StickySplitSlideScene } from '@/components/scenes/StickySplitSlideScene';
import { SlideRowsScene } from '@/components/scenes/SlideRowsScene';
import { GrowClipScene } from '@/components/scenes/GrowClipScene';
import { TimelineScene } from '@/components/scenes/TimelineScene';
import { PinnedImageCaptionScene } from '@/components/scenes/PinnedImageCaptionScene';
import { HoverColumnsScene } from '@/components/scenes/HoverColumnsScene';
import { VideoCoverScene } from '@/components/scenes/VideoCoverScene';
import { FloatingBlurScene } from '@/components/scenes/FloatingBlurScene';
import { VoiceWaveScene } from '@/components/scenes/VoiceWaveScene';
import { MonologueBackgroundScene } from '@/components/scenes/MonologueBackgroundScene';
import { PinnedGridScene } from '@/components/scenes/PinnedGridScene';
import { MemoryCollageScene } from '@/components/scenes/MemoryCollageScene';
import { SingFinaleScene } from '@/components/scenes/SingFinaleScene';
import { EndingScene } from '@/components/scenes/EndingScene';

import {
  scenePreloadImages,
  galleryCards,
  growGrid,
  splitSlide,
  slideRows,
  growClip,
  footstepBeats,
  isefeScene,
  singles,
  videoScenes,
  floatingScene,
  voiceScene,
  monologueScenes,
  gridScenes,
  memorySlots,
  memoryText,
  finale,
  ending,
} from '@/data/scenes';
import { horizontalGalleryData, monologueTexts } from '@/data/content';

import '@/styles/scenes.css';

const Index = () => {
  const lenisRef = useLenis();
  const [started, setStarted] = useState(false);
  const { ready, progress } = useImagePreloader(scenePreloadImages);

  // 레퍼런스 게이트: 시작 전 스크롤 잠금 → 시작 후 Lenis 재개
  useEffect(() => {
    const lenis = lenisRef.current;
    const html = document.documentElement;
    if (!started) {
      html.style.overflow = 'hidden';
      lenis?.stop();
    } else {
      html.style.overflow = '';
      lenis?.start();
    }
    return () => {
      html.style.overflow = '';
    };
  }, [started, lenisRef]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    document.documentElement.classList.add('lenis', 'lenis-smooth');
    return () => {
      document.documentElement.classList.remove('lenis', 'lenis-smooth');
    };
  }, []);

  const handleStart = useCallback(() => {
    window.dispatchEvent(new CustomEvent('startBackgroundMusic'));
    setStarted(true);
  }, []);

  return (
    <main className="relative">
      <Preloader progress={progress} ready={ready} />
      <LandingGate started={started} ready={ready} onStart={handleStart} />

      <ScrollProgress />
      <BackgroundMusic />
      <Navigation />

      {/* 1. 디스클레이머 */}
      <DisclaimerSection />

      {/* 2. WebGL 파동 인트로 + 모놀로그 2씬 */}
      <WaveIntroBlock linesA={monologueTexts.opening} linesB={monologueTexts.openingContinue} />

      {/* 3. 가로 슬라이드 갤러리 */}
      <HorizontalGalleryScene
        cards={galleryCards}
        description={horizontalGalleryData.first.description}
        linkText={horizontalGalleryData.first.linkText}
      />

      {/* 4. 3×3 그리드 확대 → 풀페이지 */}
      <GrowGridScene {...growGrid} />

      {/* 5. sticky 가로 슬라이드 (텍스트 + 와이드 이미지) */}
      <StickySplitSlideScene {...splitSlide} />

      {/* 6. 좌/우 스프링 슬라이드 3행 */}
      <SlideRowsScene rows={slideRows} />

      {/* 7. 클립패스로 열리는 풀페이지 */}
      <GrowClipScene {...growClip} />

      {/* 8. 세로 진행선 타임라인 */}
      <TimelineScene beats={footstepBeats} />

      {/* 9. 고정 이미지 + 하단 캡션 */}
      <PinnedImageCaptionScene image={isefeScene.image} caption={isefeScene.caption} />

      {/* 10. 싱글 hover 4열 */}
      <HoverColumnsScene items={singles} />

      {/* 11. 로컬 영상 커버 → 재생 (레퍼런스 YouTube 커버 인터랙션) */}
      <VideoCoverScene {...videoScenes[0]} />

      {/* 12. 부유하는 blur 이미지 */}
      <FloatingBlurScene {...floatingScene} />

      {/* 13. 보이스 파형 (wavesurfer) */}
      <VoiceWaveScene {...voiceScene} />

      {/* 14. 배경 모놀로그 ×3 */}
      {monologueScenes.slice(0, 3).map((scene, index) => (
        <MonologueBackgroundScene key={index} {...scene} />
      ))}

      {/* 15. 영상 2 */}
      <VideoCoverScene {...videoScenes[1]} />

      {/* 16. 배경 모놀로그 (중앙) */}
      <MonologueBackgroundScene {...monologueScenes[3]} />

      {/* 17. 고정 그리드 c-1 / c-2 / c-3 */}
      {gridScenes.map((scene, index) => (
        <PinnedGridScene key={index} {...scene} />
      ))}

      {/* 18. 23장 기억 콜라주 */}
      <MemoryCollageScene slots={memorySlots} text={memoryText} />

      {/* 19. 650vh 피날레 (3겹 배경 + 문구 페이즈) */}
      <SingFinaleScene {...finale} />

      {/* 20. 엔딩 로고 */}
      <EndingScene {...ending} />
    </main>
  );
};

export default Index;
