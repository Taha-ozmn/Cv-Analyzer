export type AnalysisSource = 'mock' | 'openai';

export type SkillImportance = 'high' | 'medium' | 'low';

export type SalaryConfidence = 'low' | 'medium' | 'high';

export interface ATSDetails {
  format: number;
  keywords: number;
  structure: number;
  readability: number;
}

export interface MissingSkill {
  skill: string;
  importance: SkillImportance;
  reason: string;
}

export interface SalaryEstimate {
  currency: string;
  min: number;
  max: number;
  median: number;
  region: string;
  confidence: SalaryConfidence;
  factors: string[];
}

export interface CVAnalysisResult {
  id: string;
  fileName: string;
  analyzedAt: string;
  atsScore: number;
  atsDetails: ATSDetails;
  atsIssues: string[];
  atsRecommendations: string[];
  missingSkills: MissingSkill[];
  salaryEstimate: SalaryEstimate;
  strengths: string[];
  weaknesses: string[];
  summary: string;
  detectedRole?: string;
  detectedExperience?: string;
  source: AnalysisSource;
}

export interface AnalysisHistoryItem {
  id: string;
  fileName: string;
  analyzedAt: string;
  atsScore: number;
  detectedRole?: string;
  source: AnalysisSource;
}
