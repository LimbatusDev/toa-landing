// Defer Web Audio until the illustration is visible. Creating an audio context
// can otherwise block the first play interaction, even several screens away.
export function connectSpectrum(audio: HTMLAudioElement) {
  const levels = document.querySelector<HTMLElement>('.soundscape .levels');
  if (!levels || !window.AudioContext) return;

  let context: AudioContext | undefined;
  let analyser: AnalyserNode | undefined;
  const samples = new Uint8Array(512);
  const bars = Array.from(levels.querySelectorAll('i'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let visible = false;

  function draw() {
    if (!analyser) return;
    analyser.getByteFrequencyData(samples);
    for (const [i, bar] of bars.entries()) {
      // Distribute the lower frequencies across more of the illustration.
      const bin = Math.round(1 + 240 * (i / bars.length) ** 2);
      bar.style.scale = `1 ${0.43 + samples[bin] / 300}`;
    }
    frame = requestAnimationFrame(draw);
  }

  // Browsers that require a gesture can retry on the next press of Play.
  function resume() {
    if (context && context.state !== 'running') {
      void context.resume().catch(() => {});
    }
  }

  const update = () => {
    cancelAnimationFrame(frame);
    const active = visible && !audio.paused && !reduced.matches;
    if (active && !analyser) {
      try {
        if (!context) {
          context = new AudioContext();
          context.addEventListener('statechange', update);
          resume();
        }
        // Keep normal playback until the browser allows the context to run.
        if (context.state !== 'running') return;
        const node = context.createAnalyser();
        node.fftSize = samples.length * 2;
        node.smoothingTimeConstant = 0.75;
        const source = context.createMediaElementSource(audio);
        source.connect(context.destination);
        source.connect(node);
        analyser = node;
      } catch {
        // Web Audio is optional; leave the CSS animation in place.
        return;
      }
    }
    levels.classList.toggle('live', active && !!analyser);
    if (active && analyser) draw();
    else for (const bar of bars) bar.style.removeProperty('scale');
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  observer.observe(levels);
  reduced.addEventListener('change', update);
  audio.addEventListener('playing', update);
  audio.addEventListener('pause', update);

  return {
    resume,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener('change', update);
      audio.removeEventListener('playing', update);
      audio.removeEventListener('pause', update);
      context?.removeEventListener('statechange', update);
      void context?.close();
    },
  };
}
