export type PlantSpot = {
  id: string;
  mark: string;
  name: string;
  hint: string;
};

export const plantLine: PlantSpot[] = [
  {
    id: 'tal',
    mark: 'Tal',
    name: 'Talstation',
    hint: 'Zufahrt von der Straße. Schaltschrank links vom Perron. Spannanzeige talseitig.',
  },
  {
    id: 's1',
    mark: '1',
    name: 'Stütze 1',
    hint: 'Erstes Feld nach Tal. Zugang am Pistenrand, talseitig.',
  },
  {
    id: 's2',
    mark: '2',
    name: 'Stütze 2',
    hint: 'Von Tal die zweite. Kurz nach der Waldkante, bergseitig vom Fahrweg.',
  },
  {
    id: 's3',
    mark: '3',
    name: 'Stütze 3',
    hint: 'Feld 3. Zu Fuß von Tal etwa zwölf Minuten, bergseitig.',
  },
  {
    id: 's4',
    mark: '4',
    name: 'Stütze 4',
    hint: 'Feld 4. Nächste nach Stütze 3, in der Senke. Bei Nebel am Seil entlang.',
  },
  {
    id: 's5',
    mark: '5',
    name: 'Stütze 5',
    hint: 'Letztes Feld vor Berg. Zugang kürzer von der Bergstation.',
  },
  {
    id: 'berg',
    mark: 'Berg',
    name: 'Bergstation',
    hint: 'Letzte Gondel oder Dienstweg. Perron und Heizung bergseitig.',
  },
];

export function spotById(id: string | undefined) {
  return plantLine.find((spot) => spot.id === id);
}
