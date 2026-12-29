import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  AnimatePresence,
  LazyMotion,
  useInView,
  useIsPresent,
  useMotionTemplate,
  useMotionValue,
} from 'motion/react';
import * as m from 'motion/react-m';
import {
  ListMusic,
  MicVocal,
  Pause,
  Play,
  Repeat1,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import '../styles/player.css';
import type { Lang } from '../lib/pages';
import { connectSpectrum } from '../lib/spectrum';

// Each line spans one bar of its instrumental backing track.
const tracks = [
  {
    title: 'By the Water',
    artist: 'Elio Cruz',
    glow: '#fc883c',
    seconds: 24,
    caption: {
      en: 'Relaxed instrumental with a syncopated beat',
      es: 'Música instrumental de ritmo suave y sincopado',
    },
    lines: [
      { id: 'water', text: 'Meet me by the water' },
      { id: 'sun', text: 'When the sun is sinking low' },
      { id: 'city', text: 'The city hums in amber' },
      { id: 'palms', text: 'And the palms sway slow' },
      { id: 'rhythm', text: 'Your feet keep the rhythm' },
      { id: 'shore', text: 'On the stones along the shore' },
      { id: 'water-reprise', text: 'Meet me by the water' },
      { id: 'song', text: 'Let me hear that song once more' },
    ],
  },
  {
    title: 'In the Blue',
    artist: 'Luna Sol',
    glow: '#00baff',
    seconds: 20,
    caption: {
      en: 'Midtempo instrumental with a pulsing bass',
      es: 'Música instrumental a medio tiempo con bajo pulsante',
    },
    lines: [
      { id: 'boat', text: 'A boat without a name' },
      { id: 'drifting', text: 'Is drifting out of view' },
      { id: 'light', text: 'A single light is dancing' },
      { id: 'blue', text: 'Somewhere in the blue' },
      { id: 'circle', text: 'I draw a little circle' },
      { id: 'stars', text: 'Where the stars come through' },
      { id: 'ocean', text: 'A window on the ocean' },
      { id: 'room', text: 'With a little room for two' },
    ],
  },
  {
    title: 'Dancing in the Dark',
    artist: 'Canto Sur',
    glow: '#f23923',
    seconds: 16,
    caption: {
      en: 'Upbeat instrumental with a steady dance beat',
      es: 'Música instrumental con un ritmo de baile marcado',
    },
    lines: [
      { id: 'corner', text: 'Lights out on the corner' },
      { id: 'shoes', text: 'Hear the shuffle of shoes' },
      { id: 'shoulder', text: 'A hand on my shoulder' },
      { id: 'groove', text: 'A turn and a groove' },
      { id: 'sparks', text: 'Oh, the sparks fly' },
      { id: 'guitar', text: 'From the strings of a guitar' },
      { id: 'dancing', text: 'Everybody’s dancing' },
      { id: 'dark', text: 'Dancing in the dark' },
    ],
  },
  {
    title: 'Into the Hills',
    artist: 'Monte Claro',
    glow: '#53cb91',
    seconds: 28,
    caption: {
      en: 'Slow instrumental with soft percussion',
      es: 'Música instrumental lenta con percusión suave',
    },
    lines: [
      { id: 'morning', text: 'We left before the morning' },
      { id: 'pines', text: 'With the moon above the pines' },
      { id: 'bridge', text: 'Past a little wooden bridge' },
      { id: 'streams', text: 'Where the two streams intertwine' },
      { id: 'bend', text: 'We followed every bend' },
      { id: 'air', text: 'Till the air was cool and still' },
      { id: 'valley', text: 'With your voice in the valley' },
      { id: 'hills', text: 'And my echo in the hills' },
    ],
  },
];

function clock(seconds: number) {
  return `0:${String(Math.floor(seconds)).padStart(2, '0')}`;
}

function captionSrc(caption: string, seconds: number) {
  const end = clock(seconds).padStart(5, '0');
  const vtt = `WEBVTT\n\n00:00.000 --> ${end}.000\n${caption}\n`;
  return `data:text/vtt;charset=utf-8,${encodeURIComponent(vtt)}`;
}

const labels = {
  en: {
    captions: 'English',
    position: 'Position in the song',
    of: 'of',
    repeat: 'Repeat song',
    previous: 'Previous song',
    next: 'Next song',
    pause: 'Pause',
    play: 'Play',
    mute: 'Mute',
    unmute: 'Unmute',
    view: 'Player view',
    library: 'Library',
    lyrics: 'Lyrics',
    lyricsFor: 'Lyrics for',
    error: 'Couldn’t play this track. Press play to try again.',
  },
  es: {
    captions: 'Español',
    position: 'Posición en la canción',
    of: 'de',
    repeat: 'Repetir canción',
    previous: 'Canción anterior',
    next: 'Canción siguiente',
    pause: 'Pausar',
    play: 'Reproducir',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    view: 'Vista del reproductor',
    library: 'Biblioteca',
    lyrics: 'Letra',
    lyricsFor: 'Letra de',
    error:
      'No se pudo reproducir la pista. Pulsa reproducir para volver a intentarlo.',
  },
};

const cover = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction * 42,
    rotate: direction * 7,
  }),
  center: { opacity: 1, x: 0, rotate: 0 },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -48,
    rotate: direction * -8,
  }),
};

const motionPreference =
  typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : undefined;

function watchPreference(notify: () => void) {
  motionPreference?.addEventListener('change', notify);
  return () => motionPreference?.removeEventListener('change', notify);
}

function useReducedMotion() {
  return useSyncExternalStore(
    watchPreference,
    () => motionPreference?.matches ?? false,
    () => false,
  );
}

function Panel({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return (
    <m.div
      inert={!present}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.18 }}
    >
      {children}
    </m.div>
  );
}

const loadAnimations = () =>
  import('../lib/player-motion').then(({ domMax }) => domMax);

export default function DemoPlayer({ lang }: { lang: Lang }) {
  return (
    <LazyMotion features={loadAnimations} strict>
      <Player lang={lang} />
    </LazyMotion>
  );
}

function Player({ lang }: { lang: Lang }) {
  const t = labels[lang];
  const audio = useRef<HTMLAudioElement>(null);
  const spectrum = useRef<ReturnType<typeof connectSpectrum>>(undefined);
  const seekBar = useRef<HTMLDivElement>(null);
  const visible = useInView(seekBar);
  const reduced = useReducedMotion();
  const position = useMotionValue(0);
  const clipPath = useMotionTemplate`inset(0 calc(100% - ${position}%) 0 0)`;
  const left = useMotionTemplate`${position}%`;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [lyrics, setLyrics] = useState(false);
  const [loop, setLoop] = useState(false);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  const track = tracks[index];
  const caption = `[${track.caption[lang]}]`;
  const progress = Math.min(time / track.seconds, 1);
  const currentLine = Math.min(
    Math.floor(progress * track.lines.length),
    track.lines.length - 1,
  );

  useEffect(() => () => spectrum.current?.dispose(), []);

  // Native timeupdate drives the clock, lyrics and accessible range. Only the
  // visible wave needs frame-accurate updates, outside React's render cycle.
  useEffect(() => {
    if (!playing || !visible || reduced) return;
    const player = audio.current!;
    let frame: number;
    function tick() {
      position.set(Math.min(100, (player.currentTime / track.seconds) * 100));
      frame = requestAnimationFrame(tick);
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [playing, visible, reduced, position, track]);

  function play(next: number, step = Math.sign(next - index)) {
    const player = audio.current!;
    setFailed(false);
    if (next !== index || player.error) {
      setDirection(step);
      setIndex(next);
      setTime(0);
      position.set(0);
      player.src = `/audio/${next}.mp3`;
    }
    player.play().catch((error: Error) => {
      if (error.name !== 'AbortError') setFailed(true);
    });
    spectrum.current ??= connectSpectrum(player);
    spectrum.current?.resume();
  }

  function toggle() {
    if (playing) audio.current?.pause();
    else play(index);
  }

  function seek(seconds: number) {
    audio.current!.currentTime = seconds;
    setTime(seconds);
    position.set((seconds / track.seconds) * 100);
  }

  return (
    <div className="demo-player">
      <audio
        ref={audio}
        preload="none"
        src="/audio/0.mp3"
        loop={loop}
        muted={muted}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const seconds = e.currentTarget.currentTime;
          setTime(seconds);
          position.set(Math.min(100, (seconds / track.seconds) * 100));
        }}
        onEnded={() => {
          if (index < tracks.length - 1) play(index + 1);
          else seek(0);
        }}
      >
        <track
          kind="captions"
          src={captionSrc(caption, track.seconds)}
          srcLang={lang}
          label={t.captions}
          default
        />
      </audio>
      <div className="deck">
        <div className="sleeve" aria-hidden="true">
          <m.div
            className="glow"
            initial={false}
            animate={{ backgroundColor: track.glow }}
            transition={{ duration: reduced ? 0 : 0.6 }}
          />
          <div className="record" key={index}>
            <div className={playing ? 'vinyl spinning' : 'vinyl'} />
          </div>
          <AnimatePresence initial={false} custom={direction}>
            <m.img
              key={index}
              custom={direction}
              variants={cover}
              initial={reduced ? false : 'enter'}
              animate="center"
              exit={reduced ? 'center' : 'exit'}
              transition={{
                duration: reduced ? 0 : 0.36,
                ease: [0.22, 1, 0.36, 1],
              }}
              src={`/covers/${index}.webp`}
              width="520"
              height="520"
              loading="lazy"
              alt=""
            />
          </AnimatePresence>
        </div>
        <div aria-live="polite">
          <div className="track-info" key={index}>
            <h3>{track.title}</h3>
            <p>{track.artist}</p>
            <small>{caption}</small>
          </div>
        </div>
        <div className="seek" ref={seekBar}>
          <div className="wave" />
          <m.div className="wave filled" style={{ clipPath }} />
          <m.span className="playhead" style={{ left }} />
          <input
            type="range"
            min="0"
            max={track.seconds}
            step="0.1"
            value={time}
            aria-label={t.position}
            aria-valuetext={`${clock(time)} ${t.of} ${clock(track.seconds)}`}
            onChange={(event) => seek(event.target.valueAsNumber)}
          />
        </div>
        <div className="times">
          <span>{clock(time)}</span>
          <span>{clock(track.seconds)}</span>
        </div>
        <div className="transport">
          <button
            aria-label={t.repeat}
            aria-pressed={loop}
            onClick={() => setLoop(!loop)}
          >
            <Repeat1 size={20} />
          </button>
          <button
            aria-label={t.previous}
            onClick={() =>
              play((index + tracks.length - 1) % tracks.length, -1)
            }
          >
            <SkipBack fill="currentColor" />
          </button>
          <button
            className="toggle"
            aria-label={playing ? t.pause : t.play}
            onClick={toggle}
          >
            <span key={String(playing)}>
              {playing ? (
                <Pause fill="currentColor" />
              ) : (
                <Play fill="currentColor" />
              )}
            </span>
          </button>
          <button
            aria-label={t.next}
            onClick={() => play((index + 1) % tracks.length, 1)}
          >
            <SkipForward fill="currentColor" />
          </button>
          <button
            aria-label={muted ? t.unmute : t.mute}
            onClick={() => setMuted(!muted)}
          >
            {muted ? <VolumeX size={21} /> : <Volume2 size={21} />}
          </button>
        </div>
        {failed && <p role="alert">{t.error}</p>}
      </div>
      <div className="collection">
        <div className="switch" role="group" aria-label={t.view}>
          {[false, true].map((showLyrics) => (
            <button
              key={String(showLyrics)}
              aria-pressed={lyrics === showLyrics}
              onClick={() => setLyrics(showLyrics)}
            >
              {lyrics === showLyrics && (
                <m.span
                  className="selection"
                  layoutId={reduced ? undefined : 'player-view'}
                  transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                />
              )}
              {showLyrics ? <MicVocal size={19} /> : <ListMusic size={21} />}
              {showLyrics ? t.lyrics : t.library}
            </button>
          ))}
        </div>
        <div className="panels">
          <AnimatePresence initial={false}>
            <Panel key={lyrics ? 'lyrics' : 'songs'}>
              {lyrics ? (
                <ol
                  className="verses"
                  key={index}
                  aria-label={`${t.lyricsFor} ${track.title}`}
                >
                  {track.lines.map((line, i) => (
                    <li key={line.id}>
                      <button
                        aria-current={currentLine === i}
                        onClick={() => {
                          seek((track.seconds * i) / track.lines.length);
                          if (!playing) play(index);
                        }}
                      >
                        {line.text}
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <ol className="songs">
                  {tracks.map((item, i) => (
                    <li key={item.title}>
                      <button
                        aria-current={index === i}
                        onClick={() => (i === index ? toggle() : play(i))}
                      >
                        <span className="sr-only">
                          {index === i && playing ? t.pause : t.play}
                        </span>
                        <img
                          width="60"
                          height="60"
                          src={`/covers/${i}-thumb.webp`}
                          fetchPriority="low"
                          loading="lazy"
                          alt=""
                        />
                        <span>
                          <strong>{item.title}</strong>
                          <span>{item.artist}</span>
                        </span>
                        {index === i && playing ? (
                          <span className="meter" aria-hidden="true">
                            <i />
                            <i />
                            <i />
                            <i />
                          </span>
                        ) : (
                          <Play
                            className="track-play"
                            size={17}
                            fill="currentColor"
                          />
                        )}
                        <span>{clock(item.seconds)}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
