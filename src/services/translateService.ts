import { isSupabaseConfigured, supabase } from '@/lib/supabase';

export interface TranslationResult {
  translations: string[];
  provider: 'gemini' | 'mymemory' | 'fallback' | 'none';
}

async function translateSingleClientFallback(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return '';
  try {
    const resp = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=en|tl`,
      { headers: { Accept: 'application/json' } }
    );
    if (!resp.ok) return trimmed;
    const data = await resp.json();
    const out = String(data?.responseData?.translatedText ?? '').trim();
    if (!out || out.toUpperCase().includes('MYMEMORY WARNING')) return trimmed;
    return out;
  } catch {
    return trimmed;
  }
}

/**
 * Batch-translate English strings to natural Filipino via the `translate-content`
 * Supabase Edge Function (Gemini API when GEMINI_API_KEY is configured, else MyMemory).
 */
export async function autoTranslateBatchToFilipino(texts: string[]): Promise<TranslationResult> {
  if (!texts.length || texts.every((t) => !t.trim())) {
    return { translations: texts, provider: 'none' };
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.functions.invoke('translate-content', {
        body: { texts },
      });
      if (!error && Array.isArray(data?.translations) && data.translations.length === texts.length) {
        return {
          translations: data.translations.map((item: unknown, i: number) =>
            String(item ?? texts[i])
          ),
          provider: (data.provider as TranslationResult['provider']) ?? 'mymemory',
        };
      }
      if (error) {
        console.warn('Edge Function translate-content failed, using direct fallback:', error.message);
      }
    } catch (err) {
      console.warn('Edge Function translate-content unreachable, using fallback:', err);
    }
  }

  const results = await Promise.all(texts.map((t) => translateSingleClientFallback(t)));
  const changed = results.some((r, idx) => r.trim() !== texts[idx].trim());
  return {
    translations: results,
    provider: changed ? 'mymemory' : 'fallback',
  };
}

export async function autoTranslateToFilipino(text: string): Promise<{ text: string; provider: TranslationResult['provider'] }> {
  const res = await autoTranslateBatchToFilipino([text]);
  return { text: res.translations[0] ?? text, provider: res.provider };
}
