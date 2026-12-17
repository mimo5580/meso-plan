# meso-plan

Der Trainingsplan für MESO (maxmeso.netlify.app).

- `current.json`: der Plan. Die App lädt ihn beim Öffnen und übernimmt ihn, wenn `version` höher ist als ihre.
- `SCHEMA.md`: Aufbau und Regeln. Wer den Plan ändert, liest das zuerst.
- `validate.mjs`: prüft `current.json` wie die App (`node validate.mjs`).
- `CLAUDE.md`: Arbeitsweise und Trainingsprinzipien für Claude.

Bei jeder Änderung `version` um 1 erhöhen und `updatedAt` setzen.
