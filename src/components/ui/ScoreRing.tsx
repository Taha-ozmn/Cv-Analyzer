import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '../../theme';

interface ScoreRingProps {
  score: number;
  size?: number;
  label?: string;
}

function getScoreColor(score: number): string {
  if (score >= 80) return colors.success;
  if (score >= 60) return colors.warning;
  return colors.danger;
}

export function ScoreRing({ score, size = 140, label = 'ATS Skoru' }: ScoreRingProps) {
  const color = getScoreColor(score);
  const clamped = Math.min(100, Math.max(0, score));

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderColor: color,
            borderWidth: 8,
          },
        ]}
      />
      <View style={[styles.innerRing, { width: size - 24, height: size - 24, borderRadius: (size - 24) / 2 }]}>
        <Text style={[styles.score, { color }]}>{clamped}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
      <View style={[styles.progressArc, { width: size, borderColor: `${color}44` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    opacity: 0.9,
  },
  innerRing: {
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressArc: {
    position: 'absolute',
    bottom: 0,
    height: 4,
    borderBottomWidth: 4,
    borderRadius: 2,
  },
  score: {
    fontSize: 36,
    fontWeight: '700',
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
