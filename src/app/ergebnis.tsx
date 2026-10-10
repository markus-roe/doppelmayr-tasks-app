import { Stack, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BrandButton, BrandCheckbox } from '@/components/brand-controls';
import { AudioPreview } from '@/components/task-bits';
import { ScreenScroll } from '@/components/screen-scroll';
import { successHaptic } from '@/lib/haptic';
import { matchDoneChecks, newCheckLabels } from '@/lib/voice-apply';
import { useShift } from '@/state/shift';
import { colors } from '@/theme/colors';

export default function ErgebnisScreen() {
  const shift = useShift();
  const task = shift.capture?.taskId ? shift.taskById(shift.capture.taskId) : undefined;
  const voice = task?.steps.find((step) => step.kind === 'voice');
  const seconds = shift.capture?.seconds ?? 0;
  const extracted = shift.capture?.extraction;
  const suggestedDone = useMemo(
    () => (task ? matchDoneChecks(task, extracted, shift.capture?.transcript) : []),
    [task, extracted, shift.capture?.transcript],
  );
  const suggestedAdd = useMemo(
    () => (task ? newCheckLabels(task, extracted, shift.capture?.transcript) : []),
    [task, extracted, shift.capture?.transcript],
  );
  const [completePick, setCompletePick] = useState<string[] | null>(null);
  const [addPick, setAddPick] = useState<string[] | null>(null);
  const completeIds = completePick ?? suggestedDone;
  const addLabels = addPick ?? suggestedAdd;

  return (
    <>
      <Stack.Screen options={{ title: voice?.label ?? 'Festhalten' }} />
      <ScreenScroll>
        <Text style={{ color: colors.night, fontSize: 16, lineHeight: 24 }}>{task ? task.title : 'Aufgabe'}</Text>
        {shift.capture?.voiceDemo && shift.capture.voiceWarnung ? (
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>{shift.capture.voiceWarnung}</Text>
        ) : null}
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Sprachnotiz</Text>
          <AudioPreview
            uri={shift.capture?.audioUri}
            seconds={seconds}
            transcript={shift.capture?.transcript}
          />
        </View>
        {extracted?.massnahme ? (
          <View style={{ gap: 6 }}>
            <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Aus der Sprache</Text>
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>{extracted.massnahme}</Text>
          </View>
        ) : null}
        {task && suggestedDone.length > 0 ? (
          <View style={{ gap: 4 }}>
            <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Als erledigt</Text>
            {suggestedDone.map((id) => {
              const step = task.steps.find((item) => item.id === id);
              if (!step) return null;
              const on = completeIds.includes(id);
              return (
                <Pressable
                  key={id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  onPress={() =>
                    setCompletePick((current) => {
                      const next = current ?? suggestedDone;
                      return next.includes(id) ? next.filter((item) => item !== id) : [...next, id];
                    })
                  }
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    minHeight: 48,
                    opacity: pressed ? 0.72 : 1,
                    cursor: 'pointer',
                  })}
                >
                  <BrandCheckbox value={on} />
                  <Text style={{ flex: 1, color: colors.night, fontSize: 16, lineHeight: 24 }}>{step.label}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        {suggestedAdd.length > 0 ? (
          <View style={{ gap: 4 }}>
            <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Neu dazu</Text>
            {suggestedAdd.map((label) => {
              const on = addLabels.includes(label);
              return (
                <Pressable
                  key={label}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  onPress={() =>
                    setAddPick((current) => {
                      const next = current ?? suggestedAdd;
                      return next.includes(label) ? next.filter((item) => item !== label) : [...next, label];
                    })
                  }
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    minHeight: 48,
                    opacity: pressed ? 0.72 : 1,
                    cursor: 'pointer',
                  })}
                >
                  <BrandCheckbox value={on} />
                  <Text style={{ flex: 1, color: colors.night, fontSize: 16, lineHeight: 24 }}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        <View style={{ gap: 8 }}>
          <BrandButton
            label="Speichern"
            onPress={() => {
              const result = shift.saveObservation({ completeIds, addLabels });
              successHaptic();
              if (!task) {
                router.dismissTo('/');
                return;
              }
              router.dismissTo(`/aufgabe/${task.id}`);
              if (result.completed) {
                const id = task.id;
                setTimeout(() => {
                  router.push({ pathname: '/fertig', params: { id } });
                }, 720);
              }
            }}
          />
          <BrandButton label="Nochmal aufnehmen" variant="outlined" onPress={() => router.replace('/aufnahme')} />
        </View>
      </ScreenScroll>
    </>
  );
}
