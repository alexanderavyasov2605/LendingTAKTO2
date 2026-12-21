// The recipient's screen is localized independently of the Russian studio catalog.
export const recipientLanguages = ['ru', 'uz', 'en'] as const;
export type RecipientLanguage = typeof recipientLanguages[number];

export function isRecipientLanguage(value: string | null): value is RecipientLanguage {
  return recipientLanguages.includes(value as RecipientLanguage);
}

export const recipientLanguageNames: Record<RecipientLanguage, string> = {
  ru: 'Русский', uz: 'O‘zbekcha', en: 'English',
};

const copy = {
  ru: {
    languageLabel: 'Язык страницы',
    brandLabel: 'TAKTO. — главная',
    kicker: 'ПОСЛАНИЕ В КАДРАХ',
    heading: 'Это для тебя.',
    intro: 'Иногда кино говорит о чувствах лучше любых слов.',
    play: 'Воспроизвести',
    playWithSound: 'Воспроизвести со звуком',
    sound: 'Включи звук',
    personalVideo: 'Персональное видео',
    videoLabel: 'Видеофрагмент',
    original: 'Оригинал',
    captions: 'Субтитры — при наличии.',
    fallback: 'Если видео не запускается, открыть на YouTube',
    source: 'Источник',
    allScenes: 'Все сцены TAKTO.',
    notFound: 'Сцена не найдена.',
    notFoundDescription: 'Возможно, ссылка была введена неверно.',
    library: 'К библиотеке сцен',
    pageSuffix: 'TAKTO. Кино',
    audioEnglish: 'Английский',
    audioEnglishPortuguese: 'Английский и португальский',
  },
  uz: {
    languageLabel: 'Sahifa tili',
    brandLabel: 'TAKTO. — bosh sahifa',
    kicker: 'KADRLARDAGI IZHOR',
    heading: 'Bu sen uchun.',
    intro: 'Ba’zan kino his-tuyg‘ularni har qanday so‘zdan yaxshiroq ifodalaydi.',
    play: 'Ijro etish',
    playWithSound: 'Ovoz bilan ijro etish',
    sound: 'Ovozni yoq',
    personalVideo: 'Shaxsiy video',
    videoLabel: 'Film lavhasi',
    original: 'Asl til',
    captions: 'Subtitrlar mavjud bo‘lsa ko‘rsatiladi.',
    fallback: 'Video ishlamasa, YouTube’da oching',
    source: 'Manba',
    allScenes: 'TAKTO. barcha lavhalari',
    notFound: 'Lavha topilmadi.',
    notFoundDescription: 'Havola noto‘g‘ri kiritilgan bo‘lishi mumkin.',
    library: 'Lavhalar kutubxonasiga',
    pageSuffix: 'TAKTO. Kino',
    audioEnglish: 'Inglizcha',
    audioEnglishPortuguese: 'Inglizcha va portugalcha',
  },
  en: {
    languageLabel: 'Page language',
    brandLabel: 'TAKTO. — home',
    kicker: 'A MESSAGE IN FRAMES',
    heading: 'This is for you.',
    intro: 'Sometimes a film expresses feelings better than any words.',
    play: 'Play',
    playWithSound: 'Play with sound',
    sound: 'Turn on the sound',
    personalVideo: 'A personal video',
    videoLabel: 'Film scene',
    original: 'Original audio',
    captions: 'Captions when available.',
    fallback: 'If the video won’t play, open it on YouTube',
    source: 'Source',
    allScenes: 'All TAKTO. scenes',
    notFound: 'Scene not found.',
    notFoundDescription: 'The link may have been entered incorrectly.',
    library: 'Back to the scene library',
    pageSuffix: 'TAKTO. Cinema',
    audioEnglish: 'English',
    audioEnglishPortuguese: 'English and Portuguese',
  },
};

type SceneNames = { film: string; title: string };
const names: Record<Exclude<RecipientLanguage, 'ru'>, Record<string, SceneNames>> = {
  uz: {
    'notebook': { film: 'Xotira daftari', title: 'Seni qayta-qayta tanlash' },
    'pride-and-prejudice': { film: 'G‘urur va andisha', title: 'Tuyg‘ular g‘ururdan kuchli' },
    'notting-hill': { film: 'Notting Hill', title: 'O‘zligingcha sevilish' },
    'when-harry-met-sally': { film: 'Garri Salli bilan uchrashganda', title: 'Bir kun ham ortiq kutmaslik' },
    'love-actually': { film: 'Haqiqiy sevgi', title: 'Chegarasiz sevgi' },
    'about-time': { film: 'Vaqt haqida', title: 'Baxt oddiy lahzalarda' },
  },
  en: {
    'notebook': { film: 'The Notebook', title: 'Choosing you again' },
    'pride-and-prejudice': { film: 'Pride and Prejudice', title: 'Feelings stronger than pride' },
    'notting-hill': { film: 'Notting Hill', title: 'To be loved as you are' },
    'when-harry-met-sally': { film: 'When Harry Met Sally', title: 'Not waiting another day' },
    'love-actually': { film: 'Love Actually', title: 'Love without borders' },
    'about-time': { film: 'About Time', title: 'Happiness in the little things' },
  },
};

export function recipientCopy(language: RecipientLanguage) {
  return copy[language];
}

export function recipientSceneNames(scene: { id: string; film: string; title: string }, language: RecipientLanguage): SceneNames {
  return language === 'ru' ? scene : names[language][scene.id] ?? scene;
}

export function recipientAudio(original: string, language: RecipientLanguage) {
  const text = copy[language];
  if (original === 'Английский') return text.audioEnglish;
  if (original === 'Английский и португальский') return text.audioEnglishPortuguese;
  return original;
}
