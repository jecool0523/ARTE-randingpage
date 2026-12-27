export interface NavigationChapter {
  id: string;
  title: string;
  offset: number;
}

export const navigationChapters: NavigationChapter[] = [
  { id: 'landing', title: '시작', offset: 0 },
  { id: 'story', title: '이야기', offset: 0.02 },
  { id: 'gallery', title: '노래', offset: 0.076 },
  { id: 'journey', title: '여정', offset: 0.26 },
  { id: 'stage', title: '무대', offset: 0.376 },
  { id: 'memory', title: '기억', offset: 0.655 },
  { id: 'finale', title: '피날레', offset: 0.85 },
  { id: 'credits', title: '경험', offset: 0.978 },
];

export const navigationLabels = {
  menuTitle: 'Chapters',
  backToTop: '맨 위로',
};
