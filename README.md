# dopplelmayr-tasks-app

Schicht-App für Techniker an der Stulleckbahn. Die Frühschicht steht auf drei Stationen: Tal, Mitte und Berg. Eine Aufgabe ist eine Liste von Schritten plus einer Stelle, an der man Auffälligkeiten festhält — per Sprache, Foto oder Video.

Sprache läuft über das Backend `doppelmayr-tasks-backend`. Ohne Backend arbeitet die App mit einer eingebauten Demo-Schicht und festen Beispielsätzen.

## Start

```bash
npm install
cp .env.example .env
npx expo start
```

Expo SDK 57. Native Module (Audio, Kamera, Dev Client) sind nicht in Expo Go enthalten. Für Gerät und Simulator:

```bash
npm run ios
npm run android
```

Das sind `expo run:ios` und `expo run:android`, also ein Development Build.

Web lokal: `npm run web`. Das statische Demo-Bundle für Vercel baut `npm run build:web:demo`. Dabei ist der Mock erzwungen und `EXPO_PUBLIC_API_URL` leer, damit das Deployment keine lokale API erwartet.

Prüfen vor dem Abschluss einer Änderung: `npx expo lint` und `npx tsc --noEmit`.

## Umgebung

Vorlage ist `.env.example`.

| Variable | Bedeutung |
| --- | --- |
| `EXPO_PUBLIC_USE_MOCK` | Alles außer `0` hält die App offline. `0` spricht das Backend an |
| `EXPO_PUBLIC_API_URL` | Basis-URL ohne Slash am Ende. Nur auf einem echten Gerät nötig |

Im Simulator bleibt die URL leer: iOS nimmt `http://localhost:3000`, Android `http://10.0.2.2:3000`. Backend starten, dann in `.env` `EXPO_PUBLIC_USE_MOCK=0` setzen.

Solange der Mock an ist, kommt die Schicht aus `src/state/mock-shift.ts`. Änderungen bleiben im Speicher des laufenden Builds. Mit Mock aus lädt und speichert `src/lib/shift-api.ts` die Frühschicht des Wiener Kalendertags über `GET` und `PUT /api/shift`.

Auf dem Simulator hat die Kamera kein Bild. `src/lib/take-media.ts` legt dann das Foto und das Video aus `assets/demo/` in den Cache und hängt sie an die Aufgabe.

## Bedienung

Drei Tabs: **Heute**, **Neu**, **Berichte**.

Heute ist die Schichtliste. Offene Aufgaben mit hoher Priorität stehen oben. Ein Tab-Wechsel wirft aufgesetzte Screens ab und zeigt wieder die Liste.

Neu startet eine Aufnahme: Störung (`incident`) oder Aufgabe für heute (`todo`). Liegt schon eine Aufgabe im Fokus, kann man dort sprechen, fotografieren oder filmen (`step`).

Die Aufgaben-Seite hakt Schritte ab. „Auffälligkeiten festhalten“ öffnet die Sprachaufnahme zur bestehenden Aufgabe. Sind alle Prüfschritte erledigt, gilt die Aufgabe als fertig. Die Übergabe schreibt die noch offenen Punkte für die nächste Schicht fest.

## Wie der Agent funktioniert

Der Agent wertet eine Aufnahme aus und schlägt vor, was in die Schicht gehört. Er speichert nichts von allein. Der Techniker sieht den Vorschlag und bestätigt ihn.

```
Aufnahme stoppen
    → processVoice (Mock oder POST /api/voice/process)
    → Vorschlag auf dem Ergebnis-Screen
    → Bestätigen schreibt die Schicht
```

`src/lib/finish-voice.ts` stoppt die Aufnahme, ruft `processVoice` auf und legt Transkript plus Extraktion in den laufenden Capture. Danach wechselt der Screen.

### Drei Arten

Die Art steht schon fest, bevor das Modell etwas hört. Sie kommt vom Screen, nicht aus dem Satz.

| Art | Screen | Danach |
| --- | --- | --- |
| `incident` | Störung melden | Neue Aufgabe, hohe Priorität, oben auf Heute |
| `todo` | Neue Aufgabe | Neue Aufgabe für heute |
| `step` | Aufnahme zu einer bestehenden Aufgabe | Schritte abhaken oder ergänzen, keine neue Aufgabe |

Bei `step` schickt die App mit: Anlagenort, Aufgabentitel, Schrittname und die Texte der noch offenen Schritte (`openChecks`).

### Mock und Backend

`processVoice` in `src/lib/voice-process.ts` geht den Mock-Weg, wenn `EXPO_PUBLIC_USE_MOCK` nicht `0` ist, keine Aufnahme-URI da ist oder keine API-Basis bekannt ist. Der Mock ignoriert das Gesprochene und liefert je nach Art einen festen Stulleckbahn-Satz (gerissener Riemen, Skistöcke, Sichtkontrolle). `demo: true` und eine `warnung` erscheinen auf dem Ergebnis-Screen.

Mit Backend geht die Datei als `multipart`-Feld `audio` an `POST /api/voice/process`, Timeout 45 Sekunden. Das Backend transkribiert auf Deutsch und lässt ein Modell ein festes Schema füllen. Fehlen dort die Keys, kommt dieselbe Art Demo vom Server, ebenfalls mit `demo: true`. Details zu Modell, Prompt und Schema stehen im README des Backends.

Die Extraktion hat diese Felder: `anlage`, `title`, `massnahme`, `checks`, `doneChecks`, `hoch`.

### Neue Aufgabe oder Störung

`draftFromCapture` in `src/state/shift.tsx` baut den Entwurf:

- Titel aus `title`, sonst der Demo-Titel der Art
- Ort aus `anlage`
- Priorität aus `hoch`
- Arbeitsschritte aus `checks`, plus immer der Schritt „Auffälligkeiten festhalten“
- Sind keine `checks` da, bleiben die Demo-Schritte der Art

`/neu-ergebnis` zeigt Ort, Priorität, Transkript, Maßnahme und die Schritte. „Aufgabe anlegen“ oder „Störung anlegen“ ruft `createIncident` auf. Der Ort auf der Strecke wird aus dem Text gelesen: „Mittel“ → Mittelstation, „Berg“ → Bergstation, „Tal“ → Talstation. Ohne Treffer landet eine Störung an der Bergstation, eine normale Aufgabe an der Talstation. Störungen kommen an den Anfang der Liste, andere Aufgaben ans Ende. Die Sprachnotiz hängt am Dokumentationsschritt.

### Notiz zu einer offenen Aufgabe

`/ergebnis` ändert die bestehende Aufgabe. Zwei Funktionen in `src/lib/voice-apply.ts` lesen den Vorschlag:

- `matchDoneChecks` sucht offene Schritte, die `doneChecks` oder der gesprochene Text meinen. Verglichen wird grob: Kleinbuchstaben, ohne Umlaute, gemeinsame Wortstämme. Ein Treffer zählt auch, wenn der Satz eine Erledigt-Form enthält („ist“, „wurde“, „geprüft“) und sich mit dem Schritt überschneidet.
- `newCheckLabels` behält aus `checks` nur Zeilen, die noch kein vorhandener Schritt sind.

Beides ist auf dem Screen an- und abwählbar. „Übernehmen“ ruft `saveObservation` auf: gewählte Schritte werden mit Uhrzeit abgehakt, neue Schritte kommen vor den Sprachschritt, die Aufnahme landet als Medium in der Timeline.

Damit hakt „Riemen ist geprüft“ den Schritt „Riemenspannung prüfen“ ab und legt nicht noch einmal denselben Schritt an.
