// ============================================================================
// ARTE 히스토리 페이지 텍스트/영상 콘텐츠 (새 씬 전용)
// 기존 siteData.ts 에서 원본 대용량 이미지 import 를 끌어오지 않기 위해 분리.
// 이미지 최적화본은 scenes.ts / optAssets 에서 매핑한다.
// ============================================================================
import { optAssets } from '@/assets/opt';
import laVieBoheme1 from '@/assets/rent/LaVieBoheme_1.mp4';
import laVieBoheme2 from '@/assets/rent/LaVieBoheme_2.mp4';

export const landingData = {
  backgroundImage: optAssets['rent/CurtainCall'],
  titleImage: optAssets['main_txt'],
  welcomeText: '히스토리 페이지에 오신 것을 환영합니다.',
  buttonText: '관람 시작하기',
  subText: '아르떼의 여정을 같이 체험해보세요',
};

export const videoData = {
  laVieBoheme1,
  laVieBoheme2,
};

export const monologueTexts = {
  opening: [
    '디미고에서 마주하는 헤아릴 수도 없이 많은 상황과 경험,',
    '그 중 기억에 남는 특별한 순간들...',
    '저희 아르떼에게는 항상 무대가 그 중심에 있었습니다.',
  ],
  openingContinue: [
    '지금부터 시작하는 아르떼의 이야기에는 디미고 생활 속 아르떼가 저희에게 가진 의미부터 2026 신입생 분들과의 만남까지,',
    '무엇과도 바꿀 수 없는 소중한 순간들을 담았고, 담아갈 것입니다.',
  ],
  fanStory: [
    '공연과 함께하는, 아르떼의 이야기를,',
    "'아르떼' 자체를 사랑하는 사람들과 함께.",
  ],
  concert: [
    '한결같이 수많은 응원과 사랑을 보내주는 관객분들께 어떻게 보답할 수 있을까 고민한 끝에,',
    "'진심을 담은 무대로 감동을 전하는 동아리'가 되자고 결심했어요.",
  ],
};

export const parallaxTexts = {
  firstMiracle: {
    heading: '아르떼와 함께한 첫 번째 무대',
    lines: [
      '뮤지컬을 정말 좋아하던 "뮤덕" 친구부터, 연극에 대해 문외한이던 친구까지.',
      '각자 다 다르던 친구들이 "공연"으로 하나가 되었습니다.',
      '어느새 저희는 "모두에게 좋은 공연을 보여주고 싶다"라는 생각으로 가득찼어요',
    ],
  },
};

export const zoomImageData = {
  rewind: {
    overlayText: "그러다 '아르떼'라는 동아리를 만나게 되었습니다.",
    subText: '무대로 만나게 된 새로운 세상이었습니다.',
  },
  anotherWorld: {
    overlayText: '모두의 노력이 모여 맺은 최고의 결실이기에',
    subText: '더 소중하게 느껴졌습니다.',
  },
  festival: {
    overlayText: '이제는 또 다른 멤버들과 함께 열심히 달리겠습니다.',
    subText: '공연을 본 수많은 사람들의 미소를 지키기 위해서.',
  },
};

export const horizontalGalleryData = {
  first: {
    description:
      '연극을 하는 것은, 저희에게는 너무나 새롭고 어색한 것들이었습니다. 하지만, 각자 표현에 대한 자신만의 열정을 가지고 있었어요.',
    linkText: '공연 영상 보기',
    linkUrl: 'https://youtu.be/chq9oiuEIG4?si=oQtToLFvKeFrZDmY',
    title: '「죽은 시인의 사회」 정기공연 by 아르떼 ARTE',
  },
};

export const tripleImageData = {
  anotherWorld: {
    topText: '비록 공연은 못했지만 한글자씩 대본을 써내려가던 그 행복,',
    title: '오늘 밤, 거짓말의 세계에서 잊을 수 없는 사랑을',
  },
  showdown: {
    topText: '새로운 부원들과 하는 첫 번째 공연...',
    title: '죽은 시인의 사회',
  },
  lockdown: {
    topText: '도전적 뮤지컬까지 모두 쌓아간 무대에는, 혼자서는 상상조차 못했던 많은 것들이 담겨 있었어요.',
    title: '렌트 : RENT',
  },
};

export const fanStorySectionData = {
  topText: '저희를 찾아오고 기다리는 관객이 있다는 것은 굉장히 특별한 감정으로 다가왔어요.',
};

export const streamingSectionData = {
  text: "시작은 '연극을 좋아하는 사람들의 모임'이었지만, 공연을 보여드리는 것이 저희의 정체성이자 또 다른 즐거움이 되었습니다.",
};

export const concertGallerySectionData = {
  first: {
    topText: [
      '때로는 대사로, 때로는 노래로,',
      '그리고 때로는 색다른 시도로 무대를 꾸몄지만,',
      "'언제나 '바쁜 일상 가운데 잠시나마 감동의 시간을 함께 만들어가고 싶다'는",
      '마음만큼은 변하지 않았습니다.',
    ],
  },
};

export const photoGallerySectionData = {
  topText: [
    '지금까지 쌓아온 소중한 추억들을 돌이켜보면서,',
    '저희가 관객들에게 전하고 싶은 이야기는 무엇일지 곰곰이 생각해 보았어요.',
    "'고심 끝에, '사람들이 공감하는 저희의 이야기이자 진심' 그 자체를 전하기로 했습니다.",
  ],
};

export const finalMessageData = {
  slides: [
    { text: '그래서 저희는 무대에 오르려 합니다.' },
    { text: '변하지 않는 열정과 진심으로,' },
    { text: '여러분에게 아르떼의 이야기를 전하는 무대에서' },
    { text: '지금까지 쌓아온 추억부터\n앞으로 여러분과 함께 만들어 갈 이야기까지' },
    { text: '찾아오는 관객들에게 감동과 여운을 주고픈\n마음을 담아 공연을 준비했습니다.' },
    { text: '2026 아르떼의 무대,\n많은 기대와 사랑 부탁드립니다.' },
  ],
};

export const creditsData = {
  title: {
    first: 'DIMI',
    second: 'ARTE',
  },
  subtitle: 'ARTE History',
  copyright: '© ARTE All rights reserved.',
  cloneMessage: '아르떼 동아리 많은 지원 부탁드립니다.',
};
