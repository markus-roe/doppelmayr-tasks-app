import { Stack, router } from 'expo-router';
import { Text, View } from 'react-native';
import { BrandButton } from '@/components/brand-controls';
import { ScreenScroll } from '@/components/screen-scroll';
import { successHaptic } from '@/lib/haptic';
import { AttachedMedia, AudioPreview, Badge } from '@/components/task-bits';
import { draftFromCapture, useShift } from '@/state/shift';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';

export default function NeuErgebnisScreen() {
  const shift = useShift();
  const draft = draftFromCapture(shift.capture);
  const extracted = shift.capture?.extraction;
  const title = draft.title;
  const place = draft.place;
  const hoch = draft.hoch;
  const media = shift.capture?.media ?? [];

  return (
    <>
      <Stack.Screen options={{ title }} />
      <ScreenScroll>
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.night, fontSize: 16, lineHeight: 24 }}>{place}</Text>
          <View style={{ flexDirection: 'row' }}>
            <Badge label={hoch ? 'Priorität hoch' : 'Heute'} tone={hoch ? 'night' : 'grey'} />
          </View>
        </View>
        {shift.capture?.voiceDemo && shift.capture.voiceWarnung ? (
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20 }}>{shift.capture.voiceWarnung}</Text>
        ) : null}
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Sprachnotiz</Text>
          <AudioPreview
            uri={shift.capture?.audioUri}
            seconds={shift.capture?.seconds ?? 0}
            transcript={shift.capture?.transcript ?? draft.transcript}
          />
        </View>
        {extracted ? (
          <View style={{ gap: 6 }}>
            <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Aus der Sprache</Text>
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 22 }}>{extracted.massnahme}</Text>
          </View>
        ) : null}
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.grey3, fontSize: 14, lineHeight: 20, fontWeight: '600' }}>Schritte</Text>
          {draft.steps.filter((step) => step.kind === 'check').map((step, index) => (
            <Text key={step.label} style={{ color: colors.night, fontSize: 16, lineHeight: 24 }}>
              {index + 1}   {step.label}
            </Text>
          ))}
        </View>
        {media.length > 0 ? <AttachedMedia label="Dabei" items={media} onRemove={shift.removeCaptureMedia} /> : null}
        {draft.hoch ? (
          <View
            style={{
              backgroundColor: colors.urban,
              borderRadius: radius.card,
              borderCurve: 'continuous',
              padding: 16,
              gap: 6,
            }}
          >
            <Text style={{ color: colors.grey3, fontSize: 12, lineHeight: 18 }}>Ähnlicher Fall</Text>
            <Text style={{ color: colors.night, fontSize: 18, lineHeight: 24, fontWeight: '700' }}>
              Reibrad Stütze 2 vereist
            </Text>
            <Text style={{ color: colors.night, fontSize: 16, lineHeight: 24 }}>
              Protokoll · 14. November 2024. Enteisung, Freigabe, dann Wiederinbetriebnahme.
            </Text>
          </View>
        ) : null}
        <View style={{ gap: 8 }}>
          <BrandButton
            label={draft.hoch ? 'Störung anlegen' : 'Aufgabe anlegen'}
            onPress={() => {
              const id = shift.createIncident();
              successHaptic();
              router.dismissAll();
              router.push(`/aufgabe/${id}`);
            }}
          />
          <BrandButton label="Nochmal aufnehmen" variant="outlined" onPress={() => router.replace('/neue-aufgabe')} />
        </View>
      </ScreenScroll>
    </>
  );
}
