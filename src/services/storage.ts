import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { STORAGE_KEYS } from '../constants/storage';
import type { AnalysisHistoryItem, CVAnalysisResult } from '../types/analysis';

export async function getOpenAIApiKey(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(STORAGE_KEYS.OPENAI_API_KEY);
  } catch {
    return null;
  }
}

export async function setOpenAIApiKey(key: string): Promise<void> {
  if (key.trim()) {
    await SecureStore.setItemAsync(STORAGE_KEYS.OPENAI_API_KEY, key.trim());
  } else {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.OPENAI_API_KEY);
  }
}

export async function deleteOpenAIApiKey(): Promise<void> {
  await SecureStore.deleteItemAsync(STORAGE_KEYS.OPENAI_API_KEY);
}

export async function saveAnalysis(result: CVAnalysisResult): Promise<void> {
  const analyses = await getAllAnalyses();
  analyses[result.id] = result;
  await AsyncStorage.setItem(STORAGE_KEYS.ANALYSES, JSON.stringify(analyses));

  const historyItem: AnalysisHistoryItem = {
    id: result.id,
    fileName: result.fileName,
    analyzedAt: result.analyzedAt,
    atsScore: result.atsScore,
    detectedRole: result.detectedRole,
    source: result.source,
  };

  const history = await getHistory();
  const updatedHistory = [historyItem, ...history.filter((h) => h.id !== result.id)].slice(0, 50);
  await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updatedHistory));
}

export async function getAnalysis(id: string): Promise<CVAnalysisResult | null> {
  const analyses = await getAllAnalyses();
  return analyses[id] ?? null;
}

export async function getHistory(): Promise<AnalysisHistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    return raw ? (JSON.parse(raw) as AnalysisHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.multiRemove([STORAGE_KEYS.HISTORY, STORAGE_KEYS.ANALYSES]);
}

async function getAllAnalyses(): Promise<Record<string, CVAnalysisResult>> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.ANALYSES);
    return raw ? (JSON.parse(raw) as Record<string, CVAnalysisResult>) : {};
  } catch {
    return {};
  }
}
