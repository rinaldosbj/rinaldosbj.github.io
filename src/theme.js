import { useEffect, useState } from 'react';

const ORDER = ['system', 'light', 'dark'];

function read() {
  try {
    const v = window.localStorage.getItem('theme');
    return ORDER.includes(v) ? v : 'system';
  } catch {
    return 'system';
  }
}

// "system" segue o sistema operacional; "light"/"dark" fixam o tema.
export function useTheme() {
  const [theme, setTheme] = useState(read);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
    try { window.localStorage.setItem('theme', theme); } catch { /* sem armazenamento */ }
  }, [theme]);

  const cycle = () => setTheme((t) => ORDER[(ORDER.indexOf(t) + 1) % ORDER.length]);
  return { theme, cycle };
}
