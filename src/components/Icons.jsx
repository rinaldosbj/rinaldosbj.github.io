const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

export const SunIcon = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" /></svg>
);
export const MoonIcon = (p) => (
  <svg {...base} {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></svg>
);
export const AutoIcon = (p) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" stroke="none" /></svg>
);
export const MenuIcon = (p) => (
  <svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const CloseIcon = (p) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const ExternalIcon = (p) => (
  <svg {...base} width={14} height={14} {...p}><path d="M8 16 16 8M9 8h7v7" /></svg>
);
export const CopyIcon = (p) => (
  <svg {...base} width={16} height={16} {...p}><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5" /></svg>
);
export const CheckIcon = (p) => (
  <svg {...base} width={16} height={16} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const DownloadIcon = (p) => (
  <svg {...base} width={16} height={16} {...p}><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" /></svg>
);
export const BackIcon = (p) => (
  <svg {...base} width={16} height={16} {...p}><path d="M15 6l-6 6 6 6" /></svg>
);
export const HomeIcon = (p) => (
  <svg {...base} {...p}><path d="M4 10.5 12 4l8 6.5" /><path d="M6 9v10.5h12V9" /><path d="M10 19.5v-5h4v5" /></svg>
);
export const PauseIcon = (p) => (
  <svg {...base} width={16} height={16} {...p}><path d="M8.5 5.5v13M15.5 5.5v13" /></svg>
);
export const PlayIcon = (p) => (
  <svg {...base} width={16} height={16} {...p}><path d="M8 5.5v13l10.5-6.5z" /></svg>
);
