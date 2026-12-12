import { fetch as expoFetch } from 'expo/fetch';
import { File } from 'expo-file-system';
import { apiBase, USE_MOCK } from '@/lib/api';
import { withTimeout } from '@/lib/with-timeout';

export type VoiceExtraction = {
  anlage: string;
  massnahme: string;
  title?: string;
  checks?: string[];
  doneChecks?: string[];
  hoch?: boolean;
};

export type VoiceResult = {
  transcript: string;
  extraction: VoiceExtraction;
  demo?: boolean;
  warnung?: string;
};

export type VoiceContext = {
  anlage?: string;
  taskTitle?: string;
  stepTitle?: string;
  kind?: 'step' | 'incident' | 'todo';
  openChecks?: string[];
};

function mockProcess(context?: VoiceContext): VoiceResult {
  const hay = `${context?.stepTitle ?? ''} ${context?.taskTitle ?? ''} ${context?.anlage ?? ''} ${context?.kind ?? ''}`.toLowerCase();
  if (context?.kind === 'incident' || hay.includes('riemen') || hay.includes('nothalt')) {
    return {
      demo: true,
      warnung: 'Demo — Backend nicht verbunden. EXPO_PUBLIC_USE_MOCK=0, doppelmayr-tasks-backend auf :3000.',
      transcript: 'Riemen an der Talstation ist gerissen. Betrieb kann nicht starten. Betriebsleiter informieren.',
      extraction: {
        anlage: context?.anlage || 'Talstation',
        massnahme: 'Sichern, Betriebsleiter informieren, Riemen tauschen',
        title: 'Riemen Talstation gerissen',
        checks: ['Bereich sichern', 'Betriebsleiter informieren', 'Riemen tauschen'],
        hoch: true,
      },
    };
  }
  if (context?.kind === 'todo') {
    return {
      demo: true,
      warnung: 'Demo — Backend nicht verbunden. EXPO_PUBLIC_USE_MOCK=0, doppelmayr-tasks-backend auf :3000.',
      transcript: 'Unter dem Lift an der Talstation liegen noch Skistöcke. Heute noch wegräumen.',
      extraction: {
        anlage: context?.anlage || 'Talstation',
        massnahme: 'Skistöcke wegräumen',
        title: 'Skistöcke unter dem Lift wegräumen',
        checks: ['Skistöcke wegräumen'],
        hoch: false,
      },
    };
  }
  return {
    demo: true,
    warnung: 'Demo — Backend nicht verbunden. EXPO_PUBLIC_USE_MOCK=0, doppelmayr-tasks-backend auf :3000.',
    transcript: 'Riemen und Reifen in Ordnung, Seil liegt richtig im Sichtfeld.',
    extraction: {
      anlage: context?.anlage || 'Stulleckbahn',
      massnahme: 'Beobachten, dokumentieren',
      title: context?.taskTitle || 'Sichtkontrolle',
      checks: [],
      hoch: false,
    },
  };
}

export async function processVoice(uri: string | undefined, context?: VoiceContext): Promise<VoiceResult> {
  if (USE_MOCK || !uri) return mockProcess(context);
  const base = apiBase();
  if (!base) return mockProcess(context);

  const file = new File(uri);
  const form = new FormData();
  form.append('audio', file);
  if (context?.kind) form.append('kind', context.kind);
  if (context?.anlage) form.append('anlage', context.anlage);
  if (context?.taskTitle) form.append('taskTitle', context.taskTitle);
  if (context?.stepTitle) form.append('stepTitle', context.stepTitle);
  if (context?.openChecks?.length) form.append('openChecks', JSON.stringify(context.openChecks));

  let res: Response;
  try {
    res = await withTimeout(
      expoFetch(`${base}/api/voice/process`, {
        method: 'POST',
        body: form,
        headers: { Accept: 'application/json' },
      }),
      45000,
      `Backend antwortet nicht (${base})`,
    );
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error(`Backend nicht erreichbar (${base})`);
  }
  const json = (await res.json()) as VoiceResult & { error?: string };
  if (!res.ok || json.error || !json.transcript) {
    throw new Error(json.error || `Auswertung fehlgeschlagen (${res.status})`);
  }
  return json;
}

export function spotFromVoice(text: string) {
  if (/mittel/i.test(text)) return 'mitte';
  if (/berg/i.test(text)) return 'berg';
  if (/tal/i.test(text)) return 'tal';
  return undefined;
}
