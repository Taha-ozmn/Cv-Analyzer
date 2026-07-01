import type { CVAnalysisResult } from '../types/analysis';

const SYSTEM_PROMPT = `Sen profesyonel bir kariyer danışmanı ve ATS uzmanısın. Verilen CV metnini analiz et ve SADECE geçerli JSON döndür. Türkçe yanıt ver.

JSON şeması:
{
  "atsScore": number (0-100),
  "atsDetails": { "format": number, "keywords": number, "structure": number, "readability": number },
  "atsIssues": string[],
  "atsRecommendations": string[],
  "missingSkills": [{ "skill": string, "importance": "high"|"medium"|"low", "reason": string }],
  "salaryEstimate": {
    "currency": "TRY",
    "min": number,
    "max": number,
    "median": number,
    "region": "Türkiye",
    "confidence": "low"|"medium"|"high",
    "factors": string[]
  },
  "strengths": string[],
  "weaknesses": string[],
  "summary": string,
  "detectedRole": string,
  "detectedExperience": string
}`;

export async function analyzeWithOpenAI(
  text: string,
  fileName: string,
  id: string,
  apiKey: string,
): Promise<CVAnalysisResult> {
  const truncatedText = text.slice(0, 12000);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `CV dosyası: ${fileName}\n\nCV metni:\n${truncatedText || '(Metin çıkarılamadı - dosya adına ve genel yapıya göre tahmini analiz yap)'}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`OpenAI API hatası (${response.status}): ${errorBody.slice(0, 200)}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('OpenAI yanıtı boş döndü');
  }

  const parsed = JSON.parse(content);

  return {
    id,
    fileName,
    analyzedAt: new Date().toISOString(),
    atsScore: parsed.atsScore ?? 0,
    atsDetails: parsed.atsDetails ?? { format: 0, keywords: 0, structure: 0, readability: 0 },
    atsIssues: parsed.atsIssues ?? [],
    atsRecommendations: parsed.atsRecommendations ?? [],
    missingSkills: parsed.missingSkills ?? [],
    salaryEstimate: parsed.salaryEstimate ?? {
      currency: 'TRY',
      min: 0,
      max: 0,
      median: 0,
      region: 'Türkiye',
      confidence: 'low',
      factors: [],
    },
    strengths: parsed.strengths ?? [],
    weaknesses: parsed.weaknesses ?? [],
    summary: parsed.summary ?? '',
    detectedRole: parsed.detectedRole,
    detectedExperience: parsed.detectedExperience,
    source: 'openai',
  };
}
