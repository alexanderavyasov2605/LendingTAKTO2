import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Play, QrCode, Search, X, Download, Copy, Check, Film, ExternalLink, Volume2 } from 'lucide-react';
import scenes from '../data/video-scenes.json';
import giftVideos from '../data/video-gifts.json';
import { isRecipientLanguage, recipientLanguages, recipientLanguageNames, recipientCopy, recipientSceneNames, recipientAudio, type RecipientLanguage } from '../data/video-recipient-i18n';
import '../styles/video-library.css';

type Scene = typeof scenes[number];
type RecipientScene = Pick<Scene, 'id' | 'film' | 'title' | 'videoId' | 'start'>;
const groups = ['Все сцены', 'Сильные признания', 'Нежность', 'Навсегда'];
const sceneUrl = (scene: Scene) => 'https://takto.uz/video/' + scene.id;
const watchUrl = (scene: Pick<Scene, 'videoId' | 'start'>) => 'https://www.youtube.com/watch?v=' + scene.videoId + (scene.start ? '&t=' + scene.start + 's' : '');
const previewUrl = (scene: Pick<Scene, 'videoId'>) => 'https://i.ytimg.com/vi/' + scene.videoId + '/hqdefault.jpg';

function usePageTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => { document.title = previous; };
  }, [title]);
}

function SceneImage({ scene, alt }: { scene: Pick<Scene, 'film' | 'videoId'>; alt?: string }) {
  const [failed, setFailed] = useState(false);
  return <div className="vl-scene-image">
    {!failed ? <img src={previewUrl(scene)} alt={alt ?? scene.film} loading="lazy" onError={() => setFailed(true)} /> : <div className="vl-image-fallback"><Film size={36}/></div>}
  </div>;
}

function QRDialog({ scene, onClose }: { scene: Scene; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);
  const [qrFailed, setQRFailed] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const url = sceneUrl(scene);
  const qrUrl = "/assets/video-qr/" + scene.id + ".png";

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, [scene]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopyError(true);
    }
  }

  return <dialog className="vl-qr-dialog" ref={ref} onClose={onClose} aria-labelledby="vl-qr-title" onClick={event => { if (event.target === event.currentTarget) ref.current?.close(); }}>
    <div className="vl-qr-inner">
      <button className="vl-close" onClick={() => ref.current?.close()} aria-label="Закрыть"><X size={24}/></button>
      <p className="vl-kicker">TAKTO. / QR ДЛЯ ПОДАРКА</p>
      <h2 id="vl-qr-title">{scene.title}</h2>
      <p className="vl-qr-film">{scene.film} · {scene.year}</p>
      {!qrFailed ? <img src={qrUrl} className="vl-qr-canvas" alt={'QR-код для сцены ' + scene.film} onError={() => setQRFailed(true)}/> : <p role="status">QR пока недоступен. Ссылку можно скопировать вручную.</p>}
      <label className="vl-url-label" htmlFor="vl-qr-url">Ссылка на сцену</label>
      <input id="vl-qr-url" readOnly value={url} onFocus={e => e.currentTarget.select()} />
      <div className="vl-qr-actions">
        {!qrFailed && <a href={qrUrl} download={'TAKTO_QR_' + scene.id + '.png'} className="vl-button vl-primary"><Download size={18}/> Скачать PNG</a>}
        <button type="button" className="vl-button vl-outline" onClick={copy}>{copied ? <Check size={18}/> : <Copy size={18}/>}{copied ? 'Скопировано' : 'Копировать'}</button>
      </div>
      {copyError && <p role="status">Выделите ссылку в поле и скопируйте вручную.</p>}
      <p className="vl-qr-help">Печатайте QR размером от 25 × 25 мм, не обрезая белые поля. Перед печатью проверьте сканирование камерой телефона.</p>
    </div>
  </dialog>;
}

export function VideoLibrary() {
  usePageTitle('TAKTO. Кино — библиотека признаний');
  const [category, setCategory] = useState(groups[0]);
  const [query, setQuery] = useState('');
  const [selectedQR, setSelectedQR] = useState<Scene | null>(null);
  const filtered = scenes.filter(scene => (category === groups[0] || scene.category === category) &&
    [scene.film, scene.title, scene.description, scene.category].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const featured = scenes[0];

  return <main id="main-content" className="vl-library">
    <section className="vl-hero page-width">
      <div className="vl-hero-copy">
        <p className="vl-kicker"><Film size={17}/> TAKTO. КИНО</p>
        <h1>Любовь<br/>в каждом<br/><em>кадре.</em></h1>
        <p className="vl-hero-lead">Выбери сцену, которая говорит за тебя. Скачай QR-код и добавь его на шоколадку, открытку или другой подарок.</p>
        <a className="vl-button vl-primary" href="#video-collection">Выбрать сцену</a>
      </div>
      <div className="vl-hero-feature">
        <Link to={'/video/' + featured.id} className="vl-feature-media" aria-label={'Смотреть ' + featured.film}>
          <SceneImage scene={featured}/>
          <span className="vl-play"><Play size={25} fill="currentColor"/></span>
        </Link>
        <div className="vl-feature-caption">
          <div><p className="vl-kicker">ВЫБОР TAKTO.</p><h2>{featured.title}</h2><p>{featured.film} · {featured.year}</p></div>
          <button className="vl-button vl-outline" onClick={() => setSelectedQR(featured)}><QrCode size={19}/> QR</button>
        </div>
      </div>
    </section>
    <section id="video-collection" className="vl-collection page-width">
      <div className="vl-section-heading"><div><p className="vl-kicker">ОТ СЕРДЦА К СЕРДЦУ</p><h2>Библиотека сцен</h2></div><p className="vl-count" aria-live="polite">{filtered.length} из {scenes.length} сцен</p></div>
      <div className="vl-filters">
        <div className="vl-chips" role="group" aria-label="Категории">
          {groups.map(group => <button type="button" key={group} aria-pressed={category === group} className={category === group ? 'vl-chip active' : 'vl-chip'} onClick={() => setCategory(group)}>{group}</button>)}
        </div>
        <label className="vl-search"><Search size={19}/><input type="search" placeholder="Найти фильм или чувство" value={query} onChange={event => setQuery(event.target.value)} aria-label="Найти фильм или чувство"/></label>
      </div>
      {filtered.length ? <div className="vl-grid">{filtered.map(scene => <article key={scene.id} className="vl-card">
        <Link to={'/video/' + scene.id} className="vl-card-media" aria-label={'Смотреть ' + scene.film}><SceneImage scene={scene}/><span className="vl-play"><Play size={20} fill="currentColor"/></span></Link>
        <div className="vl-card-content">
          <p className="vl-card-meta">{scene.film} · {scene.year}</p>
          <h3>{scene.title}</h3>
          <p className="vl-card-description">{scene.description}</p>
          <div className="vl-card-actions"><Link to={'/video/' + scene.id} className="vl-button vl-secondary"><Play size={17}/> Смотреть</Link><button onClick={() => setSelectedQR(scene)} type="button" className="vl-button vl-outline"><QrCode size={18}/> QR-код</button></div>
        </div>
      </article>)}</div> : <div className="vl-empty"><p>Такой сцены пока нет.</p><button type="button" onClick={() => { setCategory(groups[0]); setQuery(''); }} className="vl-button vl-outline">Сбросить фильтры</button></div>}
      <p className="vl-source-note">Сцены воспроизводятся из официальных публикаций студий и каналов. Озвучка оригинальная; русские субтитры зависят от доступности на YouTube.</p>
    </section>
    {selectedQR && <QRDialog key={selectedQR.id} scene={selectedQR} onClose={() => setSelectedQR(null)}/>}
  </main>;
}

const recipientPreferenceKey = 'takto-recipient-language';

function loadRecipientLanguage(): RecipientLanguage {
  try {
    const stored = window.localStorage.getItem(recipientPreferenceKey);
    if (isRecipientLanguage(stored)) return stored;
  } catch { /* Storage may be disabled in private browsers. */ }
  return 'ru';
}

function RecipientHeader({ language, onChange }: { language: RecipientLanguage; onChange: (language: RecipientLanguage) => void }) {
  const t = recipientCopy(language);
  return <div className="vl-receive-top">
    <Link to="/" className="vl-brand" aria-label={t.brandLabel}>TAKTO.</Link>
    <div className="vl-recipient-languages" role="group" aria-label={t.languageLabel}>
      {recipientLanguages.map(option => <button type="button" key={option} lang={option} aria-label={recipientLanguageNames[option]} title={recipientLanguageNames[option]} aria-pressed={language === option} className={language === option ? 'vl-recipient-lang active' : 'vl-recipient-lang'} onClick={() => onChange(option)}>{option.toUpperCase()}</button>)}
    </div>
  </div>;
}

function ScenePlayer({ scene, language }: { scene: RecipientScene; language: RecipientLanguage }) {
  const [playing, setPlaying] = useState(false);
  const t = recipientCopy(language);
  const names = recipientSceneNames(scene, language);
  const params = new URLSearchParams({
    autoplay: '1', playsinline: '1', rel: '0', cc_load_policy: '1',
    cc_lang_pref: language, hl: language,
  });
  if (scene.start) params.set('start', String(scene.start));
  const src = 'https://www.youtube-nocookie.com/embed/' + scene.videoId + '?' + params.toString();
  return <div className="vl-player">
    {playing ? <iframe title={t.videoLabel + ': ' + names.film} src={src} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : <button className="vl-player-start" onClick={() => setPlaying(true)} aria-label={t.playWithSound}><SceneImage scene={scene} alt={names.film}/><span className="vl-player-shade"/><span className="vl-player-cta"><span className="vl-play vl-play-large"><Play size={31} fill="currentColor"/></span><strong>{t.play}</strong><span><Volume2 size={16}/> {t.sound}</span></span></button>}
  </div>;
}

export function VideoScene() {
  const { sceneId } = useParams();
  const [params, setParams] = useSearchParams();
  const [preferredLanguage, setPreferredLanguage] = useState<RecipientLanguage>(loadRecipientLanguage);
  const requestedLanguage = params.get('lang');
  const language = isRecipientLanguage(requestedLanguage) ? requestedLanguage : preferredLanguage;
  const t = recipientCopy(language);
  const publicScene = scenes.find(item => item.id === sceneId);
  const gift = giftVideos.find(item => item.id === sceneId);
  const scene: RecipientScene | undefined = publicScene ?? (gift ? { ...gift, film: t.personalVideo, title: t.personalVideo } : undefined);
  const names = scene ? recipientSceneNames(scene, language) : null;
  usePageTitle((names ? names.film : t.notFound) + ' — ' + t.pageSuffix);
  useEffect(() => {
    if (!gift) return;
    const existing = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const meta = existing ?? document.createElement('meta');
    const previous = meta.content;
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    if (!existing) document.head.appendChild(meta);
    return () => { if (existing) meta.content = previous; else meta.remove(); };
  }, [gift]);

  function changeLanguage(nextLanguage: RecipientLanguage) {
    if (nextLanguage === language) return;
    setPreferredLanguage(nextLanguage);
    try { window.localStorage.setItem(recipientPreferenceKey, nextLanguage); } catch { /* Optional preference storage. */ }
    const nextParams = new URLSearchParams(params);
    nextParams.set('lang', nextLanguage);
    setParams(nextParams, { replace: true });
  }

  if (!scene || !names) return <main id="main-content" className="vl-receive" lang={language}><div className="vl-receive-box"><RecipientHeader language={language} onChange={changeLanguage}/><h1>{t.notFound}</h1><p>{t.notFoundDescription}</p><Link to="/video" className="vl-button vl-primary">{t.library}</Link></div></main>;
  return <main id="main-content" className="vl-receive" lang={language}>
    <div className="vl-receive-box">
      <RecipientHeader language={language} onChange={changeLanguage}/>
      <p className="vl-kicker">{t.kicker}</p>
      <h1>{t.heading}</h1>
      <p className="vl-receive-intro">{t.intro}</p>
      <ScenePlayer key={scene.id} scene={scene} language={language}/>
      {publicScene && <div className="vl-receive-info"><div><h2>{names.title}</h2><p>{names.film} · {publicScene.year}</p></div><span className="vl-receive-heart" aria-hidden="true">♥</span></div>}
      <p className="vl-language">{publicScene ? <>{t.original}: {recipientAudio(publicScene.language, language)}. </> : null}{t.captions}</p>
      <a href={watchUrl(scene)} target="_blank" rel="noopener noreferrer" className="vl-watch-link">{t.fallback} <ExternalLink size={15}/></a>
      {publicScene && <><p className="vl-credit">{t.source}: {publicScene.source}</p>
      <Link to="/video" className="vl-back">{t.allScenes}</Link></>}
    </div>
  </main>;
}
