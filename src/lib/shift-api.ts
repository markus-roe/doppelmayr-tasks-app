import { apiBase, SHIFT_LABEL, USE_MOCK, viennaDay } from '@/lib/api';
import { withTimeout } from '@/lib/with-timeout';
import type { Handover, Task, TimelineEntry } from '@/state/shift';

export type ShiftSnapshot = {
  date: string;
  label: string;
  tasks: Task[];
  timeline: TimelineEntry[];
  handover: Handover | null;
  first?: boolean;
  carried?: boolean;
};

export type ShiftSummary = {
  date: string;
  label: string;
  tasks: number;
  open: number;
  handover: boolean;
};

function asSnapshot(value: unknown): ShiftSnapshot | null {
  if (!value || typeof value !== 'object') return null;
  const body = value as Record<string, unknown>;
  if (!Array.isArray(body.tasks) || !Array.isArray(body.timeline)) return null;
  return {
    date: typeof body.date === 'string' ? body.date : viennaDay(),
    label: typeof body.label === 'string' ? body.label : SHIFT_LABEL,
    tasks: body.tasks as Task[],
    timeline: body.timeline as TimelineEntry[],
    handover: (body.handover as Handover | null) ?? null,
    first: body.first === true,
    carried: body.carried === true,
  };
}

export async function loadShift(date = viennaDay(), label = SHIFT_LABEL): Promise<ShiftSnapshot | null> {
  if (USE_MOCK) return null;
  const base = apiBase();
  if (!base) return null;
  try {
    const query = new URLSearchParams({ date, label });
    const res = await withTimeout(
      fetch(`${base}/api/shift?${query}`, { headers: { Accept: 'application/json' } }),
      8000,
      `Schicht nicht erreichbar (${base})`,
    );
    if (!res.ok) return null;
    return asSnapshot(await res.json());
  } catch (error) {
    console.warn(error instanceof Error ? error.message : 'Schicht laden fehlgeschlagen');
    return null;
  }
}

export async function saveShift(snapshot: Omit<ShiftSnapshot, 'first' | 'carried'>) {
  if (USE_MOCK) return;
  const base = apiBase();
  if (!base) return;
  try {
    const query = new URLSearchParams({ date: snapshot.date, label: snapshot.label });
    const res = await withTimeout(
      fetch(`${base}/api/shift?${query}`, {
        method: 'PUT',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(snapshot),
      }),
      8000,
      `Schicht speichern fehlgeschlagen (${base})`,
    );
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      console.warn(body.error ?? `Schicht speichern ${res.status}`);
    }
  } catch (error) {
    console.warn(error instanceof Error ? error.message : 'Schicht speichern fehlgeschlagen');
  }
}

export async function loadShiftDays(): Promise<ShiftSummary[]> {
  if (USE_MOCK) return [];
  const base = apiBase();
  if (!base) return [];
  try {
    const res = await withTimeout(
      fetch(`${base}/api/shifts`, { headers: { Accept: 'application/json' } }),
      8000,
      `Schichten nicht erreichbar (${base})`,
    );
    if (!res.ok) return [];
    const body = (await res.json()) as { shifts?: ShiftSummary[] };
    return Array.isArray(body.shifts) ? body.shifts : [];
  } catch {
    return [];
  }
}
