'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGE_BY_CODE } from '@/lib/languages';

type TranslationStatus = 'idle' | 'translating' | 'ready' | 'partial' | 'error';
type LanguageContextValue = {
  language: string;
  setLanguage: (code: string) => void;
  status: TranslationStatus;
  progress: number;
  message: string;
  retryTranslation: () => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = 'campuspulse.language.v2';
const CACHE_KEY = 'campuspulse.translation-cache.v2';
const EXCLUDED_TEXT = 'input, textarea, script, style, noscript, code, pre, svg, [data-no-translate], [data-user-content], .analysis-body, .office-contact-links, .user-mini, .profile-pill, .user-note, .user-entered';
const EXCLUDED_ATTRIBUTES = 'script, style, noscript, code, pre, svg, [data-no-translate], [data-user-content], .analysis-body, .user-mini, .profile-pill, .user-note';

type AttributeSource = { source: string; applied?: string };
type TranslationTarget = { source: string; apply: (value: string) => void };

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState('en');
  const [status, setStatus] = useState<TranslationStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('Choose a language');
  const [refreshKey, setRefreshKey] = useState(0);
  const textSources = useRef(new Map<Text, string>());
  const textApplied = useRef(new WeakMap<Text, string>());
  const attrSources = useRef(new Map<Element, Map<string, AttributeSource>>());
  const cache = useRef<Record<string, string>>({});
  const activeRun = useRef(0);

  const setLanguage = useCallback((code: string) => {
    if (!LANGUAGE_BY_CODE[code]) return;
    try { window.localStorage.setItem(STORAGE_KEY, code); } catch {}
    setLanguageState(code);
  }, []);

  const retryTranslation = useCallback(() => {
    setStatus('idle');
    setMessage('Retrying translation…');
    setProgress(0);
    setRefreshKey((value) => value + 1);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && LANGUAGE_BY_CODE[saved]) setLanguageState(saved);
      const storedCache = window.localStorage.getItem(CACHE_KEY);
      if (storedCache) {
        const parsed = JSON.parse(storedCache);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) cache.current = parsed;
      }
    } catch {
      cache.current = {};
    }
  }, []);

  useEffect(() => {
    const info = LANGUAGE_BY_CODE[language] || LANGUAGE_BY_CODE.en;
    document.documentElement.lang = info.htmlLang || language;
    document.documentElement.dir = info.direction || 'ltr';
  }, [language]);

  useEffect(() => {
    const runId = ++activeRun.current;
    let observer: MutationObserver | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let working = false;
    let rerunRequested = false;
    let disposed = false;

    const restoreOriginals = () => {
      for (const [node, source] of textSources.current.entries()) {
        if (!node.isConnected) {
          textSources.current.delete(node);
          continue;
        }
        const applied = textApplied.current.get(node);
        if (applied && node.nodeValue === applied) {
          node.nodeValue = source;
          textApplied.current.delete(node);
        } else if (!applied && node.nodeValue !== source) {
          textSources.current.set(node, node.nodeValue || '');
        }
      }

      for (const [element, attrs] of attrSources.current.entries()) {
        if (!element.isConnected) {
          attrSources.current.delete(element);
          continue;
        }
        for (const [name, item] of attrs.entries()) {
          if (item.applied && element.getAttribute(name) === item.applied) {
            element.setAttribute(name, item.source);
            item.applied = undefined;
          }
        }
      }
    };

    const getTextTargets = (): TranslationTarget[] => {
      const targets: TranslationTarget[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let currentNode: Node | null;

      while ((currentNode = walker.nextNode())) {
        const node = currentNode as Text;
        const parent = node.parentElement;
        if (!parent || parent.closest(EXCLUDED_TEXT)) continue;

        const current = node.nodeValue || '';
        if (!current.trim()) continue;

        const previousApplied = textApplied.current.get(node);
        let source = textSources.current.get(node);

        if (!source) {
          source = current;
          textSources.current.set(node, source);
        } else if (previousApplied && current !== previousApplied) {
          source = current;
          textSources.current.set(node, source);
          textApplied.current.delete(node);
        } else if (!previousApplied && current !== source) {
          source = current;
          textSources.current.set(node, source);
        }

        if (previousApplied && current === previousApplied) continue;
        if (current.trim() !== source.trim()) continue;

        targets.push({
          source,
          apply: (translated) => {
            if (node.isConnected) {
              node.nodeValue = translated;
              textApplied.current.set(node, translated);
            }
          }
        });
      }
      return targets;
    };

    const getAttributeTargets = (): TranslationTarget[] => {
      const targets: TranslationTarget[] = [];
      const elements = document.body.querySelectorAll('[placeholder], [aria-label], [title]');

      elements.forEach((element) => {
        if (element.closest(EXCLUDED_ATTRIBUTES)) return;

        ['placeholder', 'aria-label', 'title'].forEach((name) => {
          const current = element.getAttribute(name);
          if (!current || !current.trim()) return;

          let values = attrSources.current.get(element);
          if (!values) {
            values = new Map<string, AttributeSource>();
            attrSources.current.set(element, values);
          }

          let item = values.get(name);
          if (!item) {
            item = { source: current };
            values.set(name, item);
          } else if (item.applied && current !== item.applied) {
            item.source = current;
            item.applied = undefined;
          } else if (!item.applied && current !== item.source) {
            item.source = current;
          }

          if (item.applied && current === item.applied) return;

          targets.push({
            source: item.source,
            apply: (translated) => {
              if (element.isConnected) {
                element.setAttribute(name, translated);
                item!.applied = translated;
              }
            }
          });
        });
      });
      return targets;
    };

    const saveCache = () => {
      try {
        const keys = Object.keys(cache.current);
        if (keys.length > 2400) {
          for (const key of keys.slice(0, keys.length - 2000)) delete cache.current[key];
        }
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(cache.current));
      } catch {
        // Translation must keep working when browser storage is unavailable.
      }
    };

    const scanAndTranslate = async () => {
      if (disposed || runId !== activeRun.current) return;
      if (working) {
        rerunRequested = true;
        return;
      }

      if (language === 'en') {
        restoreOriginals();
        setProgress(100);
        setStatus('ready');
        setMessage('English interface');
        return;
      }

      working = true;
      rerunRequested = false;
      setStatus('translating');
      setMessage('Translating the interface…');

      try {
        const targets = [...getTextTargets(), ...getAttributeTargets()];
        const unique = new Map<string, TranslationTarget[]>();

        targets.forEach((target) => {
          const key = language + '|' + target.source;
          const cached = cache.current[key];
          if (cached) {
            target.apply(cached);
            return;
          }
          const group = unique.get(target.source) || [];
          group.push(target);
          unique.set(target.source, group);
        });

        const entries = Array.from(unique.entries());
        let translatedCount = 0;
        let partial = false;

        if (entries.length === 0) {
          setProgress(100);
          setStatus('ready');
          setMessage('Language is up to date');
        } else {
          for (let index = 0; index < entries.length; index += 12) {
            if (disposed || runId !== activeRun.current) return;

            const batch = entries.slice(index, index + 12);
            const response = await fetch('/api/translate', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                targetLanguage: language,
                texts: batch.map(([source]) => source)
              }),
              cache: 'no-store'
            });

            const result = await response.json().catch(() => ({}));
            if (!response.ok) {
              throw new Error(result.error || 'The translation service did not return a translation.');
            }

            const values: string[] = Array.isArray(result.translations) ? result.translations : [];
            if (values.length !== batch.length) {
              throw new Error('The translation service returned an incomplete batch.');
            }

            batch.forEach(([source, group], batchIndex) => {
              const translated = String(values[batchIndex] || '');
              if (!translated.trim() || translated.trim() === source.trim()) {
                partial = true;
                return;
              }
              cache.current[language + '|' + source] = translated;
              group.forEach((target) => target.apply(translated));
              translatedCount += group.length;
            });

            if (result.partial) partial = true;
            setProgress(Math.round(Math.min(100, ((index + batch.length) / entries.length) * 100)));
            saveCache();
          }

          if (runId === activeRun.current) {
            setStatus(partial ? 'partial' : 'ready');
            setMessage(partial
              ? 'Some text stayed in English because the selected language pair is not fully available.'
              : 'Interface translated');
            setProgress(100);
          }
        }
      } catch (error) {
        if (runId === activeRun.current) {
          setStatus('error');
          setMessage(error instanceof Error ? error.message : 'Translation failed. Please retry.');
        }
      } finally {
        working = false;
        if (rerunRequested && !disposed && runId === activeRun.current) {
          rerunRequested = false;
          scheduleScan(180);
        }
      }
    };

    const scheduleScan = (delay = 180) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void scanAndTranslate(), delay);
    };

    if (language !== 'en') {
      restoreOriginals();
      observer = new MutationObserver(() => scheduleScan(220));
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['placeholder', 'aria-label', 'title']
      });
      void scanAndTranslate();
    } else {
      restoreOriginals();
      setProgress(100);
      setStatus('ready');
      setMessage('English interface');
    }

    return () => {
      disposed = true;
      activeRun.current++;
      if (timer) clearTimeout(timer);
      observer?.disconnect();
    };
  }, [language, refreshKey]);

  const value = useMemo(
    () => ({ language, setLanguage, status, progress, message, retryTranslation }),
    [language, setLanguage, status, progress, message, retryTranslation]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used inside LanguageProvider');
  return value;
}
