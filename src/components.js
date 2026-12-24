import React from 'react';
import {
  View,
  Text as RNText,
  TextInput as RNTextInput,
  Pressable,
  StyleSheet,
} from 'react-native';
import { colors, spacing } from './theme';
import { useLang, LANGS } from './i18n';
import { fontFamilyFor } from './fonts';

// Drop-in replacement for <Text>. Applies the Baloo font for the current
// language and maps fontWeight to the matching font file.
export function Text({ style, ...props }) {
  const { lang } = useLang();
  const flat = StyleSheet.flatten(style) || {};
  const fontFamily = fontFamilyFor(lang, flat.fontWeight);
  return <RNText {...props} style={[style, { fontFamily, fontWeight: 'normal' }]} />;
}

export function TextInput({ style, ...props }) {
  const { lang } = useLang();
  return (
    <RNTextInput
      {...props}
      style={[style, { fontFamily: fontFamilyFor(lang, '400') }]}
    />
  );
}

export function Field({ label, hint, ...props }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, props.multiline && styles.multiline]}
        placeholderTextColor="#9CA3AF"
        {...props}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function ChipGroup({ label, options, value, onChange, renderLabel }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={styles.row}>
        {options.map((o) => (
          <Pressable
            key={o}
            onPress={() => onChange(o)}
            style={[styles.chip, value === o && styles.chipSelected]}
          >
            <Text style={[styles.chipText, value === o && styles.chipTextSelected]}>
              {renderLabel ? renderLabel(o) : o}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function LanguageSwitcher() {
  const { lang, setLang, t } = useLang();
  return (
    <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.sm }}>
      <Text style={styles.label}>🌐 {t('language')}</Text>
      <View style={styles.row}>
        {LANGS.map((l) => (
          <Pressable
            key={l.code}
            onPress={() => setLang(l.code)}
            style={[styles.chip, lang === l.code && styles.chipSelected]}
          >
            <Text style={[styles.chipText, lang === l.code && styles.chipTextSelected]}>
              {l.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
  },
  multiline: { minHeight: 80, textAlignVertical: 'top' },
  hint: { fontSize: 12, color: colors.muted, marginTop: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600' },
  chipTextSelected: { color: '#fff' },
});
