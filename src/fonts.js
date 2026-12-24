// Baloo 2 covers English + Hindi (Devanagari). Baloo Tamma 2 covers Kannada.
export function fontFamilyFor(lang, weight) {
  const prefix = lang === 'kn' ? 'BalooTamma2' : 'Baloo2';
  const w = String(weight || '400');
  let suffix = '400Regular';
  if (w === '500') suffix = '500Medium';
  else if (w === '600') suffix = '600SemiBold';
  else if (w === '700' || w === 'bold') suffix = '700Bold';
  else if (w === '800' || w === '900') suffix = '800ExtraBold';
  return `${prefix}_${suffix}`;
}
