import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useEffect, useState } from 'react';
import { withTimeout } from '@/lib/with-timeout';

export type Recording = { uri?: string; seconds: number };

export function useVoiceRecorder() {
  const recorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    directory: 'document',
    isMeteringEnabled: true,
  });
  const state = useAudioRecorderState(recorder, 150);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const start = async () => {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) throw new Error('Kein Mikrofon');
      await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
      await recorder.prepareToRecordAsync();
      if (active) recorder.record();
    };
    start().catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [recorder]);

  const stop = async (): Promise<Recording> => {
    const seconds = Math.max(1, Math.round(state.durationMillis / 1000));
    try {
      await withTimeout(recorder.stop(), 4000, 'Aufnahme stoppt nicht');
    } catch {
      // URI kann trotzdem schon da sein
    } finally {
      void setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false }).catch(() => undefined);
    }
    const uri = recorder.uri ?? undefined;
    if (!uri) throw new Error('Keine Audiodatei — nochmal aufnehmen');
    return { uri, seconds };
  };

  const level = state.metering === undefined ? 0 : Math.min(1, Math.max(0, (state.metering + 60) / 60));

  return {
    seconds: Math.floor(state.durationMillis / 1000),
    recording: state.isRecording,
    level,
    failed,
    stop,
  };
}
