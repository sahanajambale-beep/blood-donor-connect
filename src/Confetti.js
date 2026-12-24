import React, { useEffect, useMemo } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';

const COLORS = ['#B91C1C', '#F87171', '#FBBF24', '#34D399', '#60A5FA', '#F472B6', '#FFFFFF'];
const PIECES = 40;

// Pure-JS confetti rain (no extra package needed). Set show={true} to play it once.
export default function Confetti({ show, onDone }) {
  const { width, height } = Dimensions.get('window');

  const pieces = useMemo(
    () =>
      Array.from({ length: PIECES }, (_, i) => ({
        key: i,
        left: Math.random() * width,
        size: 8 + Math.random() * 8,
        color: COLORS[i % COLORS.length],
        delay: Math.random() * 700,
        duration: 1800 + Math.random() * 1400,
        sway: (Math.random() - 0.5) * 140,
        spins: 2 + Math.random() * 4,
        round: Math.random() > 0.5,
        anim: new Animated.Value(0),
      })),
    [show, width]
  );

  useEffect(() => {
    if (!show) return undefined;
    const run = Animated.parallel(
      pieces.map((p) =>
        Animated.timing(p.anim, {
          toValue: 1,
          duration: p.duration,
          delay: p.delay,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        })
      )
    );
    run.start(({ finished }) => {
      if (finished && onDone) onDone();
    });
    return () => run.stop();
  }, [show, pieces]);

  if (!show) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p) => (
        <Animated.View
          key={p.key}
          style={{
            position: 'absolute',
            left: p.left,
            top: 0,
            width: p.size,
            height: p.round ? p.size : p.size * 0.5,
            borderRadius: p.round ? p.size / 2 : 2,
            backgroundColor: p.color,
            opacity: p.anim.interpolate({ inputRange: [0, 0.8, 1], outputRange: [1, 1, 0] }),
            transform: [
              { translateY: p.anim.interpolate({ inputRange: [0, 1], outputRange: [-40, height + 40] }) },
              { translateX: p.anim.interpolate({ inputRange: [0, 1], outputRange: [0, p.sway] }) },
              { rotate: p.anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spins * 360}deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}
