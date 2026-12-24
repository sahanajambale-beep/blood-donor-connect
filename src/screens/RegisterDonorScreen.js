import React, { useState } from 'react';
import { View, StyleSheet, Pressable, ScrollView, Alert, ActivityIndicator, Switch } from 'react-native';
import { colors, spacing } from '../theme';
import { registerDonor } from '../firebase';
import { Text, Field, ChipGroup } from '../components';
import { BLOOD_GROUPS, parseDMY, isValidEmail, latestDate } from '../utils';
import { useLang } from '../i18n';
import Confetti from '../Confetti';

const GENDERS = ['Male', 'Female', 'Other'];

export default function RegisterDonorScreen({ navigation }) {
  const { t, label } = useLang();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [available, setAvailable] = useState(true);
  const [history, setHistory] = useState([]);
  const [hDate, setHDate] = useState('');
  const [hPlace, setHPlace] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const addHistory = () => {
    const d = parseDMY(hDate);
    if (!d) {
      Alert.alert(t('invalidDate'), t('invalidDateMsg'));
      return;
    }
    if (d.getTime() > Date.now()) {
      Alert.alert(t('invalidDate'), t('futureDateMsg'));
      return;
    }
    setHistory((prev) => [...prev, { date: hDate.trim(), place: hPlace.trim() }]);
    setHDate('');
    setHPlace('');
  };

  const removeHistory = (index) => setHistory((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async () => {
    if (!name.trim() || !phone.trim() || !city.trim() || !age || !gender || !bloodGroup) {
      Alert.alert(t('missingInfoTitle'), t('missingInfoMsg'));
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      Alert.alert(t('invalidPhone'), t('invalidPhoneMsg'));
      return;
    }
    if (email.trim() && !isValidEmail(email)) {
      Alert.alert(t('invalidEmail'), t('invalidEmailMsg'));
      return;
    }
    const ageNum = Number(age);
    if (!Number.isInteger(ageNum) || ageNum < 18 || ageNum > 65) {
      Alert.alert(t('invalidAge'), t('invalidAgeMsg'));
      return;
    }
    if (hDate.trim() || hPlace.trim()) {
      Alert.alert(t('addEntry'), t('pendingEntry'));
      return;
    }

    setSubmitting(true);
    try {
      await registerDonor({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city: city.trim(),
        age: ageNum,
        gender,
        bloodGroup,
        available,
        history,
        lastDonation: latestDate(history),
        totalDonations: history.length,
      });
      setSuccess(true);
    } catch (err) {
      Alert.alert(t('error'), t('errorRegister') + ' ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>🩸 {t('registerHeading')}</Text>
      <Text style={styles.helper}>{t('registerHelper')}</Text>

      <Field label={'🧑 ' + t('fullName')} value={name} onChangeText={setName} placeholder={t('fullNamePh')} />
      <Field label={'📞 ' + t('phone')} value={phone} onChangeText={setPhone} placeholder={t('phonePh')} keyboardType="number-pad" maxLength={10} />
      <Field
        label={'✉️ ' + t('email')}
        value={email}
        onChangeText={setEmail}
        placeholder={t('emailPh')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Field label={'📍 ' + t('city')} value={city} onChangeText={setCity} placeholder={t('cityPh')} />
      <Field label={'🎂 ' + t('age')} value={age} onChangeText={setAge} placeholder={t('agePh')} keyboardType="number-pad" maxLength={2} />

      <ChipGroup label={t('gender')} options={GENDERS} value={gender} onChange={setGender} renderLabel={label} />
      <ChipGroup label={'🩸 ' + t('bloodGroup')} options={BLOOD_GROUPS} value={bloodGroup} onChange={setBloodGroup} />

      <View style={styles.switchRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>✅ {t('available')}</Text>
          <Text style={styles.hint}>{t('availableHint')}</Text>
        </View>
        <Switch value={available} onValueChange={setAvailable} trackColor={{ true: colors.primary }} />
      </View>

      <View style={styles.historyBox}>
        <Text style={styles.historyTitle}>📅 {t('historyTitle')}</Text>
        <Text style={styles.hint}>{t('historyHint')}</Text>

        {history.map((h, i) => (
          <View key={`${h.date}-${i}`} style={styles.historyRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.historyDate}>{h.date}</Text>
              {h.place ? <Text style={styles.hint}>{h.place}</Text> : null}
            </View>
            <Pressable onPress={() => removeHistory(i)}>
              <Text style={styles.removeText}>{t('remove')}</Text>
            </Pressable>
          </View>
        ))}

        <View style={{ marginTop: spacing.sm }}>
          <Field
            label={'📅 ' + t('historyDate')}
            value={hDate}
            onChangeText={setHDate}
            placeholder="DD/MM/YYYY"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />
          <Field label={'🏥 ' + t('historyPlace')} value={hPlace} onChangeText={setHPlace} />
          <Pressable style={styles.addBtn} onPress={addHistory}>
            <Text style={styles.addBtnText}>+ {t('addEntry')}</Text>
          </Pressable>
        </View>
      </View>

      <Pressable style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>❤️ {t('register')}</Text>}
      </Pressable>
    </ScrollView>

    {success && (
      <View style={styles.overlay}>
        <Text style={styles.bigEmoji}>🎉</Text>
        <Text style={styles.successTitle}>{t('thankYou')}</Text>
        <Text style={styles.successMsg}>🩸 {t('thankYouMsg')}</Text>
        <Pressable style={styles.successBtn} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.submitText}>{t('ok')}</Text>
        </Pressable>
      </View>
    )}
    <Confetti show={success} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.96)', alignItems: 'center', justifyContent: 'center', padding: 32 },
  bigEmoji: { fontSize: 72 },
  successTitle: { fontSize: 30, fontWeight: '800', color: colors.primary, marginTop: 8 },
  successMsg: { fontSize: 16, color: colors.text, textAlign: 'center', marginTop: 6, marginBottom: 24 },
  successBtn: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 48 },
  container: { padding: spacing.lg, paddingBottom: spacing.xl },
  heading: { fontSize: 24, fontWeight: '800', color: colors.text },
  helper: { fontSize: 13, color: colors.muted, marginBottom: spacing.lg },
  label: { fontSize: 13, fontWeight: '600', color: colors.text },
  hint: { fontSize: 12, color: colors.muted },
  switchRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: spacing.md, marginBottom: spacing.md },
  historyBox: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: spacing.md, marginBottom: spacing.lg },
  historyTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  historyRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primaryLight, borderRadius: 8, padding: spacing.sm, marginTop: spacing.sm },
  historyDate: { fontSize: 14, fontWeight: '600', color: colors.text },
  removeText: { color: colors.primary, fontWeight: '700' },
  addBtn: { backgroundColor: colors.primaryLight, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  addBtnText: { color: colors.primary, fontWeight: '700', fontSize: 15 },
  submitBtn: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
