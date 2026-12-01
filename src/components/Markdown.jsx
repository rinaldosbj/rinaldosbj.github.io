import { useEffect, useMemo, useRef } from 'react';
import { marked } from 'marked';
import { asset } from '../content.js';

marked.setOptions({ gfm: true, breaks: false });

// Renderiza o texto dos posts (Markdown) com o estilo do site.
export default function Markdown({ source }) {
  const ref = useRef(null);
  const html = useMemo(() => marked.parse(source || ''), [source]);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.querySelectorAll('a[href]').forEach((a) => {
      if (/^https?:/.test(a.getAttribute('href'))) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    });
    root.querySelectorAll('img[src^="/"]').forEach((img) => {
      img.src = asset(img.getAttribute('src'));
      img.loading = 'lazy';
    });
    // Vídeos curtos em loop (no lugar de GIFs): <video src="/images/posts/x.mp4" poster="..."></video>
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.querySelectorAll('video').forEach((v) => {
      ['src', 'poster'].forEach((attr) => {
        const val = v.getAttribute(attr);
        if (val?.startsWith('/')) v.setAttribute(attr, asset(val));
      });
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.preload = 'metadata';
      if (still) {
        v.controls = true;
        v.removeAttribute('autoplay');
      } else {
        v.play().catch(() => { v.controls = true; });
      }
    });
  }, [html]);

  return <div ref={ref} className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
