import { useEffect, useRef, useState } from 'react';
import { useLang } from '../i18n.jsx';

// Link para as recomendações completas no LinkedIn.
const SOURCE = 'https://www.linkedin.com/in/rinaldosbj/details/recommendations/';

// Trechos de recomendações de colegas. O texto aparece no idioma da página;
// quando é uma tradução, uma linha pequena avisa o idioma original.
// Quando cada depoimento chega na tela, o texto é "digitado" com um cursor,
// e o nome de quem escreveu aparece no fim. O texto completo fica no lugar
// desde o começo (só invisível), então nada pula enquanto ele é digitado, e
// leitores de tela recebem tudo de uma vez.

const TYPE_TIME = 3200; // ms para digitar um depoimento inteiro, sem contar as pausas
const MAX_TIME = 4200; // ms no máximo, com as pausas

// Momento (em ms) em que cada letra aparece: um ritmo de digitação com
// pequenas variações e pausas curtas depois de vírgulas e pontos.
function schedule(text) {
  const base = TYPE_TIME / Math.max(text.length, 1);
  const times = [];
  let t = 0;
  for (let i = 0; i < text.length; i++) {
    t += base * (0.55 + Math.random() * 0.9);
    times.push(t);
    const c = text[i];
    if (c === ',' || c === ';' || c === ':') t += 90;
    else if (c === '.' || c === '!' || c === '?') t += 200;
  }
  const k = t > MAX_TIME ? MAX_TIME / t : 1;
  return times.map((x) => x * k);
}

function TypedQuote({ text, delay = 0, onDone }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(null); // null = esperando chegar na tela
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const typedOnce = useRef(false);

  useEffect(() => {
    const el = ref.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // já digitado antes (por exemplo, ao trocar o idioma): mostra o texto novo inteiro
    if (!el || still || typedOnce.current || !('IntersectionObserver' in window)) {
      typedOnce.current = true;
      setShown(text.length);
      doneRef.current?.();
      return undefined;
    }
    let raf = 0;
    let timer = 0;
    const times = schedule(text);
    const start = () => {
      let t0 = null;
      const step = (now) => {
        if (t0 === null) t0 = now;
        const elapsed = now - t0;
        let n = 0;
        while (n < times.length && times[n] <= elapsed) n++;
        setShown(n);
        if (n < text.length) raf = requestAnimationFrame(step);
        else {
          typedOnce.current = true;
          doneRef.current?.();
        }
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          timer = setTimeout(start, delay);
        }
      },
      { threshold: 0.3, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(el);
    // garantia: se o depoimento está na tela e nada aconteceu, o texto aparece inteiro
    const failsafe = setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        setShown((n) => (n === null ? text.length : n));
      }
    }, delay + MAX_TIME + 4000);
    return () => {
      io.disconnect();
      clearTimeout(timer);
      clearTimeout(failsafe);
      cancelAnimationFrame(raf);
    };
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  const n = shown ?? 0;
  const typing = n < text.length;
  return (
    <p ref={ref} className={typing ? 'is-typing' : 'is-typed'}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        <span>{text.slice(0, n)}</span>
        {shown !== null && <span className={`type-caret${typing ? '' : ' is-done'}`} />}
        <span className="type-rest">{text.slice(n)}</span>
      </span>
    </p>
  );
}
// Um depoimento: o texto é digitado e o nome de quem escreveu aparece no fim.
function Testimonial({ item: x, delay }) {
  const { lang, t, tr } = useLang();
  const [done, setDone] = useState(false);
  const translated = x.lang && x.lang !== lang;
  return (
    <figure className="testimonial" data-typed={done ? 'done' : 'typing'}>
      <blockquote lang={translated ? lang : x.lang}>
        <TypedQuote text={tr(x.quote)} delay={delay} onDone={() => setDone(true)} />
      </blockquote>
      <figcaption>
        <strong className="testimonial-name">{x.name}</strong>
        <span className="testimonial-role">{tr(x.role)}</span>
        <span className="testimonial-context">{tr(x.context)}</span>
        {translated && (
          <span className="testimonial-note">
            {t(x.lang === 'en' ? 'testimonials.fromEn' : 'testimonials.fromPt')}
          </span>
        )}
      </figcaption>
    </figure>
  );
}

export default function Testimonials({ items, showSource = true }) {
  const { t } = useLang();
  if (!items?.length) return null;
  return (
    <>
      <div className="testimonials">
        {items.map((x, i) => (
          // lado a lado, o segundo começa um pouco depois do primeiro
          <Testimonial key={x.id} item={x} delay={(i % 2) * 450} />
        ))}
      </div>
      {showSource && (
        <p className="testimonials-source">
          <a href={SOURCE} target="_blank" rel="noopener noreferrer" className="text-link">
            {t('testimonials.source')}
          </a>
        </p>
      )}
    </>
  );
}
