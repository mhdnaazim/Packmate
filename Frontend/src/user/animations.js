import { theme } from './theme';

/**
 * Framer Motion variants for user area pages.
 */
export const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
};

export const pageTransition = { type: 'tween', duration: 0.35, ease: 'easeOut' };

export const staggerContainer = {
  animate: {
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

export const staggerItem = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

export const cardHover = {
  rest: { scale: 1, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  hover: {
    scale: 1.01,
    boxShadow: `0 12px 28px rgba(16, 185, 129, 0.18)`,
    transition: { duration: 0.2 },
  },
};

export const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 },
};

export const primaryButtonSx = {
  bgcolor: theme.primary,
  color: 'white',
  '&:hover': { bgcolor: theme.primaryDark },
};

export const outlineButtonSx = {
  borderColor: theme.primary,
  color: theme.primary,
  '&:hover': { borderColor: theme.primaryDark, bgcolor: theme.primaryLight },
};
