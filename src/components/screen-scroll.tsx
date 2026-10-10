import { ScrollView, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

export function ScreenScroll({
  children,
  topInset = false,
  style,
}: {
  children: ReactNode;
  topInset?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1 }}
      automaticallyAdjustContentInsets={false}
      contentInsetAdjustmentBehavior="never"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={[
        {
          width: '100%',
          maxWidth: 480,
          alignSelf: 'center',
          paddingTop: topInset ? (process.env.EXPO_OS === 'web' ? 64 : 8) : 0,
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + (process.env.EXPO_OS === 'ios' ? 108 : 72),
          gap: 20,
        },
        style,
      ]}
    >
      {children}
    </ScrollView>
  );
}
