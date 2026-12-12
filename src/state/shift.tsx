import { createContext, use, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SHIFT_LABEL, USE_MOCK, addDays, viennaDay } from '@/lib/api';
import { loadShift, saveShift, type ShiftSnapshot } from '@/lib/shift-api';
import { spotById } from '@/lib/plant-line';
import { spotFromVoice, type VoiceExtraction } from '@/lib/voice-process';
import { initialTasks, initialTimeline } from '@/state/mock-shift';

export type Media = {
  id: string;
  kind: 'photo' | 'video' | 'audio';
  uri: string;
  seconds: number;
  transcript?: string;
  at?: string;
};

export type CheckStep = {
  id: string;
  kind: 'check';
  label: string;
  done: boolean;
  doneAt?: string;
};

export type VoiceStep = {
  id: string;
  kind: 'voice';
  label: string;
  hint: string;
  done: boolean;
  doneAt?: string;
  notedAt?: string;
  media: Media[];
};

export type Step = CheckStep | VoiceStep;

export type Task = {
  id: string;
  title: string;
  place: string;
  status: 'aktiv' | 'geplant' | 'offen' | 'erledigt';
  priority?: 'hoch';
  origin: 'plan' | 'spoken' | 'clair';
  steps: Step[];
  note?: string;
  spotId?: string;
};

export type TimelineEntry = {
  id: string;
  at: string;
  label: string;
  taskId: string;
  media?: Media;
};

export type Capture = {
  kind: 'step' | 'incident' | 'todo';
  taskId?: string;
  media: Media[];
  seconds: number;
  audioUri?: string;
  transcript?: string;
  extraction?: VoiceExtraction;
  voiceDemo?: boolean;
  voiceWarnung?: string;
};

const STEP_TRANSCRIPT = 'Riemen und Reifen in Ordnung, Seil liegt richtig im Sichtfeld.';
const INCIDENT_TRANSCRIPT = 'Riemen an der Talstation ist gerissen. Betrieb kann nicht starten.';
const TODO_TRANSCRIPT = 'Unter dem Lift an der Talstation liegen noch Skistöcke. Heute noch wegräumen.';

export type Draft = {
  title: string;
  place: string;
  transcript: string;
  steps: { label: string; kind: Step['kind'] }[];
  hoch: boolean;
};

const DOC_HINT = 'Nur falls etwas auffällt: Satz, Foto oder Video.';

export function draftFor(kind: Capture['kind'] | undefined): Draft {
  if (kind === 'todo') {
    return {
      title: 'Skistöcke unter dem Lift wegräumen',
      place: 'Talstation',
      transcript: TODO_TRANSCRIPT,
      steps: [
        { label: 'Skistöcke wegräumen', kind: 'check' },
        { label: 'Auffälligkeiten festhalten', kind: 'voice' },
      ],
      hoch: false,
    };
  }
  return {
    title: 'Riemen Talstation gerissen',
    place: 'Talstation',
    transcript: INCIDENT_TRANSCRIPT,
    steps: [
      { label: 'Bereich sichern', kind: 'check' },
      { label: 'Betriebsleiter informieren', kind: 'check' },
      { label: 'Riemen tauschen', kind: 'check' },
      { label: 'Auffälligkeiten festhalten', kind: 'voice' },
    ],
    hoch: true,
  };
}

export function draftFromCapture(capture?: Capture | null): Draft {
  const base = draftFor(capture?.kind);
  const extracted = capture?.extraction;
  if (!extracted) return { ...base, transcript: capture?.transcript?.trim() || base.transcript };

  const checks = extracted.checks?.map((label) => label.trim()).filter(Boolean) ?? [];
  const voice = base.steps.find((step) => step.kind === 'voice') ?? {
    label: 'Auffälligkeiten festhalten',
    kind: 'voice' as const,
  };
  const steps =
    checks.length > 0 ? [...checks.map((label) => ({ label, kind: 'check' as const })), voice] : base.steps;

  return {
    title: extracted.title?.trim() || base.title,
    place: extracted.anlage || base.place,
    transcript: capture?.transcript?.trim() || base.transcript,
    steps,
    hoch: extracted.hoch ?? base.hoch,
  };
}

function clock() {
  return new Date().toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' });
}

export function checkSteps(steps: Step[]) {
  return steps.filter((step): step is CheckStep => step.kind === 'check');
}

export function isComplete(task: Task) {
  const checks = checkSteps(task.steps);
  return checks.length > 0 && checks.every((step) => step.done);
}

export function openTasks(tasks: Task[]) {
  const open = tasks.filter((task) => !isComplete(task));
  return [...open.filter((task) => task.priority === 'hoch'), ...open.filter((task) => task.priority !== 'hoch')];
}

function restStatus(task: Task): Task['status'] {
  return task.priority === 'hoch' || task.origin === 'spoken' ? 'offen' : 'geplant';
}

function countDone(steps: Step[]) {
  return steps.filter((step) => step.done).length;
}

export type Handover = {
  at: string;
  note: string;
  informed: boolean;
  open: { id: string; title: string; place: string }[];
};

type ShiftValue = {
  day: string;
  label: string;
  dayDone: number;
  dayTotal: number;
  tasks: Task[];
  timeline: TimelineEntry[];
  capture: Capture | null;
  handover: Handover | null;
  currentLabel: string;
  taskById: (id: string) => Task | undefined;
  progress: (task: Task) => { done: number; total: number; current?: Step };
  toggleCheck: (taskId: string, stepId: string, done: boolean) => void;
  attachMedia: (taskId: string, media: Omit<Media, 'id'>) => void;
  removeMedia: (taskId: string, mediaId: string) => void;
  removeCaptureMedia: (mediaId: string) => void;
  beginCapture: (capture: Capture) => void;
  finishCapture: (recording: {
    seconds: number;
    uri?: string;
    transcript?: string;
    extraction?: VoiceExtraction;
    demo?: boolean;
    warnung?: string;
  }) => void;
  saveObservation: (apply?: { completeIds: string[]; addLabels: string[] }) => { completed: boolean };
  createIncident: () => string;
  updateTask: (
    taskId: string,
    next: {
      title: string;
      place: string;
      note: string;
      hoch: boolean;
      spotId?: string;
      checks: { id?: string; label: string }[];
    },
  ) => void;
  handOver: (next: { note: string; informed: boolean }) => void;
  reopenShift: () => void;
  goDay: (next: string) => void;
};

const ShiftContext = createContext<ShiftValue | null>(null);

export function ShiftProvider({ children }: { children: ReactNode }) {
  const [day, setDay] = useState(viennaDay);
  const [label, setLabel] = useState(SHIFT_LABEL);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [timeline, setTimeline] = useState<TimelineEntry[]>(initialTimeline);
  const [capture, setCapture] = useState<Capture | null>(null);
  const [handover, setHandover] = useState<Handover | null>(null);
  const [ready, setReady] = useState(false);
  const persistTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function applySnapshot(snapshot: ShiftSnapshot | null, fallbackDay: string, keepSeed = false) {
    if (snapshot) {
      setDay(snapshot.date);
      setLabel(snapshot.label);
      if (snapshot.tasks.length > 0 || !snapshot.first) {
        setTasks(snapshot.tasks);
        setTimeline(snapshot.timeline);
        setHandover(snapshot.handover);
        return;
      }
      if (keepSeed) return;
    }
    setDay(snapshot?.date ?? fallbackDay);
    setTasks([]);
    setTimeline([]);
    setHandover(null);
  }

  useEffect(() => {
    let cancelled = false;
    const today = viennaDay();
    loadShift(today).then((snapshot) => {
      if (cancelled) return;
      if (snapshot) applySnapshot(snapshot, today, true);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (persistTimer.current) clearTimeout(persistTimer.current);
    persistTimer.current = setTimeout(() => {
      void saveShift({ date: day, label, tasks, timeline, handover });
    }, 400);
    return () => {
      if (persistTimer.current) clearTimeout(persistTimer.current);
    };
  }, [day, handover, label, ready, tasks, timeline]);

  const shown = useMemo(() => {
    const currentId = openTasks(tasks)[0]?.id;
    return tasks.map((task): Task => {
      if (isComplete(task)) return { ...task, status: 'erledigt' };
      if (task.id === currentId) return { ...task, status: 'aktiv' };
      return { ...task, status: restStatus(task) };
    });
  }, [tasks]);

  const currentLabel = useMemo(() => {
    const active = shown.find((task) => task.status === 'aktiv');
    const open = active ? checkSteps(active.steps).find((step) => !step.done) : undefined;
    return open?.label ?? 'Alle Aufgaben erledigt';
  }, [shown]);

  const value = useMemo<ShiftValue>(() => {
    const allSteps = tasks.flatMap((task) => checkSteps(task.steps));
    return {
      day,
      label,
      dayDone: countDone(allSteps),
      dayTotal: allSteps.length,
      tasks: shown,
      timeline,
      capture,
      handover,
      currentLabel,
      taskById: (id) => shown.find((task) => task.id === id),
      progress: (task) => ({
        done: countDone(checkSteps(task.steps)),
        total: checkSteps(task.steps).length,
        current: checkSteps(task.steps).find((step) => !step.done),
      }),
      toggleCheck: (taskId, stepId, done) => {
        const at = clock();
        setTasks((current) =>
          current.map((task) => {
            if (task.id !== taskId) return task;
            return {
              ...task,
              steps: task.steps.map((step) => {
                if (step.id !== stepId) return step;
                return { ...step, done, doneAt: done ? at : undefined };
              }),
            };
          }),
        );
        setTimeline((entries) => {
          const task = tasks.find((item) => item.id === taskId);
          const step = task?.steps.find((item) => item.id === stepId);
          if (!step) return entries;
          return [
            ...entries,
            {
              id: `${taskId}-${stepId}-${Date.now()}`,
              taskId,
              at,
              label: done ? `${step.label} abgehakt` : `${step.label} wieder offen`,
            },
          ];
        });
      },
      attachMedia: (taskId, media) => {
        const at = clock();
        const task = tasks.find((item) => item.id === taskId);
        const item: Media = { ...media, id: `${media.kind}-${Date.now()}`, at };
        setTasks((current) =>
          current.map((entry) => {
            if (entry.id !== taskId) return entry;
            return {
              ...entry,
              steps: entry.steps.map((step) =>
                step.kind === 'voice' ? { ...step, notedAt: at, media: [...step.media, item] } : step,
              ),
            };
          }),
        );
        setTimeline((entries) => [
          ...entries,
          {
            id: `${taskId}-${item.id}`,
            taskId,
            at,
            label: `${media.kind === 'photo' ? 'Foto' : 'Video'} festgehalten, ${task?.title ?? 'Aufgabe'}`,
            media: item,
          },
        ]);
      },
      removeMedia: (taskId, mediaId) => {
        setTasks((current) =>
          current.map((entry) => {
            if (entry.id !== taskId) return entry;
            return {
              ...entry,
              steps: entry.steps.map((step) =>
                step.kind === 'voice'
                  ? { ...step, media: step.media.filter((item) => item.id !== mediaId) }
                  : step,
              ),
            };
          }),
        );
        setTimeline((entries) => entries.filter((entry) => entry.id !== `${taskId}-${mediaId}`));
      },
      removeCaptureMedia: (mediaId) => {
        setCapture((current) =>
          current ? { ...current, media: current.media.filter((item) => item.id !== mediaId) } : current,
        );
      },
      beginCapture: (next) => setCapture(next),
      finishCapture: ({ seconds, uri, transcript, extraction, demo, warnung }) => {
        setCapture((current) =>
          current
            ? {
                ...current,
                seconds,
                audioUri: uri,
                transcript,
                extraction,
                voiceDemo: demo,
                voiceWarnung: warnung,
              }
            : current,
        );
      },
      saveObservation: (apply) => {
        const at = clock();
        const taskId = capture?.taskId;
        if (!taskId) return { completed: false };
        const task = tasks.find((item) => item.id === taskId);
        const voice = task?.steps.find((step) => step.kind === 'voice');
        if (!task || !voice || voice.kind !== 'voice') return { completed: false };
        const completeIds = new Set(apply?.completeIds ?? []);
        const addLabels = (apply?.addLabels ?? []).map((label) => label.trim()).filter(Boolean);
        const note: Media = {
          id: `audio-${Date.now()}`,
          kind: 'audio',
          uri: capture?.audioUri ?? '',
          seconds: capture?.seconds ?? 0,
          transcript: capture.transcript || transcriptFor(taskId),
          at,
        };
        const added: CheckStep[] = addLabels.map((label, index) => ({
          id: `${taskId}-gesprochen-${Date.now()}-${index}`,
          kind: 'check',
          label,
          done: false,
        }));
        setTasks((current) =>
          current.map((item) => {
            if (item.id !== taskId) return item;
            const nextSteps: Step[] = [];
            for (const step of item.steps) {
              if (step.kind === 'check' && completeIds.has(step.id)) {
                nextSteps.push({ ...step, done: true, doneAt: at });
              } else if (step.kind === 'voice') {
                nextSteps.push(...added, { ...step, notedAt: at, media: [...step.media, note] });
              } else {
                nextSteps.push(step);
              }
            }
            return { ...item, steps: nextSteps };
          }),
        );
        const completedLabels = checkSteps(task.steps)
          .filter((step) => completeIds.has(step.id))
          .map((step) => step.label);
        const completed = checkSteps(task.steps).every((step) => step.done || completeIds.has(step.id));
        setTimeline((entries) => [
          ...entries,
          { id: `${taskId}-${note.id}`, taskId, at, label: `Sprachnotiz festgehalten, ${task.title}`, media: note },
          ...completedLabels.map((label) => ({
            id: `${taskId}-haken-${label}-${Date.now()}`,
            taskId,
            at,
            label: `${label} abgehakt`,
          })),
          ...addLabels.map((label) => ({
            id: `${taskId}-neu-${label}-${Date.now()}`,
            taskId,
            at,
            label: `${label} ergänzt`,
          })),
        ]);
        return { completed };
      },
      createIncident: () => {
        const at = clock();
        const draft = draftFromCapture(capture);
        const spoken = capture?.transcript?.trim();
        const title = draft.title;
        const place = draft.place;
        const hoch = draft.hoch;
        const id = `${hoch ? 'vorfall' : 'aufgabe'}-${Date.now()}`;
        const media: Media[] = [
          ...(capture?.audioUri
            ? [
                {
                  id: `audio-${Date.now()}`,
                  kind: 'audio' as const,
                  uri: capture.audioUri,
                  seconds: capture.seconds,
                  transcript: spoken,
                  at,
                },
              ]
            : []),
          ...(capture?.media ?? []),
        ];
        const spotId = spotFromVoice(`${spoken ?? ''} ${title}`) || (hoch ? 'berg' : 'tal');
        const task: Task = {
          id,
          title,
          place: spotById(spotId)?.name ?? place,
          spotId,
          status: hoch ? 'offen' : 'geplant',
          priority: hoch ? 'hoch' : undefined,
          origin: 'spoken',
          note: spoken || draft.transcript,
          steps: draft.steps.map((step, index): Step =>
            step.kind === 'voice'
              ? {
                  id: `${id}-${index}`,
                  kind: 'voice',
                  label: step.label,
                  hint: DOC_HINT,
                  done: false,
                  media,
                }
              : { id: `${id}-${index}`, kind: 'check', label: step.label, done: false },
          ),
        };
        setTasks((current) => (hoch ? [task, ...current] : [...current, task]));
        setTimeline((entries) => [
          ...entries,
          { id: `${id}-anlegen`, taskId: id, at, label: `${title} angelegt` },
        ]);
        return id;
      },
      updateTask: (taskId, next) => {
        const title = next.title.trim();
        const place = next.place.trim();
        const note = next.note.trim();
        const checks = next.checks.map((check) => ({ ...check, label: check.label.trim() })).filter((check) => check.label);
        if (!title || !place || checks.length === 0) return;
        const at = clock();
        setTasks((current) =>
          current.map((item) => {
            if (item.id !== taskId) return item;
            const voice = item.steps.find((step): step is VoiceStep => step.kind === 'voice');
            const previous = new Map(checkSteps(item.steps).map((step) => [step.id, step]));
            const nextChecks: CheckStep[] = checks.map((check, index) => {
              const kept = check.id ? previous.get(check.id) : undefined;
              return {
                id: kept?.id ?? `${taskId}-schritt-${Date.now()}-${index}`,
                kind: 'check',
                label: check.label,
                done: kept?.done ?? false,
                doneAt: kept?.doneAt,
              };
            });
            return {
              ...item,
              title,
              place,
              spotId: next.spotId,
              note: note || undefined,
              priority: next.hoch ? 'hoch' : undefined,
              steps: voice ? [...nextChecks, voice] : nextChecks,
            };
          }),
        );
        setTimeline((entries) => [
          ...entries,
          { id: `${taskId}-aendern-${Date.now()}`, taskId, at, label: 'Aufgabe geändert' },
        ]);
      },
      handOver: ({ note, informed }) => {
        setHandover({
          at: clock(),
          note: note.trim(),
          informed,
          open: openTasks(shown).map((task) => ({ id: task.id, title: task.title, place: task.place })),
        });
      },
      reopenShift: () => setHandover(null),
      goDay: (next) => {
        const today = viennaDay();
        const min = addDays(today, -30);
        if (next > today || next < min || next === day) return;
        if (USE_MOCK) {
          setDay(next);
          return;
        }
        if (persistTimer.current) clearTimeout(persistTimer.current);
        setReady(false);
        setCapture(null);
        const flush = ready
          ? saveShift({ date: day, label, tasks, timeline, handover })
          : Promise.resolve();
        void flush.then(() => loadShift(next, label)).then((snapshot) => {
          applySnapshot(snapshot, next);
          setReady(true);
        });
      },
    };
  }, [capture, currentLabel, day, handover, label, ready, shown, tasks, timeline]);

  return <ShiftContext value={value}>{children}</ShiftContext>;
}

export function useShift() {
  const value = use(ShiftContext);
  if (!value) {
    throw new Error('useShift muss innerhalb von ShiftProvider stehen.');
  }
  return value;
}

export function shiftDate(input?: Date | string) {
  const date =
    typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)
      ? new Date(`${input}T12:00:00`)
      : input instanceof Date
        ? input
        : new Date();
  const formatted = date.toLocaleDateString('de-AT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function transcriptFor(taskId: string | undefined) {
  if (taskId?.startsWith('morgen')) return STEP_TRANSCRIPT;
  if (taskId === 'probefahrt') return 'Lichtraum frei. Lautsprecher, Windmessung und Windsack in Ordnung.';
  if (taskId === 'abendkontrolle') return 'Erdungssteine geprüft, Reifen und Riemen in Ordnung.';
  if (taskId?.startsWith('vorfall')) return 'Riemen ist getauscht, Betriebsleiter ist informiert.';
  if (taskId === 'feder-12' || taskId?.startsWith('aufgabe')) return TODO_TRANSCRIPT;
  return 'Läuft ruhig, nichts Auffälliges.';
}

export const transcripts = {
  step: STEP_TRANSCRIPT,
  incident: INCIDENT_TRANSCRIPT,
  todo: TODO_TRANSCRIPT,
};
