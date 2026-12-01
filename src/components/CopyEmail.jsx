import { useRef, useState } from 'react';
import { site } from '../content.js';
import { useLang } from '../i18n.jsx';
import { CheckIcon, CopyIcon } from './Icons.jsx';

export default function CopyEmail({ large = false }) {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);
  const textRef = useRef(null);

  const selectText = () => {
    const range = document.createRange();
    range.selectNodeContents(textRef.current);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  };

  const copy = () => {
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(site.email).then(done).catch(selectText);
    } else {
      selectText();
    }
  };

  return (
    <div className={`copy-email${large ? ' copy-email--large' : ''}`}>
      <span ref={textRef} className="copy-email-text selectable">{site.email}</span>
      <button type="button" className="btn btn-quiet" onClick={copy} aria-live="polite">
        {copied ? <CheckIcon /> : <CopyIcon />}
        {copied ? t('contact.copied') : t('contact.copy')}
      </button>
    </div>
  );
}
