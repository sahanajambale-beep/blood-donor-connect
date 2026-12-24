import React from 'react';
import { View, StyleSheet, Pressable, ScrollView, Linking } from 'react-native';
import { colors, spacing } from '../theme';
import { Text } from '../components';
import { useLang } from '../i18n';
import { restingUntil, formatDMY, parseDMY } from '../utils';

export default function DonorDetailScreen({ route }) {
  const { t, label } = useLang();
  const donor = route.params.donor;
  const history = Array.isArray(donor.history) ? donor.history : [];
  const unavailable = donor.available === false;
  const resting = restingUntil(donor);
  const hasLast = !!parseDMY(donor.lastDonation);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.top}>
        <Text style={styles.bloodBadge}>{donor.bloodGroup}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{donor.name}</Text>
          <Text style={styles.meta}>
            📍 {donor.city} · 🎂 {donor.age}
            {donor.gender ? ` · ${label(donor.gender)}` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.badgeRow}>
        <Text style={[styles.badge, unavailable ? styles.badgeOff : styles.badgeOn]}>
          {unavailable ? '⛔ ' + t('unavailableBadge') : '✅ ' + t('availableBadge')}
        </Text>
        {resting ? (
          <Text style={[styles.badge, styles.badgeRest]}>{'⏳ ' + t('restingUntil', { date: formatDMY(resting) })}</Text>
        ) : hasLast ? (
          <Text style={[styles.badge, styles.badgeOn]}>💪 {t('eligibleNow')}</Text>
        ) : null}
      </View>

      <Text style={styles.section}>📞 {t('contact')}</Text>
      <View style={styles.card}>
        <Text style={styles.value}>{donor.phone}</Text>
        {donor.email ? <Text style={styles.value}>{donor.email}</Text> : null}
        <View style={styles.btnRow}>
          <Pressable style={styles.btn} onPress={() => Linking.openURL(`tel:${donor.phone}`)}>
            <Text style={styles.btnText}>📞 {t('call')}</Text>
          </Pressable>
          {donor.email ? (
            <Pressable style={styles.btn} onPress={() => Linking.openURL(`mailto:${donor.email}`)}>
              <Text style={styles.btnText}>✉️ {t('emailBtn')}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <Text style={styles.section}>🩸 {t('donationHistory')}</Text>
      <View style={styles.card}>
        <Text style={styles.value}>
          📅 {t('lastDonated')}: {donor.lastDonation ? donor.lastDonation : t('notGiven')}
        </Text>
        {typeof donor.totalDonations === 'number' && donor.totalDonations > 0 ? (
          <Text style={styles.value}>{t('totalDonations', { n: donor.totalDonations })}</Text>
        ) : null}
        {history.length === 0 ? (
          <Text style={styles.meta}>🗒️ {t('noHistory')}</Text>
        ) : (
          history.map((h, i) => (
            <View key={`${h.date}-${i}`} style={styles.historyRow}>
              <Text style={styles.historyDate}>🩸 {h.date}</Text>
              {h.place ? <Text style={styles.meta}>🏥 {h.place}</Text> : null}
            </View>
          ))
        )}
        <Text style={styles.note}>ℹ️ {t('restNote')}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingBottom: spacing.xl },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bloodBadge: { backgroundColor: colors.primary, color: '#fff', fontSize: 24, fontWeight: '800', paddingHorizontal: 16, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  name: { fontSize: 22, fontWeight: '800', color: colors.text },
  meta: { fontSize: 13, color: colors.muted },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.sm },
  badge: { fontSize: 12, fontWeight: '700', paddingHorizontal: 10, borderRadius: 8, overflow: 'hidden' },
  badgeOn: { backgroundColor: '#D1FAE5', color: colors.success },
  badgeOff: { backgroundColor: '#E5E7EB', color: colors.muted },
  badgeRest: { backgroundColor: colors.warningBg, color: colors.warningText },
  section: { fontSize: 16, fontWeight: '700', color: colors.primary, marginTop: spacing.lg, marginBottom: spacing.sm },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, gap: 4 },
  value: { fontSize: 15, color: colors.text, fontWeight: '500' },
  note: { fontSize: 12, color: colors.muted, marginTop: spacing.sm },
  btnRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  btn: { flex: 1, backgroundColor: colors.primaryLight, borderRadius: 8, paddingVertical: 6, alignItems: 'center' },
  btnText: { color: colors.primary, fontWeight: '700' },
  historyRow: { backgroundColor: colors.primaryLight, borderRadius: 8, padding: spacing.sm, marginTop: 6 },
  historyDate: { fontSize: 14, fontWeight: '600', color: colors.text },
});
