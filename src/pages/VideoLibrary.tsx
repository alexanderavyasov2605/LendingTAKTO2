import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Play, QrCode, Search, X, Download, Copy, Check, Film, ExternalLink, Volume2 } from 'lucide-react';
import scenes from '../data/video-scenes.json';
import qrMatrices from '../data/video-qr.json';
import '../styles/video-library.css';

type Scene = typeof scenes[number];
const groups = ['Все сцены', 'Сильные признания', 'Нежность', 'Навсегда'];
const matrices: Record<string, string[]> = qrMatrices;
const sceneUrl = (scene: Scene) => 'https://takto.uz/video/' + scene.id;
const watchUrl = (scene: Scene) => 'https://www.youtube.com/watch?v=' + scene.videoId + (scene.start ? '&t=' + scene.start + 's' : '');
const previewUrl = (scene: Scene) => 'https://i.ytimg.com/vi/' + scene.videoId + '/hqdefault.jpg';

function usePageTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => { document.title = previous; };
  }, [title]);
}

function SceneImage({ scene }: { scene: Scene }) {
  const [failed, setFailed] = useState(false);
  return <div className="vl-scene-image">
    {!failed ? <img src={previewUrl(scene)} alt={scene.film} loading="lazy" onError={() => setFailed(true)} /> : <div className="vl-image-fallback"><Film size={36}/></div>}
  </div>;
}

function drawQR(canvas: HTMLCanvasElement, scene: Scene) {
  const matrix = matrices[scene.id];
  if (!matrix) return false;
  // Four white modules on every side; integer-sized pixels preserve crisp edges in print.
  const unit = Math.floor(1440 / (matrix.length + 8));
  const side = (matrix.length + 8) * unit;
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, side, side);
  ctx.fillStyle = '#000000';
  matrix.forEach((row, y) => [...row].forEach((bit, x) => {
    if (bit === '1') ctx.fillRect((x + 4) * unit, (y + 4) * unit, unit, unit);
  }));
  return true;
}

function QRDialog({ scene, onClose }: { scene: Scene; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const url = sceneUrl(scene);

  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
    if (canvas.current) setReady(drawQR(canvas.current, scene));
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

  function download() {
    if (!canvas.current || !ready) return;
    const anchor = document.createElement('a');
    anchor.href = canvas.current.toDataURL('image/png');
    anchor.download = 'TAKTO_QR_' + scene.id + '.png';
    anchor.click();
  }

  return <dialog className="vl-qr-dialog" ref={ref} onClose={onClose} aria-labelledby="vl-qr-title" onClick={event => { if (event.target === event.currentTarget) ref.current?.close(); }}>
    <div className="vl-qr-inner">
      <button className="vl-close" onClick={() => ref.current?.close()} aria-label="Закрыть"><X size={24}/></button>
      <p className="vl-kicker">TAKTO. / QR ДЛЯ ПОДАРКА</p>
      <h2 id="vl-qr-title">{scene.title}</h2>
      <p className="vl-qr-film">{scene.film} · {scene.year}</p>
      <canvas ref={canvas} className="vl-qr-canvas" role="img" aria-label={'QR-код для сцены ' + scene.film}/>
      {!ready && <p role="status">QR пока недоступен. Ссылку можно скопировать вручную.</p>}
      <label className="vl-url-label" htmlFor="vl-qr-url">Ссылка на сцену</label>
      <input id="vl-qr-url" readOnly value={url} onFocus={e => e.currentTarget.select()} />
      <div className="vl-qr-actions">
        <button type="button" disabled={!ready} className="vl-button vl-primary" onClick={download}><Download size={18}/> Скачать PNG</button>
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

function ScenePlayer({ scene }: { scene: Scene }) {
  const [playing, setPlaying] = useState(false);
  const src = 'https://www.youtube-nocookie.com/embed/' + scene.videoId + '?autoplay=1&playsinline=1&rel=0&cc_load_policy=1&cc_lang_pref=ru&hl=ru' + (scene.start ? '&start=' + scene.start : '');
  return <div className="vl-player">
    {playing ? <iframe title={'Видеофрагмент: ' + scene.film} src={src} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : <button className="vl-player-start" onClick={() => setPlaying(true)} aria-label="Воспроизвести со звуком"><SceneImage scene={scene}/><span className="vl-player-shade"/><span className="vl-player-cta"><span className="vl-play vl-play-large"><Play size={31} fill="currentColor"/></span><strong>Воспроизвести</strong><span><Volume2 size={16}/> Включи звук</span></span></button>}
  </div>;
}

export function VideoScene() {
  const { sceneId } = useParams();
  const scene = scenes.find(item => item.id === sceneId);
  usePageTitle(scene ? scene.film + ' — TAKTO. Кино' : 'Сцена не найдена — TAKTO. Кино');
  if (!scene) return <main id="main-content" className="vl-receive"><div className="vl-receive-box"><Link to="/" className="vl-brand">TAKTO.</Link><h1>Сцена не найдена.</h1><p>Возможно, ссылка была введена неверно.</p><Link to="/video" className="vl-button vl-primary">К библиотеке сцен</Link></div></main>;
  return <main id="main-content" className="vl-receive">
    <div className="vl-receive-box">
      <Link to="/" className="vl-brand" aria-label="TAKTO. — главная">TAKTO.</Link>
      <p className="vl-kicker">ПОСЛАНИЕ В КАДРАХ</p>
      <h1>Это для тебя.</h1>
      <p className="vl-receive-intro">Иногда кино говорит о чувствах лучше любых слов.</p>
      <ScenePlayer key={scene.id} scene={scene}/>
      <div className="vl-receive-info"><div><h2>{scene.title}</h2><p>{scene.film} · {scene.year}</p></div><span className="vl-receive-heart" aria-hidden="true">♥</span></div>
      <p className="vl-language">Оригинал: {scene.language}. Субтитры — при наличии.</p>
      <a href={watchUrl(scene)} target="_blank" rel="noopener noreferrer" className="vl-watch-link">Если видео не запускается, открыть на YouTube <ExternalLink size={15}/></a>
      <p className="vl-credit">Источник: {scene.source}</p>
      <Link to="/video" className="vl-back">Все сцены TAKTO.</Link>
    </div>
  </main>;
}
