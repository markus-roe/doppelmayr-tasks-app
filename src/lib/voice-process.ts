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
  if (hay.includes('reib') || hay.includes('eis') || hay.includes('nothalt') || context?.kind === 'incident') {
    return {
      demo: true,
      warnung: 'Demo — Backend nicht verbunden. EXPO_PUBLIC_USE_MOCK=0, doppelmayr-tasks-backend auf :3000.',
      transcript:
        'Hier Bergstation 6-CLD Schneefeld. Reibrad Stütze 4 stark vereist, rutscht durch. Bereich ist abgesperrt, wir enteisen und fahren dann Leerrunden.',
      extraction: {
        anlage: context?.anlage || '6-CLD Schneefeld',
        massnahme: 'Sichern, enteisen, Probelauf',
        title: 'Reibrad Stütze 4 enteisen',
        checks: ['Bereich sichern', 'Reibrad enteisen', 'Probelauf und Freigabe'],
        hoch: true,
      },
    };
  }
  if (context?.kind === 'todo' || hay.includes('rolle') || hay.includes('schmier')) {
    return {
      demo: true,
      warnung: 'Demo — Backend nicht verbunden. EXPO_PUBLIC_USE_MOCK=0, doppelmayr-tasks-backend auf :3000.',
      transcript: 'Rollenbatterie Stütze 3 nachschmieren, heute noch. Lauf danach prüfen.',
      extraction: {
        anlage: context?.anlage || '6-CLD Schneefeld',
        massnahme: 'Schmieren und Lauf prüfen',
        title: 'Rollenbatterie Stütze 3 schmieren',
        checks: ['Rollenbatterie schmieren', 'Lauf prüfen'],
        hoch: false,
      },
    };
  }
  return {
    demo: true,
    warnung: 'Demo — Backend nicht verbunden. EXPO_PUBLIC_USE_MOCK=0, doppelmayr-tasks-backend auf :3000.',
    transcript:
      'Seilführung im zweiten Feld leicht verschmutzt, läuft aber ruhig. Kein sofortiger Eingriff.',
    extraction: {
      anlage: context?.anlage || '6-CLD Schneefeld',
      massnahme: 'Beobachten, dokumentieren',
      title: context?.taskTitle || 'Seilführung prüfen',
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
  const match = text.match(/stütze\s*(\d)/i);
  if (match) return `s${match[1]}`;
  if (/berg/i.test(text)) return 'berg';
  if (/tal|spann/i.test(text)) return 'tal';
  return undefined;
}
