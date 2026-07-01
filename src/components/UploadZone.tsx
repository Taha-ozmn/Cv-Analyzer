import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme';

interface UploadZoneProps {
  onFileSelected: (uri: string, name: string) => void;
  loading?: boolean;
}

export function UploadZone({ onFileSelected, loading = false }: UploadZoneProps) {
  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      onFileSelected(asset.uri, asset.name);
    }
  };

  return (
    <Pressable onPress={pickDocument} disabled={loading}>
      <LinearGradient
        colors={['#1E3A8A', '#3B82F6', '#8B5CF6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.inner}>
          <View style={styles.iconCircle}>
            <Ionicons name="cloud-upload-outline" size={40} color={colors.primaryLight} />
          </View>
          <Text style={styles.title}>PDF CV Yükle</Text>
          <Text style={styles.subtitle}>
            Dosyanızı seçin, ATS uyumu, eksik beceriler ve maaş tahmini için analiz edelim
          </Text>
          <View style={styles.badge}>
            <Ionicons name="document-text-outline" size={16} color={colors.primaryLight} />
            <Text style={styles.badgeText}>Sadece PDF • Max 10MB</Text>
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  gradient: {
    borderRadius: radius.xl,
    padding: 2,
  },
  inner: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl - 2,
    padding: spacing.xl,
    alignItems: 'center',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.title,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  badgeText: {
    ...typography.caption,
    color: colors.primaryLight,
  },
});
