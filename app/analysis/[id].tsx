import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Card } from '../../src/components/ui/Card';
import { ProgressBar } from '../../src/components/ui/ProgressBar';
import { ScoreRing } from '../../src/components/ui/ScoreRing';
import { getAnalysis } from '../../src/services/storage';
import { colors, radius, spacing, typography } from '../../src/theme';
import type { CVAnalysisResult, MissingSkill, SkillImportance } from '../../src/types/analysis';

function getImportanceColor(importance: SkillImportance): string {
  if (importance === 'high') return colors.danger;
  if (importance === 'medium') return colors.warning;
  return colors.textMuted;
}

function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AnalysisScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [result, setResult] = useState<CVAnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalysis = useCallback(async () => {
    if (!id) return;
    const data = await getAnalysis(id);
    setResult(data);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadAnalysis();
  }, [loadAnalysis]);

  const shareReport = async () => {
    if (!result) return;

    const report = [
      `CV Analyzer Raporu - ${result.fileName}`,
      '',
      `ATS Skoru: ${result.atsScore}/100`,
      `Rol: ${result.detectedRole ?? '-'}`,
      `Deneyim: ${result.detectedExperience ?? '-'}`,
      '',
      `Maaş Tahmini: ${formatCurrency(result.salaryEstimate.min, result.salaryEstimate.currency)} - ${formatCurrency(result.salaryEstimate.max, result.salaryEstimate.currency)}`,
      '',
      'Güçlü Yönler:',
      ...result.strengths.map((s) => `• ${s}`),
      '',
      'Geliştirilmesi Gerekenler:',
      ...result.weaknesses.map((w) => `• ${w}`),
      '',
      result.summary,
    ].join('\n');

    if (await Sharing.isAvailableAsync()) {
      // Sharing text directly isn't supported on all platforms - use alert fallback
      Alert.alert('Rapor Özeti', report);
    } else {
      Alert.alert('Rapor Özeti', report);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!result) {
    return (
      <View style={styles.center}>
        <Ionicons name="document-outline" size={48} color={colors.textMuted} />
        <Text style={styles.emptyText}>Analiz bulunamadı</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card elevated style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.heroInfo}>
            <Text style={styles.fileName} numberOfLines={2}>{result.fileName}</Text>
            <View style={styles.badges}>
              {result.detectedRole && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{result.detectedRole}</Text>
                </View>
              )}
              <View style={[styles.badge, styles.sourceBadge]}>
                <Text style={styles.badgeText}>
                  {result.source === 'openai' ? 'AI Analiz' : 'Mock Analiz'}
                </Text>
              </View>
            </View>
          </View>
          <ScoreRing score={result.atsScore} size={120} />
        </View>
        <Text style={styles.summary}>{result.summary}</Text>
      </Card>

      <Section title="ATS Uyumu" icon="shield-checkmark">
        <ProgressBar label="Format" value={result.atsDetails.format} color={colors.primary} />
        <ProgressBar label="Anahtar Kelimeler" value={result.atsDetails.keywords} color={colors.accent} />
        <ProgressBar label="Yapı" value={result.atsDetails.structure} color={colors.success} />
        <ProgressBar label="Okunabilirlik" value={result.atsDetails.readability} color={colors.warning} />

        {result.atsIssues.length > 0 && (
          <SubSection title="Tespit Edilen Sorunlar" items={result.atsIssues} icon="warning" color={colors.warning} />
        )}
        {result.atsRecommendations.length > 0 && (
          <SubSection title="Öneriler" items={result.atsRecommendations} icon="bulb" color={colors.primaryLight} />
        )}
      </Section>

      <Section title="Eksik Beceriler" icon="school">
        {result.missingSkills.length === 0 ? (
          <Text style={styles.emptySection}>Eksik beceri tespit edilmedi</Text>
        ) : (
          result.missingSkills.map((skill: MissingSkill) => (
            <View key={skill.skill} style={styles.skillRow}>
              <View style={styles.skillInfo}>
                <Text style={styles.skillName}>{skill.skill}</Text>
                <Text style={styles.skillReason}>{skill.reason}</Text>
              </View>
              <View style={[styles.importanceBadge, { backgroundColor: `${getImportanceColor(skill.importance)}22` }]}>
                <Text style={[styles.importanceText, { color: getImportanceColor(skill.importance) }]}>
                  {skill.importance === 'high' ? 'Yüksek' : skill.importance === 'medium' ? 'Orta' : 'Düşük'}
                </Text>
              </View>
            </View>
          ))
        )}
      </Section>

      <Section title="Maaş Tahmini" icon="cash">
        <View style={styles.salaryBox}>
          <Text style={styles.salaryRange}>
            {formatCurrency(result.salaryEstimate.min, result.salaryEstimate.currency)}
            {' — '}
            {formatCurrency(result.salaryEstimate.max, result.salaryEstimate.currency)}
          </Text>
          <Text style={styles.salaryMedian}>
            Medyan: {formatCurrency(result.salaryEstimate.median, result.salaryEstimate.currency)} / ay
          </Text>
          <View style={styles.salaryMeta}>
            <Text style={styles.salaryMetaText}>Bölge: {result.salaryEstimate.region}</Text>
            <Text style={styles.salaryMetaText}>
              Güven: {result.salaryEstimate.confidence === 'high' ? 'Yüksek' : result.salaryEstimate.confidence === 'medium' ? 'Orta' : 'Düşük'}
            </Text>
          </View>
        </View>
        {result.salaryEstimate.factors.map((factor) => (
          <View key={factor} style={styles.factorRow}>
            <Ionicons name="ellipse" size={6} color={colors.primaryLight} />
            <Text style={styles.factorText}>{factor}</Text>
          </View>
        ))}
      </Section>

      <Section title="Güçlü Yönler" icon="trending-up">
        {result.strengths.map((item) => (
          <ListItem key={item} text={item} color={colors.success} icon="checkmark-circle" />
        ))}
      </Section>

      <Section title="Geliştirilmesi Gerekenler" icon="trending-down">
        {result.weaknesses.map((item) => (
          <ListItem key={item} text={item} color={colors.warning} icon="alert-circle" />
        ))}
      </Section>

      <View style={styles.footer}>
        <Text style={styles.footerText} onPress={shareReport}>
          Raporu paylaş
        </Text>
      </View>
    </ScrollView>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
}) {
  return (
    <Card style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon} size={20} color={colors.primaryLight} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </Card>
  );
}

function SubSection({
  title,
  items,
  icon,
  color,
}: {
  title: string;
  items: string[];
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}) {
  return (
    <View style={styles.subSection}>
      <Text style={styles.subSectionTitle}>{title}</Text>
      {items.map((item) => (
        <View key={item} style={styles.listItem}>
          <Ionicons name={icon} size={16} color={color} />
          <Text style={styles.listItemText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function ListItem({
  text,
  color,
  icon,
}: {
  text: string;
  color: string;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.listItem}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={styles.listItemText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  heroCard: {
    marginBottom: spacing.sm,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  heroInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  fileName: {
    ...typography.subtitle,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  sourceBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
  },
  badgeText: {
    ...typography.label,
    color: colors.primaryLight,
    fontSize: 11,
  },
  summary: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  section: {
    marginBottom: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.subtitle,
    color: colors.text,
  },
  subSection: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  subSectionTitle: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 10,
  },
  listItemText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  skillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  skillInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  skillName: {
    ...typography.bodyBold,
    color: colors.text,
  },
  skillReason: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: 2,
  },
  importanceBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  importanceText: {
    ...typography.label,
    fontSize: 10,
  },
  salaryBox: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  salaryRange: {
    ...typography.title,
    color: colors.success,
    marginBottom: 4,
  },
  salaryMedian: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  salaryMeta: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  salaryMetaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  factorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  factorText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  emptySection: {
    ...typography.body,
    color: colors.textMuted,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  footerText: {
    ...typography.bodyBold,
    color: colors.primaryLight,
  },
});
