import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AnalysisCard } from '../src/components/AnalysisCard';
import { Button } from '../src/components/ui/Button';
import { clearHistory, getHistory } from '../src/services/storage';
import { colors, spacing, typography } from '../src/theme';
import type { AnalysisHistoryItem } from '../src/types/analysis';

export default function HistoryScreen() {
  const router = useRouter();
  const [history, setHistory] = useState<AnalysisHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    const items = await getHistory();
    setHistory(items);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory]),
  );

  const handleClear = () => {
    Alert.alert(
      'Geçmişi Temizle',
      'Tüm analiz geçmişi silinecek. Bu işlem geri alınamaz.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Temizle',
          style: 'destructive',
          onPress: async () => {
            await clearHistory();
            setHistory([]);
          },
        },
      ],
    );
  };

  if (!loading && history.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="folder-open-outline" size={64} color={colors.textMuted} />
        <Text style={styles.emptyTitle}>Henüz analiz yok</Text>
        <Text style={styles.emptyText}>İlk CV'nizi yükleyerek analiz başlatın</Text>
        <Button title="Ana Sayfaya Dön" onPress={() => router.back()} style={styles.emptyButton} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <AnalysisCard
            item={item}
            onPress={() => router.push(`/analysis/${item.id}`)}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
      {history.length > 0 && (
        <View style={styles.footer}>
          <Button title="Geçmişi Temizle" onPress={handleClear} variant="danger" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  separator: {
    height: spacing.sm,
  },
  empty: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyTitle: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  emptyButton: {
    minWidth: 200,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
