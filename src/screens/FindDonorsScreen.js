import React, { useState } from 'react';
import { View, StyleSheet, Pressable, FlatList, ActivityIndicator, Linking, Switch } from 'react-native';
import { colors, spacing } from '../theme';
import { findDonorsByBloodGroup } from '../firebase';
import { Text, TextInput, ChipGroup } from '../components';
import { BLOOD_GROUPS, restingUntil, formatDMY } from '../utils';
import { useLang } from '../i18n';

export default function FindDonorsScreen({ navigation }) {
  const { t, label } = useLang();
  const [bloodGroup, setBloodGroup] = useState('');
  const [city, setCity] = useState('');
  const [onlyReady, setOnlyReady] = useState(true);
  const [includeCompatible, setIncludeCompatible] = useState(true);
  const [searched, setSearched] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!bloodGroup) {
      setError(t('chooseGroup'));
      return;
    }
    setError('');
    setLoading(true);
    try {
      const list = await findDonorsByBloodGroup(bloodGroup, city, onlyReady, includeCompatible);
      setSearched(bloodGroup);
      setResults(list);
    } catch (err) {
      setResults([]);
      setError(t('searchError'));
    } finally {
      setLoading(false);
    }
  };

  const openProfile = (item) => {
    // createdAt is a Firestore Timestamp, which cannot be passed as a route param.
    navigation.navigate('DonorDetail', { donor: { ...item, createdAt: null } });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>🔍 {t('findHeading')}</Text>

      <ChipGroup label={'🩸 ' + t('bloodGroup')} options={BLOOD_GROUPS} value={bloodGroup} onChange={setBloodGroup} />

      <Text style={styles.label}>📍 {t('cityOptional')}</Text>
      <TextInput
        style={styles.input}
        value={city}
        onChangeText={setCity}
        placeholder={t('cityPh')}
        placeholderTextColor="#9CA3AF"
      />

      <View style={styles.switchRow}>
        <Text style={styles.switchText}>✅ {t('onlyAvailable')}</Text>
        <Switch value={onlyReady} onValueChange={setOnlyReady} trackColor={{ true: colors.primary }} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchText}>🤝 {t('includeCompatible')}</Text>
        <Switch value={includeCompatible} onValueChange={setIncludeCompatible} trackColor={{ true: colors.primary }} />
      </View>

      <Pressable style={styles.searchBtn} onPress={handleSearch}>
        <Text style={styles.searchBtnText}>{t('search')}</Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading && <ActivityIndicator style={{ marginTop: spacing.lg }} color={colors.primary} />}

      {!loading && results !== null && (
        <FlatList
          style={{ marginTop: spacing.lg }}
          data={results}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            results.length > 0 ? (
              <View>
                <Text style={styles.count}>{t('donorsFound', { n: results.length })}</Text>
                <Text style={styles.tapHint}>{t('tapForDetails')}</Text>
                {includeCompatible ? <Text style={styles.tapHint}>{t('compatNote')}</Text> : null}
              </View>
            ) : null
          }
          ListEmptyComponent={<Text style={styles.emptyText}>😕 {t('noDonors')}</Text>}
          renderItem={({ item }) => {
            const resting = restingUntil(item);
            const exact = item.bloodGroup === searched;
            return (
              <Pressable style={styles.donorCard} onPress={() => openProfile(item)}>
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.donorName}>{item.name}</Text>
                    <Text style={[styles.badge, exact ? styles.badgeExact : styles.badgeCompat]}>
                      {exact ? '🎯 ' + t('exactMatch') : '🤝 ' + t('compatibleMatch')}
                    </Text>
                  </View>
                  <View style={styles.nameRow}>
                    {resting ? (
                      <Text style={[styles.badge, styles.badgeRest]}>
                        {'⏳ ' + t('restingUntil', { date: formatDMY(resting) })}
                      </Text>
                    ) : (
                      <Text style={[styles.badge, item.available === false ? styles.badgeOff : styles.badgeOn]}>
                        {item.available === false ? '⛔ ' + t('unavailableBadge') : '✅ ' + t('availableBadge')}
                      </Text>
                    )}
                  </View>
                  <Text style={styles.donorMeta}>
                    🩸 {item.bloodGroup} · 📍 {item.city} · 🎂 {item.age}
                    {item.gender ? ` · ${label(item.gender)}` : ''}
                  </Text>
                  <Text style={styles.donorMeta}>
                    📅 {t('lastDonated')}: {item.lastDonation ? item.lastDonation : t('notGiven')}
                    {typeof item.totalDonations === 'number' && item.totalDonations > 0
                      ? `  ·  ${t('totalDonations', { n: item.totalDonations })}`
                      : ''}
                  </Text>
                </View>
                <View style={styles.actions}>
                  <Pressable style={styles.callBtn} onPress={() => Linking.openURL(`tel:${item.phone}`)}>
                    <Text style={styles.callBtnText}>📞 {t('call')}</Text>
                  </Pressable>
                  {item.email ? (
                    <Pressable style={styles.callBtn} onPress={() => Linking.openURL(`mailto:${item.email}`)}>
                      <Text style={styles.callBtnText}>✉️ {t('emailBtn')}</Text>
                    </Pressable>
                  ) : null}
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, backgroundColor: colors.background },
  heading: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.md },
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: spacing.md, paddingVertical: 10, fontSize: 15, color: colors.text, marginBottom: spacing.md },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  switchText: { fontSize: 14, color: colors.text, fontWeight: '500', flex: 1 },
  searchBtn: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: spacing.sm },
  searchBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  error: { color: colors.primary, marginTop: spacing.md, textAlign: 'center' },
  count: { fontSize: 14, fontWeight: '600', color: colors.text },
  tapHint: { fontSize: 12, color: colors.muted },
  emptyText: { color: colors.muted, textAlign: 'center', marginTop: spacing.lg },
  donorCard: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, marginTop: spacing.sm },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  donorName: { fontSize: 16, fontWeight: '700', color: colors.text },
  donorMeta: { fontSize: 12, color: colors.muted },
  badge: { fontSize: 11, fontWeight: '700', paddingHorizontal: 8, borderRadius: 8, overflow: 'hidden' },
  badgeExact: { backgroundColor: colors.primary, color: '#fff' },
  badgeCompat: { backgroundColor: '#DBEAFE', color: '#1E40AF' },
  badgeOn: { backgroundColor: '#D1FAE5', color: colors.success },
  badgeOff: { backgroundColor: '#E5E7EB', color: colors.muted },
  badgeRest: { backgroundColor: colors.warningBg, color: colors.warningText },
  actions: { marginLeft: spacing.sm, gap: 6 },
  callBtn: { backgroundColor: colors.primaryLight, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 4, alignItems: 'center' },
  callBtnText: { color: colors.primary, fontWeight: '700' },
});
