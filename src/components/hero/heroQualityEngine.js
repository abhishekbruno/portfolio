/**
 * Adaptive Quality Engine for the Continental — Midnight Aftermath live wallpaper.
 * Supports: 'ultra' | 'balanced' | 'eco' | 'static'
 */

export const HERO_QUALITY_TIERS = ['ultra', 'balanced', 'eco', 'static'];
export const HERO_QUALITY_STORAGE_KEY = 'continental-hero-quality';

export const HERO_QUALITY_CONFIG = {
  ultra: {
    id: 'ultra',
    label: 'ULTRA',
    videoSrc: '/homepage-environment/hero_midnight_ultra.webm',
    posterDesktop: '/homepage-environment/hero_midnight_static.webp',
    posterMobile: '/homepage-environment/hero_midnight_static_mobile.webp',
    dustCount: 44,
    enableParallax: true,
    enableVideo: true,
    enableSync: true,
    description: '1080p animated UE environment, full dust & medallion sync',
  },
  balanced: {
    id: 'balanced',
    label: 'BALANCED',
    videoSrc: '/homepage-environment/hero_midnight_balanced.webm',
    posterDesktop: '/homepage-environment/hero_midnight_static.webp',
    posterMobile: '/homepage-environment/hero_midnight_static_mobile.webp',
    dustCount: 22,
    enableParallax: true,
    enableVideo: true,
    enableSync: true,
    description: '720p optimized UE environment, balanced particles & sync',
  },
  eco: {
    id: 'eco',
    label: 'ECO',
    videoSrc: '/homepage-environment/hero_midnight_eco.webm',
    posterDesktop: '/homepage-environment/hero_midnight_static.webp',
    posterMobile: '/homepage-environment/hero_midnight_static_mobile.webp',
    dustCount: 0,
    enableParallax: false,
    enableVideo: true,
    enableSync: false,
    description: '540p low-bandwidth UE loop, minimal browser effects',
  },
  static: {
    id: 'static',
    label: 'STATIC',
    videoSrc: null,
    posterDesktop: '/homepage-environment/hero_midnight_static.webp',
    posterMobile: '/homepage-environment/hero_midnight_static_mobile.webp',
    dustCount: 0,
    enableParallax: false,
    enableVideo: false,
    enableSync: false,
    description: 'High-resolution UE still frame, zero continuous animation',
  },
};

export function readStoredHeroQuality() {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(HERO_QUALITY_STORAGE_KEY);
    return val && HERO_QUALITY_TIERS.includes(val) ? val : null;
  } catch {
    return null;
  }
}

export function writeStoredHeroQuality(tier) {
  if (typeof window === 'undefined') return;
  try {
    if (HERO_QUALITY_TIERS.includes(tier)) {
      window.localStorage.setItem(HERO_QUALITY_STORAGE_KEY, tier);
    }
  } catch {
    // Ignore storage restrictions
  }
}

export function detectRecommendedHeroQuality() {
  if (typeof window === 'undefined') return 'balanced';
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return 'static';
    }
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn?.saveData) return 'eco';
    const eff = String(conn?.effectiveType || '').toLowerCase();
    if (eff === 'slow-2g' || eff === '2g') return 'static';
    if (eff === '3g') return 'eco';

    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    const width = window.innerWidth || 1280;

    if (width < 768) return cores >= 6 && mem >= 4 ? 'balanced' : 'eco';
    if (cores >= 8 && mem >= 8 && width >= 1280) return 'ultra';
    if (cores >= 4 && mem >= 4) return 'balanced';
    return 'eco';
  } catch {
    return 'balanced';
  }
}

export function resolveInitialHeroQuality() {
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return 'static';
  }
  return readStoredHeroQuality() || detectRecommendedHeroQuality();
}

export function nextHeroQualityTier(currentTier) {
  const idx = HERO_QUALITY_TIERS.indexOf(currentTier);
  return HERO_QUALITY_TIERS[(idx + 1) % HERO_QUALITY_TIERS.length];
}
