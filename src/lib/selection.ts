// Move the newly selected background from the previous control's bounds.
// Measuring both axes also handles translated labels wrapping onto a new row.
export function moveSelection(from: HTMLElement, to: HTMLElement) {
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return;
  const start = from.getBoundingClientRect();
  const end = to.getBoundingClientRect();
  if (!start.width || !end.width) return;
  const x = start.left - end.left + (start.width - end.width) / 2;
  const y = start.top - end.top + (start.height - end.height) / 2;
  to.animate(
    [
      {
        transform: `translate(${x}px, ${y}px) scaleX(${start.width / end.width})`,
      },
      { transform: 'none' },
    ],
    {
      pseudoElement: '::before',
      duration: 290,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
  );
}
