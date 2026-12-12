import { DefaultTheme, router, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text } from 'react-native';
import { ShiftProvider } from '@/state/shift';
import { colors } from '@/theme/colors';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.alpine,
    background: colors.snow,
    card: colors.snow,
    text: colors.night,
    border: colors.grey1,
    notification: colors.alpine,
  },
};

function HomeBack() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Zurück"
      onPress={() => router.dismissTo('/')}
      hitSlop={8}
      style={{ cursor: 'pointer', minWidth: 44, minHeight: 44, justifyContent: 'center' }}
    >
      <Text style={{ color: colors.alpine, fontSize: 32, lineHeight: 34 }}>‹</Text>
    </Pressable>
  );
}

function stackHeader({ navigation }: { navigation: { canGoBack: () => boolean } }) {
  return {
    headerShown: true,
    headerTintColor: colors.alpine,
    headerBackButtonDisplayMode: 'minimal' as const,
    headerShadowVisible: false,
    headerStyle: { backgroundColor: colors.snow },
    headerTitleStyle: { color: colors.night, fontWeight: '600' as const },
    contentStyle: { backgroundColor: colors.snow },
    ...(navigation.canGoBack() ? {} : { headerLeft: () => <HomeBack /> }),
  };
}

export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <ShiftProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
            headerTintColor: colors.alpine,
            headerBackButtonDisplayMode: 'minimal',
            headerShadowVisible: false,
            headerStyle: { backgroundColor: colors.snow },
            headerTitleStyle: { color: colors.night, fontWeight: '600' },
            contentStyle: { backgroundColor: colors.snow },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="medien" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          <Stack.Screen name="aufgabe/[id]" options={stackHeader} />
          <Stack.Screen name="bearbeiten" options={stackHeader} />
          <Stack.Screen name="aufnahme" options={stackHeader} />
          <Stack.Screen name="ergebnis" options={stackHeader} />
          <Stack.Screen name="neue-aufgabe" options={stackHeader} />
          <Stack.Screen name="neu-ergebnis" options={stackHeader} />
          <Stack.Screen name="uebergabe" options={stackHeader} />
          <Stack.Screen
            name="hilfe"
            options={{
              presentation: 'formSheet',
              headerShown: false,
              sheetGrabberVisible: true,
              sheetAllowedDetents: 'fitToContents',
              sheetCornerRadius: 12,
            }}
          />
          <Stack.Screen
            name="fertig"
            options={{
              presentation: 'formSheet',
              headerShown: false,
              sheetGrabberVisible: true,
              sheetAllowedDetents: 'fitToContents',
              sheetCornerRadius: 12,
            }}
          />
        </Stack>
      </ShiftProvider>
    </ThemeProvider>
  );
}
