import { compactViewport } from '../constants/workspace-shell.constants';

export function subscribeCompactViewport(callback: () => void) {
  const media = window.matchMedia(compactViewport);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}
