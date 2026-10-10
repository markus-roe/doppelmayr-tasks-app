import { checkSteps, type Task } from '@/state/shift';
import type { VoiceExtraction } from '@/lib/voice-process';

function fold(value: string) {
  return value
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function words(value: string) {
  return fold(value)
    .split(/\s+/)
    .filter((item) => item.length >= 4);
}

function doneCue(spoken: string) {
  return /\b(wurde|worden|erledigt|fertig|gemacht|geschafft|enteist|enteisst|geschmiert|geprueft|gepruft|ist|sind)\b/.test(
    ` ${fold(spoken)} `,
  );
}

function shares(a: string, b: string) {
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const n = Math.min(5, a.length, b.length);
  return n >= 4 && (a.startsWith(b.slice(0, n)) || b.startsWith(a.slice(0, n)));
}

function covers(label: string, spoken: string) {
  const spokenFold = fold(spoken);
  const labelFold = fold(label);
  if (!spokenFold || !labelFold) return false;
  if (spokenFold.includes(labelFold)) return true;
  const need = words(label);
  const have = words(spoken);
  if (need.length === 0 || have.length === 0) return false;
  const hits = need.filter((part) => have.some((item) => shares(part, item)));
  if (hits.length === need.length) return true;
  return hits.length > 0 && doneCue(spoken);
}

function haystack(extraction?: VoiceExtraction, transcript?: string) {
  return [transcript, extraction?.massnahme, ...(extraction?.doneChecks ?? []), ...(extraction?.checks ?? [])]
    .filter(Boolean)
    .join(' ');
}

export function matchDoneChecks(task: Task, extraction?: VoiceExtraction, transcript?: string) {
  const spoken = haystack(extraction, transcript);
  const named = extraction?.doneChecks ?? [];
  return checkSteps(task.steps)
    .filter((step) => !step.done)
    .filter((step) => named.some((name) => covers(step.label, name)) || covers(step.label, spoken))
    .map((step) => step.id);
}

export function newCheckLabels(task: Task, extraction?: VoiceExtraction, transcript?: string) {
  const existing = checkSteps(task.steps);
  const done = new Set(matchDoneChecks(task, extraction, transcript));
  return (extraction?.checks ?? [])
    .map((label) => label.trim())
    .filter((label) => {
      if (!label) return false;
      if (existing.some((step) => covers(step.label, label) || covers(label, step.label))) return false;
      if (existing.some((step) => done.has(step.id) && covers(step.label, label))) return false;
      return true;
    });
}
