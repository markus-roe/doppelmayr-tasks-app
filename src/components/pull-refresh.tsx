import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  cancelAnimation,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Logo, LogoMark } from '@/components/task-bits';
import { colors } from '@/theme/colors';

const PULL = 76;

export function PullRefresh({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const pull = useSharedValue(0);
  const spin = useSharedValue(0);
  const busy = useSharedValue(0);

  const finishRefresh = () => {
    cancelAnimation(spin);
    spin.value = withTiming(Math.ceil(spin.value), { duration: 420, easing: Easing.out(Easing.cubic) });
    busy.value = 0;
  };

  const startRefresh = () => {
    if (busy.value === 1) return;
    busy.value = 1;
    spin.value = pull.value / (PULL * 1.8);
    spin.value = withRepeat(withTiming(spin.value + 1, { duration: 2200, easing: Easing.linear }), -1, false);
    setTimeout(finishRefresh, 1600);
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      pull.value = Math.max(0, -event.contentOffset.y);
    },
    onEndDrag: () => {
      if (busy.value === 0 && pull.value >= PULL) runOnJS(startRefresh)();
    },
  });

  const loaderStyle = useAnimatedStyle(() => {
    const t = Math.min(1, pull.value / PULL);
    return {
      opacity: busy.value === 1 ? 0.72 : Math.min(0.72, pull.value / 22),
      transform: [
        { scale: 0.86 + t * 0.14 },
        { rotate: `${(busy.value === 1 ? spin.value : pull.value / (PULL * 1.8)) * 360}deg` },
      ],
    };
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.snow }}>
      <View
        style={{
          paddingTop: process.env.EXPO_OS === 'web' ? 64 : Math.max(insets.top, 8),
          paddingHorizontal: 24,
          paddingBottom: 12,
          backgroundColor: colors.snow,
        }}
      >
        <Logo />
      </View>
      <View style={{ flex: 1, backgroundColor: colors.snow }}>
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              top: 12,
              left: 0,
              right: 0,
              alignItems: 'center',
            },
            loaderStyle,
          ]}
        >
          <LogoMark size={36} />
        </Animated.View>
        <Animated.ScrollView
          contentInsetAdjustmentBehavior="never"
          alwaysBounceVertical
          bounces
          scrollEventThrottle={16}
          onScroll={onScroll}
          style={{ backgroundColor: 'transparent' }}
          contentContainerStyle={{
            width: '100%',
            maxWidth: 480,
            alignSelf: 'center',
            paddingHorizontal: 24,
            paddingBottom: insets.bottom + (process.env.EXPO_OS === 'ios' ? 108 : 72),
            gap: 20,
            flexGrow: 1,
            backgroundColor: colors.snow,
          }}
        >
          {children}
        </Animated.ScrollView>
      </View>
    </View>
  );
}
