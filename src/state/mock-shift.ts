import type { Step, Task, TimelineEntry } from '@/state/shift';

const HINT = 'Nur falls etwas auffällt: Satz, Foto oder Video.';

function check(id: string, label: string): Step {
  return { id, kind: 'check', label, done: false };
}

function voice(id: string): Step {
  return { id, kind: 'voice', label: 'Auffälligkeiten festhalten', hint: HINT, done: false, media: [] };
}

function stationSteps(prefix: string): Step[] {
  return [
    check(`${prefix}-riemen`, 'Riemenspannung prüfen'),
    check(`${prefix}-reifen`, 'Reifendruck und Reifenkontrolle'),
    check(`${prefix}-seil`, 'Seil im Sichtfeld prüfen'),
    check(`${prefix}-erdung`, 'Erdungssteine prüfen'),
    voice(`${prefix}-doku`),
  ];
}

export const initialTasks: Task[] = [
  {
    id: 'morgen-tal',
    title: 'Morgenkontrolle Tal',
    place: 'Talstation',
    spotId: 'tal',
    status: 'geplant',
    origin: 'plan',
    steps: stationSteps('tal'),
  },
  {
    id: 'morgen-mitte',
    title: 'Morgenkontrolle Mitte',
    place: 'Mittelstation',
    spotId: 'mitte',
    status: 'geplant',
    origin: 'plan',
    steps: stationSteps('mitte'),
  },
  {
    id: 'morgen-berg',
    title: 'Morgenkontrolle Berg',
    place: 'Bergstation · Antrieb',
    spotId: 'berg',
    status: 'geplant',
    origin: 'plan',
    steps: stationSteps('berg'),
  },
  {
    id: 'probefahrt',
    title: 'Probefahrt',
    place: 'Stulleckbahn',
    status: 'geplant',
    origin: 'plan',
    note: 'Erst wenn Tal, Mitte und Berg grün sind. Zuerst Leerseil, dann die Strecke mit Funk.',
    steps: [
      check('probe-leer', 'Leerseil fahren'),
      check('probe-funk', 'Strecke mit Funk abfahren'),
      check('probe-laut', 'Lautsprecher prüfen'),
      check('probe-wind', 'Windmessung, Richtung und Windsack'),
      check('probe-licht', 'Lichtraumprofil prüfen'),
      voice('probe-doku'),
    ],
  },
  {
    id: 'feder-12',
    title: 'Feder an Sessel 12 tauschen',
    place: 'Talstation',
    spotId: 'tal',
    status: 'offen',
    origin: 'spoken',
    note: 'Von gestern: vier Federn sind getauscht, eine ist noch offen.',
    steps: [check('feder-tausch', 'Feder tauschen'), voice('feder-doku')],
  },
  {
    id: 'abendkontrolle',
    title: 'Abendkontrolle',
    place: 'Stulleckbahn',
    status: 'geplant',
    origin: 'plan',
    note: 'Wird am Nachmittag leichter vergessen als in der Früh. Erdungssteine extra prüfen.',
    steps: [
      check('abend-sicht', 'Sichtkontrolle'),
      check('abend-reifen', 'Reifen nochmals prüfen'),
      check('abend-riemen', 'Riemen nochmals prüfen'),
      check('abend-erdung', 'Erdungssteine prüfen'),
      voice('abend-doku'),
    ],
  },
];

export const initialTimeline: TimelineEntry[] = [
  {
    id: 'feder-12-uebernommen',
    taskId: 'feder-12',
    at: '06:30',
    label: 'Feder an Sessel 12 tauschen übernommen',
  },
];
