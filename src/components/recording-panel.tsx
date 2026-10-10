import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { formatDuration } from '@/components/task-bits';
import { colors } from '@/theme/colors';

const BARS = 15;
const PHASES = ['Aufnahme ist da.', 'Sprache wird gelesen …', 'Aufgabe wird erkannt …'];

export function RecordingPanel({
  seconds,
  level,
  recording,
  failed,
  processing,
}: {
  seconds: number;
  level: number;
  recording: boolean;
  failed: boolean;
  processing?: boolean;
}) {
  const [history, setHistory] = useState<number[]>(() => Array.from({ length: BARS }, () => 0));
  const [lastLevel, setLastLevel] = useState(level);
  const [phase, setPhase] = useState(0);
  const pulse = useSharedValue(0.4);

  if (recording && level !== lastLevel) {
    setLastLevel(level);
    setHistory((current) => [...current.slice(1), level]);
  }

  useEffect(() => {
    if (!processing) return;
    pulse.value = withRepeat(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }), -1, true);
    const timer = setInterval(() => setPhase((current) => (current + 1) % PHASES.length), 1600);
    return () => clearInterval(timer);
  }, [processing, pulse]);

  const pulseStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View
      style={{
        backgroundColor: colors.urban,
        borderRadius: 4,
        borderCurve: 'continuous',
        padding: 24,
        gap: 16,
        alignItems: 'center',
      }}
    >
      {processing ? (
        <Animated.View style={[{ height: 44, justifyContent: 'center' }, pulseStyle]}>
          <ActivityIndicator size="large" color={colors.alpine} />
        </Animated.View>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 44 }}>
          {history.map((value, index) => (
            <View
              key={index}
              style={{
                width: 6,
                height: 4 + value * 40,
                backgroundColor: index === BARS - 1 ? colors.alpine : colors.night,
                opacity: 0.35 + (index / BARS) * 0.65,
                borderRadius: 3,
              }}
            />
          ))}
        </View>
      )}
      <Text style={{ color: colors.night, fontSize: 16, lineHeight: 24, textAlign: 'center' }}>
        {failed
          ? 'Mikrofon nicht verfügbar'
          : processing
            ? PHASES[phase]
            : recording
              ? 'Aufnahme läuft'
              : 'Mikrofon startet …'}
      </Text>
      <Text
        style={{
          color: colors.alpine,
          fontSize: 28,
          lineHeight: 34,
          fontWeight: '700',
          fontVariant: ['tabular-nums'],
        }}
      >
        {formatDuration(seconds)}
      </Text>
    </View>
  );
}
