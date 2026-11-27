import type { Transition } from 'framer-motion';
export const smoothSpring: Transition = {
  type: 'spring',
  stiffness: 320,
  damping: 36,
};
export const gentleSpring: Transition = {
  type: 'spring',
  stiffness: 200,
  damping: 28,
};
export const modalAnimation = {
  initial: { opacity: 0, scale: 0.96, y: 8 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.98, y: 6 },
};
export const popoverAnimation = {
  initial: { opacity: 0, scale: 0.97, y: -4 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: -4 },
};
export const reducedAnimation = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};
export const reducedTransition: Transition = { duration: 0.1 };
