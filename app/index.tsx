import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnalysisCard } from '../src/components/AnalysisCard';
import { UploadZone } from '../src/components/UploadZone';
import { analyzeCV } from '../src/services/analyzer';
import { getHistory } from '../src/services/storage';
import { colors, spacing, typography } from '../src/theme';
import type { AnalysisHistoryItem } from '../src/types/analysis';

const FEATURES = [
  { icon: 'checkmark-circle' as const, title: 'ATS Uyumu', desc: 'Format, anahtar kelime ve yapı analizi' },
  { icon: 'bulb' as const, title: 'Eksik Beceriler', desc: 'Role özel beceri önerileri' },
  { icon: 'cash' as const, title: 'Maaş Tahmini', desc: 'Türkiye piyasasına göre aralık' },
  { icon: 'analytics' as const, title: 'Güçlü/Zayıf', desc: 'Detaylı SWOT analizi' },
];

export default function HomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);

  const loadHistory = useCallback(async () => {
    const items = await getHistory();
    setHistory(items.slice(0, 3));
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleFileSelected = async (uri: string, name: string) => {
    setLoading(true);
    try {
      const result = await analyzeCV({ uri, fileName: name });
      router.push(`/analysis/${result.id}`);
    } catch {
      Alert.alert('Hata', 'CV analiz edilirken bir sorun oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
      loadHistory();
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Kariyerinizi güçlendirin</Text>
            <Text style={styles.title}>CV Analyzer</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable style={styles.iconButton} onPress={() => router.push('/history')}>
              <Ionicons name="time-outline" size={22} color={colors.text} />
            </Pressable>
            <Pressable style={styles.iconButton} onPress={() => router.push('/settings')}>
              <Ionicons name="settings-outline" size={22} color={colors.text} />
            </Pressable>
          </View>
        </View>

        <UploadZone onFileSelected={handleFileSelected} loading={loading} />

        {loading && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>CV analiz ediliyor...</Text>
            <Text style={styles.loadingSubtext}>ATS, beceriler ve maaş tahmini hesaplanıyor</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Neler Analiz Edilir?</Text>
        <View style={styles.featuresGrid}>
          {FEATURES.map((feature) => (
            <View key={feature.title} style={styles.featureCard}>
              <LinearGradient
                colors={['rgba(59,130,246,0.2)', 'rgba(139,92,246,0.1)']}
                style={styles.featureIcon}
              >
                <Ionicons name={feature.icon} size={22} color={colors.primaryLight} />
              </LinearGradient>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDesc}>{feature.desc}</Text>
            </View>
          ))}
        </View>

        {history.length > 0 && (
          <>
            <View style={styles.historyHeader}>
              <Text style={styles.sectionTitle}>Son Analizler</Text>
              <Pressable onPress={() => router.push('/history')}>
                <Text style={styles.seeAll}>Tümünü Gör</Text>
              </Pressable>
            </View>
            <View style={styles.historyList}>
              {history.map((item) => (
                <AnalysisCard
                  key={item.id}
                  item={item}
                  onPress={() => router.push(`/analysis/${item.id}`)}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.caption,
    color: colors.primaryLight,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: {
    ...typography.hero,
    color: colors.text,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingBox: {
    alignItems: 'center',
    marginTop: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  loadingText: {
    ...typography.subtitle,
    color: colors.text,
    marginTop: spacing.md,
  },
  loadingSubtext: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
  },
  sectionTitle: {
    ...typography.subtitle,
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  featureCard: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  featureTitle: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: 4,
  },
  featureDesc: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seeAll: {
    ...typography.caption,
    color: colors.primaryLight,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  historyList: {
    gap: spacing.sm,
  },
});
