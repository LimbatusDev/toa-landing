import { architectures, platforms, systems, type System } from './platforms';
import { moveSelection } from './selection';

function detectSystem(): System | undefined {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|Mobile|CrOS/.test(ua)) return;
  if (ua.includes('Windows')) return 'windows';
  if (ua.includes('Macintosh') && navigator.maxTouchPoints === 0)
    return 'macos';
  if (ua.includes('Linux')) return 'linux';
}

const detected = detectSystem();
const section = document.querySelector<HTMLElement>('#downloads');
const hero = document.querySelector<HTMLElement>('[data-download-label]');
const genericLabel = hero?.textContent ?? '';
const controls = document.querySelectorAll<HTMLInputElement>(
  '#downloads input[type=radio]',
);
const defaultOs =
  document.querySelector<HTMLElement>('[data-default-os]')?.dataset.defaultOs;
const keyboards = document.querySelectorAll<HTMLInputElement>(
  'input[name=keyboard]',
);

function sync(input?: HTMLInputElement) {
  const url = new URL(location.href);
  const changed = input?.name === 'os' || input?.name === 'cpu';
  if (input?.name === 'keyboard') url.searchParams.set('keyboard', input.value);
  const selected =
    changed || url.searchParams.has('os') || url.searchParams.has('arch');
  const value = (name: string) =>
    section?.querySelector<HTMLInputElement>(`input[name=${name}]:checked`)
      ?.value;
  const system =
    section?.dataset.platform ??
    (changed ? value('os') : url.searchParams.get('os')) ??
    defaultOs;
  const cpu = changed ? value('cpu') : url.searchParams.get('arch');
  const os = platforms.find((id) => id === system) ?? detected ?? 'linux';
  const arch =
    architectures.find((item) => item.arch === cpu)?.arch ??
    architectures[0].arch;

  if (!changed) {
    for (const input of controls) {
      input.checked = input.value === (input.name === 'os' ? os : arch);
    }
    // The PC keyboard covers both Linux and Windows. Keep the download choice intact.
    const keyboard = url.searchParams.get('keyboard');
    const mac = keyboard === 'macos' || (keyboard !== 'pc' && os === 'macos');
    for (const radio of keyboards) {
      radio.checked = radio.value === (mac ? 'macos' : 'pc');
    }
  }
  if (hero) {
    hero.textContent =
      selected || detected
        ? `${hero.dataset.downloadLabel} ${systems[os]}`
        : genericLabel;
  }

  function apply(target: URL, platform: string, fallback?: string) {
    const choice = selected ? platform : fallback;
    if (choice) target.searchParams.set('os', choice);
    else target.searchParams.delete('os');
    if (selected && platform !== 'macos') target.searchParams.set('arch', arch);
    else target.searchParams.delete('arch');
  }
  if (selected) apply(url, os);
  if (url.href !== location.href) history.replaceState(history.state, '', url);

  // Guide and changelog pages have no radio buttons. Carry the choice through
  // their navigation, leaving external links, RSS and downloadable files alone.
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    if (
      link.origin !== url.origin ||
      !link.pathname.endsWith('/') ||
      link.hasAttribute('download')
    )
      continue;
    const target = new URL(link.href);
    if (link.hreflang || target.pathname === url.pathname)
      target.search = url.search;
    else apply(target, link.dataset.platform ?? os, link.dataset.defaultOs);
    if (link.search !== target.search) link.search = target.search;
  }
}

sync();
for (const radio of keyboards) {
  radio.addEventListener('change', () => sync(radio));
}
window.addEventListener('popstate', () => sync());
for (const group of document.querySelectorAll('#downloads .options')) {
  let active = group.querySelector('input:checked')!.closest('label')!;
  group.addEventListener('change', (event) => {
    const input = event.target as HTMLInputElement;
    const next = input.closest('label')!;
    moveSelection(active, next);
    active = next;
    sync(input);
  });
}
