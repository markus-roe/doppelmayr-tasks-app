import { Stack, router } from 'expo-router';
import { Text, View } from 'react-native';
import { BrandButton } from '@/components/brand-controls';
import { RecordingPanel } from '@/components/recording-panel';
import { ScreenScroll } from '@/components/screen-scroll';
import { useVoiceFinish } from '@/lib/finish-voice';
import { useVoiceRecorder } from '@/lib/use-voice-recorder';
import { useShift } from '@/state/shift';
import { colors } from '@/theme/colors';

export default function NeueAufgabeScreen() {
  const shift = useShift();
  const incident = shift.capture?.kind !== 'todo';
  const recorder = useVoiceRecorder();
  const voice = useVoiceFinish();

  return (
    <>
      <Stack.Screen options={{ title: incident ? 'Störung melden' : 'Neue Aufgabe' }} />
      <ScreenScroll>
        <View style={{ gap: 4 }}>
          <Text style={{ color: colors.grey3, fontSize: 12, lineHeight: 18 }}>Aufnahme</Text>
          <Text style={{ color: colors.night, fontSize: 16, lineHeight: 24 }}>
            {incident
              ? 'Sag, was passiert ist und wo. Kommt mit hoher Priorität ganz oben auf Heute.'
              : 'Sag, was zu tun ist und wo. Kommt auf die Liste für heute.'}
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
                  kind: incident ? 'incident' : 'todo',
                  anlage: '6-CLD Schneefeld',
                },
                '/neu-ergebnis',
              )
            }
          />
        )}
        <BrandButton label="Abbrechen" variant="text" onPress={() => router.back()} />
      </ScreenScroll>
    </>
  );
}
