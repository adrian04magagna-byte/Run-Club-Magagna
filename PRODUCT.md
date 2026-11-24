# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

One Expo / React Native codebase ships the same custom interface as an installed app (iOS/Android) and in the mobile browser (Expo Web). Both are used; there is no per-OS design language. Design for a phone held in one hand first.

## Users

- **Coach (treinador, one person):** runs the club. Approves student sign-ups, builds workouts with ordered steps, assigns them to a student on a date, and reviews what each student logged (1–5 rating + comment).
- **Students (alunos):** approved members of the club. Check today's assigned workout, follow its steps, log what they actually did (distance, time, pace, effort, notes) and read the coach's feedback.

Both roles matter equally; the same tabs (Hoje, Progresso, Planos, Clube/Alunos, Perfil) change content by role.

## Product Purpose

A personal running club that connects the workout the coach prescribed with what each student really did. Success: students always know their next workout and feel followed; the coach sees who trained, how it went, and what to assign next.

## Positioning

Not a generic running tracker or corporate dashboard: one coach and their own students, with manual approval, prescribed workouts and personal reviews. The relationship coach ↔ student is the product.

## Operating Context

- Students open it before/after running, often outdoors, on the phone, one-handed.
- Coach uses it to manage the group: pending sign-ups, assigning workouts, reviewing logs.
- Strava connection (student only, own data, on demand) is planned but not yet configured; coach never sees Strava data.
- Live GPS tracking is not real yet; run screens (`activity`, `summary`, `workout/[id]`) are demonstration and must stay labeled as such.

## Capabilities and Constraints

- Stack: Expo Router + React Native + NativeWind, Express/tRPC API, Drizzle/MySQL.
- Implemented: student sign-up with approval, workouts with steps, assignment, manual activity log, coach review, profile name/photo edit.
- Pending: real GPS, Strava, email (no password recovery / notifications yet).
- Never present simulated metrics or integrations as real.
- Language: Brazilian Portuguese.

## Brand Commitments

- Name: **Run Club Magagna** (keep as written).
- Signature accent: lime **#D7F752** (keep).
- Everything else (logo mark, palette beyond the lime, type, layout) may change.
- Voice: short, close, encouraging, no pressure or jargon. E.g. “Um treino de cada vez, com acompanhamento de verdade.”

## Evidence on Hand

- No real testimonials, member counts or results. Do not invent any.
- App icon/splash in `assets/images/`.

## Product Principles

1. The next workout is always obvious.
2. Show who prescribed, who did, and who reviewed each workout.
3. Encourage, never pressure.
4. Numbers readable at a glance, even on the move.
5. Honest states: demo is labeled demo, not-connected is not-connected.

## Accessibility & Inclusion

Color is never the only signal of a state. Large touch targets for one-handed outdoor use.
