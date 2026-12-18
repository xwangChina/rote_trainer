# La Ruta

A browser-based Spanish adventure built with React, TypeScript and Vite. Nine original sample topics demonstrate the learning loop. The samples have not been independently reviewed or audited for full GCSE coverage.

## Run locally

Use Node.js 22.20 or another compatible recent Node LTS release with npm.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. For a production build run `npm run build` and serve `dist/` at the site root. Use `npm run preview` to check that build locally. No backend, account, API keys or payment provider are required.

### Try the learning loop

1. Select Ibiza or London on **World**. Choose an avatar and name a companion when starting the first lesson. On small screens drag the map or switch to **List**.
2. Listen, choose a plan, assemble a reply and finish a check. Try a hint or transcript to see how supported work appears in **Passport**.
3. Open **Vocabulary** or follow the **training ground** link at any map stop, even a locked one. Select a city, compare the illustrated words and listen at either speed. **Practise words** runs rounds of up to five. **Grammar** gives paired examples and missing-word drills. Both revisit missed items.
4. Take the city's **Practice test** for feedback on reading, listening, writing and transfer. These eight sentences differ from the scored questions. The training counters track successful recall, grammar answers and the latest practice score for this learner and city. Practice leaves passport accuracy, stones and rank unchanged.
5. Take the **Topic checkpoint**. Score 6/8 independently in one city to open Mexico City and Paris. Pass a second distinct topic to open Tokyo and Rio. Scores of at least 7/8 in four topics across two themes open the rest of the map. Click the realm crest for all six milestones and free placement.
6. Open **Study** to reach any of the nine topics, including locked cities. Find dictation and role-play under More practice. A delayed check appears 24 hours after completing a lesson or checkpoint.
7. Spend optional earned stones in **Satchel**. Progress, permanent aids and balances are separate for each browser profile. Change profile, motion settings and playback speed using the avatar.

## Tests

```sh
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

Vitest checks content integrity, scoring, delayed reviews, zero-spend progression and wallet rules. Playwright launches its own Vite server on port 5182 for browser tests. Formatting is available through `npm run format`.

## Add teaching material

Start with the [curriculum backlog](docs/CURRICULUM.md). Its tasks cover official source gathering, each topic pack, audio and visuals, assessment forms, teacher review and coverage checks.

| File | Responsibility |
| --- | --- |
| [Course schema](src/course/schema.ts) | Typed lesson, contrast pair, topic and checkpoint contracts |
| [Spanish pilot](src/course/spanish.ts) | Versioned teaching material, prompts, distractors, forms and approved-style hints |
| [Word cards](src/course/vocabulary.ts) | Spanish forms and phrases, English meanings, memory cues, pictures and clock times by city |
| [Grammar and practice](src/course/training.ts) | Contrasting examples and a separate eight-item practice test per city |
| [Training tasks](src/trainingTasks.ts) | Recall rounds, grammar drills, practice questions and completion counters |
| [Vocabulary illustrations](docs/VOCABULARY_ART.md) | Sprite sheets, saved paths and generation prompts |
| [World](src/course/world.ts) | Illustrated destinations, accessible names, routes, rank requirements, theme names and companions |
| [Questions](src/questions.ts) | Assemble activities from content and compare normalized answers |
| [Engine](src/engine.ts) | Store attempts, derive mastery, enforce rewards, schedule reviews and grant permanent ranks |
| [Artwork](docs/ARTWORK.md) | Image sources, saved paths and generation prompts |

To extend an existing pilot topic, keep its `id` stable and append entries in the relevant collection. The app samples lesson and checkpoint variants independently. Bump the course version when releasing revised content. Add new concepts through the catalogue work in CUR-05 before mapping multiple diagnostic targets to a topic.

- A line pairs Spanish and English. Enclose exactly one diagnostic form in braces, for example `['Me {gustan} los libros.', 'I like books.']`. The app strips braces for speech and masks the target in gap questions. Case, punctuation and spacing are lenient. Accents matter.
- A lesson has a model, two contrasting scene lines, a listening prompt, a task for the second line, a build and a final check. The task tuple contains the instruction, correct answer and distractor. Provide a separate distractor for the final check.
- Each checkpoint contains four pairs in reading, listening, controlled writing and transfer order. Write the last pair for the specified transfer destination. Keep the two English choices distinct.
- Add each new form to the city's word cards and teach the tested contrasts in its grammar or practice sentences. Use square brackets around key phrases in memory tips and grammar notes to highlight them. [Training tests](src/trainingTasks.test.ts) check Spanish word coverage for practice, checkpoints and delayed reviews, diagnostic forms, typed answers, audio and separation from reserved sentences. These checks cannot assess teaching quality or distinguish all word senses.
- Add reserve pairs in `reviews` and `trials`. Keep them separate from practice and checkpoints. The pilot derives a family key from the topic ID and normalized Spanish sentence. Full-scale authoring needs explicit family IDs for related paraphrases.
- Rebuild the audio after changing phrases using the instructions below. Run the tests after each update.

## Spanish audio

The app ships two synthesized takes of each phrase using the [Piper davefx voice for Spain](https://huggingface.co/rhasspy/piper-voices/blob/main/es/es_ES/davefx/medium/MODEL_CARD). **Listen** and **Slow** both play at native speed. The browser requests the selected clip from the app with an HTTP range request, caches replays in memory, and uses a local Spanish device voice only if the clip is missing or fails. Hosts that ignore range requests serve the complete pack once. No external speech API or model is required during lessons.

To regenerate the audio, run `uv run tools/audio.py` from the project root with Node 22.18+ and [uv](https://docs.astral.sh/uv/) installed. The first run downloads build dependencies and the pinned voice model into a local cache. Pass `--model-dir PATH` to select an existing model directory. Use `--reuse` when adding material to keep existing recordings and render only new phrases. Commit both `public/spanish.pack` and `src/course/clips.json` together. The index contains a cache version and three byte offsets per phrase for the start, slow take and end. Playwright checks that both takes of every phrase decode. Pronunciation and classroom suitability still need human review.

## Pilot boundaries

- Each city has one sample diagnostic focus and uses shared activity types. The circuit, extra mock and later reviews can reuse the small bank. After two fresh 20-item trials the remaining trials are labelled supported practice and cannot advance rank. Trial difficulty is shared across realms. Normal checkpoint progression and free retakes remain open.
- Review timing is per topic. Success schedules the next review in 7 days, then 21 days. A failed review resets the delay to one day. The daily activity limit resets at local midnight.
- Profiles live in this browser’s local storage under `la-ruta:pilot:v1`. Use one tab at a time. Clearing site data removes all profiles. There is no cross-device sync, legacy import, server-side wallet, AI service, analytics collection or real-money checkout.
- Optional recordings use the microphone on localhost or HTTPS. They are kept in memory during the activity and never uploaded. Speaking reflections are unscored. Hints and tutorials use authored material.
- This is a local learning prototype. Client-visible answers and balances are unsuitable for high-stakes assessments or real-money use.
