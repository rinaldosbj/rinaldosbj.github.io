import { useState } from 'react';
import { site, SHOW_DRAFTS } from '../content.js';
import { useLang } from '../i18n.jsx';

// Com "contact.formEndpoint" preenchido (ex.: Formspree), as mensagens chegam
// no seu e-mail. Sem ele, o botão abre o app de e-mail do visitante.
export default function ContactForm() {
  const { t } = useLang();
  const endpoint = site.contact?.formEndpoint?.trim();
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('_gotcha')) return; // robôs preenchem o campo escondido

    if (!endpoint) {
      const company = data.get('company') ? `\n${data.get('company')}` : '';
      const body = `${data.get('message')}\n\n${data.get('name')}${company}\n${data.get('email')}`;
      const href = `mailto:${site.email}?subject=${encodeURIComponent(t('form.subject'))}&body=${encodeURIComponent(body)}`;
      window.location.href = href;
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="form-done" role="status">
        <p>{t('form.sent')}</p>
        <button type="button" className="btn btn-quiet" onClick={() => setStatus('idle')}>
          {t('form.sendAnother')}
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate={false}>
      <div className="field-row">
        <label className="field" htmlFor="cf-name">
          <span>{t('form.name')}</span>
          <input id="cf-name" name="name" type="text" autoComplete="name" required />
        </label>
        <label className="field" htmlFor="cf-email">
          <span>{t('form.email')}</span>
          <input id="cf-email" name="email" type="email" autoComplete="email" required />
        </label>
      </div>
      <label className="field" htmlFor="cf-company">
        <span>{t('form.company')}</span>
        <input id="cf-company" name="company" type="text" autoComplete="organization" />
      </label>
      <label className="field" htmlFor="cf-message">
        <span>{t('form.message')}</span>
        <textarea id="cf-message" name="message" rows={6} required />
      </label>
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="honeypot" aria-hidden="true" />
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
          {status === 'sending' ? t('form.sending') : endpoint ? t('form.send') : t('form.mailto')}
        </button>
        {!endpoint && <p className="form-note">{t('form.mailtoNote')}</p>}
      </div>
      {status === 'error' && <p className="form-error" role="alert">{t('form.error')}</p>}
      {!endpoint && SHOW_DRAFTS && <p className="dev-hint">{t('form.devHint')}</p>}
    </form>
  );
}
