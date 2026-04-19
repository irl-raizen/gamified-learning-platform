// src/utils/animationUtils.js
// Animation utilities and timing configurations

export const ANIMATION_TIMINGS = {
  FAST: '0.2s',
  NORMAL: '0.3s',
  SLOW: '0.5s',
  VERY_SLOW: '0.8s',
};

export const STAGGER_DELAYS = {
  NONE: 0,
  SLIGHT: 0.05,
  NORMAL: 0.1,
  MEDIUM: 0.15,
  LARGE: 0.2,
};

// Generate staggered animation delay for arrays
export const getStaggerDelay = (index, delayUnit = STAGGER_DELAYS.NORMAL) => {
  return `${index * delayUnit}s`;
};

// Common animation classes
export const ANIMATION_CLASSES = {
  FADE_IN: 'animate-fade-in',
  SLIDE_IN: 'animate-slide-in',
  BOUNCE: 'animate-bounce-soft',
  PULSE: 'animate-pulse-soft',
  HOVER_LIFT: 'hover-lift',
  TRANSITION_SMOOTH: 'transition-smooth',
  SCALE_ON_HOVER: 'hover:scale-105 transition-transform',
};

// Create inline style for animations with delay
export const createAnimationStyle = (animationName, delay = 0) => ({
  animation: `${animationName} 0.5s ease-out forwards`,
  animationDelay: `${delay}s`,
  opacity: 0,
});

// Generate className for staggered fade-in
export const getStaggeredFadeInClass = (index, delayUnit = STAGGER_DELAYS.NORMAL) => {
  return `animate-fade-in`;
};

export default {
  ANIMATION_TIMINGS,
  STAGGER_DELAYS,
  getStaggerDelay,
  ANIMATION_CLASSES,
  createAnimationStyle,
  getStaggeredFadeInClass,
};
