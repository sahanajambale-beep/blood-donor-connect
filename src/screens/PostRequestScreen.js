import React, { useState } from 'react';
import { StyleSheet, Pressable, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { colors, spacing } from '../theme';
import { postRequest } from '../firebase';
import { Text, Field, ChipGroup } from '../components';
import { BLOOD_GROUPS, isValidEmail } from '../utils';
import { useLang } from '../i18n';

const URGENCY = ['Within 24 hrs', 'Within a week', 'Planned surgery'];

export default function PostRequestScreen({ navigation }) {
  const { t, label } = useLang();
  const [patientName, setPatientName] = useState('');
  const [hospital, setHospital] = useState('');
  const [doctorWard, setDoctorWard] = useState('');
  const [city, setCity] = useState('');
  const [contact, setContact] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [unitsNeeded, setUnitsNeeded] = useState('1');
  const [notes, setNotes] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [urgency, setUrgency] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!patientName.trim() || !hospital.trim() || !city.trim() || !contact.trim() || !bloodGroup || !urgency) {
      Alert.alert(t('missingInfoTitle'), t('missingInfoMsg'));
      return;
    }
    if (!/^\d{10}$/.test(contact.trim())) {
      Alert.alert(t('invalidPhone'), t('invalidPhoneMsg'));
      return;
    }
    if (contactEmail.trim() && !isValidEmail(contactEmail)) {
      Alert.alert(t('invalidEmail'), t('invalidEmailMsg'));
      return;
    }
    const units = Number(unitsNeeded);
    if (!Number.isInteger(units) || units < 1 || units > 20) {
      Alert.alert(t('error'), t('invalidUnitsMsg'));
      return;
    }

    setSubmitting(true);
    try {
      await postRequest({
        patientName: patientName.trim(),
        hospital: hospital.trim(),
        doctorWard: doctorWard.trim(),
        city: city.trim(),
        contact: contact.trim(),
        contactEmail: contactEmail.trim(),
        bloodGroup,
        unitsNeeded: units,
        urgency,
        notes: notes.trim(),
      });
      Alert.alert('✅ ' + t('requestPosted'), t('requestPostedMsg'), [
        { text: t('ok'), onPress: () => navigation.navigate('Requests') },
      ]);
    } catch (err) {
      Alert.alert(t('error'), t('errorPost') + ' ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.heading}>🆘 {t('postHeading')}</Text>
      <Text style={styles.helper}>{t('postHelper')}</Text>

      <Field label={'🧑 ' + t('patientName')} value={patientName} onChangeText={setPatientName} placeholder={t('patientNamePh')} />
      <Field label={'🏥 ' + t('hospital')} value={hospital} onChangeText={setHospital} placeholder={t('hospitalPh')} />
      <Field label={'🩺 ' + t('doctorWard')} value={doctorWard} onChangeText={setDoctorWard} placeholder={t('doctorWardPh')} />
      <Field label={'📍 ' + t('city')} value={city} onChangeText={setCity} placeholder={t('cityPh')} />
      <Field label={'📞 ' + t('contactNumber')} value={contact} onChangeText={setContact} placeholder={t('contactPh')} keyboardType="number-pad" maxLength={10} />
      <Field
        label={'✉️ ' + t('contactEmail')}
        value={contactEmail}
        onChangeText={setContactEmail}
        placeholder={t('emailPh')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <ChipGroup label={'🩸 ' + t('bloodNeeded')} options={BLOOD_GROUPS} value={bloodGroup} onChange={setBloodGroup} />

      <Field label={'🔢 ' + t('units')} value={unitsNeeded} onChangeText={setUnitsNeeded} placeholder={t('unitsPh')} keyboardType="number-pad" maxLength={2} />

      <ChipGroup label={'⏱️ ' + t('urgency')} options={URGENCY} value={urgency} onChange={setUrgency} renderLabel={label} />

      <Field
        label={'📝 ' + t('notes')}
        value={notes}
        onChangeText={setNotes}
        placeholder={t('notesPh')}
        multiline
        maxLength={200}
        hint={t('notesHint')}
      />

      <Pressable style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
        {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>🚨 {t('postBtn')}</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, paddingBottom: spacing.xl },
  heading: { fontSize: 24, fontWeight: '800', color: colors.text },
  helper: { fontSize: 13, color: colors.muted, marginBottom: spacing.lg },
  submitBtn: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: spacing.sm },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
