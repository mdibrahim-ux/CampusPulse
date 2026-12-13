import { NextRequest, NextResponse } from 'next/server';
import { LANGUAGE_BY_CODE } from '@/lib/languages';

export const runtime = 'nodejs';
export const maxDuration = 30;

type BhashiniPayload = {
  pipelineResponse?: Array<{
    taskType?: string;
    output?: Array<{ target?: string }>;
  }>;
  error?: string;
  message?: string;
};

type LibreLanguage = { code: string; targets?: string[] };
type LibrePayload = { translatedText?: string | string[]; error?: string };

const BHASHINI_ENDPOINT = 'https://dhruva-api.bhashini.gov.in/services/inference/pipeline';
const DEFAULT_BHASHINI_SERVICE = 'ai4bharat/indictrans-v2-all-gpu--t4';

const BHASHINI_LANGUAGE_CODES: Record<string, string> = {
  en: 'en',
  hi: 'hi',
  kn: 'kn',
  ta: 'ta',
  te: 'te',
  ml: 'ml',
  mr: 'mr',
  bn: 'bn',
  gu: 'gu',
  pa: 'pa',
  or: 'or',
  ur: 'ur',
  as: 'as',
  sa: 'sa',
  kok: 'gom',
  ks: 'ks',
  mai: 'mai',
  ne: 'ne',
  sd: 'sd',
  brx: 'brx',
  doi: 'doi',
  mni: 'mni',
  sat: 'sat'
};

function errorMessage(payload: unknown, fallback: string) {
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    for (const key of ['message', 'error', 'errorMessage', 'messageText']) {
      if (typeof record[key] === 'string' && record[key]) return record[key] as string;
    }
  }
  return fallback;
}

async function translateWithBhashini(texts: string[], language: string): Promise<string[]> {
  const apiKey = process.env.BHASHINI_INFERENCE_API_KEY?.trim();
  if (!apiKey) throw new Error('BHASHINI_INFERENCE_API_KEY is not configured.');

  const targetCode = BHASHINI_LANGUAGE_CODES[language];
  if (!targetCode) throw new Error('This language is not mapped to the IndicTrans2 API.');

  const serviceId = process.env.BHASHINI_SERVICE_ID?.trim() || DEFAULT_BHASHINI_SERVICE;
  const response = await fetch(BHASHINI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: apiKey
    },
    body: JSON.stringify({
      pipelineTasks: [{
        taskType: 'translation',
        config: {
          language: { sourceLanguage: 'en', targetLanguage: targetCode },
          serviceId
        }
      }],
      inputData: {
        input: texts.map((source) => ({ source }))
      }
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(22000)
  });

  const payload = await response.json().catch(() => ({})) as BhashiniPayload;
  if (!response.ok) {
    throw new Error(errorMessage(payload, 'BHASHINI returned HTTP ' + response.status + '.'));
  }

  const task = payload.pipelineResponse?.find((item) => item.taskType === 'translation') || payload.pipelineResponse?.[0];
  const output = task?.output || [];
  const translations = texts.map((_, index) => String(output[index]?.target || '').trim());

  if (translations.length !== texts.length || translations.some((value) => !value)) {
    throw new Error('IndicTrans2 returned an incomplete translation batch for this language pair.');
  }
  return translations;
}

function getConfiguredLibreTranslateUrl() {
  const raw = process.env.LIBRETRANSLATE_URL?.trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) return null;
    return url.toString().replace(/\/+$/, '');
  } catch {
    return null;
  }
}

async function translateWithLibreTranslate(texts: string[], language: string): Promise<string[]> {
  const baseUrl = getConfiguredLibreTranslateUrl();
  if (!baseUrl) throw new Error('No secondary LibreTranslate endpoint is configured.');

  const catalogueResponse = await fetch(baseUrl + '/languages', {
    cache: 'no-store',
    signal: AbortSignal.timeout(5000)
  });
  if (!catalogueResponse.ok) throw new Error('The secondary translation catalogue is unavailable.');

  const catalogue = await catalogueResponse.json() as LibreLanguage[];
  const english = catalogue.find((item) => item.code === 'en');
  if (!english?.targets?.includes(language)) {
    throw new Error('The secondary translation service does not support English to ' + language + '.');
  }

  const apiKey = process.env.LIBRETRANSLATE_API_KEY?.trim();
  const response = await fetch(baseUrl + '/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      q: texts,
      source: 'en',
      target: language,
      format: 'text',
      ...(apiKey ? { api_key: apiKey } : {})
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(12000)
  });

  const payload = await response.json().catch(() => ({})) as LibrePayload;
  if (!response.ok) throw new Error(payload.error || 'LibreTranslate returned HTTP ' + response.status + '.');

  const raw = payload.translatedText;
  const translations = Array.isArray(raw)
    ? raw.map((value) => String(value || '').trim())
    : typeof raw === 'string'
      ? [raw.trim()]
      : [];

  if (translations.length !== texts.length || translations.some((value) => !value)) {
    throw new Error('LibreTranslate returned an incomplete translation batch.');
  }
  return translations;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const targetLanguage = String(body.targetLanguage || '');
    const texts: string[] = Array.isArray(body.texts)
      ? body.texts.map((value: unknown) => String(value))
      : [];

    if (!LANGUAGE_BY_CODE[targetLanguage] || targetLanguage === 'en') {
      return NextResponse.json({ error: 'Choose a supported non-English language.' }, { status: 400 });
    }
    if (!texts.length || texts.length > 12 || texts.some((text) => !text.trim() || text.length > 1200)) {
      return NextResponse.json({
        error: 'Translation batches must contain 1–12 text items, each no longer than 1,200 characters.'
      }, { status: 400 });
    }

    const failures: string[] = [];

    if (process.env.BHASHINI_INFERENCE_API_KEY?.trim()) {
      try {
        const translations = await translateWithBhashini(texts, targetLanguage);
        return NextResponse.json({
          translations,
          targetLanguage,
          provider: 'IndicTrans2',
          partial: false
        });
      } catch (error) {
        failures.push(error instanceof Error ? error.message : 'IndicTrans2 is unavailable.');
      }
    } else {
      failures.push('The primary Indian-language translation key is not configured.');
    }

    if (process.env.LIBRETRANSLATE_URL?.trim()) {
      try {
        const translations = await translateWithLibreTranslate(texts, targetLanguage);
        return NextResponse.json({
          translations,
          targetLanguage,
          provider: 'LibreTranslate fallback',
          partial: false
        });
      } catch (error) {
        failures.push(error instanceof Error ? error.message : 'The fallback provider is unavailable.');
      }
    }

    const needsSetup = !process.env.BHASHINI_INFERENCE_API_KEY?.trim();
    const message = needsSetup
      ? 'The IndicTrans2 service is ready to connect, but its API key is missing. Add BHASHINI_INFERENCE_API_KEY in Vercel Project Settings → Environment Variables.'
      : 'Translation is temporarily unavailable for this language pair. ' + failures[0];

    return NextResponse.json({
      error: message,
      setupRequired: needsSetup
    }, { status: 503 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Translation failed. Please try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
