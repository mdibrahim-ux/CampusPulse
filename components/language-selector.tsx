'use client';

import { AlertCircle, Check, Globe2, LoaderCircle, RefreshCw } from 'lucide-react';
import { APP_LANGUAGES } from '@/lib/languages';
import { useLanguage } from '@/components/language-provider';

export function LanguageSelector() {
  const { language, setLanguage, status, message, progress, retryTranslation } = useLanguage();

  const label = status === 'translating'
    ? 'Translating ' + progress + '%'
    : status === 'error'
      ? (message.includes('API key is missing') ? 'Setup needed' : 'Translation unavailable')
      : status === 'partial'
        ? 'Partially translated'
        : status === 'ready'
          ? (language === 'en' ? 'English' : 'Translated')
          : 'Choose language';

  return <div className="language-control" data-no-translate>
    <span className="language-control-icon"><Globe2 size={17} aria-hidden="true" /></span>
    <label className="language-select-wrap">
      <span className="language-select-label">LANGUAGE</span>
      <select
        aria-label="Website language"
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        title="Website language"
      >
        {APP_LANGUAGES.map((item) => <option key={item.code} value={item.code}>{item.nativeName}</option>)}
      </select>
    </label>
    <span className={'language-state ' + status} title={message} aria-live="polite">
      {status === 'translating' && <LoaderCircle size={14} className="language-spinner" />}
      {status === 'error' && <button type="button" onClick={retryTranslation} aria-label="Retry translation" title="Retry translation"><RefreshCw size={13} /></button>}
      {status === 'partial' && <AlertCircle size={14} />}
      {status === 'ready' && <Check size={14} />}
    </span>
    <span className="language-state-label" title={message}>{label}</span>
  </div>;
}
