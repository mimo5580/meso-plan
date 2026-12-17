# Plan-Format für MESO (`current.json`)

Diese Datei beschreibt, wie `current.json` aufgebaut ist und wie man sie ändert.
Die App MESO lädt `current.json` beim Öffnen von GitHub und übernimmt sie in ihre
Routinen, wenn `version` höher ist als die Version, die sie schon hat. Du musst den
App-Code nicht kennen, um den Plan zu ändern. Diese Datei reicht.

## Die wichtigste Regel

**Bei jeder Änderung `version` um 1 erhöhen und `updatedAt` auf das heutige Datum
setzen.** Ohne höhere Version ignoriert die App die Änderung.

Weitere Regeln:

- Die `id`s von Übungen und Routinen **nie ändern** und nie wiederverwenden. Über die
  `id` ist eine Übung mit ihrer Trainingshistorie verbunden. Namen dürfen sich ändern,
  `id`s nicht.
- Eine Übung, die nicht mehr vorkommt, darf aus `exercises` entfernt werden. In der App
  bleibt sie mit ihrer Historie erhalten.
- Vor dem Committen prüfen, dass die Datei gültiges JSON ist und jede
  `routines[].exercises[].exercise` auf eine `id` in `exercises` zeigt. Eine ungültige
  Datei lehnt die App komplett ab und behält den alten Plan.

## Aufbau

```json
{
  "format": "meso-plan",
  "schemaVersion": 1,
  "version": 7,
  "updatedAt": "2026-12-17",
  "exercises": [ … ],
  "routines": [ … ]
}
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `format` | ja | Immer `"meso-plan"`. |
| `schemaVersion` | ja | Immer `1`. Ändert sich nur, wenn sich dieses Format ändert. |
| `version` | ja | Ganze Zahl ≥ 1. **Bei jeder Änderung um 1 erhöhen.** |
| `updatedAt` | ja | Datum der Änderung, `"JJJJ-MM-TT"`. Wird nur angezeigt. |
| `exercises` | ja | Liste aller Übungen, die in den Routinen vorkommen. |
| `routines` | ja | Liste der Routinen (Trainingstage), mindestens eine. |

### `exercises[]`: eine Übung

```json
{ "id": "suitcase-carry", "name": "Suitcase Carry",
  "match": ["Suitcase Carries"],
  "define": { "loadConvention": "per_dumbbell", "limbCount": 1, "isUnilateral": true, "metric": "time",
              "muscles": { "Forearms": 1, "Traps": 0.5 }, "group": "Grip" } }
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `id` | ja | Feste Kennung: Kleinbuchstaben, Ziffern, Bindestriche, z. B. `"trap-bar-deadlift"`. Eindeutig. Nie ändern. |
| `name` | ja | Anzeigename. Eindeutig innerhalb der Datei. Wird nur beim ersten Verknüpfen und beim Neuanlegen benutzt (siehe unten). |
| `match` | nein | Andere Namen, unter denen die Übung in der App schon existieren könnte (z. B. aus einem Strong-Import). |
| `define` | nein | Wie die Übung angelegt wird, falls es sie in der App noch nicht gibt. |

**Verknüpfen:** Beim ersten Mal sucht die App eine vorhandene Übung mit genau diesem
`name`, einem ihrer Aliase oder einem Namen aus `match`. Groß- und Kleinschreibung sowie
Satzzeichen spielen keine Rolle. Gibt es keine, wird die Übung neu angelegt. Danach findet
die App sie nur noch über die `id`. Eine Namensänderung im Plan benennt die Übung in der
App deshalb nicht um. Sie bleibt dieselbe Übung mit derselben Historie.

`define` (alle Felder optional):

| Feld | Werte | Bedeutung |
|---|---|---|
| `loadConvention` | `barbell_plates`, `barbell_total`, `per_dumbbell`, `dumbbells_total`, `machine_stack`, `bodyweight`, `bodyweight_plus_load`, `assisted` | Was als Gewicht eingetragen wird: Scheiben pro Seite, Gesamtgewicht der Stange, eine Kurzhantel, beide zusammen, Steckgewicht, kein Gewicht, Zusatzgewicht, Unterstützung. Standard `machine_stack`. |
| `metric` | `weight_reps`, `time`, `distance_time` | Was geloggt wird: Gewicht × Wiederholungen (Standard), Sekunden (mit Gewicht, wenn `loadConvention` nicht `bodyweight` ist), oder Cardio mit Minuten, Strecke und Puls. |
| `limbCount` | `1`, `2` | Wie viele Hanteln gleichzeitig. Bei `per_dumbbell` zählt das Gewicht so oft. |
| `isUnilateral` | `true`, `false` | Eine Seite nach der anderen; Wiederholungen gelten pro Seite. |
| `tracksHeight` | `true`, `false` | Fragt nach der Kastenhöhe (Box Jumps, Step-ups). |
| `tracksIncline` | `true`, `false` | Fragt nach der Steigung (Laufband). |
| `muscles` | `{ "Muskel": Anteil }` | Anteil zwischen 0 und 1. Erlaubte Namen: Chest, Front Delts, Side Delts, Rear Delts, Triceps, Biceps, Forearms, Lats, Upper Back, Traps, Quads, Hamstrings, Glutes, Calves, Tibialis, Abs, Lower Back. |
| `group` | Text | Gruppe gleichwertiger Übungen, z. B. `"Hip hinge"`. Wird angelegt, falls neu. |

`metric` gilt auch für schon verknüpfte Übungen. Wechselt der Plan zwischen
`weight_reps` und `time`, stellt die App die Übung um. Geloggte Zahlen bleiben dabei
gespeichert und werden nicht umgerechnet. Von oder zu `distance_time` stellt die App
nicht um, sondern zeigt nur einen Hinweis.

### `routines[]`: eine Routine (ein Trainingstag)

```json
{ "id": "kraft-a", "name": "Kraft A – Kniebeuge + Drücken",
  "warmup": "8 Min: …", "note": "…", "cooldown": "3–5 Min: …",
  "exercises": [
    { "exercise": "squat", "sets": 4, "repMin": 4, "repMax": 6, "superset": "Grund", "note": "RIR 2 · Pause 2–3 Min" }
  ] }
```

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `id` | ja | Feste Kennung, wie bei Übungen. Nie ändern. |
| `name` | ja | Name der Routine. Darf sich ändern; die App benennt sie dann um. |
| `warmup` | nein | Fester Text über den Übungen im Workout. |
| `note` | nein | Notiz zur Routine. |
| `cooldown` | nein | Fester Text unter den Übungen im Workout. |
| `exercises` | ja | Die Übungen in Reihenfolge, mindestens eine. |

Eintrag in `routines[].exercises[]`:

| Feld | Pflicht | Bedeutung |
|---|---|---|
| `exercise` | ja | `id` einer Übung aus `exercises`. |
| `sets` | nein | Zielsätze, ganze Zahl > 0. |
| `repMin`, `repMax` | nein | Zielbereich, ganze Zahlen > 0, `repMin` ≤ `repMax`. Die Einheit folgt der Übung: Wiederholungen bei `weight_reps`, **Sekunden** bei `time`, **Minuten** bei `distance_time`. Für ein festes Ziel beide gleich setzen. |
| `superset` | nein | Gleiches Etikett bei direkt aufeinanderfolgenden Einträgen = ein Supersatz/Zirkel. Gilt nur innerhalb der Routine. |
| `note` | nein | Wird im Workout im gelben Zielkasten angezeigt (RIR, Pause, „pro Seite“ …). |

## Was die App mit dem Plan macht und was nicht

- Routinen aus dem Plan werden angelegt, geändert oder, wenn sie aus dem Plan
  verschwinden, archiviert. Archivierte Routinen behalten ihren Namen in alten Workouts.
  Taucht die `id` später wieder auf, wird die Routine wiederhergestellt.
- Eine Routine, die schon in der App war (z. B. per Datei importiert), wird beim ersten
  Mal über den gleichen Namen übernommen.
- Eigene Routinen, die nicht aus dem Plan stammen, fasst die App nie an.
- Workouts, Sätze und Übungen löscht oder überschreibt die App nie.
- Änderungen, die in der App von Hand an Plan-Routinen gemacht wurden, werden beim
  nächsten Plan-Update durch den Plan ersetzt, sofern sich die Routine im Plan geändert hat.
- Während ein Workout läuft, wartet ein neuer Plan, bis es beendet ist.

## Beispiel: Satzzahl ändern

Kniebeuge in Kraft A von 4 auf 5 Sätze:

1. Bei `routines` → `"id": "kraft-a"` → Eintrag `"exercise": "squat"`: `"sets": 5`.
2. `"version"` um 1 erhöhen, `"updatedAt"` auf heute setzen.
3. JSON prüfen, committen, auf `main` pushen. Die App übernimmt es beim nächsten Öffnen.

## Beispiel: neue Übung

1. In `exercises` einen Eintrag mit neuer `id`, `name`, ggf. `match` und `define` anlegen.
2. In der Routine einen Eintrag `{ "exercise": "<neue-id>", "sets": 3, "repMin": 10, "repMax": 12 }` einfügen.
3. `version` erhöhen, `updatedAt` setzen.
