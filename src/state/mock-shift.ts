import type { Media, Task, TimelineEntry } from '@/state/shift';

const HINT = 'Nur falls etwas auffällt: Satz, Foto oder Video.';

const PHOTO = {
  seil: 'https://images.unsplash.com/photo-1483921020237-2ff51e8c4b22?auto=format&fit=crop&w=900&q=70',
  stuetze: 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=900&q=70',
  eis: 'https://images.unsplash.com/photo-1418985991508-e47386d96a71?auto=format&fit=crop&w=900&q=70',
  rolle: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=70',
  schrank: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&w=900&q=70',
} as const;

const CLIP =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4';

function photo(id: string, uri: string, at: string): Media {
  return { id, kind: 'photo', uri, seconds: 0, at };
}

function video(id: string, seconds: number, at: string): Media {
  return { id, kind: 'video', uri: CLIP, seconds, at };
}

function audio(id: string, seconds: number, at: string, transcript: string): Media {
  return { id, kind: 'audio', uri: '', seconds, at, transcript };
}

const morgenMedia: Media[] = [
  photo('mk-foto-1', PHOTO.seil, '09:18'),
  video('mk-video-1', 4, '09:19'),
  audio(
    'mk-audio-1',
    12,
    '09:21',
    'Seilführung im zweiten Feld leicht verschmutzt, läuft aber ruhig. Kein sofortiger Eingriff.',
  ),
  photo('mk-foto-2', PHOTO.stuetze, '09:22'),
];

const vorfallMedia: Media[] = [
  photo('nh-foto-1', PHOTO.eis, '08:46'),
  audio('nh-audio-1', 18, '08:47', 'Nothalt Stütze 4. Reibrad vereist, Seil steht. Bereich abgesperrt.'),
  video('nh-video-1', 8, '08:48'),
  photo('nh-foto-2', PHOTO.stuetze, '08:49'),
];

export const initialTasks: Task[] = [
  {
    id: 'nothalt-4',
    title: 'Nothalt Stütze 4',
    place: '6-CLD Schneefeld · Feld 4',
    spotId: 's4',
    status: 'aktiv',
    priority: 'hoch',
    origin: 'spoken',
    note: 'Reibrad vereist nach Nachtfrost. Freigabe erst nach Enteisung und Probelauf.',
    steps: [
      { id: 'nh-sichern', kind: 'check', label: 'Bereich sichern', done: true, doneAt: '08:41' },
      { id: 'nh-enteisen', kind: 'check', label: 'Reibrad enteisen', done: false },
      { id: 'nh-probelauf', kind: 'check', label: 'Probelauf und Freigabe', done: false },
      {
        id: 'nh-doku',
        kind: 'voice',
        label: 'Dokumentieren',
        hint: HINT,
        done: false,
        notedAt: '08:47',
        media: vorfallMedia,
      },
    ],
  },
  {
    id: 'morgenkontrolle',
    title: 'Morgenkontrolle',
    place: '6-CLD Schneefeld',
    status: 'geplant',
    origin: 'plan',
    steps: [
      { id: 'rundgang', kind: 'check', label: 'Rundgang Station', done: true, doneAt: '09:14' },
      { id: 'seil', kind: 'check', label: 'Seilführung prüfen', done: false },
      { id: 'sicht', kind: 'check', label: 'Stationen Sichtkontrolle', done: false },
      {
        id: 'auffaelligkeiten',
        kind: 'voice',
        label: 'Auffälligkeiten festhalten',
        hint: HINT,
        done: false,
        notedAt: '09:21',
        media: morgenMedia,
      },
    ],
  },
  {
    id: 'schrank',
    title: 'Schaltschrank Sichtprüfung',
    place: 'Talstation',
    spotId: 'tal',
    status: 'erledigt',
    origin: 'plan',
    note: 'Türen, Verriegelung und Anzeigen in Ordnung.',
    steps: [
      { id: 'schrank-tuer', kind: 'check', label: 'Türen und Verriegelung', done: true, doneAt: '07:52' },
      { id: 'schrank-anzeigen', kind: 'check', label: 'Störanzeigen prüfen', done: true, doneAt: '07:58' },
      {
        id: 'schrank-doku',
        kind: 'voice',
        label: 'Auffälligkeiten festhalten',
        hint: HINT,
        done: false,
        notedAt: '07:59',
        media: [
          photo('schrank-foto', PHOTO.schrank, '07:59'),
          audio('schrank-audio', 6, '07:59', 'Keine Störmeldung. Schrank trocken, Dichtung sitzt.'),
        ],
      },
    ],
  },
  {
    id: 'rollen-3',
    title: 'Rollenbatterie Stütze 3 schmieren',
    place: '6-CLD Schneefeld · Stütze 3',
    spotId: 's3',
    status: 'geplant',
    origin: 'spoken',
    note: 'Rollenbatterie Stütze 3 nachschmieren, heute noch.',
    steps: [
      { id: 'rolle-schmieren', kind: 'check', label: 'Rollenbatterie schmieren', done: false },
      { id: 'rolle-lauf', kind: 'check', label: 'Lauf prüfen', done: false },
      {
        id: 'rolle-doku',
        kind: 'voice',
        label: 'Auffälligkeiten festhalten',
        hint: HINT,
        done: false,
        media: [photo('rolle-foto', PHOTO.rolle, '08:12')],
      },
    ],
  },
  {
    id: 'wocheninspektion',
    title: 'Wocheninspektion',
    place: 'Talstation',
    spotId: 'tal',
    status: 'geplant',
    origin: 'plan',
    steps: [
      { id: 'bremse', kind: 'check', label: 'Bremse Sichtprüfung', done: false },
      { id: 'scheibe', kind: 'check', label: 'Seilscheibe Kontrolle', done: false },
      { id: 'fang', kind: 'check', label: 'Fangschienen prüfen', done: false },
      {
        id: 'wi-doku',
        kind: 'voice',
        label: 'Auffälligkeiten festhalten',
        hint: HINT,
        done: false,
        media: [],
      },
    ],
  },
  {
    id: 'spannung',
    title: 'Seilspannung messen',
    place: 'Spannstation',
    spotId: 'tal',
    status: 'geplant',
    origin: 'plan',
    steps: [
      { id: 'spannung-ablesen', kind: 'check', label: 'Anzeige ablesen', done: false },
      { id: 'spannung-protokoll', kind: 'check', label: 'Wert ins Blatt', done: false },
      {
        id: 'spannung-doku',
        kind: 'voice',
        label: 'Auffälligkeiten festhalten',
        hint: HINT,
        done: false,
        media: [],
      },
    ],
  },
  {
    id: 'bergabend',
    title: 'Bergstation durchgehen',
    place: 'Bergstation',
    spotId: 'berg',
    status: 'geplant',
    origin: 'plan',
    steps: [
      { id: 'berg-perron', kind: 'check', label: 'Perron und Türen', done: false },
      { id: 'berg-heizung', kind: 'check', label: 'Heizung und Beleuchtung', done: false },
      {
        id: 'berg-doku',
        kind: 'voice',
        label: 'Auffälligkeiten festhalten',
        hint: HINT,
        done: false,
        media: [],
      },
    ],
  },
];

function event(taskId: string, id: string, at: string, label: string, media?: Media): TimelineEntry {
  return { id, taskId, at, label, media };
}

export const initialTimeline: TimelineEntry[] = [
  event('schrank', 'schrank-tuer', '07:52', 'Türen und Verriegelung abgehakt'),
  event('schrank', 'schrank-anzeigen', '07:58', 'Störanzeigen prüfen abgehakt'),
  event(
    'schrank',
    'schrank-foto',
    '07:59',
    'Foto festgehalten, Schaltschrank Sichtprüfung',
    photo('schrank-foto', PHOTO.schrank, '07:59'),
  ),
  event(
    'schrank',
    'schrank-audio',
    '07:59',
    'Sprachnotiz festgehalten, Schaltschrank Sichtprüfung',
    audio('schrank-audio', 6, '07:59', 'Keine Störmeldung. Schrank trocken, Dichtung sitzt.'),
  ),
  event(
    'rollen-3',
    'rolle-foto',
    '08:12',
    'Foto festgehalten, Rollenbatterie Stütze 3 schmieren',
    photo('rolle-foto', PHOTO.rolle, '08:12'),
  ),
  event('nothalt-4', 'nothalt-anlegen', '08:38', 'Nothalt Stütze 4 angelegt'),
  event('nothalt-4', 'nh-sichern', '08:41', 'Bereich sichern abgehakt'),
  event('nothalt-4', 'nh-foto-1', '08:46', 'Foto festgehalten, Nothalt Stütze 4', photo('nh-foto-1', PHOTO.eis, '08:46')),
  event(
    'nothalt-4',
    'nh-audio-1',
    '08:47',
    'Sprachnotiz festgehalten, Nothalt Stütze 4',
    audio('nh-audio-1', 18, '08:47', 'Nothalt Stütze 4. Reibrad vereist, Seil steht. Bereich abgesperrt.'),
  ),
  event('nothalt-4', 'nh-video-1', '08:48', 'Video festgehalten, Nothalt Stütze 4', video('nh-video-1', 8, '08:48')),
  event('morgenkontrolle', 'rundgang', '09:14', 'Rundgang Station abgehakt'),
  event(
    'morgenkontrolle',
    'mk-foto-1',
    '09:18',
    'Foto festgehalten, Morgenkontrolle',
    photo('mk-foto-1', PHOTO.seil, '09:18'),
  ),
  event(
    'morgenkontrolle',
    'mk-video-1',
    '09:19',
    'Video festgehalten, Morgenkontrolle',
    video('mk-video-1', 4, '09:19'),
  ),
  event(
    'morgenkontrolle',
    'mk-audio-1',
    '09:21',
    'Sprachnotiz festgehalten, Morgenkontrolle',
    audio(
      'mk-audio-1',
      12,
      '09:21',
      'Seilführung im zweiten Feld leicht verschmutzt, läuft aber ruhig. Kein sofortiger Eingriff.',
    ),
  ),
  event(
    'morgenkontrolle',
    'mk-foto-2',
    '09:22',
    'Foto festgehalten, Morgenkontrolle',
    photo('mk-foto-2', PHOTO.stuetze, '09:22'),
  ),
];
