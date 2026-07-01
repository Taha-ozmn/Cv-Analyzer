import type { CVAnalysisResult } from '../types/analysis';

const TECH_SKILLS = [
  'JavaScript', 'TypeScript', 'React', 'React Native', 'Node.js', 'Python',
  'Java', 'SQL', 'AWS', 'Docker', 'Kubernetes', 'Git', 'Agile', 'Scrum',
  'CI/CD', 'REST API', 'GraphQL', 'MongoDB', 'PostgreSQL', 'Figma',
  'Machine Learning', 'Data Analysis', 'Excel', 'Power BI', 'Tableau',
  'Project Management', 'Leadership', 'Communication', 'Problem Solving',
];

const ROLE_KEYWORDS: Record<string, string[]> = {
  'Yazılım Geliştirici': ['developer', 'engineer', 'yazılım', 'software', 'frontend', 'backend', 'full stack', 'fullstack'],
  'Veri Analisti': ['data analyst', 'veri analist', 'analytics', 'bi', 'power bi', 'tableau'],
  'Ürün Yöneticisi': ['product manager', 'ürün yönetic', 'product owner', 'pm'],
  'Tasarımcı': ['designer', 'ui', 'ux', 'tasarım', 'figma'],
  'Pazarlama Uzmanı': ['marketing', 'pazarlama', 'seo', 'digital', 'growth'],
  'İnsan Kaynakları': ['hr', 'insan kaynak', 'recruitment', 'talent'],
  'Finans Uzmanı': ['finance', 'finans', 'accounting', 'muhasebe', 'cfa'],
};

function detectRole(text: string): string {
  const lower = text.toLowerCase();
  for (const [role, keywords] of Object.entries(ROLE_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return role;
    }
  }
  return 'Genel Profesyonel';
}

function detectExperience(text: string): string {
  const yearMatch = text.match(/(\d+)\+?\s*(?:yıl|year|years)/i);
  if (yearMatch) {
    return `${yearMatch[1]} yıl`;
  }

  const seniorityMatch = text.match(/\b(senior|lead|principal|junior|mid|entry)\b/i);
  if (seniorityMatch) {
    const map: Record<string, string> = {
      senior: 'Kıdemli',
      lead: 'Lider',
      principal: 'Principal',
      junior: 'Junior',
      mid: 'Orta seviye',
      entry: 'Giriş seviyesi',
    };
    return map[seniorityMatch[1].toLowerCase()] ?? seniorityMatch[1];
  }

  return 'Belirsiz';
}

function findPresentSkills(text: string): string[] {
  const lower = text.toLowerCase();
  return TECH_SKILLS.filter((skill) => lower.includes(skill.toLowerCase()));
}

function findMissingSkills(text: string, role: string): CVAnalysisResult['missingSkills'] {
  const present = findPresentSkills(text);
  const roleSkillMap: Record<string, string[]> = {
    'Yazılım Geliştirici': ['TypeScript', 'React', 'Git', 'CI/CD', 'Docker', 'AWS', 'SQL'],
    'Veri Analisti': ['SQL', 'Python', 'Excel', 'Power BI', 'Tableau', 'Data Analysis'],
    'Ürün Yöneticisi': ['Agile', 'Scrum', 'Figma', 'Communication', 'Project Management'],
    'Tasarımcı': ['Figma', 'Communication', 'Problem Solving'],
    'Pazarlama Uzmanı': ['SEO', 'Data Analysis', 'Communication'],
    'İnsan Kaynakları': ['Communication', 'Leadership', 'Excel'],
    'Finans Uzmanı': ['Excel', 'Data Analysis', 'Communication'],
    'Genel Profesyonel': ['Communication', 'Problem Solving', 'Excel', 'Project Management'],
  };

  const expected = roleSkillMap[role] ?? roleSkillMap['Genel Profesyonel'];
  const missing = expected.filter(
    (skill) => !present.some((p) => p.toLowerCase() === skill.toLowerCase()),
  );

  return missing.slice(0, 5).map((skill, index) => ({
    skill,
    importance: index < 2 ? 'high' : index < 4 ? 'medium' : 'low',
    reason: `${role} pozisyonlarında sıkça aranan bir beceri`,
  }));
}

function calculateATSScore(text: string): { score: number; details: CVAnalysisResult['atsDetails']; issues: string[]; recommendations: string[] } {
  const lower = text.toLowerCase();
  const wordCount = text.split(/\s+/).filter(Boolean).length;

  let format = 70;
  let keywords = 50;
  let structure = 65;
  let readability = 60;
  const issues: string[] = [];
  const recommendations: string[] = [];

  if (wordCount < 150) {
    format -= 15;
    issues.push('CV metni çok kısa görünüyor');
    recommendations.push('Deneyim ve başarılarınızı daha detaylı açıklayın');
  } else if (wordCount > 800) {
    format -= 10;
    issues.push('CV metni ATS için fazla uzun olabilir');
    recommendations.push('İçeriği 1-2 sayfa ile sınırlayın');
  } else {
    format += 10;
  }

  const sections = ['experience', 'education', 'skills', 'deneyim', 'eğitim', 'beceri'];
  const foundSections = sections.filter((s) => lower.includes(s)).length;
  structure += foundSections * 5;
  if (foundSections < 2) {
    issues.push('Standart bölüm başlıkları (Deneyim, Eğitim, Beceriler) eksik olabilir');
    recommendations.push('ATS uyumlu standart bölüm başlıkları kullanın');
  }

  const presentSkills = findPresentSkills(text);
  keywords += Math.min(presentSkills.length * 4, 30);
  if (presentSkills.length < 3) {
    issues.push('Teknik/anahtar beceri anahtar kelimeleri yetersiz');
    recommendations.push('İlanlardaki anahtar kelimeleri CV\'nize doğal şekilde ekleyin');
  }

  if (/@\w+\.\w+/.test(text) || lower.includes('email') || lower.includes('e-posta')) {
    readability += 10;
  } else {
    issues.push('İletişim bilgileri tespit edilemedi');
  }

  if (/\d{4}/.test(text)) {
    readability += 10;
  } else {
    issues.push('Tarih bilgileri eksik olabilir');
    recommendations.push('Her pozisyon için başlangıç/bitiş tarihlerini ekleyin');
  }

  if (lower.includes('pdf') || text.includes('obj')) {
    format -= 5;
    recommendations.push('Görsel tablolar yerine düz metin formatı tercih edin');
  }

  const details = {
    format: Math.min(100, Math.max(0, format)),
    keywords: Math.min(100, Math.max(0, keywords)),
    structure: Math.min(100, Math.max(0, structure)),
    readability: Math.min(100, Math.max(0, readability)),
  };

  const score = Math.round(
    details.format * 0.2 +
    details.keywords * 0.3 +
    details.structure * 0.25 +
    details.readability * 0.25,
  );

  if (recommendations.length === 0) {
    recommendations.push('PDF yerine .docx formatını da deneyin');
    recommendations.push('Her maddeyi eylem fiili ile başlatın (geliştirdim, yönettim)');
  }

  return { score, details, issues, recommendations };
}

function estimateSalary(role: string, experience: string, skillCount: number): CVAnalysisResult['salaryEstimate'] {
  const baseSalaries: Record<string, number> = {
    'Yazılım Geliştirici': 45000,
    'Veri Analisti': 38000,
    'Ürün Yöneticisi': 50000,
    'Tasarımcı': 35000,
    'Pazarlama Uzmanı': 32000,
    'İnsan Kaynakları': 30000,
    'Finans Uzmanı': 40000,
    'Genel Profesyonel': 28000,
  };

  const yearMatch = experience.match(/(\d+)/);
  const years = yearMatch ? parseInt(yearMatch[1], 10) : 2;
  const base = baseSalaries[role] ?? 28000;
  const experienceMultiplier = 1 + years * 0.08;
  const skillBonus = 1 + skillCount * 0.02;
  const median = Math.round(base * experienceMultiplier * skillBonus);
  const spread = Math.round(median * 0.15);

  return {
    currency: 'TRY',
    min: median - spread,
    max: median + spread,
    median,
    region: 'Türkiye',
    confidence: skillCount >= 5 ? 'medium' : 'low',
    factors: [
      `Tespit edilen rol: ${role}`,
      `Deneyim seviyesi: ${experience}`,
      `${skillCount} beceri tespit edildi`,
      'Piyasa verilerine dayalı tahmin (mock)',
    ],
  };
}

function generateStrengthsWeaknesses(
  text: string,
  role: string,
  atsScore: number,
  presentSkills: string[],
): { strengths: string[]; weaknesses: string[] } {
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  if (presentSkills.length >= 5) {
    strengths.push(`${presentSkills.length} teknik/soft beceri tespit edildi`);
  }
  if (presentSkills.length > 0) {
    strengths.push(`Güçlü beceri alanları: ${presentSkills.slice(0, 3).join(', ')}`);
  }

  const hasMetrics = /\d+%|\d+\s*(?:kişi|person|team|proje|project|müşteri|customer)/i.test(text);
  if (hasMetrics) {
    strengths.push('Sayısal başarı metrikleri içeriyor');
  } else {
    weaknesses.push('Başarılarınızı sayılarla destekleyin (% artış, proje büyüklüğü)');
  }

  if (atsScore >= 75) {
    strengths.push('ATS uyumluluğu iyi seviyede');
  } else {
    weaknesses.push('ATS uyumluluğu geliştirilmeli');
  }

  if (role !== 'Genel Profesyonel') {
    strengths.push(`${role} alanında odaklı bir profil`);
  } else {
    weaknesses.push('Kariyer odağınızı netleştirmek faydalı olabilir');
  }

  if (text.toLowerCase().includes('leadership') || text.toLowerCase().includes('lider')) {
    strengths.push('Liderlik deneyimi vurgulanmış');
  }

  if (weaknesses.length < 2) {
    weaknesses.push('Eksik becerileri sertifika veya projelerle destekleyin');
  }

  if (strengths.length < 2) {
    strengths.push('CV yapısı analiz için uygun formatta');
  }

  return { strengths: strengths.slice(0, 5), weaknesses: weaknesses.slice(0, 4) };
}

export function analyzeWithMock(
  text: string,
  fileName: string,
  id: string,
): CVAnalysisResult {
  const role = detectRole(text);
  const experience = detectExperience(text);
  const presentSkills = findPresentSkills(text);
  const { score, details, issues, recommendations } = calculateATSScore(text);
  const missingSkills = findMissingSkills(text, role);
  const salaryEstimate = estimateSalary(role, experience, presentSkills.length);
  const { strengths, weaknesses } = generateStrengthsWeaknesses(text, role, score, presentSkills);

  const summary = text.length < 50
    ? `${fileName} dosyası analiz edildi. PDF metin çıkarma sınırlı olduğu için tahmini sonuçlar gösteriliyor. Daha doğru analiz için OpenAI API anahtarınızı ayarlardan ekleyin.`
    : `${role} profili için ATS skoru %${score}. ${presentSkills.length} beceri tespit edildi. ${missingSkills.length} eksik beceri önerildi. Tahmini maaş aralığı: ${salaryEstimate.min.toLocaleString('tr-TR')}-${salaryEstimate.max.toLocaleString('tr-TR')} ${salaryEstimate.currency}.`;

  return {
    id,
    fileName,
    analyzedAt: new Date().toISOString(),
    atsScore: score,
    atsDetails: details,
    atsIssues: issues,
    atsRecommendations: recommendations,
    missingSkills,
    salaryEstimate,
    strengths,
    weaknesses,
    summary,
    detectedRole: role,
    detectedExperience: experience,
    source: 'mock',
  };
}
