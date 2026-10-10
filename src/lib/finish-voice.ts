import { router } from 'expo-router';
import { useState } from 'react';
import { processVoice, type VoiceContext } from '@/lib/voice-process';
import type { useShift } from '@/state/shift';

type Shift = ReturnType<typeof useShift>;

export async function finishVoice(
  shift: Shift,
  recording: { uri?: string; seconds: number },
  context: VoiceContext,
) {
  const result = await processVoice(recording.uri, context);
  shift.finishCapture({
    seconds: recording.seconds,
    uri: recording.uri,
    transcript: result.transcript,
    extraction: result.extraction,
    demo: result.demo,
    warnung: result.warnung,
  });
}

export function useVoiceFinish() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = (
    stop: () => Promise<{ uri?: string; seconds: number }>,
    shift: Shift,
    context: VoiceContext,
    href: '/neu-ergebnis' | '/ergebnis',
  ) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    void stop()
      .then((recording) => finishVoice(shift, recording, context))
      .then(() => router.replace(href))
      .catch((caught: unknown) => {
        setError(caught instanceof Error ? caught.message : 'Auswertung fehlgeschlagen');
        setBusy(false);
      });
  };

  return { busy, error, run };
}
