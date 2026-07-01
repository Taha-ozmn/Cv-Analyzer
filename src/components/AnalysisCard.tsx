import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme';
import type { AnalysisHistoryItem } from '../types/analysis';

interface AnalysisCardProps {
  item: AnalysisHistoryItem;
  onPress: () => void;
}

function getScoreColor(score: number): string {
  if (score >= 80) return colors.success;
  if (score >= 60) return colors.warning;
  return colors.danger;
}

export function AnalysisCard({ item, onPress }: AnalysisCardProps) {
  const date = new Date(item.analyzedAt).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.iconBox}>
        <Ionicons name="document-text" size={24} color={colors.primaryLight} />
      </View>
      <View style={styles.content}>
        <Text style={styles.fileName} numberOfLines={1}>{item.fileName}</Text>
        <Text style={styles.meta}>
          {item.detectedRole ?? 'Analiz'} • {date}
        </Text>
        <View style={styles.footer}>
          <View style={[styles.scoreBadge, { backgroundColor: `${getScoreColor(item.atsScore)}22` }]}>
            <Text style={[styles.scoreText, { color: getScoreColor(item.atsScore) }]}>
              ATS {item.atsScore}
            </Text>
          </View>
          <Text style={styles.source}>
            {item.source === 'openai' ? 'AI' : 'Mock'}
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.8,
    backgroundColor: colors.surfaceElevated,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: 'rgba(59, 130, 246, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  fileName: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: 2,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  scoreText: {
    ...typography.label,
    fontSize: 11,
  },
  source: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
