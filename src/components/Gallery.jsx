import { useEffect, useRef, useState } from 'react';
import { asset } from '../content.js';
import { useLang } from '../i18n.jsx';

const isVideo = (src) => /\.(mp4|webm)$/i.test(src || '');

// Vídeo curto em loop, sem som, que toca sozinho quando aparece na tela
// (como um GIF). Para quem prefere menos movimento, fica parado com controles.
function LoopVideo({ item, onRatio }) {
  const { tr } = useLang();
  const ref = useRef(null);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReduce(true);
      return undefined;
    }
    if (!('IntersectionObserver' in window)) {
      v.play().catch(() => {});
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()),
      { threshold: 0.35 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={asset(item.src)}
      poster={item.poster ? asset(item.poster) : undefined}
      muted
      loop
      playsInline
      preload="metadata"
      controls={reduce}
      aria-label={tr(item.alt)}
      onLoadedMetadata={(e) => {
        const v = e.currentTarget;
        if (v.videoWidth) onRatio(v.videoWidth / v.videoHeight);
      }}
    />
  );
}

function Moment({ item, ratio, onRatio }) {
  const { tr } = useLang();
  return (
    <figure className="moment" style={{ '--r': ratio }}>
      {isVideo(item.src) ? (
        <LoopVideo item={item} onRatio={onRatio} />
      ) : (
        <img
          src={asset(item.src)}
          alt={tr(item.alt)}
          loading="lazy"
          decoding="async"
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth) onRatio(img.naturalWidth / img.naturalHeight);
          }}
        />
      )}
      {item.caption && <figcaption>{tr(item.caption)}</figcaption>}
    </figure>
  );
}

// Divide as fotos em fileiras, na ordem, para cada fileira ficar perto da
// altura alvo: fotos verticais dividem a fileira com mais fotos, e prints
// largos ganham mais espaço.
function partition(ratios, width, target) {
  const n = ratios.length;
  const total = ratios.reduce((a, b) => a + b, 0);
  const k = Math.min(n, Math.max(1, Math.round((total * target) / Math.max(width, 1))));
  const goal = total / k;
  const pre = [0];
  ratios.forEach((r, i) => pre.push(pre[i] + r));
  const cost = (i, j) => (pre[j] - pre[i] - goal) ** 2;
  const dp = Array.from({ length: k + 1 }, () => Array(n + 1).fill(Infinity));
  const cut = Array.from({ length: k + 1 }, () => Array(n + 1).fill(0));
  dp[0][0] = 0;
  for (let j = 1; j <= k; j++) {
    for (let i = j; i <= n; i++) {
      for (let p = j - 1; p < i; p++) {
        const c = dp[j - 1][p] + cost(p, i);
        if (c < dp[j][i]) {
          dp[j][i] = c;
          cut[j][i] = p;
        }
      }
    }
  }
  const rows = [];
  let i = n;
  for (let j = k; j >= 1; j--) {
    const p = cut[j][i];
    rows.unshift([...Array(i - p).keys()].map((x) => x + p));
    i = p;
  }
  return rows;
}

export default function Gallery({ items, targetHeight = 300 }) {
  const list = (items || []).filter((g) => g.src);
  const ref = useRef(null);
  const [width, setWidth] = useState(1100);
  const [ratios, setRatios] = useState({});

  useEffect(() => {
    const el = ref.current;
    if (!el || !('ResizeObserver' in window)) return undefined;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!list.length) return null;
  const rs = list.map((m) => ratios[m.src] || 1.5);
  const rows = partition(rs, width, targetHeight);
  const setRatio = (src) => (r) => setRatios((prev) => (Math.abs((prev[src] || 0) - r) < 0.01 ? prev : { ...prev, [src]: r }));

  return (
    <div className="moments" ref={ref}>
      {rows.map((row, i) => (
        <div className="moments-row" key={i}>
          {row.map((idx) => (
            <Moment key={list[idx].src} item={list[idx]} ratio={rs[idx]} onRatio={setRatio(list[idx].src)} />
          ))}
        </div>
      ))}
    </div>
  );
}
