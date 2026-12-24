import React, { useCallback, useState } from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing } from '../theme';
import { getStats } from '../firebase';
import { Text, LanguageSwitcher } from '../components';
import { useLang } from '../i18n';

export default function HomeScreen({ navigation }) {
  const { t } = useLang();
  const [stats, setStats] = useState(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      getStats()
        .then((s) => alive && setStats(s))
        .catch(() => alive && setStats(null));
      return () => {
        alive = false;
      };
    }, [])
  );

  return (
    <ScrollView style={styles.safe} contentContainerStyle={{ paddingBottom: spacing.xl }}>
      <View style={styles.header}>
        <Text style={styles.title}>🩸 {t('appName')}</Text>
        <Text style={styles.subtitle}>{t('tagline')}</Text>
      </View>

      <LanguageSwitcher />

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats ? stats.donors : '–'}</Text>
          <Text style={styles.statLabel}>🩸 {t('statDonors')}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats ? stats.requests : '–'}</Text>
          <Text style={styles.statLabel}>🚨 {t('statRequests')}</Text>
        </View>
      </View>

      <View style={styles.buttonGroup}>
        <ActionButton
          label={'📝 ' + t('homeRegister')}
          description={t('homeRegisterDesc')}
          onPress={() => navigation.navigate('RegisterDonor')}
        />
        <ActionButton
          label={'🔍 ' + t('homeFind')}
          description={t('homeFindDesc')}
          onPress={() => navigation.navigate('FindDonors')}
        />
        <ActionButton
          label={'🆘 ' + t('homePost')}
          description={t('homePostDesc')}
          onPress={() => navigation.navigate('PostRequest')}
          highlight
        />
        <ActionButton
          label={'📋 ' + t('homeRequests')}
          description={t('homeRequestsDesc')}
          onPress={() => navigation.navigate('Requests')}
        />
      </View>
    </ScrollView>
  );
}

function ActionButton({ label, description, onPress, highlight }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, highlight && styles.cardHighlight, pressed && { opacity: 0.85 }]}
    >
      <Text style={[styles.cardLabel, highlight && styles.cardLabelHighlight]}>{label}</Text>
      <Text style={[styles.cardDesc, highlight && styles.cardDescHighlight]}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  title: { fontSize: 28, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: 14, color: colors.muted, marginTop: spacing.xs },
  statsRow: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.lg, marginTop: spacing.md },
  statCard: { flex: 1, backgroundColor: colors.primaryLight, borderRadius: 14, paddingVertical: spacing.md, alignItems: 'center' },
  statNumber: { fontSize: 30, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 12, color: colors.text },
  buttonGroup: { paddingHorizontal: spacing.lg, gap: spacing.md, marginTop: spacing.lg },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: spacing.md, backgroundColor: '#FAFAFA' },
  cardHighlight: { backgroundColor: colors.primary, borderColor: colors.primary },
  cardLabel: { fontSize: 18, fontWeight: '700', color: colors.text },
  cardLabelHighlight: { color: '#FFFFFF' },
  cardDesc: { fontSize: 13, color: colors.muted },
  cardDescHighlight: { color: colors.primaryLight },
});
