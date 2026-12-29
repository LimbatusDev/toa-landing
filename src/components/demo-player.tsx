import { useRef, useState } from 'react';
import {
  AudioLines,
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

// Each line spans one bar of its instrumental backing track.
const tracks = [
  {
    title: 'By the Water',
    artist: 'Elio Cruz',
    seconds: 24,
    lines: [
      'Meet me by the water',
      'When the sun is sinking low',
      'The city hums in amber',
      'And the palms sway slow',
      'Your feet keep the rhythm',
      'On the stones along the shore',
      'Meet me by the water',
      'Let me hear that song once more',
    ],
  },
  {
    title: 'In the Blue',
    artist: 'Luna Sol',
    seconds: 20,
    lines: [
      'A boat without a name',
      'Is drifting out of view',
      'A single light is dancing',
      'Somewhere in the blue',
      'I draw a little circle',
      'Where the stars come through',
      'A window on the ocean',
      'With a little room for two',
    ],
  },
  {
    title: 'Dancing in the Dark',
    artist: 'Canto Sur',
    seconds: 16,
    lines: [
      'Lights out on the corner',
      'Hear the shuffle of shoes',
      'A hand on my shoulder',
      'A turn and a groove',
      'Oh, the sparks fly',
      'From the strings of a guitar',
      'Everybody’s dancing',
      'Dancing in the dark',
    ],
  },
  {
    title: 'Into the Hills',
    artist: 'Monte Claro',
    seconds: 28,
    lines: [
      'We left before the morning',
      'With the moon above the pines',
      'Past a little wooden bridge',
      'Where the two streams intertwine',
      'We followed every bend',
      'Till the air was cool and still',
      'With your voice in the valley',
      'And my echo in the hills',
    ],
  },
];

function clock(seconds: number) {
  return `0:${String(Math.floor(seconds)).padStart(2, '0')}`;
}

const labels = {
  en: {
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
    by: 'by',
    error: 'Couldn’t play this track. Press play to try again.',
  },
  es: {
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
    by: 'de',
    error:
      'No se pudo reproducir la pista. Pulsa reproducir para volver a intentarlo.',
  },
};

export default function DemoPlayer({ lang }: { lang: Lang }) {
  const t = labels[lang];
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [lyrics, setLyrics] = useState(false);
  const [loop, setLoop] = useState(false);
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  const track = tracks[index];
  const progress = Math.min(time / track.seconds, 1);
  const currentLine = Math.min(
    Math.floor(progress * track.lines.length),
    track.lines.length - 1,
  );

  function play(next: number) {
    const player = audio.current!;
    setFailed(false);
    if (next !== index || player.error) {
      setIndex(next);
      setTime(0);
      player.src = `/audio/${next}.mp3`;
    }
    player.play().catch((error: Error) => {
      if (error.name !== 'AbortError') setFailed(true);
    });
  }

  function toggle() {
    if (playing) audio.current?.pause();
    else play(index);
  }

  function seek(seconds: number) {
    audio.current!.currentTime = seconds;
    setTime(seconds);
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
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onEnded={() => {
          if (index < tracks.length - 1) play(index + 1);
          else seek(0);
        }}
      />
      <div className="deck">
        <div className="sleeve" aria-hidden="true">
          <div className={playing ? 'vinyl spinning' : 'vinyl'} />
          <img
            key={index}
            src={`/covers/${index}.webp`}
            width="520"
            height="520"
            loading="lazy"
            alt=""
          />
        </div>
        <div aria-live="polite">
          <h3>{track.title}</h3>
          <p>{track.artist}</p>
        </div>
        <div className="seek">
          <div className="wave" />
          <div
            className="wave filled"
            style={{ clipPath: `inset(0 ${100 - progress * 100}% 0 0)` }}
          />
          <span className="playhead" style={{ left: `${progress * 100}%` }} />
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
            onClick={() => play((index + tracks.length - 1) % tracks.length)}
          >
            <SkipBack fill="currentColor" />
          </button>
          <button
            className="toggle"
            aria-label={playing ? t.pause : t.play}
            onClick={toggle}
          >
            {playing ? (
              <Pause fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </button>
          <button
            aria-label={t.next}
            onClick={() => play((index + 1) % tracks.length)}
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
          <button aria-pressed={!lyrics} onClick={() => setLyrics(false)}>
            <ListMusic size={21} /> {t.library}
          </button>
          <button aria-pressed={lyrics} onClick={() => setLyrics(true)}>
            <MicVocal size={19} /> {t.lyrics}
          </button>
        </div>
        {lyrics ? (
          <ol
            className="verses"
            key={index}
            aria-label={`${t.lyricsFor} ${track.title}`}
          >
            {track.lines.map((line, i) => (
              <li key={i}>
                <button
                  aria-current={currentLine === i}
                  onClick={() => {
                    seek((track.seconds * i) / track.lines.length);
                    if (!playing) play(index);
                  }}
                >
                  {line}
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
                  aria-label={`${index === i && playing ? t.pause : t.play} ${item.title} ${t.by} ${item.artist}`}
                >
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
                    <AudioLines size={21} />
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
      </div>
    </div>
  );
}
