import { Stack } from 'expo-router';
import { colors } from '@/theme/colors';

export const unstable_settings = {
  anchor: 'index',
};

export default function HeuteLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.alpine,
        headerBackButtonDisplayMode: 'minimal',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.snow },
        headerTitleStyle: { color: colors.night, fontWeight: '600' },
        contentStyle: { backgroundColor: colors.snow },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  );
}
