import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from '../src/components/ui/Button';
import { Card } from '../src/components/ui/Card';
import {
  deleteOpenAIApiKey,
  getOpenAIApiKey,
  setOpenAIApiKey,
} from '../src/services/storage';
import { colors, radius, spacing, typography } from '../src/theme';

export default function SettingsScreen() {
  const router = useRouter();
  const [apiKey, setApiKey] = useState('');
  const [hasKey, setHasKey] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getOpenAIApiKey().then((key) => {
      setHasKey(!!key);
      if (key) setApiKey(key);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setOpenAIApiKey(apiKey);
      setHasKey(!!apiKey.trim());
      Alert.alert('Başarılı', apiKey.trim() ? 'API anahtarı kaydedildi.' : 'API anahtarı silindi.');
    } catch {
      Alert.alert('Hata', 'API anahtarı kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert('API Anahtarını Sil', 'OpenAI API anahtarınız silinecek. Mock analiz kullanılacak.', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: async () => {
          await deleteOpenAIApiKey();
          setApiKey('');
          setHasKey(false);
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Card elevated>
          <View style={styles.cardHeader}>
            <Ionicons name="sparkles" size={24} color={colors.accent} />
            <Text style={styles.cardTitle}>OpenAI Entegrasyonu</Text>
          </View>
          <Text style={styles.description}>
            API anahtarı girildiğinde CV analizi GPT-4o mini ile yapılır. Anahtar yoksa yerel mock analiz kullanılır.
          </Text>

          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: hasKey ? colors.success : colors.warning }]} />
            <Text style={styles.statusText}>
              {hasKey ? 'AI analiz aktif' : 'Mock analiz aktif'}
            </Text>
          </View>

          <Text style={styles.label}>OpenAI API Anahtarı</Text>
          <TextInput
            style={styles.input}
            value={apiKey}
            onChangeText={setApiKey}
            placeholder="sk-..."
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <View style={styles.actions}>
            <Button title="Kaydet" onPress={handleSave} loading={saving} style={styles.saveButton} />
            {hasKey && (
              <Button title="Anahtarı Sil" onPress={handleDelete} variant="danger" />
            )}
          </View>
        </Card>

        <Card>
          <View style={styles.cardHeader}>
            <Ionicons name="information-circle" size={24} color={colors.primaryLight} />
            <Text style={styles.cardTitle}>Nasıl Çalışır?</Text>
          </View>
          <InfoItem
            step="1"
            text="PDF CV'nizi yükleyin"
          />
          <InfoItem
            step="2"
            text="Uygulama metni çıkarır ve analiz eder"
          />
          <InfoItem
            step="3"
            text="ATS skoru, eksik beceriler, maaş tahmini ve SWOT raporu alın"
          />
        </Card>

        <Card>
          <View style={styles.cardHeader}>
            <Ionicons name="shield-checkmark" size={24} color={colors.success} />
            <Text style={styles.cardTitle}>Gizlilik</Text>
          </View>
          <Text style={styles.description}>
            API anahtarınız cihazınızda güvenli depolamada saklanır. CV verileri yalnızca analiz için kullanılır ve sunucuya yüklenmez (OpenAI kullanıldığında OpenAI API'sine gönderilir).
          </Text>
        </Card>

        <Button
          title="Geçmiş Analizler"
          onPress={() => router.push('/history')}
          variant="secondary"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function InfoItem({ step, text }: { step: string; text: string }) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.stepCircle}>
        <Text style={styles.stepText}>{step}</Text>
      </View>
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: spacing.md,
  },
  cardTitle: {
    ...typography.subtitle,
    color: colors.text,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    ...typography.caption,
    color: colors.text,
  },
  label: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.text,
    ...typography.body,
    marginBottom: spacing.md,
  },
  actions: {
    gap: spacing.sm,
  },
  saveButton: {
    marginBottom: 0,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    ...typography.label,
    color: colors.primaryLight,
  },
  infoText: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
});
