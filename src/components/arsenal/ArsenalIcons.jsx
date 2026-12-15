import React from 'react';

/**
 * Razor-sharp vector icons for all 30 Continental Engineering Armory instruments and 10 Disciplines.
 * Strictly zero ChatGPT or Gemini brand marks. Zero remote CDN icon dependencies.
 */
export function ToolEmblemIcon({ icon, className = 'w-7 h-7' }) {
  switch (icon) {
    case 'python':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M15.8 4.4C11.5 4.4 11.8 6.3 11.8 6.3L11.8 9.2H16V10.1H9.6C9.6 10.1 6.4 9.7 6.4 14.6C6.4 19.5 9.2 19.2 9.2 19.2H11V16.4C11 16.4 10.9 13.6 13.8 13.6H18.4C18.4 13.6 20.9 13.6 20.9 11.2V6.9C20.9 6.9 21.3 4.4 15.8 4.4Z"
            fill="#4B8BBE"
          />
          <circle cx="13.7" cy="6.8" r="1.05" fill="#101216" />
          <path
            d="M16.2 27.6C20.5 27.6 20.2 25.7 20.2 25.7L20.2 22.8H16V21.9H22.4C22.4 21.9 25.6 22.3 25.6 17.4C25.6 12.5 22.8 12.8 22.8 12.8H21V15.6C21 15.6 21.1 18.4 18.2 18.4H13.6C13.6 18.4 11.1 18.4 11.1 20.8V25.1C11.1 25.1 10.7 27.6 16.2 27.6Z"
            fill="#E0B14A"
          />
          <circle cx="18.3" cy="25.2" r="1.05" fill="#101216" />
        </svg>
      );
    case 'github':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M16 4.4C9.5 4.4 4.3 9.7 4.3 16.2C4.3 21.4 7.7 25.8 12.3 27.3C12.9 27.4 13.1 27 13.1 26.7V24.6C9.8 25.3 9.1 23.2 9.1 23.2C8.6 21.8 7.8 21.5 7.8 21.5C6.7 20.7 7.9 20.7 7.9 20.7C9.1 20.8 9.7 22 9.7 22C10.8 23.8 12.5 23.3 13.2 23C13.3 22.2 13.6 21.7 14 21.4C11.4 21.1 8.7 20.1 8.7 15.6C8.7 14.3 9.2 13.3 9.9 12.5C9.8 12.2 9.4 10.9 10 9.2C10 9.2 11 8.9 13.2 10.4C14.1 10.1 15.1 10 16 10C16.9 10 17.9 10.1 18.8 10.4C21 8.9 22 9.2 22 9.2C22.6 10.9 22.2 12.2 22.1 12.5C22.8 13.3 23.3 14.3 23.3 15.6C23.3 20.1 20.6 21.1 18 21.4C18.5 21.8 18.9 22.6 18.9 23.8V26.7C18.9 27 19.1 27.4 19.7 27.3C24.3 25.8 27.7 21.4 27.7 16.2C27.7 9.7 22.5 4.4 16 4.4Z"
            fill="#EFEAE2"
          />
        </svg>
      );
    case 'unreal':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="12" stroke="#E8E1D6" strokeWidth="1.5" />
          <path
            d="M11.6 10.2V18.8C11.6 21.4 13.4 23 15.8 23C17.4 23 18.6 22.2 19.4 21V22.8H22.2L20.8 20.9V10.5C20.8 9.8 21.4 9.2 22 9.1C20.1 8.8 18.3 9.7 18.3 11.7V18.8C18.3 19.9 17.5 20.7 16.4 20.7C15.3 20.7 14.5 19.9 14.5 18.7V10.8C14.5 9.9 13.6 9.3 12.6 9.3C12.1 9.3 11.6 9.6 11.6 10.2Z"
            fill="#F4F0E8"
          />
        </svg>
      );
    case 'codex':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="4.5" y="5.5" width="23" height="21" rx="2.5" stroke="#D1A66E" strokeWidth="1.45" fill="#13161E" />
          <path d="M9.5 11.5L13.2 15.2L9.5 18.9" stroke="#F0E9DF" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.8 18.9H21.2" stroke="#DF2238" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="22.8" cy="11.2" r="2.1" stroke="#D1A66E" strokeWidth="1.35" />
        </svg>
      );
    case 'mcp':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <polygon points="16,4.5 26,10.2 26,21.8 16,27.5 6,21.8 6,10.2" stroke="#D1A266" strokeWidth="1.6" fill="#141318" />
          <circle cx="11.2" cy="14" r="2.2" fill="#DF2238" />
          <circle cx="20.8" cy="14" r="2.2" fill="#E6DED3" />
          <circle cx="16" cy="21.4" r="2.2" fill="#D1A266" />
          <path d="M11.2 14H20.8M11.2 14L16 21.4L20.8 14" stroke="#B89B75" strokeWidth="1.3" />
        </svg>
      );
    case 'uipath':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="5" y="5" width="22" height="22" rx="3" stroke="#FA6E32" strokeWidth="1.8" fill="#1B1310" />
          <path d="M11 11.2V17.4C11 19.6 12.6 21 14.8 21C17 21 18.6 19.6 18.6 17.4V11.2M21.4 14.5V21" stroke="#F87E45" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="21.4" cy="11" r="1.2" fill="#F87E45" />
        </svg>
      );
    case 'git':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M27.2 14.8L17.2 4.8C16.5 4.1 15.5 4.1 14.8 4.8L12.4 7.2L15.4 10.2C16.1 10 16.9 10.2 17.5 10.7C18 11.3 18.2 12.1 18 12.8L20.9 15.7C21.6 15.5 22.4 15.6 23 16.2C23.9 17.1 23.9 18.5 23 19.4C22.1 20.3 20.7 20.3 19.8 19.4C19.2 18.8 19.1 17.9 19.3 17.2L16.6 14.5V21.5C16.8 21.6 17 21.8 17.2 22C18.1 22.9 18.1 24.3 17.2 25.2C16.3 26.1 14.9 26.1 14 25.2C13.1 24.3 13.1 22.9 14 22C14.3 21.7 14.6 21.5 14.9 21.4V14.3C14.6 14.2 14.3 14 14 13.7C13.4 13.1 13.2 12.2 13.5 11.5L10.5 8.5L4.8 14.2C4.1 14.9 4.1 16 4.8 16.7L14.8 26.7C15.5 27.4 16.5 27.4 17.2 26.7L27.2 16.7C27.9 16 27.9 15.5 27.2 14.8Z" fill="#E86246" />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4" width="24" height="24" rx="2" fill="#E6C245" />
          <path d="M13 21.4C13 23.2 11.9 24.2 10.1 24.2C8.9 24.2 8.1 23.6 7.7 22.8L9.5 21.8C9.7 22.3 10 22.6 10.5 22.6C11 22.6 11.3 22.3 11.3 21.4V14.6H13V21.4ZM19.8 24.2C17.9 24.2 16.5 23.4 15.8 22L17.5 21C18 21.9 18.7 22.5 19.8 22.5C20.8 22.5 21.4 22 21.4 21.3C21.4 20.5 20.7 20.2 19.6 19.7L18.9 19.4C17.1 18.6 15.9 17.7 15.9 15.8C15.9 14.1 17.3 12.9 19.3 12.9C20.8 12.9 22 13.5 22.7 14.8L21 15.9C20.6 15.1 20 14.8 19.3 14.8C18.5 14.8 18 15.3 18 15.8C18 16.5 18.5 16.8 19.7 17.4L20.4 17.7C22.5 18.6 23.6 19.5 23.6 21.4C23.6 23.3 22.1 24.2 19.8 24.2Z" fill="#141414" />
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="4" width="24" height="24" rx="2" fill="#3178C6" />
          <path d="M12.2 14.8H8.6V13H17.8V14.8H14.2V24H12.2V14.8ZM22.4 24.2C20.5 24.2 19.1 23.4 18.5 22.1L20.1 21C20.6 21.9 21.3 22.4 22.3 22.4C23.3 22.4 23.9 21.9 23.9 21.3C23.9 20.5 23.2 20.2 22.1 19.7L21.5 19.4C19.7 18.7 18.6 17.8 18.6 15.9C18.6 14.2 20 13 22 13C23.4 13 24.6 13.6 25.3 14.9L23.7 15.9C23.2 15.2 22.7 14.8 21.9 14.8C21.1 14.8 20.6 15.3 20.6 15.9C20.6 16.5 21.1 16.8 22.2 17.3L22.9 17.6C24.9 18.5 26 19.4 26 21.3C26 23.2 24.5 24.2 22.4 24.2Z" fill="#F4F6F9" />
        </svg>
      );
    case 'cpp':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <polygon points="16,3.6 26.8,9.8 26.8,22.2 16,28.4 5.2,22.2 5.2,9.8" stroke="#659AD2" strokeWidth="1.7" fill="#182230" />
          <path d="M16.2 11.2C13.4 11.2 11.2 13.3 11.2 16C11.2 18.7 13.4 20.8 16.2 20.8C18 20.8 19.5 19.9 20.3 18.4" stroke="#E8EDF4" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M19.8 15.8H24.2M22 13.6V18" stroke="#99C2EE" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'nodejs':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <polygon points="16,4 26.4,10 26.4,22 16,28 5.6,22 5.6,10" stroke="#76B856" strokeWidth="1.8" fill="#141C14" />
          <path d="M13 19.6V12.4L19 19.6V12.4" stroke="#94D86E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'react':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="2.2" fill="#61DAFB" />
          <ellipse cx="16" cy="16" rx="11.2" ry="4.4" stroke="#61DAFB" strokeWidth="1.4" />
          <ellipse cx="16" cy="16" rx="11.2" ry="4.4" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(60 16 16)" />
          <ellipse cx="16" cy="16" rx="11.2" ry="4.4" stroke="#61DAFB" strokeWidth="1.4" transform="rotate(120 16 16)" />
        </svg>
      );
    case 'nextjs':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="11.5" stroke="#DFDCD6" strokeWidth="1.5" fill="#111216" />
          <path d="M11.6 21V11L22 24.4M20.4 11V17.4" stroke="#F5F3EE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'tailwind':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M16 9.5C13.3 9.5 11.7 10.8 11 13.5C12 12.1 13.1 11.6 14.4 11.9C15.1 12.1 15.7 12.6 16.2 13.2C17.2 14.2 18.3 15.3 20.6 15.3C23.3 15.3 24.9 14 25.6 11.3C24.6 12.7 23.5 13.2 22.2 12.9C21.5 12.7 20.9 12.2 20.4 11.6C19.4 10.6 18.3 9.5 16 9.5ZM10.4 16.5C7.7 16.5 6.1 17.8 5.4 20.5C6.4 19.1 7.5 18.6 8.8 18.9C9.5 19.1 10.1 19.6 10.6 20.2C11.6 21.2 12.7 22.3 15 22.3C17.7 22.3 19.3 21 20 18.3C19 19.7 17.9 20.2 16.6 19.9C15.9 19.7 15.3 19.2 14.8 18.6C13.8 17.6 12.7 16.5 10.4 16.5Z" fill="#38BDF8" />
        </svg>
      );
    case 'fastapi':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="11.5" fill="#0F8B78" />
          <path d="M17.2 8.5L11.5 17.2H16.1L14.8 23.5L20.5 14.8H15.9L17.2 8.5Z" fill="#F2F7F6" />
        </svg>
      );
    case 'flutter':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M18.2 5L7.6 15.6L10.9 18.9L24.8 5H18.2Z" fill="#54C5F8" />
          <path d="M18.2 14.8L12.6 20.4L15.9 23.7L24.8 14.8H18.2Z" fill="#29B6F6" />
          <path d="M15.9 23.7L18.4 26.2H25L19.2 20.4L15.9 23.7Z" fill="#0277BD" />
        </svg>
      );
    case 'vite':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M27.2 7.4L16.5 26.5C16.2 27.1 15.4 27.1 15.1 26.5L4.8 7.4C4.4 6.7 5 5.9 5.8 6L15.9 7.8C16 7.8 16.2 7.8 16.3 7.8L26.2 6C27 5.9 27.6 6.7 27.2 7.4Z" stroke="#64B5F6" strokeWidth="1.5" fill="#1b2234" />
          <path d="M19.8 5.2L13.1 14.4H16.7L15 22.6L21.8 12.6H17.8L19.8 5.2Z" fill="#FFD34E" />
        </svg>
      );
    case 'blender':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="18.2" cy="17.6" r="7.2" stroke="#EA7600" strokeWidth="2" />
          <circle cx="18.2" cy="17.6" r="2.6" fill="#4B8BBE" />
          <path d="M8 15.2L15.6 11.4M10.4 20.6L14.2 17.4M14 7.6L21.5 11.8" stroke="#EA7600" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'figma':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="9.5" y="4.8" width="6.5" height="7" rx="3.2" fill="#F24E1E" />
          <rect x="16" y="4.8" width="6.5" height="7" rx="3.2" fill="#FF7262" />
          <rect x="9.5" y="11.8" width="6.5" height="7" rx="3.2" fill="#A259FF" />
          <circle cx="19.25" cy="15.3" r="3.4" fill="#1ABCFE" />
          <path d="M9.5 22.3C9.5 20.4 11 18.8 13 18.8H16V22.3C16 24.2 14.5 25.8 12.7 25.8C10.9 25.8 9.5 24.2 9.5 22.3Z" fill="#0ACF83" />
        </svg>
      );
    case 'threejs':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <polygon points="7.5,24.8 11.2,7.2 26,18.2" stroke="#E5E1D8" strokeWidth="1.6" strokeLinejoin="round" />
          <polygon points="11.4,16 15.8,11.6 19.6,17.2" stroke="#C9A26B" strokeWidth="1.2" />
        </svg>
      );
    case 'sqlite':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <ellipse cx="16" cy="8.5" rx="9" ry="3.2" stroke="#5EB1E5" strokeWidth="1.6" fill="#131E29" />
          <path d="M7 8.5V22.5C7 24.3 11 25.7 16 25.7C21 25.7 25 24.3 25 22.5V8.5M7 15.5C7 17.3 11 18.7 16 18.7C21 18.7 25 17.3 25 15.5" stroke="#5EB1E5" strokeWidth="1.5" />
        </svg>
      );
    case 'firebase':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M8 23.6L11.2 6.8L15.4 14.8L8 23.6Z" fill="#FFA000" />
          <path d="M8 23.6L19.8 10.6L23.8 23.6L16 27.6L8 23.6Z" fill="#FFCA28" />
        </svg>
      );
    case 'chroma':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="13.5" cy="14" r="6.2" stroke="#F0A545" strokeWidth="1.8" />
          <circle cx="18.8" cy="18" r="6.2" stroke="#5EA9EB" strokeWidth="1.8" />
        </svg>
      );
    case 'docker':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M5 17.4H24.2C24.2 17.4 26.8 15.2 26.4 13C25.2 13.8 24.4 13.6 24.4 13.6C24.4 13.6 23.8 17.4 21 17.4M5 17.4C5 22.2 8.8 25.4 15.2 25.4C21.8 25.4 25.4 21.8 26.2 17.4" stroke="#4CA8EC" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="8.2" y="13" width="3.2" height="2.8" fill="#4CA8EC" />
          <rect x="12.2" y="13" width="3.2" height="2.8" fill="#4CA8EC" />
          <rect x="16.2" y="13" width="3.2" height="2.8" fill="#4CA8EC" />
          <rect x="12.2" y="9.4" width="3.2" height="2.8" fill="#4CA8EC" />
        </svg>
      );
    case 'actions':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="11" cy="16" r="5" stroke="#53A3EA" strokeWidth="1.7" />
          <polygon points="9.8,13.6 13.5,16 9.8,18.4" fill="#53A3EA" />
          <path d="M16.2 16H22M22 10.4L24.8 16L22 21.6" stroke="#C7BEB0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="24.8" cy="10.4" r="2" fill="#E6DED3" />
          <circle cx="24.8" cy="21.6" r="2" fill="#DF2238" />
        </svg>
      );
    case 'render':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M7 24.5H15.5V16.8C15.5 12.2 19 8.5 23.8 8.5H25V16H22.2C19.6 16 18 17.6 18 20.2V24.5" stroke="#E5E1D8" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="11.2" cy="11.4" r="3.4" fill="#E5E1D8" />
        </svg>
      );
    case 'terminal':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="4.5" y="6.5" width="23" height="19" rx="2" stroke="#B7A99A" strokeWidth="1.5" fill="#101318" />
          <path d="M9.5 12.5L13.5 16L9.5 19.5M15.5 19.5H21.5" stroke="#DFC08E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'postman':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="11" fill="#E96D36" />
          <path d="M11 19L19.5 10.5M19.5 10.5L22.5 13.5L14 22L11 19Z" stroke="#181210" strokeWidth="1.6" fill="#FAF6F0" />
        </svg>
      );
    case 'notion':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M6.8 8.2L20.8 7.1L25.4 9.6V23.8L10.4 25.2L6.8 22.8V8.2Z" fill="#ECEAE4" stroke="#A8A196" strokeWidth="1" />
          <path d="M11.8 12.6V21.2M11.8 12.6L19.4 20.6V12" stroke="#141416" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="6" y="6" width="20" height="20" stroke="#C9A776" strokeWidth="1.5" />
        </svg>
      );
  }
}

/** Architectural antique-silver qualification insignias for Bay 06 Engineering Disciplines. */
export function SkillEmblemInsignia({ icon, className = 'w-7 h-7' }) {
  switch (icon) {
    case 'arch':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <path d="M14 4L23 22H5L14 4Z" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="14" cy="15.5" r="3" stroke="#DF2238" strokeWidth="1.3" />
        </svg>
      );
    case 'frontend':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="5" width="20" height="18" stroke="currentColor" strokeWidth="1.4" />
          <line x1="4" y1="10" x2="24" y2="10" stroke="currentColor" strokeWidth="1.2" />
          <line x1="11" y1="10" x2="11" y2="23" stroke="#DF2238" strokeWidth="1.3" />
        </svg>
      );
    case 'backend':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <rect x="5" y="5" width="18" height="5" stroke="currentColor" strokeWidth="1.3" />
          <rect x="5" y="12" width="18" height="5" stroke="currentColor" strokeWidth="1.3" />
          <rect x="5" y="19" width="18" height="5" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="20" cy="14.5" r="1.2" fill="#DF2238" />
        </svg>
      );
    case 'ai':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <polygon points="14,3 23,8.5 23,19.5 14,25 5,19.5 5,8.5" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="14" cy="14" r="3.4" stroke="#DF2238" strokeWidth="1.4" />
        </svg>
      );
    case 'automation':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="5" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="18.5" cy="18.5" r="4" stroke="currentColor" strokeWidth="1.3" />
          <path d="M14.5 14.5L16 16" stroke="#DF2238" strokeWidth="1.6" />
        </svg>
      );
    case 'realtime3d':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <polygon points="14,4 23,9.2 23,19.6 14,24.8 5,19.6 5,9.2" stroke="currentColor" strokeWidth="1.4" />
          <path d="M14 14.4V24.8M14 14.4L23 9.2M14 14.4L5 9.2" stroke="#DF2238" strokeWidth="1.2" />
        </svg>
      );
    case 'protocol':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <circle cx="7" cy="14" r="2.8" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="21" cy="14" r="2.8" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10 14H18M14 9V19" stroke="#DF2238" strokeWidth="1.4" />
        </svg>
      );
    case 'testing':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <path d="M14 4L22 7.5V14.5C22 19.6 18.6 22.8 14 24.5C9.4 22.8 6 19.6 6 14.5V7.5L14 4Z" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10.5 14.2L13 16.8L17.8 11.4" stroke="#DF2238" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'database':
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <ellipse cx="14" cy="7.5" rx="8" ry="3" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6 7.5V20.5C6 22.2 9.6 23.5 14 23.5C18.4 23.5 22 22.2 22 20.5V7.5" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6 14C6 15.7 9.6 17 14 17C18.4 17 22 15.7 22 14" stroke="#DF2238" strokeWidth="1.3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 28 28" className={className} fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="9" stroke="currentColor" strokeWidth="1.3" strokeDasharray="3 2" />
          <circle cx="14" cy="14" r="3.2" stroke="#DF2238" strokeWidth="1.4" />
        </svg>
      );
  }
}
