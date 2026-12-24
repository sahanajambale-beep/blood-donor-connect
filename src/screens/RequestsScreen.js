import React, { useCallback, useState } from 'react';
import { View, StyleSheet, FlatList, Pressable, ActivityIndicator, Linking, RefreshControl, Alert, Share } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, spacing } from '../theme';
import { getRequestsByStatus, closeRequest } from '../firebase';
import { Text } from '../components';
import { timeAgo } from '../utils';
import { useLang } from '../i18n';
import Confetti from '../Confetti';

export default function RequestsScreen() {
  const { t, label } = useLang();
  const [tab, setTab] = useState('active');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [celebrate, setCelebrate] = useState(false);
  const [toast, setToast] = useState(false);

  const load = async (status) => {
    try {
      setError('');
      setRequests(await getRequestsByStatus(status));
    } catch (err) {
      setRequests([]);
      setError(t('loadError'));
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load(tab).finally(() => setLoading(false));
    }, [tab])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load(tab);
    setRefreshing(false);
  };

  const confirmClose = (item) => {
    Alert.alert(t('confirmTitle'), t('confirmMsg'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('yesFulfilled'),
        onPress: async () => {
          try {
            await closeRequest(item.id);
            setRequests((prev) => prev.filter((r) => r.id !== item.id));
            setCelebrate(true);
            setToast(true);
            setTimeout(() => setToast(false), 3500);
          } catch (err) {
            Alert.alert(t('error'), t('errorUpdate') + ' ' + err.message);
          }
        },
      },
    ]);
  };

  const shareRequest = async (item) => {
    try {
      await Share.share({
        message: t('shareMessage', {
          group: item.bloodGroup,
          units: item.unitsNeeded || 1,
          patient: item.patientName,
          hospital: item.hospital,
          city: item.city,
          urgency: label(item.urgency),
          contact: item.contact,
        }),
      });
    } catch (err) {
      // The person closed the share sheet; nothing to do.
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        📋 {t('requestsHeading')} ({requests.length})
      </Text>

      <View style={styles.tabs}>
        {['active', 'fulfilled'].map((k) => (
          <Pressable key={k} onPress={() => setTab(k)} style={[styles.tab, tab === k && styles.tabOn]}>
            <Text style={[styles.tabText, tab === k && styles.tabTextOn]}>
              {k === 'active' ? '🔴 ' + t('activeTab') : '✅ ' + t('fulfilledTab')}
            </Text>
          </Pressable>
        ))}
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {loading ? (
        <ActivityIndicator style={{ marginTop: spacing.xl }} color={colors.primary} size="large" />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <Text style={styles.emptyText}>{tab === 'active' ? '🙌 ' + t('noActive') : '📭 ' + t('noFulfilled')}</Text>
          }
          renderItem={({ item }) => (
            <View style={[styles.card, item.urgency === 'Within 24 hrs' && tab === 'active' && styles.cardUrgent]}>
              <View style={styles.cardTop}>
                <Text style={styles.bloodBadge}>{item.bloodGroup}</Text>
                <Text style={styles.urgency}>{label(item.urgency)}</Text>
              </View>
              <Text style={styles.patientName}>{item.patientName}</Text>
              <Text style={styles.hospital}>
                🏥 {item.hospital} · 📍 {item.city}
              </Text>
              <Text style={styles.detail}>
                🩸 {t('unitsNeeded')}: {item.unitsNeeded || 1}
                {item.doctorWard ? `  ·  🩺 ${item.doctorWard}` : ''}
              </Text>
              {item.notes ? <Text style={styles.notes}>📝 {t('note')}: {item.notes}</Text> : null}
              <Text style={styles.posted}>🕒 {t('posted', { when: timeAgo(item.createdAt, t) })}</Text>

              <View style={styles.btnRow}>
                <Pressable style={styles.callBtn} onPress={() => Linking.openURL(`tel:${item.contact}`)}>
                  <Text style={styles.callBtnText}>📞 {t('callContact')}</Text>
                </Pressable>
                {item.contactEmail ? (
                  <Pressable style={styles.callBtn} onPress={() => Linking.openURL(`mailto:${item.contactEmail}`)}>
                    <Text style={styles.callBtnText}>✉️ {t('emailBtn')}</Text>
                  </Pressable>
                ) : null}
                <Pressable style={styles.callBtn} onPress={() => shareRequest(item)}>
                  <Text style={styles.callBtnText}>📤 {t('share')}</Text>
                </Pressable>
              </View>
              {tab === 'active' ? (
                <Pressable style={styles.doneBtn} onPress={() => confirmClose(item)}>
                  <Text style={styles.doneBtnText}>✅ {t('markFulfilled')}</Text>
                </Pressable>
              ) : null}
            </View>
          )}
        />
      )}

      {toast && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>🎉 {t('fulfilledToast')}</Text>
        </View>
      )}
      <Confetti show={celebrate} onDone={() => setCelebrate(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', left: 16, right: 16, bottom: 24, backgroundColor: colors.success, borderRadius: 12, padding: 12 },
  toastText: { color: '#fff', textAlign: 'center', fontWeight: '700' },
  container: { flex: 1, padding: spacing.lg, backgroundColor: colors.background },
  heading: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: spacing.sm },
  tabs: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 12, padding: 4, marginBottom: spacing.md },
  tab: { flex: 1, paddingVertical: 6, alignItems: 'center', borderRadius: 10 },
  tabOn: { backgroundColor: colors.primary },
  tabText: { color: colors.text, fontWeight: '600' },
  tabTextOn: { color: '#fff' },
  error: { color: colors.primary, marginBottom: spacing.sm },
  emptyText: { color: colors.muted, textAlign: 'center', marginTop: spacing.xl },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: spacing.md, marginBottom: spacing.md },
  cardUrgent: { borderLeftWidth: 6, borderLeftColor: colors.primary },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  bloodBadge: { backgroundColor: colors.primary, color: '#fff', fontWeight: '700', paddingHorizontal: 10, borderRadius: 8, overflow: 'hidden' },
  urgency: { backgroundColor: colors.warningBg, color: colors.warningText, fontWeight: '600', fontSize: 12, paddingHorizontal: 10, borderRadius: 8, overflow: 'hidden' },
  patientName: { fontSize: 17, fontWeight: '700', color: colors.text },
  hospital: { fontSize: 13, color: colors.muted },
  detail: { fontSize: 13, color: colors.text, marginTop: 4, fontWeight: '500' },
  notes: { fontSize: 13, color: colors.muted, marginTop: 2 },
  posted: { fontSize: 11, color: colors.muted, marginTop: 4, marginBottom: spacing.sm },
  btnRow: { flexDirection: 'row', gap: spacing.sm },
  callBtn: { flex: 1, backgroundColor: colors.primaryLight, borderRadius: 8, paddingVertical: 6, alignItems: 'center' },
  callBtnText: { color: colors.primary, fontWeight: '700' },
  doneBtn: { backgroundColor: '#D1FAE5', borderRadius: 8, paddingVertical: 6, alignItems: 'center', marginTop: spacing.sm },
  doneBtnText: { color: colors.success, fontWeight: '700' },
});
