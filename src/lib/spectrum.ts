// Attach once per audio element, during a play gesture. Keep the normal
// playback path until the browser has allowed the audio context to run.
export function connectSpectrum(audio: HTMLAudioElement) {
  const levels = document.querySelector<HTMLElement>('.soundscape .levels');
  if (!levels || !window.AudioContext) return;

  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.75;
  const samples = new Uint8Array(analyser.frequencyBinCount);
  const bars = Array.from(levels.querySelectorAll('i'));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let visible = false;
  let connected = false;

  function draw() {
    analyser.getByteFrequencyData(samples);
    for (const [i, bar] of bars.entries()) {
      // Distribute the lower frequencies across more of the illustration.
      const bin = Math.round(1 + 240 * (i / bars.length) ** 2);
      bar.style.scale = `1 ${0.43 + samples[bin] / 300}`;
    }
    frame = requestAnimationFrame(draw);
  }

  const update = () => {
    cancelAnimationFrame(frame);
    const active = connected && visible && !audio.paused && !reduced.matches;
    levels.classList.toggle('live', active);
    if (active) draw();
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
    async resume() {
      if (context.state !== 'running') await context.resume();
      if (connected || context.state !== 'running') return;
      const source = context.createMediaElementSource(audio);
      source.connect(context.destination);
      source.connect(analyser);
      connected = true;
      update();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener('change', update);
      audio.removeEventListener('playing', update);
      audio.removeEventListener('pause', update);
      void context.close();
    },
  };
}
