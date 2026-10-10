import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BrandButton, BrandCheckbox, BrandField } from '@/components/brand-controls';
import { Icon } from '@/components/media-icons';
import { ScreenScroll } from '@/components/screen-scroll';
import { successHaptic } from '@/lib/haptic';
import { plantLine, spotById } from '@/lib/plant-line';
import { checkSteps, useShift } from '@/state/shift';
import { colors } from '@/theme/colors';

export default function BearbeitenScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const shift = useShift();
  const task = shift.taskById(id);
  const [title, setTitle] = useState(task?.title ?? '');
  const [place, setPlace] = useState(task?.place ?? '');
  const [note, setNote] = useState(task?.note ?? '');
  const [hoch, setHoch] = useState(task?.priority === 'hoch');
  const [spotId, setSpotId] = useState(task?.spotId);
  const [checks, setChecks] = useState<{ key: string; id?: string; label: string }[]>(
    () =>
      checkSteps(task?.steps ?? []).map((step) => ({
        key: step.id,
        id: step.id,
        label: step.label,
      })),
  );

  if (!task) {
    return (
      <View style={{ flex: 1, padding: 24 }}>
        <Text style={{ color: colors.night }}>Diese Aufgabe liegt nicht auf der Schicht.</Text>
      </View>
    );
  }

  const canSave = title.trim().length > 0 && place.trim().length > 0 && checks.some((check) => check.label.trim());

  return (
    <>
      <Stack.Screen options={{ title: 'Aufgabe bearbeiten' }} />
      <ScreenScroll>
        <BrandField label="Titel" value={title} onChange={setTitle} />
        <BrandField label="Ort" value={place} onChange={setPlace} />

        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Auf der Bahn</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: !spotId }}
              onPress={() => setSpotId(undefined)}
              style={({ pressed }) => ({
                minHeight: 40,
                paddingHorizontal: 12,
                justifyContent: 'center',
                borderRadius: 4,
                borderCurve: 'continuous',
                borderWidth: 1,
                borderColor: !spotId ? colors.alpine : colors.grey1,
                backgroundColor: !spotId ? colors.blueWash : colors.snow,
                opacity: pressed ? 0.75 : 1,
                cursor: 'pointer',
              })}
            >
              <Text style={{ color: colors.night, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Bahn</Text>
            </Pressable>
            {plantLine.map((spot) => {
              const on = spotId === spot.id;
              return (
                <Pressable
                  key={spot.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    setSpotId(spot.id);
                    setPlace(spotById(spot.id)?.name ?? spot.name);
                  }}
                  style={({ pressed }) => ({
                    minHeight: 40,
                    paddingHorizontal: 12,
                    justifyContent: 'center',
                    borderRadius: 4,
                    borderCurve: 'continuous',
                    borderWidth: 1,
                    borderColor: on ? colors.alpine : colors.grey1,
                    backgroundColor: on ? colors.blueWash : colors.snow,
                    opacity: pressed ? 0.75 : 1,
                    cursor: 'pointer',
                  })}
                >
                  <Text style={{ color: colors.night, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>
                    {spot.mark}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <BrandField label="Notiz" value={note} onChange={setNote} multiline />

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: hoch }}
          onPress={() => setHoch((value) => !value)}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            minHeight: 48,
            opacity: pressed ? 0.72 : 1,
            cursor: 'pointer',
          })}
        >
          <BrandCheckbox value={hoch} />
          <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>Hohe Priorität</Text>
        </Pressable>

        <View style={{ gap: 10 }}>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Schritte</Text>
          {checks.map((check, index) => (
            <View key={check.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <BrandField
                value={check.label}
                onChange={(label) =>
                  setChecks((current) => current.map((item) => (item.key === check.key ? { ...item, label } : item)))
                }
                placeholder={`Schritt ${index + 1}`}
                style={{ flex: 1 }}
              />
              {checks.length > 1 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${check.label || `Schritt ${index + 1}`} entfernen`}
                  onPress={() => setChecks((current) => current.filter((item) => item.key !== check.key))}
                  style={({ pressed }) => ({
                    width: 44,
                    minHeight: 48,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: pressed ? 0.6 : 1,
                    cursor: 'pointer',
                  })}
                >
                  <Icon name="close" color={colors.grey3} size={20} />
                </Pressable>
              ) : null}
            </View>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              setChecks((current) => [...current, { key: `neu-${Date.now()}`, label: '' }])
            }
            style={({ pressed }) => ({
              minHeight: 44,
              justifyContent: 'center',
              opacity: pressed ? 0.7 : 1,
              cursor: 'pointer',
            })}
          >
            <Text style={{ color: colors.alpine, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>
              Schritt hinzufügen
            </Text>
          </Pressable>
        </View>

        <View style={{ gap: 8 }}>
          <BrandButton
            label="Speichern"
            onPress={() => {
              if (!canSave) return;
              shift.updateTask(task.id, { title, place, note, hoch, spotId, checks });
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
