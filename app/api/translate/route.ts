import { NextRequest, NextResponse } from 'next/server';
import { LANGUAGE_BY_CODE } from '@/lib/languages';
import { createAnalysis } from '@/lib/openai-response';

export const runtime = 'nodejs';
export const maxDuration = 60;

type LibreLanguage = { code: string; targets?: string[] };
type LibreResponse = { translatedText?: string | string[]; error?: string };
type MemoryResponse = {
  responseStatus?: number;
  responseData?: { translatedText?: string };
  matches?: Array<{ translation?: string; quality?: number }>;
};

const DEFAULT_LIBRETRANSLATE_URL = 'https://translate.argosopentech.com';
const MIRROR_URLS = [
  'https://translate.argosopentech.com',
  'https://libretranslate.de'
];

function getLibreEndpoints() {
  const configured = (process.env.LIBRETRANSLATE_URL || DEFAULT_LIBRETRANSLATE_URL).trim();
  let primary = '';
  try {
    const url = new URL(configured);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.protocol === 'https:' || (url.protocol === 'http:' && local)) {
      primary = url.toString();
      while (primary.endsWith('/')) primary = primary.slice(0, -1);
    }
  } catch {
    // Ignore invalid custom value and try the public mirrors.
  }
  return [...new Set([primary, ...MIRROR_URLS].filter(Boolean))];
}

async function translateWithLibreTranslate(texts: string[], targetLanguage: string): Promise<string[]> {
  let lastError = 'No available LibreTranslate instance supports this language pair.';

  for (const baseUrl of getLibreEndpoints()) {
    try {
      const languagesResponse = await fetch(baseUrl + '/languages', {
        cache: 'no-store',
        signal: AbortSignal.timeout(7000)
      });
      if (!languagesResponse.ok) throw new Error('Language catalogue unavailable.');
      const languages = await languagesResponse.json() as LibreLanguage[];
      const english = languages.find((item) => item.code === 'en');
      const pairSupported = !!english && (
        english.targets?.includes(targetLanguage) ||
        languages.some((item) => item.code === targetLanguage)
      );
      if (!pairSupported) {
        lastError = 'LibreTranslate does not list English to ' + targetLanguage + '.';
        continue;
      }

      const apiKey = process.env.LIBRETRANSLATE_API_KEY?.trim();
      const response = await fetch(baseUrl + '/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          q: texts,
          source: 'en',
          target: targetLanguage,
          format: 'text',
          ...(apiKey ? { api_key: apiKey } : {})
        }),
        cache: 'no-store',
        signal: AbortSignal.timeout(25000)
      });
      const payload = await response.json().catch(() => ({})) as LibreResponse;
      if (!response.ok) throw new Error(payload.error || 'LibreTranslate returned HTTP ' + response.status + '.');

      const raw = payload.translatedText;
      const translations = Array.isArray(raw) ? raw.map((value) => String(value || '')) : typeof raw === 'string' ? [raw] : [];
      if (translations.length !== texts.length || translations.some((value) => !value.trim())) {
        throw new Error('LibreTranslate returned an incomplete batch.');
      }
      return translations;
    } catch (error) {
      lastError = error instanceof Error ? error.message : 'LibreTranslate is unavailable.';
    }
  }

  throw new Error(lastError);
}

function splitText(text: string, maxLength = 430): string[] {
  if (text.length <= maxLength) return [text];
  const tokens = text.split(' ');
  const chunks: string[] = [];
  let current = '';
  for (const token of tokens) {
    if (current.length + token.length > maxLength && current.trim()) {
      chunks.push(current.trim());
      current = '';
    }
    current += token;
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function translateMemorySegment(text: string, languageCode: string): Promise<string | null> {
  const params = new URLSearchParams({
    q: text,
    langpair: 'en|' + languageCode,
    mt: '1'
  });
  const response = await fetch('https://api.mymemory.translated.net/get?' + params.toString(), {
    cache: 'no-store',
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) return null;
  const payload = await response.json().catch(() => ({})) as MemoryResponse;
  const translated = payload.responseData?.translatedText?.trim();
  if (payload.responseStatus !== 200 || !translated || translated.toLowerCase() === text.trim().toLowerCase()) return null;
  return translated;
}

async function translateWithMyMemory(texts: string[], targetLanguage: string): Promise<{ translations: string[]; partial: boolean }> {
  const languageCode = LANGUAGE_BY_CODE[targetLanguage]?.memoryCode;
  if (!languageCode) throw new Error('No MyMemory language code is configured.');

  const translations: string[] = [];
  let partial = false;

  // MyMemory expects short segments; a small concurrency window limits load.
  for (let index = 0; index < texts.length; index += 3) {
    const group = texts.slice(index, index + 3);
    const translatedGroup = await Promise.all(group.map(async (text) => {
      const chunks = splitText(text);
      const translatedChunks: string[] = [];
      for (const chunk of chunks) {
        try {
          const translated = await translateMemorySegment(chunk, languageCode);
          if (!translated) {
            translatedChunks.push(chunk);
            partial = true;
          } else {
            translatedChunks.push(translated);
          }
        } catch {
          translatedChunks.push(chunk);
          partial = true;
        }
      }
      return translatedChunks.join(' ');
    }));
    translations.push(...translatedGroup);
  }

  if (translations.every((value, index) => value.trim() === texts[index].trim())) {
    throw new Error('No usable translations were returned for this language pair.');
  }
  return { translations, partial };
}

type PipelineTaskConfig = {
  language?: { sourceLanguage?: string; targetLanguage?: string };
  serviceId?: string;
  modelId?: string;
};
type PipelineConfigurationResponse = {
  pipelineResponseConfig?: Array<{ taskType?: string; config?: PipelineTaskConfig | PipelineTaskConfig[] }>;
  pipelineInferenceAPIEndPoint?: {
    callbackUrl?: string;
    inferenceApiKey?: { name?: string; value?: string };
  };
};
type TranslationResponse = {
  pipelineResponse?: Array<{ output?: Array<{ target?: string }> }>;
};
type PipelineConfig = {
  serviceId: string;
  modelId?: string;
  callbackUrl: string;
  authHeader: string;
  authValue: string;
};

const configCache = new Map<string, PipelineConfig>();

async function getPipelineConfig(targetLanguage: string): Promise<PipelineConfig> {
  const cached = configCache.get(targetLanguage);
  if (cached) return cached;

  const userId = process.env.BHASHINI_USER_ID;
  const apiKey = process.env.BHASHINI_ULCA_API_KEY;
  if (!userId || !apiKey) throw new Error("BHASHINI credentials are not configured.");

  const pipelineId = process.env.BHASHINI_PIPELINE_ID || "64392f96daac500b55c543cd";
  const response = await fetch("https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsPipeline", {
    method: "POST",
    headers: { "Content-Type": "application/json", "userID": userId, "ulcaApiKey": apiKey },
    body: JSON.stringify({
      pipelineTasks: [{ taskType: "translation", config: { language: { sourceLanguage: "en", targetLanguage } } }],
      pipelineRequestConfig: { pipelineId }
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15000)
  });

  if (!response.ok) throw new Error("BHASHINI pipeline configuration failed.");
  const data = await response.json() as PipelineConfigurationResponse;
  const task = (data.pipelineResponseConfig || []).find((item) => item.taskType === "translation");
  const rawConfig = task?.config;
  const configs: PipelineTaskConfig[] = Array.isArray(rawConfig) ? rawConfig : rawConfig ? [rawConfig] : [];
  const selected = configs.find((item) => item.language?.sourceLanguage === "en" && item.language?.targetLanguage === targetLanguage) || configs[0];
  const endpoint = data.pipelineInferenceAPIEndPoint;

  if (!selected?.serviceId || !endpoint?.callbackUrl || !endpoint.inferenceApiKey?.name || !endpoint.inferenceApiKey.value) {
    throw new Error("BHASHINI does not expose a model for this language pair.");
  }

  const config: PipelineConfig = {
    serviceId: selected.serviceId,
    modelId: selected.modelId,
    callbackUrl: endpoint.callbackUrl,
    authHeader: endpoint.inferenceApiKey.name,
    authValue: endpoint.inferenceApiKey.value
  };
  configCache.set(targetLanguage, config);
  return config;
}

async function translateWithBhashini(texts: string[], targetLanguage: string): Promise<string[]> {
  const config = await getPipelineConfig(targetLanguage);
  const response = await fetch(config.callbackUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", [config.authHeader]: config.authValue },
    body: JSON.stringify({
      pipelineTasks: [{
        taskType: "translation",
        config: {
          language: { sourceLanguage: "en", targetLanguage },
          serviceId: config.serviceId,
          ...(config.modelId ? { modelId: config.modelId } : {})
        }
      }],
      inputData: { input: texts.map((source) => ({ source })) }
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error("BHASHINI translation request failed.");
  const data = await response.json() as TranslationResponse;
  const output = data.pipelineResponse?.[0]?.output || [];
  const translations = texts.map((_, index) => String(output[index]?.target || ""));
  if (translations.some((value) => !value)) throw new Error("BHASHINI returned an incomplete translation batch.");
  return translations;
}


async function translateWithOpenAI(texts: string[], targetLanguage: string): Promise<string[]> {
  const language = LANGUAGE_BY_CODE[targetLanguage]?.label || targetLanguage;
  const prompt = [
    'Translate the following interface strings from English into ' + language + '.',
    'Return ONLY a valid JSON object with a translations array.',
    'The array must contain exactly ' + texts.length + ' strings in the original order.',
    'Preserve placeholders, numbers, URLs, dates, punctuation, and official scheme names.',
    'Use clear, natural wording suitable for students in India.',
    'Strings:',
    JSON.stringify(texts)
  ].join('\n');

  const output = await createAnalysis([{ role: 'user', content: [{ type: 'input_text', text: prompt }] }]);
  const cleaned = output.trim().replace('```json', '').replace('```', '').trim();
  const parsed = JSON.parse(cleaned) as { translations?: unknown };
  if (!Array.isArray(parsed.translations) || parsed.translations.length !== texts.length) {
    throw new Error('OpenAI returned an incomplete translation batch.');
  }
  return parsed.translations.map((value) => String(value || ''));
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const targetLanguage = String(body.targetLanguage || '');
    const texts: string[] = Array.isArray(body.texts) ? body.texts.map((value: unknown) => String(value)) : [];

    if (!LANGUAGE_BY_CODE[targetLanguage] || targetLanguage === 'en') {
      return NextResponse.json({ error: 'Choose a supported non-English language.' }, { status: 400 });
    }
    if (!texts.length || texts.length > 12 || texts.some((text) => !text.trim() || text.length > 1200)) {
      return NextResponse.json({ error: 'Translation batches must contain 1–12 text items, each no longer than 1,200 characters.' }, { status: 400 });
    }

    try {
      const translations = await translateWithLibreTranslate(texts, targetLanguage);
      return NextResponse.json({ translations, targetLanguage, provider: 'LibreTranslate', partial: false });
    } catch {
      // Continue to the keyless fallback; this is important for Indian languages
      // that are not currently in the public Argos model catalogue.
    }

    if (process.env.BHASHINI_USER_ID && process.env.BHASHINI_ULCA_API_KEY) {
      try {
        const translations = await translateWithBhashini(texts, targetLanguage);
        return NextResponse.json({ translations, targetLanguage, provider: 'BHASHINI', partial: false });
      } catch {
        // Continue to the keyless fallback.
      }
    }

    try {
      const result = await translateWithMyMemory(texts, targetLanguage);
      return NextResponse.json({
        translations: result.translations,
        targetLanguage,
        provider: 'MyMemory',
        partial: result.partial
      });
    } catch {
      // Continue to OpenAI when configured.
    }


    if (process.env.OPENAI_API_KEY) {
      const translations = await translateWithOpenAI(texts, targetLanguage);
      return NextResponse.json({ translations, targetLanguage, provider: 'OpenAI', partial: false });
    }

    return NextResponse.json({
      error: 'No usable translation was returned. This may be a provider outage, an unsupported language pair, or the daily public translation quota.'
    }, { status: 502 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Translation failed. Please try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
