import { Stack, router, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandButton, BrandCheckbox } from '@/components/brand-controls';
import { CableProgress, stepStates } from '@/components/cable-progress';
import { ShiftTimeline } from '@/components/shift-timeline';
import { LineSketch } from '@/components/line-sketch';
import { AttachedMedia, Badge, Disclosure, TaskBadges } from '@/components/task-bits';
import { spotById } from '@/lib/plant-line';
import { selectionHaptic, successHaptic } from '@/lib/haptic';
import { takeMedia } from '@/lib/take-media';
import { checkSteps, useShift, type VoiceStep } from '@/state/shift';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';

function Section({
  label,
  aside,
  children,
}: {
  label: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View
      style={{
        backgroundColor: colors.snow,
        borderRadius: radius.card,
        borderCurve: 'continuous',
        padding: 16,
        gap: 12,
        borderWidth: 1,
        borderColor: colors.grey1,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>{label}</Text>
        {aside}
      </View>
      {children}
    </View>
  );
}

export default function AufgabeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const shift = useShift();
  const task = shift.taskById(id);
  if (!task) {
    return (
      <View style={{ flex: 1, padding: 24 }}>
        <Text style={{ color: colors.night }}>Diese Aufgabe liegt nicht auf der Schicht.</Text>
      </View>
    );
  }

  const progress = shift.progress(task);
  const checks = checkSteps(task.steps);
  const openIndex = checks.findIndex((step) => !step.done);
  const voice = task.steps.find((step): step is VoiceStep => step.kind === 'voice');
  const log = shift.timeline.filter((entry) => entry.taskId === task.id);

  return (
    <>
      <Stack.Screen
        options={{
          title: task.title,
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Aufgabe bearbeiten"
              onPress={() => router.push({ pathname: '/bearbeiten', params: { id: task.id } })}
              style={{ cursor: 'pointer', minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 }}
            >
              <Text style={{ color: colors.alpine, fontSize: 17, lineHeight: 22 }}>Ändern</Text>
            </Pressable>
          ),
        }}
      />
      <View style={{ flex: 1, backgroundColor: colors.snow }}>
        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 4,
            paddingBottom: 10,
            borderBottomWidth: 1,
            borderBottomColor: colors.urban,
            gap: 6,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22, flex: 1 }}>{task.place}</Text>
            <TaskBadges task={task} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ color: colors.night, fontSize: 13, lineHeight: 18, fontWeight: '600' }}>
              {progress.done} von {progress.total}
            </Text>
            <Text style={{ color: colors.alpine, fontSize: 13, lineHeight: 18, fontWeight: '600' }}>
              {progress.current ? `Jetzt · ${progress.current.label}` : 'Fertig'}
            </Text>
          </View>
          <CableProgress compact states={stepStates(checks, openIndex)} />
        </View>

        <ScrollView
          contentInsetAdjustmentBehavior="never"
          style={{ backgroundColor: colors.urban }}
          contentContainerStyle={{
            width: '100%',
            maxWidth: 480,
            alignSelf: 'center',
            paddingHorizontal: 16,
            paddingTop: 20,
            paddingBottom: insets.bottom + (process.env.EXPO_OS === 'ios' ? 108 : 72),
            gap: 16,
          }}
        >
          {task.priority === 'hoch' && task.status !== 'erledigt' ? (
            <BrandButton label="Hilfe holen" onPress={() => router.push('/hilfe')} />
          ) : null}

          <Section label="Lage">
            <LineSketch here={task.spotId} />
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>
              {spotById(task.spotId)?.name ?? 'Ganze Bahn · Tal bis Berg'}
            </Text>
            <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>
              {spotById(task.spotId)?.hint ?? 'Morgenrunde über die ganze 6-CLD. Stationen und Seil von Tal nach Berg.'}
            </Text>
          </Section>

          <Section label="Schritte">
            <View style={{ gap: 2 }}>
              {checks.map((step) => {
                const current = progress.current?.id === step.id;
                return (
                  <Pressable
                    key={step.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: step.done }}
                    onPress={() => {
                      const finishing =
                        !step.done && checks.filter((item) => !item.done).every((item) => item.id === step.id);
                      shift.toggleCheck(task.id, step.id, !step.done);
                      if (finishing) {
                        successHaptic();
                        const id = task.id;
                        setTimeout(() => {
                          router.push({ pathname: '/fertig', params: { id } });
                        }, 720);
                        return;
                      }
                      selectionHaptic();
                    }}
                    style={({ pressed }) => ({
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      minHeight: 48,
                      opacity: pressed ? 0.72 : 1,
                      cursor: 'pointer',
                    })}
                  >
                    <BrandCheckbox value={step.done} />
                    <Text
                      style={{
                        flex: 1,
                        color: current ? colors.alpine : colors.night,
                        fontSize: 16,
                        lineHeight: 22,
                        fontWeight: current ? '600' : '400',
                      }}
                    >
                      {step.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {task.note ? (
              <Text selectable style={{ color: colors.grey3, fontSize: 15, lineHeight: 22 }}>
                {task.note}
              </Text>
            ) : null}
          </Section>

          {voice ? (
            <Section label="Festhalten" aside={<Badge label="Optional" tone="grey" />}>
              <Text style={{ color: colors.grey3, fontSize: 13, lineHeight: 18 }}>{voice.hint}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <BrandButton
                    label="Sprechen"
                    icon="mic"
                    variant="outlined"
                    onPress={() => {
                      shift.beginCapture({ kind: 'step', taskId: task.id, media: [], seconds: 0 });
                      router.push('/aufnahme');
                    }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <BrandButton
                    label="Foto"
                    icon="camera"
                    variant="outlined"
                    onPress={() => {
                      void takeMedia('photo').then((media) => {
                        if (!media) return;
                        shift.attachMedia(task.id, { kind: 'photo', uri: media.uri, seconds: 0 });
                      });
                    }}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <BrandButton
                    label="Video"
                    icon="video"
                    variant="outlined"
                    onPress={() => {
                      void takeMedia('video').then((media) => {
                        if (!media) return;
                        shift.attachMedia(task.id, {
                          kind: 'video',
                          uri: media.uri,
                          seconds: media.seconds,
                        });
                      });
                    }}
                  />
                </View>
              </View>
              <AttachedMedia items={voice.media} onRemove={(id) => shift.removeMedia(task.id, id)} />
            </Section>
          ) : null}

          {log.length > 0 ? (
            <Section label="Verlauf">
              <Disclosure
                label={`${log.length} ${log.length === 1 ? 'Eintrag' : 'Einträge'}`}
                detail={log[log.length - 1]?.label}
              >
                <ShiftTimeline entries={log} thumbs={false} />
              </Disclosure>
            </Section>
          ) : null}
        </ScrollView>
      </View>
    </>
  );
}
