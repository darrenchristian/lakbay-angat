import { createClient } from 'npm:@supabase/supabase-js@2.49.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function translateViaGemini(texts: string[], apiKey: string): Promise<string[] | null> {
  try {
    const prompt = [
      'Translate the following JSON array of English tourism strings for the Municipality of Angat, Bulacan, Philippines into natural, warm, respectful Filipino (Tagalog).',
      'Rules:',
      '- Preserve proper nouns, place names, barangays, church names, café names, and acronyms (e.g., Angat, Bulacan, Sta. Monica, Pugpog, Sierra Madre, Casa Flordeliza, Villarama, TESDA, Brgy. Sto. Cristo, Brgy. Sta. Cruz, Brgy. Marungko, Angateño).',
      '- Keep numbers, prices, and times intact.',
      '- Return ONLY a valid JSON array of strings with the exact same length and order as the input.',
      '',
      JSON.stringify(texts),
    ].join('\n');

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      }
    );

    if (!resp.ok) return null;
    const data = await resp.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;
    const parsed = JSON.parse(rawText);
    if (Array.isArray(parsed) && parsed.length === texts.length) {
      return parsed.map((item, idx) => String(item ?? texts[idx]));
    }
    return null;
  } catch {
    return null;
  }
}

async function translateSingleViaMyMemory(text: string): Promise<string | null> {
  const trimmed = text.trim();
  if (!trimmed) return '';
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      trimmed
    )}&langpair=en|tl`;
    const resp = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!resp.ok) return null;
    const data = await resp.json();
    const translated = String(data?.responseData?.translatedText ?? '').trim();
    if (!translated || translated.toUpperCase().includes('MYMEMORY WARNING')) {
      return null;
    }
    return translated;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const authHeader = req.headers.get('Authorization') ?? '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();

    if (!token || !supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Unauthorized translation request.' }, 401);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: userData, error: authErr } = await admin.auth.getUser(token);
    if (authErr || !userData?.user) {
      return jsonResponse({ error: 'Invalid staff session.' }, 401);
    }

    const { data: profile } = await admin
      .from('staff_profiles')
      .select('user_id')
      .eq('user_id', userData.user.id)
      .maybeSingle();

    if (!profile) {
      return jsonResponse({ error: 'Staff profile required.' }, 403);
    }

    const body = await req.json();
    const rawTexts: unknown[] = Array.isArray(body?.texts) ? body.texts : [];
    const texts = rawTexts.slice(0, 30).map((t) => String(t ?? ''));

    if (texts.length === 0) {
      return jsonResponse({ translations: [], provider: 'none' });
    }

    // 1. Prefer Gemini API when GEMINI_API_KEY is configured
    const geminiKey = Deno.env.get('GEMINI_API_KEY')?.trim() ?? '';
    if (geminiKey) {
      const geminiResult = await translateViaGemini(texts, geminiKey);
      if (geminiResult) {
        return jsonResponse({ translations: geminiResult, provider: 'gemini' });
      }
    }

    // 2. Automatic free translation fallback via MyMemory (en -> tl)
    let anyTranslated = false;
    const results = await Promise.all(
      texts.map(async (txt) => {
        if (!txt.trim()) return '';
        const out = await translateSingleViaMyMemory(txt);
        if (out) {
          anyTranslated = true;
          return out;
        }
        return txt;
      })
    );

    return jsonResponse({
      translations: results,
      provider: anyTranslated ? 'mymemory' : 'fallback',
    });
  } catch (err) {
    return jsonResponse(
      { error: err instanceof Error ? err.message : 'Translation failed.' },
      500
    );
  }
});
