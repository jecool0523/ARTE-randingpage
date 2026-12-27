// ============================================================================
// Scene data — 레퍼런스(EVER PURPLE /ine)의 씬 구조에 ARTE 콘텐츠를 매핑.
// 사진 교체: 아래 opt('...') 키를 새 이미지 import 로 바꾸면 된다.
// 플레이스홀더: memory 16~23 슬롯 (src/assets/placeholders/memory-XX.webp)
// ============================================================================
import { optAssets } from '@/assets/opt';
import memory16 from '@/assets/placeholders/memory-16.webp';
import memory17 from '@/assets/placeholders/memory-17.webp';
import memory18 from '@/assets/placeholders/memory-18.webp';
import memory19 from '@/assets/placeholders/memory-19.webp';
import memory20 from '@/assets/placeholders/memory-20.webp';
import memory21 from '@/assets/placeholders/memory-21.webp';
import memory22 from '@/assets/placeholders/memory-22.webp';
import memory23 from '@/assets/placeholders/memory-23.webp';
import {
  landingData,
  monologueTexts,
  horizontalGalleryData,
  parallaxTexts,
  zoomImageData,
  tripleImageData,
  streamingSectionData,
  concertGallerySectionData,
  photoGallerySectionData,
  fanStorySectionData,
  finalMessageData,
  creditsData,
  videoData,
} from '@/data/content';

const opt = (key: string): string => optAssets[key];

// ============================
// Types
// ============================

export interface GalleryCard {
  src: string;
  w: number;
  h: number;
  alt?: string;
  song: string;
  youtube?: string;
  background?: string;
}

export interface GrowGridData {
  images: { src: string; w: number; h: number }[];
  backgroundImage: string;
  logoSrc: string;
  overlayCaption: string;
  bottomText: string;
}

export interface SplitSlideData {
  heading: string;
  lines: string[];
  actionText: string;
  actionUrl?: string;
  image: string;
  imageAlt?: string;
}

export interface SlideRowData {
  align: 'left' | 'right';
  images: string[];
  caption: string;
  label: string;
}

export interface GrowClipData {
  image: string;
  text: string;
}

export interface FootstepBeat {
  side: 'left' | 'right';
  top: number;
  title: string;
  caption: string;
  images: { src: string; w: number; h: number }[];
}

export interface SingleColumn {
  image: string;
  name: string;
  link?: string;
}

export interface VideoSceneData {
  src: string;
  cover: string;
  title: string;
  description?: string;
}

export interface FloatingSceneData {
  images: string[];
  text: string;
}

export interface VoiceSceneData {
  background: string;
  eyebrow: string;
  heading: string;
  centerText: string;
  audioUrl: string;
  hint: string;
}

export interface MonologueSceneData {
  background: string;
  text: string;
  align: 'center' | 'bottom';
}

export interface PinnedGridData {
  cols: string[][];
  caption: string;
}

export interface MemorySlot {
  src: string;
  w: number;
  h: number;
  top: number;
  topM: number;
  left?: number;
  right?: number;
}

export interface FinaleData {
  groupA: string[];
  groupB: string[];
  image: string;
}

export interface EndingData {
  background: string;
  brandLogo: string;
  titleLogo: string;
  thanks: string;
}

// ============================
// 1) Horizontal slide gallery (8 cards + optional fixed background)
// ============================
const watchLink = horizontalGalleryData.first.linkUrl;
const dpsSong = '「죽은 시인의 사회」 정기공연 by 아르떼 ARTE';
const rentSong = '렌트 : RENT by 아르떼 ARTE';
const stageBg = opt('DPS/sing');

export const galleryCards: GalleryCard[] = [
  { src: opt('DPS/everyone'), w: 520, h: 650, song: dpsSong, youtube: watchLink, alt: '죽은 시인의 사회 단체 장면' },
  { src: opt('DPS/kiting'), w: 520, h: 650, song: dpsSong, youtube: watchLink, alt: '죽은 시인의 사회 장면' },
  { src: opt('rent/dance'), w: 520, h: 650, song: dpsSong, youtube: watchLink, alt: '공연 장면' },
  { src: opt('rent/duo'), w: 520, h: 650, song: rentSong, youtube: watchLink, alt: '렌트 듀엣 장면' },
  { src: opt('rent/ensemble'), w: 520, h: 650, song: rentSong, youtube: watchLink, alt: '렌트 앙상블 장면' },
  { src: opt('rent/cow2'), w: 520, h: 650, song: rentSong, youtube: watchLink, alt: '렌트 장면' },
  { src: opt('rent/full'), w: 820, h: 480, song: '아르떼 ARTE 정기공연', youtube: watchLink, background: stageBg, alt: '정기공연 단체 장면' },
  { src: opt('rent/opening'), w: 820, h: 480, song: '아르떼 ARTE 정기공연', youtube: watchLink, background: stageBg, alt: '정기공연 오프닝 장면' },
];

// ============================
// 2) Grow-up grid → full page
// ============================
export const growGrid: GrowGridData = {
  images: [
    'DPS/backtake',
    'DPS/cameron',
    'DPS/cele',
    'DPS/curtaincall',
    'DPS/myLoad',
    'DPS/nox',
    'DPS/poat',
    'DPS/re',
    'DPS/sing',
  ].map((key) => ({ src: opt(key), w: 520, h: 280 })),
  backgroundImage: opt('rent/full_shot'),
  logoSrc: opt('main_txt'),
  overlayCaption: `${zoomImageData.rewind.overlayText}\n${zoomImageData.rewind.subText}`,
  bottomText: parallaxTexts.firstMiracle.lines.join(' '),
};

// ============================
// 3) Sticky split slide (First miracle)
// ============================
export const splitSlide: SplitSlideData = {
  heading: parallaxTexts.firstMiracle.heading,
  lines: parallaxTexts.firstMiracle.lines,
  actionText: horizontalGalleryData.first.linkText,
  actionUrl: horizontalGalleryData.first.linkUrl,
  image: opt('arte_group_scene'),
  imageAlt: 'ARTE 단체 장면',
};

// ============================
// 4) Slide left / right rows
// ============================
export const slideRows: SlideRowData[] = [
  {
    align: 'left',
    images: [opt('1st/1st_play'), opt('1st/script'), opt('play')],
    caption: tripleImageData.anotherWorld.topText,
    label: 'Another World',
  },
  {
    align: 'right',
    images: [opt('DPS/caripe'), opt('DPS/ending'), opt('DPS/re')],
    caption: tripleImageData.showdown.topText,
    label: tripleImageData.showdown.title,
  },
  {
    align: 'left',
    images: [opt('rent/cow'), opt('rent/red_sit'), opt('rent/think')],
    caption: tripleImageData.lockdown.topText,
    label: tripleImageData.lockdown.title,
  },
];

// ============================
// 5) Grow-up Another World (clip-path)
// ============================
export const growClip: GrowClipData = {
  image: opt('rent/Rent!'),
  text: `${zoomImageData.anotherWorld.overlayText}\n${zoomImageData.anotherWorld.subText}`,
};

// ============================
// 6) Footstep timeline (3 beats)
// ============================
export const footstepBeats: FootstepBeat[] = [
  {
    side: 'left',
    top: 100,
    title: '1st',
    caption: tripleImageData.anotherWorld.topText,
    images: [
      { src: opt('1st/book'), w: 180, h: 258 },
      { src: opt('1st/script'), w: 374, h: 258 },
      { src: opt('play'), w: 360, h: 202 },
    ],
  },
  {
    side: 'right',
    top: 500,
    title: tripleImageData.showdown.title,
    caption: tripleImageData.showdown.topText,
    images: [
      { src: opt('DPS/caripe'), w: 360, h: 202 },
      { src: opt('DPS/ending'), w: 360, h: 202 },
    ],
  },
  {
    side: 'left',
    top: 1000,
    title: tripleImageData.lockdown.title,
    caption: tripleImageData.lockdown.topText,
    images: [
      { src: opt('rent/cow'), w: 360, h: 202 },
      { src: opt('rent/red_sit'), w: 360, h: 202 },
    ],
  },
];

// ============================
// 7) Isefe — pinned image + bottom caption
// ============================
export const isefeScene = {
  image: opt('arte_scene_hanbok'),
  caption: `${zoomImageData.festival.overlayText}\n${zoomImageData.festival.subText}`,
};

// ============================
// 8) Singles hover columns
// ============================
export const singles: SingleColumn[] = [
  { image: opt('arte_theater_seats'), name: '죽은 시인의 사회', link: watchLink },
  { image: opt('arte_solo_reading'), name: '렌트 : RENT' },
  { image: opt('arte_script'), name: '1ST' },
  { image: opt('bongbongee'), name: '정기공연' },
];

// ============================
// 9) Local video cover scenes (reference YouTube-player interaction)
// ============================
export const videoScenes: VideoSceneData[] = [
  {
    src: videoData.laVieBoheme1,
    cover: opt('arte_curtain_call'),
    title: 'La Vie Boheme Part.1',
    description: '렌트 : RENT by 아르떼 ARTE',
  },
  {
    src: videoData.laVieBoheme2,
    cover: opt('rent/ending'),
    title: 'La Vie Boheme Part.2',
    description: '렌트 : RENT by 아르떼 ARTE',
  },
];

// ============================
// 10) Blurry floating images
// ============================
export const floatingScene: FloatingSceneData = {
  images: [
    opt('arte_final_bow'),
    opt('rent/duo_full'),
    opt('rent/character1'),
    opt('rent/character2'),
  ],
  text: monologueTexts.fanStory.join('\n'),
};

// ============================
// 11) Voice waveform (wavesurfer)
// ============================
export const voiceScene: VoiceSceneData = {
  background: opt('arte_audience'),
  eyebrow: '팬에 대한 이야기',
  heading: '아르떼의 노래를 직접 감상해보세요.',
  centerText: fanStorySectionData.topText,
  audioUrl: '/S_of_L.mp3',
  hint: '보이스 메모를 감상하고, 스크롤을 진행해주세요.',
};

// ============================
// 12) Monologue background scenes (3 streaming + 1 concert)
// ============================
export const monologueScenes: MonologueSceneData[] = [
  { background: opt('arte_classroom'), text: streamingSectionData.text, align: 'bottom' },
  { background: opt('arte_curtain_call'), text: streamingSectionData.text, align: 'bottom' },
  { background: opt('DPS/sing'), text: streamingSectionData.text, align: 'bottom' },
  { background: opt('rent/poster'), text: monologueTexts.concert.join('\n'), align: 'center' },
];

// ============================
// 13) Pinned grid scenes c-1 / c-2 / c-3
// ============================
const gridCaption = concertGallerySectionData.first.topText.join('\n');

export const gridScenes: PinnedGridData[] = [
  { cols: [[opt('rent/duo_full')]], caption: gridCaption },
  { cols: [[opt('rent/poster')], [opt('rent/full'), opt('rent/cow')]], caption: gridCaption },
  {
    cols: [
      [opt('rent/character1')],
      [opt('rent/duet'), opt('rent/solo')],
      [opt('DPS/ending'), opt('rent/ready'), opt('rent/stand')],
    ],
    caption: gridCaption,
  },
];

// ============================
// 14) Memory collage — 23 slots (reference 도면 좌표, 1920px 기준)
//     1~15 = 기존 ARTE 사진 / 16~23 = 플레이스홀더(추후 교체)
// ============================
const memoryLayout: Omit<MemorySlot, 'src'>[] = [
  { w: 680, h: 850, top: 0, topM: 0, left: 0 },
  { w: 1270, h: 860, top: 211, topM: 105, left: 650 },
  { w: 490, h: 714, top: 1442, topM: 721, left: 270 },
  { w: 680, h: 1010, top: 1705, topM: 852, left: 1240 },
  { w: 360, h: 530, top: 2940, topM: 1470, left: 0 },
  { w: 386, h: 530, top: 2940, topM: 1470, left: 380 },
  { w: 950, h: 620, top: 2443, topM: 1221, left: 540 },
  { w: 630, h: 424, top: 3335, topM: 1667, left: 1196 },
  { w: 1000, h: 1286, top: 3759, topM: 1879, left: 0 },
  { w: 410, h: 520, top: 4013, topM: 2006, left: 1080 },
  { w: 410, h: 520, top: 4266, topM: 2133, left: 1510 },
  { w: 540, h: 812, top: 5129, topM: 2564, left: 1260 },
  { w: 550, h: 700, top: 5116, topM: 2558, left: 120 },
  { w: 490, h: 732, top: 5389, topM: 2694, left: 635 },
  { w: 1050, h: 700, top: 5727, topM: 2863, left: 0 },
  { w: 705, h: 544, top: 5973, topM: 2986, left: 1168 },
  { w: 702, h: 544, top: 5973, topM: 2986, left: 1171 },
  { w: 760, h: 1140, top: 6553, topM: 3276, left: 772 },
  { w: 530, h: 743, top: 6540, topM: 3270, left: 191 },
  { w: 530, h: 730, top: 6553, topM: 3276, left: 191 },
  { w: 1000, h: 660, top: 7791, topM: 3895, left: 260 },
  { w: 700, h: 1000, top: 8099, topM: 4049, right: 0 },
  { w: 664, h: 1000, top: 8558, topM: 4279, left: 160 },
];

const memoryPhotos: string[] = [
  opt('arte_audience'),
  opt('arte_group_scene'),
  opt('arte_scene_hanbok'),
  opt('arte_classroom'),
  opt('DPS/everyone'),
  opt('1st/1st_play'),
  opt('rent/full'),
  opt('DPS/sing'),
  opt('DPS/backtake'),
  opt('DPS/curtaincall'),
  opt('rent/duet'),
  opt('rent_ticket'),
  opt('rent/opening'),
  opt('arte_final_bow'),
  opt('arte_stage_01'),
  memory16,
  memory17,
  memory18,
  memory19,
  memory20,
  memory21,
  memory22,
  memory23,
];

export const memorySlots: MemorySlot[] = memoryLayout.map((slot, index) => ({
  ...slot,
  src: memoryPhotos[index],
}));

export const memoryText = photoGallerySectionData.topText.join('\n');

// ============================
// 15) Finale (650vh, 3-layer background + phased text)
// ============================
const slideTexts = finalMessageData.slides.map((slide) => slide.text.replace(/\s*\n\s*/g, ' '));

export const finale: FinaleData = {
  groupA: slideTexts.slice(0, 3),
  groupB: slideTexts.slice(3, 6),
  image: opt('arte_final_bow'),
};

// ============================
// 16) Ending
// ============================
export const ending: EndingData = {
  background: opt('arte_group_scene'),
  brandLogo: '/arte_logo.png',
  titleLogo: opt('main_txt'),
  thanks: creditsData.cloneMessage,
};

// ============================
// Preload list (unique image URLs used on the page)
// ============================
const preload: string[] = [
  landingData.backgroundImage,
  landingData.titleImage,
  growGrid.backgroundImage,
  growGrid.logoSrc,
  splitSlide.image,
  growClip.image,
  isefeScene.image,
  voiceScene.background,
  finale.image,
  ending.background,
  ending.brandLogo,
  ending.titleLogo,
];

galleryCards.forEach((card) => {
  preload.push(card.src);
  if (card.background) preload.push(card.background);
});
growGrid.images.forEach((img) => preload.push(img.src));
slideRows.forEach((row) => preload.push(...row.images));
footstepBeats.forEach((beat) => preload.push(...beat.images.map((img) => img.src)));
singles.forEach((item) => preload.push(item.image));
videoScenes.forEach((scene) => preload.push(scene.cover));
floatingScene.images.forEach((src) => preload.push(src));
monologueScenes.forEach((scene) => preload.push(scene.background));
gridScenes.forEach((scene) => preload.push(...scene.cols.flat()));
memorySlots.forEach((slot) => preload.push(slot.src));

export const scenePreloadImages: string[] = Array.from(new Set(preload.filter(Boolean)));
