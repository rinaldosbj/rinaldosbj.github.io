import { useEffect, useRef } from 'react';

// Inclina o painel seguindo o cursor, com física de mola (como uma câmera
// suavizada em jogo). Desligado em telas de toque e com "reduzir movimento".
export default function TiltPanel({ children, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduce || !fine) return undefined;

    const zone = el.closest('[data-tilt-zone]') || el;
    let target = { x: 0, y: 0 };
    let pos = { x: 0, y: 0 };
    let vel = { x: 0, y: 0 };
    let raf = 0;
    const clamp = (v) => Math.max(-0.6, Math.min(0.6, v));

    const step = () => {
      const k = 0.07;
      const damp = 0.8;
      vel.x = (vel.x + (target.x - pos.x) * k) * damp;
      vel.y = (vel.y + (target.y - pos.y) * k) * damp;
      pos.x += vel.x;
      pos.y += vel.y;
      el.style.setProperty('--ry', `${(pos.x * 9).toFixed(3)}deg`);
      el.style.setProperty('--rx', `${(-pos.y * 7).toFixed(3)}deg`);
      el.style.setProperty('--gx', `${((pos.x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${((pos.y + 0.5) * 100).toFixed(1)}%`);
      const moving = Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) + Math.abs(vel.x) + Math.abs(vel.y);
      raf = moving > 0.0005 ? requestAnimationFrame(step) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      target = { x: clamp((e.clientX - r.left) / r.width - 0.5), y: clamp((e.clientY - r.top) / r.height - 0.5) };
      el.dataset.active = 'true';
      kick();
    };
    const onLeave = () => {
      target = { x: 0, y: 0 };
      el.dataset.active = 'false';
      kick();
    };

    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerleave', onLeave);
    return () => {
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={`tilt ${className}`}>
      {children}
    </div>
  );
}
