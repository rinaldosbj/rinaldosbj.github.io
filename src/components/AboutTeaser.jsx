import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { about, asset } from '../content.js';
import { useLang } from '../i18n.jsx';

// Convite "Prazer, Rinaldo" da página inicial, que leva para o Sobre.
// Ele entra em cena quando chega na tela: a foto se revela de baixo para
// cima, o título sobe palavra por palavra, o texto aparece, as linhas dos
// dados se desenham uma a uma e o botão vem por último. Enquanto você rola,
// a foto se move devagar dentro da moldura (parallax), onde o navegador
// permite. Quem prefere menos movimento vê tudo parado, já no lugar.

export default function AboutTeaser() {
  const { t, tr } = useLang();
  const ref = useRef(null);
  const [state, setState] = useState('wait'); // 'wait' até entrar na tela, depois 'in'

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !('IntersectionObserver' in window)) {
      setState('in');
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState('in');
          io.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    // garantia: se por algum motivo o observador não disparar, o bloco aparece mesmo assim
    const failsafe = setTimeout(() => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) setState('in');
    }, 4000);
    return () => {
      io.disconnect();
      clearTimeout(failsafe);
    };
  }, []);

  const teaser = about.teaser;
  if (!teaser) return null;
  const words = (tr(teaser.title) || '').split(' ');
  const facts = teaser.facts || [];

  return (
    <section className="section" aria-labelledby="home-about">
      <div className="wrap about-teaser" ref={ref} data-reveal={state}>
        {about.photo && (
          <Link to="/about" className="about-teaser-photo" tabIndex={-1} aria-hidden="true">
            <span className="about-teaser-frame">
              <img src={asset(about.photo)} alt="" loading="lazy" decoding="async" />
            </span>
          </Link>
        )}
        <div className="about-teaser-copy">
          <h2 className="section-title about-teaser-title" id="home-about">
            {words.map((w, i) => (
              <Fragment key={`${w}-${i}`}>
                {i > 0 && ' '}
                <span className="word">
                  <span style={{ '--i': i }}>{w}</span>
                </span>
              </Fragment>
            ))}
          </h2>
          <p className="about-teaser-text">{tr(teaser.text)}</p>
          {facts.length > 0 && (
            <dl className="about-teaser-facts">
              {facts.map((f, i) => (
                <div key={tr(f.label)} style={{ '--i': i }}>
                  <dt>{tr(f.label)}</dt>
                  <dd>{tr(f.value)}</dd>
                </div>
              ))}
            </dl>
          )}
          <Link
            to="/about"
            className="btn btn-ghost about-teaser-cta"
            style={{ '--after': facts.length }}
          >
            {t('home.aboutCta')}
          </Link>
        </div>
      </div>
    </section>
  );
}
