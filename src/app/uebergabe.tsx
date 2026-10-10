import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BrandButton, BrandCheckbox, BrandField } from '@/components/brand-controls';
import { ScreenScroll } from '@/components/screen-scroll';
import { successHaptic } from '@/lib/haptic';
import { openTasks, useShift } from '@/state/shift';
import { colors } from '@/theme/colors';

export default function UebergabeScreen() {
  const shift = useShift();
  const open = openTasks(shift.tasks);
  const [note, setNote] = useState('');
  const [informed, setInformed] = useState(false);

  return (
    <>
      <Stack.Screen options={{ title: 'Schicht übergeben' }} />
      <ScreenScroll>
        <Text style={{ color: colors.night, fontSize: 16, lineHeight: 24 }}>
          Für die nächste Schicht. Offenes bleibt sichtbar, Haken bleiben.
        </Text>

        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>
            Noch offen · {open.length}
          </Text>
          {open.length === 0 ? (
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>Alle Aufgaben erledigt.</Text>
          ) : (
            open.map((task) => (
              <View key={task.id} style={{ gap: 2, paddingVertical: 6 }}>
                <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>{task.title}</Text>
                <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>{task.place}</Text>
              </View>
            ))
          )}
        </View>

        <BrandField
          label="Für die Nächste"
          value={note}
          onChange={setNote}
          multiline
          placeholder="Was noch offen ist, wo, worauf achten."
        />

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: informed }}
          onPress={() => setInformed((value) => !value)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            minHeight: 48,
            opacity: pressed ? 0.72 : 1,
            cursor: 'pointer',
          })}
        >
          <BrandCheckbox value={informed} />
          <Text style={{ flex: 1, color: colors.night, fontSize: 16, lineHeight: 22 }}>
            Betriebsleiter ist informiert
          </Text>
        </Pressable>

        <View style={{ gap: 8 }}>
          <BrandButton
            label="Übergeben"
            onPress={() => {
              shift.handOver({ note, informed });
              successHaptic();
              router.back();
            }}
          />
          <BrandButton label="Abbrechen" variant="text" onPress={() => router.back()} />
        </View>
      </ScreenScroll>
    </>
  );
}
