# meso-plan

`current.json` is the training plan the MESO app (maxmeso.netlify.app) loads on every
opening. A push to `main` reaches the phone within a minute; nothing else is deployed.
Format, fields and allowed values: `SCHEMA.md`. Read it before the first edit in a session.

## Changing the plan

1. Make the change in `current.json`. Keep every existing `id`: the id is what ties an
   exercise or routine to its logged history in the app. A new exercise or routine gets a
   new id; a removed one's id is never reused.
2. Raise `version` by 1 and set `updatedAt` to today.
3. Run `node validate.mjs`. Done when it prints ✓; fix and rerun on any ✗.
4. Commit with a message that says what changed in training terms ("Kraft A: squat 5×5
   instead of 4×4–6"), then push to `main`.
5. Tell the user the new version number and what changed. They see "Plan updated
   (version N)" the next time they open the app.

## Requests that come from the app

After a workout, the app can copy the changes the user made into a text starting with
`Change routine "…" (<routine-id>)`. Exercise names in it carry their plan id in
brackets; "(not in the plan yet)" means the exercise exists only on the phone. To add
one, create an `exercises` entry whose `name` matches the phone's name exactly, so the app
links it to the existing exercise and its history.

## Training principles

Changes stay inside these unless the user decides otherwise. The full program, with its
reasoning and the test results, is the user's doc "Trainingsprogramm: Kraft, Ausdauer &
Langlebigkeit" (claude.ai/artifact/8nXUY4GwbxxitRgLiQxyiW). When the plan and the doc
disagree, ask which one is meant.

- Goals: more maximal strength and endurance (VO2max, zone 2) while keeping muscle.
  Four gym sessions of 50–60 min plus an optional hypertrophy day.
- Main lifts (squat, bench/incline, deadlift, pull-ups, overhead press): RIR 2, never to
  failure. Isolation work on the hypertrophy day: RIR 0–1. Power work: few reps, fresh,
  maximal speed.
- Kraft A and Kraft B are at least 48 h apart; the two main lifts of a day alternate.
- Progression: at the top of the rep range in every set at the given RIR, add 2.5–5 %.
  Blocks of 4 weeks: 3 building, 1 deload (half the sets, same weight).
- Zone 2 is 60–70 % of max heart rate, intervals 4×4 at 85–95 %.

## Training data

The logged workouts are uploaded by the app to the private repository
`mimo5580/meso-data` after every workout (format: its `README.md`). Before a change that
depends on performance ("the squat stalls", "the day takes too long", "time for a
deload?"), read the recent months there and base the change on the numbers. If that
repository is not in the session, ask the user to add it, or for the numbers.
