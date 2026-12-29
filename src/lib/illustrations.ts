import { animate, inView, stagger } from 'motion';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ease = [0.22, 1, 0.36, 1] as const;

inView(
  '.soundscape, .scene',
  (scene) => {
    if (reduced.matches) return;
    animate(
      scene.querySelector('.sun')!,
      { y: ['70%', '0%'] },
      { duration: 1.2, ease },
    );
    const bars = scene.querySelectorAll('.levels i');
    if (bars.length) {
      animate(
        bars,
        { scaleY: [0.1, 1] },
        {
          duration: 0.72,
          delay: stagger(0.022, { from: 'center' }),
          ease,
        },
      );
    }
  },
  { amount: 0.23 },
);

inView('#features ul', (list) => {
  if (reduced.matches) return;
  animate(
    list.querySelectorAll('li'),
    { y: [16, 0], opacity: [0.45, 1] },
    {
      duration: 0.55,
      delay: stagger(0.08),
      ease,
    },
  );
});

inView(
  '#privacy h2',
  (heading) => {
    if (reduced.matches) return;
    animate(
      '#privacy .heart svg',
      { scale: [1, 1.24, 1, 1.14, 1] },
      { duration: 0.8 },
    );
    animate(
      heading.querySelectorAll('span:not(.script)'),
      { opacity: [0.3, 1], y: [8, 0] },
      {
        delay: stagger(0.14),
        duration: 0.5,
        ease,
      },
    );
    animate(
      heading.querySelector('.script')!,
      {
        clipPath: ['inset(-20% 110% -20% -10%)', 'inset(-20% -10%)'],
      },
      { duration: 0.72, delay: 0.24, ease },
    );
  },
  { amount: 0.5 },
);
