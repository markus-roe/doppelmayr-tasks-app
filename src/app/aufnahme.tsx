import { Stack, router } from 'expo-router';
import { Text, View } from 'react-native';
import { BrandButton } from '@/components/brand-controls';
import { RecordingPanel } from '@/components/recording-panel';
import { ScreenScroll } from '@/components/screen-scroll';
import { useVoiceFinish } from '@/lib/finish-voice';
import { useVoiceRecorder } from '@/lib/use-voice-recorder';
import { checkSteps, useShift } from '@/state/shift';
import { colors } from '@/theme/colors';

export default function AufnahmeScreen() {
  const shift = useShift();
  const task = shift.capture?.taskId ? shift.taskById(shift.capture.taskId) : undefined;
  const step = task?.steps.find((item) => item.kind === 'voice');
  const recorder = useVoiceRecorder();
  const voice = useVoiceFinish();

  return (
    <>
      <Stack.Screen options={{ title: step?.label ?? 'Festhalten' }} />
      <ScreenScroll>
        <View style={{ gap: 4 }}>
          <Text style={{ color: colors.grey3, fontSize: 12, lineHeight: 18 }}>Aufnahme</Text>
          <Text style={{ color: colors.night, fontSize: 16, lineHeight: 24 }}>
            {task ? `${task.title} · ${task.place}` : 'Morgenkontrolle'}
          </Text>
        </View>
        <RecordingPanel
          seconds={recorder.seconds}
          level={recorder.level}
          recording={recorder.recording && !voice.busy}
          processing={voice.busy}
          failed={recorder.failed}
        />
        {voice.error ? (
          <Text style={{ color: colors.night, fontSize: 16, lineHeight: 24 }}>{voice.error}</Text>
        ) : null}
        {voice.busy ? null : (
          <BrandButton
            label="Stopp"
            onPress={() =>
              voice.run(
                recorder.stop,
                shift,
                {
                  kind: 'step',
                  anlage: task?.place,
                  taskTitle: task?.title,
                  stepTitle: step?.label,
                  openChecks: task ? checkSteps(task.steps).filter((item) => !item.done).map((item) => item.label) : [],
                },
                '/ergebnis',
              )
            }
          />
        )}
        <BrandButton label="Abbrechen" variant="text" onPress={() => router.back()} />
      </ScreenScroll>
    </>
  );
}
