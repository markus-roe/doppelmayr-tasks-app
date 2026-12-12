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
    hint: 'Eigene Kontrolle vor Betriebsbeginn. Der Zuständige bleibt an der Station.',
  },
  {
    id: 'mitte',
    mark: 'Mitte',
    name: 'Mittelstation',
    hint: 'Eigene Punkte. Nicht dieselben wie an der Antriebsstation.',
  },
  {
    id: 'berg',
    mark: 'Berg',
    name: 'Bergstation',
    hint: 'Antriebsstation. Von hier sieht der Maschinist, ob Tal, Mitte und Berg frei sind.',
  },
];

export function spotById(id: string | undefined) {
  return plantLine.find((spot) => spot.id === id);
}
