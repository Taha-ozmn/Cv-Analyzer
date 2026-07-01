import { analyzeWithMock } from './mockAnalyzer';
import { analyzeWithOpenAI } from './openaiAnalyzer';
import { extractTextFromPdf, generateAnalysisId } from './pdfExtractor';
import { getOpenAIApiKey, saveAnalysis } from './storage';
import type { CVAnalysisResult } from '../types/analysis';

export interface AnalyzeOptions {
  uri: string;
  fileName: string;
  forceMock?: boolean;
}

export async function analyzeCV(options: AnalyzeOptions): Promise<CVAnalysisResult> {
  const { uri, fileName, forceMock = false } = options;
  const id = generateAnalysisId();
  const text = await extractTextFromPdf(uri);

  if (!forceMock) {
    const apiKey = await getOpenAIApiKey();
    if (apiKey) {
      try {
        const result = await analyzeWithOpenAI(text, fileName, id, apiKey);
        await saveAnalysis(result);
        return result;
      } catch {
        // Fall back to mock on API failure
      }
    }
  }

  const result = analyzeWithMock(text, fileName, id);
  await saveAnalysis(result);
  return result;
}
